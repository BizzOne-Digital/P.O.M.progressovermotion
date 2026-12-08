import type { Metadata } from "next";
import { getCustomer } from "@/lib/auth";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ cancelled?: string; payment?: string }> }) {
  const sp = await searchParams;
  const c = await getCustomer();
  return (
    <div className="container-x py-12">
      <h1 className="mb-8 font-display text-2xl uppercase">Checkout</h1>
      {sp.cancelled && <p role="status" className="mb-6 border border-line bg-white p-4 text-[15px]">Payment was cancelled. Your items are held for a short time — you can try again below.</p>}
      {sp.payment === "failed" && <p role="alert" className="mb-6 border border-burgundy p-4 text-[15px] text-burgundy">Payment could not be confirmed. You have not been charged twice — please try again or contact info@wearpom.com.</p>}
      <CheckoutForm loggedIn={!!c} defaultEmail={c?.email} defaultAddress={c?.address as never} />
    </div>
  );
}
