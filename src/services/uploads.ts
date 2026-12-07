import "server-only";
import { connectDB } from "@/lib/db";
import { ProductModel } from "@/models/Product";
import { ContentModel } from "@/models/Content";
import { StoredUploadModel } from "@/models/StoredUpload";

const parse = (url: string) => url.match(/^\/api\/uploads\/(products|gallery|pages|misc)\/([a-z0-9-]+\.(?:jpg|png|webp|gif))$/);

export async function isUploadReferenced(url: string) {
  await connectDB();
  if (await ProductModel.exists({ $or: [{ "images.front": url }, { "images.back": url }, { "images.gallery": url }] })) return true;
  const contents = await ContentModel.find().select("data").lean<{ data: unknown }[]>();
  return contents.some((c) => JSON.stringify(c.data).includes(url));
}

/** Deletes stored uploads only when nothing references them anymore. Safe to call with any URLs. */
export async function cleanupUploads(urls: (string | undefined)[]) {
  for (const url of new Set(urls.filter(Boolean) as string[])) {
    const m = parse(url);
    if (!m || (await isUploadReferenced(url))) continue;
    await StoredUploadModel.deleteOne({ folder: m[1], filename: m[2] });
  }
}
