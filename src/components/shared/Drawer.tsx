"use client";
import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

/** Accessible side drawer: focus trap-lite, Escape to close, scroll lock. */
export function Drawer({ open, onClose, side = "right", title, children, dark }: { open: boolean; onClose: () => void; side?: "left" | "right"; title: string; children: React.ReactNode; dark?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", k); prev?.focus(); };
  }, [open, onClose]);
  const x = side === "right" ? "100%" : "-100%";
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-50 bg-black/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title}
            className={`fixed top-0 z-50 flex h-full w-full max-w-[420px] flex-col outline-none ${side === "right" ? "right-0" : "left-0"} ${dark ? "bg-ink text-white" : "bg-ivory text-ink"}`}
            initial={{ x }} animate={{ x: 0 }} exit={{ x }} transition={{ type: "tween", duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
            <div className={`flex h-16 items-center justify-between border-b px-6 ${dark ? "border-line-dark" : "border-line"}`}>
              <p className="eyebrow">{title}</p>
              <button aria-label="Close" onClick={onClose} className="p-2 -mr-2"><X size={20} /></button>
            </div>
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
