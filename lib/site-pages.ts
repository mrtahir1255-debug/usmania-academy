import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { SITE_PAGE_SLUGS, type SitePageSlug } from "@/lib/site-page-slugs";

const PAGE_FILES = {
  "academic-tutoring": "academic-tutoring.html",
  "blackbull-trading": "blackbull-trading.html",
  "boom-crash": "boom-crash.html",
  crypto: "crypto.html",
  "female-quran-tutor": "female-quran-tutor.html",
  "forex-beginner-classes": "forex-beginner-classes.html",
  "forex-trading": "forex-trading.html",
  index: "index.html",
  "male-quran-tutor": "male-quran-tutor.html",
  "math-tutoring": "math-tutoring.html",
  "sat-tutoring": "sat-tutoring.html",
  services: "services.html",
  "trading-for-anyone": "trading-for-anyone.html",
  "trading-psychology": "trading-psychology.html",
} satisfies Record<SitePageSlug, string>;

type PageSlug = SitePageSlug;

export type PageContent = {
  markup: string;
  scripts: string[];
};

const PAGE_LINK_NAMES = ["index", ...Object.keys(PAGE_FILES).filter((slug) => slug !== "index")].join("|");
const PAGE_LINK_PATTERN = new RegExp(
  `\\bhref=(["'])(?:\\.\\/)?(${PAGE_LINK_NAMES})\\.html(#[^"']*)?\\1`,
  "gi",
);
const SCRIPT_PATTERN = /<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi;

function readPageFile(slug: PageSlug) {
  const filePath = path.join(process.cwd(), "content", "pages", PAGE_FILES[slug]);
  return readFileSync(filePath, "utf8");
}

function decodeHtmlEntities(value: string) {
  return value
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

export function getPageSlugs() {
  return SITE_PAGE_SLUGS.filter((slug) => slug !== "index");
}

export function getPageMetadata(slug: string): Metadata {
  if (!Object.prototype.hasOwnProperty.call(PAGE_FILES, slug)) {
    return {};
  }

  const html = readPageFile(slug as PageSlug);
  const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1];
  const descriptionTag = html.match(
    /<meta\b(?=[^>]*\bname=["']description["'])[^>]*>/i,
  )?.[0];
  const description = descriptionTag?.match(/\bcontent=["']([^"']*)["']/i)?.[1];

  return {
    ...(title ? { title: decodeHtmlEntities(title.trim()) } : {}),
    ...(description ? { description: decodeHtmlEntities(description.trim()) } : {}),
  };
}

export function getPageContent(slug: string): PageContent | null {
  if (!Object.prototype.hasOwnProperty.call(PAGE_FILES, slug)) {
    return null;
  }

  const html = readPageFile(slug as PageSlug);
  const body = html.match(/<body\b[^>]*>([\s\S]*?)<\/body\s*>/i)?.[1];

  if (body === undefined) {
    throw new Error(`Missing body element in ${PAGE_FILES[slug as PageSlug]}`);
  }

  const scripts = Array.from(body.matchAll(SCRIPT_PATTERN), (match) => match[1]);
  const markup = body
    .replace(SCRIPT_PATTERN, "")
    .replace(/\b(src|poster)=(["'])assets\//gi, "$1=$2/assets/")
    .replace(PAGE_LINK_PATTERN, (_match, quote: string, pageName: string, hash = "") => {
      const route = pageName === "index" ? "/" : `/${pageName}`;
      return `href=${quote}${route}${hash}${quote}`;
    });

  return { markup, scripts };
}
