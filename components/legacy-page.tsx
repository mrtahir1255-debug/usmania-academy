import parse from "html-react-parser";
import DOMPurify from "isomorphic-dompurify";
import { notFound } from "next/navigation";
import PageScripts from "@/components/page-scripts";
import { getPageContent } from "@/lib/site-pages";
import SanityDashboardContent from "@/components/sanity-dashboard-content";
import { sanityFetch } from "@/lib/sanity/live";
import {
  announcementsQuery,
  coursesQuery,
  pageQuery,
  teachersQuery,
} from "@/lib/sanity/queries";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeAnnouncements(value: unknown) {
  if (!Array.isArray(value)) return [];

  return value.filter((item): item is {
    _id: string;
    title: string;
    message: string;
    linkLabel?: string;
    linkUrl?: string;
  } => {
    if (!isRecord(item)) return false;
    return typeof item._id === "string"
      && typeof item.title === "string"
      && typeof item.message === "string";
  }).map((item) => ({
    _id: item._id,
    title: item.title,
    message: item.message,
    linkLabel: typeof item.linkLabel === "string" ? item.linkLabel : undefined,
    linkUrl: typeof item.linkUrl === "string" ? item.linkUrl : undefined,
  }));
}

function normalizeCourses(value: unknown) {
  if (!Array.isArray(value)) return [];

  return value.filter((item): item is {
    _id: string;
    title: string;
    summary?: string;
    category?: string;
    featured?: boolean;
    slug?: string;
    image?: unknown;
  } => isRecord(item)
    && typeof item._id === "string"
    && typeof item.title === "string").map((item) => ({
    _id: item._id,
    title: item.title,
    summary: typeof item.summary === "string" ? item.summary : undefined,
    category: typeof item.category === "string" ? item.category : undefined,
    featured: typeof item.featured === "boolean" ? item.featured : undefined,
    slug: typeof item.slug === "string" ? item.slug : undefined,
    image: item.image,
  }));
}

function normalizeTeachers(value: unknown) {
  if (!Array.isArray(value)) return [];

  return value.filter((item): item is {
    _id: string;
    name: string;
    role?: string;
    bio?: string;
    subjects?: string[];
    photo?: unknown;
  } => isRecord(item)
    && typeof item._id === "string"
    && typeof item.name === "string").map((item) => ({
    _id: item._id,
    name: item.name,
    role: typeof item.role === "string" ? item.role : undefined,
    bio: typeof item.bio === "string" ? item.bio : undefined,
    subjects: Array.isArray(item.subjects)
      ? item.subjects.filter((subject): subject is string => typeof subject === "string")
      : undefined,
    photo: item.photo,
  }));
}

function normalizePage(value: unknown) {
  if (!isRecord(value) || typeof value._id !== "string" || typeof value.title !== "string") {
    return null;
  }

  return {
    _id: value._id,
    title: value.title,
    description: typeof value.description === "string" ? value.description : undefined,
    heroImage: value.heroImage,
    bodyHtml: typeof value.bodyHtml === "string" ? value.bodyHtml : undefined,
  };
}

export default async function LegacyPage({ slug }: { slug: string }) {
  const page = getPageContent(slug);

  if (!page) {
    notFound();
  }

  const [announcementResult, courseResult, teacherResult, pageResult] =
    await Promise.all([
      sanityFetch({ query: announcementsQuery, perspective: "published" }),
      sanityFetch({ query: coursesQuery, perspective: "published" }),
      sanityFetch({ query: teachersQuery, perspective: "published" }),
      sanityFetch({
        query: pageQuery,
        params: { slug },
        perspective: "published",
      }),
    ]);
  const cmsPage = normalizePage(pageResult.data);
  const pageMarkup =
    cmsPage && typeof cmsPage.bodyHtml === "string"
      ? DOMPurify.sanitize(cmsPage.bodyHtml)
      : page.markup;

  return (
    <>
      {parse(pageMarkup)}
      <SanityDashboardContent
        announcements={normalizeAnnouncements(announcementResult.data)}
        courses={normalizeCourses(courseResult.data)}
        teachers={normalizeTeachers(teacherResult.data)}
        page={cmsPage}
      />
      <PageScripts scripts={page.scripts} />
    </>
  );
}
