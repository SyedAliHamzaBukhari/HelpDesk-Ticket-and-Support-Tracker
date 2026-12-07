import type { NextConfig } from "next";

// The app is served through the workspace preview proxy, so the browser's
// origin never matches the dev server's own host. Trust the preview domains
// for dev assets/HMR and for the Server Action origin check.
const previewOrigins = ["**.sandbox.cloudstudio.club", "**.cloudstudio.club"];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  allowedDevOrigins: previewOrigins,
  experimental: {
    serverActions: {
      allowedOrigins: previewOrigins,
    },
  },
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
