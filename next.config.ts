import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Service images are technician-entered URLs, so allow any HTTPS host.
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
