import { connectDB, hasDb } from "@/lib/db";
import { PromotionModel } from "@/models/Promotion";
import { formatPrice } from "@/lib/site";
import { Badge, NoDb, PageTitle, Table, Td } from "@/components/admin/ui";
import { savePromotionAction, togglePromotionAction } from "../../actions";
export const metadata = { title: "Promotions" };

type P = { _id: string; code: string; type: string; value: number; minOrder: number; usageLimit?: number; usedCount: number; startsAt?: Date; endsAt?: Date; active: boolean; productSlugs: string[]; collections: string[] };

export default async function Promotions() {
  if (!hasDb()) return <NoDb />;
  await connectDB();
  const promos = await PromotionModel.find().sort({ createdAt: -1 }).lean<P[]>();
  return (
    <>
      <PageTitle title="Promotions" sub="Discounts are validated and calculated on the server at checkout." />
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Table head={["Code", "Discount", "Min order", "Used", "Window", "Scope", "Status"]}>
          {promos.length === 0 && <tr><Td className="text-muted">No promotions yet.</Td></tr>}
          {promos.map((p) => (
            <tr key={p._id}>
              <Td className="font-bold">{p.code}</Td><Td>{p.type === "percent" ? `${p.value}%` : formatPrice(p.value)}</Td><Td>{formatPrice(p.minOrder)}</Td>
              <Td>{p.usedCount}{p.usageLimit != null ? ` / ${p.usageLimit}` : ""}</Td>
              <Td className="text-xs">{p.startsAt?.toLocaleDateString() ?? "—"} → {p.endsAt?.toLocaleDateString() ?? "—"}</Td>
              <Td className="text-xs">{[...p.productSlugs, ...p.collections].join(", ") || "All"}</Td>
              <Td><form action={togglePromotionAction}><input type="hidden" name="code" value={p.code} /><button aria-label={`Toggle ${p.code}`}><Badge tone={p.active ? "good" : "neutral"}>{p.active ? "Active" : "Inactive"}</Badge></button></form></Td>
            </tr>
          ))}
        </Table>
        <div className="h-fit bg-white p-5">
          <p className="eyebrow mb-4">Create / update (same code overwrites)</p>
          <PromoForm />
        </div>
      </div>
    </>
  );
}

function PromoForm() {
  return (
    <form action={async (fd) => { "use server"; await savePromotionAction(undefined, fd); }} className="space-y-3 text-sm">
      {[["code", "Code", "text"], ["value", "Value (% or $)", "number"], ["minOrder", "Minimum order ($)", "number"], ["usageLimit", "Usage limit (blank = unlimited)", "number"], ["startsAt", "Starts", "datetime-local"], ["endsAt", "Expires", "datetime-local"], ["productSlugs", "Eligible product slugs (comma-sep, blank = all)", "text"], ["collections", "Eligible collections (comma-sep)", "text"]].map(([n, l, t]) => (
        <div key={n}><label htmlFor={`pr-${n}`} className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em]">{l}</label><input id={`pr-${n}`} name={n} type={t} step="0.01" defaultValue={n === "minOrder" ? "0" : undefined} required={n === "code" || n === "value"} className="field h-10" /></div>
      ))}
      <div><label htmlFor="pr-type" className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em]">Type</label><select id="pr-type" name="type" className="field h-10"><option value="percent">Percentage</option><option value="fixed">Fixed amount</option></select></div>
      <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked className="accent-ink" /> Active</label>
      <button className="btn-dark w-full">Save Promotion</button>
    </form>
  );
}
