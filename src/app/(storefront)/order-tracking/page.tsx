import type { Metadata } from "next";
import { PageBanner } from "@/components/shared/PageHeader";
import { TrackOrder } from "@/components/checkout/TrackOrder";
export const metadata: Metadata = { title: "Order Tracking", robots: { index: false } };

export default function OrderTrackingPage() {
  return (
    <>
      <PageBanner eyebrow="Support" title="Track Your Order" description="Enter your order number and the email used at checkout." crumbs={[{ label: "Home", href: "/" }, { label: "Order Tracking" }]} />
      <div className="container-x max-w-3xl pb-20"><TrackOrder /></div>
    </>
  );
}
