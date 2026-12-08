import Link from "next/link";
import { CATEGORIES } from "@/lib/site";
import type { ShopQuery } from "@/services/catalog";

const COLLECTIONS = [["luxury", "Luxury"], ["streetwear", "Streetwear"], ["varsity", "Varsity"]];
const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const COLORS = [["Black", "#111111"], ["Ivory", "#F5F1E8"], ["Burgundy", "#790F1B"]];

/** Plain GET form: filters live in the URL, work without JS, and are shareable. */
export function ShopFilters({ sq, basePath = "/shop" }: { sq: ShopQuery; basePath?: string }) {
  const radio = (name: keyof ShopQuery, value: string, label: React.ReactNode) => (
    <label className="flex cursor-pointer items-center gap-2 text-[15px]">
      <input type="radio" name={name} value={value} defaultChecked={sq[name] === value} className="accent-ink" /> {label}
    </label>
  );
  return (
    <form action={basePath} className="space-y-8 text-ink">
      {sq.q && <input type="hidden" name="q" value={sq.q} />}
      <div>
        <label htmlFor="sort" className="eyebrow tracking-[0.2em]">Sort</label>
        <select id="sort" name="sort" defaultValue={sq.sort ?? "newest"} className="field mt-3 h-10">
          <option value="newest">Newest</option><option value="featured">Featured</option>
          <option value="price-asc">Price: Low to High</option><option value="price-desc">Price: High to Low</option><option value="name">Name A–Z</option>
        </select>
      </div>
      <fieldset><legend className="eyebrow mb-3 tracking-[0.2em]">Category</legend>
        <div className="space-y-2">{radio("category", "", "All")}{CATEGORIES.map((c) => <div key={c.slug}>{radio("category", c.slug, c.name)}</div>)}</div>
      </fieldset>
      <fieldset><legend className="eyebrow mb-3 tracking-[0.2em]">Collection</legend>
        <div className="space-y-2">{radio("collection", "", "All")}{COLLECTIONS.map(([v, l]) => <div key={v}>{radio("collection", v, l)}</div>)}</div>
      </fieldset>
      <fieldset><legend className="eyebrow mb-3 tracking-[0.2em]">Size</legend>
        <div className="grid grid-cols-3 gap-2">
          {SIZES.map((s) => (
            <label key={s} className="cursor-pointer"><input type="radio" name="size" value={s} defaultChecked={sq.size === s} className="peer sr-only" />
              <span className="grid h-9 place-items-center border border-line bg-white text-[12px] peer-checked:border-ink peer-checked:bg-ink peer-checked:text-ivory peer-focus-visible:outline-2">{s}</span></label>
          ))}
        </div>
      </fieldset>
      <fieldset><legend className="eyebrow mb-3 tracking-[0.2em]">Color</legend>
        <div className="space-y-2">{COLORS.map(([n, h]) => <div key={n}>{radio("color", n, <><span className="h-3 w-3 rounded-full border border-line" style={{ background: h }} />{n}</>)}</div>)}</div>
      </fieldset>
      <fieldset><legend className="eyebrow mb-3 tracking-[0.2em]">Price (USD)</legend>
        <div className="flex gap-2">
          <label className="sr-only" htmlFor="min">Minimum price</label><input id="min" name="min" type="number" min={0} placeholder="Min" defaultValue={sq.min} className="field h-10" />
          <label className="sr-only" htmlFor="max">Maximum price</label><input id="max" name="max" type="number" min={0} placeholder="Max" defaultValue={sq.max} className="field h-10" />
        </div>
      </fieldset>
      <label className="flex items-center gap-2 text-[15px]"><input type="checkbox" name="inStock" value="1" defaultChecked={sq.inStock === "1"} className="accent-ink" /> In stock only</label>
      <div className="flex gap-2">
        <button className="btn-dark h-11 flex-1 px-4">Apply</button>
        <Link href={basePath} className="btn-outline h-11 px-4">Clear</Link>
      </div>
    </form>
  );
}
