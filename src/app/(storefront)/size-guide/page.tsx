import type { Metadata } from "next";
import { PageBanner } from "@/components/shared/PageHeader";
import { SizeGuideView } from "@/components/shared/SizeGuideView";
import { getContent } from "@/services/content";
export const metadata: Metadata = { title: "Size Guide", alternates: { canonical: "/size-guide" } };

const Diagram = () => (
  <svg viewBox="0 0 200 180" className="h-44 w-auto" role="img" aria-label="Diagram showing chest measured armpit to armpit and length measured shoulder to hem">
    <path d="M60 20 L85 12 Q100 24 115 12 L140 20 L180 55 L160 75 L145 62 L145 165 L55 165 L55 62 L40 75 L20 55 Z" fill="none" stroke="#111" strokeWidth="2" />
    <line x1="55" y1="72" x2="145" y2="72" stroke="#790F1B" strokeWidth="1.5" strokeDasharray="4 3" /><text x="100" y="66" textAnchor="middle" fontSize="9" fill="#790F1B">CHEST</text>
    <line x1="165" y1="18" x2="165" y2="165" stroke="#790F1B" strokeWidth="1.5" strokeDasharray="4 3" /><text x="172" y="95" fontSize="9" fill="#790F1B" transform="rotate(90 172 95)">LENGTH</text>
  </svg>
);

export default async function SizeGuidePage() {
  const guides = await getContent("size-guides");
  return (
    <>
      <PageBanner eyebrow="Support" title="Size Guide" crumbs={[{ label: "Home", href: "/" }, { label: "Size Guide" }]} />
      <div className="container-x grid gap-12 pb-20 lg:grid-cols-[1fr_300px]">
        <SizeGuideView guides={guides} />
        <aside className="space-y-4 text-[15px] leading-relaxed text-ink/80">
          <Diagram />
          <p><b>Chest:</b> lay the garment flat and measure from armpit to armpit.</p>
          <p><b>Length:</b> from the highest point of the shoulder to the hem.</p>
          <p><b>Waist:</b> across the waistband, laid flat.</p>
          <p><b>Fit:</b> most P.O.M. pieces are cut oversized. Take your usual size for the intended relaxed look, or size down for a closer fit.</p>
        </aside>
      </div>
    </>
  );
}
