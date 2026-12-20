export const SITE_PAGE_SLUGS = [
  "academic-tutoring",
  "blackbull-trading",
  "boom-crash",
  "crypto",
  "female-quran-tutor",
  "forex-beginner-classes",
  "forex-trading",
  "index",
  "male-quran-tutor",
  "math-tutoring",
  "sat-tutoring",
  "services",
  "trading-for-anyone",
  "trading-psychology",
] as const;

export type SitePageSlug = (typeof SITE_PAGE_SLUGS)[number];
