// Puts the parts of ONNX Runtime that the background remover needs where the site can
// serve them. Runs by itself before `npm run dev` and `npm run build`.
import { cp, mkdir, readFile, rm } from "node:fs/promises";

const from = new URL("../node_modules/onnxruntime-web/", import.meta.url);
const { version } = JSON.parse(await readFile(new URL("package.json", from), "utf8"));
const all = new URL("../public/ort/", import.meta.url);
const to = new URL(`${version}/`, all);
const files = [
  // With a graphics card
  "ort.webgpu.min.mjs",
  "ort-wasm-simd-threaded.asyncify.mjs",
  "ort-wasm-simd-threaded.asyncify.wasm",
  // Without one
  "ort.wasm.min.mjs",
  "ort-wasm-simd-threaded.mjs",
  "ort-wasm-simd-threaded.wasm",
];

await rm(all, { recursive: true, force: true });
await mkdir(to, { recursive: true });
await Promise.all(files.map((file) => cp(new URL(`dist/${file}`, from), new URL(file, to))));
