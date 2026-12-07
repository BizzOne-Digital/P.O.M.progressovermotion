import { connectDB, hasDb } from "@/lib/db";
import { SubscriberModel } from "@/models/Subscriber";
import { Badge, NoDb, PageTitle, Table, Td } from "@/components/admin/ui";
import { subscriberStatusAction } from "../../actions";
export const metadata = { title: "Subscribers" };

export default async function Subscribers() {
  if (!hasDb()) return <NoDb />;
  await connectDB();
  const subs = await SubscriberModel.find().sort({ createdAt: -1 }).limit(500).lean<{ _id: string; email: string; status: string; createdAt: Date }[]>();
  const active = subs.filter((s) => s.status === "subscribed").length;
  return (
    <>
      <PageTitle title="Newsletter Subscribers" sub={`${active} subscribed · ${subs.length} total`}><a href="/api/admin/export/subscribers" className="btn-outline h-10 px-4">Export CSV</a></PageTitle>
      <Table head={["Email", "Signed up", "Status", ""]}>
        {subs.length === 0 && <tr><Td className="text-muted">No subscribers yet.</Td></tr>}
        {subs.map((s) => (
          <tr key={s._id}><Td>{s.email}</Td><Td>{s.createdAt.toLocaleDateString()}</Td><Td><Badge tone={s.status === "subscribed" ? "good" : "neutral"}>{s.status}</Badge></Td>
            <Td><form action={subscriberStatusAction}><input type="hidden" name="id" value={String(s._id)} /><input type="hidden" name="status" value={s.status === "subscribed" ? "unsubscribed" : "subscribed"} /><button className="text-xs underline">{s.status === "subscribed" ? "Unsubscribe" : "Resubscribe"}</button></form></Td></tr>
        ))}
      </Table>
    </>
  );
}
