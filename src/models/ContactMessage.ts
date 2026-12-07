import { Schema, model, models } from "mongoose";

const ContactMessageSchema = new Schema(
  {
    name: { type: String, required: true, maxlength: 120 },
    email: { type: String, required: true, lowercase: true },
    orderNumber: { type: String, maxlength: 40 },
    subject: { type: String, required: true, maxlength: 160 },
    message: { type: String, required: true, maxlength: 4000 },
    status: { type: String, enum: ["new", "read", "resolved"], default: "new", index: true },
  },
  { timestamps: true },
);
export const ContactMessageModel = models.ContactMessage || model("ContactMessage", ContactMessageSchema);
