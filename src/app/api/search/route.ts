import { NextResponse } from "next/server";
import { getProducts } from "@/services/catalog";

export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") || "").trim().toLowerCase().slice(0, 60);
  if (q.length < 2) return NextResponse.json({ results: [] });
  const results = (await getProducts())
    .filter((p) => `${p.name} ${p.category} ${p.shortDescription}`.toLowerCase().includes(q))
    .slice(0, 8)
    .map((p) => ({ slug: p.slug, name: p.name, price: p.price, image: p.images.front }));
  return NextResponse.json({ results }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
}
