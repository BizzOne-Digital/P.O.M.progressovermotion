import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { hasDb, connectDB } from "@/lib/db";
import { assertSameOrigin, getCustomer, hashToken } from "@/lib/auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { CheckoutBody } from "@/validations/checkout";
import { priceCart } from "@/services/pricing";
import { reserveStock, releaseReservation, releaseExpiredReservations } from "@/services/inventory";
import { OrderModel } from "@/models/Order";
import { stripe, stripeEnabled } from "@/lib/stripe";
import { createPaypalOrder, paypalEnabled } from "@/lib/paypal";
import { loadContentUncached } from "@/services/content";
import { SITE } from "@/lib/site";

export const runtime = "nodejs";
const orderNumber = () => `POM-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${randomBytes(3).toString("hex").toUpperCase()}`;

export async function POST(req: Request) {
  try { await assertSameOrigin(); } catch { return NextResponse.json({ error: "Forbidden" }, { status: 403 }); }
  if (!hasDb()) return NextResponse.json({ error: "Checkout is unavailable." }, { status: 503 });
  if (!rateLimit(`co:${clientIp(req)}`, 10, 60_000)) return NextResponse.json({ error: "Too many attempts. Please wait a moment." }, { status: 429 });
  const parsed = CheckoutBody.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please complete all required fields.", issues: parsed.error.flatten().fieldErrors }, { status: 400 });
  const b = parsed.data;

  const settings = await loadContentUncached("settings");
  if (b.provider === "stripe" && !(stripeEnabled() && settings.payments.stripe)) return NextResponse.json({ error: "Card payments are currently unavailable." }, { status: 400 });
  if (b.provider === "paypal" && !(paypalEnabled() && settings.payments.paypal)) return NextResponse.json({ error: "PayPal is currently unavailable." }, { status: 400 });

  await connectDB();
  await releaseExpiredReservations(20);
  const q = await priceCart(b.items, b.promoCode || undefined, b.shippingMethodId);
  if (q.errors.length || !q.lines.length || !q.shippingMethod) return NextResponse.json({ error: q.errors[0] ?? "Your bag could not be priced." }, { status: 409 });
  if (q.total < 50) return NextResponse.json({ error: "Order total is below the minimum chargeable amount." }, { status: 400 });

  const customer = await getCustomer();
  const accessKey = randomBytes(24).toString("hex");
  const num = orderNumber();
  const order = await OrderModel.create({
    orderNumber: num, accessKey: hashToken(accessKey), customerId: customer?._id, email: b.email,
    items: q.lines.map(({ collections: _c, ...l }) => l),
    shippingAddress: b.shippingAddress, billingAddress: b.billingSameAsShipping ? b.shippingAddress : b.billingAddress ?? b.shippingAddress,
    shippingMethod: { id: q.shippingMethod.id, label: q.shippingMethod.label, price: q.shipping },
    promoCode: q.promoCode, subtotal: q.subtotal, discount: q.discount, shipping: q.shipping, tax: q.tax, total: q.total,
    currency: SITE.currency, paymentProvider: b.provider,
  });

  if (!(await reserveStock(order._id, q.lines.map((l) => ({ sku: l.sku, qty: l.qty }))))) {
    await OrderModel.updateOne({ _id: order._id }, { $set: { paymentStatus: "failed", fulfillmentStatus: "cancelled", notes: "Stock unavailable at reservation" } });
    return NextResponse.json({ error: "Sorry — an item just sold out. Please review your bag." }, { status: 409 });
  }

  const site = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;
  const success = `${site}/order-success?o=${num}&k=${accessKey}`;
  try {
    if (b.provider === "stripe") {
      const s = stripe();
      const coupon = q.discount > 0 ? await s.coupons.create({ amount_off: q.discount, currency: "usd", duration: "once", max_redemptions: 1, name: q.promoCode }) : null;
      const session = await s.checkout.sessions.create({
        mode: "payment",
        customer_email: b.email,
        client_reference_id: String(order._id),
        metadata: { orderId: String(order._id), orderNumber: num },
        line_items: [
          ...q.lines.map((l) => ({ quantity: l.qty, price_data: { currency: "usd", unit_amount: l.unitPrice, product_data: { name: l.name, description: `${l.color} / ${l.size}` } } })),
          ...(q.shipping > 0 ? [{ quantity: 1, price_data: { currency: "usd", unit_amount: q.shipping, product_data: { name: `Shipping — ${q.shippingMethod.label}` } } }] : []),
        ],
        ...(coupon ? { discounts: [{ coupon: coupon.id }] } : {}),
        expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
        success_url: success,
        cancel_url: `${site}/checkout?cancelled=1`,
      }, { idempotencyKey: `checkout-${order._id}` });
      await OrderModel.updateOne({ _id: order._id }, { $set: { paymentRef: session.id } });
      return NextResponse.json({ url: session.url });
    }
    const pp = await createPaypalOrder({ orderNumber: num, total: q.total, currency: SITE.currency, returnUrl: `${site}/api/paypal/return?o=${num}&k=${accessKey}`, cancelUrl: `${site}/checkout?cancelled=1` });
    await OrderModel.updateOne({ _id: order._id }, { $set: { paymentRef: pp.id } });
    const approve = pp.links.find((l) => l.rel === "payer-action" || l.rel === "approve")?.href;
    if (!approve) throw new Error("No PayPal approval link");
    return NextResponse.json({ url: approve });
  } catch (e) {
    console.error("[checkout] payment init failed", (e as Error).message);
    await releaseReservation(order._id, "failed");
    return NextResponse.json({ error: "Payment could not be started. Please try again." }, { status: 502 });
  }
}
