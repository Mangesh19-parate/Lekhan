import { splitWitness } from "../lib/witness.js";
import { cases } from "./company-data.js";
import { formats } from "../lib/company.js";
import { chromium } from "playwright";
import { sample } from "./data.js";
import catalog from "../lib/catalog.json" with { type: "json" };
import fs from "node:fs";
import assert from "node:assert/strict";
import PizZip from "pizzip";
const base = process.env.BASE || "http://localhost:3000",
  dir = process.env.OUT || "test-output";
fs.mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
  args: ["--no-sandbox"],
});
const p = await browser.newPage({
  ...(process.env.VIDEO
    ? { recordVideo: { dir, size: { width: 1280, height: 850 } } }
    : {}),
  viewport: { width: 1280, height: 850 },
});
p.setDefaultTimeout(6500);
p.on("pageerror", (e) => console.error(e.message));
const btn = (name) => p.getByRole("button", { name, exact: true }),
  click = (name) => btn(name).click();
const fill = (k, v) => p.locator('[name="' + k + '"]').fill(v);
const snap = async (name) => {
  await p.waitForTimeout(process.env.VIDEO ? 1450 : 110);
  await p.screenshot({ path: dir + "/" + name + ".png" });
};
const email = "demo" + Date.now() + "@example.org",
  pw = "Test-" + crypto.randomUUID();
const report = [
  "template,language,register_session,form,review,download,xml,bytes",
];
try {
  await p.goto(base);
  await click("Create an account");
  await fill("name", "Mangesh Demo");
  await fill("email", email);
  await fill("password", pw);
  await fill("confirm", pw);
  await snap("01-create");
  await click("Create account →");
  await p.getByRole("status").waitFor();
  assert.equal(
    (await p.context().cookies()).some((c) => c.name === "lekhan"),
    false,
  );
  assert.equal(await p.locator('[name="password"]').inputValue(), "");
  assert.equal(
    (
      await p.request.post(base + "/api", { data: { action: "home" } })
    ).status(),
    401,
  );
  await snap("01b-registration-no-session");
  await fill("email", email);
  await fill("password", pw);
  await snap("02-login");
  await click("Sign in →");
  await btn("History").waitFor();
  await snap("03-templates");
  await p.setViewportSize({ width: 390, height: 844 });
  await snap("mobile");
  assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
  await p.setViewportSize({ width: 1280, height: 850 });
  const order = [4, ...catalog.map((_, i) => i).filter((i) => i !== 4)];
  for (const i of [...cases, ...order]) {
    const preset = typeof i === "object";
    const t = preset ? i.t : catalog[i],
      v = preset ? i.v : sample(t, i),
      demo = i === 4,
      card = p.locator('[data-id="' + t.id + '"]');
    if (demo) {
      await p.getByLabel("Search templates").fill("agreement_to_sell_plot_mr");
      await snap("04-search");
    }
    await card.click();
    await btn("Save draft").waitFor();
    if (formats[t.id])
      await p.getByLabel("Company format").selectOption(v.format || "");
    if (demo) {
      await click("Review entries →");
      await p.locator(".notice").waitFor();
      await fill("draftName", "Plot 55 · Nagpur");
      await snap("05-form");
    }
    for (const [k, x] of Object.entries(v)) {
      if (!Array.isArray(x)) continue;
      const field = p.locator('fieldset[data-group="' + k + '"]');
      for (let j = await field.locator(".person").count(); j < x.length; j++)
        await field
          .getByRole("button", { name: /Add person|Add payment/ })
          .click();
    }
    const exercise = i.name === "kharsoli46" || t.id === "sale_deed_plot_hi";
    const party = t.fields.find((f) => f.type === "party")?.key;
    if (exercise) {
      Object.assign(v[party][0], {
        name: "Ravi Sharma",
        occupation: "Business",
        address: "Plot 12, Adarsh Nagar, Nagpur",
        mobile: "98XXXXXX00",
        PAN: "DEMOX0000X",
      });
      if (v.witnesses)
        v.witnesses =
          "Amit Joshi|House 11, Nagpur\nSunita Patil|Plot 32, Nagpur";
      else v.witness_1 = "Amit Joshi|House 11, Nagpur";
    }
    const entries = {};
    for (const [k, x] of Object.entries(v)) {
      if (k === "office_due" || k === "format") continue;
      if (["witnesses", "witness_1", "witness_2"].includes(k)) {
        const rows = k === "witnesses" ? x.split("\n") : [x];
        for (const [idx, row] of rows.entries()) {
          if (idx) await click("＋ Add witness");
          const [label, addr] = splitWitness(row);
          await fill(k + "." + idx + ".name", label);
          await fill(k + "." + idx + ".address", addr);
        }
        continue;
      }
      if (Array.isArray(x))
        x.forEach((r, j) =>
          Object.entries(r).forEach(
            ([a, b]) => (entries[k + "." + j + "." + a] = b),
          ),
        );
      else entries[k] = x;
    }
    await p.evaluate((entries) => {
      for (const [k, val] of Object.entries(entries)) {
        const input = document.getElementsByName(k)[0];
        if (!input) throw Error("Absent field " + k);
        Object.getOwnPropertyDescriptor(
          Object.getPrototypeOf(input),
          "value",
        ).set.call(input, val);
        input.dispatchEvent(
          new Event(input.tagName === "SELECT" ? "change" : "input", {
            bubbles: true,
          }),
        );
        if (input.value !== val) throw Error("Value mismatch " + k);
      }
    }, entries);
    if (preset && i.name === "rl125") {
      await fill("draftName", "RL office test");
      await click("Save draft");
      await p.getByText("Draft saved", { exact: true }).waitFor();
      await click("← Workspace");
      await click("Drafts");
      await p
        .locator(".record")
        .filter({ hasText: preset ? "RL office test" : "Plot 55 · Nagpur" })
        .getByRole("button", { name: "Resume", exact: true })
        .click();
      await p.locator('[name="permit"]').waitFor();
      assert.equal(await p.getByLabel("Company format").inputValue(), "rl");
      assert.equal(await p.locator('[name="permit"]').inputValue(), v.permit);
    }
    if (demo) {
      await p.locator("#Parties").evaluate((e) => e.scrollIntoView());
      await snap("06-parties");
      await p.locator("#Property").evaluate((e) => e.scrollIntoView());
      await snap("07-property");
      await click("Save draft");
      await p.getByText("Draft saved", { exact: true }).waitFor();
      await snap("08-saved");
      await click("← Workspace");
      await click("Drafts");
      await snap("09-drafts");
      await p
        .locator(".record")
        .filter({ hasText: preset ? "RL office test" : "Plot 55 · Nagpur" })
        .getByRole("button", { name: "Resume", exact: true })
        .click();
      await p.locator('[name="office__place"]').waitFor();
      assert.equal(
        await p.locator('[name="office__place"]').inputValue(),
        v.office__place,
      );
    }
    await click("Review entries →");
    await btn("Generate DOCX →").waitFor();
    if (preset) await p.getByText("कार्यालयाचा मजकूर", { exact: true }).waitFor();
    if (demo) await snap("10-review");
    if (exercise) {
      const control = "convert." + party + ".0.name";
      assert.equal(
        await p.locator('[name="' + control + '"]').inputValue(),
        "रवि शर्मा",
      );
      await fill(control, "रवी शर्मा");
      await snap("spelling-" + t.lang);
    }
    if (await p.getByLabel("I checked the spellings").count()) {
      assert(await btn("Generate DOCX →").isDisabled());
      await p.getByLabel("I checked the spellings").check();
    }
    await click("Generate DOCX →");
    await btn("Download DOCX ↓").waitFor();
    if (demo) await snap("11-ready");
    const [dl] = await Promise.all([
      p.waitForEvent("download"),
      click("Download DOCX ↓"),
    ]);
    const file = dir + "/" + (preset ? i.name : t.id) + ".docx";
    await dl.saveAs(file);
    const b = fs.readFileSync(file),
      xml = new PizZip(b).file("word/document.xml").asText();
    assert(!/\{\{|\{%|undefined|\[object Object\]/.test(xml));
    assert(xml.includes("XXXX XXXX 0001") && xml.includes("w:tbl"));
    assert(
      !xml.includes("FIRST PAGE") &&
        !xml.includes("office__") &&
        !xml.includes("{{@"),
    );
    if (exercise) {
      const { toKruti } = await import("@kovapdf/krutidev-unicode");
      assert(xml.includes(toKruti("रवी")) && !xml.includes("Ravi Sharma"));
      assert(
        xml.indexOf("98XXXXXX00") > 0 &&
          xml.indexOf("98XXXXXX00") < xml.indexOf("DEMOX0000X"),
      );
      const paras = xml.match(/<w:p>.*?<\/w:p>/gs);
      const idx = paras.findIndex((x) => x.includes(toKruti("अमित")));
      assert(idx >= 0 && paras[idx + 1].includes("11"));
    }
    if (t.id === "general_poa_en")
      assert(xml.includes(">27.</w:t>") && xml.includes("Aarav Example"));
    if (t.id === "release_deed_mr") assert(xml.includes("XXXX XXXX 0007"));
    if (t.lang === "en") assert(xml.includes("Model Lane"));
    if (demo)
      assert(
        xml.includes("12,10,000") &&
          xml.includes("12,00,000") &&
          xml.includes("3,88,074"),
      );
    assert(t.lang === "en" || xml.includes("Kruti Dev 010"));
    if (demo) {
      assert(xml.includes("DEMO–001") && xml.includes("10,000"));
      if (process.env.PREVIEW) {
        await click("Preview PDF");
        await p
          .getByText("Open PDF", { exact: true })
          .waitFor({ timeout: 35000 });
        const bytes = await p.evaluate(async () =>
          Array.from(
            new Uint8Array(
              await (
                await fetch(document.querySelector("iframe").src)
              ).arrayBuffer(),
            ),
          ),
        );
        assert.equal(Buffer.from(bytes).subarray(0, 4).toString(), "%PDF");
        fs.writeFileSync(dir + "/Plot-preview.pdf", Buffer.from(bytes));
      }
    }
    report.push(
      [
        preset ? i.name : t.id,
        t.lang,
        "PASS",
        "PASS",
        "PASS",
        "PASS",
        "PASS",
        b.length,
      ].join(","),
    );
    fs.writeFileSync(dir + "/browser.csv", report.join("\n"));
    console.log(report.length - 1, t.id);
    await click("← Workspace");
    await btn("History").waitFor();
    if (preset) await click("Templates");
    if (demo) {
      await click("History");
      await snap("12-history");
      const [again] = await Promise.all([
        p.waitForEvent("download"),
        p
          .locator(".record")
          .filter({ hasText: "Plot 55 · Nagpur" })
          .getByRole("button", { name: "Download", exact: true })
          .click(),
      ]);
      assert(b.equals(fs.readFileSync(await again.path())));
      await click("Templates");
      await p.getByLabel("Search templates").fill("");
    }
  }
  await click("History");
  assert.equal(await p.locator(".record").count(), 75 + cases.length);
  await snap("13-complete");
  const records = (
    await (
      await p.request.post(base + "/api", { data: { action: "home" } })
    ).json()
  ).records;
  await click("Sign out");
  await btn("Create an account").waitFor();
  const request = (data) => p.request.post(base + "/api", { data });
  assert.equal((await request({ action: "home" })).status(), 401);
  assert.equal(
    (
      await request({
        action: "register",
        email: "other" + email,
        password: pw,
        name: "Other Demo",
      })
    ).status(),
    201,
  );
  assert.equal((await request({ action: "home" })).status(), 401);
  assert.equal(
    (
      await request({ action: "login", email: "other" + email, password: pw })
    ).status(),
    200,
  );
  assert.equal(
    (await request({ action: "download", id: records[0]._id })).status(),
    404,
  );
  console.log("PASS history, logout and owner isolation");
} catch (e) {
  await snap("failure");
  console.error((await p.locator("body").innerText()).slice(0, 320));
  throw e;
} finally {
  await p.context().close();
  await browser.close();
}
