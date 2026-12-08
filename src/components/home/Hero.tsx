"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export type HeroSlide = { eyebrow: string; title: [string, string]; subtitle: string; description: string; cta: string; href: string; image: string; mobileImage?: string; alt: string };

const ease = [0.22, 1, 0.36, 1] as const;
const item = (d: number) => ({ initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, delay: d, ease } });

export function Hero({ slides }: { slides: HeroSlide[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || slides.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % slides.length), 7000);
    return () => clearInterval(t);
  }, [paused, slides.length]);
  const s = slides[i];
  return (
    <section aria-roledescription="carousel" aria-label="Featured campaigns" className="relative h-[calc(100svh-108px)] min-h-[560px] max-h-[800px] overflow-hidden bg-deep text-white"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <AnimatePresence initial={false}>
        <motion.div key={i} className="absolute inset-0" initial={{ opacity: 0, scale: 1.03 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ opacity: { duration: 0.9 }, scale: { duration: 6, ease: "linear" } }}>
          <Image src={s.image} alt={s.alt} fill priority={i === 0} sizes="100vw" className="hidden object-cover object-[70%_center] md:block" />
          <Image src={s.mobileImage ?? s.image} alt={s.alt} fill priority={i === 0} sizes="100vw" className="object-cover object-[65%_center] md:hidden" />
        </motion.div>
      </AnimatePresence>
      <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent md:via-black/30" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent md:hidden" />
      <div className="container-x relative flex h-full flex-col justify-end pb-24 md:justify-center md:pb-0">
        <div key={i} className="max-w-[640px]">
          {s.eyebrow && <motion.p {...item(0.05)} className="eyebrow mb-6 tracking-[0.4em]">{s.eyebrow}</motion.p>}
          <h1 className="font-display uppercase leading-[0.98] text-[clamp(2rem,6.2vw,5.25rem)]">
            <motion.span {...item(0.15)} className="block">{s.title[0]}</motion.span>
            <motion.span {...item(0.25)} className="block">{s.title[1]}</motion.span>
          </h1>
          <motion.p {...item(0.4)} className="mt-7 text-[12px] md:text-[17px] font-semibold uppercase tracking-[0.32em]">{s.subtitle}</motion.p>
          <motion.p {...item(0.5)} className="mt-5 max-w-[420px] text-[16px] md:text-[17px] leading-relaxed text-white/85">{s.description}</motion.p>
          <motion.div {...item(0.6)} className="mt-8">
            <Link href={s.href} className="btn-light min-w-[200px]">{s.cta} <ArrowRight size={16} /></Link>
          </motion.div>
        </div>
      </div>
      <div className="container-x absolute inset-x-0 bottom-8 flex gap-3" role="tablist" aria-label="Choose slide">
        {slides.map((sl, n) => (
          <button key={n} role="tab" aria-selected={n === i} aria-label={`Slide ${n + 1}: ${sl.title.join(" ")}`} onClick={() => setI(n)}
            className={`h-2.5 w-2.5 rounded-full border border-white transition-colors ${n === i ? "bg-white" : "bg-transparent"}`} />
        ))}
      </div>
    </section>
  );
}
