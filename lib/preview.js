import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtemp, writeFile, readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { tmpdir } from "node:os";
export async function preview(buffer) {
  const dir = await mkdtemp(join(tmpdir(), "lekhan-"));
  try {
    const src = join(dir, "draft.docx");
    await writeFile(src, buffer, { mode: 0o600 });
    const profile = pathToFileURL(join(dir, "profile")).href;
    await promisify(execFile)(
      process.env.SOFFICE_PATH || "soffice",
      [
        "-env:UserInstallation=" + profile,
        "--headless",
        "--convert-to",
        "pdf",
        "--outdir",
        dir,
        src,
      ],
      { timeout: 30000 },
    );
    const bytes = await readFile(join(dir, "draft.pdf"));
    // Writer rounds custom DOCX sizes. Correct only sub-millimetre
    // differences at the paper edges, never resize archived US Legal files.
    const { PDFDocument } = await import("pdf-lib");
    const pdf = await PDFDocument.load(bytes);
    const width = (215 * 72) / 25.4,
      height = (360 * 72) / 25.4;
    let changed = false;
    for (const page of pdf.getPages()) {
      if (
        Math.abs(page.getWidth() - width) < 1 &&
        Math.abs(page.getHeight() - height) < 1
      ) {
        page.setMediaBox(0, 0, width, height);
        page.setCropBox(0, 0, width, height);
        changed = true;
      }
    }
    return changed ? Buffer.from(await pdf.save()) : bytes;
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
