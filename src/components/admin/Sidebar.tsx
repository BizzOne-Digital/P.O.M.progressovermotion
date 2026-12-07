"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";

const NAV = [
  ["Dashboard", "/admin/dashboard"], ["Products", "/admin/products"], ["Categories", "/admin/categories"], ["Collections", "/admin/content/collections"],
  ["Inventory", "/admin/inventory"], ["Orders", "/admin/orders"], ["Customers", "/admin/customers"], ["Promotions", "/admin/promotions"],
  ["Limited Drops", "/admin/drops"], ["Homepage", "/admin/content/homepage"], ["Page Content", "/admin/pages"], ["Media & Gallery", "/admin/gallery"],
  ["Newsletter Subscribers", "/admin/subscribers"], ["Contact Messages", "/admin/messages"], ["Size Guides", "/admin/content/size-guides"], ["FAQs", "/admin/content/faq"],
  ["Shipping Settings", "/admin/content/shipping"], ["Payment Settings", "/admin/payments"], ["Website Settings", "/admin/content/settings"], ["Account Settings", "/admin/account"],
];

export function Sidebar({ email, logout }: { email: string; logout: () => Promise<void> }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const nav = (
    <nav aria-label="Admin" className="flex h-full flex-col">
      <div className="px-6 py-6"><p className="font-display text-xl">P.O.M.</p><p className="mt-1 text-[10px] uppercase tracking-[0.3em] text-white/50">Admin</p></div>
      <ul className="flex-1 overflow-y-auto px-3">
        {NAV.map(([l, h]) => (
          <li key={h}><Link href={h} onClick={() => setOpen(false)} className={`block px-3 py-2 text-[13px] ${path.startsWith(h) ? "bg-white/10 font-semibold text-white" : "text-white/70 hover:text-white"}`}>{l}</Link></li>
        ))}
      </ul>
      <div className="border-t border-line-dark p-4 text-xs text-white/60">
        <p className="truncate">{email}</p>
        <div className="mt-3 flex gap-3"><Link href="/" target="_blank" className="underline">View store</Link><form action={logout}><button className="underline">Logout</button></form></div>
      </div>
    </nav>
  );
  return (
    <>
      <div className="flex h-14 items-center justify-between bg-ink px-4 text-white lg:hidden">
        <p className="font-display">P.O.M. Admin</p>
        <button aria-label="Open admin menu" onClick={() => setOpen(true)}><Menu /></button>
      </div>
      <aside className="fixed inset-y-0 left-0 hidden w-60 bg-ink text-white lg:block">{nav}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 bg-ink text-white"><button aria-label="Close" className="absolute right-3 top-5" onClick={() => setOpen(false)}><X /></button>{nav}</aside>
        </div>
      )}
    </>
  );
}
