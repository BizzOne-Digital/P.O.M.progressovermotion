import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { hashToken } from "@/lib/auth";
import { OrderModel } from "@/models/Order";
import { PaymentEventModel } from "@/models/PaymentEvent";
import { capturePaypalOrder, getPaypalOrder, toCents } from "@/lib/paypal";
import { markOrderPaid } from "@/services/inventory";
import { sendOrderConfirmation } from "@/services/orders";

export const runtime = "nodejs";

/** PayPal redirects here after approval. We capture server-side and verify status + amount before marking paid. */
export async function GET(req: Request) {
  const u = new URL(req.url);
  const num = u.searchParams.get("o") || "";
  const key = u.searchParams.get("k") || "";
  const token = u.searchParams.get("token") || "";
  const fail = NextResponse.redirect(new URL("/checkout?payment=failed", req.url));
  if (!/^POM-[0-9]{6}-[A-F0-9]{6}$/.test(num) || !/^[a-f0-9]{48}$/.test(key) || !token) return fail;
  await connectDB();
  const order = await OrderModel.findOne({ orderNumber: num, accessKey: hashToken(key) }).lean<{ _id: string; paymentRef: string; total: number; paymentStatus: string }>();
  if (!order || order.paymentRef !== token) return fail;
  const success = NextResponse.redirect(new URL(`/order-success?o=${num}&k=${key}`, req.url));
  if (order.paymentStatus === "paid") return success;
  try {
    let cap = await capturePaypalOrder(token).catch(async () => getPaypalOrder(token)); // tolerate replays
    const c = cap.purchase_units?.[0]?.payments?.captures?.[0];
    if (cap.status !== "COMPLETED" || !c || c.status !== "COMPLETED" || c.amount.currency_code !== "USD") return fail;
    try { await PaymentEventModel.create({ provider: "paypal", eventId: c.id, type: "capture", orderId: order._id }); } catch { return success; }
    if (await markOrderPaid(order._id, toCents(c.amount.value), c.id)) await sendOrderConfirmation(order._id);
    cap = cap; // eslint quiet
    return success;
  } catch (e) {
    console.error("[paypal return]", (e as Error).message);
    return fail;
  }
}
