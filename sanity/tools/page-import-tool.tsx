"use client";

import { DocumentIcon } from "@sanity/icons/Document";
import { useState } from "react";
import { definePlugin, useClient } from "sanity";
import { SITE_PAGE_SLUGS } from "@/lib/site-page-slugs";

const apiVersion = "2026-02-01";

function isPageSource(value: unknown): value is {
  title: string;
  description: string;
  markup: string;
} {
  return typeof value === "object"
    && value !== null
    && "title" in value
    && typeof value.title === "string"
    && "description" in value
    && typeof value.description === "string"
    && "markup" in value
    && typeof value.markup === "string";
}

function PageImportTool() {
  const client = useClient({ apiVersion }).withConfig({ useCdn: false });
  const [isImporting, setIsImporting] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function importPages() {
    setIsImporting(true);
    setStatus("");
    setError("");
    let imported = 0;
    let alreadyPresent = 0;

    try {
      for (let index = 0; index < SITE_PAGE_SLUGS.length; index += 1) {
        const slug = SITE_PAGE_SLUGS[index];
        const existingCount = await client.fetch<number>(
          `count(*[_type == "page" && slug == $slug])`,
          { slug },
        );

        if (existingCount > 0) {
          alreadyPresent += 1;
          setStatus(`Checking ${index + 1} of ${SITE_PAGE_SLUGS.length} pages...`);
          continue;
        }

        const response = await fetch(
          `/api/site-page-source/${encodeURIComponent(slug)}`,
          { cache: "no-store" },
        );
        if (!response.ok) {
          throw new Error(`Could not load the source for "${slug}".`);
        }

        const source: unknown = await response.json();
        if (!isPageSource(source)) {
          throw new Error(`The source for "${slug}" had an invalid format.`);
        }

        await client.create({
          _type: "page",
          title: source.title,
          description: source.description,
          slug,
          bodyHtml: source.markup,
        });

        imported += 1;
        setStatus(`Imported ${imported} new pages...`);
      }

      setStatus(
        `${imported} pages imported. ${alreadyPresent} existing pages were left unchanged.`,
      );
    } catch (importError) {
      setError(
        importError instanceof Error
          ? importError.message
          : "Page import failed. Check your Sanity access and try again.",
      );
    } finally {
      setIsImporting(false);
    }
  }

  return (
    <main style={{ maxWidth: 720, margin: "48px auto", padding: 24 }}>
      <h1>Import website pages</h1>
      <p>
        Create editable Sanity copies of all existing pages. The original design,
        images, links, and page interactions are preserved. Existing Sanity pages
        will never be overwritten.
      </p>
      <button type="button" disabled={isImporting} onClick={importPages}>
        {isImporting ? "Importing pages..." : `Import all ${SITE_PAGE_SLUGS.length} pages`}
      </button>
      {status ? <p role="status">{status}</p> : null}
      {error ? <p role="alert">{error}</p> : null}
    </main>
  );
}

export const pageImportTool = definePlugin({
  name: "usmania-page-import",
  tools: [
    {
      name: "page-import",
      title: "Import website pages",
      icon: DocumentIcon,
      component: PageImportTool,
    },
  ],
});
