import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { connectDB } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { StoredUploadModel } from "@/models/StoredUpload";
import { isFolder, MAX_STORED_BYTES, sniffImage } from "@/lib/uploads";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  if (!rateLimit(`up:${session.userId}`, 60, 60_000)) return NextResponse.json({ success: false, error: "Too many uploads" }, { status: 429 });
  const len = Number(req.headers.get("content-length") || 0);
  if (len > MAX_STORED_BYTES + 64 * 1024) return NextResponse.json({ success: false, error: "File too large after compression (max ~4MB)" }, { status: 413 });

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  const folder = String(form?.get("folder") || "");
  if (!isFolder(folder)) return NextResponse.json({ success: false, error: "Invalid folder" }, { status: 400 });
  if (!(file instanceof File)) return NextResponse.json({ success: false, error: "No file provided" }, { status: 400 });
  if (file.size === 0 || file.size > MAX_STORED_BYTES) return NextResponse.json({ success: false, error: "Invalid file size" }, { status: 413 });

  const buf = Buffer.from(await file.arrayBuffer());
  const kind = sniffImage(buf);
  if (!kind) return NextResponse.json({ success: false, error: "Only JPEG, PNG, WebP or GIF images are allowed" }, { status: 415 });

  const base = file.name.toLowerCase().replace(/\.[^.]+$/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "image";
  const filename = `${base}-${Date.now().toString(36)}-${randomBytes(4).toString("hex")}.${kind.ext}`;
  await connectDB();
  await StoredUploadModel.create({ folder, filename, mimeType: kind.mime, size: buf.length, data: buf });
  return NextResponse.json({ success: true, url: `/api/uploads/${folder}/${filename}`, filename, size: buf.length, folder });
}
