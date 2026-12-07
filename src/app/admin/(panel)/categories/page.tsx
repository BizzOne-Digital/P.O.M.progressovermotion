import { connectDB, hasDb } from "@/lib/db";
import { ProductModel } from "@/models/Product";
import { CATEGORIES } from "@/lib/site";
import { NoDb, PageTitle, Table, Td } from "@/components/admin/ui";
export const metadata = { title: "Categories" };

export default async function Categories() {
  if (!hasDb()) return <NoDb />;
  await connectDB();
  const counts = await ProductModel.aggregate<{ _id: string; n: number }>([{ $group: { _id: "$category", n: { $sum: 1 } } }]);
  return (
    <>
      <PageTitle title="Categories" sub="The category list drives navigation, filters and URLs, so it is fixed in code (src/lib/site.ts). Assign products to categories in the product editor. Collections are editable under Collections." />
      <Table head={["Category", "Slug", "Products"]}>
        {CATEGORIES.map((c) => <tr key={c.slug}><Td className="font-semibold">{c.name}</Td><Td className="text-muted">{c.slug}</Td><Td>{c.slug === "new-drops" ? "auto (new + limited)" : counts.find((x) => x._id === c.slug)?.n ?? 0}</Td></tr>)}
      </Table>
    </>
  );
}
