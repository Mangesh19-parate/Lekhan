import PizZip from "pizzip";
import Docxtemplater from "docxtemplater";
import fs from "node:fs";
import path from "node:path";
import { DOMParser, XMLSerializer } from "@xmldom/xmldom";
import { toKruti } from "@kovapdf/krutidev-unicode";
import { compose } from "./compose.js";
const ns = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
function legacy(xml) {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  for (const run of Array.from(doc.getElementsByTagName("w:r"))) {
    if (!/[\u0900-\u097f]/u.test(run.textContent)) continue;
    const pr = run.getElementsByTagName("w:rPr")[0];
    for (const child of Array.from(run.childNodes)) {
      if (child.nodeName === "w:rPr" || child.nodeType !== 1) continue;
      const pieces =
        child.nodeName === "w:t"
          ? child.textContent.match(
              /[\u0900-\u0963\u0970-\u097f\u200c\u200d]+|[^\u0900-\u0963\u0970-\u097f\u200c\u200d]+/gu,
            ) || []
          : [null];
      for (const part of pieces) {
        const copy = run.cloneNode(false),
          style = pr ? pr.cloneNode(true) : doc.createElementNS(ns, "w:rPr"),
          node = child.cloneNode(true);
        if (part !== null) {
          let val = part;
          if (/^[\u0900-\u097f]/.test(part) && !/[०-९।॥]/.test(part)) {
            val = toKruti(part).replaceAll("ॲ", "vW");
            if (/[\u0900-\u097f]/.test(val))
              throw new Error("Unsupported glyph");
            const old = style.getElementsByTagName("w:rFonts")[0];
            if (old) style.removeChild(old);
            const font = doc.createElementNS(ns, "w:rFonts");
            for (const a of ["ascii", "hAnsi", "cs", "eastAsia"])
              font.setAttributeNS(ns, "w:" + a, "Kruti Dev 010");
            style.insertBefore(font, style.firstChild);
          }
          node.textContent = val;
          node.setAttributeNS(
            "http://www.w3.org/XML/1998/namespace",
            "xml:space",
            "preserve",
          );
        }
        copy.appendChild(style);
        copy.appendChild(node);
        run.parentNode.insertBefore(copy, run);
      }
    }
    run.parentNode.removeChild(run);
  }
  return new XMLSerializer().serializeToString(doc);
}
export function generate(t, values, kruti) {
  const zip = new PizZip(
    fs.readFileSync(path.join(process.cwd(), "templates", t.id + ".docx")),
  );
  const doc = new Docxtemplater(zip, {
    delimiters: { start: "{{", end: "}}" },
    linebreaks: true,
    paragraphLoop: true,
    errorLogging: false,
    nullGetter(part) {
      throw Error("Missing " + part.value);
    },
  });
  const original = zip.file("word/document.xml").asText();
  const margin = (k) =>
    Number(
      original.match(new RegExp("<w:pgMar[^>]*w:" + k + '="([0-9]+)"'))?.[1] ||
        1440,
    );
  doc.render(compose(t, values, 12189 - margin("left") - margin("right")));
  const out = doc.getZip(),
    file = "word/document.xml",
    xml = out
      .file(file)
      .asText()
      .replace(/<w:pgSz[^>]*>/g, '<w:pgSz w:w="12189" w:h="20409"/>');
  out.file(file, xml);
  if (/\{\{|\{%|undefined|\[object Object\]/.test(xml))
    throw Error("Unfilled template");
  if (kruti && t.lang !== "en") out.file(file, legacy(xml));
  return out.generate({ type: "nodebuffer", compression: "DEFLATE" });
}
