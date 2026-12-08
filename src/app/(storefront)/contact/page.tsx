import type { Metadata } from "next";
import Link from "next/link";
import { PageBanner } from "@/components/shared/PageHeader";
import { ContactForm } from "@/components/shared/ContactForm";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Contact", description: "Get in touch with P.O.M. customer service.", alternates: { canonical: "/contact" } };

export default function ContactPage() {
  return (
    <>
      <PageBanner eyebrow="Customer Service" title="Get In Touch" crumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
      <div className="container-x grid gap-14 pb-20 lg:grid-cols-[1fr_1.6fr]">
        <div className="space-y-6 text-[17px] leading-relaxed text-ink/85">
          <p>Questions about an order, sizing or a drop? Send us a message and our team will reply by email.</p>
          <div><p className="eyebrow">Email</p><a href={`mailto:${SITE.email}`} className="mt-2 inline-block font-semibold underline">{SITE.email}</a></div>
          <div className="space-y-2"><Link href="/faq" className="block underline">Frequently Asked Questions</Link><Link href="/shipping-returns" className="block underline">Shipping &amp; Returns</Link></div>
        </div>
        <ContactForm />
      </div>
    </>
  );
}
