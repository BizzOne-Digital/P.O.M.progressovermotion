import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/lib/site";

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  const ld = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.label, item: it.href ? `${SITE.url}${it.href}` : undefined })) };
  return (
    <nav aria-label="Breadcrumb" className="text-[11px] uppercase tracking-[0.15em]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <ol className="flex flex-wrap gap-2">
        {items.map((it, i) => (
          <li key={i} className="flex gap-2">
            {it.href ? <Link href={it.href} className="link-underline opacity-70 hover:opacity-100">{it.label}</Link> : <span aria-current="page">{it.label}</span>}
            {i < items.length - 1 && <span aria-hidden className="opacity-50">/</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageBanner({ eyebrow, title, description, image, crumbs }: { eyebrow?: string; title: string; description?: string; image?: string; crumbs: { label: string; href?: string }[] }) {
  return (
    <section className={`relative overflow-hidden ${image ? "bg-deep text-white" : "bg-ivory"}`}>
      {image && (<><Image src={image} alt="" fill priority sizes="100vw" className="object-cover" /><span className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-black/20" /></>)}
      <div className={`container-x relative ${image ? "py-20 md:py-28" : "py-12 md:py-16"}`}>
        <Breadcrumbs items={crumbs} />
        {eyebrow && <p className="eyebrow mt-8">{eyebrow}</p>}
        <h1 className="mt-3 font-display text-[clamp(1.8rem,4.5vw,3.5rem)] uppercase leading-[1.02]">{title}</h1>
        {description && <p className="mt-4 max-w-xl text-[15px] leading-relaxed opacity-85">{description}</p>}
      </div>
    </section>
  );
}
