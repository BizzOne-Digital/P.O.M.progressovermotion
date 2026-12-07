import type { Metadata } from "next";
import { PageBanner } from "@/components/shared/PageHeader";
import { Accordion } from "@/components/product/Accordion";
import { getContent } from "@/services/content";
export const metadata: Metadata = { title: "FAQ", alternates: { canonical: "/faq" } };

export default async function FAQPage() {
  const faq = await getContent("faq");
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.flatMap((c) => c.items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } }))) };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <PageBanner eyebrow="Support" title="Frequently Asked Questions" crumbs={[{ label: "Home", href: "/" }, { label: "FAQ" }]} />
      <div className="container-x max-w-3xl space-y-12 pb-20">
        {faq.map((cat) => (
          <section key={cat.category}><h2 className="eyebrow mb-4">{cat.category}</h2><Accordion items={cat.items.map((i) => ({ title: i.q, body: <p>{i.a}</p> }))} /></section>
        ))}
      </div>
    </>
  );
}
