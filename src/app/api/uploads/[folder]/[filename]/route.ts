import { connectDB, hasDb } from "@/lib/db";
import { StoredUploadModel } from "@/models/StoredUpload";
import { FILENAME_RE, isFolder } from "@/lib/uploads";

export const runtime = "nodejs";
const notFound = () => new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });

export async function GET(req: Request, { params }: { params: Promise<{ folder: string; filename: string }> }) {
  const { folder, filename } = await params;
  // Next decodes params; reject anything outside the strict whitelist (blocks .., slashes, encoded traversal).
  if (!isFolder(folder) || !FILENAME_RE.test(filename) || !hasDb()) return notFound();
  await connectDB();
  const doc = await StoredUploadModel.findOne({ folder, filename }).select("+data mimeType size").lean<{ data: { buffer: ArrayBuffer } | Buffer; mimeType: string; size: number }>();
  if (!doc) return notFound();
  const etag = `"${filename}"`; // filenames are unique and immutable
  if (req.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers: { ETag: etag } });
  const body = Buffer.isBuffer(doc.data) ? doc.data : Buffer.from((doc.data as { buffer: ArrayBuffer }).buffer);
  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": doc.mimeType,
      "Content-Length": String(body.length),
      "Cache-Control": "public, max-age=31536000, immutable",
      ETag: etag,
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; img-src 'self'",
      "Content-Disposition": "inline",
    },
  });
}
