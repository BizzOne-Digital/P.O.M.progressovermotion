"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Menu, Search, ShoppingBag, User } from "lucide-react";
import { Logo } from "./Logo";
import { MAIN_NAV, SHOP_LINKS, COLLECTION_LINKS } from "./nav";
import { useCart } from "@/providers/CartProvider";
import { SearchOverlay } from "./SearchOverlay";
import { MobileMenu } from "./MobileMenu";

export function Header({ logoUrl }: { logoUrl?: string }) {
  const [menu, setMenu] = useState<null | "shop" | "collections">(null);
  const [search, setSearch] = useState(false);
  const [mobile, setMobile] = useState(false);
  const { count, setOpen } = useCart();
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && setMenu(null);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-ink text-white" onMouseLeave={() => setMenu(null)}>
      <div className="container-x flex h-[72px] lg:h-[84px] items-center justify-between">
        <div className="flex items-center gap-3">
          <button className="lg:hidden -ml-2 p-2" aria-label="Open menu" onClick={() => setMobile(true)}><Menu size={22} /></button>
          <Logo src={logoUrl || undefined} />
        </div>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-9">
            {MAIN_NAV.map((n) => (
              <li key={n.label} onMouseEnter={() => setMenu(n.menu ?? null)}>
                <Link href={n.href} className="group flex items-center gap-1.5 py-8 text-[12.5px] font-semibold uppercase tracking-[0.1em]"
                  aria-haspopup={n.menu ? "true" : undefined} aria-expanded={n.menu ? menu === n.menu : undefined}
                  onFocus={() => setMenu(n.menu ?? null)}>
                  <span className="link-underline pb-0.5">{n.label}</span>
                  {n.menu && <ChevronDown size={13} className={menu === n.menu ? "rotate-180 transition" : "transition"} />}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-1 sm:gap-3">
          <button aria-label="Search" className="p-2" onClick={() => setSearch(true)}><Search size={20} strokeWidth={1.6} /></button>
          <Link aria-label="Account" href="/account" className="hidden sm:block p-2"><User size={20} strokeWidth={1.6} /></Link>
          <button aria-label={`Shopping bag, ${count} items`} className="relative p-2" onClick={() => setOpen(true)}>
            <ShoppingBag size={20} strokeWidth={1.6} />
            <span className="absolute right-0 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-ivory px-1 text-[9px] font-bold text-ink">{count}</span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menu && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}
            className="absolute inset-x-0 top-full hidden border-t border-line-dark bg-ink lg:block" onMouseEnter={() => setMenu(menu)}>
            <div className="container-x py-10">
              {menu === "shop" ? (
                <ul className="grid grid-cols-3 gap-x-16 gap-y-4 max-w-3xl">
                  {SHOP_LINKS.map((l) => <li key={l.label}><Link href={l.href} onClick={() => setMenu(null)} className="link-underline text-[15px] uppercase tracking-[0.12em] text-white/80 hover:text-white">{l.label}</Link></li>)}
                  <li><Link href="/shop" onClick={() => setMenu(null)} className="link-underline text-[15px] font-bold uppercase tracking-[0.12em]">Shop All</Link></li>
                </ul>
              ) : (
                <ul className="grid grid-cols-3 gap-4">
                  {COLLECTION_LINKS.map((c) => (
                    <li key={c.href}>
                      <Link href={c.href} onClick={() => setMenu(null)} className="group relative block aspect-[16/9] overflow-hidden">
                        <Image src={c.image} alt="" fill sizes="33vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                        <span className="absolute inset-0 bg-gradient-to-r from-black/70 to-transparent" />
                        <span className="absolute bottom-5 left-5 font-display text-[15px] uppercase">{c.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <SearchOverlay open={search} onClose={() => setSearch(false)} />
      <MobileMenu open={mobile} onClose={() => setMobile(false)} />
    </header>
  );
}
