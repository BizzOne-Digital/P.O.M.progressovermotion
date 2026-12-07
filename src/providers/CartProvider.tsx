"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartItem = { sku: string; slug: string; name: string; image: string; color: string; size: string; price: number; qty: number; maxQty: number };
type Ctx = {
  items: CartItem[]; count: number; subtotal: number; open: boolean;
  setOpen: (o: boolean) => void; add: (i: CartItem) => void; setQty: (sku: string, q: number) => void; remove: (sku: string) => void; clear: () => void;
};
const CartContext = createContext<Ctx | null>(null);
const KEY = "pom_cart_v1";

/**
 * Client cart is a convenience only. Prices shown here are display values —
 * checkout re-prices every line server-side from the database.
 */
export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [open, setOpen] = useState(false);
  useEffect(() => { try { setItems(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch {} }, []);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(items)); }, [items]);

  const add = useCallback((i: CartItem) => {
    setItems((prev) => {
      const ex = prev.find((p) => p.sku === i.sku);
      if (ex) return prev.map((p) => (p.sku === i.sku ? { ...p, qty: Math.min(p.qty + i.qty, p.maxQty) } : p));
      return [...prev, { ...i, qty: Math.min(i.qty, i.maxQty) }];
    });
    setOpen(true);
  }, []);
  const setQty = useCallback((sku: string, q: number) => setItems((p) => p.map((i) => (i.sku === sku ? { ...i, qty: Math.max(1, Math.min(q, i.maxQty)) } : i))), []);
  const remove = useCallback((sku: string) => setItems((p) => p.filter((i) => i.sku !== sku)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(() => ({
    items, open, setOpen, add, setQty, remove, clear,
    count: items.reduce((n, i) => n + i.qty, 0),
    subtotal: items.reduce((n, i) => n + i.qty * i.price, 0),
  }), [items, open, add, setQty, remove, clear]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => {
  const c = useContext(CartContext);
  if (!c) throw new Error("useCart must be used inside CartProvider");
  return c;
};
