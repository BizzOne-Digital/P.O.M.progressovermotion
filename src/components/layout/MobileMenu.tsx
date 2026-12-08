"use client";
import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Plus, Minus } from "lucide-react";
import { Drawer } from "@/components/shared/Drawer";
import { MAIN_NAV, SHOP_LINKS, COLLECTION_LINKS } from "./nav";

export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [sub, setSub] = useState<string | null>(null);
  return (
    <Drawer open={open} onClose={onClose} side="left" title="Menu" dark>
      <nav className="flex-1 overflow-y-auto px-6 py-4" aria-label="Mobile">
        <ul>
          {MAIN_NAV.map((n, i) => {
            const children = n.menu === "shop" ? SHOP_LINKS : n.menu === "collections" ? COLLECTION_LINKS : null;
            return (
              <motion.li key={n.label} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 + i * 0.05 }} className="border-b border-line-dark">
                {children ? (
                  <>
                    <button className="flex w-full items-center justify-between py-4 font-display text-[15px] uppercase" aria-expanded={sub === n.label} onClick={() => setSub(sub === n.label ? null : n.label)}>
                      {n.label}{sub === n.label ? <Minus size={16} /> : <Plus size={16} />}
                    </button>
                    {sub === n.label && (
                      <ul className="pb-4 pl-3 space-y-3">
                        {children.map((c) => <li key={c.label}><Link href={c.href} onClick={onClose} className="text-[15px] uppercase tracking-[0.12em] text-white/75">{c.label}</Link></li>)}
                      </ul>
                    )}
                  </>
                ) : (
                  <Link href={n.href} onClick={onClose} className="block py-4 font-display text-[15px] uppercase">{n.label}</Link>
                )}
              </motion.li>
            );
          })}
        </ul>
        <div className="mt-8 space-y-3 text-[12px] uppercase tracking-[0.15em] text-white/70">
          <Link href="/account" onClick={onClose} className="block">My Account</Link>
          <Link href="/wishlist" onClick={onClose} className="block">Wishlist</Link>
          <Link href="/order-tracking" onClick={onClose} className="block">Order Tracking</Link>
        </div>
      </nav>
    </Drawer>
  );
}
