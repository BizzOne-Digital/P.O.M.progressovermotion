"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { ImageUpload } from "./ImageUpload";
import { saveProductAction, type ProductInputT } from "@/app/admin/actions";
import { CATEGORIES } from "@/lib/site";

const toCents = (v: string) => (v.trim() === "" ? null : Math.round(Number(v) * 100));
const fromCents = (c?: number | null) => (c == null ? "" : (c / 100).toFixed(2));
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const EMPTY_PRODUCT: ProductInputT = {
  name: "", slug: "", sku: "", shortDescription: "", description: "", category: "hoodies", collections: [], price: 0, compareAtPrice: null,
  status: "draft", featured: false, newArrival: true, limitedEdition: false, releaseDate: null,
  images: { front: "", back: "", gallery: [], alt: "" }, colors: [{ name: "Black", hex: "#111111" }], sizes: ["S", "M", "L", "XL"], variants: [],
  material: "", fit: "", care: "", seo: { title: "", description: "" },
};

export function ProductForm({ id, initial, collections }: { id: string | null; initial: ProductInputT; collections: { slug: string; name: string }[] }) {
  const [p, setP] = useState<ProductInputT>(initial);
  const [price, setPrice] = useState(fromCents(initial.price));
  const [compare, setCompare] = useState(fromCents(initial.compareAtPrice));
  const [pending, start] = useTransition();
  const router = useRouter();
  const set = <K extends keyof ProductInputT>(k: K, v: ProductInputT[K]) => setP((x) => ({ ...x, [k]: v }));

  function generateVariants() {
    const next = p.colors.flatMap((c) => p.sizes.map((s) => {
      const ex = p.variants.find((v) => v.color === c.name && v.size === s);
      return ex ?? { sku: `${p.sku || "SKU"}-${c.name.slice(0, 3).toUpperCase()}-${s}`.replace(/\s+/g, ""), color: c.name, size: s, stock: 0, price: null };
    }));
    set("variants", next);
  }

  function save() {
    start(async () => {
      const r = await saveProductAction(id, { ...p, price: toCents(price) ?? 0, compareAtPrice: toCents(compare) });
      if (r.error) return void toast.error(r.error);
      toast.success("Product saved.");
      if (!id && r.id) router.push(`/admin/products/${r.id}`); else router.refresh();
    });
  }

  const input = "field h-10 bg-white";
  const lbl = "mb-1 block text-[11px] font-semibold uppercase tracking-[0.15em]";
  const box = "bg-white p-5 space-y-4";

  return (
    <form onSubmit={(e) => { e.preventDefault(); save(); }} className="grid gap-6 xl:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <section className={box}>
          <div className="grid gap-4 md:grid-cols-2">
            <div><label className={lbl} htmlFor="pn">Name</label><input id="pn" required className={input} value={p.name} onChange={(e) => { set("name", e.target.value); if (!id) set("slug", slugify(e.target.value)); }} /></div>
            <div><label className={lbl} htmlFor="ps">Slug</label><input id="ps" required className={input} value={p.slug} onChange={(e) => set("slug", slugify(e.target.value))} /></div>
            <div><label className={lbl} htmlFor="psku">Base SKU</label><input id="psku" required className={input} value={p.sku} onChange={(e) => set("sku", e.target.value.toUpperCase())} /></div>
            <div><label className={lbl} htmlFor="pcat">Category</label><select id="pcat" className={input} value={p.category} onChange={(e) => set("category", e.target.value)}>{CATEGORIES.filter((c) => c.slug !== "new-drops").map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></div>
          </div>
          <div><label className={lbl} htmlFor="psd">Short description</label><input id="psd" className={input} value={p.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} /></div>
          <div><label className={lbl} htmlFor="pd">Full description</label><textarea id="pd" rows={5} className="field h-auto bg-white py-2" value={p.description} onChange={(e) => set("description", e.target.value)} /></div>
        </section>

        <section className={box}>
          <h2 className="eyebrow">Images</h2>
          <div className="flex flex-wrap gap-5">
            <ImageUpload label="Front" value={p.images.front} onChange={(u) => set("images", { ...p.images, front: u })} />
            <ImageUpload label="Back (hover)" value={p.images.back} onChange={(u) => set("images", { ...p.images, back: u })} />
            {p.images.gallery.map((g, i) => <ImageUpload key={i} label={`Detail ${i + 1}`} value={g} onChange={(u) => set("images", { ...p.images, gallery: u ? p.images.gallery.map((x, j) => (j === i ? u : x)) : p.images.gallery.filter((_, j) => j !== i) })} />)}
            {p.images.gallery.length < 12 && <ImageUpload label="Add detail image" value="" onChange={(u) => u && set("images", { ...p.images, gallery: [...p.images.gallery, u] })} />}
          </div>
          <div><label className={lbl} htmlFor="palt">Image alt text</label><input id="palt" className={input} value={p.images.alt} onChange={(e) => set("images", { ...p.images, alt: e.target.value })} placeholder="e.g. Black oversized hoodie, front view" /></div>
        </section>

        <section className={box}>
          <h2 className="eyebrow">Colors, Sizes &amp; Variants</h2>
          <div className="space-y-2">
            {p.colors.map((c, i) => (
              <div key={i} className="flex items-center gap-2">
                <input aria-label="Color name" className={`${input} max-w-[180px]`} value={c.name} onChange={(e) => set("colors", p.colors.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
                <input aria-label="Color hex" type="color" value={c.hex} onChange={(e) => set("colors", p.colors.map((x, j) => (j === i ? { ...x, hex: e.target.value } : x)))} className="h-10 w-12 border border-line" />
                <button type="button" aria-label="Remove color" onClick={() => set("colors", p.colors.filter((_, j) => j !== i))}><Trash2 size={15} /></button>
              </div>
            ))}
            <button type="button" onClick={() => set("colors", [...p.colors, { name: "", hex: "#111111" }])} className="flex items-center gap-1 text-xs underline"><Plus size={13} /> Add color</button>
          </div>
          <div><label className={lbl} htmlFor="psz">Sizes (comma-separated)</label><input id="psz" className={input} value={p.sizes.join(", ")} onChange={(e) => set("sizes", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))} /></div>
          <button type="button" onClick={generateVariants} className="btn-outline h-9 px-4">Generate / sync variants</button>
          {p.variants.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-[10px] uppercase tracking-wider text-muted"><tr><th className="py-2 text-left">Variant</th><th className="text-left">SKU</th><th className="text-left">Stock</th><th className="text-left">Price override ($)</th><th /></tr></thead>
                <tbody>{p.variants.map((v, i) => (
                  <tr key={i} className="border-t border-line">
                    <td className="py-2 pr-3 whitespace-nowrap">{v.color} / {v.size}</td>
                    <td className="pr-3"><input aria-label="Variant SKU" className={`${input} h-9 min-w-[170px]`} value={v.sku} onChange={(e) => set("variants", p.variants.map((x, j) => (j === i ? { ...x, sku: e.target.value.toUpperCase() } : x)))} /></td>
                    <td className="pr-3"><input aria-label="Stock" type="number" min={0} className={`${input} h-9 w-24`} value={v.stock} onChange={(e) => set("variants", p.variants.map((x, j) => (j === i ? { ...x, stock: Math.max(0, parseInt(e.target.value || "0")) } : x)))} /></td>
                    <td className="pr-3"><input aria-label="Price override" type="number" min={0} step="0.01" className={`${input} h-9 w-28`} value={fromCents(v.price)} onChange={(e) => set("variants", p.variants.map((x, j) => (j === i ? { ...x, price: toCents(e.target.value) } : x)))} /></td>
                    <td><button type="button" aria-label="Remove variant" onClick={() => set("variants", p.variants.filter((_, j) => j !== i))}><Trash2 size={15} /></button></td>
                  </tr>))}</tbody>
              </table>
            </div>
          )}
        </section>

        <section className={box}>
          <h2 className="eyebrow">Details</h2>
          {(["material", "fit", "care"] as const).map((k) => <div key={k}><label className={lbl} htmlFor={`p-${k}`}>{k === "care" ? "Care instructions" : k === "fit" ? "Fit information" : "Material"}</label><textarea id={`p-${k}`} rows={2} className="field h-auto bg-white py-2" value={p[k]} onChange={(e) => set(k, e.target.value)} /></div>)}
        </section>

        <section className={box}>
          <h2 className="eyebrow">SEO</h2>
          <div><label className={lbl} htmlFor="pst">SEO title ({p.seo.title.length}/70)</label><input id="pst" maxLength={70} className={input} value={p.seo.title} onChange={(e) => set("seo", { ...p.seo, title: e.target.value })} /></div>
          <div><label className={lbl} htmlFor="psdd">SEO description ({p.seo.description.length}/170)</label><input id="psdd" maxLength={170} className={input} value={p.seo.description} onChange={(e) => set("seo", { ...p.seo, description: e.target.value })} /></div>
        </section>
      </div>

      <aside className="space-y-6">
        <section className={`${box} xl:sticky xl:top-8`}>
          <div><label className={lbl} htmlFor="pst2">Status</label>
            <select id="pst2" className={input} value={p.status} onChange={(e) => set("status", e.target.value as ProductInputT["status"])}>
              <option value="draft">Draft (hidden)</option><option value="active">Active</option><option value="coming-soon">Coming soon</option><option value="archived">Archived</option>
            </select></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className={lbl} htmlFor="pp">Price ($)</label><input id="pp" required type="number" min={0} step="0.01" className={input} value={price} onChange={(e) => setPrice(e.target.value)} /></div>
            <div><label className={lbl} htmlFor="pcp">Compare-at ($)</label><input id="pcp" type="number" min={0} step="0.01" className={input} value={compare} onChange={(e) => setCompare(e.target.value)} /></div>
          </div>
          <div><label className={lbl} htmlFor="prd">Release date</label><input id="prd" type="datetime-local" className={input} value={p.releaseDate ?? ""} onChange={(e) => set("releaseDate", e.target.value || null)} /></div>
          <fieldset><legend className={lbl}>Collections</legend>{collections.map((c) => (
            <label key={c.slug} className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-ink" checked={p.collections.includes(c.slug)} onChange={(e) => set("collections", e.target.checked ? [...p.collections, c.slug] : p.collections.filter((x) => x !== c.slug))} />{c.name}</label>))}</fieldset>
          <fieldset className="space-y-1">{(["featured", "newArrival", "limitedEdition"] as const).map((k) => (
            <label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-ink" checked={p[k]} onChange={(e) => set(k, e.target.checked)} />{{ featured: "Featured", newArrival: "New arrival", limitedEdition: "Limited edition" }[k]}</label>))}</fieldset>
          <button disabled={pending} className="btn-dark w-full disabled:opacity-60">{pending ? "Saving..." : "Save Product"}</button>
        </section>
      </aside>
    </form>
  );
}
