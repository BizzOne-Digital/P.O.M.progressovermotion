import { Schema, model, models } from "mongoose";

const AdminUserSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["owner", "admin", "editor"], default: "admin" },
    lastLoginAt: Date,
  },
  { timestamps: true },
);
export const AdminUserModel = models.AdminUser || model("AdminUser", AdminUserSchema);
