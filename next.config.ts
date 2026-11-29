import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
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
    ],
  },
};

export default nextConfig;
