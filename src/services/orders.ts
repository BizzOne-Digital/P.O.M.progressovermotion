import "server-only";
import { connectDB } from "@/lib/db";
import { OrderModel } from "@/models/Order";
import { sendMail } from "@/lib/email";
import { formatPrice } from "@/lib/site";

export async function sendOrderConfirmation(orderId: unknown) {
  await connectDB();
  const o = await OrderModel.findById(orderId).lean<{ email: string; orderNumber: string; total: number; items: { name: string; qty: number; color: string; size: string }[] }>();
  if (!o) return;
  await sendMail(o.email, `Order confirmed — ${o.orderNumber}`, [
    "Thank you for your order. We've received your payment and are preparing your items.",
    `Order number: ${o.orderNumber}`,
    ...o.items.map((i) => `${i.qty} × ${i.name} (${i.color} / ${i.size})`),
    `Total: ${formatPrice(o.total)}`,
    "Track your order any time on our Order Tracking page using your order number and email. Questions? Reply to info@wearpom.com.",
  ]);
}

export async function sendShippingUpdate(orderId: unknown) {
  await connectDB();
  const o = await OrderModel.findById(orderId).lean<{ email: string; orderNumber: string; fulfillmentStatus: string; carrier?: string; trackingNumber?: string }>();
  if (!o) return;
  await sendMail(o.email, `Order ${o.orderNumber} — ${o.fulfillmentStatus}`, [
    `Your order ${o.orderNumber} is now: ${o.fulfillmentStatus.toUpperCase()}.`,
    ...(o.trackingNumber ? [`Carrier: ${o.carrier ?? ""} — Tracking number: ${o.trackingNumber}`] : []),
  ]);
}
