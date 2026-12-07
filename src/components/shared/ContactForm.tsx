"use client";
import { useState } from "react";
import { toast } from "sonner";

export function ContactForm() {
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Could not send your message.");
      toast.success("Message received. We'll reply by email.");
      form.reset();
    } catch (err) { toast.error((err as Error).message); } finally { setBusy(false); }
  }
  const f = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div><label htmlFor={name} className="eyebrow tracking-[0.2em]">{label}</label><input id={name} name={name} className="field mt-2" {...props} /></div>
  );
  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">{f("name", "Full Name", { required: true, maxLength: 120, autoComplete: "name" })}{f("email", "Email", { required: true, type: "email", autoComplete: "email" })}</div>
      <div className="grid gap-5 sm:grid-cols-2">{f("orderNumber", "Order Number (optional)", { maxLength: 40 })}{f("subject", "Subject", { required: true, maxLength: 160 })}</div>
      <div><label htmlFor="message" className="eyebrow tracking-[0.2em]">Message</label><textarea id="message" name="message" required maxLength={4000} rows={6} className="field mt-2 h-auto py-3" /></div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <button disabled={busy} className="btn-dark disabled:opacity-60">{busy ? "Sending..." : "Send Message"}</button>
    </form>
  );
}
