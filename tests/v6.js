import assert from "node:assert/strict";
import { cases } from "./company-data.js";
import { proposals, reviewed, suggest } from "../lib/script.js";
import { sample } from "./data.js";
import { readWitnesses } from "../lib/witness.js";
import { generate } from "../lib/doc.js";
import { toKruti } from "@kovapdf/krutidev-unicode";
import { check } from "../lib/forms.js";
import catalog from "../lib/catalog.json" with { type: "json" };
import Zip from "pizzip";
import fs from "node:fs";
import { enhance } from "../lib/print.js";
const orig = new Uint8ClampedArray([10, 80, 100, 255, 255, 160, 120, 255]);
let after;
enhance(
  {
    getImageData: () => ({ data: orig.slice() }),
    putImageData: (x) => (after = x.data),
  },
  2,
  1,
  { gray: true, contrast: 25, light: 5, sharp: 0 },
);
assert(
  after[0] === after[1] &&
    after[1] === after[2] &&
    after[0] !== orig[0] &&
    after[3] === 255,
);
assert.equal(
  suggest("Nagpur 440001 · ABCDE1234F · वार्ड १२ · [DATE]", "mr"),
  "नागपूर 440001 · ABCDE1234F · वार्ड १२ · [DATE]",
);
assert.deepEqual(
  readWitnesses({ witness_1: "Ravi, Street, Nagpur", witness_2: "Uma\nPune" }),
  [
    ["Ravi", "Street, Nagpur"],
    ["Uma", "Pune"],
  ],
);
const hi = catalog.find((t) => t.id === "sale_deed_plot_hi");
for (const { t, v, name } of [
  cases[0],
  { t: hi, v: sample(hi, catalog.indexOf(hi)), name: "Hindi" },
]) {
  const party = t.fields.find((x) => x.type === "party").key;
  const r = v[party][0];
  Object.assign(r, {
    name: "Ravi Sharma",
    occupation: "Business",
    address: "Plot 12, Adarsh Nagar, Nagpur",
    mobile: "98XXXXXX00",
    PAN: "DEMOX0000X",
  });
  if (v.witnesses)
    v.witnesses = "Amit Joshi|House 11, Nagpur\nSunita Patil|Plot 32, Nagpur";
  else v.witness_1 = "Amit Joshi|House 11, Nagpur";
  const list = proposals(t, v);
  const out = reviewed(v, list);
  assert.equal(out[party][0].name, "रवि शर्मा");
  assert.equal(out[party][0].PAN, r.PAN);
  assert.equal(out[party][0].mobile, r.mobile);
  assert.equal(r.name, "Ravi Sharma");
  assert.equal(check(t, out), undefined);
  const b = generate(t, out, true);
  const xml = new Zip(b).file("word/document.xml").asText();
  assert(xml.includes(toKruti("शर्मा")) && xml.includes("Kruti Dev 010"));
  assert(
    xml.indexOf(r.mobile) > 0 && xml.indexOf(r.mobile) < xml.indexOf(r.PAN),
  );
  const paras = xml.match(/<w:p>.*?<\/w:p>/gs);
  const i = paras.findIndex((x) => x.includes(toKruti("अमित")));
  assert(i >= 0 && paras[i + 1].includes("11"));
  for (const term of [
    toKruti("शर्मा"),
    r.mobile,
    r.PAN,
    toKruti("व्यवसाय"),
    toKruti("अमित"),
    toKruti("हाउस"),
  ]) {
    for (const p of paras.filter((x) => x.includes(term)))
      assert(p.includes('<w:sz w:val="34"/>'));
  }
  if (process.env.SAMPLES)
    fs.writeFileSync(process.env.SAMPLES + "/" + name + ".docx", b);
  console.log("PASS", name, "legacy spelling, witness, IDs, size");
}
