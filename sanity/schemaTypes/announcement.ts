import { TagIcon } from "@sanity/icons/Tag";
import { defineField, defineType } from "sanity";

export const announcement = defineType({
  name: "announcement",
  title: "Announcement",
  type: "document",
  icon: TagIcon,
  fields: [
    defineField({
      name: "title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "message",
      type: "text",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "active",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "publishedAt",
      type: "datetime",
      initialValue: () => new Date().toISOString(),
    }),
    defineField({
      name: "linkLabel",
      type: "string",
    }),
    defineField({
      name: "linkUrl",
      type: "url",
      validation: (rule) => rule.uri({ scheme: ["http", "https"] }),
    }),
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "active",
    },
    prepare({ title, subtitle }) {
      return {
        title,
        subtitle: subtitle ? "Active" : "Inactive",
      };
    },
  },
});
