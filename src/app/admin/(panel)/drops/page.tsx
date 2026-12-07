import Link from "next/link";
import { connectDB, hasDb } from "@/lib/db";
import { ProductModel } from "@/models/Product";
import { loadContentUncached } from "@/services/content";
import { Badge, Card, NoDb, PageTitle, Table, Td } from "@/components/admin/ui";
export const metadata = { title: "Limited Drops" };

export default async function Drops() {
  if (!hasDb()) return <NoDb />;
  await connectDB();
  const home = await loadContentUncached("homepage");
  const items = await ProductModel.find({ $or: [{ limitedEdition: true }, { status: "coming-soon" }] }).select("name status releaseDate limitedEdition").lean<{ _id: string; name: string; status: string; releaseDate?: Date }[]>();
  return (
    <>
      <PageTitle title="Limited Drops" sub="The homepage drop campaign and its products." />
      <Card className="mb-6">
        <p className="eyebrow">Current campaign</p>
        <p className="mt-3 font-display uppercase">{home.drop.title} <Badge tone={home.drop.status === "active" ? "good" : "neutral"}>{home.drop.status}</Badge></p>
        <p className="mt-2 text-sm text-muted">Set status to upcoming, active or ended (ended hides the section). A countdown is only shown if a real releaseDate is set.</p>
        <Link href="/admin/content/homepage" className="btn-outline mt-4 h-10 px-4">Edit campaign (Homepage → drop)</Link>
      </Card>
      <Table head={["Product", "Status", "Release date"]}>
        {items.length === 0 && <tr><Td className="text-muted">Mark products as “Limited edition” or “Coming soon” in the product editor.</Td></tr>}
        {items.map((p) => <tr key={p._id}><Td><Link href={`/admin/products/${p._id}`} className="underline">{p.name}</Link></Td><Td><Badge>{p.status}</Badge></Td><Td>{p.releaseDate?.toLocaleString() ?? "—"}</Td></tr>)}
      </Table>
    </>
  );
}
