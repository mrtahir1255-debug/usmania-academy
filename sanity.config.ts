import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./sanity/schemaTypes";
import { pageImportTool } from "./sanity/tools/page-import-tool";
import { siteStructure } from "./sanity/structure";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;

if (!projectId || !dataset) {
  throw new Error("Sanity Studio requires NEXT_PUBLIC_SANITY_PROJECT_ID and NEXT_PUBLIC_SANITY_DATASET.");
}

export default defineConfig({
  name: "usmania-academy",
  title: "Usmania Academy",
  projectId,
  dataset,
  basePath: "/studio",
  plugins: [structureTool({ structure: siteStructure }), pageImportTool()],
  schema: {
    types: schemaTypes,
  },
});
