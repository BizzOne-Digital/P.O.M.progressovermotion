import { Schema, model, models, type Model } from "mongoose";
import type { Product as P } from "@/lib/types";

const VariantSchema = new Schema({ sku: { type: String, required: true }, color: String, size: String, stock: { type: Number, min: 0, default: 0 }, price: Number }, { _id: false });

const ProductSchema = new Schema<P>(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    sku: { type: String, required: true, unique: true },
    name: { type: String, required: true, maxlength: 160 },
    shortDescription: String,
    description: String,
    category: { type: String, index: true },
    collections: { type: [String], index: true },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: Number,
    status: { type: String, enum: ["draft", "active", "archived", "coming-soon"], default: "draft", index: true },
    featured: { type: Boolean, default: false, index: true },
    newArrival: Boolean,
    limitedEdition: Boolean,
    releaseDate: Date,
    images: { front: String, back: String, gallery: [String], alt: String },
    colors: [{ name: String, hex: String, _id: false }],
    sizes: [String],
    variants: [VariantSchema],
    material: String,
    fit: String,
    care: String,
    seo: { title: String, description: String },
  },
  { timestamps: true },
);
ProductSchema.index({ "variants.sku": 1 }, { unique: true, sparse: true });
ProductSchema.index({ status: 1, createdAt: -1 });
ProductSchema.index({ name: "text", shortDescription: "text" });

export const ProductModel: Model<P> = models.Product || model<P>("Product", ProductSchema);
