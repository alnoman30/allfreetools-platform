import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Tool URLs end with a slash: /tools/pdf/pdf-to-word/
  trailingSlash: true,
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
