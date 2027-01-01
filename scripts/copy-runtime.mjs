// Puts the parts of ONNX Runtime that the background remover needs, and PDF.js for the PDF
// tools, where the site can serve them. Runs by itself before `npm run dev` and `npm run build`.
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";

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

// PDF.js is loaded as it is, because its worker, its fonts and its decoders look for each other by name.
const pdf = new URL("../node_modules/pdfjs-dist/", import.meta.url);
const pdfVersion = JSON.parse(await readFile(new URL("package.json", pdf), "utf8")).version;
const pdfAll = new URL("../public/pdfjs/", import.meta.url);
const pdfTo = new URL(`${pdfVersion}/`, pdfAll);

await rm(pdfAll, { recursive: true, force: true });
await mkdir(pdfTo, { recursive: true });
await Promise.all([
  // The build for browsers that are a few years old.
  ...["pdf.min.mjs", "pdf.worker.min.mjs"].map((file) => cp(new URL(`legacy/build/${file}`, pdf), new URL(file, pdfTo))),
  ...["cmaps", "standard_fonts", "wasm", "iccs"].map((folder) => cp(new URL(folder, pdf), new URL(folder, pdfTo), { recursive: true })),
  cp(new URL("LICENSE", pdf), new URL("LICENSE", pdfTo)),
]);

// A page can name a comment that is not in the file any more. PDF.js then gives up on the whole file when
// it copies pages, so that one comment is left out instead. This is our only change to PDF.js.
const worker = new URL("pdf.worker.min.mjs", pdfTo);
const code = await readFile(worker, "utf8");
const place = 't.fetchIfRefAsync(e).then(async t=>{if(!isName(t.get("Subtype"),"Link"))';
if (code.split(place).length !== 2) throw new Error("PDF.js has changed. Look at the change to its worker in scripts/copy-runtime.mjs.");
await writeFile(worker, code.replace(place, place.replace("{if", '{if(typeof t?.get!="function")return;if')));
