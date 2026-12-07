import { Schema, model, models } from "mongoose";
import { AddressSchema } from "./Customer";

const LineSchema = new Schema({ productId: Schema.Types.ObjectId, slug: String, sku: String, name: String, color: String, size: String, image: String, unitPrice: Number, qty: Number, lineTotal: Number }, { _id: false });

const OrderSchema = new Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    accessKey: { type: String, required: true, select: false },
    customerId: { type: Schema.Types.ObjectId, index: true },
    email: { type: String, required: true, lowercase: true, index: true },
    items: [LineSchema],
    shippingAddress: AddressSchema,
    billingAddress: AddressSchema,
    shippingMethod: { id: String, label: String, price: Number },
    promoCode: String,
    subtotal: Number, discount: Number, shipping: Number, tax: Number, total: Number,
    currency: { type: String, default: "USD" },
    paymentProvider: { type: String, enum: ["stripe", "paypal"] },
    paymentRef: { type: String, index: true },
    paymentStatus: { type: String, enum: ["pending", "paid", "failed", "expired", "refunded", "partially_refunded"], default: "pending", index: true },
    fulfillmentStatus: { type: String, enum: ["unfulfilled", "processing", "shipped", "delivered", "cancelled"], default: "unfulfilled", index: true },
    carrier: String, trackingNumber: String, trackingUrl: String,
    paidAt: Date,
    notes: String,
  },
  { timestamps: true },
);
OrderSchema.index({ customerId: 1, createdAt: -1 });
OrderSchema.index({ createdAt: -1 });
export const OrderModel = models.Order || model("Order", OrderSchema);
