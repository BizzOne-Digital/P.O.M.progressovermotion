"use server";
import { z } from "zod";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { revalidatePath, revalidateTag } from "next/cache";
import type { Types } from "mongoose";
import { connectDB, hasDb } from "@/lib/db";
import { burnPasswordCheck, createSession, destroySession, hashPassword, requireAdmin, verifyPassword } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { AdminUserModel } from "@/models/AdminUser";
import { ProductModel } from "@/models/Product";
import { OrderModel } from "@/models/Order";
import { PromotionModel } from "@/models/Promotion";
import { ContentModel } from "@/models/Content";
import { SubscriberModel } from "@/models/Subscriber";
import { ContactMessageModel } from "@/models/ContactMessage";
import { StoredUploadModel } from "@/models/StoredUpload";
import { CONTENT_SCHEMAS, type ContentKey } from "@/lib/content-schema";
import { cleanupUploads, isUploadReferenced } from "@/services/uploads";
import { releaseReservation } from "@/services/inventory";
import { sendShippingUpdate } from "@/services/orders";
import { stripe, stripeEnabled } from "@/lib/stripe";
import { refundPaypalCapture, paypalEnabled } from "@/lib/paypal";
import type { FormState } from "@/app/(auth)/actions";

/* ---------- auth ---------- */
export async function adminLoginAction(_: FormState, fd: FormData): Promise<FormState> {
  if (!hasDb()) return { error: "Database not configured." };
  const email = String(fd.get("email") || "").trim().toLowerCase();
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (!rateLimit(`admin-login:${ip}`, 5, 15 * 60_000)) return { error: "Too many attempts. Try again in 15 minutes." };
  await connectDB();
  const a = await AdminUserModel.findOne({ email }).select("+passwordHash").lean<{ _id: Types.ObjectId; passwordHash: string }>();
  const pw = String(fd.get("password") || "");
  if (!a) { await burnPasswordCheck(pw); return { error: "Invalid credentials." }; }
  if (!(await verifyPassword(pw, a.passwordHash))) return { error: "Invalid credentials." };
  await AdminUserModel.updateOne({ _id: a._id }, { $set: { lastLoginAt: new Date() } });
  await createSession("admin", a._id);
  redirect("/admin/dashboard");
}
export async function adminLogoutAction() { await destroySession("admin"); redirect("/admin/login"); }

export async function adminChangePasswordAction(_: FormState, fd: FormData): Promise<FormState> {
  const me = await requireAdmin();
  const next = String(fd.get("newPassword") || "");
  if (next.length < 12) return { error: "New password must be at least 12 characters." };
  const doc = await AdminUserModel.findById(me._id).select("+passwordHash").lean<{ passwordHash: string }>();
  if (!doc || !(await verifyPassword(String(fd.get("currentPassword") || ""), doc.passwordHash))) return { error: "Current password is incorrect." };
  await AdminUserModel.updateOne({ _id: me._id }, { $set: { passwordHash: await hashPassword(next) } });
  return { ok: "Password updated." };
}

/* ---------- products ---------- */
const url = z.string().trim().max(500).refine((v) => v === "" || v.startsWith("/api/uploads/") || v.startsWith("/images/") || v.startsWith("https://"), "Invalid image URL");
const ProductInput = z.object({
  name: z.string().trim().min(1).max(160),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug: lowercase letters, numbers and dashes"),
  sku: z.string().trim().min(1).max(60),
  shortDescription: z.string().max(300), description: z.string().max(5000),
  category: z.string().max(40), collections: z.array(z.string().max(40)).max(10),
  price: z.number().int().min(0), compareAtPrice: z.number().int().min(0).nullable(),
  status: z.enum(["draft", "active", "archived", "coming-soon"]),
  featured: z.boolean(), newArrival: z.boolean(), limitedEdition: z.boolean(),
  releaseDate: z.string().max(30).nullable(),
  images: z.object({ front: url, back: url, gallery: z.array(url).max(12), alt: z.string().max(200) }),
  colors: z.array(z.object({ name: z.string().trim().min(1).max(30), hex: z.string().regex(/^#[0-9a-fA-F]{6}$/) })).max(12),
  sizes: z.array(z.string().trim().min(1).max(10)).max(15),
  variants: z.array(z.object({ sku: z.string().trim().min(1).max(80), color: z.string(), size: z.string(), stock: z.number().int().min(0).max(100000), price: z.number().int().min(0).nullable() })).max(200),
  material: z.string().max(500), fit: z.string().max(500), care: z.string().max(500),
  seo: z.object({ title: z.string().max(70), description: z.string().max(170) }),
});
export type ProductInputT = z.infer<typeof ProductInput>;

function refreshCatalog(slug?: string) {
  revalidateTag("products");
  revalidatePath("/", "layout");
  if (slug) revalidatePath(`/product/${slug}`);
}

export async function saveProductAction(id: string | null, input: ProductInputT): Promise<{ error?: string; id?: string }> {
  await requireAdmin(["owner", "admin", "editor"]);
  const p = ProductInput.safeParse(input);
  if (!p.success) return { error: p.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`)[0] };
  const d = p.data;
  const skus = d.variants.map((v) => v.sku);
  if (new Set(skus).size !== skus.length) return { error: "Variant SKUs must be unique." };
  const doc = {
    ...d, compareAtPrice: d.compareAtPrice ?? undefined, releaseDate: d.releaseDate ? new Date(d.releaseDate) : undefined,
    variants: d.variants.map((v) => ({ ...v, price: v.price ?? undefined })),
  };
  await connectDB();
  try {
    if (id) {
      const before = await ProductModel.findById(id).lean<{ slug: string; images: { front?: string; back?: string; gallery?: string[] } }>();
      if (!before) return { error: "Product not found." };
      await ProductModel.updateOne({ _id: id }, { $set: doc }, { runValidators: true });
      const old = [before.images.front, before.images.back, ...(before.images.gallery ?? [])];
      const now = new Set([d.images.front, d.images.back, ...d.images.gallery]);
      await cleanupUploads(old.filter((u) => u && !now.has(u))); // delete replaced images only if unreferenced
      refreshCatalog(before.slug); refreshCatalog(d.slug);
      return { id };
    }
    const created = await ProductModel.create(doc);
    refreshCatalog(d.slug);
    return { id: String(created._id) };
  } catch (e) {
    const msg = (e as { code?: number }).code === 11000 ? "Slug or SKU already in use." : "Could not save product.";
    return { error: msg };
  }
}

export async function duplicateProductAction(id: string) {
  await requireAdmin(["owner", "admin", "editor"]);
  await connectDB();
  const p = await ProductModel.findById(id).lean<Record<string, unknown> & { slug: string; sku: string; name: string; variants: { sku: string }[] }>();
  if (!p) return;
  const suffix = Date.now().toString(36).slice(-4);
  const { _id, createdAt: _c, updatedAt: _u, ...rest } = p;
  const copy = await ProductModel.create({ ...rest, name: `${p.name} (Copy)`, slug: `${p.slug}-copy-${suffix}`, sku: `${p.sku}-C${suffix}`, status: "draft", variants: p.variants.map((v) => ({ ...v, sku: `${v.sku}-C${suffix}`, stock: 0 })) });
  revalidateTag("products");
  redirect(`/admin/products/${copy._id}`);
}

export async function deleteProductAction(id: string) {
  await requireAdmin(["owner", "admin"]);
  await connectDB();
  const hasOrders = await OrderModel.exists({ "items.productId": id });
  const p = await ProductModel.findById(id).lean<{ slug: string; images: { front?: string; back?: string; gallery?: string[] } }>();
  if (!p) return;
  if (hasOrders) await ProductModel.updateOne({ _id: id }, { $set: { status: "archived" } }); // keep order history intact
  else { await ProductModel.deleteOne({ _id: id }); await cleanupUploads([p.images.front, p.images.back, ...(p.images.gallery ?? [])]); }
  refreshCatalog(p.slug);
  redirect("/admin/products");
}

export async function bulkStatusAction(fd: FormData) {
  await requireAdmin(["owner", "admin", "editor"]);
  const ids = fd.getAll("ids").map(String).filter((s) => /^[a-f0-9]{24}$/.test(s));
  const status = z.enum(["draft", "active", "archived", "coming-soon"]).safeParse(fd.get("status"));
  if (!ids.length || !status.success) return;
  await connectDB();
  await ProductModel.updateMany({ _id: { $in: ids } }, { $set: { status: status.data } });
  refreshCatalog();
  revalidatePath("/admin/products");
}

export async function updateStockAction(fd: FormData) {
  await requireAdmin(["owner", "admin", "editor"]);
  const sku = String(fd.get("sku") || "");
  const stock = Number(fd.get("stock"));
  if (!sku || !Number.isInteger(stock) || stock < 0) return;
  await connectDB();
  await ProductModel.updateOne({ "variants.sku": sku }, { $set: { "variants.$.stock": stock } });
  refreshCatalog();
  revalidatePath("/admin/inventory");
}

/* ---------- orders ---------- */
export async function updateOrderAction(id: string, _: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin(["owner", "admin"]);
  const p = z.object({
    fulfillmentStatus: z.enum(["unfulfilled", "processing", "shipped", "delivered", "cancelled"]),
    carrier: z.string().trim().max(60), trackingNumber: z.string().trim().max(80),
    trackingUrl: z.string().trim().max(400).refine((v) => v === "" || v.startsWith("https://"), "Tracking URL must start with https://"),
    notes: z.string().max(2000), notify: z.string().optional(),
  }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  await connectDB();
  const order = await OrderModel.findById(id).lean<{ paymentStatus: string; fulfillmentStatus: string }>();
  if (!order) return { error: "Order not found." };
  const { notify, ...set } = p.data;
  if (set.fulfillmentStatus === "cancelled" && order.paymentStatus === "pending") await releaseReservation(id, "failed");
  await OrderModel.updateOne({ _id: id }, { $set: set });
  if (notify && set.fulfillmentStatus !== order.fulfillmentStatus) await sendShippingUpdate(id);
  revalidatePath(`/admin/orders/${id}`);
  return { ok: "Order updated." };
}

export async function refundOrderAction(id: string, _: FormState): Promise<FormState> {
  await requireAdmin(["owner"]);
  await connectDB();
  const o = await OrderModel.findById(id).lean<{ paymentStatus: string; paymentProvider: string; paymentRef: string }>();
  if (!o || o.paymentStatus !== "paid") return { error: "Only paid orders can be refunded." };
  try {
    if (o.paymentProvider === "stripe") {
      if (!stripeEnabled()) return { error: "Stripe not configured." };
      await stripe().refunds.create({ payment_intent: o.paymentRef }, { idempotencyKey: `refund-${id}` });
    } else {
      if (!paypalEnabled()) return { error: "PayPal not configured." };
      await refundPaypalCapture(o.paymentRef);
    }
  } catch (e) { return { error: `Refund failed: ${(e as Error).message}` }; }
  await OrderModel.updateOne({ _id: id }, { $set: { paymentStatus: "refunded", fulfillmentStatus: "cancelled" } });
  revalidatePath(`/admin/orders/${id}`);
  return { ok: "Refund issued. Restock items manually in Inventory if they are returned." };
}

/* ---------- promotions ---------- */
export async function savePromotionAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin(["owner", "admin"]);
  const list = (k: string) => String(fd.get(k) || "").split(",").map((s) => s.trim()).filter(Boolean);
  const p = z.object({
    code: z.string().trim().toUpperCase().regex(/^[A-Z0-9_-]{3,40}$/, "Code: 3–40 letters/numbers"),
    type: z.enum(["percent", "fixed"]), value: z.coerce.number().min(0),
    minOrder: z.coerce.number().min(0), usageLimit: z.string(), startsAt: z.string(), endsAt: z.string(),
  }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const d = p.data;
  if (d.type === "percent" && d.value > 100) return { error: "Percent cannot exceed 100." };
  await connectDB();
  await PromotionModel.updateOne({ code: d.code }, { $set: {
    type: d.type, value: d.type === "fixed" ? Math.round(d.value * 100) : d.value, minOrder: Math.round(d.minOrder * 100),
    usageLimit: d.usageLimit ? Number(d.usageLimit) : null, startsAt: d.startsAt ? new Date(d.startsAt) : null, endsAt: d.endsAt ? new Date(d.endsAt) : null,
    productSlugs: list("productSlugs"), collections: list("collections"), active: fd.get("active") === "on",
  } }, { upsert: true });
  revalidatePath("/admin/promotions");
  return { ok: `Saved ${d.code}.` };
}
export async function togglePromotionAction(fd: FormData) {
  await requireAdmin(["owner", "admin"]);
  await connectDB();
  await PromotionModel.updateOne({ code: String(fd.get("code")) }, [{ $set: { active: { $not: "$active" } } }]);
  revalidatePath("/admin/promotions");
}

/* ---------- content ---------- */
const TAGS: Record<ContentKey, string[]> = {
  homepage: ["content-homepage"], settings: ["content-settings"], collections: ["content-collections", "collections"], faq: ["content-faq"],
  "size-guides": ["content-size-guides"], shipping: ["content-shipping"], "page-privacy-policy": ["content-page-privacy-policy"], "page-terms-and-conditions": ["content-page-terms-and-conditions"],
};
export async function saveContentAction(key: ContentKey, data: unknown): Promise<{ error?: string; ok?: string }> {
  await requireAdmin(["owner", "admin", "editor"]);
  if (!(key in CONTENT_SCHEMAS)) return { error: "Unknown content." };
  const p = CONTENT_SCHEMAS[key].safeParse(data);
  if (!p.success) return { error: p.error.issues.map((i) => `${i.path.join(".") || "root"}: ${i.message}`).slice(0, 3).join(" · ") };
  await connectDB();
  const before = await ContentModel.findOne({ key }).lean<{ data: unknown }>();
  await ContentModel.updateOne({ key }, { $set: { data: p.data } }, { upsert: true });
  if (before) {
    const oldUrls = JSON.stringify(before.data).match(/\/api\/uploads\/[a-z]+\/[a-z0-9-]+\.(?:jpg|png|webp|gif)/g) ?? [];
    await cleanupUploads(oldUrls);
  }
  TAGS[key].forEach((t) => revalidateTag(t));
  revalidatePath("/", "layout");
  return { ok: "Saved and published." };
}

/* ---------- gallery / subscribers / messages ---------- */
export async function deleteUploadAction(fd: FormData) {
  await requireAdmin(["owner", "admin"]);
  const folder = String(fd.get("folder")); const filename = String(fd.get("filename"));
  if (await isUploadReferenced(`/api/uploads/${folder}/${filename}`)) return; // never delete in-use images
  await connectDB();
  await StoredUploadModel.deleteOne({ folder, filename });
  revalidatePath("/admin/gallery");
}
export async function subscriberStatusAction(fd: FormData) {
  await requireAdmin(["owner", "admin"]);
  await connectDB();
  await SubscriberModel.updateOne({ _id: String(fd.get("id")) }, { $set: { status: fd.get("status") === "subscribed" ? "subscribed" : "unsubscribed" } });
  revalidatePath("/admin/subscribers");
}
export async function messageStatusAction(fd: FormData) {
  await requireAdmin(["owner", "admin", "editor"]);
  const s = z.enum(["new", "read", "resolved"]).safeParse(fd.get("status"));
  if (!s.success) return;
  await connectDB();
  await ContactMessageModel.updateOne({ _id: String(fd.get("id")) }, { $set: { status: s.data } });
  revalidatePath("/admin/messages");
}
