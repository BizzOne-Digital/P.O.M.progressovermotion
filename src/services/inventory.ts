import "server-only";
import type { Types } from "mongoose";
import { revalidateTag } from "next/cache";
import { connectDB } from "@/lib/db";
import { ProductModel } from "@/models/Product";
import { InventoryReservationModel } from "@/models/InventoryReservation";
import { OrderModel } from "@/models/Order";
import { PromotionModel } from "@/models/Promotion";

export const RESERVATION_MINUTES = 35;

/** Atomic conditional decrement per variant; stock can never go negative. Rolls back on partial failure. */
export async function reserveStock(orderId: Types.ObjectId, items: { sku: string; qty: number }[]) {
  await connectDB();
  const done: { sku: string; qty: number }[] = [];
  for (const it of items) {
    const r = await ProductModel.updateOne(
      { variants: { $elemMatch: { sku: it.sku, stock: { $gte: it.qty } } } },
      { $inc: { "variants.$.stock": -it.qty } },
    );
    if (r.modifiedCount !== 1) {
      for (const d of done) await ProductModel.updateOne({ "variants.sku": d.sku }, { $inc: { "variants.$.stock": d.qty } });
      return false;
    }
    done.push(it);
  }
  await InventoryReservationModel.create({ orderId, items, expiresAt: new Date(Date.now() + RESERVATION_MINUTES * 60_000) });
  revalidateTag("products");
  return true;
}

/** Releases stock exactly once (status transition active->released is atomic). */
export async function releaseReservation(orderId: Types.ObjectId | string, orderPaymentStatus: "expired" | "failed" = "expired") {
  await connectDB();
  const res = await InventoryReservationModel.findOneAndUpdate({ orderId, status: "active" }, { $set: { status: "released" } }).lean<{ items: { sku: string; qty: number }[] }>();
  if (!res) return false;
  for (const it of res.items) await ProductModel.updateOne({ "variants.sku": it.sku }, { $inc: { "variants.$.stock": it.qty } });
  await OrderModel.updateOne({ _id: orderId, paymentStatus: "pending" }, { $set: { paymentStatus: orderPaymentStatus, fulfillmentStatus: "cancelled" } });
  revalidateTag("products");
  return true;
}

/** Marks an order paid exactly once and commits its reservation. Returns false if already processed or amount mismatched. */
export async function markOrderPaid(orderId: Types.ObjectId | string, paidAmountCents: number, paymentRef?: string) {
  await connectDB();
  const order = await OrderModel.findById(orderId).lean<{ total: number; paymentStatus: string; promoCode?: string }>();
  if (!order) return false;
  if (order.total !== paidAmountCents) {
    console.error(`[payments] amount mismatch order=${orderId} expected=${order.total} got=${paidAmountCents}`);
    await OrderModel.updateOne({ _id: orderId }, { $set: { notes: `Payment amount mismatch: received ${paidAmountCents}` } });
    return false;
  }
  const upd = await OrderModel.updateOne(
    { _id: orderId, paymentStatus: { $in: ["pending", "expired"] } },
    { $set: { paymentStatus: "paid", fulfillmentStatus: "processing", paidAt: new Date(), ...(paymentRef ? { paymentRef } : {}) } },
  );
  if (upd.modifiedCount !== 1) return false;
  const committed = await InventoryReservationModel.updateOne({ orderId, status: "active" }, { $set: { status: "committed" } });
  if (committed.modifiedCount !== 1) {
    // Reservation had already been released (late payment): take stock again; flag if insufficient.
    const resv = await InventoryReservationModel.findOne({ orderId }).lean<{ items: { sku: string; qty: number }[] }>();
    for (const it of resv?.items ?? []) {
      const r = await ProductModel.updateOne({ variants: { $elemMatch: { sku: it.sku, stock: { $gte: it.qty } } } }, { $inc: { "variants.$.stock": -it.qty } });
      if (r.modifiedCount !== 1) await OrderModel.updateOne({ _id: orderId }, { $set: { notes: `Paid after reservation expired; insufficient stock for ${it.sku}. Review manually.` } });
    }
    await InventoryReservationModel.updateOne({ orderId }, { $set: { status: "committed" } });
    await OrderModel.updateOne({ _id: orderId }, { $set: { fulfillmentStatus: "processing" } });
  }
  if (order.promoCode) await PromotionModel.updateOne({ code: order.promoCode }, { $inc: { usedCount: 1 } });
  revalidateTag("products");
  return true;
}

export async function releaseExpiredReservations(limit = 50) {
  await connectDB();
  const expired = await InventoryReservationModel.find({ status: "active", expiresAt: { $lt: new Date() } }).limit(limit).select("orderId").lean<{ orderId: Types.ObjectId }[]>();
  let n = 0;
  for (const r of expired) if (await releaseReservation(r.orderId)) n++;
  return n;
}
