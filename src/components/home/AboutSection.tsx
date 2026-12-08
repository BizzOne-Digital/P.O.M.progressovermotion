import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/shared/Reveal";

export function AboutSection({ image, text }: { image: string; text: string }) {
  return (
    <section className="grid bg-deep text-ivory lg:grid-cols-2" aria-labelledby="about-title">
      <div className="relative min-h-[280px] lg:min-h-[340px] lg:[clip-path:polygon(0_0,100%_0,88%_100%,0_100%)]">
        <Image src={image} alt="Brutalist concrete architecture" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover grayscale" />
        <span className="absolute left-[18%] top-1/2 -translate-y-1/2 font-display text-4xl md:text-6xl text-black/70">P.O.M.</span>
      </div>
      <Reveal className="flex flex-col justify-center px-5 py-14 md:px-14">
        <h2 id="about-title" className="eyebrow tracking-[0.45em]">About P.O.M.</h2>
        <p className="mt-5 max-w-xl text-[16px] md:text-[17px] leading-relaxed text-ivory/85">
          {text}
        </p>
        <Link href="/about" className="btn-outline-light mt-8 self-start h-11 px-7">Our Story <ArrowRight size={16} /></Link>
      </Reveal>
    </section>
  );
}
