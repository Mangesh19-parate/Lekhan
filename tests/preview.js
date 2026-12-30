import { cases } from "./company-data.js";
import { request } from "playwright";
import { PDFDocument } from "pdf-lib";
import assert from "node:assert/strict";
const api = await request.newContext({
  baseURL: process.env.BASE || "http://localhost:3000",
});
const post = (data) => api.post("/api", { data });
const account = {
  email: "preview" + Date.now() + "@example.org",
  password: crypto.randomUUID(),
  name: "Preview test",
};
try {
  assert.equal((await post({ ...account, action: "register" })).status(), 201);
  assert.equal((await post({ ...account, action: "login" })).status(), 200);
  const { t, v } = cases.find((x) => x.name === "release133");
  const { id } = await (
    await post({ action: "generate", template: t.id, values: v, legacy: true })
  ).json();
  assert(id);
  const res = await post({ action: "preview", id });
  assert.equal(res.status(), 200);
  const pdf = await PDFDocument.load(await res.body());
  for (const page of pdf.getPages()) {
    assert(Math.abs((page.getWidth() * 25.4) / 72 - 215) < 0.001);
    assert(Math.abs((page.getHeight() * 25.4) / 72 - 360) < 0.001);
  }
  console.log("PASS", pdf.getPageCount(), "pages at 215 x 360 mm");
} finally {
  await api.dispose();
}
