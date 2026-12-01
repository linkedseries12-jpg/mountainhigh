import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // app/global-not-found.tsx: the 404 for URLs outside both root layouts.
    globalNotFound: true,
    // unauthorized() in requireOwner(): admin actions and routes answer 401.
    authInterrupts: true,
  },
  // Keep the admin and its auth endpoints out of search engines, on top of
  // robots.txt (which crawlers may ignore) and the admin's noindex metadata.
  async headers() {
    const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
    return [
      { source: "/admin", headers: noindex },
      { source: "/admin/:path*", headers: noindex },
      { source: "/api/admin/:path*", headers: noindex },
      { source: "/api/auth/:path*", headers: noindex },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      // Hero photograph from the Himal Journeys template the home page is
      // built on. See components/journeys/TEMPLATE-LICENSE.md.
      {
        protocol: "https",
        hostname: "kedhar-components.pages.dev",
        pathname: "/himal-journeys-template/**",
      },
      // Mountain High's own photos, uploaded to Cloudinary (cloud "trqe8zmb").
      // Paste an image's delivery URL into /data to use it.
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/trqe8zmb/**",
      },
    ],
  },
};

export default nextConfig;
