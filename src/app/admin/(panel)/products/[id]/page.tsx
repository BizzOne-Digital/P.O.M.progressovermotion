import { notFound } from "next/navigation";
import Link from "next/link";
import { connectDB } from "@/lib/db";
import { ProductModel } from "@/models/Product";
import { ProductForm } from "@/components/admin/ProductForm";
import { PageTitle } from "@/components/admin/ui";
import { loadContentUncached } from "@/services/content";
import { deleteProductAction, duplicateProductAction, type ProductInputT } from "../../../actions";
export const metadata = { title: "Edit Product" };

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/.test(id)) notFound();
  await connectDB();
  const p = await ProductModel.findById(id).lean<Record<string, any>>(); // eslint-disable-line @typescript-eslint/no-explicit-any
  if (!p) notFound();
  const initial: ProductInputT = {
    name: p.name, slug: p.slug, sku: p.sku, shortDescription: p.shortDescription ?? "", description: p.description ?? "", category: p.category ?? "", collections: p.collections ?? [],
    price: p.price, compareAtPrice: p.compareAtPrice ?? null, status: p.status, featured: !!p.featured, newArrival: !!p.newArrival, limitedEdition: !!p.limitedEdition,
    releaseDate: p.releaseDate ? new Date(p.releaseDate).toISOString().slice(0, 16) : null,
    images: { front: p.images?.front ?? "", back: p.images?.back ?? "", gallery: p.images?.gallery ?? [], alt: p.images?.alt ?? "" },
    colors: (p.colors ?? []).map((c: { name: string; hex: string }) => ({ name: c.name, hex: c.hex })), sizes: p.sizes ?? [],
    variants: (p.variants ?? []).map((v: { sku: string; color: string; size: string; stock: number; price?: number }) => ({ sku: v.sku, color: v.color, size: v.size, stock: v.stock, price: v.price ?? null })),
    material: p.material ?? "", fit: p.fit ?? "", care: p.care ?? "", seo: { title: p.seo?.title ?? "", description: p.seo?.description ?? "" },
  };
  const cols = await loadContentUncached("collections");
  return (
    <>
      <PageTitle title={p.name}>
        <Link href={`/product/${p.slug}`} target="_blank" className="btn-outline h-10 px-4">View</Link>
        <form action={duplicateProductAction.bind(null, id)}><button className="btn-outline h-10 px-4">Duplicate</button></form>
        <form action={deleteProductAction.bind(null, id)}><button className="btn-outline h-10 border-burgundy px-4 text-burgundy">Delete / Archive</button></form>
      </PageTitle>
      <ProductForm id={id} initial={initial} collections={cols} />
    </>
  );
}
