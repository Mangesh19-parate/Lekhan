import { readWitnesses } from "./witness.js";
export const keyOf = (k) => k.replaceAll(".", "__");
export const parts = {
  party: ["name", "age", "occupation", "address", "mobile", "PAN", "aadhaar"],
  payments: ["amount", "date", "mode", "ref"],
};
export const languages = { mr: "मराठी", hi: "हिंदी", en: "English" };
export const groups = [
  "Execution",
  "Parties",
  "Property",
  "Payment & terms",
  "Authority",
  "Additional details",
  "Witnesses",
];
export function check(template, values, partial = false) {
  if (!values || typeof values !== "object" || Array.isArray(values))
    return "Invalid entries";
  if (
    !partial &&
    [values.witnesses, values.witness_1, values.witness_2].every(
      (x) => x == null || typeof x === "string",
    ) &&
    readWitnesses(values).some(([name]) => !name)
  )
    return "Enter each witness name";
  if (template.profile && values.format !== template.profile)
    return "Choose a company format";
  const allowed = new Set(template.fields.map((f) => keyOf(f.key)));
  if (Object.keys(values).some((k) => !allowed.has(k)))
    return "Unexpected field";
  for (const f of template.fields) {
    const v = values[keyOf(f.key)] ?? "";
    const valid = (x) =>
      typeof x === "string" &&
      x.length <= (f.type === "long" ? 30000 : 3000) &&
      !/[\x00-\x08\x0b\x0c\x0e-\x1f]|\{\{|\}\}/.test(x);
    const number = (x) => /^\d{1,12}(\.\d{1,2})?$/.test(x);
    const date = (x) =>
      /^\d{4}-\d\d-\d\d$/.test(x) &&
      Number.isFinite(Date.parse(x)) &&
      new Date(x).toISOString().slice(0, 10) === x;
    if (parts[f.type]) {
      if (
        !Array.isArray(v) ||
        v.length > 40 ||
        (!partial && f.required && !v.length)
      )
        return "Check " + f.label;
      for (const row of v) {
        if (
          !row ||
          typeof row !== "object" ||
          Object.keys(row).some((k) => !parts[f.type].includes(k))
        )
          return "Invalid row";
        for (const k of parts[f.type]) {
          const x = row[k] ?? "";
          if (
            !valid(x) ||
            (!partial &&
              !x.trim() &&
              !["ref", "mobile", "PAN", "aadhaar", "date"].includes(k)) ||
            (x &&
              ((k === "age" && !/^[1-9]\d?$|^1[01]\d$|^120$/.test(x)) ||
                (k === "amount" && !number(x)) ||
                (k === "date" && !date(x))))
          )
            return "Check " + f.label + " · " + k;
        }
      }
    } else if (
      !valid(v) ||
      (!partial && f.required && !v.trim()) ||
      (v &&
        ((f.type === "number" && !number(v)) ||
          (f.type === "date" && !date(v)) ||
          (f.type === "choice" && !["Yes", "No"].includes(v)) ||
          (f.key === "terms.months_to_complete" && !/^[1-9]\d*$/.test(v))))
    )
      return "Check " + f.label;
  }
  if (
    !partial &&
    values.financial__is_without_consideration === "Yes" &&
    +values.financial__consideration_amount > 0
  )
    return "Remove the price for a release without consideration";
  if (
    !partial &&
    values.financial__is_without_consideration === "No" &&
    !(+values.financial__consideration_amount > 0)
  )
    return "Enter the consideration amount";
  if (
    !partial &&
    values.financial__has_bank_loan === "No" &&
    +values.financial__bank_loan_amount > 0
  )
    return "Check loan details";
  if (!partial && template.profile) {
    if (values.total_consideration && !Number(values.total_consideration))
      return "Check consideration";
    if (
      values.payment_rows &&
      !values.earnest_advance &&
      values.payment_rows.reduce(
        (a, r) => a + Math.round(Number(r.amount) * 100),
        0,
      ) !== Math.round(Number(values.total_consideration) * 100)
    )
      return "Payments must add up to the full sale price";
    if (values.earnest_advance && !Number(values.earnest_advance))
      return "Check advance";
  }
  if (!partial && values.total_consideration && values.earnest_advance) {
    const cents = (x) => Math.round(Number(x) * 100);
    if (cents(values.total_consideration) < cents(values.earnest_advance))
      return "Advance exceeds total";
    if (
      allowed.has("office_due") &&
      cents(values.total_consideration) - cents(values.earnest_advance) !==
        cents(values.office_due)
    )
      return "Check balance";
    if (
      values.payment_rows?.length &&
      values.payment_rows.reduce((a, b) => a + cents(b.amount), 0) !==
        cents(values.earnest_advance)
    )
      return "Payments must add up to the advance";
  }
}
export function mapped(t, v) {
  const data = {};
  const date = (s) => s?.split("-").reverse().join("/") || "";
  for (const f of t.fields) {
    const k = keyOf(f.key),
      x = v[k] ?? "";
    if (["witnesses", "witness_1", "witness_2"].includes(k)) {
      data[k] = readWitnesses({ [k]: x })
        .map((pair) => pair.filter(Boolean).join("\n"))
        .join("\n\n");
    } else if (f.type === "party") {
      const base = k.replace(/_(block|names)$/, "");
      const rows = x || [];
      data[k] = rows
        .map((r) =>
          [
            r.name,
            { en: "Age", hi: "उम्र", mr: "वय" }[t.lang] + " " + r.age,
            r.occupation,
            r.address,
            r.mobile,
            r.PAN,
            r.aadhaar,
          ]
            .filter(Boolean)
            .join(", "),
        )
        .join("\n");
      data[base + "_names"] = rows.map((r) => r.name).join(", ");
      data[base + "_list"] = rows.map((r) => ({ p__full_name: r.name }));
    } else if (f.type === "payments")
      data[k] = x.map((r, i) => ({
        row__sr: i + 1,
        row__amount: r.amount,
        row__date: date(r.date),
        row__mode: r.mode,
        row__ref: r.ref || "",
      }));
    else
      data[k] =
        f.type === "date"
          ? date(x)
          : f.type === "choice" && x
            ? { mr: ["होय", "नाही"], hi: ["हाँ", "नहीं"], en: ["Yes", "No"] }[
                t.lang
              ][+(x === "No")]
            : x.trim();
  }
  return data;
}
