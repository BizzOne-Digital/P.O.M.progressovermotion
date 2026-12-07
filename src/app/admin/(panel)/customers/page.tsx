import { connectDB, hasDb } from "@/lib/db";
import { CustomerModel } from "@/models/Customer";
import { OrderModel } from "@/models/Order";
import { formatPrice } from "@/lib/site";
import { NoDb, PageTitle, Table, Td } from "@/components/admin/ui";
export const metadata = { title: "Customers" };

export default async function Customers() {
  if (!hasDb()) return <NoDb />;
  await connectDB();
  const [customers, stats] = await Promise.all([
    CustomerModel.find().sort({ createdAt: -1 }).limit(300).select("email firstName lastName createdAt").lean<{ _id: string; email: string; firstName?: string; lastName?: string; createdAt: Date }[]>(),
    OrderModel.aggregate<{ _id: string; n: number; spent: number }>([{ $match: { paymentStatus: "paid" } }, { $group: { _id: "$email", n: { $sum: 1 }, spent: { $sum: "$total" } } }]),
  ]);
  return (
    <>
      <PageTitle title="Customers" sub={`${customers.length} registered accounts (guest buyers appear in Orders)`}><a href="/api/admin/export/customers" className="btn-outline h-10 px-4">Export CSV</a></PageTitle>
      <Table head={["Email", "Name", "Joined", "Paid orders", "Total spent"]}>
        {customers.length === 0 && <tr><Td className="text-muted">No customers yet.</Td></tr>}
        {customers.map((c) => { const s = stats.find((x) => x._id === c.email); return <tr key={c._id}><Td>{c.email}</Td><Td>{[c.firstName, c.lastName].filter(Boolean).join(" ")}</Td><Td>{c.createdAt.toLocaleDateString()}</Td><Td>{s?.n ?? 0}</Td><Td>{formatPrice(s?.spent ?? 0)}</Td></tr>; })}
      </Table>
    </>
  );
}
