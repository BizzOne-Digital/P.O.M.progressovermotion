"use client";
import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { X, Maximize2 } from "lucide-react";

export function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  const [full, setFull] = useState(false);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  return (
    <div className="flex flex-col-reverse gap-3 md:flex-row">
      <ul className="flex gap-2 md:flex-col" aria-label="Product images">
        {images.map((src, i) => (
          <li key={src}><button aria-label={`View image ${i + 1}`} aria-current={i === active} onClick={() => setActive(i)} className={`relative block h-20 w-16 overflow-hidden border ${i === active ? "border-ink" : "border-transparent opacity-70"}`}>
            <Image src={src} alt="" fill sizes="64px" className="object-cover" /></button></li>
        ))}
      </ul>
      <div className="relative aspect-[4/5] flex-1 cursor-zoom-in overflow-hidden bg-warm"
        onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }); }}
        onMouseLeave={() => setZoom(null)} onClick={() => setFull(true)}>
        <Image src={images[active]} alt={alt} fill priority sizes="(min-width:1024px) 55vw, 100vw" className="object-cover transition-transform duration-300"
          style={zoom ? { transform: "scale(1.8)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined} />
        <button aria-label="Open full-screen gallery" onClick={(e) => { e.stopPropagation(); setFull(true); }} className="absolute bottom-3 right-3 grid h-10 w-10 place-items-center bg-ivory"><Maximize2 size={16} /></button>
      </div>
      <AnimatePresence>
        {full && (
          <motion.div role="dialog" aria-modal="true" aria-label="Full-screen gallery" className="fixed inset-0 z-50 overflow-y-auto bg-deep" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button autoFocus aria-label="Close gallery" onClick={() => setFull(false)} className="fixed right-4 top-4 z-10 grid h-11 w-11 place-items-center bg-ivory"><X /></button>
            <div className="mx-auto max-w-4xl space-y-2 py-4">{images.map((src) => <div key={src} className="relative aspect-[4/5]"><Image src={src} alt={alt} fill sizes="900px" className="object-cover" /></div>)}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
