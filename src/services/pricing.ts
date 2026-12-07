import "server-only";
import { connectDB } from "@/lib/db";
import { ProductModel } from "@/models/Product";
import { PromotionModel } from "@/models/Promotion";
import { loadContentUncached } from "./content";
import type { Product } from "@/lib/types";

export type CartInput = { sku: string; qty: number }[];
export type PricedLine = { productId: string; slug: string; sku: string; name: string; color: string; size: string; image: string; unitPrice: number; qty: number; lineTotal: number; collections: string[] };
type Promo = { code: string; type: "percent" | "fixed"; value: number; minOrder: number; startsAt?: Date; endsAt?: Date; usageLimit?: number; usedCount: number; productSlugs: string[]; collections: string[]; active: boolean };

/** Authoritative server-side pricing. Never trusts client prices, discounts or totals. */
export async function priceCart(input: CartInput, promoCode?: string, shippingMethodId?: string) {
  await connectDB();
  const errors: string[] = [];
  const merged = new Map<string, number>();
  for (const i of input) {
    if (typeof i.sku !== "string" || !Number.isInteger(i.qty) || i.qty < 1 || i.qty > 10) { errors.push("Invalid cart item."); continue; }
    merged.set(i.sku, (merged.get(i.sku) ?? 0) + i.qty);
  }
  const skus = [...merged.keys()];
  const products = await ProductModel.find({ "variants.sku": { $in: skus }, $or: [{ status: "active" }, { status: "coming-soon", releaseDate: { $lte: new Date() } }] }).lean<(Product & { _id: unknown })[]>();
  const lines: PricedLine[] = [];
  for (const [sku, qty] of merged) {
    const p = products.find((x) => x.variants.some((v) => v.sku === sku));
    const v = p?.variants.find((x) => x.sku === sku);
    if (!p || !v) { errors.push("An item in your bag is no longer available."); continue; }
    if (v.stock < qty) { errors.push(`${p.name} (${v.color} / ${v.size}) has only ${v.stock} left.`); continue; }
    const unitPrice = v.price ?? p.price;
    lines.push({ productId: String(p._id), slug: p.slug, sku, name: p.name, color: v.color, size: v.size, image: p.images.front, unitPrice, qty, lineTotal: unitPrice * qty, collections: p.collections });
  }
  const subtotal = lines.reduce((n, l) => n + l.lineTotal, 0);

  let discount = 0;
  let appliedPromo: string | undefined;
  if (promoCode) {
    const r = await evaluatePromo(promoCode, lines, subtotal);
    if ("error" in r) errors.push(r.error); else { discount = r.discount; appliedPromo = r.code; }
  }

  const shippingCfg = await loadContentUncached("shipping");
  const method = shippingCfg.methods.find((m) => m.id === shippingMethodId);
  let shipping = 0;
  if (shippingMethodId !== undefined) {
    if (!method) errors.push("Please choose a shipping method.");
    else shipping = shippingCfg.freeOver != null && subtotal - discount >= shippingCfg.freeOver ? 0 : method.price;
  }
  const tax = 0; // Sales tax not calculated — enable Stripe Tax or configure before launch if required.
  const total = Math.max(0, subtotal - discount) + shipping + tax;
  return { lines, subtotal, discount, shipping, tax, total, promoCode: appliedPromo, shippingMethod: method, shippingMethods: shippingCfg.methods, errors };
}

export async function evaluatePromo(code: string, lines: PricedLine[], subtotal: number): Promise<{ discount: number; code: string } | { error: string }> {
  const promo = await PromotionModel.findOne({ code: code.trim().toUpperCase().slice(0, 40) }).lean<Promo>();
  const now = new Date();
  if (!promo || !promo.active || (promo.startsAt && promo.startsAt > now) || (promo.endsAt && promo.endsAt < now) || (promo.usageLimit != null && promo.usedCount >= promo.usageLimit))
    return { error: "This promo code is not valid." };
  if (subtotal < promo.minOrder) return { error: `This code requires a minimum order of $${(promo.minOrder / 100).toFixed(2)}.` };
  const scoped = promo.productSlugs.length || promo.collections.length;
  const eligible = lines.filter((l) => !scoped || promo.productSlugs.includes(l.slug) || l.collections.some((c) => promo.collections.includes(c))).reduce((n, l) => n + l.lineTotal, 0);
  if (!eligible) return { error: "This code does not apply to items in your bag." };
  const discount = promo.type === "percent" ? Math.round((eligible * Math.min(promo.value, 100)) / 100) : Math.min(promo.value, eligible);
  return { discount, code: promo.code };
}
