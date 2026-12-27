# Lekhan V2 · Office draft layouts

Next.js App Router with JavaScript, React, MongoDB via Mongoose and editable Word output. The app loads 75 document-language variants (36 Marathi, 31 English, 8 Hindi).

## Windows setup

1. Extract this ZIP to a new folder. Keep the previous installation intact.
2. Install Node.js 24 with npm. Start MongoDB locally on port 27017 or configure a private database. Use a new database to test this version. No PostgreSQL import is bundled.
3. For the default local database, double-click START-WINDOWS.cmd. It copies .env.example if .env.local is missing, installs locked packages, builds and starts the app. Internet is needed for the first install. For a different database, copy .env.example to .env.local and set MONGODB_URI before starting.
4. Open http://127.0.0.1:3000 and register. Keep the terminal open. After the initial build, run npm.cmd start -- -H 127.0.0.1 from the extracted directory.
5. Install a licensed copy of Kruti Dev 010 on the computer running Word and on the preview server. The font was supplied in the original project under backend/fonts/Kruti_Dev_010_Regular.ttf and is excluded from this distribution. Restart Word after installing it. The alternative Unicode setting uses a Devanagari font.
6. The PDF preview requires LibreOffice on the server. Configure SOFFICE_PATH in .env.local as shown in .env.example and restart. DOCX download is independent of LibreOffice.

PowerShell alternative from this directory

~~~powershell
if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }
npm.cmd ci
npm.cmd run build
npm.cmd start -- -H 127.0.0.1
~~~

## See the reference layouts

Search for agreement_to_sell_plot_mr, release_deed_mr or general_poa_en. Open a new form and click **Load fictional example** before typing. Review the terms and the values, generate the document and open Preview PDF or Download DOCX. The example action is available on all 75 blank forms. Do not sign, submit or use example terms in a transaction. Start a new blank form for real data. Never put real identity data into source files.

The Marathi plot fixture uses the reference valuation, consideration, 13 instalments and outstanding balance. Its last instalment has an empty date, printed as a dash. The release fixture has two releasors and five releasees. The English GPA fixture has 27 numbered powers, including sensitive financial and delegation terms for visual testing only. A new blank form grants no preset list. Enter each intended power on its own line and check the authority selections against the wording. Free text is not checked for legal contradictions. A closing paragraph override can use [DATE] and [PLACE].

Private company details, marks, signatures, portraits and fingerprints from the reference images are excluded. Photo positions are blank. This version creates a Word document from entered form values. It does not automatically OCR new scans. A saved history copy retains its original bytes. Regenerate a draft to use the revised layout.

## Implementation and limits

- lib/catalog.json defines fields per variant. lib/intro.js contains draft introductions. lib/compose.js lays out details, recitals, payments, property, terms and execution. lib/word.js escapes input and constructs native Word paragraphs and tables. templates/*.docx are master shells with insertion tags, not completed documents. lib/examples.js holds only the optional synthetic fixtures.
- The 13 screenshots show three document types. The remaining 72 use the previous project catalogue, editable example language and related layout conventions. No word-for-word match to 75 signed originals is claimed. Some draft language and clauses have been condensed or newly written. Optional text fields print as entered. Include complete wording and have the office approve it. Amounts in words require separate verification.
- layout-audit.csv records original paper geometry from the previous archive. Office fonts, long names, extra clauses and row counts affect pagination. Review actual Word pages before printing. Linux LibreOffice rendering was used for the supplied PDFs. Microsoft Word and Windows were not tested.
- The Kruti Dev export uses a legacy encoding. Check conjuncts and Marathi characters in Word. Searching and copying Devanagari from a legacy PDF can produce encoded text. Use the Unicode option for a searchable compatibility copy.
- Use locally for evaluation. Open registration, MongoDB storage of unencrypted document values, and retention of saved drafts require an access, backup and privacy review before an office rollout. Do not expose the local HTTP configuration publicly. Use HTTPS with COOKIE_SECURE=true behind a properly configured proxy.

## Repeat tests

Use an isolated MongoDB database. Browser tests create test accounts and generated documents. The sample file set uses fictional identities and terms.

~~~powershell
node tests/check.js
node tests/coverage.js
npx.cmd playwright install chromium
$env:BASE="http://127.0.0.1:3000"
$env:VIDEO="1"
# If the server has LibreOffice and the required font
$env:PREVIEW="1"
node tests/browser.js
~~~

The browser test uses Chromium with programmatic form input events and real downloads. It checks all 75 forms and a representative save/resume, preview and history flow. The field-change test mutates one input at a time and checks XML differences. That test checks wiring and cannot certify legal accuracy.
