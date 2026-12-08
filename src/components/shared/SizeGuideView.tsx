"use client";
import { useState } from "react";
import type { ContentData } from "@/lib/content-schema";

export function SizeGuideView({ guides }: { guides: ContentData<"size-guides"> }) {
  const [tab, setTab] = useState(0);
  const [unit, setUnit] = useState<"in" | "cm">("in");
  const g = guides[tab];
  const fmt = (v: number) => (unit === "in" ? v.toFixed(1) : (v * 2.54).toFixed(1));
  return (
    <div>
      <div role="tablist" aria-label="Garment type" className="flex flex-wrap gap-2">
        {guides.map((x, i) => <button key={x.category} role="tab" aria-selected={i === tab} onClick={() => setTab(i)} className={`h-10 border px-4 text-[11px] font-bold uppercase tracking-[0.15em] ${i === tab ? "border-ink bg-ink text-ivory" : "border-line bg-white"}`}>{x.category}</button>)}
      </div>
      <div className="mt-6 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
        Units:
        {(["in", "cm"] as const).map((u) => <button key={u} aria-pressed={unit === u} onClick={() => setUnit(u)} className={`h-8 w-12 border ${unit === u ? "border-ink bg-ink text-ivory" : "border-line"}`}>{u}</button>)}
      </div>
      <div role="tabpanel" className="mt-6">
        {g && g.rows.length && g.columns.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] border-collapse bg-white text-[15px]">
              <caption className="sr-only">{g.category} measurements in {unit === "in" ? "inches" : "centimeters"}</caption>
              <thead><tr className="border-b border-line text-[11px] uppercase tracking-wider"><th scope="col" className="p-3 text-left">Size</th>{g.columns.map((c) => <th key={c} scope="col" className="p-3 text-left">{c}</th>)}</tr></thead>
              <tbody>{g.rows.map((r) => <tr key={r.size} className="border-b border-line"><th scope="row" className="p-3 text-left font-bold">{r.size}</th>{r.values.map((v, i) => <td key={i} className="p-3 tabular-nums">{fmt(v)}</td>)}</tr>)}</tbody>
            </table>
          </div>
        ) : <p className="bg-white p-6 text-[15px] text-ink/80">Measurements for {g?.category ?? "this category"} are being finalized. Contact us for sizing help.</p>}
        {g?.notes && <p className="mt-4 text-[15px] text-ink/80">{g.notes}</p>}
      </div>
    </div>
  );
}
