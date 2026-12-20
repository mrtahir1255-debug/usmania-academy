import type { Metadata } from "next";
import LegacyPage from "@/components/legacy-page";
import { getSanityPageMetadata } from "@/lib/sanity/page-metadata";

export async function generateMetadata(): Promise<Metadata> {
  return getSanityPageMetadata("index");
}

export default function HomePage() {
  return <LegacyPage slug="index" />;
}
