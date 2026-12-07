"use client";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { saveContentAction } from "@/app/admin/actions";
import type { ContentKey } from "@/lib/content-schema";
import { ImageUpload } from "./ImageUpload";

/**
 * Structured JSON editor: server validates against the Zod schema for this key before publishing,
 * so malformed content can never reach the storefront. Upload panel provides image URLs to paste.
 */
export function ContentEditor({ contentKey, initial, help }: { contentKey: ContentKey; initial: unknown; help?: string }) {
  const [text, setText] = useState(JSON.stringify(initial, null, 2));
  const [pending, start] = useTransition();
  const [uploaded, setUploaded] = useState("");
  function save() {
    let data: unknown;
    try { data = JSON.parse(text); } catch (e) { return toast.error(`Invalid JSON: ${(e as Error).message}`); }
    start(async () => { const r = await saveContentAction(contentKey, data); r.error ? toast.error(r.error) : toast.success(r.ok); });
  }
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_260px]">
      <div className="bg-white p-5">
        {help && <p className="mb-4 text-sm text-muted">{help}</p>}
        <label htmlFor="json" className="sr-only">Content</label>
        <textarea id="json" spellCheck={false} value={text} onChange={(e) => setText(e.target.value)} className="h-[65vh] w-full border border-line p-4 font-mono text-[12px] leading-relaxed outline-none focus:border-ink" />
        <div className="mt-4 flex gap-3">
          <button onClick={save} disabled={pending} className="btn-dark h-10 px-6 disabled:opacity-60">{pending ? "Publishing..." : "Save & Publish"}</button>
          <button onClick={() => setText(JSON.stringify(initial, null, 2))} className="btn-outline h-10 px-6">Reset</button>
        </div>
      </div>
      <aside className="h-fit space-y-3 bg-white p-5">
        <p className="eyebrow">Upload Image</p>
        <ImageUpload folder="pages" value={uploaded} onChange={setUploaded} />
        {uploaded && <><p className="text-xs text-muted">Copy this URL into an image field:</p><input readOnly value={uploaded} onFocus={(e) => e.target.select()} className="field h-9 text-xs" /></>}
      </aside>
    </div>
  );
}
