import type { NextConfig } from "next";

const legacyPageSlugs = [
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
];

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
    ],
  },
  async redirects() {
    return legacyPageSlugs.map((slug) => ({
      source: `/${slug}.html`,
      destination: slug === "index" ? "/" : `/${slug}`,
      permanent: true,
    }));
  },
};

export default nextConfig;
