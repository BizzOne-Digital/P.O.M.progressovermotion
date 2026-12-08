import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Collection } from "@/lib/types";
import { Reveal } from "@/components/shared/Reveal";

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-center gap-6 md:gap-10">
      <span className="h-px w-10 md:w-16 bg-ink/50" />
      <h2 className="text-center text-[15px] md:text-[17px] font-bold uppercase tracking-[0.45em]">{children}</h2>
      <span className="h-px w-10 md:w-16 bg-ink/50" />
    </div>
  );
}

export function CollectionCards({ collections }: { collections: Collection[] }) {
  return (
    <section className="bg-ivory py-14 md:py-16">
      <div className="container-x">
        <Reveal><SectionTitle>Explore Our Collections</SectionTitle></Reveal>
        <ul className="mt-10 grid snap-x snap-mandatory auto-cols-[85%] grid-flow-col gap-3 overflow-x-auto sm:auto-cols-auto sm:grid-flow-row sm:grid-cols-3 sm:overflow-visible">
          {collections.map((c, n) => (
            <li key={c.slug} className="snap-start">
              <Reveal delay={n * 0.1}>
                <Link href={`/collections/${c.slug}`} className="group relative block aspect-[3/2] overflow-hidden bg-ink text-white">
                  <Image src={c.image} alt={`${c.name} collection`} fill sizes="(min-width:640px) 33vw, 85vw" className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105" />
                  <span className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/30 to-transparent transition-opacity duration-500 group-hover:opacity-90" />
                  <span className="absolute inset-y-0 left-6 md:left-8 flex flex-col justify-center transition-transform duration-500 group-hover:-translate-y-1">
                    <span className="font-display text-lg md:text-xl uppercase">{c.name}</span>
                    <span className="mt-1 text-[10px] md:text-[11px] font-semibold uppercase tracking-[0.3em] text-white/85">{c.subtitle}</span>
                  </span>
                  <ArrowRight aria-hidden strokeWidth={1.2} className="absolute bottom-6 left-6 md:left-8 transition-transform duration-500 group-hover:translate-x-2" />
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
