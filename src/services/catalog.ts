import "server-only";
import { unstable_cache } from "next/cache";
import { connectDB, hasDb } from "@/lib/db";
import { ProductModel } from "@/models/Product";
import { SEED_PRODUCTS } from "@/lib/seed-data";
import { getContent } from "./content";
import type { Product } from "@/lib/types";

const PUBLIC_STATUSES = ["active", "coming-soon"];

async function loadProducts(): Promise<Product[]> {
  if (!hasDb()) return SEED_PRODUCTS; // dev fallback: clearly-labelled placeholder catalog
  await connectDB();
  const docs = await ProductModel.find({ status: { $in: PUBLIC_STATUSES } })
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();
  const now = Date.now();
  // Scheduled releases: a coming-soon product goes live automatically once its release date passes.
  return (JSON.parse(JSON.stringify(docs)) as Product[]).map((p) =>
    p.status === "coming-soon" && p.releaseDate && Date.parse(p.releaseDate) <= now ? { ...p, status: "active" as const } : p);
}

/** Cached public catalog. Admin mutations call revalidateTag("products"). */
export const getProducts = unstable_cache(loadProducts, ["products-v2"], { tags: ["products"], revalidate: 300 });

export async function getProduct(slug: string) {
  return (await getProducts()).find((p) => p.slug === slug) ?? null;
}

export async function getCollections() {
  return getContent("collections");
}

export type ShopQuery = { q?: string; category?: string; collection?: string; size?: string; color?: string; min?: string; max?: string; inStock?: string; sort?: string; page?: string };

export const PAGE_SIZE = 12;

export async function queryProducts(sq: ShopQuery) {
  let list = await getProducts();
  const q = sq.q?.trim().toLowerCase();
  if (q) list = list.filter((p) => `${p.name} ${p.shortDescription} ${p.category}`.toLowerCase().includes(q));
  if (sq.category && sq.category !== "new-drops") list = list.filter((p) => p.category === sq.category);
  if (sq.category === "new-drops") list = list.filter((p) => p.newArrival || p.limitedEdition);
  if (sq.collection) list = list.filter((p) => p.collections.includes(sq.collection!));
  if (sq.size) list = list.filter((p) => p.variants.some((v) => v.size === sq.size && v.stock > 0));
  if (sq.color) list = list.filter((p) => p.colors.some((c) => c.name.toLowerCase() === sq.color!.toLowerCase()));
  if (sq.min) list = list.filter((p) => p.price >= Number(sq.min) * 100);
  if (sq.max) list = list.filter((p) => p.price <= Number(sq.max) * 100);
  if (sq.inStock === "1") list = list.filter((p) => p.status === "active" && p.variants.some((v) => v.stock > 0));
  const sorters: Record<string, (a: Product, b: Product) => number> = {
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    name: (a, b) => a.name.localeCompare(b.name),
    featured: (a, b) => Number(!!b.featured) - Number(!!a.featured),
    newest: (a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""),
  };
  list = [...list].sort(sorters[sq.sort ?? "newest"] ?? sorters.newest);
  const page = Math.max(1, Number(sq.page) || 1);
  return { total: list.length, page, pages: Math.max(1, Math.ceil(list.length / PAGE_SIZE)), items: list.slice(0, page * PAGE_SIZE) };
}
