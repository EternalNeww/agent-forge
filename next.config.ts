import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/publier", destination: "/publish", permanent: true },
      { source: "/graph", destination: "/agents", permanent: true },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [{ source: "/i/:slug.json", destination: "/api/install/:slug" }],
    };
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
