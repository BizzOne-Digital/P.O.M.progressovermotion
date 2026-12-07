import { Schema, model, models } from "mongoose";

const PasswordResetTokenSchema = new Schema(
  { customerId: { type: Schema.Types.ObjectId, required: true }, tokenHash: { type: String, required: true, unique: true }, expiresAt: { type: Date, required: true }, usedAt: Date },
  { timestamps: true },
);
PasswordResetTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export const PasswordResetTokenModel = models.PasswordResetToken || model("PasswordResetToken", PasswordResetTokenSchema);
