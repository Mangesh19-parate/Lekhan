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
    return await readFile(join(dir, "draft.pdf"));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
