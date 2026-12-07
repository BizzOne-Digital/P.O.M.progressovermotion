import type { Metadata } from "next";
import { PageBanner } from "@/components/shared/PageHeader";
import { Prose } from "@/components/shared/Prose";
import { PlainText } from "@/components/shared/PlainText";
import { getContent } from "@/services/content";
import { SITE } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const d = await getContent("page-terms-and-conditions");
  return { title: d.title, alternates: { canonical: "/terms-and-conditions" }, robots: d.published ? undefined : { index: false } };
}

export default async function Page() {
  const d = await getContent("page-terms-and-conditions");
  return (
    <>
      <PageBanner eyebrow="Legal" title={d.title} crumbs={[{ label: "Home", href: "/" }, { label: d.title }]} />
      <Prose>{d.published && d.body ? <PlainText body={d.body} /> : <p>This page is being finalized. For questions in the meantime, contact <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p>}</Prose>
    </>
  );
}
