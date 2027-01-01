import { readFileSync } from "node:fs";
import type { NextConfig } from "next";

const versionOf = (name: string) => (JSON.parse(readFileSync(`node_modules/${name}/package.json`, "utf8")) as { version: string }).version;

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
  ["/tools/video/", "/tools/video-audio/"],
  ["/tools/audio/", "/tools/video-audio/"],
  ["/tools/developer/", "/tools/development/"],
  ["/tools/document/", "/tools/pdf/"],
  ["/tools/calculators/", "/tools/math/"],
];

const nextConfig: NextConfig = {
  // Tool URLs end with a slash: /tools/pdf/pdf-to-word/
  trailingSlash: true,
  // Where scripts/copy-runtime.mjs put ONNX Runtime and PDF.js.
  env: { ORT_PATH: `/ort/${versionOf("onnxruntime-web")}/`, PDFJS_PATH: `/pdfjs/${versionOf("pdfjs-dist")}/` },
  redirects: async () => moved.map(([source, destination]) => ({ source, destination, permanent: true })),
  headers: async () => [
    { source: "/tools/image/background-remover/", headers: isolated },
    // Workers of an isolated page need the second header on their own files.
    { source: "/_next/static/:path*", headers: [isolated[1]] },
    // These names change when the files do.
    { source: "/ort/:path*", headers: [isolated[1], forever] },
    { source: "/:folder(models|pdfjs)/:path*", headers: [forever] },
    // Icons keep their name, so a new drawing has to reach people within a day.
    { source: "/:folder(icons|assets)/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=2592000" }] },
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
