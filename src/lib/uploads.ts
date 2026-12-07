export const UPLOAD_FOLDERS = ["products", "gallery", "pages", "misc"] as const;
export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];
/** Stored/transport cap kept under Vercel's 4.5MB function body limit incl. multipart overhead. Client compresses 8MB originals below this. */
export const MAX_STORED_BYTES = 4 * 1024 * 1024 - 64 * 1024;
export const FILENAME_RE = /^[a-z0-9][a-z0-9-]{0,80}\.(jpg|png|webp|gif)$/;

/** Detect type from magic bytes — never trust the client MIME. SVG is deliberately unsupported. */
export function sniffImage(b: Uint8Array): { mime: string; ext: string } | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { mime: "image/jpeg", ext: "jpg" };
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { mime: "image/png", ext: "png" };
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38) return { mime: "image/gif", ext: "gif" };
  if (String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP") return { mime: "image/webp", ext: "webp" };
  return null;
}
export const isFolder = (f: string): f is UploadFolder => (UPLOAD_FOLDERS as readonly string[]).includes(f);
