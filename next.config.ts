import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Load the database driver from node_modules instead of bundling it.
  serverExternalPackages: ["@neondatabase/serverless", "ws"],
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
