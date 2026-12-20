import type { Metadata, Viewport } from "next";
import SanityStudio from "@/components/sanity-studio";

export const dynamic = "force-static";

export function generateStaticParams() {
  return [{ tool: [] }];
}

export const metadata: Metadata = {
  title: "Usmania Academy Studio",
  robots: "noindex",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function StudioPage() {
  return <SanityStudio />;
}
