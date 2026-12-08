"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

export type Announcement = { text: string; cta?: string; href?: string };

export function AnnouncementBar({ items }: { items: Announcement[] }) {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || items.length < 2) return;
    const t = setInterval(() => { setDir(1); setI((n) => (n + 1) % items.length); }, 6000);
    return () => clearInterval(t);
  }, [paused, items.length]);
  if (!items.length) return null;
  const go = (d: number) => { setDir(d); setI((n) => (n + d + items.length) % items.length); };
  const a = items[i];
  return (
    <div className="bg-ivory text-ink" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="container-x flex h-11 items-center justify-center gap-6">
        <button aria-label="Previous announcement" onClick={() => go(-1)} className="p-1"><ChevronLeft size={14} /></button>
        <div className="relative h-full w-full max-w-xl overflow-hidden" aria-live="polite">
          <AnimatePresence initial={false} custom={dir} mode="popLayout">
            <motion.p key={i} custom={dir} initial={{ x: dir * 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -dir * 40, opacity: 0 }} transition={{ duration: 0.45, ease: "easeOut" }}
              className="absolute inset-0 flex items-center justify-center gap-3 truncate text-[12px] sm:text-[14px] font-semibold uppercase tracking-[0.14em]">
              <span className="truncate">{a.text}</span>
              {a.cta && a.href && (<><span aria-hidden className="hidden sm:inline">|</span><Link href={a.href} className="hidden sm:inline underline underline-offset-4">{a.cta}</Link></>)}
            </motion.p>
          </AnimatePresence>
        </div>
        <button aria-label="Next announcement" onClick={() => go(1)} className="p-1"><ChevronRight size={14} /></button>
      </div>
    </div>
  );
}
