import { readFileSync } from "node:fs";
import type { NextConfig } from "next";

const { version } = JSON.parse(readFileSync("node_modules/onnxruntime-web/package.json", "utf8")) as { version: string };

// Lets a page use several processor cores for one calculation. It also stops pictures,
// scripts and frames from other sites, so only the tools that need it have it. Links to
// them must load the page anew, see components/tools/tool-link.tsx.
const isolated = [
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Embedder-Policy", value: "require-corp" },
];
const forever = { key: "Cache-Control", value: "public, max-age=31536000, immutable" };

// Pages that were listed in the sitemap under an older address.
const moved = [
  ["/tools/image/qr-code-generator/", "/tools/generators/qr-code-generator/"],
  ["/tools/video/:tool*/", "/tools/video-audio/:tool*/"],
  ["/tools/audio/:tool*/", "/tools/video-audio/:tool*/"],
  ["/tools/developer/", "/tools/development/"],
  ["/tools/document/", "/tools/pdf/"],
  ["/tools/calculators/", "/tools/math/"],
];

const nextConfig: NextConfig = {
  // Tool URLs end with a slash: /tools/pdf/pdf-to-word/
  trailingSlash: true,
  // Where scripts/copy-runtime.mjs put ONNX Runtime.
  env: { ORT_PATH: `/ort/${version}/` },
  redirects: async () => moved.map(([source, destination]) => ({ source, destination, permanent: true })),
  headers: async () => [
    { source: "/tools/image/background-remover/", headers: isolated },
    // Workers of an isolated page need the second header on their own files.
    { source: "/_next/static/:path*", headers: [isolated[1]] },
    // These names change when the files do.
    { source: "/ort/:path*", headers: [isolated[1], forever] },
    { source: "/models/:path*", headers: [forever] },
  ],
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
