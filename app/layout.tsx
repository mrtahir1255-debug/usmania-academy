import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SanityLive } from "@/lib/sanity/live";

export const metadata: Metadata = {
  title: "Usmania Academy | Online Tutoring",
  description:
    "Online tutoring and trading courses from Usmania Academy, with flexible learning options and experienced tutors.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="/style.css?v=122" />
      </head>
      <body>
        {children}
        <SanityLive />
      </body>
    </html>
  );
}
