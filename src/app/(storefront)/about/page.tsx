import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageBanner } from "@/components/shared/PageHeader";
import { Reveal } from "@/components/shared/Reveal";
import { IMAGES } from "@/lib/seed-data";

export const metadata: Metadata = { title: "Our Story", description: "P.O.M. — Progress Over Motion. More than clothing. It's a mindset.", alternates: { canonical: "/about" } };
const VALUES = [["Ambition", "Aim higher with every step."], ["Discipline", "Consistency over convenience."], ["Individuality", "Express who you are through what you wear."], ["Continuous Growth", "Always becoming a better version of yourself."]];

export default function AboutPage() {
  return (
    <>
      <PageBanner eyebrow="Our Story" title="More Than Clothing. It's A Mindset." image={IMAGES.about} crumbs={[{ label: "Home", href: "/" }, { label: "About" }]} />
      <section className="container-x grid gap-12 py-20 lg:grid-cols-2 lg:items-center">
        <Reveal>
          <p className="eyebrow">Our Story</p>
          <div className="mt-6 space-y-5 text-[17px] leading-relaxed text-ink/85">
            <p>P.O.M. — Progress Over Motion is a premium streetwear and lifestyle brand built on the belief that movement means nothing without purpose.</p>
            <p>We represent ambition, discipline, individuality, and continuous growth.</p>
            <p>Our mission is to inspire people to become better versions of themselves while expressing their identity through fashion. Combining luxury aesthetics, modern streetwear, and timeless designs, we focus on quality, comfort, and attention to detail.</p>
          </div>
        </Reveal>
        <Reveal delay={0.1}><div className="relative aspect-[4/5]"><Image src={IMAGES.luxury} alt="P.O.M. hoodie editorial" fill sizes="50vw" className="object-cover" /></div></Reveal>
      </section>
      <section className="bg-deep py-20 text-ivory">
        <div className="container-x">
          <h2 className="font-display text-[clamp(1.6rem,3vw,2.5rem)] uppercase">Move With Purpose</h2>
          <ul className="mt-12 grid gap-px bg-line-dark sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(([t, d], i) => <li key={t} className="bg-deep p-8"><Reveal delay={i * 0.08}><p className="text-[11px] text-ivory/50">0{i + 1}</p><p className="mt-4 font-display text-base uppercase">{t}</p><p className="mt-3 text-[15px] text-ivory/70">{d}</p></Reveal></li>)}
          </ul>
        </div>
      </section>
      <section className="container-x py-20 text-center">
        <p className="mx-auto max-w-2xl font-grotesk text-xl md:text-2xl font-semibold uppercase leading-snug">P.O.M. is more than a clothing brand. It&apos;s a mindset, a lifestyle, and a movement for those who refuse to settle.</p>
        <Link href="/shop" className="btn-dark mt-10">Shop the Collection <ArrowRight size={16} /></Link>
      </section>
    </>
  );
}
