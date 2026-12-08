import Link from "next/link";
import { Logo } from "./Logo";
import { SITE } from "@/lib/site";
import type { ContentData } from "@/lib/content-schema";

const COLS = [
  { title: "Shop", links: [["All Products", "/shop"], ["New Drops", "/new-drops"], ["Luxury Collection", "/collections/luxury"], ["Streetwear Collection", "/collections/streetwear"], ["Varsity Collection", "/collections/varsity"]] },
  { title: "Support", links: [["My Account", "/account"], ["Order Tracking", "/order-tracking"], ["Shipping & Returns", "/shipping-returns"], ["Size Guide", "/size-guide"], ["FAQ", "/faq"]] },
  { title: "About", links: [["Our Story", "/about"], ["Contact Us", "/contact"], ["Privacy Policy", "/privacy-policy"], ["Terms & Conditions", "/terms-and-conditions"]] },
];

const Instagram = () => (<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" /></svg>);
const TikTok = () => (<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden><path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 1 1-2.59-2.59c.27 0 .53.04.77.12V9.77a5.68 5.68 0 1 0 4.91 5.63V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3a4.3 4.3 0 0 1-3.24-1.48Z" /></svg>);

export function Footer({ settings }: { settings: ContentData<"settings"> }) {
  const socials = [{ label: "Instagram", href: settings.social.instagram, Icon: Instagram }, { label: "TikTok", href: settings.social.tiktok, Icon: TikTok }].filter((s) => s.href);
  const pay = [settings.payments.stripe && process.env.STRIPE_SECRET_KEY && "Visa · Mastercard · Amex · Apple Pay", settings.payments.paypal && process.env.PAYPAL_CLIENT_ID && "PayPal"].filter(Boolean);
  return (
    <footer className="bg-deep text-white">
      <div className="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1fr]">
        <div>
          <Logo src={settings.logoUrl || undefined} />
          <p className="mt-6 max-w-[260px] text-[15px] leading-relaxed text-white/70">A mindset. A lifestyle. A movement for those who refuse to settle.</p>
        </div>
        {COLS.map((c) => (
          <div key={c.title}>
            <p className="eyebrow mb-5 tracking-[0.2em]">{c.title}</p>
            <ul className="space-y-3">{c.links.map(([l, h]) => <li key={h}><Link href={h} className="link-underline text-[15px] text-white/70 hover:text-white">{l}</Link></li>)}</ul>
          </div>
        ))}
        <div>
          <p className="eyebrow mb-5 tracking-[0.2em]">Follow Us</p>
          <div className="flex gap-4">
            {socials.map(({ label, href, Icon }) => <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={`P.O.M. on ${label}`}><Icon /></a>)}
          </div>
          <a href={`mailto:${settings.email}`} className="link-underline mt-6 inline-block text-[15px] text-white/70">{settings.email}</a>
        </div>
      </div>
      <div className="border-t border-line-dark">
        <div className="container-x flex flex-wrap justify-between gap-3 py-6 text-[11px] text-white/50"><p>&copy; {new Date().getFullYear()} {SITE.fullName}. All Rights Reserved.</p>{pay.length > 0 && <p aria-label="Accepted payment methods">{pay.join(" · ")}</p>}</div>
      </div>
    </footer>
  );
}
