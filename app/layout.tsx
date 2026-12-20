import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Usmania Academy | Online Tutoring",
  description:
    "Online tutoring and trading courses from Usmania Academy, with flexible learning options and experienced tutors.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="/style.css?v=136" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
