"use client";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";

export function Newsletter({ heading = "Get Exclusive Drops & Early Access" }: { heading?: string }) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!consent) return toast.error("Please confirm you'd like to receive emails from P.O.M.");
    setBusy(true);
    try {
      const r = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, consent }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Something went wrong");
      toast.success(d.message);
      setEmail("");
    } catch (err) {
      toast.error((err as Error).message);
    } finally { setBusy(false); }
  }
  return (
    <section id="newsletter" className="bg-ivory py-10 md:py-12">
      <div className="container-x flex flex-col items-center justify-center gap-6 lg:flex-row lg:gap-14">
        <h2 className="text-center font-grotesk text-[15px] md:text-[17px] font-bold uppercase tracking-[0.2em]">{heading}</h2>
        <form onSubmit={submit} className="w-full max-w-[520px]">
          <div className="flex">
            <label htmlFor="nl-email" className="sr-only">Email address</label>
            <input id="nl-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" className="field border-ink" />
            <button disabled={busy} className="btn-dark h-12 shrink-0 px-6 disabled:opacity-60">{busy ? "..." : "Subscribe"} <ArrowRight size={16} /></button>
          </div>
          <label className="mt-3 flex items-start gap-2 text-[11px] text-muted">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 accent-ink" />
            I agree to receive emails about drops and early access. Unsubscribe anytime.
          </label>
        </form>
      </div>
    </section>
  );
}
