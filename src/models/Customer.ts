import { Schema, model, models } from "mongoose";

const AddressSchema = new Schema({ name: String, line1: String, line2: String, city: String, state: String, postalCode: String, country: { type: String, default: "US" }, phone: String }, { _id: false });
const CustomerSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    firstName: { type: String, maxlength: 80 },
    lastName: { type: String, maxlength: 80 },
    address: AddressSchema,
    wishlist: [String],
  },
  { timestamps: true },
);
export { AddressSchema };
export const CustomerModel = models.Customer || model("Customer", CustomerSchema);
