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
    // Only the media library: every image is uploaded in the admin (or was
    // copied there by scripts/seed.ts), so no other host is allowed.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
        pathname: "/media/**",
      },
    ],
  },
};

export default nextConfig;
