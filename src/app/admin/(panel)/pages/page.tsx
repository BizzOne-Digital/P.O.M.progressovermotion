import Link from "next/link";
import { loadContentUncached } from "@/services/content";
import { Badge, PageTitle, Table, Td } from "@/components/admin/ui";
export const metadata = { title: "Page Content" };

export default async function Pages() {
  const rows = await Promise.all((["page-privacy-policy", "page-terms-and-conditions"] as const).map(async (k) => ({ k, d: await loadContentUncached(k) })));
  return (
    <>
      <PageTitle title="Page Content" sub="Legal pages stay unpublished (placeholder notice) until approved. Homepage, FAQ, size guide and shipping text are under their own menu items." />
      <Table head={["Page", "Status", ""]}>
        {rows.map(({ k, d }) => <tr key={k}><Td className="font-semibold">{d.title}</Td><Td><Badge tone={d.published ? "good" : "warn"}>{d.published ? "Published" : "Draft"}</Badge></Td><Td><Link className="underline" href={`/admin/content/${k}`}>Edit</Link></Td></tr>)}
      </Table>
    </>
  );
}
