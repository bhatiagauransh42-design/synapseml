import type { NextConfig } from "next";

const isCfExport = process.env.CLOUDFLARE_EXPORT === "1";

const nextConfig: NextConfig = {
  devIndicators: false,
  images: {
    unoptimized: true,
  },
  ...(isCfExport
    ? {
        output: "export" as const,
        trailingSlash: true,
      }
    : {}),
  experimental: {
    turbopackPluginRuntimeStrategy: "workerThreads",
    cpus: isCfExport ? 1 : 4,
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

