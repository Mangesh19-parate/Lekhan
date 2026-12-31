import fs from "node:fs";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { PDFDocument } from "pdf-lib";
const dir = process.env.OUT || "test-output/print";
const base = process.env.BASE || "http://127.0.0.1:3000";
fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
  args: ["--no-sandbox"],
});
const p = await b.newPage({ viewport: { width: 1330, height: 960 } });
p.setDefaultTimeout(9000);
const errors = [];
p.on("pageerror", (e) => {
  console.log("ERROR", e.message);
  errors.push(e.message);
});
p.on("console", (x) => {
  if (["warning", "error"].includes(x.type()))
    console.log(x.text().slice(0, 150));
});
const btn = (name) => p.getByRole("button", { name, exact: true }),
  click = (name) => btn(name).click();
const auth = (data) => p.request.post(base + "/api", { data });
const scan = (i, side, file) =>
  p.getByLabel("Person " + i + " " + side, { exact: true }).setInputFiles(file);
const snap = (name) => p.screenshot({ path: dir + "/" + name + ".png" });
async function card(i, side) {
  const png = fs.readFileSync("tests/fixtures/check.png").toString("base64");
  const image = await p.evaluate(
    async ({ i, side, png }) => {
      const c = document.createElement("canvas");
      c.width = 1320;
      c.height = 832;
      const ctx = c.getContext("2d");
      ctx.fillStyle = side === "Front" ? "#f3f8f4" : "#f8f5ed";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = side === "Front" ? "#124938" : "#81452c";
      ctx.fillRect(0, 0, c.width, 20);
      ctx.font = "bold 46px Arial";
      ctx.fillText("LEKHAN    /    PRINT TEST", 70, 115);
      ctx.font = "bold 125px Georgia";
      ctx.fillText("Person 0" + i, 70, 365);
      ctx.font = "62px Arial";
      ctx.fillText(side.toUpperCase(), 75, 510);
      ctx.font = "36px Arial";
      ctx.fillText("Synthetic sample  ·  No identity data", 75, 740);
      const qr = new Image();
      qr.src = "data:image/png;base64," + png;
      await qr.decode();
      ctx.drawImage(qr, 915, 220);
      return c
        .toDataURL(["image/jpeg", "image/png", "image/webp"][i % 3])
        .split(",")[1];
    },
    { i, side, png },
  );
  const ext = ["jpeg", "png", "webp"][i % 3];
  await scan(i, side, {
    name: "example." + ext,
    mimeType: "image/" + ext,
    buffer: Buffer.from(image, "base64"),
  });
  if (i === 5 && side === "Front") {
    await click("Clean scan");
    await p.getByLabel("Resolution", { exact: true }).selectOption("2");
    await p.getByLabel("Crop mode").selectOption("1.586");
    await click("Fit full image");
    await snap("scanner");
  }
  if (i === 5 && side === "Back") await click("Text B&W");
  await click("Use scan");
  await p.locator("dialog").waitFor({ state: "detached" });
}
async function download(name, count) {
  await p.getByRole("checkbox").check();
  const [dl] = await Promise.all([
    p.waitForEvent("download"),
    click("Download PDF"),
  ]);
  await dl.saveAs(dir + "/" + name + ".pdf");
  const doc = await PDFDocument.load(
    fs.readFileSync(dir + "/" + name + ".pdf"),
  );
  assert.equal(doc.getPageCount(), count);
  for (const sheet of await p.locator(".legalPaper").all()) {
    assert.equal((await sheet.innerText()).trim(), "");
  }
  for (const page of doc.getPages())
    assert(
      Math.abs((page.getWidth() * 25.4) / 72 - 215) < 0.01 &&
        Math.abs((page.getHeight() * 25.4) / 72 - 360) < 0.01,
    );
  console.log("PASS", name, count, "Legal sheet(s)");
}
try {
  const email = "print" + Date.now() + "@example.org",
    password = crypto.randomUUID();
  await p.goto(base + "/aadhaar-print");
  await btn("Create an account").waitFor();
  assert.equal(p.url(), base + "/");
  await click("Create an account");
  for (const [k, val] of Object.entries({
    name: "Test Operator",
    email,
    password,
    confirm: password,
  }))
    await p.locator('[name="' + k + '"]').fill(val);
  await click("Create account →");
  await p.getByRole("status").waitFor();
  assert.equal((await auth({ action: "home" })).status(), 401);
  assert.equal(
    (
      await auth({ action: "login", email, password: "incorrect-password" })
    ).status(),
    401,
  );
  assert.equal(await p.locator('[name="password"]').inputValue(), "");
  await snap("signup");
  await p.locator('[name="password"]').fill(password);
  await click("Sign in →");
  await btn("Aadhaar Print Studio").waitFor();
  await click("Aadhaar Print Studio");
  await p.getByText("Print preview", { exact: true }).waitFor();
  console.log("PASS protected route, registration, login");
  const requests = [];
  p.on("request", (r) => {
    if (
      r.method() !== "GET" ||
      (r.url().startsWith("http") && !r.url().startsWith(base))
    )
      requests.push([r.method(), r.url().slice(0, 100)]);
  });
  await scan(1, "Front", {
    name: "broken.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from("invalid"),
  });
  await p.getByText(/Unsupported file/).waitFor();
  await click("Cancel");
  await card(1, "Front");
  assert(await btn("Download PDF").isDisabled());
  await p.getByText("Edit", { exact: true }).first().click();
  await click("Rotate 90°");
  await p.getByLabel("Crop mode").selectOption("1.586");
  await p.locator(".reactEasyCrop_CropArea").waitFor();
  await click("Use scan");
  await p.locator("dialog").waitFor({ state: "detached" });
  await card(1, "Front");
  await card(1, "Back");
  for (let i = 2; i <= 4; i++)
    for (const side of ["Front", "Back"]) await card(i, side);
  await click("Move person 1 down");
  await click("Move person 2 up");
  await download("Four", 1);
  await snap("studio");
  await p
    .getByLabel("Person 5 Front", { exact: true })
    .waitFor({ state: "attached" });
  await card(5, "Front");
  await card(5, "Back");
  await download("Five", 1);
  assert.equal(await p.locator(".legalPaper img").count(), 10);
  await snap("five");
  await p.pdf({
    path: dir + "/Print.pdf",
    preferCSSPageSize: true,
    printBackground: true,
  });
  const printed = await PDFDocument.load(fs.readFileSync(dir + "/Print.pdf"));
  assert.equal(printed.getPageCount(), 1);
  await card(6, "Front");
  assert(await btn("Download PDF").isDisabled());
  await card(6, "Back");
  await click("Move person 6 up");
  await click("Move person 5 down");
  await download("Six", 2);
  p.on("dialog", (d) => d.accept());
  await click("Three pairs + two letters");
  await btn("Remove page").last().click();
  for (const i of [4, 5]) {
    await scan(i, "Letter", "tests/fixtures/locked.pdf");
    const pwd = p.getByLabel("PDF password");
    if (i === 4) {
      await pwd.fill("bad");
      await click("Unlock PDF");
      await p.getByText(/Incorrect PDF password/).waitFor();
    }
    await pwd.fill("demo");
    await click("Unlock PDF");
    await btn("Use scan").waitFor();
    if (i === 5) {
      await click("Next");
      await p.getByText("Page 2 of 2", { exact: false }).waitFor();
    }
    await click("Use scan");
    await p.locator("dialog").waitFor({ state: "detached" });
  }
  await download("Mixed", 1);
  await p.evaluate(() => window.scrollTo(0, 0));
  await snap("mixed");
  await p.setViewportSize({ width: 390, height: 844 });
  await snap("mobile");
  assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
  await click("Clear all");
  assert.equal(await p.locator(".scanBox img").count(), 0);
  assert.deepEqual(requests, []);
  assert.deepEqual(errors, []);
  console.log(
    "PASS mixed PDF, invalid password, mobile width, clear, no upload requests",
  );
  await click("Sign out");
  await btn("Create an account").waitFor();
  assert.equal((await auth({ action: "session" })).status(), 401);
  console.log("PASS logout");
} catch (e) {
  await snap("failure");
  console.log((await p.locator("body").innerText()).slice(-600));
  throw e;
} finally {
  await b.close();
}
