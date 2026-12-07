import Link from "next/link";
import { stripeEnabled } from "@/lib/stripe";
import { paypalEnabled } from "@/lib/paypal";
import { loadContentUncached } from "@/services/content";
import { Badge, Card, PageTitle } from "@/components/admin/ui";
export const metadata = { title: "Payment Settings" };

export default async function Payments() {
  const s = await loadContentUncached("settings");
  const rows = [
    { name: "Stripe (cards, Apple Pay)", configured: stripeEnabled(), enabled: s.payments.stripe, webhook: Boolean(process.env.STRIPE_WEBHOOK_SECRET), mode: process.env.STRIPE_SECRET_KEY?.startsWith("sk_live") ? "LIVE" : "TEST" },
    { name: "PayPal", configured: paypalEnabled(), enabled: s.payments.paypal, webhook: true, mode: process.env.PAYPAL_MODE === "live" ? "LIVE" : "SANDBOX" },
  ];
  return (
    <>
      <PageTitle title="Payment Settings" sub="API keys are set as server environment variables only and are never shown here." />
      <div className="grid gap-4 md:grid-cols-2">
        {rows.map((r) => (
          <Card key={r.name}>
            <p className="font-semibold">{r.name}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge tone={r.configured ? "good" : "bad"}>{r.configured ? "Keys configured" : "Keys missing"}</Badge>
              <Badge tone={r.enabled ? "good" : "neutral"}>{r.enabled ? "Enabled" : "Disabled"}</Badge>
              {r.configured && <Badge tone={r.mode === "LIVE" ? "good" : "warn"}>{r.mode}</Badge>}
              {r.name.startsWith("Stripe") && <Badge tone={r.webhook ? "good" : "bad"}>{r.webhook ? "Webhook secret set" : "Webhook secret missing"}</Badge>}
            </div>
          </Card>
        ))}
      </div>
      <p className="mt-6 text-sm">Turn a method on or off under <Link className="underline" href="/admin/content/settings">Website Settings → payments</Link>. A method only shows at checkout when it is both configured and enabled.</p>
    </>
  );
}
