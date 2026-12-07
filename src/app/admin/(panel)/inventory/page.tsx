import Link from "next/link";
import { connectDB, hasDb } from "@/lib/db";
import { ProductModel } from "@/models/Product";
import { loadContentUncached } from "@/services/content";
import { Badge, NoDb, PageTitle, Table, Td } from "@/components/admin/ui";
import { updateStockAction } from "../../actions";
export const metadata = { title: "Inventory" };

type P = { _id: string; name: string; status: string; variants: { sku: string; color: string; size: string; stock: number }[] };

export default async function Inventory({ searchParams }: { searchParams: Promise<{ low?: string; soldout?: string }> }) {
  if (!hasDb()) return <NoDb />;
  const sp = await searchParams;
  await connectDB();
  const { lowStockThreshold: t } = await loadContentUncached("settings");
  const products = await ProductModel.find({ status: { $ne: "archived" } }).select("name status variants").sort({ name: 1 }).lean<P[]>();
  let rows = products.flatMap((p) => p.variants.map((v) => ({ ...v, product: p.name, id: p._id })));
  if (sp.low) rows = rows.filter((r) => r.stock > 0 && r.stock <= t);
  if (sp.soldout) rows = rows.filter((r) => r.stock === 0);
  return (
    <>
      <PageTitle title="Inventory" sub={`${rows.length} variants · low-stock threshold ${t}`}>
        <Link href="/admin/inventory" className="btn-outline h-10 px-4">All</Link><Link href="/admin/inventory?low=1" className="btn-outline h-10 px-4">Low stock</Link><Link href="/admin/inventory?soldout=1" className="btn-outline h-10 px-4">Sold out</Link>
      </PageTitle>
      <Table head={["Product", "Variant", "SKU", "Status", "Stock"]}>
        {rows.map((r) => (
          <tr key={r.sku}>
            <Td><Link href={`/admin/products/${r.id}`} className="underline">{r.product}</Link></Td><Td>{r.color} / {r.size}</Td><Td className="text-muted">{r.sku}</Td>
            <Td>{r.stock === 0 ? <Badge tone="bad">Sold out</Badge> : r.stock <= t ? <Badge tone="warn">Low</Badge> : <Badge>OK</Badge>}</Td>
            <Td><form action={updateStockAction} className="flex gap-2"><input type="hidden" name="sku" value={r.sku} /><input aria-label={`Stock for ${r.sku}`} name="stock" type="number" min={0} defaultValue={r.stock} className="field h-9 w-24" /><button className="btn-outline h-9 px-3">Save</button></form></Td>
          </tr>
        ))}
      </Table>
    </>
  );
}
