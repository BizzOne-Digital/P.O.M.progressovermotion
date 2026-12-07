import { Schema, model, models } from "mongoose";

/** Idempotency ledger: unique (provider,eventId) means a webhook is processed at most once. */
const PaymentEventSchema = new Schema(
  { provider: { type: String, required: true }, eventId: { type: String, required: true }, type: String, orderId: Schema.Types.ObjectId },
  { timestamps: true },
);
PaymentEventSchema.index({ provider: 1, eventId: 1 }, { unique: true });
export const PaymentEventModel = models.PaymentEvent || model("PaymentEvent", PaymentEventSchema);
