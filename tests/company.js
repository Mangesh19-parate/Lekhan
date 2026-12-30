import { cases } from "./company-data.js";
import { check } from "../lib/forms.js";
import { companyText, resolve } from "../lib/company.js";
import { generate } from "../lib/doc.js";
import assert from "node:assert/strict";
import fs from "node:fs";
import Zip from "pizzip";
for (const { t, v, name } of cases) {
  assert.equal(check(t, v), undefined, name + " " + check(t, v));
  assert(check(t, { ...v, south: "" }));
  assert(check(t, { ...v, office__conditions: "IGNORE" }));
  assert(!resolve(t, "unknown"));
  if (v.payment_rows)
    assert(check(t, { ...v, payment_rows: [{ amount: "123", mode: "Test" }] }));
  const c = companyText(v);
  const output = generate(t, v, false);
  const xml = new Zip(output).file("word/document.xml").asText();
  assert(xml.includes('w:w="12189" w:h="20409"'));
  const text = xml.replace(/<[^>]*>/g, "");
  let offset = text.indexOf(c.description);
  assert(offset > 0);
  for (let line of [
    c.edge,
    v.east,
    v.west,
    v.north,
    v.south,
    ...c.tail,
    c.closing,
  ]) {
    const i = text.indexOf(line, offset);
    assert(i >= offset, name + " " + line.slice(0, 22));
    offset = i + line.length;
  }
  assert.equal(text.includes("परमिट नं."), v.format === "rl");
  assert.equal(
    text.includes("नागपूर सुधार प्रन्यास"),
    ["nara", "release"].includes(v.format),
  );
  if (v.format === "release")
    assert(text.includes("कॉर्पोरेशन घर नं. " + v.houseNo));
  const override = { ...v, officeTail: "पहिला परिच्छेद\nदुसरा परिच्छेद" };
  const custom = new Zip(generate(t, override, false))
    .file("word/document.xml")
    .asText();
  assert(
    custom.includes("पहिला परिच्छेद") &&
      custom.includes("दुसरा परिच्छेद") &&
      !custom.includes(c.tail[0]),
  );
  const legacy = generate(t, v, true);
  if (process.env.SAMPLES)
    fs.writeFileSync(process.env.SAMPLES + "/" + name + ".docx", legacy);
  console.log("PASS", name, c.tail.length);
}
