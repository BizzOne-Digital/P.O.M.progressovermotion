import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/shared/Reveal";

export type Drop = { status: "upcoming" | "active" | "ended"; eyebrow: string; title: string; description: string; fabricImage: string; productImage: string; shopHref: string; upcomingHref: string; releaseDate?: string };

export function DropSection({ drop }: { drop: Drop }) {
  if (drop.status === "ended") return null;
  return (
    <section className="grid bg-ivory lg:grid-cols-[40%_60%]" aria-labelledby="drop-title">
      <Reveal y={0} className="relative min-h-[300px] overflow-hidden bg-ink lg:min-h-[420px]">
        <Image src={drop.fabricImage} alt="Close-up of heavyweight black fabric" fill sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" />
        <span className="absolute inset-0 grid place-items-center">
          <span className="text-center text-white/85 drop-shadow-lg">
            <span className="block font-display text-4xl md:text-5xl">P.O.M.</span>
            <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.3em]">Progress Over Motion</span>
          </span>
        </span>
      </Reveal>
      <div className="grid items-center gap-8 px-5 py-12 md:grid-cols-[1.1fr_1fr] md:px-10">
        <Reveal>
          <p className="eyebrow tracking-[0.45em]">{drop.eyebrow}</p>
          <h2 id="drop-title" className="mt-4 font-display text-[clamp(1.6rem,2.8vw,2.4rem)] uppercase leading-tight">{drop.title}</h2>
          <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-ink/80">{drop.description}</p>
          {drop.status === "upcoming" && drop.releaseDate && !Number.isNaN(Date.parse(drop.releaseDate)) && <p className="mt-3 text-[12px] font-bold uppercase tracking-[0.2em]">Releases {new Date(drop.releaseDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>}
          <div className="mt-7 flex flex-wrap gap-3">
            {drop.status === "active" && <Link href={drop.shopHref} className="btn-dark px-6">Shop the Drop <ArrowRight size={16} /></Link>}
            <Link href={drop.upcomingHref} className="btn-outline px-6">Coming Soon</Link>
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
