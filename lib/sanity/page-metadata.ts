import type { Metadata } from "next";
import { getPageMetadata } from "@/lib/site-pages";
import { sanityFetch } from "@/lib/sanity/live";
import { pageMetadataQuery } from "@/lib/sanity/queries";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function getSanityPageMetadata(slug: string): Promise<Metadata> {
  const fallback = getPageMetadata(slug);
  const { data } = await sanityFetch({
    query: pageMetadataQuery,
    params: { slug },
    perspective: "published",
    stega: false,
  });

  if (!isRecord(data)) {
    return fallback;
  }

  return {
    ...fallback,
    ...(typeof data.title === "string" ? { title: data.title } : {}),
    ...(typeof data.description === "string"
      ? { description: data.description }
      : {}),
  };
}
