import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCustomer } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { OrderModel } from "@/models/Order";
import { formatPrice } from "@/lib/site";
import { ActionForm } from "@/components/account/ActionForm";
import { logoutAction } from "@/app/(auth)/actions";
import { changePasswordAction, updateProfileAction } from "./actions";

export const metadata: Metadata = { title: "My Account", robots: { index: false } };
export const dynamic = "force-dynamic";

type O = { _id: string; orderNumber: string; createdAt: string; total: number; paymentStatus: string; fulfillmentStatus: string; trackingNumber?: string; carrier?: string; items: { name: string; qty: number; color: string; size: string }[] };

export default async function AccountPage() {
  const c = await getCustomer();
  if (!c) redirect("/login?next=/account");
  await connectDB();
  // Ownership enforced by customerId filter — customers only ever see their own orders.
  const orders = await OrderModel.find({ customerId: c._id, paymentStatus: { $ne: "pending" } }).sort({ createdAt: -1 }).limit(50).lean<O[]>();
  const a = (c.address ?? {}) as Record<string, string>;
  return (
    <div className="container-x py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">My Account</p><h1 className="mt-2 font-display text-2xl uppercase">Welcome{c.firstName ? `, ${c.firstName}` : ""}</h1></div>
        <div className="flex gap-3"><Link href="/wishlist" className="btn-outline h-10 px-5">Wishlist</Link><form action={logoutAction}><button className="btn-dark h-10 px-5">Log Out</button></form></div>
      </div>
      <div className="mt-12 grid gap-14 lg:grid-cols-[1.3fr_1fr]">
        <section aria-labelledby="orders-h">
          <h2 id="orders-h" className="eyebrow mb-5">Order History</h2>
          {orders.length === 0 ? <p className="text-[15px] text-muted">No orders yet. <Link href="/shop" className="underline">Start shopping</Link>.</p> : (
            <ul className="space-y-3">{orders.map((o) => (
              <li key={o._id}><details className="group bg-white p-5">
                <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2 text-[15px]">
                  <span className="font-bold">{o.orderNumber}</span><span className="text-muted">{new Date(o.createdAt).toLocaleDateString()}</span>
                  <span className="text-[11px] font-bold uppercase tracking-wider">{o.paymentStatus === "paid" ? o.fulfillmentStatus : o.paymentStatus}</span><span className="font-bold">{formatPrice(o.total)}</span>
                </summary>
                <ul className="mt-4 space-y-1 border-t border-line pt-4 text-[15px]">{o.items.map((i, n) => <li key={n}>{i.qty} × {i.name} ({i.color} / {i.size})</li>)}</ul>
                {o.trackingNumber && <p className="mt-3 text-[15px]">{o.carrier}: {o.trackingNumber}</p>}
              </details></li>))}</ul>
          )}
        </section>
        <div className="space-y-12">
          <section><h2 className="eyebrow mb-5">Profile &amp; Default Address</h2>
            <ActionForm action={updateProfileAction} submit="Save" cols={2} fields={[
              { name: "firstName", label: "First name", defaultValue: c.firstName ?? "", required: false }, { name: "lastName", label: "Last name", defaultValue: c.lastName ?? "", required: false },
              { name: "name", label: "Ship-to name", defaultValue: a.name ?? "", required: false, full: true }, { name: "line1", label: "Address", defaultValue: a.line1 ?? "", required: false, full: true },
              { name: "line2", label: "Apt / suite", defaultValue: a.line2 ?? "", required: false }, { name: "city", label: "City", defaultValue: a.city ?? "", required: false },
              { name: "state", label: "State", defaultValue: a.state ?? "", required: false }, { name: "postalCode", label: "ZIP", defaultValue: a.postalCode ?? "", required: false },
              { name: "phone", label: "Phone", defaultValue: a.phone ?? "", required: false, full: true }]} />
          </section>
          <section><h2 className="eyebrow mb-5">Change Password</h2>
            <ActionForm action={changePasswordAction} submit="Update Password" fields={[{ name: "currentPassword", label: "Current password", type: "password", autoComplete: "current-password" }, { name: "newPassword", label: "New password", type: "password", autoComplete: "new-password" }]} />
          </section>
          <p className="text-[15px] text-muted">Signed in as {c.email}</p>
        </div>
      </div>
    </div>
  );
}
