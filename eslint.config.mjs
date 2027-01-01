import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Written by engine/build.sh.
    "src/lib/*/engine/**", "src/lib/image/upscale/engine*",
    "engine/**",
    // Copied from node_modules.
    "public/ort/**",
    "public/pdfjs/**",
  ]),
]);

export default eslintConfig;
