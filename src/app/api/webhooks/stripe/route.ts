import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { connectDB } from "@/lib/db";
import { PaymentEventModel } from "@/models/PaymentEvent";
import { OrderModel } from "@/models/Order";
import { markOrderPaid, releaseReservation } from "@/services/inventory";
import { sendOrderConfirmation } from "@/services/orders";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const sig = req.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!sig || !secret) return NextResponse.json({ error: "Not configured" }, { status: 400 });
  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(await req.text(), sig, secret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }
  await connectDB();
  try {
    await PaymentEventModel.create({ provider: "stripe", eventId: event.id, type: event.type });
  } catch {
    return NextResponse.json({ received: true, duplicate: true }); // already processed
  }

  try {
    if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
      const s = event.data.object as Stripe.Checkout.Session;
      const orderId = s.metadata?.orderId;
      if (orderId && s.payment_status === "paid" && s.amount_total != null) {
        const ok = await markOrderPaid(orderId, s.amount_total, typeof s.payment_intent === "string" ? s.payment_intent : s.id);
        if (ok) await sendOrderConfirmation(orderId);
      }
    } else if (event.type === "checkout.session.expired" || event.type === "checkout.session.async_payment_failed") {
      const s = event.data.object as Stripe.Checkout.Session;
      if (s.metadata?.orderId) await releaseReservation(s.metadata.orderId, event.type.endsWith("failed") ? "failed" : "expired");
    } else if (event.type === "charge.refunded") {
      const c = event.data.object as Stripe.Charge;
      const pi = typeof c.payment_intent === "string" ? c.payment_intent : c.payment_intent?.id;
      if (pi) await OrderModel.updateOne({ paymentRef: pi }, { $set: { paymentStatus: c.amount_refunded >= c.amount ? "refunded" : "partially_refunded" } });
    }
  } catch (e) {
    // Allow Stripe to retry: remove ledger entry so the retry is processed.
    await PaymentEventModel.deleteOne({ provider: "stripe", eventId: event.id });
    console.error("[stripe webhook]", (e as Error).message);
    return NextResponse.json({ error: "Processing failed" }, { status: 500 });
  }
  return NextResponse.json({ received: true });
}
