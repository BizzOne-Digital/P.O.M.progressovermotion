import { Schema, model, models } from "mongoose";

const SessionSchema = new Schema(
  {
    tokenHash: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, required: true },
    kind: { type: String, enum: ["admin", "customer"], required: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);
SessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export const SessionModel = models.Session || model("Session", SessionSchema);
