import { compose } from "../lib/compose.js";
import { sample } from "./data.js";
import catalog from "../lib/catalog.json" with { type: "json" };
import { keyOf, check } from "../lib/forms.js";
import assert from "node:assert/strict";
let n = 0;
const render = (t, v) => Object.values(compose(t, v, 8640)).join("");
for (const [i, t] of catalog.entries()) {
  const v = sample(t, i);
  assert(!check(t, v));
  const base = render(t, v);
  for (const f of t.fields) {
    const copy = structuredClone(v),
      k = keyOf(f.key);
    if (f.type === "party" || f.type === "payments") {
      for (const key of Object.keys(copy[k][0])) {
        const a = structuredClone(v);
        a[k][0][key] =
          key === "date"
            ? "2022-08-16"
            : key === "amount"
              ? "1111"
              : "Test & check";
        assert(render(t, a) !== base, t.id + " " + k + " " + key);
        n++;
      }
      continue;
    }
    copy[k] =
      f.type === "choice"
        ? v[k] === "Yes"
          ? "No"
          : "Yes"
        : f.type === "date"
          ? "2024-02-28"
          : "123456";
    if (k === "financial__consideration_amount")
      copy.financial__is_without_consideration = "No";
    if (k === "execution_date") copy.final_text = "";
    if (render(t, copy) === base) {
      console.error(t.id, k);
      process.exitCode = 1;
    }
    n++;
  }
}
console.log(n, "field change checks");
