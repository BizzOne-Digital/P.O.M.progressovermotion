import type { Metadata } from "next";
import { PageBanner } from "@/components/shared/PageHeader";
import { Prose } from "@/components/shared/Prose";
import { getContent } from "@/services/content";
import { SITE, formatPrice } from "@/lib/site";
export const metadata: Metadata = { title: "Shipping & Returns", alternates: { canonical: "/shipping-returns" } };

export default async function ShippingReturnsPage() {
  const s = await getContent("shipping");
  return (
    <>
      <PageBanner eyebrow="Support" title="Shipping & Returns" crumbs={[{ label: "Home", href: "/" }, { label: "Shipping & Returns" }]} />
      <Prose>
        <h2>Shipping</h2>
        <p>We ship {s.regions ? s.regions.toLowerCase() : "nationwide"}.{s.processingTime && ` Orders are processed within ${s.processingTime}.`}</p>
        {s.methods.length > 0 ? (
          <ul className="list-disc pl-5">{s.methods.map((m) => <li key={m.id}><b>{m.label}</b> — {m.price === 0 ? "Free" : formatPrice(m.price)}{m.estimate && ` · ${m.estimate}`}</li>)}</ul>
        ) : <p>Shipping rates and estimated delivery times are shown at checkout.</p>}
        {s.freeOver != null && <p>Free shipping on orders over {formatPrice(s.freeOver)}.</p>}
        <h2>Returns &amp; Exchanges</h2>
        <p>Returns and exchanges are accepted within 14 days of delivery. Items must be unworn, unwashed, undamaged, and have all original tags attached.</p>
        <p>Customers are responsible for return shipping costs unless the item received is defective or incorrect.</p>
        <p>Exchanges are subject to inventory availability.</p>
        <p>Original shipping charges are non-refundable unless the return is due to our error.</p>
        <p>Items marked as final sale cannot be returned, except where required by law.</p>
        <p>To initiate a return or exchange, please contact <a href={`mailto:${SITE.email}`}>{SITE.email}</a> with your order number.</p>
      </Prose>
    </>
  );
}
