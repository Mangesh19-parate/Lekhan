// Local phonetic suggestions, never a translation or identity lookup.
import { splitWitness } from "./witness.js";
import { keyOf } from "./forms.js";
const words = {
  mangesh: "मंगेश",
  parate: "पराते",
  ramesh: "रमेश",
  suresh: "सुरेश",
  mahesh: "महेश",
  ganesh: "गणेश",
  dinesh: "दिनेश",
  nilesh: "निलेश",
  sanjay: "संजय",
  ajay: "अजय",
  vijay: "विजय",
  akash: "आकाश",
  rahul: "राहुल",
  sharma: "शर्मा",
  sachin: "सचिन",
  ravi: "रवि",
  amit: "अमित",
  priya: "प्रिया",
  pooja: "पूजा",
  puja: "पूजा",
  anita: "अनिता",
  sunita: "सुनीता",
  sneha: "स्नेहा",
  vishal: "विशाल",
  shri: "श्री",
  smt: "श्रीमती",
  shree: "श्री",
  kumar: "कुमार",
  singh: "सिंह",
  patil: "पाटील",
  pawar: "पवार",
  joshi: "जोशी",
  deshmukh: "देशमुख",
  gupta: "गुप्ता",
  verma: "वर्मा",
  shinde: "शिंदे",
  adv: "अॅड",
  pune: "पुणे",
  mumbai: "मुंबई",
  maharashtra: "महाराष्ट्र",
  delhi: "दिल्ली",
  india: "इंडिया",
  kharbi: "खरबी",
  kharsoli: "खरसोली",
  surgaon: "सुरगांव",
  umred: "उमरेड",
  nara: "नारा",
  bhandewadi: "भांडेवाडी",
  nagar: "नगर",
  road: "रोड",
  plot: "प्लॉट",
  no: "नं",
  flat: "फ्लॅट",
  ward: "वॉर्ड",
  number: "नंबर",
  layout: "लेआऊट",
  house: "हाउस",
  colony: "कॉलनी",
  main: "मेन",
  near: "नियर",
  park: "पार्क",
  lane: "लेन",
  civil: "सिव्हिल",
  lines: "लाइन्स",
  private: "प्रायव्हेट",
  job: "जॉब",
  service: "सर्विस",
  business: "बिझनेस",
  student: "स्टुडंट",
  farmer: "फार्मर",
  bank: "बँक",
  cash: "कॅश",
  cheque: "चेक",
  deposit: "डिपॉझिट",
  transfer: "ट्रान्सफर",
  rupees: "रुपीज",
  lakh: "लाख",
  only: "ओन्ली",
  gandhi: "गांधी",
  kalamna: "कळमना",
  dhantoli: "धंतोली",
  sitabuldi: "सीताबर्डी",
  manewada: "मानेवाडा",
  adarsh: "आदर्श",
};
const vowels = {
  aa: ["आ", "ा"],
  ee: ["ई", "ी"],
  ii: ["ई", "ी"],
  oo: ["ऊ", "ू"],
  uu: ["ऊ", "ू"],
  ai: ["ऐ", "ै"],
  au: ["औ", "ौ"],
  a: ["अ", ""],
  i: ["इ", "ि"],
  u: ["उ", "ु"],
  e: ["ए", "े"],
  o: ["ओ", "ो"],
};
const consonants = {
  chh: "छ",
  ksh: "क्ष",
  dny: "ज्ञ",
  gya: "ज्ञ",
  sh: "श",
  ch: "च",
  ph: "फ",
  bh: "भ",
  kh: "ख",
  gh: "घ",
  jh: "झ",
  th: "थ",
  dh: "ध",
  ny: "न्य",
  tr: "त्र",
  k: "क",
  q: "क",
  c: "क",
  g: "ग",
  j: "ज",
  t: "त",
  d: "द",
  n: "न",
  p: "प",
  b: "ब",
  m: "म",
  y: "य",
  r: "र",
  l: "ल",
  v: "व",
  w: "व",
  s: "स",
  h: "ह",
  f: "फ",
  z: "ज",
  x: "क्स",
};
function phonetic(token, lang) {
  const s = token.toLowerCase();
  if (s === "nagpur") return lang === "mr" ? "नागपूर" : "नागपुर";
  if (s === "patil" && lang === "hi") return "पाटिल";
  if (Object.hasOwn(words, s)) return words[s];
  if (
    /^(UPI|NEFT|IMPS|RTGS|IFSC|PAN|UIDAI|GST|GSTIN|DEMO|MICR|NOC|QR|RL|KYC|HDFC|SBI|ICICI|INR|BHK|NA|PIN|ID|PDF|REF|MR|DR|NO)$/i.test(
      token,
    ) ||
    token.length === 1
  )
    return token;
  let out = "",
    pending = false;
  for (let i = 0; i < s.length;) {
    const vowel = Object.keys(vowels).find((k) => s.startsWith(k, i));
    if (vowel) {
      const long =
        i + 1 === s.length && pending && ["a", "i", "u"].includes(vowel);
      out += vowels[long ? vowel + vowel : vowel][pending ? 1 : 0];
      pending = false;
      i += vowel.length;
      continue;
    }
    if (
      /[nm]/.test(s[i]) &&
      /[kgcjtdpb]/.test(s[i + 1] || "") &&
      !pending &&
      i > 0
    ) {
      out += "ं";
      i++;
      continue;
    }
    const k = Object.keys(consonants).find((k) => s.startsWith(k, i));
    if (!k) return token;
    out += (pending ? "्" : "") + consonants[k];
    pending = true;
    i += k.length;
  }
  return out;
}
export function suggest(text, lang) {
  if (lang === "en") return text;
  return text.replace(
    /https?:\/\/\S+|[\w.+-]+@[\w.-]+|\[(?:DATE|PLACE)\]|[A-Za-z0-9_]+(?:[-/][A-Za-z0-9_]+)*/g,
    (x) => (/^[a-z]+$/i.test(x) ? phonetic(x, lang) : x),
  );
}
export function proposals(t, v) {
  const items = [];
  const add = (path, label, original) => {
    if (typeof original !== "string" || !/[a-z]/i.test(original)) return;
    const text = suggest(original, t.lang);
    if (text !== original) items.push({ path, label, original, text });
  };
  for (const f of t.fields) {
    const k = keyOf(f.key);
    if (["witnesses", "witness_1", "witness_2"].includes(k)) {
      const people =
        k === "witnesses" ? (v[k] || "").split(/\r?\n/) : [v[k] || ""];
      people.forEach((row, i) =>
        splitWitness(row).forEach((value, part) =>
          add(
            [k, i, part ? "wAddress" : "wName"],
            f.label.split(" · ")[0] +
              (k === "witnesses" ? " " + (i + 1) : "") +
              " · " +
              (part ? "Address" : "Name"),
            value,
          ),
        ),
      );
    } else if (f.type === "party" || f.type === "payments") {
      const keys =
        f.type === "party" ? ["name", "occupation", "address"] : ["mode"];
      v[k]?.forEach((row, i) =>
        keys.forEach((key) =>
          add([k, i, key], f.label + " " + (i + 1) + " · " + key, row[key]),
        ),
      );
    } else if (
      ["text", "long"].includes(f.type) &&
      ![
        "format",
        "order",
        "permit",
        "houseNo",
        "survey",
        "sheet",
        "gat",
        "villageCode",
      ].includes(k) &&
      !/_no$/.test(k)
    )
      add([k], f.label, v[k]);
  }
  return items;
}
export function reviewed(v, items) {
  if (!items.length) return v;
  const result = structuredClone(v);
  for (const {
    path: [k, i, key],
    text,
  } of items)
    if (key === "wAddress" || key === "wName") {
      const people = k === "witnesses" ? result[k].split(/\r?\n/) : [result[k]];
      const pair = splitWitness(people[i]);
      pair[key === "wAddress" ? 1 : 0] = text.replace(/[|\r\n]/g, " ");
      people[i] = pair.join("|");
      result[k] = people.join("\n");
    } else if (key) result[k][i][key] = text;
    else result[k] = text;
  return result;
}
