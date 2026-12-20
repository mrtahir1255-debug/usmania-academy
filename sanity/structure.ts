import type { StructureResolver } from "sanity/structure";

export const siteStructure: StructureResolver = (S) =>
  S.list()
    .title("Usmania Academy")
    .items([
      S.documentTypeListItem("page").title("Website pages"),
      S.documentTypeListItem("announcement"),
      S.documentTypeListItem("course"),
      S.documentTypeListItem("teacher"),
    ]);
