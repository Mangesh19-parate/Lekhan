import { keyOf } from "./forms.js";
// Test-only transcription of the 27 numbered items in the supplied GPA.
// No power is automatically selected or inserted for an office user.
const gpa = `To sell, purchase, convey, lease, let, mortgage the property in parts, or entirely/partly on my behalf.
To enter into any agreement for sale/purchase, let, to any purchaser/seller, or tenant at such price which my said attorney may think proper.
To receive from the intending purchaser any earnest money and/or advance money and also the balance of the purchase price and to pass valid receipt and discharge for the same on my behalf.
To give any earnest money and/or advance money and also the balance of consideration money and to get valid receipt and charge for the same.
To take or deliver actual physical possession of the property to the purchaser or from the seller on my behalf.
To apply to the Town Planning Department or other concerned authority for obtaining a no objection certificate for sale and for registration of the sale deed.
To execute and register sale deed(s) of the property in favour of me or the intending purchaser(s) and to present any such conveyance(s) for registration, to admit execution and receipt of consideration before the Sub Registrar and to do all such other acts, deeds, matters and things as may be necessary for fully and effectually conveying the property to the intending purchasers as fully and effectually in all respects as I could do the same myself if personally present.
To execute and register gift deeds, partition deeds, release deeds and correction deeds in respect of the said property and present them for registration.
To make applications and take steps for mutation or transfer of the property in the name of the purchaser and to give no objection for the same.
To execute a sale deed in my name and take peaceful possession on my behalf.
To let out or give on lease my properties to persons he thinks proper and recover rent. To institute a suit or other legal proceedings for recovery of rent, to compromise the suit and to do all things connected with it.
To pay stamp duty and registration charges in respect of the sale deed.
To execute other documents incidental to the sale deed if required and advised by the advocate.
The conduct of the attorney shall be binding on me and shall be deemed to have been done by me.
To sign necessary documents for transferring the properties to my name and dealing with the records of the Municipal Corporation, City Survey and the Revenue Department.
To sell, lease or dispose of houses and buildings belonging to me in the circumstances described in this instrument.
To do all other acts required to complete the purchase, transfer and execution of the sale deed as I would if personally present.
To obtain possession of property and the records relating to it.
To file a case or legal proceedings before a court or other legal forum on my behalf concerning the property.
To defend an action, suit or petition against me regarding the property in any court of law and to sign applications and take necessary steps in the matter.
To appoint an advocate and sign a Vakalatnama, verify applications, statements, pleadings and affidavits for me on my behalf.
To compromise or withdraw matters and receive amounts awarded to me and issue receipts for the same.
To apply for a refund of money deposited in any court, department or office and pass valid receipts and discharge for the same.
To apply and appear before the Sub-Registrar Office, Town Planning, Collector Office, Courts, Income Tax Authorities or any other authority, department or office, and to do all acts, deeds, matters and things whatsoever in this regard. To obtain permission, no objection certificates, sanctions of new, revised or building plans, measurements, regularisation of property, transfer of the property in the name of the purchaser, apply for water and electricity meters, resolve billing objections, make statements, affidavits, applications, undertakings and acknowledgments and present replies and statements in respect of the property.
To transfer or delegate the aforesaid powers to another person for the purpose of executing documents required on my behalf.
To mortgage, hypothecate or create a charge on the property for obtaining loans on my behalf from any financial institution and sign the documents required for that purpose.
That the said attorney is also able to maintain my bank account, make payments on my behalf and do all other acts in respect of this power of attorney. The same shall be binding on me and be of full force and effect as if the same were done or executed by me personally.`;
export function sample(t, i) {
  const j = ["en", "mr", "hi"].indexOf(t.lang),
    L = (...a) => a[j],
    en = j === 0,
    f = t.family,
    plot = t.id === "agreement_to_sell_plot_mr",
    rel = f === "release_deed",
    g = t.id === "general_poa_en";
  const place = L("Nagpur", "नागपूर", "नागपुर"),
    values = {};
  const names = L(
    [
      "Aarav Example",
      "Meera Example",
      "Rohan Example",
      "Neha Example",
      "Kiran Example",
      "Shreya Example",
      "Vinay Example",
    ],
    [
      "सुमित नमुना",
      "आशा नमुना",
      "दीपक नमुना",
      "किरण नमुना",
      "सीमा नमुना",
      "अनिल नमुना",
      "माधुरी नमुना",
    ],
    [
      "सुमित उदाहरण",
      "आशा उदाहरण",
      "दीपक उदाहरण",
      "किरण उदाहरण",
      "सीमा उदाहरण",
      "अनिल उदाहरण",
      "माधुरी उदाहरण",
    ],
  );
  function person(n) {
    return {
      name: names[n],
      age: String(32 + n * 3),
      occupation: L("Service", "खाजगी नोकरी", "निजी सेवा"),
      address: L(
        "Plot No. " + (30 + n) + ", Model Lane, Example Nagar, Nagpur",
        "प्लॉट नं. " + (30 + n) + ", आदर्श मार्ग, नमुना नगर, नागपूर",
        "प्लॉट नं. " + (30 + n) + ", आदर्श मार्ग, उदाहरण नगर, नागपुर",
      ),
      PAN: rel ? "" : "DEMO–" + (100 + n),
      mobile: plot && n === 0 ? "XXXXX 00000" : "",
      aadhaar:
        rel || n === 0 || g
          ? "XXXX XXXX 00" + String(n + 1).padStart(2, "0")
          : "",
    };
  }
  const witness1 = L(
      "Ravi Example, Model Lane, Nagpur",
      "रवि नमुना, आदर्श मार्ग, नागपूर",
      "रवि उदाहरण, आदर्श मार्ग, नागपुर",
    ),
    witness2 = L(
      "Anita Example, Example Nagar, Nagpur",
      "अनिता नमुना, नमुना नगर, नागपूर",
      "अनिता उदाहरण, उदाहरण नगर, नागपुर",
    );
  const property = {
    mouza: plot
      ? "नारा"
      : rel
        ? L("", "भांडेवाडी", "भांडेवाड़ी")
        : L("Example Nagar", "नमुना नगर", "उदाहरण नगर"),
    plot_no: plot ? "55" : rel ? "133" : String(80 + i),
    khasra_no: plot ? "83/2, 114/11" : rel ? "55/1" : "42/3",
    sheet_no: rel ? "539/18" : "(641)/82, 649/70",
    city_survey: rel ? "262" : "426, 144",
    market_value: "1230000",
    area_sqm: rel ? "74.55" : plot ? "118.91" : "120",
    area_sqft: rel ? "802.50" : "1280",
    flat_no: "B-204",
    building_name: L("Model Heights", "आदर्श अपार्टमेंट", "आदर्श अपार्टमेंट"),
    floor_no: "2",
    complex_name: L("Model Centre", "आदर्श संकुल", "आदर्श संकुल"),
    shop_no: "14",
    frontage_ft: "16",
    builtup_area_sqm: "65",
    parking_no: "P-12",
    carpet_area_sqm: "72",
    gat_khasra_no: "54/2",
    area_hectare_r: "1.20",
    assessment_tax: "1200",
    potkharab_area: "0.03",
    irrigation_type: L("Well", "विहीर", "कुआँ"),
    city: place,
    locality: L("Model Road", "आदर्श मार्ग", "आदर्श मार्ग"),
    layout_name: L("Model Layout", "आदर्श लेआऊट", "आदर्श लेआउट"),
    survey_no: "82",
    relinquished_share: "1/5",
    description: L(
      "The residential plot measuring 120 square metres within the municipal limits of Nagpur",
      "नागपूर महानगरपालिका हद्दीतील निवासी भूखंड, क्षेत्रफळ १२० चौ. मी.",
      "नागपुर नगर निगम सीमा के अंतर्गत १२० वर्ग मीटर का आवासीय भूखंड",
    ),
  };
  const edges = {
    east: L(
      "Road, 25 feet wide",
      rel ? "18 फूट रुंदीचा रोड" : "25 फूट रुंदीचा रोड",
      "25 फुट चौड़ी सड़क",
    ),
    west: L("Plot No. 51", rel ? "प्लॉट नं. 98" : "प्लॉट नं. 51", "प्लॉट क्र. 51"),
    north: L("Plot No. 54", rel ? "प्लॉट नं. 132" : "प्लॉट नं. 54", "प्लॉट क्र. 54"),
    south: L("Plot No. 56", rel ? "सरकारी पांधण" : "प्लॉट नं. 56", "प्लॉट क्र. 56"),
  };
  const paid = [
    200000, 25163, 15163, 25000, 30000, 30000, 51000, 70000, 50000, 85000,
    30600, 200000, 388074,
  ].map((amount, n) => ({
    amount: String(amount),
    date: [
      "2023-10-05",
      "2024-02-11",
      "2024-04-30",
      "2024-10-29",
      "2024-12-29",
      "2025-01-31",
      "2025-04-05",
      "2025-05-29",
      "2025-11-01",
      "2026-01-29",
      "2026-06-20",
      "2026-06-21",
      "",
    ][n],
    mode:
      n === 0
        ? "Bank Cheque"
        : n < 11
          ? "Bank Deposit (UPI)"
          : "Bank Deposit (NEFT)",
    ref: n === 0 ? "DEMO–001" : "",
  }));
  const details = {
    office__place: place,
    execution_date: plot
      ? "2026-08-08"
      : rel
        ? "2025-07-23"
        : g
          ? "2026-12-07"
          : "2026-12-26",
    total_consideration: "1210000",
    total_consideration_words: L(
      "Twelve lakh ten thousand only",
      "बारा लाख दहा हजार फक्त",
      "बारह लाख दस हजार मात्र",
    ),
    advance_words: L("Twelve lakh only", "बारा लाख फक्त", "बारह लाख मात्र"),
    balance_words: L("Ten thousand only", "दहा हजार फक्त", "दस हजार मात्र"),
    earnest_advance: "1200000",
    office_due: "10000",
    terms__months_to_complete: "6",
    financial__has_bank_loan: "No",
    financial__is_without_consideration: "Yes",
    financial__consideration_amount: "0",
    financial__bank_loan_amount: "0",
    valuation_note: plot
      ? "विभाग क्र. 43.527 / 641 / 82, दर रुपये 10,310 /– प्रति चौ.मी. प्रमाणे"
      : "",
    witnesses: witness1 + "\n" + witness2,
    witness_1: witness1,
    witness_2: witness2,
    payment_rows: plot
      ? paid
      : [
          {
            amount: "1200000",
            mode: "NEFT",
            date: "2026-12-20",
            ref: "DEMO–" + (1000 + i),
          },
        ],
    drafted_by: L(
      "Demonstration Office, Nagpur",
      "नमुना कार्यालय, नागपूर",
      "उदाहरण कार्यालय, नागपुर",
    ),
    office__powers: g
      ? gpa
      : L(
          "To present the specified records before the municipal office and obtain a dated acknowledgment.\nTo collect certified copies of the records relating to this property.\nTo report the outcome and deliver the original receipts to the executant.",
          "संबंधित कार्यालयात मिळकतीची कागदपत्रे दाखल करून त्याची पोच घेणे.\nसदर मिळकतीच्या नोंदींच्या प्रमाणित प्रती प्राप्त करणे.\nकार्यालयातून मिळालेल्या मूळ पावत्या व कागदपत्रे मुखत्यार देणाऱ्याला परत देणे.",
          "संबंधित कार्यालय में संपत्ति के अभिलेख प्रस्तुत कर पावती प्राप्त करना।\nसंपत्ति के अभिलेखों की प्रमाणित प्रतियाँ प्राप्त करना।\nप्राप्त मूल रसीदें एवं प्रतियाँ मुख्तारनामा देने वाले को सौंपना।",
        ),
    office__prior: g
      ? ""
      : L(
          "The parties have identified the earlier instrument by its entry in Book I, reference DEMO-" +
            (100 + i) +
            ", dated 18 March 2018, at the registration office at Nagpur.",
          "पूर्वीचा नोंदणीकृत दस्त दिनांक 18/03/2018 रोजी नागपूर येथील दुय्यम निबंधक कार्यालयात पुस्तक क्र. 1 मध्ये नोंदविला असून त्याचा नमुना संदर्भ क्र. " +
            (100 + i) +
            " आहे.",
          "पूर्व दस्तावेज दिनांक 18/03/2018 को नागपुर के उप पंजीयक कार्यालय की पुस्तक क्र. 1 में उदाहरण क्रमांक " +
            (100 + i) +
            " के अंतर्गत दर्ज किया गया था।",
        ),
    office__local: g
      ? ""
      : L(
          "The property falls within the municipal limits of Nagpur, Ward No. 21. The parties have identified the site by reference to the corresponding city survey record and layout plan.",
          "सदर मिळकत नागपूर सुधार प्रन्यास व नागपूर महानगरपालिका यांच्या हद्दीत येत असून वॉर्ड नं. 21, तहसील व जिल्हा नागपूर येथील नगर भूमापन नोंदी व मंजूर नकाशानुसार तिची ओळख करण्यात आली आहे.",
          "यह संपत्ति नागपुर नगर निगम की सीमा में वार्ड क्र. 21, तहसील एवं जिला नागपुर में स्थित है। इसकी पहचान नगर सर्वेक्षण अभिलेख एवं स्वीकृत नक्शे के अनुसार की गई है।",
        ),
    office__conditions: L(
      "The parties have read the description of the property and compared its particulars with the records produced before them. Any discrepancy is to be recorded separately and signed by those concerned.",
      "सदर मिळकतीचे वर्णन वाचून पक्षकारांनी त्याची पडताळणी उपलब्ध अभिलेखांशी केली आहे. नोंदींमध्ये काही तफावत आढळल्यास तिचा स्वतंत्र तपशील लिहून त्यावर संबंधित पक्षकारांच्या स्वाक्षऱ्या घेण्यात येतील.",
      "पक्षकारों ने संपत्ति का विवरण पढ़कर उपलब्ध अभिलेखों से उसका मिलान किया है। कोई अंतर पाए जाने पर उसका विवरण अलग से लिखकर संबंधित पक्षकारों के हस्ताक्षर लिए जाएंगे।",
    ),
    office__papers: L(
      "A copy of the location plan and the extract of the property register have been identified by the parties. The originals inspected at the meeting were returned to the persons producing them.",
      "पक्षकारांनी स्थळदर्शक नकाशाची प्रत व मिळकत पत्रिकेचा उतारा तपासला आहे. तपासणीसाठी आणलेली मूळ कागदपत्रे ज्यांनी सादर केली त्यांना परत देण्यात आली आहेत.",
      "पक्षकारों ने स्थल के नक्शे एवं संपत्ति पत्रक की प्रतियों की जाँच की। जाँच के लिए लाए गए मूल कागजात उन्हें प्रस्तुत करने वाले व्यक्तियों को लौटा दिए गए हैं।",
    ),
    office__tax: L(
      "The accounts for municipal tax, water charges and service charges are to be checked against the receipts held on the date possession changes hands.",
      "मिळकतीवरील महानगरपालिका कर, पाणीपट्टी व देखभाल खर्च यांचा हिशेब ताबा देण्याच्या दिवशी उपलब्ध पावत्यांप्रमाणे करण्यात येईल.",
      "नगर निगम कर, जल शुल्क तथा रखरखाव व्यय का हिसाब कब्जा सौंपने के दिन उपलब्ध रसीदों के अनुसार किया जाएगा।",
    ),
    office__possession: L(
      "At delivery the parties will inspect the premises together, note the meter reading and exchange a signed receipt for the keys and the papers delivered.",
      "प्रत्यक्ष ताबा देताना दोन्ही पक्ष मिळकतीची एकत्र पाहणी करतील. त्यावेळी मीटरवरील नोंद व सुपूर्द केलेल्या चाव्या आणि कागदपत्रे यांचा तपशील ताबा पावतीत नमूद करण्यात येईल.",
      "कब्जा सौंपते समय दोनों पक्ष संपत्ति का संयुक्त निरीक्षण करेंगे। मीटर की रीडिंग, चाबियाँ और सौंपे गए कागजात का विवरण पावती में लिखा जाएगा।",
    ),
    office__term: L(
      "The agreed period runs from 1 January 2027 to 30 November 2027. The parties will record any further period in writing.",
      "ठरलेली मुदत दिनांक 01/01/2027 पासून दिनांक 30/11/2027 पर्यंत आहे. पुढील मुदतीबाबत पक्षकार स्वतंत्र लेखी नोंद करतील.",
      "निर्धारित अवधि 01/01/2027 से 30/11/2027 तक रहेगी।",
    ),
    office__rent: L(
      "The monthly amount is Rs. 15,000, payable by bank transfer on or before the fifth day of each month. The transaction reference is to be entered on the receipt.",
      "दरमहा ठरलेली रक्कम रुपये 15,000 /– असून प्रत्येक महिन्याच्या पाच तारखेपर्यंत बँकेमार्फत ती देण्यात येईल. व्यवहाराचा संदर्भ क्रमांक पावतीवर नोंदविण्यात येईल.",
      "",
    ),
    office__deposit: L(
      "A deposit of Rs. 45,000 is recorded separately from the monthly payments. The closing statement will show the amount returned and the reasons for any agreed deductions.",
      "अनामत रक्कम रुपये 45,000 /– ही मासिक रकमेपासून स्वतंत्र नोंदविली आहे. अंतिम हिशेबात परत दिलेली रक्कम व मान्य कपातींचा तपशील नमूद केला जाईल.",
      "",
    ),
    office__debt: L(
      "The sum advanced is Rs. 5,00,000. The lender and borrower have compared the credit entry dated 18 December 2026 with the receipt for the advance.",
      "कर्जाची मूळ रक्कम रुपये 5,00,000 /– आहे. कर्जदाता व कर्जदार यांनी दिनांक 18/12/2026 रोजीच्या बँक जमा नोंदीचा पावतीशी मेळ घातला आहे.",
      "",
    ),
    office__interest: L(
      "The illustrative rate is eight per cent per year on the unpaid principal. Payments of principal and interest will appear separately in the account.",
      "बाकी मुद्दलावर वार्षिक आठ टक्के या नमुना दराने व्याजाचा हिशेब करण्यात येईल. मुद्दल व व्याजाच्या रकमा खात्यात स्वतंत्रपणे नोंदविण्यात येतील.",
      "",
    ),
    office__allot: L(
      "The western portion marked A on the plan is allotted to the first named beneficiary and the eastern portion marked B to the second. The common approach is shown separately.",
      "नकाशात अ अक्षराने दर्शविलेला पश्चिमेकडील भाग प्रथम नमूद लाभार्थ्यास व ब अक्षराने दर्शविलेला पूर्वेकडील भाग दुसऱ्या लाभार्थ्यास देण्याचे ठरले आहे. सामाईक रस्ता नकाशात स्वतंत्र दर्शविला आहे.",
      "",
    ),
    office__other: L(
      "The second property is Plot No. 24, Model Layout, Nagpur, measuring 120 square metres and adjoining the public road on its eastern side.",
      "दुसरी मिळकत म्हणजे नागपूर येथील आदर्श लेआऊटमधील प्लॉट नं. 24 असून त्याचे क्षेत्रफळ 120 चौ. मी. आहे. मिळकतीच्या पूर्वेस सार्वजनिक रस्ता आहे.",
      "",
    ),
    office__transfer: L(
      "The parties have identified the extent of the interest transferred by reference to the plan. The records to be delivered with it are listed separately.",
      "हस्तांतरित होणाऱ्या हक्काची व्याप्ती पक्षकारांनी नकाशाप्रमाणे निश्चित केली असून त्यासोबत सुपूर्द होणाऱ्या कागदपत्रांची नोंद स्वतंत्र करण्यात आली आहे.",
      "हस्तांतरित अधिकार का विस्तार पक्षकारों ने नक्शे के अनुसार निश्चित किया है। उसके साथ दिए जाने वाले अभिलेखों की सूची अलग रखी गई है।",
    ),
  };
  if (plot)
    Object.assign(details, {
      office__prior: "",
      office__local:
        "नागपूर सुधार प्रन्यास व नागपूर महानगर पालिका हद्दीतील सिंग अंतर्गत येणारा मौजा नारा, प.ह.नं. 11, वॉर्ड नं. 57, तहसिल जिल्हा नागपूर येथील खसरा नं. 83/2 याची एकूण आराजी 0.94 हे. आर यापैकी लिहून देणार क्र. 1 यांच्या मालकीची 0.47 हे. आर व खसरा नं. 114/11 याची एकूण आराजी 0.40 हे. आर यामध्ये संयुक्तरीत्या पाडलेल्या लेआऊट मधील सदर भूखंड आहे.",
      office__possession:
        "या चतुःसीमेमधील प्लॉटचा ताबा विक्री नोंदणी प्रसंगी देण्याचे ठरले आहे. विक्रीपत्र नोंदणी करिता आवश्यक कागदपत्रांची पूर्तता झाल्यावर विक्रीपत्र नोंदणी करण्यात येईल.",
      office__charges:
        "संपूर्ण मालकी हक्काने तुम्हांस विकण्याचा करार केला असून ही मालमत्ता संस्थेने याअगोदर तुमचे व्यतिरिक्त दुसऱ्या कोणासही विकण्याचा करार केलेला नाही. सदर प्लॉटवर कोणत्याही सरकारी बँकेचे किंवा संस्थेचे कर्ज नाही.\nसदर स्थावर मिळकतीसंबंधी कुठल्याही न्यायालयात कुठलेही न्यायप्रकरण प्रविष्ट नाही किंवा कोणत्याही न्यायालयाचा ही मालमत्ता विकण्याबाबत स्थगनादेश नाही.",
      office__completion:
        "विक्रीपत्राकरिता ठरलेल्या दिवशी मूळ मालकी दस्त, फेरफार उतारा, कर भरल्याच्या पावत्या व उपलब्ध नकाशा पक्षकार तपासणीसाठी हजर करतील. क्षेत्रफळ, भूमापन क्रमांक व हद्दी यांची खात्री झाल्यानंतर उर्वरित रकमेच्या भरण्याची नोंद करण्यात येईल.",
      office__scope:
        "या चतुःसीमेमधील प्लॉट नं. 55 चा संपूर्ण भाग या कराराचा विषय आहे. प्लॉटची हद्द मूळ नकाशाप्रमाणे पक्षकारांनी प्रत्यक्ष जागेवर पाहून निश्चित केली आहे.",
      office__conditions:
        "वरील सर्व बाबतीत खात्री करून घेऊन खरेदीदाराने ही मिळकत विकत घेतली असून भविष्यात या संबंधी कुठलाही कायदेशीर प्रश्न निर्माण झाल्यास त्याची सर्वस्वी जबाबदारी खरेदीदाराची व विकणाऱ्याची राहील.",
      office__due:
        "सदर शिल्लक रक्कम विक्रीपत्र नोंदणी प्रसंगी देण्याचे ठरले आहे. या रुपयांचे मोबदल्यात तुम्हास विकलेल्या मालमत्तेचे वर्णन खालीलप्रमाणे आहे.",
    });
  if (rel)
    Object.assign(details, {
      office__family: L(
        "",
        "लिहून देणार व लिहून घेणार एकत्र कुटुंबातील घटक असून सदर मिळकत आमच्या कुटुंबास वारसा हक्काने प्राप्त झाली आहे. पूर्वीच्या मालकाच्या मृत्यूनंतर पक्षकारांची नावे मिळकत पत्रिकेत वारस म्हणून नोंदविण्यात आली.\nसदर मिळकतीमध्ये लिहून देणार यांना आपला अविभक्त हिस्सा यापुढे नको असल्यामुळे कोणताही आर्थिक मोबदला न घेता आपापला हिस्सा लिहून घेणार यांच्या हक्कात सोडण्याचे ठरविले आहे.",
        "पक्षकार एक ही परिवार के सदस्य हैं। मूल स्वामी के निधन के पश्चात संपत्ति उत्तराधिकार से मिली है। त्यागकर्ता अपना हिस्सा बिना किसी प्रतिफल के छोड़ रहे हैं।",
      ),
      office__title: L(
        "",
        "आमच्या कुटुंबातील पूर्वजांच्या नावे सदर स्थावर मिळकतीची नोंद होती. त्यांचे निधन झाल्यानंतर वारसांच्या नावाने फेरफार करण्यात आला. सदर नोंद, मिळकत पत्रिका व पूर्वीच्या दस्ताची प्रत आम्ही पाहिली असून त्यातील वर्णनावरून मिळकतीची खात्री केली आहे.",
        "",
      ),
      office__extent: L(
        "",
        "सदर प्लॉटवर तळ मजल्यावर 39.01 चौरस मीटर जागेवर एक दुकान व दोन खोल्या आहेत. उर्वरित जागेवर राहते पक्के बांधकाम आहे. मिळकतीचा सिटी सर्व्हे नं. 262 व शिट नं. 539/18 असा आहे.",
        "",
      ),
      office__release: L(
        "",
        "या चतुःसीमेच्या आतील प्लॉट नं. 133 व त्यावरील बांधकामातील आमचा अविभक्त हिस्सा आम्ही या लेखाने हक्क सोडून देत आहोत. आजपासून पुढील कर व इतर देणी लिहून घेणार यांनी भरावीत.\nसदर मालमत्तेत लिहून देणार किंवा त्यांच्या वारसांचा कोणताही हक्क अथवा अधिकार राहिलेला नाही. संबंधित नोंदींमध्ये या लेखानुसार फेरफार करण्यास आमची हरकत नाही.",
        "उपर्युक्त सीमा के अंतर्गत भूखंड और उस पर स्थित निर्माण में अपना अविभाजित हिस्सा हम इस विलेख से त्यागते हैं। संबंधित अभिलेख में नामांतरण के लिए हमें कोई आपत्ति नहीं है।",
      ),
      office__possession: "",
    });
  if (g)
    Object.assign(details, {
      office__local: "",
      office__term: "",
      office__papers: "",
      office__conditions:
        "AND I HEREBY AGREE TO CONFIRM AND RATIFY all such other acts, deeds, matters and things done by virtue of this power of attorney as if the same were done by me personally.",
      execution_note:
        "WHEREAS I am preoccupied with my assignments, it is neither possible nor convenient for me to look after and manage these matters personally. I have therefore decided to appoint my attorney to act for me in the following matters.",
      final_text:
        "IN WITNESS WHEREOF I have put my signature and executed this General Power of Attorney after reading and understanding its contents on [DATE] at [PLACE] in the presence of the attesting witnesses.",
    });
  let n = 0;
  for (const x of t.fields) {
    const k = keyOf(x.key);
    if (x.type === "party") {
      let count =
        plot && k === "prospective_sellers_block"
          ? 3
          : rel
            ? k === "releasors_block"
              ? 2
              : 5
            : k === "beneficiaries_block"
              ? 2
              : 1;
      values[k] = Array.from({ length: count }, () => person(n++));
    } else if (k in details) values[k] = details[k];
    else if (k.startsWith("property_"))
      values[k] = property[k.replace(/^property_+/, "")] || "";
    else if (/^boundar/.test(k)) values[k] = edges[k.split("_").pop()];
    else if (x.type === "choice")
      values[k] = g && k !== "powers__can_sign_portal" ? "Yes" : "No";
    else values[k] = "";
  }
  return values;
}
