import "server-only";
import { createHash } from "crypto";
import { unstable_cache } from "next/cache";
import { connectDB, hasDb } from "@/lib/db";
import { ContentModel } from "@/models/Content";
import { CONTENT_DEFAULTS } from "@/lib/content-defaults";
import { CONTENT_SCHEMAS, type ContentData, type ContentKey } from "@/lib/content-schema";

export async function loadContentUncached<K extends ContentKey>(key: K): Promise<ContentData<K>> {
  if (!hasDb()) return CONTENT_DEFAULTS[key];
  await connectDB();
  const doc = await ContentModel.findOne({ key }).lean<{ data: unknown }>();
  const parsed = doc ? CONTENT_SCHEMAS[key].safeParse(doc.data) : null;
  return (parsed?.success ? parsed.data : CONTENT_DEFAULTS[key]) as ContentData<K>;
}

/** Public content, cached and tagged `content-<key>`; admin saves call revalidateTag. */
export function getContent<K extends ContentKey>(key: K): Promise<ContentData<K>> {
  return unstable_cache(() => loadContentUncached(key), ["content", key, createHash("sha1").update(JSON.stringify(CONTENT_DEFAULTS[key])).digest("hex").slice(0, 10)], { tags: [`content-${key}`], revalidate: 3600 })();
}
