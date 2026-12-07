import Link from "next/link";
import { connectDB, hasDb } from "@/lib/db";
import { OrderModel } from "@/models/Order";
import { formatPrice } from "@/lib/site";
import { Badge, NoDb, PageTitle, Table, Td } from "@/components/admin/ui";
export const metadata = { title: "Orders" };

type O = { _id: string; orderNumber: string; email: string; total: number; paymentStatus: string; fulfillmentStatus: string; createdAt: Date; paymentProvider: string };
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export default async function Orders({ searchParams }: { searchParams: Promise<{ q?: string; pay?: string; ful?: string; f?: string }> }) {
  if (!hasDb()) return <NoDb />;
  const sp = await searchParams;
  await connectDB();
  const filter: Record<string, unknown> = {};
  if (sp.q) filter.$or = [{ orderNumber: { $regex: esc(sp.q.toUpperCase().slice(0, 40)) } }, { email: { $regex: esc(sp.q.toLowerCase().slice(0, 80)) } }];
  if (sp.pay) filter.paymentStatus = sp.pay; else filter.paymentStatus = { $ne: "pending" };
  if (sp.ful) filter.fulfillmentStatus = sp.ful;
  if (sp.f === "open") { filter.paymentStatus = "paid"; filter.fulfillmentStatus = { $in: ["unfulfilled", "processing"] }; }
  const orders = await OrderModel.find(filter).sort({ createdAt: -1 }).limit(200).select("orderNumber email total paymentStatus fulfillmentStatus createdAt paymentProvider").lean<O[]>();
  return (
    <>
      <PageTitle title="Orders" sub="Payment status and fulfilment status are tracked separately."><a href="/api/admin/export/orders" className="btn-outline h-10 px-4">Export CSV</a></PageTitle>
      <form className="mb-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={sp.q} placeholder="Order # or email" className="field h-10 max-w-xs bg-white" />
        <select name="pay" defaultValue={sp.pay ?? ""} className="field h-10 max-w-[170px] bg-white"><option value="">Payment: any (excl. pending)</option>{["pending", "paid", "failed", "expired", "refunded"].map((s) => <option key={s}>{s}</option>)}</select>
        <select name="ful" defaultValue={sp.ful ?? ""} className="field h-10 max-w-[170px] bg-white"><option value="">Fulfilment: any</option>{["unfulfilled", "processing", "shipped", "delivered", "cancelled"].map((s) => <option key={s}>{s}</option>)}</select>
        <button className="btn-outline h-10 px-4">Filter</button>
      </form>
      <Table head={["Order", "Date", "Customer", "Total", "Via", "Payment", "Fulfilment"]}>
        {orders.length === 0 && <tr><Td className="text-muted">No orders match.</Td></tr>}
        {orders.map((o) => (
          <tr key={o._id}>
            <Td><Link href={`/admin/orders/${o._id}`} className="font-semibold underline">{o.orderNumber}</Link></Td><Td>{o.createdAt.toLocaleString()}</Td><Td>{o.email}</Td><Td>{formatPrice(o.total)}</Td><Td>{o.paymentProvider}</Td>
            <Td><Badge tone={o.paymentStatus === "paid" ? "good" : ["failed", "refunded"].includes(o.paymentStatus) ? "bad" : "neutral"}>{o.paymentStatus}</Badge></Td>
            <Td><Badge tone={o.fulfillmentStatus === "unfulfilled" || o.fulfillmentStatus === "processing" ? "warn" : "neutral"}>{o.fulfillmentStatus}</Badge></Td>
          </tr>
        ))}
      </Table>
    </>
  );
}
