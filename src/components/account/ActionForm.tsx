"use client";
import { useActionState } from "react";
import type { FormState } from "@/app/(auth)/actions";

type Field = { name: string; label: string; type?: string; autoComplete?: string; required?: boolean; defaultValue?: string; full?: boolean };

export function ActionForm({ action, fields, submit, hidden, cols = 1 }: { action: (s: FormState, fd: FormData) => Promise<FormState>; fields: Field[]; submit: string; hidden?: Record<string, string>; cols?: 1 | 2 }) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className="space-y-5">
      {hidden && Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <div className={`grid gap-5 ${cols === 2 ? "sm:grid-cols-2" : ""}`}>
        {fields.map((f) => (
          <div key={f.name} className={f.full ? "sm:col-span-2" : ""}>
            <label htmlFor={`f-${f.name}`} className="text-[11px] font-semibold uppercase tracking-[0.15em]">{f.label}</label>
            <input id={`f-${f.name}`} name={f.name} type={f.type ?? "text"} autoComplete={f.autoComplete} required={f.required ?? true} defaultValue={f.defaultValue} className="field mt-1.5" />
          </div>
        ))}
      </div>
      {state?.error && <p role="alert" className="text-[15px] text-burgundy">{state.error}</p>}
      {state?.ok && <p role="status" className="text-[15px] text-ink">{state.ok}</p>}
      <button disabled={pending} className="btn-dark w-full disabled:opacity-60">{pending ? "Please wait..." : submit}</button>
    </form>
  );
}
