import { notFound } from "next/navigation";
import { CONTENT_SCHEMAS, type ContentKey } from "@/lib/content-schema";
import { loadContentUncached } from "@/services/content";
import { ContentEditor } from "@/components/admin/ContentEditor";
import { PageTitle } from "@/components/admin/ui";

const META: Record<ContentKey, [string, string]> = {
  homepage: ["Homepage", "Announcement bar, hero slides (desktop + mobile image), collection section toggle, limited drop, new arrivals, about and newsletter. Set any 'enabled' to false to hide a section. Prices in cents."],
  settings: ["Website Settings", "Brand name, logo/favicon URLs, customer-service email, social links (leave empty to hide), SEO description, enabled payment methods, low-stock threshold. Secrets (keys, SMTP, DB) are never editable here — they live in environment variables."],
  collections: ["Collections", "Each collection needs a unique slug (used in /collections/<slug>). Assign products to collections in the product editor."],
  faq: ["FAQs", "Categories with question/answer items. Shown on /faq."],
  "size-guides": ["Size Guides", "Per category: 'columns' are measurement names (e.g. Chest, Length), each row has a size and values IN INCHES in the same order. The site converts to cm automatically. Empty tables show a 'being finalized' message."],
  shipping: ["Shipping Settings", "Methods: id, label, price IN CENTS, estimate text. freeOver = cents threshold for free shipping or null. Checkout is blocked until at least one method exists."],
  "page-privacy-policy": ["Privacy Policy", "Plain text; blank lines separate paragraphs; lines starting with '## ' become headings. Keep published=false until approved by the business."],
  "page-terms-and-conditions": ["Terms & Conditions", "Plain text; blank lines separate paragraphs; lines starting with '## ' become headings. Keep published=false until approved by the business."],
};

export default async function ContentPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (!(key in CONTENT_SCHEMAS)) notFound();
  const k = key as ContentKey;
  return <><PageTitle title={META[k][0]} /><ContentEditor contentKey={k} initial={await loadContentUncached(k)} help={META[k][1]} /></>;
}
