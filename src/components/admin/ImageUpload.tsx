"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import { Upload, X, RefreshCw } from "lucide-react";

const MAX_ORIGINAL = 8 * 1024 * 1024;
const TARGET = 3.8 * 1024 * 1024;
const OK = ["image/jpeg", "image/png", "image/webp", "image/gif"];

/** Resize/compress in the browser so uploads stay under Vercel's function body limit. GIFs are sent as-is. */
async function compress(file: File): Promise<File> {
  if (file.type === "image/gif" || file.size <= 1.5 * 1024 * 1024) return file;
  const bmp = await createImageBitmap(file);
  let maxDim = 2400, quality = 0.85;
  for (let attempt = 0; attempt < 6; attempt++) {
    const scale = Math.min(1, maxDim / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale); canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", quality));
    if (blob && blob.size <= TARGET) return new File([blob], file.name.replace(/\.[^.]+$/, ".webp"), { type: "image/webp" });
    quality -= 0.1; maxDim = Math.round(maxDim * 0.85);
  }
  throw new Error("Could not compress image below 4MB.");
}

export function ImageUpload({ value, onChange, folder = "products", label }: { value?: string; onChange: (url: string) => void; folder?: "products" | "gallery" | "pages" | "misc"; label?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [err, setErr] = useState<string>();
  const [drag, setDrag] = useState(false);
  const [dims, setDims] = useState<string>();

  async function handle(file?: File) {
    setErr(undefined);
    if (!file) return;
    if (!OK.includes(file.type)) return setErr("Use JPEG, PNG, WebP or GIF.");
    if (file.size > MAX_ORIGINAL) return setErr("Original must be 8MB or smaller.");
    try {
      setProgress(0);
      const f = await compress(file);
      const fd = new FormData(); fd.append("file", f); fd.append("folder", folder);
      const res = await new Promise<{ success: boolean; url?: string; error?: string }>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", "/api/upload");
        xhr.upload.onprogress = (e) => e.lengthComputable && setProgress(Math.round((e.loaded / e.total) * 100));
        xhr.onload = () => { try { resolve(JSON.parse(xhr.responseText)); } catch { reject(new Error("Upload failed")); } };
        xhr.onerror = () => reject(new Error("Network error"));
        xhr.send(fd);
      });
      if (!res.success || !res.url) throw new Error(res.error || "Upload failed");
      onChange(res.url);
    } catch (e) { setErr((e as Error).message); } finally { setProgress(null); }
  }

  return (
    <div>
      {label && <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.15em]">{label}</p>}
      <div onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={(e) => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files[0]); }}
        className={`relative grid aspect-[4/5] w-full max-w-[200px] place-items-center border border-dashed ${drag ? "border-ink bg-warm" : "border-line bg-[#FAF8F4]"}`}>
        {value ? (
          <>
            <Image src={value} alt="" fill sizes="200px" className="object-cover" onLoad={(e) => setDims(`${e.currentTarget.naturalWidth}×${e.currentTarget.naturalHeight}`)} />
            <div className="absolute right-1 top-1 flex gap-1">
              <button type="button" aria-label="Replace image" onClick={() => input.current?.click()} className="grid h-7 w-7 place-items-center bg-white"><RefreshCw size={13} /></button>
              <button type="button" aria-label="Remove image" onClick={() => onChange("")} className="grid h-7 w-7 place-items-center bg-white"><X size={13} /></button>
            </div>
          </>
        ) : (
          <button type="button" onClick={() => input.current?.click()} className="flex flex-col items-center gap-2 p-4 text-center text-xs text-muted"><Upload size={18} />Drop or choose image<br />(max 8MB)</button>
        )}
        {progress !== null && <div className="absolute inset-0 grid place-items-center bg-white/80 text-sm font-bold" aria-live="polite">{progress < 100 ? `Uploading ${progress}%` : "Processing..."}</div>}
      </div>
      {dims && value && <p className="mt-1 text-[10px] text-muted">{dims}px</p>}
      {err && <p role="alert" className="mt-1 text-xs text-burgundy">{err}</p>}
      <input ref={input} type="file" accept={OK.join(",")} className="hidden" onChange={(e) => { handle(e.target.files?.[0]); e.target.value = ""; }} />
    </div>
  );
}
