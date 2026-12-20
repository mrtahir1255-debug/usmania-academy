import { getPageContent, getPageMetadata } from "@/lib/site-pages";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  const { slug } = await params;
  const content = getPageContent(slug);

  if (!content) {
    return Response.json({ error: "Page not found." }, { status: 404 });
  }

  const metadata = getPageMetadata(slug);

  return Response.json({
    title: typeof metadata.title === "string" ? metadata.title : slug,
    description:
      typeof metadata.description === "string" ? metadata.description : "",
    markup: content.markup,
  });
}
