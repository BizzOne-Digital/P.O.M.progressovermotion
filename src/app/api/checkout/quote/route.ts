import { NextResponse } from "next/server";
import { hasDb } from "@/lib/db";
import { priceCart } from "@/services/pricing";
import { QuoteBody } from "@/validations/checkout";
import { stripeEnabled } from "@/lib/stripe";
import { paypalEnabled } from "@/lib/paypal";
import { loadContentUncached } from "@/services/content";

export async function POST(req: Request) {
  if (!hasDb()) return NextResponse.json({ error: "Checkout is unavailable: database not configured." }, { status: 503 });
  const parsed = QuoteBody.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid cart." }, { status: 400 });
  const q = await priceCart(parsed.data.items, parsed.data.promoCode || undefined, parsed.data.shippingMethodId);
  const settings = await loadContentUncached("settings");
  return NextResponse.json({
    lines: q.lines.map(({ collections: _c, productId: _p, ...l }) => l),
    subtotal: q.subtotal, discount: q.discount, shipping: q.shipping, tax: q.tax, total: q.total, promoCode: q.promoCode,
    shippingMethods: q.shippingMethods, errors: q.errors,
    providers: { stripe: stripeEnabled() && settings.payments.stripe, paypal: paypalEnabled() && settings.payments.paypal },
  }, { headers: { "Cache-Control": "no-store" } });
}
