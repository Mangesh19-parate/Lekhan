import { cpSync, mkdirSync } from "node:fs";
const dir = "public/lekhan-pdf";
mkdirSync(dir, { recursive: true });
for (const path of [
  "legacy/build/pdf.min.mjs",
  "legacy/build/pdf.worker.min.mjs",
  "cmaps",
  "standard_fonts",
  "wasm",
  "iccs",
  "LICENSE",
]) {
  cpSync("node_modules/pdfjs-dist/" + path, dir + "/" + path.split("/").pop(), {
    recursive: true,
  });
}
