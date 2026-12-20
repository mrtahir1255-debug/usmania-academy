import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LegacyPage from "@/components/legacy-page";
import { getPageSlugs } from "@/lib/site-pages";
import { getSanityPageMetadata } from "@/lib/sanity/page-metadata";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return getPageSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const metadata = await getSanityPageMetadata(slug);

  if (!metadata.title) {
    notFound();
  }

  return metadata;
}

export default async function SitePage({ params }: PageProps) {
  const { slug } = await params;

  const pageSlugs: readonly string[] = getPageSlugs();
  if (!pageSlugs.includes(slug)) {
    notFound();
  }

  return <LegacyPage slug={slug} />;
}
