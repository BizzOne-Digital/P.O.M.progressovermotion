import Image from "next/image";
import Link from "next/link";
import { connectDB, hasDb } from "@/lib/db";
import { ProductModel } from "@/models/Product";
import { formatPrice } from "@/lib/site";
import { Badge, BtnLink, NoDb, PageTitle, Table, Td } from "@/components/admin/ui";
import { bulkStatusAction } from "../../actions";

export const metadata = { title: "Products" };
type P = { _id: string; name: string; slug: string; sku: string; price: number; status: string; images: { front: string }; variants: { stock: number }[] };
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export default async function Products({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  if (!hasDb()) return <NoDb />;
  const { q = "", status = "" } = await searchParams;
  await connectDB();
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;
  if (q) filter.$or = [{ name: { $regex: esc(q.slice(0, 60)), $options: "i" } }, { sku: { $regex: esc(q.slice(0, 60)), $options: "i" } }];
  const items = await ProductModel.find(filter).sort({ updatedAt: -1 }).limit(200).select("name slug sku price status images.front variants.stock").lean<P[]>();
  return (
    <>
      <PageTitle title="Products" sub={`${items.length} shown`}><BtnLink href="/admin/products/new" dark>Add Product</BtnLink></PageTitle>
      <form className="mb-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Search name or SKU" className="field h-10 max-w-xs bg-white" />
        <select name="status" defaultValue={status} className="field h-10 max-w-[180px] bg-white"><option value="">All statuses</option><option>active</option><option>draft</option><option value="coming-soon">coming-soon</option><option>archived</option></select>
        <button className="btn-outline h-10 px-4">Filter</button>
      </form>
      <form action={bulkStatusAction}>
        <div className="mb-3 flex items-center gap-2 text-sm">
          <span>Bulk:</span>
          <select name="status" className="field h-9 max-w-[160px] bg-white" aria-label="Bulk status"><option value="active">Set active</option><option value="draft">Set draft</option><option value="coming-soon">Set coming soon</option><option value="archived">Archive</option></select>
          <button className="btn-outline h-9 px-3">Apply to selected</button>
        </div>
        <Table head={["", "", "Product", "SKU", "Price", "Stock", "Status"]}>
          {items.length === 0 && <tr><Td className="text-muted">No products. Add one, or run <code>npm run seed -- --dev-products</code> for placeholders.</Td></tr>}
          {items.map((p) => {
            const stock = p.variants.reduce((n, v) => n + v.stock, 0);
            return (
              <tr key={p._id}>
                <Td><input type="checkbox" name="ids" value={p._id} aria-label={`Select ${p.name}`} className="accent-ink" /></Td>
                <Td>{p.images?.front && <div className="relative h-12 w-10 bg-warm"><Image src={p.images.front} alt="" fill sizes="40px" className="object-cover" /></div>}</Td>
                <Td><Link href={`/admin/products/${p._id}`} className="font-semibold underline">{p.name}</Link></Td>
                <Td className="text-muted">{p.sku}</Td><Td>{formatPrice(p.price)}</Td>
                <Td>{stock === 0 ? <Badge tone="bad">Sold out</Badge> : stock}</Td>
                <Td><Badge tone={p.status === "active" ? "good" : "neutral"}>{p.status}</Badge></Td>
              </tr>
            );
          })}
        </Table>
      </form>
    </>
  );
}
