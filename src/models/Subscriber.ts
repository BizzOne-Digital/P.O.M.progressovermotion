import { Schema, model, models } from "mongoose";

const SubscriberSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    consent: { type: Boolean, required: true },
    status: { type: String, enum: ["subscribed", "unsubscribed"], default: "subscribed" },
    unsubscribeToken: { type: String, required: true, index: true },
    source: String,
  },
  { timestamps: true },
);
export const SubscriberModel = models.Subscriber || model("Subscriber", SubscriberSchema);
