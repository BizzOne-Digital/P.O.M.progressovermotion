import Link from "next/link";
import { connectDB, hasDb } from "@/lib/db";
import { ProductModel } from "@/models/Product";
import { OrderModel } from "@/models/Order";
import { CustomerModel } from "@/models/Customer";
import { loadContentUncached } from "@/services/content";
import { formatPrice } from "@/lib/site";
import { Badge, Card, NoDb, PageTitle, Table, Td } from "@/components/admin/ui";

export const metadata = { title: "Dashboard" };

export default async function Dashboard() {
  if (!hasDb()) return <NoDb />;
  await connectDB();
  const { lowStockThreshold } = await loadContentUncached("settings");
  const since = new Date(Date.now() - 29 * 86400_000); since.setHours(0, 0, 0, 0);
  const [rev, totalOrders, products, customers, pending, lowStock, soldOut, recent, recentCustomers, daily, best] = await Promise.all([
    OrderModel.aggregate([{ $match: { paymentStatus: "paid" } }, { $group: { _id: null, t: { $sum: "$total" } } }]),
    OrderModel.countDocuments({ paymentStatus: { $in: ["paid", "refunded", "partially_refunded"] } }),
    ProductModel.countDocuments({ status: { $ne: "archived" } }),
    CustomerModel.countDocuments(),
    OrderModel.countDocuments({ paymentStatus: "paid", fulfillmentStatus: { $in: ["unfulfilled", "processing"] } }),
    ProductModel.aggregate([{ $match: { status: "active" } }, { $unwind: "$variants" }, { $match: { "variants.stock": { $gt: 0, $lte: lowStockThreshold } } }, { $count: "n" }]),
    ProductModel.countDocuments({ status: "active", variants: { $not: { $elemMatch: { stock: { $gt: 0 } } } } }),
    OrderModel.find({ paymentStatus: { $ne: "pending" } }).sort({ createdAt: -1 }).limit(8).select("orderNumber email total paymentStatus fulfillmentStatus createdAt").lean<{ _id: string; orderNumber: string; email: string; total: number; paymentStatus: string; fulfillmentStatus: string; createdAt: Date }[]>(),
    CustomerModel.find().sort({ createdAt: -1 }).limit(5).select("email createdAt").lean<{ _id: string; email: string; createdAt: Date }[]>(),
    OrderModel.aggregate<{ _id: string; t: number }>([{ $match: { paymentStatus: "paid", paidAt: { $gte: since } } }, { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$paidAt" } }, t: { $sum: "$total" } } }]),
    OrderModel.aggregate<{ _id: string; qty: number; revenue: number }>([{ $match: { paymentStatus: "paid" } }, { $unwind: "$items" }, { $group: { _id: "$items.name", qty: { $sum: "$items.qty" }, revenue: { $sum: "$items.lineTotal" } } }, { $sort: { qty: -1 } }, { $limit: 5 }]),
  ]);
  const days = Array.from({ length: 30 }, (_, i) => { const d = new Date(since.getTime() + i * 86400_000).toISOString().slice(0, 10); return { d, t: daily.find((x) => x._id === d)?.t ?? 0 }; });
  const max = Math.max(1, ...days.map((d) => d.t));
  const stats: [string, string | number, string?, ("warn" | "bad")?][] = [
    ["Total revenue", formatPrice(rev[0]?.t ?? 0)], ["Total orders", totalOrders, "/admin/orders"], ["Products", products, "/admin/products"], ["Customers", customers, "/admin/customers"],
    ["Orders to fulfil", pending, "/admin/orders?f=open", pending ? "warn" : undefined], ["Low-stock variants", lowStock[0]?.n ?? 0, "/admin/inventory?low=1", lowStock[0]?.n ? "warn" : undefined], ["Sold-out products", soldOut, "/admin/inventory?soldout=1", soldOut ? "bad" : undefined],
  ];
  return (
    <>
      <PageTitle title="Dashboard" sub="Live figures from the database." />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
        {stats.map(([l, v, href, tone]) => {
          const inner = <Card className={`h-full ${tone === "warn" ? "border-l-4 border-gold" : tone === "bad" ? "border-l-4 border-burgundy" : ""}`}><p className="text-[10px] font-semibold uppercase tracking-wider text-muted">{l}</p><p className="mt-2 font-grotesk text-2xl font-bold">{v}</p></Card>;
          return href ? <Link key={l} href={href}>{inner}</Link> : <div key={l}>{inner}</div>;
        })}
      </div>
      <Card className="mt-6">
        <p className="eyebrow">Paid revenue — last 30 days</p>
        <div className="mt-6 flex h-40 items-end gap-[3px]" role="img" aria-label={`Daily revenue, last 30 days. Total ${formatPrice(days.reduce((n, d) => n + d.t, 0))}`}>
          {days.map((d) => <div key={d.d} title={`${d.d}: ${formatPrice(d.t)}`} className="flex-1 bg-ink/85 hover:bg-gold" style={{ height: `${Math.max(d.t ? 4 : 1, (d.t / max) * 100)}%`, opacity: d.t ? 1 : 0.15 }} />)}
        </div>
        <div className="mt-2 flex justify-between text-[10px] text-muted"><span>{days[0].d}</span><span>{days[29].d}</span></div>
      </Card>
      <div className="mt-6 grid gap-6 xl:grid-cols-[2fr_1fr]">
        <div><p className="eyebrow mb-3">Recent orders</p>
          <Table head={["Order", "Customer", "Total", "Payment", "Fulfilment"]}>
            {recent.length === 0 && <tr><Td className="text-muted">No orders yet.</Td></tr>}
            {recent.map((o) => <tr key={o._id}><Td><Link className="font-semibold underline" href={`/admin/orders/${o._id}`}>{o.orderNumber}</Link></Td><Td>{o.email}</Td><Td>{formatPrice(o.total)}</Td><Td><Badge tone={o.paymentStatus === "paid" ? "good" : "neutral"}>{o.paymentStatus}</Badge></Td><Td>{o.fulfillmentStatus}</Td></tr>)}
          </Table>
        </div>
        <div className="space-y-6">
          <div><p className="eyebrow mb-3">Best sellers</p><Table head={["Product", "Units"]}>{best.length === 0 && <tr><Td className="text-muted">No sales yet.</Td></tr>}{best.map((b) => <tr key={b._id}><Td>{b._id}</Td><Td>{b.qty}</Td></tr>)}</Table></div>
          <div><p className="eyebrow mb-3">New customers</p><Table head={["Email", "Joined"]}>{recentCustomers.length === 0 && <tr><Td className="text-muted">None yet.</Td></tr>}{recentCustomers.map((c) => <tr key={c._id}><Td>{c.email}</Td><Td>{c.createdAt.toLocaleDateString()}</Td></tr>)}</Table></div>
        </div>
      </div>
    </>
  );
}
