import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/shared/Reveal";

export type Drop = { status: "upcoming" | "active" | "ended"; eyebrow: string; title: string; description: string; fabricImage: string; productImage: string; shopHref: string; upcomingHref: string; releaseDate?: string };

export function DropSection({ drop }: { drop: Drop }) {
  if (drop.status === "ended") return null;
  return (
    <section className="grid bg-ivory lg:grid-cols-[40%_60%]" aria-labelledby="drop-title">
      <Reveal y={0} className="relative min-h-[300px] overflow-hidden bg-ink lg:min-h-[560px]">
        <Image src={drop.fabricImage} alt="Close-up of heavyweight black fabric" fill sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" />
      </Reveal>
      <div className="grid items-center gap-8 px-5 py-12 md:grid-cols-[1.1fr_1fr] md:px-10">
        <Reveal>
          <p className="eyebrow tracking-[0.45em]">{drop.eyebrow}</p>
          {drop.status === "upcoming" && <p className="mt-5 inline-block bg-burgundy px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.25em] text-white">Coming Soon</p>}
          <h2 id="drop-title" className="mt-4 font-display text-[clamp(1.9rem,3.4vw,3rem)] uppercase leading-tight">{drop.title}</h2>
          <p className="mt-5 max-w-md text-[18px] md:text-[20px] leading-relaxed text-ink/85">{drop.description}</p>
          {drop.status === "upcoming" && drop.releaseDate && !Number.isNaN(Date.parse(drop.releaseDate)) && <p className="mt-3 text-[12px] font-bold uppercase tracking-[0.2em]">Releases {new Date(drop.releaseDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>}
          <div className="mt-7 flex flex-wrap gap-3">
            {drop.status === "active" ? (
              <><Link href={drop.shopHref} className="btn-dark px-6">Shop the Drop <ArrowRight size={16} /></Link><Link href={drop.upcomingHref} className="btn-outline px-6">Early Access</Link></>
            ) : (
              <><Link href={drop.upcomingHref} className="btn-dark px-6">Get Early Access <ArrowRight size={16} /></Link><Link href={drop.shopHref} className="btn-outline px-6">Preview the Drop</Link></>
            )}
          </div>
        </Reveal>
        <Reveal delay={0.15} y={0}>
          <div className="relative aspect-[4/3] overflow-hidden">
            <Image src={drop.productImage} alt="Burgundy and black tracksuit flat-lay" fill sizes="(min-width:1024px) 30vw, 100vw" className="object-cover" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
