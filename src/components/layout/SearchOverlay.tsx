"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X } from "lucide-react";
import { formatPrice } from "@/lib/site";

type Hit = { slug: string; name: string; price: number; image: string };

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  useEffect(() => {
    if (!open) return;
    setTimeout(() => input.current?.focus(), 50);
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  useEffect(() => {
    if (q.trim().length < 2) { setHits([]); return; }
    const ctl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: ctl.signal }).then((r) => r.json()).then((d) => setHits(d.results ?? [])).catch(() => {});
    }, 250);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [q]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div role="dialog" aria-modal="true" aria-label="Search" className="fixed inset-0 z-50 bg-ink/95 text-white"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
          <motion.div className="container-x pt-10" initial={{ y: -20 }} animate={{ y: 0 }}>
            <div className="flex justify-end"><button aria-label="Close search" onClick={onClose} className="p-2"><X /></button></div>
            <form onSubmit={(e) => { e.preventDefault(); onClose(); router.push(`/shop?q=${encodeURIComponent(q)}`); }} className="mt-6 flex items-center gap-4 border-b border-white/30 pb-4">
              <Search size={22} />
              <label htmlFor="site-search" className="sr-only">Search products</label>
              <input id="site-search" ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="SEARCH P.O.M." className="w-full bg-transparent font-display text-xl md:text-3xl uppercase outline-none placeholder:text-white/30" />
            </form>
            <ul className="mt-8 grid grid-cols-2 gap-6 md:grid-cols-4">
              {hits.map((h) => (
                <li key={h.slug}>
                  <Link href={`/product/${h.slug}`} onClick={onClose} className="group block">
                    <div className="relative aspect-[4/5] overflow-hidden bg-warm"><Image src={h.image} alt={h.name} fill sizes="25vw" className="object-cover transition-transform duration-500 group-hover:scale-105" /></div>
                    <p className="mt-3 font-grotesk text-[15px] font-semibold uppercase">{h.name}</p>
                    <p className="text-[15px] font-bold">{formatPrice(h.price)}</p>
                  </Link>
                </li>
              ))}
            </ul>
            {q.length >= 2 && hits.length === 0 && <p className="mt-8 text-[15px] text-white/60">No products match &ldquo;{q}&rdquo;.</p>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
