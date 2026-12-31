// All coordinates in PDF points, measured from the top-left of a 215 × 360 mm sheet.
export const W = (215 * 72) / 25.4,
  H = (360 * 72) / 25.4,
  mm = 72 / 25.4,
  margin = 10 * mm,
  gap = 6 * mm,
  head = 18 * mm;
export const title = "AADHAAR COPIES   /   LEGAL SIZE";
export const PEOPLE = 5,
  PAIRS_BEFORE_LETTERS = PEOPLE - 2;
export const blank = () => Array.from({ length: PEOPLE }, () => ({}));
export function boxes(mixed) {
  const width = (W - 2 * margin - gap) / 2,
    h = (H - 2 * margin - head - PEOPLE * gap) / PEOPLE,
    top = margin + head + gap;
  const items = [];
  for (let i = 0; i < PEOPLE; i++) {
    const full = mixed && i >= PAIRS_BEFORE_LETTERS;
    for (const side of full ? ["Letter"] : ["Front", "Back"]) {
      const col = full ? i - PAIRS_BEFORE_LETTERS : Number(side === "Back");
      items.push({
        i,
        side,
        x: margin + col * (width + gap),
        y: top + (full ? PAIRS_BEFORE_LETTERS : i) * (h + gap),
        width,
        height: full ? h * 2 + gap : h,
      });
    }
  }
  return items;
}
export function fit(b, img) {
  const scale = Math.min(b.width / img.width, b.height / img.height);
  const width = scale * img.width,
    height = scale * img.height;
  return {
    x: b.x + (b.width - width) / 2,
    y: b.y + (b.height - height) / 2,
    width,
    height,
    dpi: 72 / scale,
  };
}
export function printable(pages, mixed) {
  return pages
    .filter((p) => p.some((person) => Object.keys(person).length))
    .map((p) => boxes(mixed).map((b) => ({ ...b, img: p[b.i][b.side] })));
}
export async function makePDF(sheets) {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const pdf = await PDFDocument.create(),
    font = await pdf.embedFont(StandardFonts.HelveticaBold);
  pdf.setTitle("Lekhan · Private print copies");
  for (const [i, items] of sheets.entries()) {
    const page = pdf.addPage([W, H]);
    const label = title + "     " + (i + 1) + " / " + sheets.length;
    page.drawText(label, {
      font,
      size: 13,
      x: (W - font.widthOfTextAtSize(label, 13)) / 2,
      y: H - margin - head / 2 - 5,
    });
    page.drawLine({
      start: { x: margin, y: H - margin - head },
      end: { x: W - margin, y: H - margin - head },
      thickness: 0.7,
      color: rgb(0.48, 0.48, 0.48),
    });
    for (const b of items) {
      if (!b.img) continue;
      const { x, y, width, height } = fit(b, b.img);
      const image = await pdf.embedJpg(await b.img.blob.arrayBuffer());
      page.drawImage(image, { x, y: H - y - height, width, height });
    }
  }
  return new Blob([await pdf.save()], { type: "application/pdf" });
}
export async function openPDF(file, password) {
  const root = "/lekhan-pdf/";
  const lib = await import(/* webpackIgnore: true */ "/lekhan-pdf/pdf.min.mjs");
  lib.GlobalWorkerOptions.workerSrc = root + "pdf.worker.min.mjs";
  const task = lib.getDocument({
    data: new Uint8Array(await file.arrayBuffer()),
    password,
    isEvalSupported: false,
    enableXfa: false,
    enableScripting: false,
    maxImageSize: 32000000,
    cMapUrl: root + "cmaps/",
    cMapPacked: true,
    standardFontDataUrl: root + "standard_fonts/",
    wasmUrl: root + "wasm/",
    iccUrl: root + "iccs/",
  });
  try {
    return await task.promise;
  } catch (e) {
    await task.destroy();
    throw e;
  }
}
function surface(w, h) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  const ctx = c.getContext("2d", { alpha: false });
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.imageSmoothingQuality = "high";
  return [c, ctx];
}
export async function pdfPage(doc, num) {
  const page = await doc.getPage(num);
  const dims = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({
    scale: Math.min(300 / 72, 3200 / Math.max(dims.width, dims.height)),
  });
  const [c, ctx] = surface(viewport.width, viewport.height);
  try {
    await page.render({ canvasContext: ctx, viewport }).promise;
    return c;
  } finally {
    page.cleanup();
  }
}
export async function readImage(file) {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    if (bmp.width * bmp.height > 36000000) throw Error("Large image");
    const f = Math.min(1, 3200 / Math.max(bmp.width, bmp.height));
    const [c, ctx] = surface(bmp.width * f, bmp.height * f);
    ctx.drawImage(bmp, 0, 0, c.width, c.height);
    return c;
  } finally {
    bmp.close();
  }
}
export function rotate(c) {
  const [out, ctx] = surface(c.height, c.width);
  ctx.translate(out.width, 0);
  ctx.rotate(Math.PI / 2);
  ctx.drawImage(c, 0, 0);
  return out;
}
export async function raster(
  src,
  rect,
  limit = 3200,
  settings = original,
  magnify = 1,
) {
  const { x, y, width, height } = rect || {
    x: 0,
    y: 0,
    width: src.width,
    height: src.height,
  };
  const f = Math.min(magnify, limit / Math.max(width, height));
  const [out, ctx] = surface(width * f, height * f);
  ctx.drawImage(src, x, y, width, height, 0, 0, out.width, out.height);
  enhance(ctx, out.width, out.height, settings);
  const blob = await new Promise((resolve) =>
    out.toBlob(resolve, "image/jpeg", 0.98),
  );
  if (!blob) throw Error("Conversion failed");
  return {
    blob,
    width: out.width,
    height: out.height,
    url: URL.createObjectURL(blob),
  };
}

// Use the same processing for the on-screen proof and the full-size crop.
export const original = { light: 0, contrast: 0, sharp: 0, gray: false };
export const presets = {
  Original: original,
  "Clean scan": { light: 6, contrast: 18, sharp: 35, gray: false },
  "Text B&W": { light: 7, contrast: 34, sharp: 45, gray: true },
};
export function enhance(ctx, w, h, { light, contrast, sharp, gray }) {
  if (!light && !contrast && !sharp && !gray) return;
  const frame = ctx.getImageData(0, 0, w, h),
    a = frame.data;
  const gain = 1 + contrast / 100,
    offset = 128 * (1 - gain) + light * 2.55;
  for (let i = 0; i < a.length; i += 4) {
    const y = gray ? 0.299 * a[i] + 0.587 * a[i + 1] + 0.114 * a[i + 2] : 0;
    for (let c = i; c < i + 3; c++) a[c] = (gray ? y : a[c]) * gain + offset;
  }
  // Mild high-pass on luminance. Keep colour and outer pixels intact.
  if (sharp) {
    const luma = new Uint8ClampedArray(w * h);
    for (let j = 0; j < luma.length; j++)
      luma[j] = (a[j * 4] + 2 * a[j * 4 + 1] + a[j * 4 + 2]) / 4;
    for (let y = 1; y < h - 1; y++)
      for (let x = 1; x < w - 1; x++) {
        const j = y * w + x;
        const delta =
          ((luma[j] -
            (luma[j - w] + luma[j + w] + luma[j - 1] + luma[j + 1]) / 4) *
            sharp) /
          100;
        for (let c = j * 4; c < j * 4 + 3; c++) a[c] += delta;
      }
  }
  ctx.putImageData(frame, 0, 0);
}
