import catalog from "../lib/catalog.json" with { type: "json" };
import { sample } from "./data.js";
import { check } from "../lib/forms.js";
import { generate } from "../lib/doc.js";
import fs from "node:fs";
let passed = 0;
for (const [i, t] of catalog.entries()) {
  try {
    const v = sample(t, i);
    if (check(t, v)) throw Error(check(t, v));
    for (const legacy of [false, true]) {
      const b = generate(t, v, legacy);
      if (process.env.SAMPLES && legacy)
        fs.writeFileSync(process.env.SAMPLES + "/" + t.id + ".docx", b);
    }
    passed++;
  } catch (e) {
    console.log(
      t.id,
      e.message,
      e.properties?.errors?.[0]?.properties?.explanation,
    );
    process.exitCode = 1;
  }
}
console.log(passed, "of", catalog.length);
