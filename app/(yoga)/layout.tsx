import type { Metadata } from "next";
import type { ReactNode } from "react";

// Root layout for the yoga section, reached from the "Yoga" button on the home
// intro. Deliberately bare for now: none of the trekking site's styles, fonts,
// nav or footer load here. Kept out of search results until it has content.

export const metadata: Metadata = {
  title: "Yoga",
  robots: { index: false, follow: false },
};

export default function YogaLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", background: "#ffffff" }}>{children}</body>
    </html>
  );
}
