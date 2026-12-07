import { Schema, model, models } from "mongoose";

const InventoryReservationSchema = new Schema(
  {
    orderId: { type: Schema.Types.ObjectId, required: true, unique: true },
    items: [{ sku: String, qty: Number, _id: false }],
    status: { type: String, enum: ["active", "committed", "released"], default: "active", index: true },
    expiresAt: { type: Date, required: true, index: true },
  },
  { timestamps: true },
);
export const InventoryReservationModel = models.InventoryReservation || model("InventoryReservation", InventoryReservationSchema);
