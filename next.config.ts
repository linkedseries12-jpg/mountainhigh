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
