// Small WordprocessingML primitives. Only these helpers emit markup. User data is text.
const esc = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
export function word(en, width, family) {
  const special = family === "general_poa" && en;
  const size = en ? (special ? 29 : 27) : 34;
  function run(text, o = {}) {
    const font = o.font || (en ? "Calibri" : "Times New Roman"),
      n = o.size || size;
    return (
      '<w:r><w:rPr><w:rFonts w:ascii="' +
      font +
      '" w:hAnsi="' +
      font +
      '" w:cs="Noto Serif Devanagari"/>' +
      (o.bold ? "<w:b/><w:bCs/>" : "") +
      '<w:sz w:val="' +
      n +
      '"/><w:szCs w:val="' +
      (en ? n : n - 4) +
      '"/>' +
      (o.underline ? '<w:u w:val="single"/>' : "") +
      '</w:rPr><w:t xml:space="preserve">' +
      esc(text).replace(/\r?\n/g, '</w:t><w:br/><w:t xml:space="preserve">') +
      "</w:t></w:r>"
    );
  }
  const border = (edge) =>
    "<w:" + edge + ' w:val="single" w:sz="6" w:space="4" w:color="111111"/>';
  function p(text, o = {}) {
    const r = Array.isArray(text)
      ? text
          .map((x) =>
            typeof x === "object" ? run(x.text, { ...o, ...x }) : run(x, o),
          )
          .join("")
      : run(text, o);
    return (
      "<w:p><w:pPr>" +
      (o.keep ? "<w:keepNext/>" : "") +
      (o.whole ? "<w:keepLines/>" : "") +
      (o.page ? "<w:pageBreakBefore/>" : "") +
      "<w:widowControl/>" +
      (o.rule
        ? "<w:pBdr>" +
          (o.rule === "both" ? border("top") : "") +
          border("bottom") +
          "</w:pBdr>"
        : "") +
      '<w:spacing w:before="' +
      (o.before ?? 0) +
      '" w:after="' +
      (o.after ?? 125) +
      '" w:line="' +
      (o.line ?? (en ? (special ? 492 : 462) : 488)) +
      '" w:lineRule="atLeast"/><w:ind w:left="' +
      (o.left || 0) +
      '" w:firstLine="' +
      (o.indent ?? 0) +
      '"/><w:jc w:val="' +
      (o.align || "left") +
      '"/></w:pPr>' +
      r +
      "</w:p>"
    );
  }
  function row(cells, o = {}) {
    return { cells, ...o };
  }
  function table(weights, rows) {
    if (!rows.length) return "";
    const widths = weights.map((v) => Math.floor((v * width) / 100));
    return (
      '<w:tbl><w:tblPr><w:tblW w:w="' +
      width +
      '" w:type="dxa"/><w:tblBorders>' +
      ["top", "bottom", "left", "right", "insideH", "insideV"]
        .map((k) => "<w:" + k + ' w:val="nil"/>')
        .join("") +
      '</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="28" w:type="dxa"/><w:right w:w="28" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>' +
      widths.map((v) => '<w:gridCol w:w="' + v + '"/>').join("") +
      "</w:tblGrid>" +
      rows
        .map(
          ({ cells, h, rule, head, split, photo }) =>
            "<w:tr><w:trPr>" +
            (split ? "" : "<w:cantSplit/>") +
            (h ? '<w:trHeight w:val="' + h + '" w:hRule="atLeast"/>' : "") +
            (head ? "<w:tblHeader/>" : "") +
            "</w:trPr>" +
            cells
              .map(
                (c, i) =>
                  '<w:tc><w:tcPr><w:tcW w:w="' +
                  widths[i] +
                  '" w:type="dxa"/>' +
                  (photo && i === 2
                    ? "<w:tcBorders>" +
                      ["top", "bottom", "left", "right"]
                        .map(
                          (e) =>
                            "<w:" +
                            e +
                            ' w:val="single" w:sz="4" w:color="AAAAAA"/>',
                        )
                        .join("") +
                      "</w:tcBorders>"
                    : "") +
                  (rule
                    ? "<w:tcBorders>" +
                      border("top") +
                      border("bottom") +
                      "</w:tcBorders>"
                    : "") +
                  "</w:tcPr>" +
                  (c || p("", { line: 100, after: 0, size: 4 })) +
                  "</w:tc>",
              )
              .join("") +
            "</w:tr>",
        )
        .join("") +
      "</w:tbl>"
    );
  }
  const para = (text, o = {}) => p(text, { align: "both", indent: 560, ...o });
  const center = (text, o = {}) =>
    p(text, { align: "center", bold: true, keep: true, after: 40, ...o });
  const cell = (text, o = {}) =>
    p(text, { line: en ? 385 : 394, after: 12, ...o });
  const small = (text, o = {}) => cell(text, { size: en ? 24 : 29, ...o });
  const section = (text) =>
    center(text, { size: en ? 28 : 33, before: 140, after: 95 });
  const list = (items) =>
    items
      .map((text, i) =>
        table(
          [7, 93],
          [
            row(
              [
                cell(i + 1 + ".", { line: special ? 523 : 420 }),
                para(text, {
                  indent: 0,
                  after: special ? 132 : 90,
                  line: special ? 523 : 420,
                }),
              ],
              { split: text.length > 700 },
            ),
          ],
        ),
      )
      .join("");
  return { size, p, para, cell, center, small, table, row, section, list };
}
