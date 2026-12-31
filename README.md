# Lekhan V6.1 · Aadhaar print

The print preview, direct print and downloaded PDF contain only the scans. Rows are centred at the same size as V6. Turn off browser headers and footers when printing.

# Lekhan V6 · Scan adjustments and document formatting

Based on Lekhan-V5-NextJS.zip. Preserve your Vercel environment settings and merge any private edits separately. No package or database migration is needed.

## Scan a card

1. Open Aadhaar Print Studio, then select a front, back or letter. Fit full image keeps all edges and resets cropping. Use Crop to card, zoom and drag when the photo includes a desk or extra background.
2. Original removes tone and sharpness adjustments. Clean scan keeps colour. Text B&W uses grayscale for text. Adjust brightness, contrast and sharpness while viewing the preview. Reset settings also resets crop and resolution. Rotate is a separate action.
3. Choose 1× or 2×. The longer side is limited to 3200 pixels. Upscaling enlarges existing pixels and cannot reconstruct missing letters or a damaged QR code. Check the QR and text, then select Use scan. If an edit is already saved, reselect the original file to recover cropped pixels. Repeated edits re-encode the current copy.
4. Up to five pairs fit on 215 × 360 mm. Scans and processing stay in the browser. Download the PDF for precise printing. No identity validation or OCR is performed.

## Documents

- Enter each witness's name and address separately. Use Add witness where the form allows multiple witnesses. Older combined entries split at the first comma or line break within a single witness. Check old free-text entries before exporting. In the previous multi-witness format each line is a separate person.
- Party details use mobile, PAN and Aadhaar in order, omitting blanks. Marathi and Hindi Word body text and data use 17 pt, with separate title styling. English body text uses the template body size. Font shapes, bold text and paragraph spacing still affect perceived size. Check new page breaks in Word.
- For Hindi or Marathi select Kruti Dev 010. Type Unicode or Roman spellings. Review entries offers local phonetic suggestions for names, addresses and other descriptive text. Correct suggestions before checking the spelling confirmation box. Keep original retains the exact Latin text where necessary. The confirmed text becomes part of the generated record. To save a corrected draft, confirm, return to Edit entries and save.
- This is a limited spelling aid. It cannot translate prose or read arbitrary old non-Unicode font encodings. Use Unicode input for Devanagari. PAN, mobile, Aadhaar, payment references, numbers and codes remain literal. Confirm the legal spelling against the source. Kruti Dev 010 must be installed in Word for legacy exports. English documents do not run through this spelling step.
- Existing saved files are unchanged. Generate a fresh copy to use these changes.

Run node tests/v6.js for spelling, layout and filter checks. See the repeat tests below for the full Chromium suite.

## New batch

Search by the exact template ID below. Select कार्यालयाचा नमुना before entering details. Saved V3 forms retain their previous field set. To change the format, save the current draft first and start a fresh form. Old downloaded or archived DOCX files remain unchanged.

| Template | Reference | What to check |
| --- | --- | --- |
| sale_deed_plot_mr | खरसोली plots 35 and 46 | Differentiate the order survey number from the plot survey number. Enter final group number, order reference and date. |
| sale_deed_plot_mr | सुरगांव 142 | Separate village layout, non-agricultural order and clauses. |
| sale_deed_plot_mr | खरबी संस्था 06 | Separate original and regularised areas. The closing identifies a secretary. |
| sale_deed_plot_mr | खरबी आर.एल. 125 | Firm, regularisation letter date and permit. The closing identifies a chairperson. |
| agreement_to_sell_plot_mr | नारा 55 | Enter the title or layout text between the first khasra number and plot number. Confirm the balance wording against payments. |
| release_deed_mr | भांडेवाडी 133 | Without consideration only. Enter the family history, construction and corporation house number. |
| sale_deed_agricultural_mr | उमरेड | Supply the transaction history, payment narrative and portion sold. Confirm the entire farm schedule and declarations. |

In the new formats, leaving the optional office text empty uses the selected reference's clauses. To replace these, enter the entire text after the four boundaries, including the share sentence and all terms up to the closing. Use one paragraph per line. Review shows the selected narrative before generation. The signature closing is separate. Check every statement, authority, amount, place, date, spelling and fixed role for the actual transaction. Review scans against the original before signing. Supplied scans were transcribed and encoding and spacing were normalised. Samples are illustrative, with dummy parties, payment details and order identifiers. The two Hindi references were outside this Marathi revision.

The independent V3 option retains its old composer. It does not load the new office wording. The original 75 entries are retained. Word exports and both Aadhaar layouts use custom 215 × 360 mm paper. Select this size explicitly on the printer at 100%. Standard US Legal is shorter. Test with the actual paper tray. Word pagination depends on fonts and the amount of entered text.

For Vercel retain MONGODB_URI and set COOKIE_SECURE=true. Build via npm run build. Verify against a private preview database first. Local LibreOffice preview needs a machine with the application and font installed. Vercel users can download DOCX and use Word for print review. Aadhaar PDF export runs in the browser.

## Sign-in and Aadhaar Print Studio

A complete fifth person stays on page one. The sixth starts page two. Changing layouts keeps the first three pairs on each page and asks before clearing occupied positions four and five. For precise sizing use Download PDF and print at actual size on 215 × 360 mm stock.
1. Register creates the account and returns HTTP 201. It clears a previous session in the same browser and does not issue a session. Enter your password on the sign-in screen. Successful login issues the session. Email verification is outside this change.
2. Use the new dashboard button **Aadhaar Print Studio** or open /aadhaar-print after signing in. Direct signed-out access redirects to sign-in.
3. Choose five front/back pairs or three pairs above two letters. Use a separate slot for each side. For two sides on a single scan, select the same file twice and crop each part. For a PDF select the page you need. Enter the local PDF password if prompted. Rotate, crop or keep the full image and approve with Use scan. Review sensitive text and QR codes manually. The app does not verify ownership or match identities.
4. Up and down arrows move the person, including both sides, between compatible slots. A filled page opens another blank page automatically. Empty pages are omitted, blank positions stay blank and a missing side blocks export. Switching layouts requires confirmation if it removes positions 3 and 4. Review and check the consent box before Print or Download PDF.
5. Select custom paper, 215 × 360 mm, portrait, actual size, no browser headers or extra margins. Verify a single physical test sheet and its codes before printing a batch. If your browser changes the scale use Download PDF and print that PDF at actual size.

## Privacy and limits

- Use only authorised copies. All scan editing, local PDF unlock and generation run in the browser. No new scan collection or uploaded file API is used. The app loads its PDF libraries from the same origin. Scans are not added to document history. The existing login, drafts and Word history still require MongoDB.
- Clear all or leave the page to discard the working set. A downloaded PDF is an unencrypted copy. A printer queue, downloads, screenshots and browser/OS memory are outside the app's control. Secure or remove output files after use. Do not enable session-replay recordings on this page.
- JPG, PNG, WebP and PDF. Up to 16 MiB per input, 36 MP per decoded image, 10 sheets and 64 MiB of processed images per batch. Use smaller batches on phones. Password-protected PDFs supported by PDF.js can be unlocked. Unsupported encryption and damaged input require a new export. The print PDF uses raster copies, not original digital signatures. Resolution warnings are estimates, not a QR guarantee.

## Vercel and local setup

Use Node.js 24 (tested with 24.24.0), Next.js preset, npm ci and **npm run build**. The prebuild step copies the locally installed PDF.js module, worker, fonts and support files into public/lekhan-pdf. Do not override the command with next build alone. Use the same server-side MONGODB_URI as the working deployment and COOKIE_SECURE=true for HTTPS. Verify Atlas network access and permissions. The safe error log shows the error type, code and whether a URI is configured without logging the connection string. A deployed 503 needs the actual Vercel/Atlas configuration checked. This ZIP does not change the hosted site.

The new print feature needs no LibreOffice. The older Word-to-PDF preview remains a separate LibreOffice-dependent feature. To upgrade an existing working copy run npm.cmd ci again after replacing package files. For local HTTP keep COOKIE_SECURE=false in .env.local only.

## Additional browser test

Run npm.cmd run test:print in a separate terminal after starting the app and installing Chromium as described below. Set BASE to the test server. Use only an isolated database. Fixtures use a synthetic QR check image and a two-page test PDF whose test password is demo. Network assertions cover the upload/edit/export portion of the workflow. The initial and final 401 responses represent expected anonymous session checks.


Next.js App Router with JavaScript, React, MongoDB via Mongoose and editable Word output. The app loads 75 document-language variants (36 Marathi, 31 English, 8 Hindi).

## Windows setup

1. Extract this ZIP to a new folder. Keep the previous installation intact.
2. Install Node.js 24 with npm. Start MongoDB locally on port 27017 or configure a private database. Use a new database to test this version. No PostgreSQL import is bundled.
3. For the default local database, double-click START-WINDOWS.cmd. It copies .env.example if .env.local is missing, installs locked packages, builds and starts the app. Internet is needed for the first install. For a different database, copy .env.example to .env.local and set MONGODB_URI before starting.
4. Open http://127.0.0.1:3000, register, then sign in. Keep the terminal open. After the initial build, run npm.cmd start -- -H 127.0.0.1 from the extracted directory.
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

Search for agreement_to_sell_plot_mr, release_deed_mr or general_poa_en. Open a new form, choose the independent V3 option if prompted and click **Load fictional example** before typing. Review the terms and the values, generate the document and open Preview PDF or Download DOCX. The example action is available on all 75 blank forms. Do not sign, submit or use example terms in a transaction. Start a new blank form for real data. Never put real identity data into source files.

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
node tests/company.js
node tests/coverage.js
npx.cmd playwright install chromium
$env:BASE="http://127.0.0.1:3000"
$env:VIDEO="1"
# If the server has LibreOffice and the required font
$env:PREVIEW="1"
node tests/browser.js
~~~

The browser test uses Chromium with programmatic form input events and real downloads. It checks all 75 forms, eight additional Marathi cases and a representative save/resume, preview and history flow. The field-change test mutates one input at a time and checks XML differences. That test checks wiring and cannot certify legal accuracy.
