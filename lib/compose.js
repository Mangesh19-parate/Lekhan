import { readWitnesses } from "./witness.js";
import { companyText } from "./company.js";
import { word } from "./word.js";
import { intro } from "./intro.js";
import { mapped, keyOf } from "./forms.js";
const amount = (x) =>
  Number(x).toLocaleString("en-IN", { maximumFractionDigits: 2 });
const date = (x) => (x ? x.split("-").reverse().join("/") : "—");
const lines = (s) =>
  String(s || "")
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean);
const join = (a, sep = ", ") => a.filter(Boolean).join(sep);
export function compose(t, v, width) {
  const en = t.lang === "en",
    mr = t.lang === "mr",
    idx = en ? 0 : mr ? 1 : 2,
    L = (...x) => x[idx],
    f = t.family;
  const { size, p, para, cell, center, small, table, row, section, list } =
    word(en, width, t.family);
  const company = t.profile ? companyText(v) : null;
  const data = mapped(t, v);
  const poa = f.endsWith("_poa"),
    plot = t.id === "agreement_to_sell_plot_mr",
    release = f === "release_deed",
    gpa = t.id === "general_poa_en",
    free =
      t.profile === "release" ||
      v.financial__is_without_consideration === "Yes";
  const out = {
    heading: "",
    parties: "",
    recitals: "",
    money: "",
    land: "",
    terms: "",
    execution: "",
  };
  const roles = t.fields
    .filter((x) => x.type === "party")
    .map((x, i) => {
      let label = x.label.replace(/\s*\(.+\)$/, "").split(" / ")[0];
      if (plot) label = ["लिहून घेणार", "लिहून देणार", "कबुली जबाब देणार"][i];
      if (release)
        label = mr
          ? ["लिहून घेणार", "लिहून देणार"][i]
          : ["हक प्राप्तकर्ता", "हक त्यागकर्ता"][i];
      if (poa)
        label = L(
          ["EXECUTANT", "DULY CONSTITUTED ATTORNEY"][i],
          ["मुखत्यार देणार", "मुखत्यार घेणार"][i],
          ["मुख्तारनामा देने वाले", "नियुक्त मुख्तार"][i],
        );
      if (!en && !mr && !poa && !release)
        label = ["विक्रेता", "क्रेता"][i] || "सहमति देने वाले";
      return { label, people: v[keyOf(x.key)] || [], key: x.key };
    })
    .filter((x) => x.people.length);
  if (release)
    for (const r of roles)
      r.label = r.key.startsWith("releasors")
        ? L("Releasor", "लिहून देणार", "हक त्यागकर्ता")
        : L("Releasee", "लिहून घेणार", "हक प्राप्तकर्ता");
  const loc = v.office__place.trim(),
    d = date(v.execution_date),
    office = L(
      "IN THE OFFICE OF THE SUB REGISTRAR, " + loc.toUpperCase(),
      "मा. दुय्यम निबंधक नोंदणी कार्यालय, " + loc,
      "कार्यालय उप पंजीयक, " + loc,
    );
  const title =
    release && free
      ? L(t.title, "बिना मोबदला हक्क सोडण्याचा लेख", "बिना प्रतिफल हक त्याग विलेख")
      : t.title;
  const total = v.total_consideration,
    advance = v.earnest_advance || (company ? total : ""),
    due = v.office_due;
  const prop = (k) => v["property__" + k] || v["property_" + k] || "";
  const propLabels = {
    mouza: L("Mouza", "मौजा", "मौजा"),
    plot_no: L("Plot No.", "प्लॉट नं.", "प्लॉट क्र."),
    khasra_no: L("Khasra No.", "खसरा नं.", "खसरा क्र."),
    sheet_no: L("Sheet No.", "शिट नं.", "शीट क्र."),
    city_survey: L("City Survey No.", "सिटी सर्व्हे नं.", "सिटी सर्वे क्र."),
    flat_no: L("Flat No.", "सदनिका क्र.", "फ्लैट क्र."),
    shop_no: L("Shop No.", "दुकान क्र.", "दुकान क्र."),
    area_sqm: L("Area (sq m)", "क्षेत्रफळ चौ. मी.", "क्षेत्रफल वर्ग मी."),
    area_sqft: L("Area (sq ft)", "क्षेत्रफळ चौ. फूट", "क्षेत्रफल वर्ग फुट"),
    floor_no: L("Floor", "मजला", "मंजिल"),
    building_name: L("Building", "इमारत", "भवन"),
    complex_name: L("Complex", "संकुल", "परिसर"),
    carpet_area_sqm: L(
      "Carpet area (sq m)",
      "चटई क्षेत्र चौ.मी.",
      "कारपेट क्षेत्र वर्ग मी.",
    ),
    builtup_area_sqm: L(
      "Built-up area (sq m)",
      "बांधकाम क्षेत्र चौ.मी.",
      "निर्मित क्षेत्र वर्ग मी.",
    ),
    gat_khasra_no: L("Survey number", "गट क्र.", "खसरा क्र."),
    relinquished_share: L("Share", "हिस्सा", "अंश"),
  };
  const short = join(
    (plot
      ? ["mouza", "plot_no", "sheet_no", "city_survey"]
      : [
          "mouza",
          "plot_no",
          "flat_no",
          "shop_no",
          "khasra_no",
          "sheet_no",
          "city_survey",
          "gat_khasra_no",
        ]
    ).map((k) => prop(k) && propLabels[k] + " " + prop(k)),
  );
  if (company && !plot && !release) {
    roles.sort(
      (a, b) =>
        Number(b.key.includes("purchasers")) -
        Number(a.key.includes("purchasers")),
    );
    for (const role of roles)
      role.label = role.key.includes("purchasers") ? "लिहून घेणार" : "लिहून देणार";
  }
  const headingStyle = {
    font: "Times New Roman",
    size: en ? 29 : 34,
    line: 420,
  };
  out.heading =
    center(office, headingStyle) +
    center(title, {
      ...headingStyle,
      size: en ? 30 : 37,
      underline: release,
      after: en ? 150 : 65,
    });
  if (prop("market_value"))
    out.heading += center(
      L("Market value Rs. ", "बाजार मूल्य रुपये ", "बाजार मूल्य रुपये ") +
        amount(prop("market_value")) +
        " /–",
      { size, line: 398 },
    );
  if (total)
    out.heading +=
      center(
        L(
          "Consideration Rs. ",
          f.startsWith("agreement")
            ? "विक्री करार किंमत रुपये "
            : "विक्री किंमत रुपये ",
          "विक्रय मूल्य रुपये ",
        ) +
          amount(total) +
          " /–",
        { size, line: 400 },
      ) +
      center(
        L("(In words: ", "(अक्षरी रुपये ", "(अक्षरी रुपये ") +
          v.total_consideration_words +
          ")",
        { size, line: 386 },
      );
  out.heading += p(
    join(
      [
        company ? company.cover : en && poa ? "" : short,
        company ? v.division : v.valuation_note,
      ],
      "\n",
    ),
    {
      align: "center",
      size,
      line: 390,
      rule: true,
      keep: true,
      after: 230,
    },
  );
  const ids = (r) =>
    join(
      [
        r.mobile && L("Mobile ", "मो. ", "मो. ") + r.mobile,
        r.PAN && L("PAN No. ", "पॅन नं. ", "पैन नं. ") + r.PAN,
        r.aadhaar && L("Aadhaar No. ", "आधार नं. ", "आधार क्र. ") + r.aadhaar,
      ],
      "    ",
    );
  const detail = (r) =>
    L(
      "Age " + r.age + " years, Occupation: " + r.occupation,
      "वय : " + r.age + " वर्षे, धंदा : " + r.occupation,
      "आयु : " + r.age + " वर्ष, व्यवसाय : " + r.occupation,
    );
  const address = (r) => L("R/o ", "रा. ", "निवासी ") + r.address;
  const person = (r) => join([r.name, detail(r), address(r), ids(r)]);
  const englishPOA = en && poa;
  if (englishPOA) {
    const a = roles[0].people,
      b = roles[1].people,
      me = a.length === 1 ? "I" : "We",
      my = a.length === 1 ? "my" : "our";
    out.parties =
      para(
        [
          "TO ALL WHOM THESE PRESENTS SHALL COME, " + me + ", ",
          { bold: true, text: a.map(person).join(" and ") },
          ", hereinafter referred to as the " +
            (a.length === 1 ? "“Executant”" : "“Executants”") +
            ".",
        ],
        { indent: 0 },
      ) +
      para(
        "WHEREAS " +
          me +
          " " +
          "have" +
          " decided to execute this " +
          (gpa
            ? "General"
            : f.startsWith("special")
              ? "Special"
              : "Irrevocable") +
          " Power of Attorney in favour of " +
          b.map(person).join(" and ") +
          ", to act on " +
          my +
          " behalf in the matters set out below.",
        { indent: 0 },
      );
  } else {
    const rows = [];
    for (const { label, people } of roles)
      people.forEach((r, i) => {
        const gap = release ? 451 : plot ? 457 : 390;
        const details =
          cell(r.name, { bold: true, size, line: gap }) +
          cell(detail(r), { line: gap }) +
          cell(address(r), { line: gap }) +
          ["mobile", "PAN", "aadhaar"]
            .filter((key) => r[key])
            .map((key) =>
              cell(ids({ [key]: r[key] }), { bold: true, line: gap }),
            )
            .join("");
        rows.push(
          row(
            [
              cell(i === 0 ? label : "", { bold: true }),
              cell(i === 0 ? ":–" : ""),
              cell(people.length > 1 ? i + 1 + ")" : "", { bold: true }),
              details +
                p("", {
                  size: 3,
                  line: release ? 212 : plot ? 294 : 165,
                  after: 0,
                }),
            ],
            { split: person(r).length > 780 },
          ),
        );
      });
    out.parties = table([23, 5, 6, 66], rows);
  }
  function paragraphs(s) {
    return lines(s)
      .map((x) => para(x))
      .join("");
  }
  function notes(keys) {
    return keys
      .split(" ")
      .map((k) => {
        used.add(k);
        return paragraphs(v["office__" + k]);
      })
      .join("");
  }
  const used = new Set(["place", "powers"]);
  let opening = poa
    ? L(
        "",
        "या मुखत्यारपत्राने खाली नमूद केलेल्या कामांसाठी मुखत्याराची नेमणूक करीत आहोत.",
        "इस मुख्तारनामे के माध्यम से नीचे उल्लिखित कार्यों के लिए मुख्तार नियुक्त करते हैं।",
      )
    : intro[f][idx];
  if (plot)
    opening =
      "ईसवी सन " +
      v.execution_date.slice(0, 4) +
      " साल कारणे आम्ही हा विक्रीचा करारनामा लिहून देतो की, आमच्या मालकी कब्जातील स्थावर मालमत्ता खुला प्लॉट खालील वर्णनाची तुम्हांस नेहमीचे मालकी हक्काने वंशपरंपरे करिता रुपये " +
      amount(total) +
      " /– (अक्षरी रुपये " +
      v.total_consideration_words +
      ") मध्ये विकण्याचा करार केलेला असून विक्री कराराची रक्कम येणेप्रमाणे प्राप्त झाली.";
  if (release)
    opening =
      L(
        "",
        "ईसवी सन " +
          v.execution_date.slice(0, 4) +
          " साल कारणे हा " +
          title +
          " लिहून देण्यात येतो की, ",
        "सन् " +
          v.execution_date.slice(0, 4) +
          " में यह " +
          title +
          " लिखा जाता है। ",
      ) + opening;
  if (company) opening = company.opening;
  out.recitals =
    (opening
      ? para(opening, {
          page:
            (company && !release && v.format !== "rl") ||
            (plot && roles.reduce((n, r) => n + r.people.length, 0) >= 4),
          before: 100,
        })
      : "") +
    paragraphs(v.execution_note) +
    notes("capacity vendor_capacity buyer_capacity prior title family");
  if (total && (!company || v.payment_rows)) {
    const entries = v.payment_rows || [];
    if (entries.length) {
      const rows = [
        row(
          [
            L("Sr.", "अ. क्र.", "क्र."),
            L("Amount (Rs.)", "रुपये", "राशि"),
            L("Date", "दिनांक", "दिनांक"),
            L("Mode and reference", "विवरण (चेक / इतर)", "भुगतान का विवरण"),
          ].map((x, i) =>
            small(x, {
              bold: true,
              align: i === 1 ? "right" : i === 3 ? "left" : "center",
              keep: true,
            }),
          ),
          { head: true },
        ),
      ];
      for (const [i, x] of entries.entries())
        rows.push(
          row(
            [
              i + 1 + ".",
              amount(x.amount) + " /–",
              date(x.date),
              join([x.mode, x.ref], "  "),
            ].map((a, j) =>
              small(a, {
                align: j === 1 ? "right" : j === 3 ? "left" : "center",
                line: plot ? 389 : 355,
                size,
                keep: i === entries.length - 1,
              }),
            ),
          ),
        );
      out.money += table([8, 22, 23, 47], rows);
    }
    out.money += p(
      L("Total paid: Rs. ", "ए. रू. ", "कुल प्राप्त रु. ") +
        amount(advance) +
        " /–" +
        (company && !plot
          ? " (अक्षरी रुपये " + v.total_consideration_words + ")"
          : v.advance_words
            ? "  (" + v.advance_words + ")"
            : ""),
      { rule: "both", bold: true, line: 380, before: 115, after: 165 },
    );
    if (+due > 0)
      out.money += para(
        L(
          "The balance payable is Rs. ",
          "उर्वरित रक्कम रुपये ",
          "शेष देय राशि रुपये ",
        ) +
          amount(due) +
          " /–" +
          (v.balance_words ? " (" + v.balance_words + ")" : "") +
          L(".", " आहे.", " है।"),
      );
    if (v.terms__months_to_complete)
      out.money += para(
        L(
          "Period for execution of the sale deed: ",
          "विक्रीपत्र नोंदणीची मुदत ",
          "विक्रय विलेख के पंजीयन की अवधि ",
        ) +
          v.terms__months_to_complete +
          L(" months.", " महिने.", " माह।"),
      );
    out.money +=
      paragraphs(v.payment_details_clause) + paragraphs(v.office_payments);
    if (v.financial__has_bank_loan)
      out.money += para(
        L("Bank loan: ", "बँक कर्ज : ", "बैंक ऋण : ") +
          data.financial__has_bank_loan +
          (+v.financial__bank_loan_amount
            ? " — " + amount(v.financial__bank_loan_amount)
            : ""),
      );
  }
  if (release && !free)
    out.money += para(
      L(
        "Consideration: Rs. ",
        "हक्क सोडण्याचा मोबदला रुपये ",
        "हक त्याग का प्रतिफल रुपये ",
      ) +
        amount(v.financial__consideration_amount) +
        " /–",
    );
  out.money += notes("price pay due advance_ref receipt valuation");
  if (company) out.money += paragraphs(company.receipt);
  const details = t.fields
    .filter(
      (x) =>
        x.group === "Property" &&
        !x.key.startsWith("boundar") &&
        !["property.market_value", "valuation_note"].includes(x.key),
    )
    .map((x) => {
      const k = x.key.replace(/^property[._]/, ""),
        value = v[keyOf(x.key)];
      if (!value) return "";
      if (["description", "survey_entries_block"].includes(k)) return value;
      return (propLabels[k] || x.label) + " " + value;
    });
  const land = company ? company.description : join(details);
  if (land) {
    const label = L(
      "DESCRIPTION OF THE PROPERTY",
      release
        ? "।। हक्क सोडलेल्या स्थावर मालमत्तेचे वर्णन ।।"
        : "।। स्थावर मालमत्तेचे वर्णन ।।",
      "।। अचल संपत्ति का विवरण ।।",
    );
    out.land =
      (englishPOA
        ? ""
        : (release && signersCount() >= 7) || t.profile === "rl"
          ? center(label, { size: 33, after: 150, page: true })
          : company
            ? center(label, {
                size: 38,
                underline: !plot,
                before: 135,
                after: 95,
              })
            : section(label)) +
      para(land + (/[.।]$/.test(land) ? "" : L(".", ".", "।")));
  }
  if (t.profile === "farm")
    out.land +=
      table(
        [25, 25, 25, 25],
        [
          row(
            ["खसरा / गट सर्व्हे नं.", "आराजी हे.आर", "जमा रुपये", "हक्क भोग वर्ग"].map(
              (x) => cell(x, { bold: true, align: "center" }),
            ),
          ),
          row(
            [v.khasra, v.hectare, v.revenue, v.class].map((x) =>
              cell(x, { align: "center" }),
            ),
          ),
        ],
      ) + paragraphs(v.share);
  out.land += notes(
    "local extent land unit farm map plan land_edges share rooms common parking",
  );
  const dirs = ["east", "west", "north", "south"]
    .map((key, i) => {
      const val = company
        ? v[key]
        : v["boundaries__" + key] || v["boundary_" + key];
      return val
        ? row([
            cell(
              L(
                "East West North South",
                "पूर्वेस पश्चिमेस उत्तरेस दक्षिणेस",
                "पूर्व पश्चिम उत्तर दक्षिण",
              ).split(" ")[i],
              { left: 420 },
            ),
            cell(":–"),
            cell(val),
          ])
        : null;
    })
    .filter(Boolean);
  if (dirs.length)
    out.land +=
      p(
        company
          ? company.edge
          : L(
              "Boundaries of the property :–",
              "याची चतुःसीमा येणेप्रमाणे :–",
              "इसकी चतुर्सीमा निम्नानुसार है :–",
            ),
        { bold: true, keep: true, after: 55 },
      ) + table([26, 7, 67], dirs);
  out.land += notes("edges");
  if (company) {
    out.land += para(company.tail[0], {
      whole: true,
      rule: !!v.payment_rows && !plot,
    });
    out.terms = company.tail
      .slice(1)
      .map((x, i) =>
        i === 0 &&
        !v.officeTail?.trim() &&
        ["kharsoli", "surgaon", "society", "farm"].includes(t.profile)
          ? para(x, { page: true })
          : paragraphs(x),
      )
      .join("");
  }
  if (poa) {
    const powers = lines(v.office__powers).map((x) =>
      x.replace(/^\d+[.)]\s*/, ""),
    );
    out.terms +=
      para(
        L(
          "The authority granted is limited to the following acts, deeds and matters:",
          "या लेखानुसार मुखत्यारास पुढील कामे करण्याचे अधिकार दिले आहेत :–",
          "इस लेख के अनुसार मुख्तार को निम्नलिखित कार्यों के अधिकार दिए गए हैं :–",
        ),
        { keep: true },
      ) + list(powers);
    const choices = t.fields.filter((x) => x.key.startsWith("powers."));
    if (choices.length) {
      const names = L(
        ["sale", "mortgage", "court representation", "portal signing"],
        ["विक्री", "गहाण", "न्यायालयीन प्रतिनिधित्व", "पोर्टलवर स्वाक्षरी"],
        ["विक्रय", "बंधक", "न्यायालयीन प्रतिनिधित्व", "पोर्टल पर हस्ताक्षर"],
      );
      const title = L(
        "Scope of authority: ",
        "अधिकारांची व्याप्ती : ",
        "अधिकारों की सीमा : ",
      );
      out.terms += para(
        title +
          choices
            .map(
              (x) =>
                names[
                  [
                    "powers.can_sell",
                    "powers.can_mortgage",
                    "powers.can_appear_court",
                    "powers.can_sign_portal",
                  ].indexOf(x.key)
                ] +
                " — " +
                data[keyOf(x.key)],
            )
            .join(", ") +
          ".",
      );
    }
  }
  out.terms += t.fields
    .filter((x) => x.key.startsWith("office.") && !used.has(x.key.slice(7)))
    .map((x) => paragraphs(v[keyOf(x.key)]))
    .join("");
  const closing = company
    ? company.closing
    : v.final_text
      ? v.final_text.replaceAll("[DATE]", d).replaceAll("[PLACE]", loc)
      : L(
          "IN WITNESS WHEREOF, this instrument has been read and understood and is signed at " +
            loc +
            " on " +
            d +
            " in the presence of the witnesses named below.",
          "करिता आज दिनांक " +
            d +
            " रोजी " +
            loc +
            " येथे हा दस्त आम्ही आमच्या राजीखुशीने संपूर्ण वाचून व समजावून घेऊन खालील साक्षीदारांसमक्ष स्वाक्षरी करून लिहून दिला आहे.",
          "आज दिनांक " +
            d +
            " को " +
            loc +
            " में इस दस्तावेज को पूर्ण रूप से पढ़कर और समझकर हमने अपनी स्वेच्छा से निम्नलिखित गवाहों के समक्ष हस्ताक्षर किए।",
        );
  function signersCount() {
    return roles.reduce((n, r) => n + r.people.length, 0);
  }
  const witness = readWitnesses(v);
  const signers = (
    plot || (company && !release)
      ? [...roles].sort(
          (a, b) =>
            Number(a.key.includes("purchasers")) -
            Number(b.key.includes("purchasers")),
        )
      : roles
  ).flatMap((r) =>
    r.people.map((x, i) => ({
      label: r.label,
      name: (r.people.length > 1 ? i + 1 + ")  " : "") + x.name,
    })),
  );
  out.execution =
    para(closing, {
      whole: true,
      keep: true,
      before: 160,
      page:
        (plot && signersCount() >= 4 && v.payment_rows?.length >= 10) ||
        (release && signersCount() >= 7),
    }) +
    (v.drafted_by ? small("Drafted by " + v.drafted_by, { keep: true }) : "");
  const tight =
    (release && signersCount() >= 7) || t.id === "sale_deed_plot_mr";
  const sig = [];
  for (let i = 0; i < Math.max(witness.length, signers.length); i++) {
    const s = signers[i];
    const group = s && s.label !== signers[i - 1]?.label;
    sig.push(
      row(
        [
          i < witness.length
            ? small(i === 0 ? L("WITNESSES", "साक्षीदार :", "गवाह :") : "", {
                bold: true,
              }) +
              cell(i + 1 + ".  " + witness[i][0], {
                before:
                  t.profile === "release" && i === 5
                    ? 2250
                    : englishPOA
                      ? 1580
                      : tight
                        ? 700
                        : 1120,
                bold: true,
                after: witness[i][1] ? 0 : tight ? 100 : 200,
                keep: !!witness[i][1],
              }) +
              (witness[i][1]
                ? cell(witness[i][1], { left: 270, after: tight ? 100 : 200 })
                : "")
            : "",
          s && englishPOA
            ? small(s.name, { align: "center", before: 1850, bold: true }) +
              small(s.label, { align: "center", bold: true, after: 240 })
            : s
              ? cell(group ? s.label : "", { bold: true, align: "center" }) +
                small(s.name, {
                  align: "center",
                  before:
                    t.profile === "release"
                      ? 1230
                      : t.id === "sale_deed_plot_mr"
                        ? 600
                        : tight
                          ? 845
                          : 1160,
                  after: tight ? 100 : 180,
                  bold: true,
                })
              : "",
          s ? p("", { line: tight ? 1230 : 1550, after: 0 }) : "",
        ],
        {
          h: t.id === "sale_deed_plot_mr" ? 1510 : tight ? 1770 : 1930,
          photo: !!s,
        },
      ),
    );
  }
  out.execution += table([41, 40, 19], sig);
  return out;
}
