import { Schema, model, models } from "mongoose";

const PromotionSchema = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    type: { type: String, enum: ["percent", "fixed"], required: true },
    value: { type: Number, required: true, min: 0 }, // percent (0-100) or cents
    minOrder: { type: Number, default: 0 }, // cents
    startsAt: Date,
    endsAt: Date,
    usageLimit: Number,
    usedCount: { type: Number, default: 0 },
    productSlugs: [String],
    collections: [String],
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);
export const PromotionModel = models.Promotion || model("Promotion", PromotionSchema);
