"use client";
import { useEffect, useState } from "react";
const KEY = "pom_wishlist_v1";
const EVT = "pom-wishlist";
const read = (): string[] => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };

/** Guest wishlist (localStorage). Synced to the Wishlist model for signed-in customers in Phase 2. */
export function useWishlist() {
  const [list, setList] = useState<string[]>([]);
  useEffect(() => {
    setList(read());
    const h = () => setList(read());
    window.addEventListener(EVT, h);
    return () => window.removeEventListener(EVT, h);
  }, []);
  const toggle = (slug: string) => {
    const cur = read();
    const next = cur.includes(slug) ? cur.filter((s) => s !== slug) : [...cur, slug];
    localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(EVT));
  };
  return { list, has: (s: string) => list.includes(s), toggle };
}
