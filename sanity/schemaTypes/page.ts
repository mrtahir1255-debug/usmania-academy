import { DocumentIcon } from "@sanity/icons/Document";
import { defineField, defineType } from "sanity";
import SanityHtmlInput from "@/components/sanity-html-input";
import { SITE_PAGE_SLUGS } from "@/lib/site-page-slugs";

const API_VERSION = "2026-02-01";

export const page = defineType({
  name: "page",
  title: "Page content",
  type: "document",
  icon: DocumentIcon,
  fields: [
    defineField({
      name: "title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      type: "string",
      options: {
        list: SITE_PAGE_SLUGS.map((slug) => ({
          title: slug === "index" ? "Home page" : slug.replace(/-/g, " "),
          value: slug,
        })),
        layout: "dropdown",
      },
      readOnly: ({ value }) => typeof value === "string" && value.length > 0,
      validation: (rule) =>
        rule.required().custom(async (slug, context) => {
          if (typeof slug !== "string") return true;

          const documentId = context.document?._id?.replace(/^drafts\./, "") ?? "";
          const count = await context
            .getClient({ apiVersion: API_VERSION })
            .fetch<number>(
              `count(*[_type == "page" && slug == $slug && _id != $documentId])`,
              { slug, documentId },
            );

          return count === 0 || "Each page route can only be used once.";
        }),
    }),
    defineField({
      name: "description",
      type: "text",
    }),
    defineField({
      name: "heroImage",
      title: "Hero image",
      type: "image",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          type: "string",
        }),
      ],
    }),
    defineField({
      name: "bodyHtml",
      title: "Page content",
      description:
        "Load the existing design to edit it. Click an image to resize or delete it. For an image card, click a card in the Academic Tutoring 'Who Can Benefit' section, then choose Add image card.",
      type: "text",
      rows: 20,
      components: {
        input: SanityHtmlInput,
      },
    }),
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "slug",
      media: "heroImage",
    },
  },
});
