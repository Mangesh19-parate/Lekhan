// A V5 draft can have one line per person or two separate witness fields.
// New entries use an explicit delimiter so commas inside addresses remain intact.
export function splitWitness(text = "") {
  const cut = text.includes("|") ? text.indexOf("|") : text.search(/[,\n]/);
  return cut < 0
    ? [text, ""]
    : [text.slice(0, cut), text.slice(cut + 1).replace(/^ +/, "")];
}
export function readWitnesses(v) {
  return (
    v.witnesses?.trim()
      ? v.witnesses.split(/\r?\n/)
      : [v.witness_1, v.witness_2]
  )
    .filter((x) => x?.trim())
    .map((x) => splitWitness(x).map((s) => s.trim()));
}
