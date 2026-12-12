/*
 * Unique SEO copy for each live tool landing page.
 *
 * Google treats thin, near-duplicate landing pages as doorway pages, so every
 * tool gets its own intro, feature list, steps and FAQ instead of a template
 * with the name swapped in. Keep the claims factual: they must match what the
 * tool actually does.
 */
export const TOOL_CONTENT = {
  'free-ai-resume-builder-with-ats-score-checker': {
    tagline: 'Free resume builder with a live ATS score, keyword gap analysis and optional AI rewriting on your own API key.',
    intro: [
      'Most resume builders hand you a polished template and then ask for a subscription the moment you try to download the file. This one is different: you type your details, the page renders a clean A4 resume instantly, and the PDF comes from your own browser print dialog with no watermark, no account and no page limit. Everything stays on your device, including the job description you paste for matching.',
      'The checker scores the resume from 0 to 100 the way an applicant tracking system reads it: contact details, a summary with a measurable result, dated roles, six or more short achievement bullets, numbers, strong action verbs, a real skills section, clean writing and sensible length. Paste a job post and the tool extracts its keywords, then shows exactly which ones are matched and which are missing. If you want help with wording, add your own free AI key and ask it to write, polish or tailor the summary.'
    ],
    features: [
      ['Live ATS-safe preview', 'A real A4 page updates while you type, using single-column layouts with no tables and no graphics that break parsers.'],
      ['0-100 ATS score', 'Ten weighted checks with the exact points lost and a one-line fix for every weak area, recalculated as you edit.'],
      ['Keyword gap analysis', 'Paste the job description and see matched and missing keywords side by side, with a one-tap copy button for the missing list.'],
      ['Structured experience blocks', 'Add roles, dates, locations and one-achievement-per-line bullets; long bullets and missing dates are flagged automatically.'],
      ['Optional AI on your own key', 'Write, polish or tailor the summary with your own API key. Requests go straight from the browser to the provider.'],
      ['Print, PDF and plain text', 'Print to PDF without a watermark, export a JSON backup, or copy a plain-text version that pastes cleanly into job portals.'],
      ['Autosave and import', 'The draft saves in this browser after every keystroke, and a JSON backup can be imported on another device.']
    ],
    steps: [
      'Fill in your name, target title, email, phone, location and LinkedIn or portfolio link.',
      'Add each role with company and dates, then write three to five achievement bullets that start with a verb and include a number.',
      'Paste the job description you are targeting and press Check ATS score.',
      'Work through the red checks and the missing keyword list until the score turns green.',
      'Choose a template and accent colour, then press Print / Save as PDF for a clean one or two page file.',
      'Optionally add your own AI key to rewrite the summary before you export.'
    ],
    faqs: [
      ['Is this resume builder really free?', 'Yes. Building, scoring, keyword matching, printing and exporting are free with no account, no watermark and no page limit. Only the optional AI rewriting needs an API key, and free tiers from Google AI Studio or Groq are enough for personal use.'],
      ['Is my resume uploaded anywhere?', 'No. The resume, the job description and the scoring all run in your browser. Your draft is saved in local storage on your own device, and only the AI buttons send anything, directly to the provider that owns your key.'],
      ['How accurate is the ATS score?', 'The score follows the rules most applicant tracking systems care about: standard section headings, dates, keyword coverage, simple formatting and readable bullets. It is a practical readiness check, not a copy of the private algorithm of any one company.'],
      ['What should I do with the missing keywords?', 'Add the ones that are genuinely true for you to your skills line, summary or an achievement bullet. Do not stuff every keyword: recruiters read the document after the software does.'],
      ['Does it work on a phone?', 'Yes. The builder stacks the form above the preview on small screens, and the print dialog can save a PDF straight to your phone storage.'],
      ['Can I edit the resume later?', 'Every keystroke is saved in this browser, so you can close the tab and come back. Export the JSON backup if you want to move the draft to another device.'],
      ['Will the printed PDF look like the preview?', 'Yes. The print stylesheet prints only the resume page at A4 size, without the buttons, score panel or footer note.']
    ]
  },
  'strong-password-generator': {
    tagline: 'Cryptographic passwords, passphrases and PINs with live entropy.',
    intro: [
      'Most account takeovers still begin with a password that is short, reused, or built from a predictable pattern such as a name plus a year. This generator creates random passwords, memorable passphrases and device PINs inside your browser, so nothing you generate is ever sent to a server or written to a log.',
      'Randomness comes from the Web Crypto API with rejection sampling, which avoids the modulo bias that affects naive random generators. Each result shows its entropy in bits and an estimated offline crack time at 10 billion guesses per second, so you can see for yourself why length matters more than swapping a letter for a symbol.'
    ],
    features: [
      ['Cryptographic randomness', 'Uses the browser CSPRNG with rejection sampling instead of Math.random().'],
      ['Live entropy and crack time', 'Every password shows its bits of entropy and an estimated offline crack time at 10 billion guesses per second.'],
      ['Memorable passphrases', 'Build word-based passphrases from a built-in EFF-style wordlist with your own separator, capitalisation and number placement.'],
      ['PIN generator with pattern rules', 'Numeric PINs that can refuse sequential runs, repeated digits and repeated pairs.'],
      ['Inclusion rules', 'Require a minimum number of symbols or digits, add extra characters, or forbid starting with a digit.'],
      ['Hash display', 'See MD5, SHA-1, SHA-256 and SHA-512 digests of the generated value for testing and verification.'],
      ['Clipboard auto-clear and batch export', 'Clear the clipboard on a timer, copy one password, or download a .txt batch for your password manager.']
    ],
    steps: [
      'Choose Password, Passphrase or PIN at the top of the tool.',
      'Set the length, word count or digit count you need.',
      'Toggle uppercase, digits, symbols and ambiguous characters, and add any inclusion rules.',
      'Read the entropy and crack-time estimate before you commit to the result.',
      'Copy one password with the auto-clear timer, or download the whole batch as a text file.'
    ],
    faqs: [
      ['Is the password generated on my device?', 'Yes. The characters come from crypto.getRandomValues() in your own browser. There is no network request, so the password never crosses the internet.'],
      ['Are generated passwords stored anywhere?', 'No. Nothing is saved in a database, and nothing survives a page refresh. Copy or download the password before you close the tab.'],
      ['How long should a password be?', 'Sixteen or more random characters is roughly 100 bits of entropy and is a solid default. A five or six word passphrase is easier to type and can be just as strong.'],
      ['How is the passphrase entropy calculated?', 'Entropy is the word count multiplied by log2 of the wordlist size, so a six-word phrase from a 300-word list is about 49 bits — add words rather than symbols to gain the most.'],
      ['What do the PIN pattern rules do?', 'They reject PINs that contain runs like 1234 or 9876, repeated digits like 1111, or repeated pairs like 1212, then regenerate until a clean PIN is produced.'],
      ['Why show crack time if it is only an estimate?', 'The estimate assumes offline guessing against a fast hash at 10 billion guesses per second. It is a comparison tool, not a guarantee, but it makes the gap between 8 and 20 characters obvious.']
    ]
  },

  'fraction-to-decimal': {
    tagline: 'Fractions, decimals, inches and millimetres, converted at once.',
    intro: [
      'Tape measures, drill bits, wrenches and imported hardware mix fractions, decimals and millimetres in the same drawer. This converter accepts a fraction such as 3/8, a mixed number such as 1 1/2, a plain decimal, a unicode fraction such as ½, or a tape-measure reading such as 2 feet 3 1/2 inches.',
      'One entry produces the decimal value, the reduced fraction, the inch and millimetre equivalents, and a place on a full 1/64 inch chart. Floating-point noise is nudged before rounding, so 0.375 inches reads as 9.525 mm instead of 9.524999999. The arithmetic runs locally and the page also works offline once loaded.'
    ],
    features: [
      ['Flexible input', 'Fractions, mixed numbers, decimals, unicode fractions and feet-plus-inch notation.'],
      ['Reverse lookup', 'Type a decimal inch or millimetre value and get the nearest standard fraction plus the exact error.'],
      ['Fraction limit', 'Restrict output to 1/2, 1/4, 1/8, 1/16, 1/32 or 1/64 increments to match how you actually build.'],
      ['Quick copy buttons', 'One tap copies decimal inches, millimetres or the fraction for a CAD note or cut list.'],
      ['Drill cross-reference', 'See the nearest fractional, wire-gauge and letter drill bits, plus tap and clearance sizes for the closest fastener.'],
      ['Tape-measure and thread charts', 'A complete 1/64 inch table and a tap drill chart for #4 through 3/4 inch threads.'],
      ['Honest rounding', 'Float noise is corrected before display, so metric conversions do not drift.']
    ],
    steps: [
      'Type a fraction, decimal or measurement into the top input box.',
      'Pick a precision for the decimal and fraction output if you need a specific tolerance.',
      'Read the decimal, reduced fraction, inch and millimetre results together and copy the one you need.',
      'For a decimal or millimetre value, use the reverse lookup to find the nearest standard fraction.',
      'Check the drill cross-reference for the closest bit, tap drill and clearance hole.',
      'Use the 1/64 chart and tap drill chart below to confirm the standard size.'
    ],
    faqs: [
      ['Does it handle mixed numbers and feet?', 'Yes. Inputs like 1 1/2 and 2\' 3 1/2" are parsed, and the result is also shown as a total in inches and millimetres.'],
      ['What is 3/8 inch in millimetres?', '3/8 inch is 0.375 inches, which is 9.525 millimetres exactly at the standard 25.4 mm per inch.'],
      ['How does the reverse lookup work?', 'Enter a decimal inch or millimetre value, choose a fraction limit, and the tool snaps it to the nearest tick and shows how far off your exact value is in both inches and millimetres.'],
      ['What drill bit should I use?', 'The cross-reference lists the nearest fractional, numbered and letter drills. For threads it also shows the tap drill and the close and free clearance sizes for the nearest standard fastener.'],
      ['Why does 1/3 inch not appear in the 1/64 chart?', 'One third cannot be written exactly with a power-of-two denominator, so it is shown as a decimal and as the nearest 1/64 value.'],
      ['Is the converter accurate for machining?', 'The maths is exact for the values you type, but always confirm the tolerance your drawing or supplier requires before cutting metal.']
    ]
  },

  'us-passport-photo-maker': {
    tagline: 'Passport and visa photos for 30+ countries at exact 300 DPI.',
    intro: [
      'A passport photo is rejected for millimetres, not for looks. This tool turns an ordinary phone photo into the correct pixel size for more than 30 passport, visa and ID presets across the US, India, EU, UK, Canada, China, Australia and more, with a head guide based on each published rule, then writes 300 DPI into the JPEG header so a lab prints it at the right physical size.',
      'You crop with an aspect-locked helper, drag and zoom until the crown, eye line and chin sit on the guide, fix flat indoor lighting, add a formal attire overlay, and download either a single photo, a 4x6 inch print sheet with your signature, or a batch ZIP for several countries at once. A pass/fail report lists every check in plain language. Nothing is uploaded and no account is needed.'
    ],
    features: [
      ['30+ country presets', 'US 2x2 in, India and EU 35x45 mm, UK, Canada, China, Australia and many more.'],
      ['Real 300 DPI files', 'The JPEG header is rewritten, so a 600x600 image prints at 2x2 inches, not 8x8.'],
      ['Smart attire overlay', 'Navy, charcoal or black suit with tie, a formal blouse or a sweater drawn over the shoulders.'],
      ['Shadow and lighting fix', 'A histogram stretch lifts uneven indoor shadows, with an adjustable strength slider.'],
      ['Aspect-locked cropper', 'Crop to 1:1, 3:4, 2:3 or 4:3, or match the document ratio, with an optional rule-of-thirds grid.'],
      ['Digital signature pad', 'Draw a signature with your finger and print it under the photo strip on the sheet.'],
      ['Compliance pass/fail report', 'See every head, eye-line, centring and background check marked pass or fail, and copy the report.'],
      ['Batch multi-country export', 'Pick several countries and download one 300 DPI JPG per country inside a single ZIP.']
    ],
    steps: [
      'Pick the document preset, for example United States 2x2 inch or India 35x45 mm.',
      'Choose a photo taken against a plain light wall, facing the camera.',
      'Use the crop helper if you need a tighter frame, then drag and zoom until the head guide matches the crown, eyes and chin.',
      'Turn on the lighting fix and pick an attire overlay if the original photo was casual or badly lit.',
      'Read the compliance pass/fail report and fix anything marked fail.',
      'Download the single photo, a print sheet with your signature, or a batch ZIP for several countries.'
    ],
    faqs: [
      ['Is the passport photo maker free?', 'Yes. Every preset, the guides, the attire overlay, the 300 DPI export and the batch ZIP are free with no watermark or sign-up.'],
      ['Are my photos uploaded?', 'No. The photo is decoded and drawn by your own browser. Nothing is uploaded, stored or logged, which matters for identity photos.'],
      ['Why does 300 DPI matter?', 'Photo labs read the DPI value in the file header. Without it a 600 pixel photo can be printed too small or too large, so the tool embeds 300 DPI directly.'],
      ['Does the attire overlay fake a suit?', 'It paints a suit, blouse or sweater over the shoulders of your existing photo. Keep the neckline and face from the original and check the result looks natural before submitting.'],
      ['Can I make photos for more than one country at once?', 'Yes. Select the countries in the batch section and the tool builds one 300 DPI JPG per country inside a single ZIP, using the current framing.'],
      ['Can I use it for visas as well as passports?', 'Yes. The presets cover common passport and visa sizes. Always confirm the current rule on the official government or embassy site before submitting.']
    ]
  },

  'local-pdf-redactor': {
    tagline: 'Draw boxes, flatten the PDF, and remove the hidden text for real.',
    intro: [
      'A black rectangle drawn over an SSN is not redaction. The characters are still in the file, selectable and searchable, and that is how bank statements and IDs leak. This tool re-renders each page and exports a flattened PDF with no text layer, so the covered content is gone from the file rather than hidden behind a shape.',
      'Drop in a PDF or an image, draw boxes over account numbers, addresses or signatures, and download the result. PDF rendering uses a same-origin build of pdf.js, so the document is processed entirely on your device and even works offline.'
    ],
    features: [
      ['True flattening', 'Every page becomes an image in the exported PDF, so redacted text cannot be copied or searched.'],
      ['Regex auto-redaction', 'Find SSNs, emails, phone numbers, Luhn-checked credit cards and your own regex patterns without drawing a single box.'],
      ['Search and redact', 'Search a word or phrase, review every match by page, then redact one match or all of them at once.'],
      ['Multi-file batch', 'Load several PDFs, apply the same boxes or rules across pages and files, and export one combined PDF.'],
      ['Undo, redo and labels', 'Step backward or forward through every change, and stamp FOIA-style reason codes or custom labels on each bar.'],
      ['Colours and pixelate', 'Use black, white, any custom hex colour, or a pixelate mode that destroys the pixels instead of covering them.'],
      ['Encrypted PDFs', 'Unlock password-protected PDFs in memory and redact them without sending the password anywhere.'],
      ['Audit log', 'Download a timestamped report of every file, page, box and reason code for compliance records.']
    ],
    steps: [
      'Open one or more PDFs or images from your device.',
      'Draw boxes over sensitive areas, or tick the patterns and click Auto-Redact.',
      'Use Search and Redact when you need every instance of a word or number.',
      'Pick a colour, mode and reason label; use undo/redo to fine-tune the boxes.',
      'Download the redacted PDF (or all files), then reopen it to confirm the text is no longer selectable.',
      'Download the audit log if you need a record of what was redacted.'
    ],
    faqs: [
      ['Does it remove the text or just cover it?', 'It removes it. The export is a flattened image-based PDF with no text layer, so the original characters are not present.'],
      ['Can someone recover the redacted content?', 'Not from the exported file, because the text is not stored. Keep the original file safe and share only the flattened copy.'],
      ['Is my document uploaded to a server?', 'No. pdf.js and the canvas work run in your browser, so the file never leaves the device. Passwords are held in memory only.'],
      ['Does it work with scanned PDFs?', 'Yes. A scan is already an image, so draw boxes as usual. Regex auto-redaction needs a PDF with a real text layer, which scans do not have.'],
      ['What does the audit log contain?', 'A timestamped list of the files, page counts, box counts, reason labels and actions. It is generated locally as a text file and never uploaded.']
    ]
  },

  'mortgage-hoa-simulator': {
    tagline: 'The full monthly cost with tax, insurance, HOA and PMI.',
    intro: [
      'Most mortgage calculators stop at principal and interest, which is only part of what leaves your bank account. This simulator adds property tax, home insurance, HOA dues and private mortgage insurance, then shows the real monthly outflow with a colour-coded breakdown.',
      'From there you can test an extra monthly payment or a yearly lump sum, watch the PMI drop-off month move, compare 15, 20 and 30 year terms at your rate, check the payment against your income, and export the full amortization schedule as a CSV. All arithmetic runs on your device, so salary and home price stay private.'
    ],
    features: [
      ['Complete payment', 'Principal, interest, property tax, insurance, HOA and PMI in one number.'],
      ['PMI timeline', 'See the monthly premium, the month the balance reaches 80% of the price, and the total paid.'],
      ['Extra payment savings', 'Add monthly or yearly extra principal and see the interest saved and the earlier payoff date.'],
      ['Term comparison and CSV', 'Compare 15, 20 and 30 year payments, then export every row of the schedule.']
    ],
    steps: [
      'Enter the home price, down payment, interest rate and term.',
      'Add annual property tax, annual insurance, monthly HOA and the PMI rate if you put down less than 20%.',
      'Optionally add extra monthly or yearly payments and your gross income.',
      'Review the breakdown, PMI drop-off and affordability ratio, then export the CSV.'
    ],
    faqs: [
      ['Does the payment include taxes and insurance?', 'Yes. The monthly total adds principal and interest, property tax, home insurance, HOA dues and PMI when the down payment is under 20%.'],
      ['When does PMI go away?', 'The simulator charges PMI until the balance reaches 80% of the home price and shows that exact month. Rules differ by lender and country, so confirm the cancellation policy.'],
      ['How much can extra payments save?', 'On a 320,000 dollar loan at 6.5%, an extra 200 dollars a month shortens the term from 360 to about 281 payments and saves roughly 105,000 dollars in interest.'],
      ['Is this a loan offer?', 'No. It is an estimate for planning. Lenders round differently, taxes change, and escrow rules vary, so confirm figures with your loan officer.']
    ]
  },

  'bulk-webp-avif-converter': {
    tagline: 'Batch convert and compress images to AVIF, WebP, JPEG or PNG.',
    intro: [
      'Product galleries, blog headers and email attachments all want smaller files, but converting images one at a time is slow. Drop a batch into this converter, pick AVIF, WebP, JPEG or PNG, set a maximum width and a quality level, and every file is re-encoded in one pass.',
      'Each encode uses the browser canvas and toBlob pipeline, so files never leave the device. Browsers do not all support the same encoders, so the tool probes each format first and reports when a conversion silently fell back to PNG instead of pretending it worked.'
    ],
    features: [
      ['True batch processing', 'Select many images, convert them together, and download the results individually or all at once.'],
      ['Four output formats', 'AVIF for the smallest files, WebP for the web, JPEG for compatibility, PNG for lossless graphics.'],
      ['Resize and quality', 'Cap the longest edge and choose a quality value, with lossless mode where the format allows it.'],
      ['Honest format probing', 'A quick test encode confirms the browser really supports AVIF or WebP before you rely on it.']
    ],
    steps: [
      'Select or drop the images you want to convert.',
      'Choose the output format and set a maximum width if you need one.',
      'Adjust the quality slider, or enable lossless for graphics.',
      'Convert the batch, check the size savings, and download the files.'
    ],
    faqs: [
      ['Are my images uploaded?', 'No. Decoding, resizing and encoding happen in your browser with canvas APIs, so the files stay on your device.'],
      ['Which format should I choose?', 'AVIF usually gives the smallest file, WebP is widely supported on the web, JPEG is the safest for older software, and PNG is best for logos and screenshots.'],
      ['Why did an AVIF file come out as PNG?', 'Some browsers cannot encode AVIF. The tool detects that fallback and labels the real output type instead of mislabelling the file.'],
      ['Does resizing reduce quality?', 'Any re-encode loses some detail. Keep the original files and choose a width close to the largest size you will actually display.']
    ]
  },

  'exif-metadata-remover': {
    tagline: 'Strip hidden GPS and camera data from photos before you share them.',
    intro: [
      'Every photo you take carries invisible baggage: where it was shot, what camera took it, when, and sometimes which direction you faced. That EXIF data stays in the file when you upload it to social media or send it in a message, which is how locations leak from photos that look perfectly ordinary.',
      'This tool inspects the hidden fields, then either rewrites the EXIF header while keeping the original JPEG pixels or fully re-encodes the image, so GPS coordinates, camera make and model and dates are gone from the file rather than hidden behind a strip. Batch up to 30 photos, drag in whole folders, export a JSON or CSV report of what was found, resize or compress as you clean, add a watermark, and download everything as a ZIP. Everything runs in your browser; the photo is never uploaded.'
    ],
    features: [
      ['GPS coordinates removed', 'Latitude and longitude embedded by your phone are stripped, so a stripped photo cannot be geolocated from its file.'],
      ['Selective presets', 'Strip everything, GPS only, GPS plus dates, or keep copyright only — pick the rule that fits the job.'],
      ['Metadata report export', 'Download every field and decoded GPS point as a JSON or CSV report for auditing and records.'],
      ['Resize and compress', 'Cap the width and set JPEG quality while stripping, so the cleaned file is smaller too.'],
      ['Folder drag-and-drop', 'Drop a folder and the ZIP keeps the relative folder paths of every cleaned image.'],
      ['Custom watermark', 'Add text in a corner, the centre or tiled across the photo, with adjustable opacity.'],
      ['Works with JPG, PNG and WebP', 'Open any common image format; batch previews show before and after side by side.'],
      ['Nothing uploaded', 'Decoding, stripping and ZIP packing happen entirely on your device. No server sees the photo.']
    ],
    steps: [
      'Select images or drag in a whole folder of photos.',
      'Review the metadata found for each file — GPS, camera, date and the decoded coordinates.',
      'Pick a cleaning preset, or resize, compress and add a watermark if you need to.',
      'Export a JSON or CSV metadata report if you need a record of what was removed.',
      'Download each cleaned image or one ZIP for the whole batch, and open one to confirm no location data remains.'
    ],
    faqs: [
      ['Does this really remove the data, or just hide it?', 'It removes it. You either rewrite the EXIF header without the stripped fields or re-encode the pixels into a fresh file, so the original coordinates are not present in the output.'],
      ['Can someone still recover the location from the stripped image?', 'Not from the stripped file. The GPS bytes are never written to the output. Keep the original safe and share only the cleaned copy.'],
      ['Which preset should I use?', 'Strip everything is safest. Use GPS only or GPS plus dates when you want to keep camera and copyright details, and keep copyright only for portfolio or stock photos.'],
      ['What does resizing do to the metadata?', 'Resizing or watermarking re-encodes the image, which removes every metadata block, so the selective presets then behave like a full strip.'],
      ['What formats does it support?', 'JPG, JPEG, PNG and WebP as input. JPEG files can keep their original pixels in selective mode; other formats are re-encoded.'],
      ['Is my photo uploaded anywhere?', 'No. FileReader, canvas and the ZIP writer work in your browser tab. The file never crosses the internet, and nothing is stored after you close the tab.']
    ]
  },

  'us-freelance-invoice-generator': {
    tagline: 'Print-ready US invoices with state sales tax and instant PDF download.',
    intro: [
      'Freelancers and 1099 contractors send invoices constantly, but most free tools either watermark the output, force a subscription, or upload your client data to a server. This invoice maker builds a clean, print-ready PDF right in your browser with your business details, line items, state sales tax and a unique invoice number — nothing is uploaded.',
      'Pick your US state to apply the correct sales tax rate, choose tax-inclusive or tax-exclusive pricing, add as many line items as you need, and download a professional PDF invoice. The whole form runs locally, so client names, amounts and payment terms stay on your device.'
    ],
    features: [
      ['State sales tax', 'Select any US state and the correct sales tax rate is applied automatically to each line item.'],
      ['Print-ready PDF', 'Download a clean, branded PDF invoice with invoice number, dates, totals and payment terms.'],
      ['Tax-inclusive or exclusive', 'Toggle whether your prices already include tax or need tax added on top.'],
      ['Nothing uploaded', 'The invoice is built and exported in your browser — client details never leave your device.']
    ],
    steps: [
      'Enter your business name, address and the client details.',
      'Add line items with description, quantity and unit price.',
      'Pick your state for sales tax and choose tax-inclusive or exclusive pricing.',
      'Download the finished PDF invoice and send it to your client.'
    ],
    faqs: [
      ['Is this free for 1099 freelancers?', 'Yes. Every feature — state tax, line items, PDF download — is free with no watermark, no account and no usage limit.'],
      ['Which states does it support?', 'All 50 US states plus DC, each with its own sales tax rate. If your state has no sales tax, the rate shows as 0%.'],
      ['Is my client data uploaded?', 'No. The invoice is generated entirely in your browser. Nothing is sent to a server and nothing is stored after you close the tab.'],
      ['Can I edit the invoice after downloading?', 'The PDF is a finished document. Edit the fields in the tool and download a new PDF if you need to make changes.']
    ]
  },

  'roth-ira-401k-visualizer': {
    tagline: 'Project US retirement savings with employer match, inflation and compound growth.',
    intro: [
      'Retirement calculators often show a single big number without explaining how you got there. This visualizer projects your 401(k) and Roth IRA balance year by year, layering in your contributions, employer match, expected returns and inflation so you can see the real purchasing power of your savings at retirement.',
      'Adjust contribution rates, employer match formulas, salary growth and investment returns with sliders, then watch the chart and table update live. Everything calculates locally — your salary and savings figures are never uploaded or stored.'
    ],
    features: [
      ['401(k) and Roth IRA side by side', 'Compare traditional pre-tax savings with Roth after-tax growth in the same view.'],
      ['Employer match modeling', 'Enter your employer match formula (for example 50% up to 6% of salary) and see the free money added each year.'],
      ['Inflation-adjusted projections', 'Toggle inflation on to see your retirement balance in today\'s purchasing power, not just nominal dollars.'],
      ['Year-by-year table', 'Scroll through every year of contributions, growth and balance, then export the full schedule.']
    ],
    steps: [
      'Enter your current age, retirement age, starting balance and annual salary.',
      'Set your contribution rate and your employer match formula.',
      'Adjust expected investment return, salary growth and inflation.',
      'Review the chart and table, then export the year-by-year schedule.'
    ],
    faqs: [
      ['Is this financial advice?', 'No. It is an educational projection tool. Actual returns, tax rules and match formulas vary — confirm with a financial advisor before making decisions.'],
      ['What is the difference between 401(k) and Roth IRA?', 'A 401(k) is typically pre-tax through your employer with possible matching; a Roth IRA is after-tax with tax-free qualified withdrawals in retirement.'],
      ['Are my numbers uploaded?', 'No. All calculations run in your browser. Your salary and savings figures never leave the device.'],
      ['Can I export the projection?', 'Yes. The year-by-year table can be exported as a CSV for your own records or spreadsheet.']
    ]
  },

  'hourly-to-salary-overtime': {
    tagline: 'Convert hourly wage to annual salary with 1.5x overtime and federal brackets.',
    intro: [
      'Converting an hourly wage to an annual salary is more than multiplying by 40 and 52 — overtime at time-and-a-half, unpaid time off and federal tax brackets all change what actually lands in your bank account. This calculator shows gross annual pay, overtime-adjusted earnings and estimated take-home after federal withholding.',
      'Enter your hourly rate, typical weekly hours and overtime frequency, then see the annual, monthly and weekly breakdown. Everything runs locally, so your wage details stay on your device.'
    ],
    features: [
      ['Hourly to annual conversion', 'See your gross annual, monthly and weekly salary at a glance from your hourly rate.'],
      ['1.5x overtime modeling', 'Add overtime hours per week and watch the annual total adjust at time-and-a-half.'],
      ['Federal bracket estimates', 'An approximate federal tax withholding estimate shows likely take-home pay.'],
      ['Nothing uploaded', 'All wage math happens in your browser — no uploads, no account, no tracking.']
    ],
    steps: [
      'Enter your hourly wage and typical hours worked per week.',
      'Add average overtime hours per week if you regularly work beyond 40 hours.',
      'Review the gross annual, monthly and weekly breakdown.',
      'Check the estimated federal withholding and take-home pay.'
    ],
    faqs: [
      ['Is the overtime rate always 1.5x?', 'Under US federal rules, non-exempt employees earn 1.5x for hours over 40 in a workweek. Some states and contracts differ — confirm your specific arrangement.'],
      ['Does this include state tax?', 'No. It estimates federal withholding only. State tax, FICA, health insurance and 401(k) contributions vary by state and employer.'],
      ['Is my wage data uploaded?', 'No. The calculation runs entirely in your browser tab and nothing is sent to a server.'],
      ['Can I use this for salary negotiations?', 'Yes. It gives you a clear annual gross figure to reference, but always confirm the final offer in writing with your employer.']
    ]
  },

  'vat-calculator': {
    tagline: 'Calculate VAT-inclusive and VAT-exclusive prices for UK and EU countries.',
    intro: [
      'Value Added Tax (VAT) is charged at different rates across the UK and EU, and whether your price already includes VAT changes the math entirely. This calculator handles both directions so you always know the exact pre-VAT amount, the VAT portion, and the final total.',
      'Pick a country, choose VAT-inclusive or VAT-exclusive mode, enter an amount, and read the breakdown instantly. Use the currency selector for GBP, EUR, USD, CAD, or AUD, and set a custom VAT rate if you need one. Everything runs locally in your browser — no purchase details are ever uploaded.'
    ],
    features: [
      ['UK and EU rates', 'Standard VAT rates for United Kingdom, Germany, France, Italy, Spain, Netherlands, Belgium, Austria, Sweden, Denmark, and Poland.'],
      ['VAT-inclusive or exclusive', 'Add VAT on top of an amount, or work backward from a total that already includes VAT to reveal the tax portion.'],
      ['Custom rate override', 'Enter any VAT rate instead of the country default for special or reduced-rate goods.'],
      ['Currency selector', 'Format amounts in GBP, EUR, USD, CAD, or AUD with Intl.NumberFormat; your choice is remembered in your browser.'],
      ['Copy, CSV, print', 'Copy the result, export it as CSV, or print a clean one-page breakdown in one click.'],
      ['Nothing uploaded', 'All calculations run in your browser — no uploads, no account, no tracking.']
    ],
    steps: [
      'Enter the amount and pick your currency.',
      'Select the country (or enter a custom VAT rate).',
      'Choose VAT-inclusive or VAT-exclusive mode.',
      'Read the pre-VAT amount, VAT amount, and gross total.',
      'Copy, export as CSV, or print the result.'
    ],
    faqs: [
      ['Which countries are covered?', 'United Kingdom, Germany, France, Italy, Spain, Netherlands, Belgium, Austria, Sweden, Denmark, and Poland, each with its standard VAT rate, plus a custom-rate option.'],
      ['What is VAT-inclusive vs exclusive?', 'VAT-exclusive means VAT is added to your price. VAT-inclusive means your price already contains VAT and the tool works backward to show the pre-VAT amount and the VAT portion.'],
      ['Can I use a custom VAT rate?', 'Yes. Turn on "Use custom rate" and enter any percentage — useful for reduced-rate goods or rates not shown by default.'],
      ['Are local or reduced rates included?', 'No. This uses standard VAT rates only. Some goods and services carry reduced or zero rates — check your local tax authority for exact rules.'],
      ['Is my amount uploaded?', 'No. The calculation runs entirely in your browser. Nothing is sent to a server.']
    ]
  },

  'us-sales-tax-calculator': {
    tagline: 'Calculate state sales tax for any US state, tax-inclusive or exclusive.',
    intro: [
      'Sales tax varies by state — and whether your price already includes tax or needs it added changes the math entirely. This calculator works for every US state and DC, letting you switch between tax-inclusive and tax-exclusive pricing so you always know the exact total.',
      'Enter an amount, pick your state, and get the tax amount and final total instantly. Everything runs locally in your browser, so no purchase details are ever uploaded.'
    ],
    features: [
      ['All 50 states plus DC', 'Select any US state and the correct sales tax rate is applied.'],
      ['Tax-inclusive or exclusive', 'Choose whether your entered price already includes tax or needs tax added on top.'],
      ['Instant total', 'See the tax amount and the final total side by side as you type.'],
      ['Nothing uploaded', 'All calculations run in your browser — no uploads, no account, no tracking.']
    ],
    steps: [
      'Enter the purchase amount.',
      'Select the US state where the purchase is made.',
      'Toggle tax-inclusive or tax-exclusive pricing if needed.',
      'Read the tax amount and final total.'
    ],
    faqs: [
      ['Does it cover all US states?', 'Yes — all 50 states and Washington, DC, each with its own sales tax rate. States with no sales tax show a 0% rate.'],
      ['What is tax-inclusive vs exclusive?', 'Tax-exclusive means tax is added to your price. Tax-inclusive means your price already contains the tax and the tool works backward to show the tax portion.'],
      ['Are local city taxes included?', 'No. This uses state-level rates only. Some cities and counties add their own local sales tax on top.'],
      ['Is my purchase amount uploaded?', 'No. The calculation runs entirely in your browser. Nothing is sent to a server.']
    ]
  },

  'credit-card-payoff-calculator': {
    tagline: 'Credit card payoff calculator — months to debt-free, total interest, payoff date.',
    intro: [
      'Credit card interest can keep you in debt for years if you only pay the minimum. This payoff calculator shows exactly how many months it will take to clear your balance, how much interest you will pay, and your estimated debt-free date — all based on your balance, APR and monthly payment.',
      'Enter your current balance, annual interest rate (APR) and monthly payment, then see the payoff timeline, total interest cost and a month-by-month amortization table. Everything calculates locally — your card details never leave your device.'
    ],
    features: [
      ['Payoff timeline', 'See the exact number of months to pay off your balance based on your monthly payment.'],
      ['Total interest cost', 'Know exactly how much interest you will pay before you are debt-free.'],
      ['Month-by-month table', 'Review every month\'s payment, interest, principal and remaining balance.'],
      ['Nothing uploaded', 'All calculations run in your browser — no uploads, no account, no tracking.']
    ],
    steps: [
      'Enter your current credit card balance.',
      'Enter your annual interest rate (APR).',
      'Enter your monthly payment amount.',
      'Review the payoff timeline, total interest and amortization table.'
    ],
    faqs: [
      ['What is APR?', 'APR is the annual percentage rate — the yearly interest rate charged on your credit card balance. Divide by 12 for the monthly rate.'],
      ['What if my payment only covers interest?', 'The calculator will warn you if your monthly payment is too low to reduce the principal. Increase your payment to start paying down the balance.'],
      ['Is my card data uploaded?', 'No. The calculation runs entirely in your browser tab. Nothing is sent to a server and nothing is stored.'],
      ['Can I use this for multiple cards?', 'Run the calculator once per card with each card\'s balance and APR, then add the results together.']
    ]
  },

  'age-calculator': {
    tagline: 'Age calculator — years, months, days from birthdate, or days between two dates.',
    intro: [
      'Knowing your exact age in years, months, and days — or the number of days between two dates — is useful for forms, planning, and curiosity. Most age calculators either show a single number or clutter the page with ads. This tool gives you a clean breakdown with no distractions.',
      'Enter a birthdate to see your age in years, months, and days, plus total days lived. Or switch to Date Difference mode to find the exact span between any two dates in days, weeks, months, and years. Everything calculates locally — no dates are uploaded or stored.'
    ],
    features: [
      ['Age in years, months, days', 'See your precise age broken down into years, months, and remaining days.'],
      ['Total days lived', 'View the total number of days from birthdate to today or a custom date.'],
      ['Date difference mode', 'Calculate the span between any two dates in days, weeks, months, and years.'],
      ['Nothing uploaded', 'All calculations run in your browser — no uploads, no account, no tracking.']
    ],
    steps: [
      'Choose Age from Birthdate or Date Difference mode.',
      'Enter the relevant date(s) using the date pickers.',
      'Read the age breakdown or date difference results.',
      'Copy or print the result if needed.'
    ],
    faqs: [
      ['How is age calculated?', 'Age is calculated as full years, then remaining months, then remaining days from your birthdate to the selected date.'],
      ['Can I calculate age for a future date?', 'Yes. Use the "As Of Date" field to see how old you will be on a future date.'],
      ['Is my birthdate uploaded?', 'No. The calculation runs entirely in your browser tab. Nothing is sent to a server.'],
      ['What is Date Difference mode?', 'It calculates the exact number of days, weeks, months, and years between any two dates you choose.']
    ]
  },

  'tip-calculator': {
    tagline: 'Tip calculator — tip amount, total bill, per-person split with quick tip buttons.',
    intro: [
      'Splitting a restaurant bill and figuring out the tip should be simple, but most tip calculators either force you through ads or hide the split math. This tool shows the tip amount, total bill, and per-person cost instantly as you type — with quick buttons for 15%, 18%, 20%, and 25% tipping.',
      'Enter the bill amount, choose your tip percentage, and specify how many people are splitting. See the tip amount, grand total, and per-person breakdown right away. Everything runs locally — no bill amounts are ever uploaded.'
    ],
    features: [
      ['Tip and total', 'See the tip amount and grand total instantly based on your bill and tip percentage.'],
      ['Bill splitter', 'Divide the total between any number of people, with per-person tip and total shown separately.'],
      ['Quick tip buttons', 'One-tap presets for 15%, 18%, 20%, and 25% tipping.'],
      ['Nothing uploaded', 'All calculations run in your browser — no uploads, no account, no tracking.']
    ],
    steps: [
      'Enter the bill amount.',
      'Choose a tip percentage (or use a quick button).',
      'Enter the number of people splitting the bill.',
      'Read the tip, total, and per-person amounts.'
    ],
    faqs: [
      ['What is a standard tip?', 'In the US, 15–20% is standard for restaurant service; 18% is a common default. Adjust based on service quality and local custom.'],
      ['Does the split include tax?', 'The calculator applies the tip percentage to the bill amount you enter. If your bill already includes tax, the tip is calculated on that total.'],
      ['Is my bill amount uploaded?', 'No. The calculation runs entirely in your browser tab. Nothing is sent to a server.'],
      ['Can I split unevenly?', 'This tool splits the total equally. For uneven splits, divide the per-person amount manually.']
    ]
  },

  'us-federal-income-tax-calculator': {
    tagline: 'Estimate 2026 federal income tax, refund or amount owed from IRS brackets.',
    intro: [
      'Federal income tax is calculated in brackets, not as one flat rate on everything you earn. This calculator applies the 2026 tax brackets for Single, Married Filing Jointly, and Head of Household, subtracts the standard deduction (plus the extra amount for age 65+ or blindness), and estimates credits such as the Child Tax Credit — so you see your net federal tax, likely refund, or amount owed.',
      'Enter your annual income, filing status, pre-tax retirement contributions, dependents and any tax already withheld. Everything calculates locally in your browser — your income and personal details are never uploaded or stored. Use it for planning; it is an estimate, not tax advice.'
    ],
    features: [
      ['2026 IRS tax brackets', 'Applies the Single, Married Filing Jointly and Head of Household brackets with the standard deduction for tax year 2026 (filed in 2027).'],
      ['Refund or amount owed', 'Subtracts federal tax already withheld from your net tax, so you know whether to expect a refund or a balance due.'],
      ['Credits and deductions', 'Includes the standard deduction, the 65+/blind addition, Child Tax Credit and credit for other dependents.'],
      ['Bracket breakdown', 'Shows exactly how much income falls into each tax bracket and the tax at each rate.'],
      ['Nothing uploaded', 'All calculations run in your browser — no uploads, no account, no tracking.']
    ],
    steps: [
      'Enter your gross annual income (or convert from monthly, bi-weekly or weekly).',
      'Choose your filing status: Single, Married Filing Jointly, or Head of Household.',
      'Add pre-tax 401(k)/Traditional IRA contributions and any dependents.',
      'Enter federal tax already withheld, then review your net tax, effective rate, and refund or amount owed.'
    ],
    faqs: [
      ['Is this the same as filing my tax return?', 'No. It is an estimate for planning using 2026 brackets and standard rules. Actual tax depends on your full situation — confirm with a tax professional or IRS forms before filing.'],
      ['Are my income details uploaded?', 'No. The calculation runs entirely in your browser tab. Nothing is sent to a server and nothing is stored.'],
      ['Does it include state tax or FICA?', 'No. It estimates federal income tax only. State tax, Social Security and Medicare are not included.'],
      ['What is the effective tax rate?', 'It is your net federal tax divided by your gross income — the average rate you actually pay, which is usually lower than your top (marginal) bracket.']
    ]
  },

  'qr-code-generator': {
    tagline: 'QR codes for links, Wi-Fi, email, SMS, vCards and social profiles, with UTM tracking.',
    intro: [
      'A QR code is only useful if it still works next year. This generator encodes the final destination directly into the pattern, with no redirect through a third-party domain, so a printed code cannot expire because a subscription lapsed.',
      'Create codes for a URL, a Wi-Fi network, an email draft, an SMS, a vCard contact or a social profile. Add UTM campaign tags and strip click-tracking junk so scans are measurable in analytics without making the pattern dense, switch to a contact CSV to batch out vCard codes, pick a platform template with brand colours and a call-to-action frame, then download a PNG for print or an SVG that stays sharp at any scale. Everything is generated locally, so a Wi-Fi password or a customer list never leaves the device.'
    ],
    features: [
      ['Social templates', 'Instagram, WhatsApp, TikTok, YouTube, Facebook, X, LinkedIn, Telegram and Pinterest links with one-click brand colours and matching CTA frames.'],
      ['UTM campaign builder', 'Add source, medium, campaign, term and content tags so scans appear in your analytics instead of showing up as direct traffic.'],
      ['Compact link cleaner', 'Strip fbclid, gclid and other tracking junk before encoding, keeping the QR pattern short and reliable at small print sizes.'],
      ['Contacts CSV to vCards', 'Paste a spreadsheet of people and download one vCard QR per contact, with a ready-made CSV template.'],
      ['Design controls', 'Five code types, gradient fills, five module shapes, three eye styles, a centre logo, frames and PNG or SVG export.'],
      ['Bulk and saved styles', 'Generate hundreds of codes with live progress, or save a design in your browser and swap the link later.']
    ],
    steps: [
      'Pick the code type: URL, Wi-Fi, email, SMS, vCard or Social.',
      'Fill in the destination, or paste a website address and add UTM campaign tags.',
      'Adjust colours, quiet zone, export size and an optional centre logo or CTA frame.',
      'For events or teams, switch to Bulk and paste links or a contacts CSV.',
      'Download the PNG or SVG and scan it with a phone before you print.'
    ],
    faqs: [
      ['Do the QR codes expire?', 'No. The data is encoded directly in the pattern, so there is no redirect service that can shut down or start charging.'],
      ['Can I track how many scans a code gets?', 'QR scans are counted by your analytics when the link carries UTM tags. Add utm_source and utm_medium here, then read the results in Google Analytics or a similar tool. Per-scan counters need a redirect server, which this no-expiry design avoids on purpose.'],
      ['Can I add a logo in the middle?', 'Yes. Keep the logo small relative to the code and test the scan; too much coverage breaks error correction.'],
      ['Does it work offline?', 'Yes. Code generation runs in your browser, and the page works offline once it has loaded.'],
      ['Is my Wi-Fi password or contact list uploaded?', 'No. Passwords, vCards and CSV rows are encoded locally into images and are never sent to a server.']
    ]
  },

  'ev-charging-cost-calculator': {
    tagline: 'Estimate EV charging cost per charge, per month and per year.',
    intro: [
      'Work out how much it costs to charge an electric vehicle at home or at a public charger, with separate electricity rates, charging efficiency and gas-equivalent savings. Everything is calculated in your browser — no uploads, no account.',
      'Enter your EV battery size, target charge level, electricity rate per kWh and charger efficiency to see the cost per charge. Multiply by your monthly driving distance for a per-month and per-year cost estimate, and compare against petrol running costs.'
    ],
    features: [
      ['Home vs public charging', 'Compare charging at home against public fast-charger rates side by side.'],
      ['Per-charge, monthly and yearly cost', 'See cost for a single charge and projected monthly and yearly spending based on your driving distance.'],
      ['Gas-equivalent savings', 'Compare EV charging cost against petrol cost for the same distance to show real savings.'],
      ['Multiple electricity rates', 'Enter peak, off-peak or flat electricity rates and charger efficiency losses.']
    ],
    steps: [
      'Enter your EV battery capacity in kWh and the charge level you want (for example 20% to 80%).',
      'Enter your electricity rate per kWh and the charger efficiency percentage.',
      'Add your monthly driving distance to get monthly and yearly cost estimates.',
      'See the gas-equivalent cost for the same distance and your estimated savings.'
    ],
    faqs: [
      ['Is the calculation done on my device?', 'Yes. All maths runs in your browser. Nothing is uploaded or stored.'],
      ['Does charger efficiency matter?', 'Yes. Some energy is lost as heat during charging, so efficiency affects the real cost per charge.'],
      ['Can I compare with petrol?', 'Yes. Enter your petrol car\'s mileage and fuel price to see the gas-equivalent cost and savings.']
    ]
  },

  'pregnancy-due-date-calculator': {
    tagline: 'Pregnancy due date calculator — LMP, conception date, IVF transfer, trimester breakdown, weekly milestones, days remaining.',
    intro: [
      'Knowing your estimated due date helps you plan prenatal care, maternity leave, and baby preparations with confidence. Most due date calculators either bury the result in ads or skip the trimester detail you actually need. This tool gives you the estimated due date, weeks and days along, trimester date ranges, week-by-week milestones, and a live days-remaining countdown — all in one place.',
      'Enter the first day of your last period (LMP), your conception date, or your IVF transfer date. The calculator uses standard Naegele\'s rule (280 days from LMP) and adjusts for conception and IVF dates. Everything calculates locally in your browser — no dates, no personal details are ever uploaded or stored.'
    ],
    features: [
      ['LMP, conception, or IVF input', 'Calculate from your last period date, conception date, or IVF embryo transfer date — whichever you know.'],
      ['Estimated due date', 'Get your estimated delivery date with weeks and days along, plus the likely delivery week range.'],
      ['Trimester breakdown', 'See clear first, second, and third trimester date ranges so you know which stage you are in.'],
      ['Weekly milestones', 'A week-by-week guide to fetal development and what to expect at each stage of pregnancy.'],
      ['Days remaining countdown', 'A live countdown shows how many days are left until your estimated due date.'],
      ['Nothing uploaded', 'All calculations run in your browser — no uploads, no account, no tracking.']
    ],
    steps: [
      'Choose your input method: Last Period Date (LMP), Conception Date, or IVF Transfer Date.',
      'Enter the relevant date using the date picker.',
      'Read your estimated due date, weeks and days along, and trimester stage.',
      'Scroll through the weekly milestones and watch the days-remaining countdown.'
    ],
    faqs: [
      ['How is the due date calculated?', 'From LMP, the standard Naegele\'s rule adds 280 days (40 weeks) to the first day of your last period. From conception, it adds 266 days. IVF transfer dates are adjusted by embryo age.'],
      ['Is the due date guaranteed?', 'No. Only about 4% of babies are born on their exact due date. Most arrive between 37 and 42 weeks. Your doctor will confirm with ultrasound measurements.'],
      ['Can I use this if I had IVF?', 'Yes. Select IVF Transfer Date and enter your transfer date — the calculator adjusts for the embryo age at transfer (day 3 or day 5/6 blastocyst).'],
      ['Is my data uploaded?', 'No. The calculation runs entirely in your browser tab. Nothing is sent to a server and nothing is stored.'],
      ['Does this work on a phone?', 'Yes. The layout is responsive and Tools Maya can be installed as a web app for quick access.']
    ]
  },

  'unit-converter': {
    tagline: 'Unit converter — length, weight, temperature, volume, area, speed, and time with instant results.',
    intro: [
      'Converting units should not require a dozen browser tabs or an app install. This converter handles length, weight, temperature, volume, area, speed, and time in one place, with results that update as you type. Everything is calculated in your browser — no values are uploaded or stored.',
      'Pick the category, enter your value, choose the input and output units, and read the converted result instantly. Common conversions such as kilometres to miles, Celsius to Fahrenheit, kilograms to pounds, and litres to gallons are all covered.'
    ],
    features: [
      ['Seven unit categories', 'Length, weight, temperature, volume, area, speed, and time — all in one converter.'],
      ['Instant conversion', 'Results update immediately as you type or change units.'],
      ['Common conversions', 'Kilometres to miles, Celsius to Fahrenheit, kilograms to pounds, litres to gallons, and more.'],
      ['Nothing uploaded', 'All calculations run in your browser tab — nothing is uploaded or stored.'],
      ['No sign-up', 'Open and use instantly. No account, no email, no watermark.'],
    ],
    steps: [
      'Choose a unit category (length, weight, temperature, volume, area, speed, or time).',
      'Enter the value you want to convert.',
      'Select the input unit and the output unit.',
      'Read the converted result instantly.',
    ],
    faqs: [
      ['Is the unit converter free?', 'Yes. There is no account, no watermark and no daily limit.'],
      ['Does it upload my values?', 'No. The conversion runs entirely in your browser tab. Nothing is sent to a server.'],
      ['Does it work on a phone?', 'Yes. The layout is responsive and Tools Maya can be installed as a web app.'],
      ['Can I use it offline?', 'Yes. Once loaded, the page works offline as a PWA.'],
      ['How many unit categories are supported?', 'Seven: length, weight, temperature, volume, area, speed, and time.']
    ]
  },

  'bmi-calculator': {
    tagline: 'BMI calculator — adult and child BMI, pregnancy weight-gain ranges, waist risk and trend tracking.',
    intro: [
      'Body Mass Index (BMI) is a quick way to see whether your weight is in a healthy range for your height. This calculator works in metric (kg, cm) or imperial (lb, ft/in), shows your BMI number, your weight category, and the healthy weight range for your height — plus the alternative indices (Ponderal Index and Body Adiposity Index) that some clinicians use alongside it.',
      'It also covers the cases a plain BMI box gets wrong: children and teenagers aged 2 to 19 are scored against CDC-style percentile cut-offs, pregnancy shows the recommended total weight-gain range from pre-pregnancy BMI, and an optional waist measurement adds the risk thresholds that BMI alone misses. Saved results build a local trend chart so you can see direction over weeks.'
    ],
    features: [
      ['Metric and imperial', 'Enter weight in kg or lb and height in cm or ft/in.'],
      ['Adult BMI and category', 'BMI value, weight category and the healthy weight range for your height.'],
      ['Child and teen BMI (2–19)', 'Age and sex-specific percentile screening against CDC-style cut-offs, clearly marked as approximate.'],
      ['Pregnancy weight-gain ranges', 'Recommended total gain for a singleton pregnancy based on pre-pregnancy BMI, shown in kg and lb.'],
      ['Waist-based risk context', 'Optional waist measurement with elevated-risk thresholds for men and women, plus condition risk notes by category.'],
      ['Alternative indices', 'Ponderal Index and Body Adiposity Index calculated next to BMI.'],
      ['Trend tracker', 'Saved results are stored on your device and drawn as a small chart of recent readings.']
    ],
    steps: [
      'Choose metric or imperial at the top.',
      'Pick the mode you need: adult, child and teen, or pregnancy.',
      'Enter weight, height, and age or waist where the mode asks for them.',
      'Read the category, the healthy range, and the explanatory notes.',
      'Save the result to add it to your local trend chart.'
    ],
    faqs: [
      ['Is BMI accurate for everyone?', 'BMI is a screening tool, not a diagnosis. Athletes, older adults, pregnant people and children need different assessments — always consult a health professional.'],
      ['How is child BMI different?', 'Children are compared with other children of the same age and sex using percentile cut-offs, so the same BMI can be healthy at one age and high at another. The tool labels these results as approximate screening only.'],
      ['What weight gain is expected in pregnancy?', 'The tool shows the Institute of Medicine ranges for a singleton pregnancy by pre-pregnancy BMI. Your clinician may give different advice for twins or a specific condition.'],
      ['What is the Body Adiposity Index?', 'BAI estimates body fat from hip circumference and height (hip / height^1.5 − 18) and does not need a weight measurement.'],
      ['Is my data uploaded?', 'No. The calculation runs entirely in your browser tab, and history stays in local storage on your device.'],
      ['Does it work on a phone?', 'Yes. The layout is responsive and Tools Maya can be installed as a web app.']
    ]
  },

  'percentage-calculator': {
    tagline: 'Percentage calculator — percent of, change, difference, fraction, tip and margin, in any currency.',
    intro: [
      'Percentage maths turns up everywhere: a discount at the till, a tip on a restaurant bill, a pay rise, a tax rate, exam marks, or the growth between two months of sales. This calculator puts the six versions people actually need in one tab: what X percent of Y is, increase or decrease by a percentage, the percentage difference between two numbers, a fraction converted to a percentage, a tip and bill split, and a mark-up versus margin breakdown.',
      'Everything runs in your browser tab. Nothing you type is uploaded, and a currency selector (USD, INR, EUR, GBP, CAD, AUD) formats money the way your country does. Every calculation you run can be exported as a CSV for your records.'
    ],
    features: [
      ['Find a percentage of a number', 'Answer questions like "15% of 240" with the working shown.'],
      ['Increase or decrease by percent', 'Add or subtract a percentage from a value — useful for discounts, tax, and raises.'],
      ['Percentage difference', 'Compare two numbers symmetrically with |a-b| / ((a+b)/2) × 100, not just a change from one to the other.'],
      ['Fraction to percentage', 'Turn 3/4 into 75% with the decimal value alongside it.'],
      ['Tip and bill split', 'Pick 10, 15, 18 or 20 percent, choose how many people are paying, and see the tip, total and per-person amount.'],
      ['Mark-up and margin', 'Work out gross profit, margin percent and mark-up percent from cost and revenue — and see why the two percentages differ.'],
      ['Currency and CSV export', 'Format results in six major currencies and download your recent calculations as a CSV file.']
    ],
    steps: [
      'Pick the calculation type at the top: percentage of, increase/decrease, difference, fraction, tip, or mark-up.',
      'Enter your numbers — the result updates as you type.',
      'Choose your currency in the tip and margin modes so totals are formatted correctly.',
      'Read the explanation line under the result to check how the number was reached.',
      'Download the history as a CSV if you need a record of several calculations.'
    ],
    faqs: [
      ['Is the percentage calculator free?', 'Yes. There is no account, no watermark and no daily limit.'],
      ['Does it upload my numbers?', 'No. Every calculation runs in your browser tab. Nothing is sent to a server.'],
      ['What is the difference between percentage change and percentage difference?', 'Percentage change compares a new value to an original value (one direction matters). Percentage difference compares two values symmetrically, dividing by their average.'],
      ['Is mark-up the same as margin?', 'No. Margin is profit divided by revenue, mark-up is profit divided by cost. A 50 percent mark-up is only a 33 percent margin.'],
      ['Does it work on a phone?', 'Yes. The layout is responsive and Tools Maya can be installed as a web app.'],
      ['Can I use it offline?', 'Yes. Once loaded, the page works offline as a PWA.']
    ]
  },

  'pdf-merger': {
    tagline: 'PDF merger — combine PDFs with page ranges, rotation and a table of contents, in your browser.',
    intro: [
      'Merging PDFs should not require uploading your files to a stranger\'s server. This merger combines multiple PDFs into a single document right in your browser tab — no upload, no sign-up, and your files never leave your device.',
      'Beyond a plain join, you can pick exact page ranges per file (like 1-3,5), rotate individual files 90, 180 or 270 degrees, unlock files you know the password for, and optionally add a table-of-contents page that lists every merged file with its page offset. Everything is processed locally, so contracts, invoices and medical records stay private.'
    ],
    features: [
      ['Merge multiple PDFs', 'Combine two or more files into one document in the order you choose.'],
      ['Custom page ranges', 'Select pages per file with ranges such as 1-3,5,8-10 instead of taking whole documents.'],
      ['Page rotation', 'Rotate any source file by 90, 180 or 270 degrees before it is copied into the result.'],
      ['Encrypted PDF handling', 'Enter a password for a protected file and it is unlocked locally — or you get an honest message if the file cannot be opened.'],
      ['Optional table of contents', 'Add a generated contents page listing each merged file and where its pages start.'],
      ['Zero upload', 'All parsing and writing happens in your browser tab — no server storage, no sign-up, no watermark.']
    ],
    steps: [
      'Select the PDF files you want to merge.',
      'Set an optional page range and rotation for each file.',
      'Enter a password for any encrypted file you have permission to open.',
      'Tick "Add table of contents page" if you want a generated contents list.',
      'Merge and download the combined PDF to your device.'
    ],
    faqs: [
      ['Is the PDF merger free?', 'Yes. There is no account, no watermark and no daily limit.'],
      ['Are my PDFs uploaded?', 'No. Everything is processed in your browser — your files never leave your device.'],
      ['Can I merge only some pages of a file?', 'Yes. Type a range such as 1-3,5 and only those pages are copied.'],
      ['Can it open password-protected PDFs?', 'If you know the password, the tool tries to unlock the file locally. Password recovery is not possible — if the file cannot be opened you will see a clear message.'],
      ['Does it keep my PDF bookmarks?', 'The browser PDF library cannot copy outlines, so the tool offers a generated table-of-contents page instead.'],
      ['Does it work on a phone?', 'Yes. The layout is responsive, though very large PDFs merge faster on a desktop.']
    ]
  },

  'password-strength-checker': {
    tagline: 'Password strength checker — entropy, crack time, and safety tips for your passwords.',
    intro: [
      'Not all passwords are equal. This checker measures your password\'s entropy in bits, estimates offline crack time at billions of guesses per second, and gives practical tips to make it stronger — all in your browser, so your password never leaves your device.',
      'Type your password and see an instant strength score with breakdown by length, character variety, and common patterns. No password is stored or transmitted.'
    ],
    features: [
      ['Entropy in bits', 'See how strong your password is measured in bits of entropy.'],
      ['Crack time estimate', 'Estimated time to crack offline at billions of guesses per second.'],
      ['Strength breakdown', 'Score by length, character variety, and common patterns.'],
      ['Safety tips', 'Practical advice to make weak passwords stronger.'],
      ['Nothing uploaded', 'Your password stays in your browser — never sent to a server.'],
    ],
    steps: [
      'Type your password into the field.',
      'Read the strength score and entropy in bits.',
      'Check the crack time estimate.',
      'Follow the tips to improve your password.',
    ],
    faqs: [
      ['Is my password uploaded?', 'No. The check runs entirely in your browser tab. Nothing is sent to a server and nothing is stored.'],
      ['Is the password strength checker free?', 'Yes. There is no account, no watermark and no daily limit.'],
      ['Does it work on a phone?', 'Yes. The layout is responsive and Tools Maya can be installed as a web app.'],
      ['What makes a strong password?', 'Length, randomness, and a mix of character types — avoid common words and patterns.']
    ]
  },

  'word-counter': {
    tagline: 'Word counter — count words, characters and reading time, with readability scores and keyword density.',
    intro: [
      'Whether you are writing an essay, a social media post, or a meta description, knowing your word and character count matters. This counter shows words, characters (with and without spaces), sentences, paragraphs, and estimated reading and speaking time — as you type.',
      'It also grades the text: Flesch Reading Ease, Flesch-Kincaid grade and Gunning Fog tell you how hard it is to read, while a keyword density table breaks down single words and two-word phrases with a stop-word filter. Quick clean-up actions fix double spaces, stray line breaks, smart quotes and duplicate lines, and a word goal with a progress bar tracks longer pieces.'
    ],
    features: [
      ['Live word and character count', 'Words, characters with and without spaces, sentences, paragraphs, reading time and speaking time.'],
      ['Readability scores', 'Flesch Reading Ease, Flesch-Kincaid grade level and Gunning Fog with a plain-English label.'],
      ['Keyword density table', 'Single words and two-word phrases with counts and percentages, plus a stop-word toggle and filter box.'],
      ['Text clean-up actions', 'Remove extra spaces, strip line breaks, convert smart quotes, and delete duplicate lines in one click.'],
      ['Text-to-speech preview', 'Hear the text read aloud using your browser voice, and stop it at any time.'],
      ['Word goal tracker', 'Set a target word count and watch a progress bar fill — the goal is remembered on your device.'],
      ['Nothing uploaded', 'Your text stays in your browser — never sent to a server.']
    ],
    steps: [
      'Type or paste your text into the field.',
      'Read the live word, character, sentence and paragraph counts.',
      'Check the readability scores to see what grade level the text reads at.',
      'Scan the keyword density table and filter for a specific term.',
      'Use the clean-up buttons to normalise spacing, quotes or duplicate lines, and set a word goal if you are drafting.'
    ],
    faqs: [
      ['Is the word counter free?', 'Yes. There is no account, no watermark and no daily limit.'],
      ['Is my text uploaded?', 'No. The count runs entirely in your browser tab. Nothing is sent to a server.'],
      ['What do the readability scores mean?', 'Flesch Reading Ease scores higher for simpler text (60 to 70 is plain English). Flesch-Kincaid and Gunning Fog estimate the school grade needed to understand the text.'],
      ['Does it count spaces?', 'Yes — it shows characters both with and without spaces.'],
      ['Can I check keyword density for SEO?', 'Yes. The keyword table counts single words and two-word phrases and ignores common stop words so the result is useful.'],
      ['Does it work on a phone?', 'Yes. The layout is responsive and Tools Maya can be installed as a web app.']
    ]
  },

  'image-compressor': {
    tagline: 'Image compressor — reduce image file size with quality control, in your browser.',
    intro: [
      'Large images slow down websites and take forever to share. This compressor reduces image file size while you control the quality — all in your browser, so your photos never leave your device.',
      'Select an image, adjust the quality slider, preview the result, and download the compressed file. No upload, no sign-up, and your images stay private.'
    ],
    features: [
      ['Quality control', 'Adjust compression quality with a slider.'],
      ['Preview before download', 'See the compressed image and file size before saving.'],
      ['Local processing', 'All compression happens in your browser — no uploads.'],
      ['No sign-up', 'Open and use instantly. No account required.'],
      ['Download compressed image', 'Save the result to your device.'],
    ],
    steps: [
      'Select an image file to compress.',
      'Adjust the quality slider to your preference.',
      'Preview the compressed image and file size.',
      'Download the compressed image to your device.',
    ],
    faqs: [
      ['Is the image compressor free?', 'Yes. There is no account, no watermark and no daily limit.'],
      ['Are my images uploaded?', 'No. Everything is processed in your browser — your images never leave your device.'],
      ['Does it work on a phone?', 'Yes. The layout is responsive and Tools Maya can be installed as a web app.'],
      ['What formats are supported?', 'Common image formats such as JPEG, PNG, and WebP.']
    ]
  },

  'mortgage-calculator': {
    tagline: 'Mortgage calculator — monthly payment, amortization schedule, total interest, plus bi-weekly, affordability, rent-vs-buy, DTI and refi break-even.',
    intro: [
      'Buying a home is a big decision, and knowing your monthly payment matters. This mortgage calculator shows your principal and interest payment, total interest over the loan term, and a month-by-month amortization schedule — all in your browser, with no personal data uploaded.',
      'Enter the home price, down payment, interest rate, and loan term. Add property tax, insurance, HOA and PMI, then model extra payments, bi-weekly acceleration, affordability from your income, rent-vs-buy over a chosen horizon, your debt-to-income ratio, and a refinance break-even analysis. Everything recalculates instantly as you type.'
    ],
    features: [
      ['Monthly payment', 'See your principal and interest payment per month, plus tax, insurance, HOA and PMI in one total outflow.'],
      ['Total interest', 'View the total interest paid over the full loan term, and how much extra payments save.'],
      ['Amortization schedule', 'See how each payment splits between principal and interest, monthly or yearly.'],
      ['Extra payments', 'Model the effect of extra principal payments on your loan term and total interest.'],
      ['Bi-weekly payments', 'Pay half the monthly amount every two weeks (13 full payments per year) to shorten the term and reduce interest.'],
      ['Affordability calculator', 'Find the maximum home price you can afford from gross income, assuming a 28% housing ratio and 20% down.'],
      ['Rent vs. Buy comparison', 'Compare total rent paid versus buying cost and equity build-up over your chosen horizon.'],
      ['DTI ratio analyzer', 'Check front-end (housing) and back-end (total) debt-to-income ratios against common lender limits.'],
      ['Refinance break-even analysis', 'Calculate how many months it takes to recover closing costs from a lower payment at a new rate and term.'],
      ['Nothing uploaded', 'All calculations run in your browser tab — nothing is uploaded or stored.']
    ],
    steps: [
      'Enter the home price, down payment, interest rate and loan term.',
      'Add property tax, insurance, HOA, PMI rate and any extra monthly or yearly payment.',
      'Read the monthly payment, total interest, payoff date and amortization schedule.',
      'Use the affordability, rent-vs-buy, DTI and refinance break-even sections for deeper analysis.',
      'Export the schedule to CSV or copy the result link to save your scenario.'
    ],
    faqs: [
      ['Is the mortgage calculator free?', 'Yes. There is no account, no watermark and no daily limit.'],
      ['Is my financial data uploaded?', 'No. The calculation runs entirely in your browser tab. Nothing is sent to a server.'],
      ['Does it include taxes and insurance?', 'Yes. You can add property tax, home insurance, HOA fees and PMI to see the full monthly outflow.'],
      ['Can I model extra payments?', 'Yes. Enter extra monthly and yearly principal payments to see the shorter term and interest saved.'],
      ['What are bi-weekly payments?', 'You pay half the monthly amount every two weeks, which equals 13 full payments per year instead of 12, shortening the loan and saving interest.'],
      ['How does affordability work?', 'It finds the maximum home price you can afford based on gross income, assuming housing costs stay at or below 28% of monthly income with 20% down.'],
      ['How is DTI calculated?', 'Front-end DTI compares your housing outflow to gross income; back-end DTI adds other monthly debts. Lenders commonly look for 28% front-end and 36% back-end or lower.'],
      ['What is refinance break-even?', 'It divides your closing costs by the monthly payment savings at a new rate and term, telling you how many months until the refinance pays for itself.']
    ]
  },
  'car-insurance-calculator': {
    tagline: "Car Insurance Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Car Insurance Calculator helps you make smarter money decisions without handing your numbers to a third party. Enter your own figures and get instant totals, schedules, and trade-offs — all calculated locally in your browser.",
      "No sign-up, no quote forms, and no data uploaded. Whether you are comparing loan offers, planning tax, or estimating monthly payments, everything stays on your device and nothing is stored on a server."
    ],
    features: [

    ],
    steps: [
      "Open Car Insurance Calculator and start from the default values.",
      "Enter your own amounts, rates, or dates from your statement or bill.",
      "Change one variable at a time to see how the result moves.",
      "Read the breakdown, not just the headline figure.",
      "Copy or print the result for your records."
    ],
    faqs: [

    ]
  },
  'refinance-calculator': {
    tagline: "Refinance Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Refinance Calculator helps you make smarter money decisions without handing your numbers to a third party. Enter your own figures and get instant totals, schedules, and trade-offs — all calculated locally in your browser.",
      "No sign-up, no quote forms, and no data uploaded. Whether you are comparing loan offers, planning tax, or estimating monthly payments, everything stays on your device and nothing is stored on a server."
    ],
    features: [

    ],
    steps: [
      "Open Refinance Calculator and start from the default values.",
      "Enter your own amounts, rates, or dates from your statement or bill.",
      "Change one variable at a time to see how the result moves.",
      "Read the breakdown, not just the headline figure.",
      "Copy or print the result for your records."
    ],
    faqs: [

    ]
  },
  'personal-loan-calculator': {
    tagline: "Personal Loan Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Personal Loan Calculator helps you make smarter money decisions without handing your numbers to a third party. Enter your own figures and get instant totals, schedules, and trade-offs — all calculated locally in your browser.",
      "No sign-up, no quote forms, and no data uploaded. Whether you are comparing loan offers, planning tax, or estimating monthly payments, everything stays on your device and nothing is stored on a server."
    ],
    features: [

    ],
    steps: [
      "Open Personal Loan Calculator and start from the default values.",
      "Enter your own amounts, rates, or dates from your statement or bill.",
      "Change one variable at a time to see how the result moves.",
      "Read the breakdown, not just the headline figure.",
      "Copy or print the result for your records."
    ],
    faqs: [

    ]
  },
  'debt-consolidation-calculator': {
    tagline: "Debt Consolidation Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Debt Consolidation Calculator helps you make smarter money decisions without handing your numbers to a third party. Enter your own figures and get instant totals, schedules, and trade-offs — all calculated locally in your browser.",
      "No sign-up, no quote forms, and no data uploaded. Whether you are comparing loan offers, planning tax, or estimating monthly payments, everything stays on your device and nothing is stored on a server."
    ],
    features: [

    ],
    steps: [
      "Open Debt Consolidation Calculator and start from the default values.",
      "Enter your own amounts, rates, or dates from your statement or bill.",
      "Change one variable at a time to see how the result moves.",
      "Read the breakdown, not just the headline figure.",
      "Copy or print the result for your records."
    ],
    faqs: [

    ]
  },
  'emi-calculator': {
    tagline: "Loan EMI Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Loan EMI Calculator is a focused, no-nonsense utility for a task that should not need an app install or an account. Enter your values, read the answer, and copy it where you need it — all on your device.",
      "Everything is calculated locally in your browser, so you can try as many variations as you like without worrying about privacy. No values are uploaded or stored anywhere."
    ],
    features: [

    ],
    steps: [
      "Open Loan EMI Calculator; there is nothing to install and no sign-up.",
      "Type the numbers, dates, or text from your own case.",
      "Adjust units, precision, or mode until the output matches what you need.",
      "Read the result and the explanation so you can double-check it.",
      "Copy or save the result for later use."
    ],
    faqs: [

    ]
  },
  'jwt-decoder': {
    tagline: "JWT Decoder & Inspector — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "JWT Decoder & Inspector handles a task that should take seconds. Paste your input, read the result, and copy it back into your work — no sign-up wall, no upload step, and no queue.",
      "The processing runs in your browser with JavaScript. There is no upload endpoint and no account, so sensitive text, tokens, or values never leave your device."
    ],
    features: [

    ],
    steps: [
      "Open JWT Decoder & Inspector and paste the text, token, or value you are working with.",
      "Choose the format, algorithm, or output style that matches your target system.",
      "Read the output live as it updates while you type.",
      "Copy the result using the copy control to avoid transcription errors.",
      "Test an edge case such as empty or malformed input to see how errors are reported."
    ],
    faqs: [

    ]
  },
  'json-formatter': {
    tagline: "JSON Formatter & Validator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "JSON Formatter & Validator handles a task that should take seconds. Paste your input, read the result, and copy it back into your work — no sign-up wall, no upload step, and no queue.",
      "The processing runs in your browser with JavaScript. There is no upload endpoint and no account, so sensitive text, tokens, or values never leave your device."
    ],
    features: [

    ],
    steps: [
      "Open JSON Formatter & Validator and paste the text, token, or value you are working with.",
      "Choose the format, algorithm, or output style that matches your target system.",
      "Read the output live as it updates while you type.",
      "Copy the result using the copy control to avoid transcription errors.",
      "Test an edge case such as empty or malformed input to see how errors are reported."
    ],
    faqs: [

    ]
  },
  'unixtimestamp': {
    tagline: "Unix Timestamp Converter — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Unix Timestamp Converter handles a task that should take seconds. Paste your input, read the result, and copy it back into your work — no sign-up wall, no upload step, and no queue.",
      "The processing runs in your browser with JavaScript. There is no upload endpoint and no account, so sensitive text, tokens, or values never leave your device."
    ],
    features: [

    ],
    steps: [
      "Open Unix Timestamp Converter and paste the text, token, or value you are working with.",
      "Choose the format, algorithm, or output style that matches your target system.",
      "Read the output live as it updates while you type.",
      "Copy the result using the copy control to avoid transcription errors.",
      "Test an edge case such as empty or malformed input to see how errors are reported."
    ],
    faqs: [

    ]
  },
  'case-converter': {
    tagline: "Case Converter — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Case Converter handles a task that should take seconds. Paste your input, read the result, and copy it back into your work — no sign-up wall, no upload step, and no queue.",
      "The processing runs in your browser with JavaScript. There is no upload endpoint and no account, so sensitive text, tokens, or values never leave your device."
    ],
    features: [

    ],
    steps: [
      "Open Case Converter and paste the text, token, or value you are working with.",
      "Choose the format, algorithm, or output style that matches your target system.",
      "Read the output live as it updates while you type.",
      "Copy the result using the copy control to avoid transcription errors.",
      "Test an edge case such as empty or malformed input to see how errors are reported."
    ],
    faqs: [

    ]
  },
  'url-encoder': {
    tagline: "URL Encoder & Decoder — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "URL Encoder & Decoder handles a task that should take seconds. Paste your input, read the result, and copy it back into your work — no sign-up wall, no upload step, and no queue.",
      "The processing runs in your browser with JavaScript. There is no upload endpoint and no account, so sensitive text, tokens, or values never leave your device."
    ],
    features: [

    ],
    steps: [
      "Open URL Encoder & Decoder and paste the text, token, or value you are working with.",
      "Choose the format, algorithm, or output style that matches your target system.",
      "Read the output live as it updates while you type.",
      "Copy the result using the copy control to avoid transcription errors.",
      "Test an edge case such as empty or malformed input to see how errors are reported."
    ],
    faqs: [

    ]
  },
  'base64': {
    tagline: "Base64 Encode & Decode — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Base64 Encode & Decode handles a task that should take seconds. Paste your input, read the result, and copy it back into your work — no sign-up wall, no upload step, and no queue.",
      "The processing runs in your browser with JavaScript. There is no upload endpoint and no account, so sensitive text, tokens, or values never leave your device."
    ],
    features: [

    ],
    steps: [
      "Open Base64 Encode & Decode and paste the text, token, or value you are working with.",
      "Choose the format, algorithm, or output style that matches your target system.",
      "Read the output live as it updates while you type.",
      "Copy the result using the copy control to avoid transcription errors.",
      "Test an edge case such as empty or malformed input to see how errors are reported."
    ],
    faqs: [

    ]
  },
  'color-contrast': {
    tagline: "Color Contrast Checker — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Color Contrast Checker handles a task that should take seconds. Paste your input, read the result, and copy it back into your work — no sign-up wall, no upload step, and no queue.",
      "The processing runs in your browser with JavaScript. There is no upload endpoint and no account, so sensitive text, tokens, or values never leave your device."
    ],
    features: [

    ],
    steps: [
      "Open Color Contrast Checker and paste the text, token, or value you are working with.",
      "Choose the format, algorithm, or output style that matches your target system.",
      "Read the output live as it updates while you type.",
      "Copy the result using the copy control to avoid transcription errors.",
      "Test an edge case such as empty or malformed input to see how errors are reported."
    ],
    faqs: [

    ]
  },
  'meta-tags': {
    tagline: "Meta Tag Generator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Meta Tag Generator handles a task that should take seconds. Paste your input, read the result, and copy it back into your work — no sign-up wall, no upload step, and no queue.",
      "The processing runs in your browser with JavaScript. There is no upload endpoint and no account, so sensitive text, tokens, or values never leave your device."
    ],
    features: [

    ],
    steps: [
      "Open Meta Tag Generator and paste the text, token, or value you are working with.",
      "Choose the format, algorithm, or output style that matches your target system.",
      "Read the output live as it updates while you type.",
      "Copy the result using the copy control to avoid transcription errors.",
      "Test an edge case such as empty or malformed input to see how errors are reported."
    ],
    faqs: [

    ]
  },
  'robots-txt': {
    tagline: "Robots.txt Generator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Robots.txt Generator handles a task that should take seconds. Paste your input, read the result, and copy it back into your work — no sign-up wall, no upload step, and no queue.",
      "The processing runs in your browser with JavaScript. There is no upload endpoint and no account, so sensitive text, tokens, or values never leave your device."
    ],
    features: [

    ],
    steps: [
      "Open Robots.txt Generator and paste the text, token, or value you are working with.",
      "Choose the format, algorithm, or output style that matches your target system.",
      "Read the output live as it updates while you type.",
      "Copy the result using the copy control to avoid transcription errors.",
      "Test an edge case such as empty or malformed input to see how errors are reported."
    ],
    faqs: [

    ]
  },
  'uuid': {
    tagline: "UUID Generator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "UUID Generator handles a task that should take seconds. Paste your input, read the result, and copy it back into your work — no sign-up wall, no upload step, and no queue.",
      "The processing runs in your browser with JavaScript. There is no upload endpoint and no account, so sensitive text, tokens, or values never leave your device."
    ],
    features: [

    ],
    steps: [
      "Open UUID Generator and paste the text, token, or value you are working with.",
      "Choose the format, algorithm, or output style that matches your target system.",
      "Read the output live as it updates while you type.",
      "Copy the result using the copy control to avoid transcription errors.",
      "Test an edge case such as empty or malformed input to see how errors are reported."
    ],
    faqs: [

    ]
  },
  'http-request-tester': {
    tagline: "Test APIs in your browser with auth, GraphQL, environments and history — no account.",
    intro: [
      "HTTP Request Tester is a lightweight, browser-based API client for developers who need to fire a request and inspect the response without installing a desktop app or creating an account. Pick a method (GET, POST, PUT, PATCH, DELETE, HEAD or OPTIONS), set the URL, add query params, headers and a body, then send — the response comes back with status, time, size, pretty-printed JSON/XML, a table view, raw headers and a hex preview.",
      "Unlike hosted API tools, everything runs 100% client-side. Your endpoints, tokens and payloads stay in your browser; request history and collections are saved only in localStorage on your device. It also supports environments with {{variables}}, auth helpers (Bearer, Basic, API key, OAuth 2.0 access token), a GraphQL query editor, and one-click cURL export so you can hand a reproducible command to a teammate or CI script. Note: cross-origin calls are subject to the target server's CORS policy, which is a browser security rule, not a tool limitation."
    ],
    features: [
      ["Every HTTP method, real responses", "Send GET, POST, PUT, PATCH, DELETE, HEAD and OPTIONS requests with custom headers, query params and a body. See status code, latency, response size and content type at a glance."],
      ["Auth built in (including OAuth 2.0 token)", "Attach Bearer tokens, Basic auth credentials, API keys (header or query) or an OAuth 2.0 access token you already obtained — no manual header typing."],
      ["GraphQL query editor", "Write a GraphQL query and JSON variables, then apply them as a ready-to-send POST body. Great for quick schema pokes and debugging resolvers."],
      ["Environments & {{variables}}", "Define variables like {{baseUrl}} or {{token}} per environment (Default, Staging, Production) and reuse them across URL, headers and body without copy-paste."],
      ["Response visualizer", "Inspect responses as pretty JSON/XML, raw text, a flattened table (perfect for JSON arrays), response headers, or a hex preview for binary-ish payloads."],
      ["History, collections & cURL", "Every request is saved to local history; pin important ones into named collections. Export any request as a ready-to-run cURL command."]
    ],
    steps: [
      "Enter the request URL (you can use {{variables}} like {{baseUrl}}/users) and pick the HTTP method.",
      "Open Params, Headers, Auth or Body to add query params, custom headers, a Bearer/Basic/API key/OAuth token, and a JSON or form body.",
      "For GraphQL, switch to the GraphQL tab, write your query and variables, then click Apply to request body.",
      "Press Send and inspect the response in Pretty, Raw, Table, Headers or Hex view; copy the body or export as cURL.",
      "Save the request to a collection and switch environments to replay it against staging or production with different {{variables}}."
    ],
    faqs: [
      ["Is my API token or data uploaded anywhere?", "No. The request goes directly from your browser to the endpoint you enter. Tokens, headers, history and collections are stored only in your browser localStorage on this device."],
      ["Why do I get a CORS or network error?", "Browsers block cross-origin requests when the target server does not send CORS headers. That is a server-side policy, not a bug in the tool. Public CORS-friendly APIs (like jsonplaceholder.typicode.com) work instantly; for locked-down APIs use a server-side proxy or run the call from your backend."],
      ["Does it support OAuth 2.0?", "Yes for the common case: paste an OAuth 2.0 access token you already have and it is sent as a Bearer token. Full OAuth redirect/token-exchange flows require a server callback, so they are outside a 100% client-side tool."],
      ["Can I test GraphQL endpoints?", "Yes. Use the GraphQL tab to write a query and variables, then apply it — the tool builds the {query, variables} JSON body and sends a POST for you."],
      ["What are environments and variables?", "Environments let you keep sets of values (like baseUrl or token). Reference them as {{name}} anywhere in the URL, headers or body and switch environments to retarget the same request."],
      ["Can I replay or share a request?", "Yes. Every send is logged to local History, and you can save named requests into Collections. Use Copy as cURL to share an exact, runnable command with teammates."]
    ]
  },
  'emergency-fund-calculator': {
    tagline: "Emergency Fund Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Emergency Fund Calculator helps you make smarter money decisions without handing your numbers to a third party. Enter your own figures and get instant totals, schedules, and trade-offs — all calculated locally in your browser.",
      "No sign-up, no quote forms, and no data uploaded. Whether you are comparing loan offers, planning tax, or estimating monthly payments, everything stays on your device and nothing is stored on a server."
    ],
    features: [

    ],
    steps: [
      "Open Emergency Fund Calculator and start from the default values.",
      "Enter your own amounts, rates, or dates from your statement or bill.",
      "Change one variable at a time to see how the result moves.",
      "Read the breakdown, not just the headline figure.",
      "Copy or print the result for your records."
    ],
    faqs: [

    ]
  },
  'net-worth-calculator': {
    tagline: "Net Worth Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Net Worth Calculator helps you make smarter money decisions without handing your numbers to a third party. Enter your own figures and get instant totals, schedules, and trade-offs — all calculated locally in your browser.",
      "No sign-up, no quote forms, and no data uploaded. Whether you are comparing loan offers, planning tax, or estimating monthly payments, everything stays on your device and nothing is stored on a server."
    ],
    features: [

    ],
    steps: [
      "Open Net Worth Calculator and start from the default values.",
      "Enter your own amounts, rates, or dates from your statement or bill.",
      "Change one variable at a time to see how the result moves.",
      "Read the breakdown, not just the headline figure.",
      "Copy or print the result for your records."
    ],
    faqs: [

    ]
  },
  'savings-goal-calculator': {
    tagline: "Savings Goal Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Savings Goal Calculator helps you plan a savings target without handing your numbers to a third party. Enter your target amount, current savings, monthly contribution and expected return, and get an instant projection — how many months to reach the goal, the estimated completion date, and the balance in today's purchasing power after inflation. Everything is calculated locally in your browser.",
      "No sign-up, no quote forms, and no data is uploaded. Whether you are saving for an emergency fund, a down payment, or a major purchase, all inputs and results stay on your device. Pick your currency (USD, INR, EUR, GBP, CAD or AUD), switch to reverse mode to find the required monthly contribution for a target date, and export the year-by-year breakdown as CSV."
    ],
    features: [
      ["Target, savings, contribution and return", "Target amount, current savings, monthly contribution, expected annual return and target date — all adjustable with instant recalculation."],
      ["Inflation adjustment", "Enter an inflation rate to see the real purchasing power of your future balance in today's money."],
      ["Year-by-year breakdown", "Contributions, interest earned, balance and inflation-adjusted value for every year."],
      ["Growth chart", "Interactive canvas chart showing contributions, interest earned and total balance over time."],
      ["Reverse calculation mode", "Enter a target date and get the required monthly contribution automatically."],
      ["Currency selector", "USD, INR, EUR, GBP, CAD and AUD with local number formatting, remembered in your browser."]
    ],
    steps: [
      "Open Savings Goal Calculator and choose your currency (USD, INR, EUR, GBP, CAD or AUD).",
      "Enter your target amount, current savings, monthly contribution, expected annual return and target date.",
      "Switch to reverse mode if you know your target date — the tool calculates the required monthly contribution for you.",
      "Read the year-by-year breakdown and growth chart, not just the headline figure.",
      "Copy the result link, export the CSV breakdown, or print the page for your records."
    ],
    faqs: [
      ["Is Savings Goal Calculator really free?", "Yes. There is no account, no watermark and no daily limit."],
      ["Does Savings Goal Calculator upload my data?", "No. The tool runs in your browser and does not send your inputs to a Tools Maya server."],
      ["Does Savings Goal Calculator work on a phone?", "Yes. The layout is responsive and Tools Maya can be installed as a web app."],
      ["What does reverse calculation mode do?", "Enter a target date and the tool calculates the required monthly contribution needed to reach your goal by that date."],
      ["How is the inflation-adjusted value calculated?", "The projected balance is divided by (1 + inflation rate) raised to the number of years, showing purchasing power in today's money."],
      ["Can I export the results?", "Yes. Copy a result link to share your inputs, export the year-by-year breakdown as CSV, or print the page."],
      ["Which currencies are supported?", "US Dollar (USD), Indian Rupee (INR), Euro (EUR), British Pound (GBP), Canadian Dollar (CAD) and Australian Dollar (AUD); your choice is saved in your browser."]
    ]
  },
  'us-capital-gains-tax-calculator': {
    tagline: "US Capital Gains Tax Calculator 2026-27 — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "US Capital Gains Tax Calculator 2026-27 helps you make smarter money decisions without handing your numbers to a third party. Enter your own figures and get instant totals, schedules, and trade-offs — all calculated locally in your browser.",
      "No sign-up, no quote forms, and no data uploaded. Whether you are comparing loan offers, planning tax, or estimating monthly payments, everything stays on your device and nothing is stored on a server."
    ],
    features: [

    ],
    steps: [
      "Open US Capital Gains Tax Calculator 2026-27 and start from the default values.",
      "Enter your own amounts, rates, or dates from your statement or bill.",
      "Change one variable at a time to see how the result moves.",
      "Read the breakdown, not just the headline figure.",
      "Copy or print the result for your records."
    ],
    faqs: [

    ]
  },
  'us-self-employment-tax-calculator': {
    tagline: "Calculate 2026 self-employment tax by state and filing status in one screen.",
    intro: [
      "US Self-Employment Tax Calculator 2026 converts a freelance or 1099 profit into the number that actually matters: the total tax you owe and the quarterly payment that keeps the IRS happy. It runs the full Schedule SE maths — 92.35% of net earnings, 12.4% Social Security up to the 184,500 wage base, 2.9% Medicare and the 0.9% Additional Medicare Tax — and then carries the 50% SE tax deduction into a federal income tax estimate with an optional 20% QBI (Section 199A) deduction.",
      "The 2026 upgrade makes the estimate far more realistic. A filing status switcher covers Single, Married Filing Jointly, Married Filing Separately and Head of Household, each with its own bracket table and Additional Medicare threshold, so the extra 0.9% is not calculated against the wrong income level. A state selector for all 50 states and Washington DC adds state income tax plus the state disability or paid-leave premium where one exists, including California SDI, Washington PFML, Massachusetts PFML, New York PFL, New Jersey TDI/FLI, Colorado FAMLI, Oregon Paid Leave, Maryland FAMLI, Minnesota Paid Leave and Rhode Island TDI. Every rate is editable and only your last selected state is remembered, locally on your device."
    ],
    features: [
      ["State self-employment tax integration", "Pick your state and the tool applies a typical effective state income tax rate plus any employee-side disability or paid-leave premium, such as California SDI at 1.2% or Washington PFML. The premium appears as its own row so you can see exactly what the program costs you."],
      ["All four filing statuses", "Single, Married Filing Jointly, Married Filing Separately and Head of Household each use the correct 2026 bracket table, standard deduction and 0.9% Additional Medicare threshold — 125,000 for MFS, 200,000 for Single and HOH, 250,000 for MFJ."],
      ["Full Schedule SE breakdown", "Net profit, taxable SE earnings at 92.35%, Social Security, Medicare, Additional Medicare and the total SE tax are listed line by line instead of hidden inside one number."],
      ["W-2 wage base offset", "If you already paid Social Security through a day job, enter those wages and the calculator only charges the remaining wage base, avoiding double taxation for side-hustlers."],
      ["Deductions applied in the right order", "The 50% SE tax deduction and the 20% QBI estimate reduce taxable income before federal tax is computed, with a checkbox to switch QBI off if you do not qualify."],
      ["Quarterly payments and copyable summary", "See the Q1-Q4 2026 IRS due dates with the equal payment for each, then copy a plain-text summary for your records, a CPA call or a spouse."]
    ],
    steps: [
      "Enter gross 1099 income, deductible business expenses and any W-2 wages you already earned this year.",
      "Choose your filing status, then pick your state so the state income tax rate and any disability or paid-leave premium fill in automatically.",
      "Override the state rate or premium if your situation differs, and untick the QBI box if the Section 199A deduction does not apply to you.",
      "Read the breakdown: Schedule SE, federal income tax, state income tax, state disability, total tax and effective rate.",
      "Copy the summary or note the quarterly amount and pay it on the April 15, June 15, September 15 and January 15 due dates."
    ],
    faqs: [
      ["How is self-employment tax calculated for 2026?", "Take net self-employment profit, multiply by 92.35%, then apply 12.4% Social Security up to the Social Security wage base and 2.9% Medicare on all of it. Add 0.9% Additional Medicare above your filing-status threshold. The tool does all four steps and shows each line separately."],
      ["Does it include state income tax and state disability?", "Yes. Choose one of the 50 states or DC and the calculator fills in a typical 2026 state income tax rate plus any employee-side disability or paid-leave premium, including California SDI, Washington PFML, Massachusetts PFML, New York PFL, New Jersey TDI/FLI, Colorado FAMLI, Oregon Paid Leave, Maryland FAMLI, Minnesota Paid Leave, Maine Paid Family Leave, Delaware Paid Leave and Rhode Island TDI. You can edit every percentage."],
      ["Why does filing status change my tax?", "Filing status changes the income tax brackets, the standard deduction and the 0.9% Additional Medicare threshold. Married Filing Separately, for example, hits the additional Medicare tax at 125,000 of combined wages instead of 250,000, which can be a real surprise for two-income couples."],
      ["What if I already paid Social Security through a W-2 job?", "Enter those W-2 wages in the optional field. The calculator subtracts them from the 184,500 Social Security wage base first, so you pay the 12.4% only on what is left instead of paying twice."],
      ["Is the 20% QBI deduction exact?", "It is a planning estimate. Real Section 199A limits depend on taxable income, qualified business income, W-2 wages and property, and some service businesses phase out at higher incomes. Use the checkbox to model both scenarios and confirm with a tax professional."],
      ["Does this tool send my income anywhere?", "No. Every calculation runs in your browser, nothing is uploaded and no account is needed. The only thing saved is your last selected state, stored locally on your device."]
    ]
  },
  'us-rent-vs-buy-calculator': {
    tagline: "Compare renting vs buying a US home with real state tax and insurance defaults.",
    intro: [
      "US Rent vs Buy Calculator answers the most expensive question in personal finance: should you rent or buy? It models both paths side by side for up to 30 years, then shows which one leaves you with more net wealth, exactly when buying breaks even, and how the answer changes if you move sooner than planned.",
      "The 2026 upgrade adds location-aware defaults for all 50 states and Washington DC. Pick a state and it fills in the average effective property tax rate, typical homeowners insurance cost and local rent growth, so the numbers reflect where you actually live instead of national averages. A sensitivity grid, alternative investment benchmarks and a downloadable year-by-year amortization schedule let you stress-test the decision the way a financial planner would — all calculated locally in your browser."
    ],
    features: [
      ["State-based defaults", "Select any US state and the tool pre-fills average property tax, home insurance and rent growth. Texas and New Jersey show very different maths from California or Hawaii."],
      ["Buy vs rent net wealth", "Both scenarios run for 1 to 30 years, including mortgage principal and interest, taxes, insurance, HOA, maintenance, 6% selling costs and the investment growth of every dollar a renter saves."],
      ["Selling timeline sensitivity", "A dedicated table shows the outcome if you sell in year 3, 5, 7, 15, 20 or 30, because moving early is where most buy-versus-rent projections fail."],
      ["Appreciation vs return grid", "A colour-coded matrix swings home appreciation and investment returns by 1%, 2% or 3% at once, revealing how fragile or robust the answer is."],
      ["Real investment benchmarks", "Choose S&P 500, total US market, 60/40 balanced, REITs, investment-grade bonds or high-yield savings instead of one generic stock market rate, then adjust it freely."],
      ["Amortization and cash-flow CSV", "Every year lists home value, loan balance, equity, net worth if sold, the renter portfolio and the monthly gap. Download the schedule as CSV or print it for a lender or spouse."]
    ],
    steps: [
      "Pick your state so property tax, insurance and rent growth start from realistic local averages.",
      "Enter the home price, down payment, mortgage rate and loan term you would actually qualify for.",
      "Add monthly rent, HOA and maintenance, then choose the investment benchmark a renter's savings would be invested in.",
      "Set the planning horizon and the year you would sell, then read the verdict, break-even year and selling-timeline table.",
      "Stress-test the result in the sensitivity grid, and download the year-by-year schedule as CSV or print it."
    ],
    faqs: [
      ["How does the tool calculate buy net wealth?", "It keeps the home value, the remaining mortgage balance and a 6% selling cost up to date every year, then subtracts the loan from the sale proceeds. That is the cash you would walk away with if you sold in that year."],
      ["What does the renter invest in this model?", "A renter invests the down payment and closing costs they did not spend, plus the monthly difference whenever buying costs more than rent. Every contribution compounds at the investment return you choose."],
      ["Where do the state tax and insurance defaults come from?", "They are approximate 2025 statewide averages for effective property tax rate, annual homeowners insurance and rent growth. They are starting points only — replace them with your actual county tax bill and insurance quote for a precise answer."],
      ["Why does buying win in one state and renting in another?", "Property tax, insurance and local appreciation drive most of the difference. High-tax, high-insurance states like Texas, New Jersey and Florida can wipe out the equity advantage of owning even over 30 years."],
      ["Should I include maintenance and HOA in the monthly buy cost?", "Yes. A common mistake is comparing only the mortgage payment to rent. Enter realistic HOA dues plus roughly 1% of home value per year for maintenance, or the buying case will look far better than it is."],
      ["What is a realistic home appreciation rate?", "US home prices have grown about 3-4% a year over the long run, slightly above inflation. Try the sensitivity grid with 2% and 6% to see how much the verdict depends on that single assumption."],
      ["Does the calculator upload my income or loan details?", "No. Every calculation runs inside your browser with JavaScript. Nothing is sent to a server, nothing is stored in an account, and the share link only encodes the numbers in the URL itself."]
    ]
  },
  'us-student-loan-payoff-calculator': {
    tagline: "Free US student loan payoff calculator with extra payments, bi-weekly mode, IDR plans, consolidation, and tax deduction estimate.",
    intro: [
      "The US Student Loan Payoff Calculator shows how fast you can become debt-free and how much interest you can save. Enter your balance, APR, and term to see the standard plan, then add extra monthly payments or switch on bi-weekly payments (26 half-payments = one extra payment per year) to watch the payoff date and total interest drop instantly.",
      "It goes beyond a basic payoff chart: compare a refinance rate, estimate federal Income-Driven Repayment (SAVE, PAYE, IBR) monthly payments and potential forgiveness, combine multiple loans with a weighted-average consolidation rate, and estimate the student loan interest tax deduction (up to $2,500 with AGI phaseout). Everything runs 100% client-side in your browser — no sign-up, no data uploads."
    ],
    features: [
      ["Extra payment & bi-weekly payoff", "See months saved and total interest saved with extra monthly payments or a bi-weekly schedule (one extra payment per year)."],
      ["Refinance comparison", "Enter a new rate to compare total interest against your current loan and quantify refinance savings."],
      ["IDR plan estimator (SAVE/PAYE/IBR)", "Estimate monthly payments and potential forgiveness using AGI, family size, and federal poverty guidelines."],
      ["Multi-loan consolidation", "Combine multiple loans to get a weighted-average rate and the federal-style rate rounded up to 1/8%."],
      ["Tax deduction estimator", "Estimate student loan interest deduction up to $2,500/year with Single/HOH and MFJ AGI phaseout."],
      ["Private & shareable", "Copy a summary or shareable result link; all calculations run locally in your browser."]
    ],
    steps: [
      "Enter your total loan balance, interest rate, remaining term, and any extra monthly payment.",
      "Turn on bi-weekly payments to model one extra payment per year and compare the new payoff time.",
      "Add a refinance rate to see potential interest savings versus your current loan.",
      "Enter AGI and family size to estimate SAVE, PAYE, and IBR monthly payments and possible forgiveness.",
      "Review the tax deduction estimate and add multiple loans to calculate a weighted-average consolidation rate, then copy or share the summary."
    ],
    faqs: [
      ["How does the bi-weekly student loan payment option work?", "Bi-weekly mode treats your payment as 26 half-payments per year, which equals 13 full monthly payments. That one extra payment each year reduces principal faster and lowers total interest."],
      ["Does this calculator support SAVE, PAYE, and IBR plans?", "Yes. It provides planning estimates for SAVE, PAYE, and IBR using your AGI, family size, and federal poverty guidelines. Actual servicer calculations can differ based on loan type, certification, and current regulations."],
      ["How is the student loan consolidation rate calculated?", "The tool computes the weighted average of your loan rates by balance, then shows the federal-style rate rounded up to the nearest 1/8 of a percent. This helps you estimate a Direct Consolidation Loan rate."],
      ["Can I estimate the student loan interest tax deduction?", "Yes. The calculator estimates deductible interest up to $2,500 per year and applies an approximate AGI phaseout (Single/HOH $80k–$95k, MFJ $165k–$195k; MFS generally not eligible). Confirm with a tax professional."],
      ["Is my loan data uploaded or stored?", "No. All calculations run locally in your browser. Tools Maya does not upload your balances, income, or results to a server."],
      ["Is the US Student Loan Payoff Calculator free?", "Yes. It is 100% free to use with no sign-up, no ads, and no paywall."]
    ]
  },
  'tdee-calorie-calculator': {
    tagline: "TDEE & Calorie Macro Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "TDEE & Calorie Macro Calculator is a focused, no-nonsense utility for a task that should not need an app install or an account. Enter your values, read the answer, and copy it where you need it — all on your device.",
      "Everything is calculated locally in your browser, so you can try as many variations as you like without worrying about privacy. No values are uploaded or stored anywhere."
    ],
    features: [
      "BMR via Mifflin-St Jeor, Harris-Benedict (revised) or Katch-McArdle formula — pick the equation that fits your data.",
      "Body fat percentage input for Katch-McArdle lean mass calculation (more accurate for athletic builds).",
      "Metric (kg/cm) and Imperial (lbs/ft) unit toggle with automatic conversion.",
      "Customizable macro ratios (protein / carbs / fat % and grams) — type your own or use a preset.",
      "Goal presets for fat loss (-500 kcal), maintenance, and lean muscle gain (+300 kcal), plus a custom offset.",
      "Per-meal calorie and macro split for 1–8 meals/day.",
      "Macro preset quick buttons: Balanced, High Protein, Low Carb, Keto.",
      "Shareable result link and embeddable iframe widget — send your numbers to anyone.",
    ],
    steps: [
      "Open TDEE & Calorie Macro Calculator — nothing to install, no sign-up, everything runs in your browser.",
      "Enter your sex, age, weight, height, and choose metric or imperial units.",
      "Pick your activity level and a BMR formula (Mifflin-St Jeor is the default).",
      "Choose a goal preset or set a custom calorie offset, then set your macro split and meals per day.",
      "Read BMR, maintenance TDEE, daily target, macro grams, and the per-meal split — then copy or share the result link.",
    ],
    faqs: [
      ["What is TDEE?", "TDEE (Total Daily Energy Expenditure) is the total number of calories you burn in a day, including your resting metabolism (BMR) and daily activity."],
      ["Which BMR formula should I use?", "Mifflin-St Jeor is the most widely used and accurate for most people. Katch-McArdle is better if you know your body fat percentage; Harris-Benedict is the older revised standard."],
      ["Is my data uploaded anywhere?", "No. All calculations run locally in your browser. Nothing is sent to a server and no account is required."],
      ["Can I share my result?", "Yes. Use 'Copy Result Link' to generate a shareable URL that recreates your exact inputs, or embed it with the iframe code."],
      ["Do macro percentages have to add to 100%?", "Not strictly — if they don't, grams are still calculated from your daily target, and a warning appears."],
      ["Is this tool free?", "Yes. It is 100% free with no sign-up, no ads, and no paywall."]
    ]
  },
  'compound-interest-calculator': {
    tagline: "Compound Interest Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Compound Interest Calculator helps you make smarter money decisions without handing your numbers to a third party. Enter your own figures and get instant totals, schedules, and trade-offs — all calculated locally in your browser.",
      "No sign-up, no quote forms, and no data uploaded. Whether you are comparing loan offers, planning tax, or estimating monthly payments, everything stays on your device and nothing is stored on a server."
    ],
    features: [
      "Recurring contributions: monthly, annual, or one-time deposits alongside your initial principal.",
      "Tax rate on gains with after-tax and inflation-adjusted (real) values.",
      "Milestone timeline ($100k / $250k / $500k / $1M) plus custom targets you define.",
      "Side-by-side scenario comparison of two different rates or contribution amounts.",
      "Withdrawal / decumulation phase projection to see how long your money lasts in retirement.",
      "Currency selector (USD, EUR, GBP, INR, CAD, AUD) saved in your browser.",
      "Year-by-year schedule with CSV export.",
      "Shareable result link and embeddable iframe widget.",
    ],
    steps: [
      "Open Compound Interest Calculator — no sign-up, everything calculated in your browser.",
      "Enter your initial principal, regular contribution, interest rate, time horizon, and compounding frequency.",
      "Add an estimated inflation rate and tax on gains to see net, real-world results.",
      "Review the future value, taxes, inflation-adjusted value, milestone years, and year-by-year table.",
      "Export CSV, copy the summary, compare two scenarios side by side, or share the result link.",
    ],
    faqs: [
      ["What is compound interest?", "It's interest earned on both your original principal and the interest already accumulated — so your money grows faster over time."],
      ["Does the calculator account for taxes and inflation?", "Yes. You can enter a tax rate on gains and an inflation rate to see after-tax and inflation-adjusted (real) values."],
      ["Can I compare two scenarios?", "Yes. The side-by-side comparison lets you test two different interest rates or contribution amounts at once."],
      ["Is my financial data uploaded?", "No. All calculations run locally in your browser. Nothing is stored or sent to a server."],
      ["Is this tool free?", "Yes. It is 100% free with no sign-up, no ads, and no paywall."]
    ]
  },
  'us-rmd-calculator': {
    tagline: "US Required Minimum Distribution (RMD) Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "US Required Minimum Distribution (RMD) Calculator helps you make smarter money decisions without handing your numbers to a third party. Enter your own figures and get instant totals, schedules, and trade-offs — all calculated locally in your browser.",
      "No sign-up, no quote forms, and no data uploaded. Whether you are comparing loan offers, planning tax, or estimating monthly payments, everything stays on your device and nothing is stored on a server."
    ],
    features: [
      "Annual RMD from age and prior-year December 31 balance using the IRS Uniform Lifetime Table.",
      "SECURE 2.0 rule: RMDs begin at age 73 (rising to 75 in 2033), no RMD before age 73.",
      "SECURE birth-year boundary checker — exact RMD starting age based on your birth year.",
      "Joint & Last Survivor table when a spouse is the sole beneficiary 10+ years younger.",
      "Multi-account aggregator — combines balances across traditional IRAs and 401(k)s into one RMD.",
      "Inherited IRA 10-year rule guidance and missed-RMD penalty (25%, or 10% if corrected).",
      "Qualified Charitable Distribution (QCD) offset up to $108,000 (2026).",
      "Roth IRA conversion planner — estimated tax due now and year-1 RMD reduction.",
      "Projected 10-year RMD schedule with deadlines.",
      "Shareable result link and embeddable iframe widget.",
    ],
    steps: [
      "Open US Required Minimum Distribution (RMD) Calculator — nothing to install, no sign-up.",
      "Enter your age, prior-year IRA balance, spouse details (if applicable), QCD amount, and birth year.",
      "Add any additional traditional IRA or 401(k) accounts with the multi-account aggregator.",
      "Optionally enter a Roth conversion amount and your marginal tax rate to see tax impact and RMD reduction.",
      "Read your annual RMD, distribution period, deadline, after-QCD amount, missed-RMD penalty, and the 10-year projected schedule.",
    ],
    faqs: [
      ["When do RMDs start?", "Under the SECURE 2.0 Act, RMDs begin at age 73 (rising to 75 for people born in 1960 or later). No RMD is required before that age."],
      ["What if I have multiple IRAs or 401(k)s?", "You calculate the RMD on the aggregated total of your traditional IRAs and 401(k)s. The tool's multi-account aggregator combines them for you."],
      ["What is the penalty for missing an RMD?", "Generally 25% of the RMD not taken (10% if corrected within two years)."],
      ["Can a QCD cover my RMD?", "Yes — a Qualified Charitable Distribution up to $108,000 (2026) can count toward your RMD and reduce taxable income."],
      ["Is my financial data uploaded?", "No. All calculations run locally in your browser. Nothing is stored or sent to a server."],
      ["Is this tool free?", "Yes. It is 100% free with no sign-up, no ads, and no paywall."]
    ]
  },
  'us-hsa-fsa-calculator': {
    tagline: "US HSA & FSA Savings Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "US HSA & FSA Savings Calculator helps you make smarter money decisions without handing your numbers to a third party. Enter your own figures and get instant totals, schedules, and trade-offs — all calculated locally in your browser.",
      "No sign-up, no quote forms, and no data uploaded. Everything stays on your device and nothing is stored on a server."
    ],
    features: [
      "2026 IRS HSA limits: $4,300 self-only, $8,550 family, plus $1,000 catch-up at age 55+.",
      "Couples catch-up split: a spouse who is also 55+ adds another $1,000 catch-up.",
      "Employer match included in total contribution and tax-savings math.",
      "Triple-tax advantage: federal income tax, FICA payroll tax (7.65%), and state tax savings.",
      "Multi-year projected balance with expected annual return.",
      "FSA mode: $3,300 limit with carryover, grace-period, or use-it-or-lose-it policy options.",
      "HDHP deductible and out-of-pocket maximum comparison to verify HSA eligibility.",
      "Qualified Medical Expenses (QME) category estimate checklist for eligible spend.",
      "Shareable result link and embeddable iframe widget.",
    ],
    steps: [
      "Open US HSA & FSA Savings Calculator — nothing to install, no sign-up.",
      "Choose HSA self-only, HSA family, or FSA; enter your age and whether your spouse is 55+.",
      "Enter your annual contribution, employer match, marginal federal and state tax rates.",
      "Set projection years, expected return, HDHP premium/deductible/OOP max, and expected medical spend.",
      "Pick QME categories to estimate eligible annual spend, then read limits, tax savings, projected balance, and HDHP net cost.",
    ],
    faqs: [
      ["What are the 2026 HSA contribution limits?", "$4,300 for self-only coverage and $8,550 for family coverage, plus a $1,000 catch-up contribution if you are 55 or older."],
      ["What is the triple tax advantage of an HSA?", "Contributions are tax-deductible (federal income tax), avoid FICA payroll tax (7.65%) via payroll deduction, and grow tax-free — plus withdrawals for qualified medical expenses are tax-free."],
      ["Can both spouses make catch-up contributions?", "Yes — if both spouses are 55+ and each has their own HSA, each can add the $1,000 catch-up."],
      ["What happens to unused FSA funds?", "It depends on your employer's policy: up to $660 can carry over, there may be a 2.5-month grace period, or funds may be use-it-or-lose-it."],
      ["Is my financial data uploaded?", "No. All calculations run locally in your browser. Nothing is stored or sent to a server."],
      ["Is this tool free?", "Yes. It is 100% free with no sign-up, no ads, and no paywall."]
    ]
  },
  'auto-loan-calculator': {
    tagline: "Auto Loan Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Auto Loan Calculator helps you make smarter money decisions without handing your numbers to a third party. Enter your own figures and get instant totals, schedules, and trade-offs — all calculated locally in your browser.",
      "No sign-up, no quote forms, and no data uploaded. Whether you are comparing loan offers, planning tax, or estimating monthly payments, everything stays on your device and nothing is stored on a server."
    ],
    features: [

    ],
    steps: [
      "Open Auto Loan Calculator and start from the default values.",
      "Enter your own amounts, rates, or dates from your statement or bill.",
      "Change one variable at a time to see how the result moves.",
      "Read the breakdown, not just the headline figure.",
      "Copy or print the result for your records."
    ],
    faqs: [

    ]
  },
  'ai-text-summarizer': {
    tagline: 'AI text summarizer and rewriter that runs on your own Gemini API key — no account, no upload to us.',
    intro: [
      'Long articles, meeting notes and research papers take time to read, and generic summariser sites want an account before they show you a single line. This tool talks directly to Google Gemini from your browser using an API key you paste in yourself, so there is no middle server, no sign-up with us, and no text stored on our side.',
      'You choose the output you need: an executive summary for a decision-maker, a bullet TL;DR, a single tight paragraph, or questions and answers pulled out of the source. Rewriting has tone presets from formal to pirate, custom instructions, and export to Markdown, plain text or a print-to-PDF page. A live counter shows input and output length plus an estimated token count before you spend a request.'
    ],
    features: [
      ['Four summary formats', 'Executive summary, TL;DR bullets, paragraph summary, or Q&A extraction from the same source text.'],
      ['Tone and style presets', 'Rewrite in a formal, casual, persuasive, academic or pirate voice with one click.'],
      ['Custom instructions', 'Add your own prompt additions for a specific audience, word limit or structure.'],
      ['Export options', 'Download the result as Markdown or TXT, or print it to PDF from a clean print view.'],
      ['Word and token counter', 'Live input and output word counts with an estimated Gemini token count so you can judge cost before sending.'],
      ['Bring your own key', 'Your API key is stored only in this browser and requests go straight to Google — never through a Tools Maya server.']
    ],
    steps: [
      'Paste your Gemini API key once — it is saved locally in your browser.',
      'Paste the text you want to summarise or rewrite.',
      'Pick a summary format or a tone preset.',
      'Add custom instructions if you need a specific audience or length.',
      'Generate, then copy or export the result as Markdown, text, or a printed PDF.'
    ],
    faqs: [
      ['Is this really free?', 'The tool itself is free. Google Gemini API usage is billed to your own key, and the free tier is enough for casual use.'],
      ['Where is my API key stored?', 'In your browser local storage only. It is sent to Google when you make a request, never to Tools Maya.'],
      ['Is my text uploaded to Tools Maya?', 'No. The request goes from your browser straight to Google. There is no Tools Maya server in the middle.'],
      ['Which Gemini models can I use?', 'Any model your key can access — the tool lets you pick from the current Gemini text models.'],
      ['What if my key is rejected?', 'You will see a specific inline error for a missing key, an invalid key, a rate limit or a network failure, so you know what to fix.'],
      ['Does it work on a phone?', 'Yes. The layout is responsive and works in mobile browsers.']
    ]
  },
  'random-number-generator': {
    tagline: "Random Number Generator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Random Number Generator is a focused, no-nonsense utility for a task that should not need an app install or an account. Enter your values, read the answer, and copy it where you need it — all on your device.",
      "Everything is calculated locally in your browser, so you can try as many variations as you like without worrying about privacy. No values are uploaded or stored anywhere."
    ],
    features: [

    ],
    steps: [
      "Open Random Number Generator; there is nothing to install and no sign-up.",
      "Type the numbers, dates, or text from your own case.",
      "Adjust units, precision, or mode until the output matches what you need.",
      "Read the result and the explanation so you can double-check it.",
      "Copy or save the result for later use."
    ],
    faqs: [

    ]
  },
  'color-picker': {
    tagline: "Color Picker — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Color Picker handles a task that should take seconds. Paste your input, read the result, and copy it back into your work — no sign-up wall, no upload step, and no queue.",
      "The processing runs in your browser with JavaScript. There is no upload endpoint and no account, so sensitive text, tokens, or values never leave your device."
    ],
    features: [

    ],
    steps: [
      "Open Color Picker and paste the text, token, or value you are working with.",
      "Choose the format, algorithm, or output style that matches your target system.",
      "Read the output live as it updates while you type.",
      "Copy the result using the copy control to avoid transcription errors.",
      "Test an edge case such as empty or malformed input to see how errors are reported."
    ],
    faqs: [

    ]
  },
  'image-resizer': {
    tagline: "Image Resizer — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Image Resizer works directly on your files in the browser using canvas and File APIs. Pick a file, see a live preview, adjust the settings, and download the result — with no upload bar and no account.",
      "Your photos never leave the device. Everything is processed locally, so sensitive images stay private and you do not have to trust a stranger"
    ],
    features: [

    ],
    steps: [
      "Open Image Resizer and choose one image or a batch, depending on the tool.",
      "Pick the output format and quality that match where the image will be published.",
      "Check the preview at 100% to verify edges, text, and detail.",
      "Download the result under a clear new name.",
      "Repeat for the rest of your files with the same settings."
    ],
    faqs: [

    ]
  },
  'image-to-pdf': {
    tagline: "Image to PDF Converter (JPG & PNG) — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Image to PDF Converter (JPG & PNG) works directly on your files in the browser using canvas and File APIs. Pick a file, see a live preview, adjust the settings, and download the result — with no upload bar and no account.",
      "Your photos never leave the device. Everything is processed locally, so sensitive images stay private and you do not have to trust a stranger"
    ],
    features: [

    ],
    steps: [
      "Open Image to PDF Converter (JPG & PNG) and choose one image or a batch, depending on the tool.",
      "Pick the output format and quality that match where the image will be published.",
      "Check the preview at 100% to verify edges, text, and detail.",
      "Download the result under a clear new name.",
      "Repeat for the rest of your files with the same settings."
    ],
    faqs: [

    ]
  },
  'discount-calculator': {
    tagline: "Discount Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Discount Calculator is a focused, no-nonsense utility for a task that should not need an app install or an account. Enter your values, read the answer, and copy it where you need it — all on your device.",
      "Everything is calculated locally in your browser, so you can try as many variations as you like without worrying about privacy. No values are uploaded or stored anywhere."
    ],
    features: [

    ],
    steps: [
      "Open Discount Calculator; there is nothing to install and no sign-up.",
      "Type the numbers, dates, or text from your own case.",
      "Adjust units, precision, or mode until the output matches what you need.",
      "Read the result and the explanation so you can double-check it.",
      "Copy or save the result for later use."
    ],
    faqs: [

    ]
  },
  'text-to-speech': {
    tagline: "Text to Speech — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Text to Speech is a focused, no-nonsense utility for a task that should not need an app install or an account. Enter your values, read the answer, and copy it where you need it — all on your device.",
      "Everything is calculated locally in your browser, so you can try as many variations as you like without worrying about privacy. No values are uploaded or stored anywhere."
    ],
    features: [

    ],
    steps: [
      "Open Text to Speech; there is nothing to install and no sign-up.",
      "Type the numbers, dates, or text from your own case.",
      "Adjust units, precision, or mode until the output matches what you need.",
      "Read the result and the explanation so you can double-check it.",
      "Copy or save the result for later use."
    ],
    faqs: [

    ]
  },
  'random-wheel-spinner': {
    tagline: 'Random wheel spinner with presets, custom colours, shareable links and a winner history export.',
    intro: [
      'A spinning wheel settles an argument faster than a vote, whether you are picking a restaurant, assigning chores or choosing a name in a classroom. This spinner draws the wheel on a canvas in your browser, animates the spin, and shows the winner — with no ads covering the wheel and no login.',
      'Start from a preset (yes or no, food, numbers, days of the week, team names) or paste your own list. Recolour the slices with one of five themes, switch the sound between tick and soft click, drop a logo in the centre, then copy a share link that rebuilds the exact same wheel for the next person. Every winner is logged locally and can be exported as CSV or JSON.'
    ],
    features: [
      ['Preset wheels', 'Yes or no, food picker, numbers 1–10, days of the week and team names load in one tap.'],
      ['Visual themes', 'Five slice palettes plus text colour and border style, remembered on your device.'],
      ['Sound options', 'Off, tick or soft click, generated with WebAudio so no audio files are downloaded.'],
      ['Shareable link and embed', 'Copy a link that restores the same wheel, or an iframe snippet for a blog or classroom page.'],
      ['Centre logo', 'Add your own image to the middle of the wheel.'],
      ['Winner history export', 'Download every spin with its timestamp as CSV or JSON.']
    ],
    steps: [
      'Load a preset or type your own slices, one per line.',
      'Pick a colour theme and the sound you want.',
      'Optionally add a logo to the centre of the wheel.',
      'Spin and read the winner.',
      'Copy the share link or download the history when you are done.'
    ],
    faqs: [
      ['Is the wheel truly random?', 'The winner is chosen with the browser cryptographic random generator rather than a plain Math.random call, then the wheel animates to that slice.'],
      ['Can I keep the same options for next time?', 'Yes. Make the wheel, copy the share link, and the link restores every slice and option.'],
      ['Does the sound work on phones?', 'Yes, once you have interacted with the page, which happens on the first spin.'],
      ['Can I use it in a classroom on a projector?', 'Yes. The wheel scales to the screen, and the embed snippet lets you place it on a class page.'],
      ['Is my slice list uploaded?', 'No. Everything stays in your browser tab; the only thing that leaves is a link you copy yourself.'],
      ['Does it work offline?', 'Yes. Once loaded, the wheel keeps working as an installed web app.']
    ]
  },
  'typing-speed-test': {
    tagline: 'Typing speed test with WPM graphs, error analysis, custom text and a local score history.',
    intro: [
      'Typing speed only improves when you can measure it and see where you slow down. This test shows live words per minute and accuracy while you type a passage, then breaks the result down: a second-by-second WPM and accuracy chart, the characters you mistype most, and the two-letter combinations that trip you up.',
      'Practice with built-in words, punctuation-heavy quotes or a code snippet, or paste your own text. Three display themes, optional key sounds and a local history that tracks your personal best and average make it a tool you can come back to weekly. Results are stored on your device, not on a leaderboard server.'
    ],
    features: [
      ['Live WPM and accuracy', 'Speed and accuracy update as you type, with a clear pass or finish state.'],
      ['Performance graphs', 'Inline SVG charts of WPM and accuracy per second for the whole test.'],
      ['Error analysis', 'Your most mistyped characters and two-character combinations, ranked.'],
      ['Custom practice text', 'Paste any passage you want to practise and use it for the next test.'],
      ['Multiple text modes', 'Words, punctuation-heavy quotes, and code snippets.'],
      ['Themes and sound', 'Light, dark and solarized typing panels with optional key sounds.'],
      ['Local history and personal best', 'Every finished test is saved on your device with average WPM and a clear-history option.']
    ],
    steps: [
      'Pick a text mode, or paste your own practice passage.',
      'Press start and type the text as accurately as you can.',
      'Watch live WPM and accuracy as you go.',
      'Finish the passage to see your charts and error breakdown.',
      'Repeat with the same text to beat your personal best from the history table.'
    ],
    faqs: [
      ['How is WPM calculated?', 'Standard word-based WPM: correct characters divided by five, normalised to the elapsed minute. Gross and net speed differ because errors are counted.'],
      ['Is my typing data uploaded?', 'No. Keystrokes, results and history stay in your browser tab and local storage.'],
      ['Does it work with a phone keyboard?', 'Yes, though autocorrect can inflate accuracy — turn it off for an honest score.'],
      ['Can I practise my own text?', 'Yes. Paste a passage and it becomes the test text.'],
      ['What does the error analysis show?', 'The characters and two-character pairs you mistyped most often in that run, so you can target them.'],
      ['Does it save my scores?', 'Yes, up to 25 recent tests on your device, with personal best and average shown.']
    ]
  },
  'gpa-grade-calculator': {
    tagline: "GPA & Final Grade Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GPA & Final Grade Calculator is a focused, no-nonsense utility for a task that should not need an app install or an account. Enter your values, read the answer, and copy it where you need it — all on your device.",
      "Everything is calculated locally in your browser, so you can try as many variations as you like without worrying about privacy. No values are uploaded or stored anywhere."
    ],
    features: [

    ],
    steps: [
      "Open GPA & Final Grade Calculator; there is nothing to install and no sign-up.",
      "Type the numbers, dates, or text from your own case.",
      "Adjust units, precision, or mode until the output matches what you need.",
      "Read the result and the explanation so you can double-check it.",
      "Copy or save the result for later use."
    ],
    faqs: [

    ]
  },
  'hash-checksum-generator': {
    tagline: 'Hash and checksum generator — MD5, SHA hashes, HMAC, batch file hashing and integrity checks.',
    intro: [
      'A hash is how you prove a download, a backup or an API payload has not changed. This generator computes MD5, SHA-1, SHA-256, SHA-384 and SHA-512 digests of any text or file in your browser, with an instant live update as you type and a copy button that avoids transcription mistakes.',
      'For real verification work it also does HMAC with a secret key, hashes many files at once into a table you can export as CSV, switches the digest between hex and Base64, and compares a file against an expected checksum so you get a clear match or mismatch instead of eyeballing long strings.'
    ],
    features: [
      ['Text and file hashing', 'Paste text or drop a file and get the digest instantly.'],
      ['Five algorithms', 'MD5, SHA-1, SHA-256, SHA-384 and SHA-512, with an honest message for algorithms your browser does not support.'],
      ['HMAC with a secret key', 'Keyed hashing for API signatures, using the Web Crypto HMAC implementation.'],
      ['Batch file hashing', 'Hash multiple files at once and export the file, size and digest table as CSV.'],
      ['Hex or Base64 output', 'Switch the digest encoding without recalculating by hand.'],
      ['Checksum verification', 'Paste the expected hash and see a clear match or mismatch result.']
    ],
    steps: [
      'Pick an algorithm and the output encoding.',
      'Paste your text or choose a file.',
      'Read the digest, or copy it with the copy button.',
      'For HMAC, enter the secret key before hashing.',
      'To verify a download, paste the published checksum and confirm it matches.'
    ],
    faqs: [
      ['Which hash should I use?', 'SHA-256 is the safe default for integrity checks and signatures. MD5 and SHA-1 are included only for compatibility with legacy checksums — both are broken for security purposes.'],
      ['Is my file uploaded?', 'No. Files are read in the browser and hashed locally; nothing is transmitted.'],
      ['What is HMAC used for?', 'HMAC signs a message with a shared secret, which is how many webhooks and APIs prove a request really came from them.'],
      ['Why do I get a not supported message for SHA-3?', 'SHA-3 and BLAKE2 are not exposed by every browser Web Crypto build. The tool reports that honestly rather than showing a fake digest.'],
      ['Can I hash many files at once?', 'Yes. Select multiple files, get a table of results, and export it as CSV for your release notes.'],
      ['Does Base64 output change the hash?', 'No. It is the same bytes in a different encoding, so the value is identical once decoded.']
    ]
  },
  'paycheck-calculator': {
    tagline: "Paycheck & Take-Home Pay Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Paycheck & Take-Home Pay Calculator helps you make smarter money decisions without handing your numbers to a third party. Enter your own figures and get instant totals, schedules, and trade-offs — all calculated locally in your browser.",
      "No sign-up, no quote forms, and no data uploaded. Whether you are comparing loan offers, planning tax, or estimating monthly payments, everything stays on your device and nothing is stored on a server."
    ],
    features: [

    ],
    steps: [
      "Open Paycheck & Take-Home Pay Calculator and start from the default values.",
      "Enter your own amounts, rates, or dates from your statement or bill.",
      "Change one variable at a time to see how the result moves.",
      "Read the breakdown, not just the headline figure.",
      "Copy or print the result for your records."
    ],
    faqs: [

    ]
  },
  'concrete-calculator': {
    tagline: "Concrete Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Concrete Calculator is a focused, no-nonsense utility for a task that should not need an app install or an account. Enter your values, read the answer, and copy it where you need it — all on your device.",
      "Everything is calculated locally in your browser, so you can try as many variations as you like without worrying about privacy. No values are uploaded or stored anywhere."
    ],
    features: [

    ],
    steps: [
      "Open Concrete Calculator; there is nothing to install and no sign-up.",
      "Type the numbers, dates, or text from your own case.",
      "Adjust units, precision, or mode until the output matches what you need.",
      "Read the result and the explanation so you can double-check it.",
      "Copy or save the result for later use."
    ],
    faqs: [

    ]
  },
  'gta-6-release-countdown': {
    tagline: "GTA 6 Release Countdown — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Release Countdown is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Release Countdown; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-map-size-comparison': {
    tagline: "GTA 6 Map Size Comparison — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Map Size Comparison is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Map Size Comparison; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-pc-requirements-checker': {
    tagline: "GTA 6 PC Requirements Checker — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 PC Requirements Checker is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 PC Requirements Checker; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-preorder-price-calculator': {
    tagline: "GTA 6 Pre-Order Price Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Pre-Order Price Calculator is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Pre-Order Price Calculator; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-download-size-calculator': {
    tagline: "GTA 6 Download Size Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Download Size Calculator is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Download Size Calculator; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-heist-payout-splitter': {
    tagline: "GTA 6 Heist Payout Splitter — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Heist Payout Splitter is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Heist Payout Splitter; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-money-grind-calculator': {
    tagline: "GTA 6 Money Grind Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Money Grind Calculator is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Money Grind Calculator; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-wanted-level-calculator': {
    tagline: "GTA 6 Wanted Level Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Wanted Level Calculator is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Wanted Level Calculator; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-name-generator': {
    tagline: "GTA 6 Character Name Generator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Character Name Generator is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Character Name Generator; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-license-plate-maker': {
    tagline: "GTA 6 License Plate Maker — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 License Plate Maker is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 License Plate Maker; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-rp-level-calculator': {
    tagline: "GTA 6 RP Level Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 RP Level Calculator is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 RP Level Calculator; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-stat-build-planner': {
    tagline: "GTA 6 Character Stat Planner — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Character Stat Planner is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Character Stat Planner; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-release-timezone-converter': {
    tagline: "GTA 6 Release Time Zone Converter — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Release Time Zone Converter is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Release Time Zone Converter; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-vehicle-upgrade-cost-calculator': {
    tagline: "GTA 6 Vehicle Upgrade Cost Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Vehicle Upgrade Cost Calculator is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Vehicle Upgrade Cost Calculator; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-fps-performance-estimator': {
    tagline: "GTA 6 FPS Performance Estimator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 FPS Performance Estimator is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 FPS Performance Estimator; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-business-profit-calculator': {
    tagline: "GTA 6 Business Profit Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Business Profit Calculator is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Business Profit Calculator; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-gta5-comparison-tool': {
    tagline: "GTA 6 vs GTA 5 Comparison Tool — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 vs GTA 5 Comparison Tool is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 vs GTA 5 Comparison Tool; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-trivia-quiz': {
    tagline: "GTA 6 Trivia Quiz — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Trivia Quiz is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Trivia Quiz; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-mission-payout-planner': {
    tagline: "GTA 6 Mission Payout Planner — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Mission Payout Planner is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Mission Payout Planner; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-radio-station-picker': {
    tagline: "GTA 6 Radio Station Picker — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Radio Station Picker is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Radio Station Picker; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-mission-replay-planner': {
    tagline: "GTA 6 Mission Replay Planner — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Mission Replay Planner is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Mission Replay Planner; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-property-investment-calculator': {
    tagline: "GTA 6 Property Investment Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Property Investment Calculator is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Property Investment Calculator; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-weapon-loadout-builder': {
    tagline: "GTA 6 Weapon Loadout Builder — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Weapon Loadout Builder is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Weapon Loadout Builder; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-vehicle-handling-tuner': {
    tagline: "GTA 6 Vehicle Handling Tuner — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Vehicle Handling Tuner is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Vehicle Handling Tuner; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-safe-cracking-timer': {
    tagline: "GTA 6 Safe Cracking Timer — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Safe Cracking Timer is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Safe Cracking Timer; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-police-evade-planner': {
    tagline: "GTA 6 Police Evade Planner — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Police Evade Planner is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Police Evade Planner; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-lab-production-timer': {
    tagline: "GTA 6 Lab Production Timer — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Lab Production Timer is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Lab Production Timer; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-nightclub-tracker': {
    tagline: "GTA 6 Nightclub Tracker — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Nightclub Tracker is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Nightclub Tracker; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-contact-favor-tracker': {
    tagline: "GTA 6 Contact Favor Tracker — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Contact Favor Tracker is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Contact Favor Tracker; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-inventory-organizer': {
    tagline: "GTA 6 Inventory Organizer — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Inventory Organizer is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Inventory Organizer; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-heist-approach-planner': {
    tagline: "GTA 6 Heist Approach Planner — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Heist Approach Planner is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Heist Approach Planner; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-territory-control-planner': {
    tagline: "GTA 6 Territory Control Planner — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Territory Control Planner is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Territory Control Planner; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-drug-deal-tracker': {
    tagline: "GTA 6 Drug Deal Tracker — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Drug Deal Tracker is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Drug Deal Tracker; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-car-export-calculator': {
    tagline: "GTA 6 Car Export Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Car Export Calculator is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Car Export Calculator; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-weapon-dps-vs-armor': {
    tagline: "GTA 6 Weapon DPS vs Armor — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Weapon DPS vs Armor is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Weapon DPS vs Armor; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-fuel-range-planner': {
    tagline: "GTA 6 Fuel Range Planner — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Fuel Range Planner is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Fuel Range Planner; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-heist-role-assigner': {
    tagline: "GTA 6 Heist Role Assigner — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Heist Role Assigner is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Heist Role Assigner; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-safe-code-cracker': {
    tagline: "GTA 6 Safe Code Cracker Helper — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Safe Code Cracker Helper is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Safe Code Cracker Helper; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-wanted-decay-timer': {
    tagline: "GTA 6 Wanted Decay Timer — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Wanted Decay Timer is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Wanted Decay Timer; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'gta-6-stash-locator-map': {
    tagline: "GTA 6 Stash Locator Tracker — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "GTA 6 Stash Locator Tracker is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.",
      "No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game"
    ],
    features: [

    ],
    steps: [
      "Launch GTA 6 Stash Locator Tracker; there is no account and nothing to connect to your game.",
      "Enter session length, crew size, targets, or values that match how you play.",
      "Try two or three plans by changing one input at a time.",
      "Read the plan, including step order, warnings, and buffer for failed runs.",
      "Copy the plan or install the app to keep it beside you while you play."
    ],
    faqs: [

    ]
  },
  'archery-calculator': {
    tagline: "Archery Score Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Archery Score Calculator is a focused, no-nonsense utility for a task that should not need an app install or an account. Enter your values, read the answer, and copy it where you need it — all on your device.",
      "Everything is calculated locally in your browser, so you can try as many variations as you like without worrying about privacy. No values are uploaded or stored anywhere."
    ],
    features: [

    ],
    steps: [
      "Open Archery Score Calculator; there is nothing to install and no sign-up.",
      "Type the numbers, dates, or text from your own case.",
      "Adjust units, precision, or mode until the output matches what you need.",
      "Read the result and the explanation so you can double-check it.",
      "Copy or save the result for later use."
    ],
    faqs: [

    ]
  },
  'fraction-unit-converter': {
    tagline: "Fraction & Unit Converter — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Fraction & Unit Converter removes the mental arithmetic from mixed-unit work. Enter a fraction, decimal, or measurement and every equivalent appears together — reduced fraction, decimal, inches, millimetres, and nearest standard size.",
      "Conversions use the international inch of exactly 25.4 millimetres. Everything is calculated in your browser, so your values stay private and no upload is required."
    ],
    features: [

    ],
    steps: [
      "Type a fraction, decimal, or measurement into Fraction & Unit Converter.",
      "Choose the units you are converting between.",
      "Read every equivalent shown together.",
      "Use the reference chart to confirm the nearest standard size.",
      "Copy the value straight into your notes or shopping list."
    ],
    faqs: [

    ]
  },
  'hindu-calendar': {
    tagline: "Hindu Calendar & Panchang — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Hindu Calendar & Panchang is a focused, no-nonsense utility for a task that should not need an app install or an account. Enter your values, read the answer, and copy it where you need it — all on your device.",
      "Everything is calculated locally in your browser, so you can try as many variations as you like without worrying about privacy. No values are uploaded or stored anywhere."
    ],
    features: [

    ],
    steps: [
      "Open Hindu Calendar & Panchang; there is nothing to install and no sign-up.",
      "Type the numbers, dates, or text from your own case.",
      "Adjust units, precision, or mode until the output matches what you need.",
      "Read the result and the explanation so you can double-check it.",
      "Copy or save the result for later use."
    ],
    faqs: [

    ]
  },
  'world-time-converter': {
    tagline: "World Time Converter — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "World Time Converter removes the mental arithmetic from mixed-unit work. Enter a fraction, decimal, or measurement and every equivalent appears together — reduced fraction, decimal, inches, millimetres, and nearest standard size.",
      "Conversions use the international inch of exactly 25.4 millimetres. Everything is calculated in your browser, so your values stay private and no upload is required."
    ],
    features: [

    ],
    steps: [
      "Type a fraction, decimal, or measurement into World Time Converter.",
      "Choose the units you are converting between.",
      "Read every equivalent shown together.",
      "Use the reference chart to confirm the nearest standard size.",
      "Copy the value straight into your notes or shopping list."
    ],
    faqs: [

    ]
  },
  'credit-card-utilization-calculator': {
    tagline: "Credit Card Utilization Calculator — free, private, and instant browser tool by Tools Maya.",
    intro: [
      "Credit Card Utilization Calculator helps you make smarter money decisions without handing your numbers to a third party. Enter your own figures and get instant totals, schedules, and trade-offs — all calculated locally in your browser.",
      "No sign-up, no quote forms, and no data uploaded. Whether you are comparing loan offers, planning tax, or estimating monthly payments, everything stays on your device and nothing is stored on a server."
    ],
    features: [

    ],
    steps: [
      "Open Credit Card Utilization Calculator and start from the default values.",
      "Enter your own amounts, rates, or dates from your statement or bill.",
      "Change one variable at a time to see how the result moves.",
      "Read the breakdown, not just the headline figure.",
      "Copy or print the result for your records."
    ],
    faqs: [

    ]
  },
  'css-box-shadow-generator': {
    tagline: 'Build box-shadow CSS with a live preview.',
    intro: [
      'Adding depth to a flat design is one of the quickest ways to make a UI feel modern, but writing box-shadow values by hand is tedious guesswork. This generator lets you tune horizontal and vertical offsets, blur and spread, pick any color, and toggle inset — while a live preview box shows exactly how the shadow will look on your page.',
      'Every value stays in your browser. There is no server round-trip, no account, and nothing is stored. When the shadow looks right, copy the generated box-shadow rule with one click and paste it straight into your stylesheet.'
    ],
    features: [
      ['Live preview', 'A preview box updates as you drag each control, so you see the shadow before you copy it.'],
      ['Full control', 'Adjust horizontal and vertical offsets, blur radius, spread, color, and inset shadow with pixel precision.'],
      ['One-click copy', 'Copy the finished box-shadow rule to your clipboard and paste it into your CSS.'],
      ['Color picker', 'Choose any shadow color with the built-in color input.'],
      ['Private and local', 'Everything runs in your browser tab. No uploads, no sign-up, no tracking.']
    ],
    steps: [
      'Set the horizontal and vertical offsets to position the shadow.',
      'Increase blur to soften the edges and spread to grow or shrink the shadow.',
      'Pick a color and toggle inset if you want an inner shadow instead.',
      'Watch the live preview box until the shadow looks right.',
      'Copy the generated box-shadow rule and paste it into your stylesheet.'
    ],
    faqs: [
      ['Is this tool free?', 'Yes. There is no account, no watermark, and no daily limit.'],
      ['Does it work offline?', 'Yes. Once the page has loaded it keeps working without a connection.'],
      ['Can I copy the CSS directly?', 'Yes. Click Copy CSS to place the full box-shadow rule on your clipboard.'],
      ['Is my data uploaded?', 'No. Nothing leaves your browser; there is no server side at all.'],
      ['Does it work on a phone?', 'Yes. The layout is responsive and Tools Maya can be installed as a web app.']
    ]
  },
  'color-palette-generator': {
    tagline: 'Generate harmonious color palettes from a base color.',
    intro: [
      'Choosing colors that work together is one of the hardest parts of design. This palette generator takes a single base color and builds harmonious schemes — monochromatic, analogous, complementary, triadic, and tetradic — using proven color theory. Each swatch shows its hex code and can be copied to the clipboard with one click.',
      'Everything runs in your browser. There is no server round-trip, no account, and nothing is stored. You can also simulate color blindness, check WCAG contrast between adjacent colors, and export the palette as CSS variables, SCSS map, JSON, or a PNG image. Share your result with a link that encodes the base color and palette type.'
    ],
    features: [
      ['Five harmony types', 'Generate monochromatic, analogous, complementary, triadic, or tetradic palettes from any base color.'],
      ['Live swatch grid', 'See all five colors at once, copy any hex code with one click, and adjust the base color in real time.'],
      ['Color blindness simulation', 'Preview how your palette looks to users with protanopia, deuteranopia, or tritanopia.'],
      ['WCAG contrast check', 'See the contrast ratio and accessibility level (AAA / AA / Large AA / Fail) between adjacent swatches.'],
      ['Multiple exports', 'Download the palette as CSS variables, SCSS color map, JSON, or a PNG image.'],
      ['Shareable link', 'Copy a result link that encodes your base color and palette type so others can open the exact same palette.'],
      ['Private and local', 'Everything runs in your browser tab. No uploads, no sign-up, no tracking.']
    ],
    steps: [
      'Pick a base color with the color picker (or use the one from a shared link).',
      'Choose a palette type: monochromatic, analogous, complementary, triadic, or tetradic.',
      'Review the five generated swatches and copy any hex code you like.',
      'Optionally enable color blindness simulation and check WCAG contrast.',
      'Export as CSS, SCSS, JSON, or PNG, or copy the shareable link.'
    ],
    faqs: [
      ['Is this tool free?', 'Yes. There is no account, no watermark, and no daily limit.'],
      ['Does it work offline?', 'Yes. Once the page has loaded it keeps working without a connection.'],
      ['Can I export to CSS?', 'Yes. Click Export CSS to get CSS custom properties (variables) for your palette.'],
      ['Is my data uploaded?', 'No. Nothing leaves your browser; there is no server side at all.'],
      ['Does it work on a phone?', 'Yes. The layout is responsive and Tools Maya can be installed as a web app.'],
      ['What is color blindness simulation?', 'It shows how your palette appears to users with red-green or blue-yellow color vision deficiencies.']
    ]
  },
  'css-gradient-generator': {
    tagline: 'Generate linear and radial CSS gradients with live preview.',
    intro: [
      'CSS gradients add depth, mood, and polish to any web design. This gradient generator lets you create linear and radial gradients with live preview, adjustable color stops, custom offsets, and angle control — all in one place. Each stop has its own color picker and percentage offset so you can fine-tune the exact look you want.',
      'Everything runs in your browser. No account, no server round-trip, nothing is stored. Export the finished gradient as a ready-to-use CSS background rule or background-image declaration with one click, and copy a shareable result link that encodes every stop and setting so anyone can open the exact same gradient.'
    ],
    features: [
      ['Linear and radial gradients', 'Switch between linear gradients (with a custom angle) and radial gradients with a single click.'] ,
      ['Adjustable color stops', 'Add, remove, and reorder color stops, each with its own color and percentage offset for precise control.'] ,
      ['Angle control', 'Set the direction of linear gradients from 0 to 360 degrees and watch the preview update instantly.'] ,
      ['Live preview', 'See your gradient fill a live preview box as you adjust stops, angles, and offsets in real time.'] ,
      ['One-click CSS export', 'Copy the full CSS rule — background or background-image — ready to paste into your stylesheet.'] ,
      ['Shareable link', 'Copy a result URL that encodes all stops, angles, and settings so others can open the exact same gradient.'] ,
      ['Private and local', 'Everything runs in your browser tab. No uploads, no sign-up, no tracking.'] ,
    ],
    steps: [
      'Choose a gradient type: linear or radial.',
      'Adjust the angle (for linear gradients) and review the live preview.',
      'Add, remove, or reorder color stops and set each stop’s color and percentage offset.',
      'Copy the CSS rule with one click — export as background or background-image.',
      'Copy the shareable result link to save or send the exact gradient to someone else.'
    ],
    faqs: [
      ['Is this tool free?', 'Yes. There is no account, no watermark, and no daily limit.'] ,
      ['Does it work offline?', 'Yes. Once the page has loaded it keeps working without a connection.'] ,
      ['Can I export CSS?', 'Yes. Click Export CSS to get a ready-to-use CSS background rule for your gradient.'] ,
      ['Is my data uploaded?', 'No. Nothing leaves your browser; there is no server side at all.'] ,
      ['Does it work on a phone?', 'Yes. The layout is responsive and Tools Maya can be installed as a web app.'] ,
      ['What gradient types are supported?', 'Linear and radial gradients, with full angle and color-stop control for both.'] ,
    ]
  },
  'tdee-calorie-calculator': {
    tagline: 'BMR, TDEE, daily macros and a per-meal split for any goal.',
    intro: [
      'How many calories you burn in a day decides everything from weight loss to muscle gain, yet most calculators hide the formula behind an app install or an account wall. The TDEE & Calorie Macro Calculator runs entirely in your browser: enter your sex, age, weight, height and activity level, pick a BMR formula, and get your resting metabolic rate, maintenance calories and a daily target in seconds.',
      'It goes a step further than a single number. Choose Mifflin-St Jeor, Harris-Benedict (revised) or Katch-McArdle (with a body fat % input), set a fat-loss, maintenance or muscle-gain goal, adjust the protein-carb-fat split to your own diet, and see a per-meal breakdown across as many meals as you eat. Nothing is uploaded, nothing is stored, and every number recomputes locally the moment you change an input.'
    ],
    features: [
      ['Three BMR formulas', 'Mifflin-St Jeor (default), Harris-Benedict revised, and Katch-McArdle with an optional body fat % input for lean-body-mass based estimates.'],
      ['Metric and imperial units', 'Switch between kg/cm and lbs/ft; the tool converts heights and weights automatically while keeping the same result.'],
      ['Custom macros and goals', 'Fat loss (-500 kcal), maintenance, lean muscle gain (+300 kcal), or a custom daily offset, plus fully editable protein, carbohydrate and fat percentages with gram amounts.'],
      ['Per-meal split', 'Divide your daily target across 1–8 meals so you can plan breakfast, lunch, dinner and snacks with exact calories and macros per meal.'],
      ['Formula transparency', 'Each result shows which formula produced it, so you can double-check the maths behind your number.'],
      ['100% local and private', 'All calculations run in your browser tab. No account, no uploads, no tracking, no server side.'],
    ],
    steps: [
      'Choose your units (metric or imperial) and enter sex, age, weight and height.',
      'Pick your activity level and a BMR formula; add body fat % if you chose Katch-McArdle.',
      'Select a goal preset or enter a custom daily calorie offset, then set your macro percentages.',
      'Read your BMR, maintenance TDEE, daily target and macro grams, then review the per-meal breakdown.',
      'Change any input to see a new result instantly — everything recomputes locally.'
    ],
    faqs: [
      ['What is TDEE?', 'Total Daily Energy Expenditure: the calories your body burns in a day, including resting metabolism and activity.'],
      ['Which BMR formula should I use?', 'Mifflin-St Jeor is the standard default. Use Katch-McArdle if you know your body fat percentage, since it estimates from lean body mass instead of total weight.'],
      ['Are the results stored anywhere?', 'No. Everything is calculated in your browser and disappears when you close the tab — nothing is uploaded to Tools Maya.'],
      ['Does it work offline?', 'Yes. Once loaded, the calculator keeps working without an internet connection.'],
      ['Can I use it on my phone?', 'Yes. The layout is responsive and works on mobile browsers and as an installed web app.']
    ]
  },

  'compound-interest-calculator': {
    tagline: 'Compound growth with contributions, tax, withdrawals, milestones and scenario comparison.',
    intro: [
      'Compound interest turns small regular deposits into large balances over time, but most calculators ignore the friction that actually matters: taxes on gains, inflation, and what happens when you start withdrawing. The Compound Interest Calculator models all of it inside your browser, with no account and no data leaving your device.',
      'Enter your principal, pick a contribution rhythm (monthly, annual or one-time), set compounding frequency, add an estimated tax rate on gains and inflation rate, and see the year-by-year schedule, after-tax value, milestone timeline ($100k to $1M), a side-by-side scenario comparison, and a withdrawal-phase projection. A currency selector lets you view results in USD, EUR, GBP, INR, CAD or AUD, remembered in your browser.'
    ],
    features: [
      ['Flexible contributions', 'Monthly, annual or one-time contributions, spread across your chosen compounding frequency.'],
      ['Tax-aware results', 'Enter a tax rate on gains to see taxes paid, after-tax value and net growth over the full horizon.'],
      ['Milestone timeline', 'See the exact year your balance crosses $100k, $250k, $500k and $1M (currency-adjusted).'],
      ['Scenario comparison', 'Compare two different interest rates or contribution amounts side by side with a clear difference figure.'],
      ['Withdrawal phase', 'Project how long your balance lasts with monthly withdrawals, or what remains after a fixed number of years.'],
      ['Currency selector', 'Choose USD, EUR, GBP, INR, CAD or AUD; your choice is saved in your browser for next time.'],
      ['Export and copy', 'Copy a one-line summary or export the full year-by-year schedule as CSV, all computed locally.'],
    ],
    steps: [
      'Enter your initial principal, regular contribution amount and contribution frequency.',
      'Set the annual interest rate, compounding frequency, time horizon, inflation rate and tax on gains.',
      'Pick your currency, then read the gross future value, taxes paid, after-tax value and inflation-adjusted value.',
      'Review the milestone timeline, compare Scenario A vs Scenario B, and check the withdrawal-phase projection.',
      'Export the year-by-year table as CSV or copy the summary link to save your case.'
    ],
    faqs: [
      ['Is this really free and private?', 'Yes. No account, no watermark, no daily limit, and all calculations run in your browser — nothing is uploaded.'],
      ['How is tax on gains handled?', 'Each compounding period applies the tax rate to the interest earned that period, so the after-tax balance compounds realistically.'],
      ['What does the withdrawal phase show?', 'It projects your balance after monthly withdrawals for a chosen number of years, including how long the money lasts before running out.'],
      ['Can I change the currency?', 'Yes — USD, EUR, GBP, INR, CAD and AUD are supported, and your choice is remembered in your browser.'],
      ['Does it work offline?', 'Yes. Once the page loads it works without a connection, and CSV export is handled entirely in the browser.']
    ]
  },



  'sip-calculator': {
    tagline: 'SIP maturity with lump sum, step-up top-up, reverse goal mode and inflation adjustment.',
    intro: [
      'Most mutual fund calculators show a single maturity number and skip what actually matters: annual step-ups as your salary grows, inflation eroding purchasing power, and how much you really need to invest each month to hit a target. The SIP Calculator models all of it inside your browser, with no account and no data leaving your device.',
      'Enter your monthly SIP, optional lump sum, expected annual return and investment horizon. Add an annual step-up percentage to model salary hikes, set an inflation rate to see real value, and view the maturity amount, total invested, wealth gained, a year-by-year schedule, a milestone timeline (₹1 lakh to ₹1 crore), and a reverse goal mode that tells you the exact monthly investment needed for any target. A currency selector lets you view results in INR, USD, EUR or GBP, remembered in your browser.'
    ],
    features: [
      ['SIP plus lump sum', 'Monthly SIP and optional one-time lump sum, both compounding at your expected return across the full horizon.'],
      ['Annual step-up top-up', 'Increase the monthly SIP by a fixed percentage every year to model salary hikes and lifestyle changes.'],
      ['Reverse goal mode', 'Enter a target amount and get the precise monthly SIP needed to reach it, working backwards from your goal.'],
      ['Inflation-adjusted value', 'See the maturity amount in today’s purchasing power after your chosen inflation rate.'],
      ['Milestone timeline', 'Discover the year your balance crosses ₹1 lakh, ₹5 lakh, ₹10 lakh, ₹25 lakh, ₹50 lakh and ₹1 crore.'],
      ['Year-by-year schedule', 'Full invested vs value table for every year, exportable as CSV, all computed locally.'],
      ['Currency selector', 'Choose INR, USD, EUR or GBP; your choice is saved in your browser for next time.'],
    ],
    steps: [
      'Enter your monthly SIP amount, optional lump sum, expected annual return and investment horizon.',
      'Add an annual step-up percentage and an inflation rate if you want real-value projections.',
      'Pick your currency, then read the maturity value, total invested, wealth gained and inflation-adjusted figure.',
      'Review the milestone timeline and the year-by-year table, then use reverse goal mode to size your SIP for a target.',
      'Export the schedule as CSV or copy the one-line summary to save your plan.'
    ],
    faqs: [
      ['Is this really free and private?', 'Yes. No account, no watermark, no daily limit, and all calculations run in your browser — nothing is uploaded.'],
      ['How does step-up work?', 'Each year the monthly SIP increases by the step-up percentage you enter, so a 10% step-up on a ₹5,000 SIP makes year two ₹5,500 per month.'],
      ['What does reverse goal mode show?', 'Enter your target corpus and the calculator finds the monthly SIP (plus optional lump sum) needed to reach it within your chosen horizon.'],
      ['Can I change the currency?', 'Yes — INR, USD, EUR and GBP are supported, and your choice is remembered in your browser.'],
      ['Does it work offline?', 'Yes. Once the page loads it works without a connection, and CSV export is handled entirely in the browser.']
    ]
  },
  'gst-calculator': {
    tagline: 'India GST calculator with inclusive/exclusive/reverse modes and CGST+SGST or IGST breakdown.',
    intro: [
      'India\u2019s GST slabs (0%, 5%, 12%, 18%, 28%) and the split between CGST, SGST and IGST can be confusing, especially when a price already includes tax or you need to work out the pre-GST base from a total paid. The GST Calculator handles every common scenario inside your browser, with no account and no data leaving your device.',
      'Pick a calculation mode, enter the amount and GST rate, choose intra-state (CGST+SGST) or inter-state (IGST) supply, and get the base amount, total GST and payable total instantly. A slab guide shows common goods and services for each rate, results can be copied or exported as CSV, and everything is computed locally in INR with Indian number formatting.'
    ],
    features: [
      ['Exclusive GST', 'Add CGST+SGST (intra-state) or IGST (inter-state) to a base amount to get the final payable total.'],
      ['Inclusive GST', 'Enter a total that already includes tax and recover the base amount plus the GST split.'],
      ['Reverse GST', 'Recover the pre-GST base amount and tax from a total already paid.'],
      ['Standard slabs + custom rate', 'Choose 0%, 5%, 12%, 18% or 28%, or enter any custom GST percentage.'],
      ['Supply-type toggle', 'Switch between intra-state (CGST+SGST) and inter-state (IGST) with one selection.'],
      ['Slab guide table', 'See which goods and services fall under each GST rate slab.'],
      ['Copy and CSV export', 'Copy a one-line summary or export calculation history as CSV, all handled in the browser.'],
    ],
    steps: [
      'Select a calculation mode: Exclusive GST, Inclusive GST, or Reverse GST.',
      'Enter the amount and choose a GST slab (or a custom rate).',
      'Pick intra-state (CGST+SGST) or inter-state (IGST) supply.',
      'Read the base amount, CGST/SGST or IGST, and total payable.',
      'Copy the summary or export the calculation history as CSV.'],
    faqs: [
      ['Is this free and private?', 'Yes. No account, no watermark, no daily limit, and all calculations run in your browser — nothing is uploaded.'],
      ['What is the difference between CGST, SGST and IGST?', 'CGST and SGST apply to intra-state (same-state) supply and split the tax equally between centre and state; IGST applies to inter-state supply and goes to the centre.'],
      ['Can I use a custom GST rate?', 'Yes — select Custom… and enter any rate from 0% to 100%.'],
      ['Which slab applies to what?', 'The built-in slab guide lists common goods and services for 0%, 5%, 12%, 18% and 28% GST.'],
      ['Does it work offline?', 'Yes. Once the page loads it keeps working without a connection, and CSV export is handled entirely in the browser.']
    ]
  },

  'income-tax-calculator-india': {
    tagline: 'India income tax calculator — old vs new tax regime comparison with slab-wise breakdown, deductions, surcharge and 4% cess.',
    intro: [
      'Indian income tax has two regimes — old and new — with different slabs, deductions and exemptions. Choosing the right one can save thousands of rupees, but most calculators show only one regime or bury the comparison behind ads and sign-ups. The Income Tax Calculator (India) models both regimes side by side inside your browser, with no account and no data leaving your device.',
      'Enter your annual income, age category, financial year and eligible deductions (Section 80C, 80D, standard deduction, HRA exemption). The calculator computes taxable income, income tax, surcharge and 4% health & education cess under both regimes, then shows which regime is better and how much you save. A slab guide shows the old vs new regime rates for common income brackets.'
    ],
    features: [
      ['Old vs New regime comparison', 'Side-by-side tax liability under both regimes with a clear recommendation on which saves more.'],
      ['India tax slabs (FY 2025-26)', 'Current and previous financial year slabs with progressive slab-wise breakdown.'],
      ['Age-based exemption', 'Below 60, senior citizen (60–80) and super senior citizen (80+) basic exemption limits handled automatically.'],
      ['Deductions supported', 'Section 80C, Section 80D, standard deduction (₹50,000) and HRA exemption reduce taxable income under the old regime.'],
      ['Surcharge and cess', 'Surcharge on high incomes and 4% health & education cess computed automatically on top of base tax.'],
      ['Slab guide table', 'Compare old and new regime rates across common income slabs at a glance.'],
      ['Copy and CSV export', 'Copy a one-line summary or export regime comparison history as CSV, all handled in the browser.'],
    ],
    steps: [
      'Select the financial year and your age category.',
      'Enter your annual income and eligible deductions (80C, 80D, HRA exemption).',
      'Read the tax payable under both old and new regimes side by side.',
      'Review which regime is better and how much you save.',
      'Copy the summary or export the comparison as CSV.'],
    faqs: [
      ['Is this free and private?', 'Yes. No account, no watermark, no daily limit, and all calculations run in your browser — nothing is uploaded.'],
      ['Which regime should I choose?', 'The calculator shows both regimes and recommends the one with lower tax based on your income and deductions. Generally, the new regime suits those with few deductions; the old regime benefits those claiming 80C/80D/HRA.'],
      ['What deductions are allowed in the new regime?', 'The new regime allows limited deductions (mainly standard deduction of ₹50,000); most 80C/80D/HRA exemptions are not available. The calculator applies this automatically.'],
      ['Does surcharge apply to me?', 'Surcharge applies on higher income brackets (above ₹50 lakh). The calculator adds it automatically based on your total income.'],
      ['Does it work offline?', 'Yes. Once the page loads it works without a connection, and CSV export is handled entirely in the browser.']
    ]
  },  'ppf-calculator-india': {
    tagline: 'PPF maturity calculator with yearly contributions, 7.1% interest, 15-year lock-in, loan / partial withdrawal eligibility and tax benefits.',
    intro: [
      'Public Provident Fund (PPF) is one of India\u2019s most popular small-savings schemes, but working out the maturity value, interest accrual and lock-in rules by hand is tedious. The PPF Calculator models the full 15-year journey inside your browser, with no account and no data leaving your device.',
      'Enter your yearly contribution, interest rate, contribution years and current age. The calculator shows total contributed, interest earned, maturity value, Section 80C tax deduction and EEE tax-free status, plus loan-against-PPF and partial-withdrawal eligibility. A year-by-year schedule breaks down opening balance, contribution, interest and closing balance for every year, exportable as CSV.'
    ],
    features: [
      ['PPF maturity calculation', 'Yearly contributions growing at 7.1% annual compound interest over the 15-year lock-in period.'],
      ['Loan against PPF', 'Eligibility from the 3rd to 6th year, up to 25% of the balance at the end of the 2nd preceding year.'],
      ['Partial withdrawal', 'Eligible from the 7th year, up to 50% of the balance at the end of the 4th preceding year or the preceding year, whichever is lower.'],
      ['Tax benefit (Section 80C)', 'Contributions up to ₹1.5 lakh per year qualify for deduction; PPF enjoys EEE status — investment, interest and maturity are all tax-free.'],
      ['Contribution limits', 'Validates minimum ₹500 and maximum ₹1.5 lakh per year, as per PPF rules.'],
      ['Year-by-year schedule', 'Full table of opening balance, contribution, interest and closing balance for every year.'],
      ['Copy and CSV export', 'Copy a one-line summary or export the complete schedule as CSV, all handled in the browser.'],
    ],
    steps: [
      'Enter your yearly PPF contribution (₹500–₹1.5 lakh).',
      'Set the interest rate (default 7.1%), contribution years and your current age.',
      'Read the total contributed, interest earned, maturity value and tax benefit.',
      'Review loan and partial-withdrawal eligibility and the year-by-year schedule.',
      'Copy the summary or export the schedule as CSV.'],
    faqs: [
      ['Is this free and private?', 'Yes. No account, no watermark, no daily limit, and all calculations run in your browser — nothing is uploaded.'],
      ['What is the PPF interest rate?', 'The default is 7.1% per annum (compounded annually). The government reviews the rate quarterly; you can enter any rate in the calculator.'],
      ['When can I take a loan against PPF?', 'From the 3rd financial year up to the 6th, you can borrow up to 25% of the balance at the end of the 2nd preceding year.'],
      ['When can I make a partial withdrawal?', 'From the 7th financial year, up to 50% of the balance at the end of the 4th preceding year or the preceding year, whichever is lower.'],
      ['Does it work offline?', 'Yes. Once the page loads it works without a connection, and CSV export is handled entirely in the browser.']
    ]
  },

  'dti-ratio-calculator': {
    tagline: 'Calculate your front-end and back-end Debt-to-Income (DTI) ratio with Conventional, FHA, and VA lender benchmarks.',
    intro: [
      'Your Debt-to-Income (DTI) ratio is one of the primary numbers mortgage lenders, landlords, and auto-loan underwriters check before approving an application. It compares your recurring monthly debt obligations against your gross pre-tax monthly income, showing how much of your paycheck is already committed to existing payments.',
      'This free, 100% client-side DTI calculator separates your front-end ratio (housing costs alone) from your back-end ratio (housing plus auto loans, student loans, credit card minimums, and other debts). It also checks your numbers against Conventional (36% ideal, 43% max), VA (41%), and FHA (50%) benchmarks, and supports multiple currencies so anyone can plan a budget privately.'
    ],
    features: [
      'Front-End vs. Back-End DTI: Separately tracks housing-only DTI and total debt DTI so you know where you stand.',
      'Lender Qualification Benchmarks: Instant eligibility checks for Conventional, FHA, and VA loan guidelines.',
      '28% Max Housing Budget: Automatically calculates the recommended maximum monthly rent or mortgage payment for your income.',
      'Multi-Currency Support: Switch between USD, INR, EUR, GBP, CAD, and AUD with localized number formatting.',
      'Monthly or Annual Income Toggle: Enter either your monthly paycheck or annual salary without manual division.',
      '100% Private & Shareable: All calculations run locally in your browser with optional shareable result links.'
    ],
    steps: [
      'Select your preferred currency and choose whether to enter Monthly or Annual Gross Income.',
      'Enter your pre-tax gross income before taxes, health insurance, or retirement deductions.',
      'Add your monthly housing payment (rent or mortgage principal, interest, taxes, and insurance).',
      'Enter your other recurring monthly debt minimums (auto loans, student loans, credit cards, personal loans).',
      'Review your Front-End and Back-End DTI percentages, lender eligibility badges, and remaining cash flow.'
    ],
    faqs: [
      ['What is a good Debt-to-Income (DTI) ratio?', 'Most lenders consider a back-end DTI of 36% or lower to be healthy, with no more than 28% going toward housing (the 28/36 rule).'],
      ['What is the difference between front-end and back-end DTI?', 'Front-end DTI only counts your monthly housing cost (rent or mortgage PITI) divided by gross income. Back-end DTI includes housing plus all other recurring monthly debt payments.'],
      ['What DTI ratio do I need for a mortgage?', 'Conventional loans typically prefer 36% or less (up to 43%–45% with strong credit), VA loans use a 41% guideline, and FHA loans can allow up to 50% with compensating factors.'],
      ['Should I use gross or net income for DTI?', 'Lenders always calculate DTI using your gross (pre-tax) income, not your take-home pay.'],
      ['Are my financial numbers uploaded to a server?', 'No. Everything runs 100% locally in your browser. Nothing is stored or transmitted to any server.']
    ]
  },

  'house-affordability-calculator': {
    tagline: 'Estimate the maximum home price you can afford using your income, debts, down payment, and lender DTI rules.',
    intro: [
      'Before shopping for a home, knowing your realistic price ceiling saves months of wasted tours and prevents mortgage rejection. Lenders determine your borrowing power by balancing your gross income against existing monthly debt obligations, down payment size, interest rates, property taxes, and homeowners insurance.',
      'This free, 100% client-side House Affordability Calculator applies standard 28/36 Conventional, 31/43 FHA, and 36/45 Aggressive lender guidelines to compute your maximum home price and monthly PITI (Principal, Interest, Taxes, and Insurance) budget. Switch currencies anytime and share your scenario without creating an account.'
    ],
    features: [
      'Maximum Home Price & Loan Amount: Instantly computes your target purchase price and required mortgage.',
      'Lender DTI Rule Selector: Toggle between 28/36 Conservative, 31/43 FHA, and 36/45 Aggressive guidelines.',
      'Complete PITI Breakdown: Separates Principal & Interest, Property Tax, Home Insurance, and HOA fees.',
      'Multi-Currency Support: Works in USD, INR, EUR, GBP, CAD, and AUD with localized formatting.',
      '100% Private & Shareable: All math runs in your browser with optional shareable result links.'
    ],
    steps: [
      'Choose your currency and preferred lender DTI rule (28/36 is the standard benchmark).',
      'Enter your annual pre-tax household income and total monthly debt payments.',
      'Input your available down payment, expected mortgage interest rate, and loan term.',
      'Adjust the annual property tax rate, monthly home insurance, and HOA fees.',
      'Review your maximum affordable home price, loan amount, and monthly PITI breakdown.'
    ],
    faqs: [
      ['How much house can I afford on my salary?', 'A common rule of thumb is the 28/36 rule: spend no more than 28% of your gross monthly income on housing (PITI) and no more than 36% on total monthly debt.'],
      ['Does this calculator include property taxes and insurance?', 'Yes. It factors in your annual property tax rate, monthly homeowners insurance, and HOA fees so your PITI budget is realistic.'],
      ['What is the 28/36 rule?', 'The 28/36 rule is a conventional lending guideline stating your housing costs should not exceed 28% of gross income, and total debt payments should not exceed 36%.'],
      ['How does a larger down payment affect affordability?', 'A larger down payment lowers your required loan amount and monthly principal-and-interest payment, allowing you to afford a higher-priced home.'],
      ['Is my financial data kept private?', 'Yes. All calculations happen locally in your browser with zero server uploads.']
    ]
  },

  'budget-calculator': {
    tagline: 'Split your after-tax income into 50% Needs, 30% Wants, and 20% Savings & Debt with live overspending alerts.',
    intro: [
      'The 50/30/20 budget rule is one of the simplest, most effective frameworks for managing personal finances without tracking every single receipt. Popularized by Senator Elizabeth Warren, it divides your monthly take-home pay into three clear buckets: 50% for essential Needs, 30% for lifestyle Wants, and 20% for Savings and extra Debt payoff.',
      'This free, 100% client-side 50/30/20 Budget Calculator computes your exact monthly dollar targets and compares them against your actual spending in real time. You can toggle between monthly and annual after-tax income, switch currencies, and spot overspending immediately without creating an account.'
    ],
    features: [
      'Instant 50/30/20 Breakdown: Automatically calculates your Needs, Wants, and Savings targets.',
      'Actual vs. Target Tracking: Visual progress bars highlight where you are under or over budget.',
      'Monthly or Annual Income Mode: Enter your paycheck or annual take-home pay.',
      'Multi-Currency Support: Works in USD, INR, EUR, GBP, CAD, and AUD.',
      '100% Private & Shareable: All calculations run locally in your browser.'
    ],
    steps: [
      'Select your currency and choose Monthly or Annual After-Tax Income.',
      'Enter your total take-home pay (after taxes and payroll deductions).',
      'Input your actual monthly spending for Needs (rent, groceries, utilities, minimum debt).',
      'Enter your actual monthly spending for Wants (dining out, entertainment, subscriptions).',
      'Enter your monthly Savings & extra Debt contributions and review your budget balance.'
    ],
    faqs: [
      ['What is the 50/30/20 budget rule?', 'It is a budgeting method that allocates 50% of your after-tax income to Needs, 30% to Wants, and 20% to Savings and debt repayment.'],
      ['Should I use gross or net income?', 'Always use net (after-tax) take-home income for the 50/30/20 rule.'],
      ['What counts as a Need vs. a Want?', 'Needs are essentials you cannot skip (housing, groceries, utilities, healthcare, minimum debt payments). Wants are discretionary upgrades (dining out, travel, streaming, hobbies).'],
      ['What if my Needs exceed 50%?', 'In high-cost-of-living cities, Needs may reach 55%–60%. You can temporarily trim Wants to 20%–25% while keeping Savings as close to 20% as possible.'],
      ['Is my budget data saved on a server?', 'No. Everything runs 100% locally in your browser with zero server uploads.']
    ]
  },

  'inflation-calculator': {
    tagline: 'Calculate how inflation erodes purchasing power and increases future costs over any timeframe.',
    intro: [
      'Inflation quietly reduces what a dollar can buy every year. Even a modest 3% annual inflation rate cuts your money\'s purchasing power by roughly 26% over 10 years, meaning you need significantly more income or investment growth just to maintain the same standard of living.',
      'This free, 100% client-side Inflation & Purchasing Power Calculator shows both sides of inflation: how much a purchase will cost in the future, and what today\'s cash will be worth after inflation. Choose from historical US or Fed target presets, enter any custom rate, and switch currencies anytime.'
    ],
    features: [
      'Future Cost & Purchasing Power: See both future equivalent prices and eroded cash value.',
      'Inflation Rate Presets: Quick-select US Historical (3.2%), Fed Target (2.0%), or High Inflation (5.5%).',
      'Cumulative Impact Metrics: Displays total cumulative inflation % and purchasing power lost.',
      'Multi-Currency Support: Works in USD, INR, EUR, GBP, CAD, and AUD.',
      '100% Private & Shareable: Runs locally in your browser with zero server uploads.'
    ],
    steps: [
      'Select your currency and optionally pick a preset inflation rate.',
      'Enter your starting amount or the current cost of an item.',
      'Set the annual inflation rate (%) and the number of years.',
      'Review the future equivalent cost, future purchasing power, and cumulative inflation %.'
    ],
    faqs: [
      ['How is future purchasing power calculated?', 'Future purchasing power equals your starting amount divided by (1 + r)^n, where r is the annual inflation rate and n is the number of years.'],
      ['What is the average US inflation rate?', 'Historically, US Consumer Price Index (CPI) inflation has averaged around 3.2% per year, while the Federal Reserve targets 2.0%.'],
      ['Why does inflation matter for retirement?', 'If your retirement savings earn less than the inflation rate, your real purchasing power shrinks every year.'],
      ['Is my data sent to any server?', 'No. All calculations run 100% locally in your browser.']
    ]
  },

  'roi-calculator': {
    tagline: 'Calculate Total ROI %, Net Profit, Annualized ROI (CAGR), and investment multiple in seconds.',
    intro: [
      'Return on Investment (ROI) is the universal yardstick for comparing stocks, real estate, marketing campaigns, and business projects. While total ROI shows your overall percentage gain, it ignores time — a 50% return in 1 year is very different from a 50% return over 10 years.',
      'This free, 100% client-side ROI & Annualized Return Calculator computes both your Total ROI and your Compound Annual Growth Rate (CAGR), along with net profit and investment multiple, across multiple currencies with zero server uploads.'
    ],
    features: [
      'Total ROI & Net Profit: Instantly see your percentage return and dollar gain or loss.',
      'Annualized ROI (CAGR): Normalizes returns across any holding period in years.',
      'Investment Multiple: Shows how many times your initial capital grew (e.g., 1.55x).',
      'Multi-Currency Support: Works in USD, INR, EUR, GBP, CAD, and AUD.',
      '100% Private & Shareable: Runs locally in your browser with optional shareable links.'
    ],
    steps: [
      'Select your preferred currency.',
      'Enter the initial Amount Invested (cost basis).',
      'Enter the Amount Returned (final value).',
      'Set the Holding Period in years and review Total ROI, CAGR, and Net Profit.'
    ],
    faqs: [
      ['What is the formula for ROI?', 'ROI = ((Final Value - Initial Investment) / Initial Investment) x 100.'],
      ['What is Annualized ROI (CAGR)?', 'CAGR is the smoothed annual rate of return over the holding period: ((Final / Initial) ^ (1 / Years) - 1) x 100.'],
      ['Is my investment data private?', 'Yes. Everything runs 100% locally in your browser.']
    ]
  },

  'profit-margin-calculator': {
    tagline: 'Calculate Gross Profit Margin %, Markup %, and Gross Profit from your cost and selling price.',
    intro: [
      'Confusing profit margin with markup is one of the most common pricing mistakes in retail, e-commerce, and freelancing. Margin measures profit as a percentage of your selling price (revenue), while markup measures profit as a percentage of your cost.',
      'This free, 100% client-side Profit Margin & Markup Calculator computes both metrics side-by-side along with your gross profit and cost ratio, across multiple currencies with zero server uploads.'
    ],
    features: [
      'Margin & Markup Side-by-Side: Instantly see both Gross Margin % and Markup %.',
      'Gross Profit & Cost Ratio: Displays exact dollar profit and cost percentage of revenue.',
      'Multi-Currency Support: Works in USD, INR, EUR, GBP, CAD, and AUD.',
      '100% Private & Shareable: Runs locally in your browser with optional shareable links.'
    ],
    steps: [
      'Select your preferred currency.',
      'Enter your Cost of Goods (COGS).',
      'Enter your Selling Price / Revenue.',
      'Review Gross Profit Margin %, Markup %, and Gross Profit.'
    ],
    faqs: [
      ['What is the difference between margin and markup?', 'Margin = (Revenue - Cost) / Revenue. Markup = (Revenue - Cost) / Cost. A 50% markup equals a 33.33% profit margin.'],
      ['How do I calculate profit margin?', 'Subtract cost from revenue, divide by revenue, and multiply by 100.'],
      ['Is my pricing data private?', 'Yes. Everything runs 100% locally in your browser.']
    ]
  },

  'break-even-calculator': {
    tagline: 'Calculate your Break-Even Units, Break-Even Revenue, and Contribution Margin in seconds.',
    intro: [
      'Knowing your break-even point tells you the exact number of units you must sell before your business covers all fixed and variable costs and starts generating a profit. It is essential for pricing products, evaluating new launches, and setting realistic sales targets.',
      'This free, 100% client-side Break-Even Point Calculator computes your break-even units, break-even revenue, contribution margin per unit, and the exact sales volume needed to hit a target profit — across multiple currencies with zero server uploads.'
    ],
    features: [
      'Break-Even Units & Revenue: Instantly see how many units and dollars you need to cover costs.',
      'Contribution Margin Analysis: Displays both dollar margin per unit and margin ratio %.',
      'Target Profit Planner: Enter a desired profit goal to see required unit sales.',
      'Multi-Currency Support: Works in USD, INR, EUR, GBP, CAD, and AUD.',
      '100% Private & Shareable: Runs locally in your browser with optional shareable links.'
    ],
    steps: [
      'Select your preferred currency.',
      'Enter your Total Fixed Costs (rent, salaries, software, overhead).',
      'Enter your Variable Cost per Unit and Selling Price per Unit.',
      'Optionally enter a Target Profit to see required sales volume.'
    ],
    faqs: [
      ['What is the break-even point formula?', 'Break-Even Units = Fixed Costs / (Selling Price per Unit - Variable Cost per Unit).'],
      ['What is contribution margin?', 'Contribution margin is the selling price per unit minus the variable cost per unit — the amount each sale contributes toward covering fixed costs.'],
      ['Is my business data private?', 'Yes. Everything runs 100% locally in your browser.']
    ]
  },

  'cd-calculator': {
    tagline: 'Calculate your Certificate of Deposit (CD) maturity balance, total interest earned, and effective APY.',
    intro: [
      'A Certificate of Deposit (CD) locks in a guaranteed interest rate for a fixed term, making it a popular low-risk savings vehicle. Because banks compound CD interest on different schedules — daily, monthly, quarterly, or annually — comparing two offers requires looking at the effective Annual Percentage Yield (APY).',
      'This free, 100% client-side CD Calculator computes your exact ending balance at maturity, total interest earned, and effective APY across any term in months and multiple currencies.'
    ],
    features: [
      'Maturity Balance & Interest: See your exact payout and total interest earned.',
      'Compounding Frequency Selector: Compare Daily, Monthly, Quarterly, and Annual compounding.',
      'Effective APY Calculation: Automatically converts APR and compounding frequency into APY.',
      'Multi-Currency Support: Works in USD, INR, EUR, GBP, CAD, and AUD.',
      '100% Private & Shareable: Runs locally in your browser with optional shareable links.'
    ],
    steps: [
      'Select your currency and compounding frequency.',
      'Enter your Initial Deposit amount.',
      'Enter the annual Interest Rate (APR %) and CD Term in months.',
      'Review your Ending Balance at Maturity, Total Interest Earned, and Effective APY.'
    ],
    faqs: [
      ['What is the difference between APR and APY on a CD?', 'APR is the stated annual interest rate, while APY includes the effect of compounding over the year.'],
      ['Does daily compounding earn more than monthly?', 'Yes, slightly more because interest is calculated and added to your balance every day.'],
      ['Is my savings data private?', 'Yes. Everything runs 100% locally in your browser.']
    ]
  },

  'dividend-calculator': {
    tagline: 'Calculate your Annual, Quarterly, and Monthly Dividend Income and Dividend Yield % in seconds.',
    intro: [
      'Dividend investing lets you build a steady stream of passive cash flow from stocks and ETFs. Knowing your exact dividend yield and monthly payout helps you plan retirement income, compare income stocks, and track portfolio milestones.',
      'This free, 100% client-side Dividend Yield & Income Calculator computes your annual, quarterly, and monthly dividend payouts alongside your dividend yield percentage and total portfolio value across multiple currencies.'
    ],
    features: [
      'Annual, Quarterly & Monthly Income: Instantly see your passive cash flow breakdown.',
      'Dividend Yield %: Automatically computes yield from annual dividend per share and share price.',
      'Portfolio Value: Tracks total position value based on shares held.',
      'Multi-Currency Support: Works in USD, INR, EUR, GBP, CAD, and AUD.',
      '100% Private & Shareable: Runs locally in your browser with optional shareable links.'
    ],
    steps: [
      'Select your preferred currency.',
      'Enter the Current Share Price and Number of Shares Held.',
      'Enter the Annual Dividend per Share.',
      'Review your Annual, Quarterly, and Monthly Dividend Income plus Dividend Yield %.'
    ],
    faqs: [
      ['How is dividend yield calculated?', 'Dividend Yield = (Annual Dividend per Share / Current Share Price) x 100.'],
      ['Is dividend income paid monthly or quarterly?', 'Most US stocks pay quarterly, while some REITs and ETFs pay monthly. This calculator shows both.'],
      ['Is my portfolio data private?', 'Yes. Everything runs 100% locally in your browser.']
    ]
  },

  'simple-interest-calculator': {
    tagline: 'Calculate Simple Interest, Total Maturity Amount, and Monthly Interest in seconds.',
    intro: [
      'Simple interest is calculated only on the original principal amount, making it easy to understand for short-term loans, car financing, promissory notes, and basic savings. Unlike compound interest, simple interest does not charge or earn interest on previously accrued interest.',
      'This free, 100% client-side Simple Interest Calculator computes your total interest, ending maturity amount, and average monthly interest across years or months in multiple currencies.'
    ],
    features: [
      'Instant Simple Interest & Total: Computes I = P x R x T and total maturity balance.',
      'Years or Months Toggle: Enter your time period in either years or months.',
      'Monthly Interest Breakdown: Shows the average monthly interest earned or owed.',
      'Multi-Currency Support: Works in USD, INR, EUR, GBP, CAD, and AUD.',
      '100% Private & Shareable: Runs locally in your browser with optional shareable links.'
    ],
    steps: [
      'Select your currency and time unit (Years or Months).',
      'Enter your Principal Amount.',
      'Enter the Annual Interest Rate (%) and Time Period.',
      'Review Total Simple Interest, Total Maturity Amount, and Monthly Interest.'
    ],
    faqs: [
      ['What is the formula for simple interest?', 'Simple Interest = Principal x Rate x Time (in years).'],
      ['How is simple interest different from compound interest?', 'Simple interest is calculated only on the principal, whereas compound interest is calculated on principal plus accumulated interest.'],
      ['Is my financial data private?', 'Yes. Everything runs 100% locally in your browser.']
    ]
  },

  'mortgage-payoff-calculator': {
    tagline: 'See how many years and thousands in interest you save by adding extra mortgage principal payments.',
    intro: [
      'Even a small extra monthly payment toward your mortgage principal can shave years off your loan term and save tens of thousands of dollars in interest. Because mortgage interest is front-loaded, every extra dollar paid toward principal reduces all future interest charges.',
      'This free, 100% client-side Mortgage Payoff & Extra Payment Calculator compares your original payoff schedule against an accelerated schedule with extra monthly or annual payments, across multiple currencies.'
    ],
    features: [
      'Interest & Time Saved: Instantly see total interest saved and years/months shaved off.',
      'Extra Monthly & Annual Payments: Combine recurring monthly and yearly lump-sum payments.',
      'Original vs. Accelerated Comparison: View base P&I, original interest, and new payoff timeline.',
      'Multi-Currency Support: Works in USD, INR, EUR, GBP, CAD, and AUD.',
      '100% Private & Shareable: Runs locally in your browser with optional shareable links.'
    ],
    steps: [
      'Select your preferred currency.',
      'Enter your Remaining Loan Balance, Interest Rate (APR %), and Remaining Term (Years).',
      'Add your planned Extra Monthly Principal Payment and/or Extra Annual Payment.',
      'Review Total Interest Saved, Time Saved, and your New Payoff Time.'
    ],
    faqs: [
      ['How much interest does an extra $200/month save on a mortgage?', 'On a typical $300,000 30-year mortgage at 6.5%, an extra $200/month can save over $75,000 in interest and cut nearly 6 years off the loan.'],
      ['Should extra payments go toward principal?', 'Yes. Always specify to your lender that extra payments should be applied directly to principal.'],
      ['Is my loan data private?', 'Yes. Everything runs 100% locally in your browser.']
    ]
  },

  'rule-of-72-calculator': {
    tagline: 'Calculate how many years it takes to double your money using the Rule of 72 and exact compound math.',
    intro: [
      'The Rule of 72 is a classic mental-math shortcut for estimating how long an investment takes to double: simply divide 72 by your annual rate of return. While it is remarkably accurate for returns between 6% and 10%, exact logarithmic compounding gives the precise answer for any rate.',
      'This free, 100% client-side Rule of 72 & Doubling Time Calculator compares the Rule of 72 estimate against exact compound doubling time, shows your tripling time (3x), and formats your doubled value in multiple currencies.'
    ],
    features: [
      'Rule of 72 vs. Exact Math: Side-by-side comparison of 72/r and ln(2)/ln(1+r).',
      '2x & 3x Milestones: Shows your doubled value and exact tripling time.',
      'Multi-Currency Support: Works in USD, INR, EUR, GBP, CAD, and AUD.',
      '100% Private & Shareable: Runs locally in your browser with optional shareable links.'
    ],
    steps: [
      'Select your preferred currency.',
      'Enter your expected Annual Return or Interest Rate (%).',
      'Enter your Starting Investment Amount.',
      'Review Rule of 72 Doubling Time, Exact Doubling Time, and Tripling Time.'
    ],
    faqs: [
      ['What is the Rule of 72?', 'The Rule of 72 states that dividing 72 by your annual interest rate gives the approximate number of years needed to double your money.'],
      ['How accurate is the Rule of 72?', 'It is very accurate for rates between 6% and 10%. For very high or very low rates, exact logarithmic compounding is more precise.'],
      ['Is my financial data private?', 'Yes. Everything runs 100% locally in your browser.']
    ]
  },

  'cap-rate-calculator': {
    tagline: 'Calculate Cap Rate %, Net Operating Income (NOI), and Gross Rent Multiplier (GRM) for rental properties.',
    intro: [
      'Capitalization Rate (Cap Rate) is the go-to metric real estate investors use to compare rental properties on an apples-to-apples basis, independent of financing. By dividing Net Operating Income (NOI) by the property purchase price, Cap Rate reveals the unlevered annual yield of an investment.',
      'This free, 100% client-side Cap Rate & Rental Property Calculator factors in vacancy rate and annual operating expenses to compute Effective Gross Income, NOI, Cap Rate %, and Gross Rent Multiplier (GRM) across multiple currencies.'
    ],
    features: [
      'Cap Rate & NOI: Instantly calculates annual Net Operating Income and Capitalization Rate %.',
      'Vacancy Rate Adjustment: Accounts for realistic vacancy loss before expenses.',
      'Gross Rent Multiplier (GRM): Quick-check ratio of property price to gross annual rent.',
      'Multi-Currency Support: Works in USD, INR, EUR, GBP, CAD, and AUD.',
      '100% Private & Shareable: Runs locally in your browser with optional shareable links.'
    ],
    steps: [
      'Select your preferred currency.',
      'Enter the Property Purchase Price and Gross Monthly Rent.',
      'Set your expected Vacancy Rate (%) and Annual Operating Expenses.',
      'Review Cap Rate %, Net Operating Income (NOI), and GRM.'
    ],
    faqs: [
      ['What is a good Cap Rate for a rental property?', 'Many investors target 5% to 8% in stable markets, while higher-risk or value-add properties may target 8% to 10%+.'],
      ['Does Cap Rate include mortgage payments?', 'No. Cap Rate measures unlevered return using Net Operating Income (NOI), which excludes debt service (mortgage principal and interest).'],
      ['Is my property data private?', 'Yes. Everything runs 100% locally in your browser.']
    ]
  },

  'debt-snowball-calculator': {
    tagline: 'Compare Debt Snowball vs. Debt Avalanche payoff timelines and total interest saved.',
    intro: [
      'When paying off multiple credit cards or loans, two proven strategies stand out: the Debt Snowball (paying off the smallest balance first for quick psychological wins) and the Debt Avalanche (paying off the highest APR first to minimize total interest).',
      'This free, 100% client-side Debt Snowball vs. Avalanche Calculator lets you enter all your debts and extra monthly payment to compare both strategies side-by-side in real time across multiple currencies.'
    ],
    features: [
      'Snowball vs. Avalanche Side-by-Side: Compare exact payoff months and total interest paid.',
      'Unlimited Debts: Add or remove credit cards, auto loans, and personal loans.',
      'Extra Monthly Payment: See how adding even $100–$250/month accelerates your debt-free date.',
      'Multi-Currency Support: Works in USD, INR, EUR, GBP, CAD, and AUD.',
      '100% Private & Shareable: Runs locally in your browser with zero server uploads.'
    ],
    steps: [
      'Select your currency and enter your Extra Monthly Payment.',
      'Enter each debt name, current balance, APR %, and minimum monthly payment.',
      'Compare the Debt Snowball and Debt Avalanche payoff times and total interest.'
    ],
    faqs: [
      ['Which is better: Debt Snowball or Debt Avalanche?', 'Debt Avalanche saves the most money on interest, while Debt Snowball gives faster early wins by eliminating small balances first.'],
      ['Is my debt information private?', 'Yes. Everything runs 100% locally in your browser.']
    ]
  }
,
  'favicon-generator': {
    tagline: 'Create favicon.ico, Apple Touch Icons, Android Chrome PNGs, and site.webmanifest 100% locally in your browser.',
    intro: [
      'A crisp favicon makes your website instantly recognizable in crowded browser tabs, bookmarks, and mobile home screens. Our free Favicon Generator lets you design or convert favicons from text initials, emojis, or any uploaded PNG, JPG, SVG, or WebP image without uploading anything to a remote server.',
      'Unlike ad-heavy converters that force server uploads or limit sizes, everything renders on an HTML5 Canvas right inside your browser. Export a real multi-resolution favicon.ico (16x16 and 32x32), individual PNGs up to 512x512, a ready-to-use site.webmanifest, and copy-paste HTML head tags in seconds.'
    ],
    features: [
      'Three creation modes: Text/Initials, Emoji picker, or Image upload (PNG, JPG, SVG, WebP)',
      'Real binary favicon.ico export containing both 16x16 and 32x32 icons',
      'All standard sizes: 16x16, 32x32, 48x48, 180x180 Apple Touch Icon, 192x192, and 512x512',
      'Customizable corner radius, padding, background color, transparent background, and text color',
      'Live browser tab preview plus one-click site.webmanifest and HTML <head> tag generator',
      '100% client-side processing — your brand logo never leaves your device'
    ],
    steps: [
      'Choose Text / Initials, Emoji, or Upload Image as your favicon source.',
      'Customize background color (or enable transparent background), text color, corner radius, and padding.',
      'Check the live browser tab preview and individual size previews (16x16 through 512x512).',
      'Click Download favicon.ico, download any individual PNG size, and grab site.webmanifest.',
      'Click Copy HTML and paste the <link> tags into your website <head> section.'
    ],
    faqs: [
      ['Is this Favicon Generator completely free?', 'Yes, it is 100% free with no watermarks, no daily limits, and no sign-up required.'],
      ['Are my logos or images uploaded to a server?', 'No. All image resizing, canvas rendering, and ICO packaging happen locally in your browser.'],
      ['What sizes are included in favicon.ico?', 'The generated favicon.ico bundles both 16x16 and 32x32 PNG-compressed icon frames for crisp display across all browsers.'],
      ['Does it generate Apple Touch Icon and Android Chrome icons?', 'Yes, you can download 180x180 for Apple Touch Icon and 192x192 / 512x512 for Android Chrome and PWA manifests.'],
      ['Can I make a transparent favicon?', 'Yes, simply check the Transparent background option and export your ICO or PNGs.']
    ]
  },
  'svg-wave-generator': {
    tagline: 'Design smooth, sharp, and layered SVG waves with gradients and instant SVG/PNG export.',
    intro: [
      'SVG waves are one of the cleanest ways to break up website sections, hero banners, and footers without adding heavy image files. Our free SVG Wave Generator lets you craft custom single or multi-layered waves right in your browser.',
      'Adjust wave complexity, height, opacity, and vertical orientation in real time, apply dual-color linear gradients, and export clean, lightweight SVG markup or a high-resolution PNG with zero watermarks.'
    ],
    features: [
      'Smooth Bezier and sharp polygon wave modes',
      'Support for 1 to 4 overlapping translucent wave layers',
      'Custom dual-color linear gradient or solid color fill',
      'Vertical flip toggle for top or bottom section dividers',
      'One-click Copy SVG, Download .svg, and Download .png (1440x320)',
      '100% client-side — fast, private, and ad-free'
    ],
    steps: [
      'Select Smooth Wave or Sharp Wave style.',
      'Adjust Layers, Peaks, Wave Height, and Opacity sliders.',
      'Pick your Primary and Gradient End colors (or toggle Gradient Fill off).',
      'Click Randomize Wave until you find a shape you like.',
      'Copy the SVG code or download the .svg / .png file.'
    ],
    faqs: [
      ['Is the SVG Wave Generator free for commercial projects?', 'Yes, all generated SVG and PNG files are 100% free for personal and commercial websites.'],
      ['Why use SVG waves instead of PNG backgrounds?', 'SVG waves are resolution-independent, crisp on Retina displays, and typically under 1 KB in size.'],
      ['Can I flip the wave upside down?', 'Yes, toggle Flip Vertical to invert the wave for top-of-section dividers.'],
      ['Does it support layered waves?', 'Yes, you can stack up to 4 wave layers with automatic opacity stepping.'],
      ['Can I export as PNG too?', 'Yes, click Download PNG to export a 1440x320 transparent PNG image.']
    ]
  },
  'qr-code-scanner': {
    tagline: 'Scan QR codes and barcodes from images or your live camera 100% privately in your browser.',
    intro: [
      'Need to read a QR code from a screenshot, receipt, or printed flyer without installing a bloated mobile app? Our free QR Code Scanner decodes QR codes and common barcodes right inside your browser using the native BarcodeDetector API.',
      'Whether you upload an image file or point your device camera at a code, everything is processed locally on your device. Detected URLs are highlighted with an instant Open Link button, and recent scans stay in your session history for quick copying.'
    ],
    features: [
      'Two scan modes: Upload an image file or use your live device camera',
      'Decodes QR codes plus EAN-13, EAN-8, Code 128, UPC-A, and UPC-E barcodes',
      'Automatic URL detection with one-click Open Link button',
      'One-click Copy Result and session-only Recent Scans history',
      '100% client-side — zero server uploads, zero tracking, zero ads'
    ],
    steps: [
      'Choose an image file to scan, or click Start Camera and allow camera access.',
      'Point your camera at the QR code or wait a moment for the image to decode.',
      'View the decoded text or URL in the Decoded Result box.',
      'Click Copy Result to copy to your clipboard, or Open Link if it is a website URL.',
      'Click any item in Recent Scans to revisit it during your session.'
    ],
    faqs: [
      ['Is this QR Code Scanner free and safe?', 'Yes, it is 100% free and runs locally in your browser with no server uploads.'],
      ['Can I scan a QR code from a screenshot?', 'Yes, simply select the screenshot using the Scan from Image file picker.'],
      ['Does it work on mobile phones?', 'Yes, it works on Android Chrome and modern mobile browsers with rear camera support.'],
      ['What barcode formats are supported?', 'It supports QR codes as well as EAN-13, EAN-8, Code 128, UPC-A, and UPC-E barcodes.'],
      ['Is my camera video recorded or sent anywhere?', 'No. All video frames are analyzed locally in memory and never leave your device.']
    ]
  },
  'markdown-to-html-converter': {
    tagline: 'Convert Markdown to clean, semantic HTML with live preview and instant .html export.',
    intro: [
      'Writing documentation, blog posts, or README files in Markdown is fast, but publishing them often requires clean HTML. Our free Markdown to HTML Converter transforms your Markdown into semantic HTML instantly inside your browser.',
      'Edit in a responsive split-pane workspace, toggle between Live Preview and Raw HTML, check live word and character counts, and copy or download your finished .html or .md file with zero server uploads.'
    ],
    features: [
      'Real-time split-pane Markdown editor and live preview',
      'Supports headings, bold, italic, inline code, fenced code blocks, lists, blockquotes, and links',
      'Safe DOM-based preview with zero XSS risk',
      'One-click Copy HTML, Download .html, and Download .md',
      'Live word and character counter',
      '100% client-side — your drafts never leave your device'
    ],
    steps: [
      'Type or paste your Markdown into the Markdown Input editor (or click Load Sample).',
      'Watch the Live Preview update in real time as you type.',
      'Click Raw HTML to inspect the generated HTML markup.',
      'Click Copy HTML to copy the markup to your clipboard.',
      'Or click Download .html / Download .md to save the file locally.'
    ],
    faqs: [
      ['Is this Markdown to HTML Converter free?', 'Yes, it is 100% free with no limits, no sign-up, and no ads.'],
      ['Is my Markdown text uploaded to a server?', 'No. All parsing and HTML generation happen locally in your browser.'],
      ['Can I download a complete HTML file?', 'Yes, clicking Download .html exports a complete HTML5 document ready to open in any browser.'],
      ['Does it support code blocks and lists?', 'Yes, it supports fenced code blocks, inline code, ordered/unordered lists, blockquotes, links, and headings.'],
      ['Does it work offline?', 'Yes, once loaded, Tools Maya works offline as a PWA.']
    ]
  },

  'signature-maker': {
    tagline: 'Signature maker — draw, type or clean up a signature and export a transparent PNG or SVG.',
    intro: [
      'A signature is still required on contracts, tax forms, lease agreements and job offers, but scanning a paper signature means printing, signing and photographing a page. This maker lets you create a clean signature in the browser instead: draw it with a mouse or finger, type your name in a script font and adjust the slant, or upload a photo of an existing signature and knock out the paper background with a threshold slider.',
      'The drawing engine smooths pointer input into quadratic curves, so strokes from a phone screen do not look jagged. Export a transparent PNG at 600, 1200 or 2400 pixels wide for forms and documents, or a true vector SVG that stays sharp at any size. There is no sign-up, no watermark, and the signature never leaves your device — which matters more for a signature than almost anything else you type online.'
    ],
    features: [
      ['Draw with finger or mouse', 'Smoothed stroke rendering with adjustable pen width and ink colour.'],
      ['Type in a script font', 'Five cursive font stacks with a slant slider and live preview.'],
      ['Clean up an uploaded photo', 'Load a picture of your signature and remove a white background with a threshold control.'],
      ['Transparent PNG export', 'Download at 600, 1200 or 2400 pixels wide with a real transparent background.'],
      ['Vector SVG export', 'Export a scalable SVG from draw and type modes that never blurs.'],
      ['Nothing uploaded', 'The canvas stays in your browser tab — no account, no watermark, no server copy of your signature.']
    ],
    steps: [
      'Choose Draw, Type or Upload at the top of the tool.',
      'Draw inside the box, type your name and pick a script font, or upload a photo of your signature.',
      'Adjust the ink colour, pen width or background threshold until the preview looks right.',
      'Pick the export size you need for the document.',
      'Download the transparent PNG or SVG, or copy the image straight to the clipboard.'
    ],
    faqs: [
      ['Is the signature maker free?', 'Yes. There is no account, no watermark, no daily limit and no ads covering the canvas.'],
      ['Is my signature uploaded anywhere?', 'No. Drawing, typing and background removal all happen in your browser tab. Nothing is sent to a server.'],
      ['Does the PNG have a transparent background?', 'Yes. The exported PNG keeps only the ink, so it sits cleanly on top of a PDF or form.'],
      ['Can I use it on a phone?', 'Yes. The canvas accepts touch input and the strokes are smoothed, so a finger signature still looks natural.'],
      ['Can I fix a signature I already scanned?', 'Upload the photo and raise the background threshold until the paper disappears, then export a transparent PNG.'],
      ['Is a signature made this way legally valid?', 'Electronic signatures are widely accepted for many contracts, but rules differ by country and document type. Check the requirements for anything legally binding.']
    ]
  },

  'time-card-calculator': {
    tagline: 'Weekly time card calculator — clock-in and clock-out to hours, overtime split and gross pay.',
    intro: [
      'Adding up a week of shifts by hand is where payroll mistakes start: an unpaid lunch forgotten, a shift that ran past midnight counted as negative, overtime split at the wrong hour. This calculator takes the raw numbers from a time card — clock-in, clock-out and break minutes for each day — and returns the weekly total, the regular and overtime split, and an estimated gross pay if you enter an hourly rate.',
      'Overnight shifts are handled properly: if the clock-out time is earlier than the clock-in time, the tool treats it as the next day. Breaks are deducted per day, totals can be optionally rounded to the nearest 5, 10 or 15 minutes to match a payroll policy, and the finished week exports as a CSV or prints as a clean one-page time card. Everything runs in your browser, so nobody else sees your hours.'
    ],
    features: [
      ['Seven-day timesheet', 'Clock-in and clock-out inputs for each day of the week with automatic hour totals.'],
      ['Overnight shift support', 'A clock-out earlier than clock-in is correctly counted as the next day instead of a negative shift.'],
      ['Break deduction and rounding', 'Deduct unpaid break minutes per day and optionally round totals to 5, 10 or 15 minutes.'],
      ['Regular and overtime split', 'Set the weekly overtime threshold and multiplier to separate regular hours from overtime.'],
      ['Optional gross pay estimate', 'Enter an hourly rate to see estimated pay including the overtime premium.'],
      ['CSV export and printable time card', 'Download the week as CSV or print a clean one-page time card — 100% local, no sign-up.']
    ],
    steps: [
      'Enter the clock-in and clock-out time for each day you worked.',
      'Add any unpaid break minutes for that day.',
      'Set the weekly overtime threshold (40 is the US FLSA default) and the overtime multiplier.',
      'Optionally enter an hourly rate to estimate gross pay for the week.',
      'Download the CSV for payroll, or print the one-page time card.'
    ],
    faqs: [
      ['Is this time card calculator free?', 'Yes. There is no account, no limit on how many weeks you calculate, and no ads inside the timesheet.'],
      ['Does it handle overnight shifts?', 'Yes. If the clock-out time is earlier than the clock-in time, the tool treats the shift as ending the next day and counts the full hours.'],
      ['How does the overtime split work?', 'Hours above the weekly threshold are counted as overtime and paid at the multiplier you set — 1.5x by default, the US FLSA standard.'],
      ['Can I deduct lunch breaks?', 'Yes. Enter the unpaid break minutes for each day and they are subtracted from that day’s hours before totals are calculated.'],
      ['Is my timesheet uploaded?', 'No. Every calculation happens in your browser tab and nothing is sent to a server.'],
      ['Can I use it for bi-weekly payroll?', 'Yes. Add two weeks of days using the same form twice, or download each week as CSV and combine them in your payroll sheet.']
    ]
  },
  'sql-formatter': {
    tagline: 'Format, beautify, and minify SQL queries 100% client-side with zero server uploads.',
    intro: [
      'Unformatted SQL queries crammed onto a single line are hard to debug, review, and maintain. Whether you are inspecting a complex multi-join report, cleaning up ORM-generated queries, or preparing a migration script for code review, clean indentation and consistent keyword casing make every clause immediately readable.',
      'Tools Maya SQL Formatter & Beautifier runs 100% locally in your browser. Unlike ad-heavy online formatters that send your proprietary table names, column schemas, and business logic to remote servers, nothing ever leaves your device. Switch between Standard SQL, PostgreSQL, MySQL, and SQLite, customize indentation (2 spaces, 4 spaces, or tabs), toggle UPPERCASE/lowercase keywords, minify queries for production logs, or download the result as a .sql file.'
    ],
    features: [
      'Instant SQL beautification with clean line breaks before SELECT, FROM, WHERE, JOIN, GROUP BY, and ORDER BY',
      'Dialect selector supporting Standard SQL, PostgreSQL, MySQL, and SQLite',
      'Custom indentation (2 spaces, 4 spaces, or Tab) and keyword casing (UPPERCASE, lowercase, Preserve)',
      'One-click SQL minifier to compress queries into compact single-line strings',
      'Live line, character, and statement counter plus one-click Copy and .sql file download',
      '100% client-side execution — your database schemas and queries never leave your browser'
    ],
    steps: [
      'Paste your raw or minified SQL query into the Input SQL editor (or click Load Sample to test).',
      'Choose your preferred SQL dialect, indentation style (2 spaces, 4 spaces, or Tab), and keyword casing.',
      'Click Format SQL to beautify the query with clean clause alignment, or click Minify to compress it.',
      'Review the formatted output and live line/character/statement stats.',
      'Click Copy to copy the formatted SQL to your clipboard or Download .sql to save it locally.'
    ],
    faqs: [
      ['Is my SQL query sent to a server?', 'No. All tokenization and formatting happen 100% locally in your browser. Your table names, queries, and schemas never leave your device.'],
      ['Which SQL dialects are supported?', 'You can format Standard SQL, PostgreSQL, MySQL, and SQLite queries including JOINs, CTEs (WITH), subqueries, and comments.'],
      ['Can I minify SQL queries as well?', 'Yes. Click the Minify button to strip comments and extra whitespace into a compact single-line query.'],
      ['Can I change keyword casing to lowercase?', 'Yes. Use the Keywords dropdown to switch between UPPERCASE, lowercase, or Preserve original casing.'],
      ['Does it work offline?', 'Yes. Once loaded, the tool works completely offline in your browser with no sign-up or ads.']
    ]
  },
  'cron-expression-generator': {
    tagline: 'Build, validate, and explain 5-field cron expressions with next 5 scheduled run times.',
    intro: [
      'Cron expressions are the standard way to schedule recurring jobs in Linux crontab, GitHub Actions, Kubernetes CronJobs, and cloud schedulers. Yet a single misplaced asterisk or comma can run a backup script every minute instead of once a day.',
      'Tools Maya Cron Expression Generator & Explainer makes scheduling effortless. Edit any of the 5 cron fields (Minute, Hour, Day, Month, Weekday) or pick a 1-click preset to see a plain-English explanation, instant syntax validation, and the exact next 5 run times in your local timezone—100% client-side with zero ads.'
    ],
    features: [
      'Interactive 5-field cron editor for Minute, Hour, Day of Month, Month, and Weekday',
      'Instant plain-English translation of any cron expression',
      'Live preview of the next 5 scheduled execution times in your local timezone',
      '1-click presets for common schedules (Every 5 min, Hourly, Daily, Weekdays, Monthly)',
      'Real-time syntax validation with helpful range hints',
      '100% client-side — works offline with zero ads or sign-up'
    ],
    steps: [
      'Type or paste a 5-field cron expression into the top input, or click a Preset button.',
      'Fine-tune individual fields (Minute, Hour, Day, Month, Weekday) using the 5-field grid.',
      'Read the plain-English summary to confirm the schedule matches your intent.',
      'Check the Next 5 Scheduled Runs list to verify exact execution timestamps.',
      'Click Copy Expression to copy the validated cron string to your clipboard.'
    ],
    faqs: [
      ['What are the 5 fields in a cron expression?', 'The 5 fields represent Minute (0-59), Hour (0-23), Day of Month (1-31), Month (1-12), and Day of Week (0-6, where 0 is Sunday).'],
      ['Does this work for GitHub Actions and Kubernetes?', 'Yes. Both GitHub Actions schedule triggers and Kubernetes CronJobs use standard 5-field POSIX cron syntax.'],
      ['What does */5 mean in cron?', '*/5 in the minute field means every 5 minutes (at minute 0, 5, 10, 15, and so on).'],
      ['Can I see when my cron job will run next?', 'Yes. The tool automatically calculates and displays the next 5 scheduled run times in your local timezone.'],
      ['Is any data sent to a server?', 'No. All parsing and next-run calculations happen 100% locally in your browser.']
    ]
  },
  'og-image-preview': {
    tagline: 'Preview Open Graph and Twitter/X social link cards and generate ready-to-paste meta tags.',
    intro: [
      'When someone shares your website link on X/Twitter, Facebook, LinkedIn, or Discord, the platform renders a rich preview card using your Open Graph (og:*) and Twitter Card meta tags. A cropped image, truncated title, or missing description can hurt click-through rates immediately.',
      'Tools Maya Open Graph & Social Card Previewer lets you test your title, description, URL, and 1200×630 image—including local image files before you even deploy—and generates clean, valid HTML meta tags you can copy in one click. Everything runs 100% locally in your browser with zero ads.'
    ],
    features: [
      'Interactive social card preview for X/Twitter, Facebook, LinkedIn, and Discord',
      'Upload a local image file to preview 100% offline before publishing, or paste an image URL',
      'Live character count tracking for OG title (60 chars) and description (155 chars)',
      'Auto-generated Open Graph and Twitter Card (summary_large_image) HTML tags',
      'One-click Copy HTML button for instant integration',
      '100% client-side — your unpublished assets and URLs stay private'
    ],
    steps: [
      'Enter your page OG Title, OG Description, Canonical URL, and Site Name.',
      'Paste your 1200×630 OG Image URL or upload a local image file to preview offline.',
      'Switch between X / Twitter, Facebook, LinkedIn, and Discord tabs to inspect each card layout.',
      'Adjust title and description lengths using the live character counter.',
      'Click Copy HTML to copy the generated Open Graph and Twitter Card meta tags into your <head>.'
    ],
    faqs: [
      ['What is the recommended Open Graph image size?', '1200 × 630 pixels (1.91:1 aspect ratio) is the universal standard for Facebook, LinkedIn, X/Twitter summary_large_image, and Discord.'],
      ['Can I preview a local image before uploading it to my server?', 'Yes. Use the local image file picker to preview how your PNG, JPG, or WebP banner looks inside social cards 100% offline.'],
      ['Does this tool send my unpublished URLs or images anywhere?', 'No. Everything runs locally in your browser tab; nothing is uploaded or logged.'],
      ['What is the difference between og:title and twitter:title?', 'Twitter/X falls back to og:title if twitter:title is omitted, but including both ensures maximum compatibility across all crawlers.'],
      ['Is this tool free?', 'Yes, 100% free with no sign-up, no watermarks, and no ads.']
    ]
  },
  'regex-tester': {
    tagline: 'Test JavaScript regular expressions with live match highlighting, capture groups, and replace mode.',
    intro: [
      'Writing and debugging regular expressions by trial and error in application code wastes time. A single unescaped dot or greedy quantifier can silently match the wrong string or break validation in production.',
      'Tools Maya Regex Tester & Debugger gives you instant visual feedback as you type. Highlight every match in real time, inspect numbered capture groups and character indices, toggle flags (g, i, m, s, u), test common presets (Email, URL, IPv4, Date, Hex Color), and preview regex replacements—all 100% client-side with zero ads.'
    ],
    features: [
      'Real-time match highlighting as you type your pattern or test string',
      'Detailed match list showing match index and numbered capture groups ($1, $2, ...)',
      'Full support for JavaScript regex flags: g, i, m, s, u, y',
      '1-click presets for Email, URL, IPv4, Date (YYYY-MM-DD), and Hex Color',
      'Live Replace mode with backreference support',
      '100% client-side execution — your logs, tokens, and test data stay private'
    ],
    steps: [
      'Enter your regular expression pattern (without surrounding slashes) in the pattern input, or click a Preset.',
      'Set your desired flags (e.g. g for global, i for case-insensitive, m for multiline).',
      'Paste or type your sample text into the Test String box.',
      'Inspect the highlighted matches and capture groups listed below.',
      'Optionally enter a Replacement string to preview the transformed output.'
    ],
    faqs: [
      ['Which regex engine does this tool use?', 'It uses your browser’s native JavaScript (ECMAScript) RegExp engine, supporting lookaheads, lookbehinds, and named or numbered capture groups.'],
      ['Is my test text sent to any server?', 'No. All matching and replacement run 100% locally in your browser.'],
      ['How do I use capture groups in Replace mode?', 'Wrap part of your pattern in parentheses like (\\d{4})-(\\d{2}) and reference them in the replacement field as $1, $2.'],
      ['What do the g and i flags mean?', 'g (global) finds all matches instead of stopping after the first; i (ignoreCase) makes matching case-insensitive.'],
      ['Does it work offline?', 'Yes. Once loaded, it works completely offline with zero ads or sign-up.']
    ]
  },

  'ai-image-prompt-generator': {
    tagline: 'Ready-to-copy image prompts for Midjourney, DALL-E 3, Google Flow, Stable Diffusion XL, Leonardo.ai and Flux.',
    intro: [
      'Good AI images start with a good prompt. This generator helps you write complete, ready-to-copy prompts for Midjourney v6, DALL-E 3, Google Flow, Stable Diffusion XL, Leonardo.ai and Flux. You pick a subject, style, lighting, camera and aspect ratio, and the tool assembles a polished prompt you can paste into your generator of choice.',
      'Everything runs in your browser. There is no API key to buy, no account to create, and nothing is uploaded to a server. The prompt you build stays on your device until you copy or download it yourself.'
    ],
    features: [
      ['Six AI generator presets', 'Midjourney, DALL-E 3, Google Flow, Stable Diffusion XL, Leonardo.ai and Flux.1 — each formats the prompt for its target.'],
      ['Style, lighting and camera controls', 'Choose from Photorealistic, Cinematic, Anime, Cyberpunk and more, plus lighting and lens options.'],
      ['Aspect ratio selector', 'Square, widescreen, vertical, standard, photo and cinema ratios appended automatically.'],
      ['Extra details and negative prompt', 'Add fine-tuning terms and tell the generator what to avoid.'],
      ['Copy, download and share', 'Copy the prompt to clipboard, download it as a .txt file, or share the exact setup through a link.'],
      ['100% client-side', 'No API key, no sign-up, no upload — all prompt building happens in your own browser.']
    ],
    steps: [
      'Pick your target AI generator from the dropdown.',
      'Enter the subject or scene you want to create.',
      'Choose a style, lighting and camera look, then set the aspect ratio.',
      'Add extra details or a negative prompt if needed, then tap Generate.',
      'Copy the result, download it as a .txt file, or share the setup link.'
    ],
    faqs: [
      ['Is the AI Image Prompt Generator free?', 'Yes. Every generator preset, style, lighting, camera option, the copy button, the download button and the shareable link are free with no watermark or sign-up.'],
      ['Do I need an API key?', 'No. This tool builds the prompt text locally in your browser. You copy the result and paste it into your own AI image generator — no key, no account, no upload.'],
      ['Which AI generators are supported?', 'Midjourney v6, DALL-E 3, Google Flow, Stable Diffusion XL, Leonardo.ai and Flux.1. Pick your target generator and the prompt is formatted for it.'],
      ['Are my prompts uploaded?', 'No. Everything runs in your own browser. The prompt is built client-side and only leaves the page when you copy or download it yourself.'],
      ['Does it work offline?', 'Yes. Once loaded, it works completely offline with zero ads or sign-up.']
    ]
  },

  'youtube-thumbnail-downloader': {
    tagline: 'Paste any YouTube video URL and download its thumbnail in every available quality.',
    intro: [
      'YouTube stores every video thumbnail in several qualities, but there is no built-in button to download them. This tool takes any YouTube video URL, extracts the video ID, and shows you every available thumbnail quality — max resolution, high quality, medium, standard definition and default — so you can preview and download the one you need.',
      'Everything runs in your browser. There is no API key to buy, no account to create, and nothing is uploaded. The thumbnail loads directly from YouTube\'s own image servers.'
    ],
    features: [
      ['Auto video ID extraction', 'Paste a youtube.com/watch, youtu.be, youtube.com/embed or youtube.com/v link and the 11-character video ID is pulled out automatically.'],
      ['All thumbnail qualities', 'Max resolution, high quality, medium, standard definition and default — pick the one that fits your project.'],
      ['Preview before download', 'See the thumbnail full-size in the browser before you save it.'],
      ['Copy direct link', 'Copy the direct thumbnail image URL to your clipboard in one tap.'],
      ['One-click download', 'Download the selected thumbnail as a JPG file with a descriptive filename.'],
      ['100% client-side', 'No API key, no sign-up, no upload — everything happens in your own browser.']
    ],
    steps: [
      'Paste a YouTube video URL into the input box.',
      'Tap Fetch thumbnails to load every available quality.',
      'Pick a quality (max resolution, high, medium, standard or default).',
      'Preview the thumbnail, then copy the link or download the image.'
    ],
    faqs: [
      ['Is the YouTube Thumbnail Downloader free?', 'Yes. Every quality option, the preview, the copy button and the download button are free with no watermark or sign-up.'],
      ['Do I need an API key?', 'No. This tool reads the video ID from your input and loads thumbnails directly from YouTube\'s image servers — no key, no account, no upload.'],
      ['Which YouTube links are supported?', 'youtube.com/watch, youtu.be, youtube.com/embed and youtube.com/v links are all supported. The tool extracts the 11-character video ID automatically.'],
      ['Are my links uploaded?', 'No. Everything runs in your own browser. The video ID is read from your input and thumbnails load directly from YouTube — nothing is uploaded or stored on a server.'],
      ['Does it work offline?', 'Yes. Once loaded, it works completely offline with zero ads or sign-up.']
    ]
  },

  'text-case-converter': {
    tagline: 'Convert text between UPPER CASE, lower case, Title Case, Sentence case, camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE and dot.case.',
    intro: [
      'Inconsistent casing slows down coding, writing and file naming. This converter lets you paste any text and instantly see it in ten common cases — useful for variable names (camelCase, PascalCase), database columns (snake_case), CSS classes and URLs (kebab-case), constants (CONSTANT_CASE), headlines (Title Case) and normal sentences.',
      'Everything runs in your browser. There is no account to create, no API key to buy, and nothing is uploaded. The converted text stays on your device until you copy or download it yourself.'
    ],
    features: [
      ['Ten case formats', 'UPPER CASE, lower case, Title Case, Sentence case, camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE and dot.case.'],
      ['Live preview', 'The converted result updates as you type — no button clicks needed to see the output.'],
      ['Character, word and line stats', 'See counts for your input text at a glance.'],
      ['Copy, download and share', 'Copy the result to clipboard, download it as a .txt file, or share the exact setup through a link.'],
      ['100% client-side', 'No sign-up, no API key, no upload — all conversion happens in your own browser.']
    ],
    steps: [
      'Paste or type your text into the input box.',
      'Pick a case format from the dropdown (conversion is live as you type).',
      'Check the character, word and line count stats below the input.',
      'Copy the result, download it as a .txt file, or share the setup link.'
    ],
    faqs: [
      ['Is the Text Case Converter free?', 'Yes. All 10 case formats, live preview, copy, download and the shareable link are free with no watermark or sign-up.'],
      ['Do I need an account?', 'No. Just open the page, paste or type your text and convert it instantly — no account, no API key, no upload.'],
      ['Which text cases are supported?', 'UPPER CASE, lower case, Title Case, Sentence case, camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE and dot.case.'],
      ['Is my text uploaded?', 'No. Everything runs in your own browser. The text is converted client-side and only leaves the page when you copy or download it yourself.'],
      ['Does it work offline?', 'Yes. Once loaded, it works completely offline with zero ads or sign-up.']
    ]
  },

  'base64-encoder-decoder': {
    tagline: 'Encode text to Base64 or decode Base64 back to plain text with full UTF-8 support.',
    intro: [
      'Base64 turns binary data or text into an ASCII-safe string of letters, numbers, plus, slash and equals signs. It is used to embed images in HTML/CSS, encode email attachments, store credentials in config files and transport binary data through text-only channels. This tool encodes any text to Base64 and decodes any valid Base64 string back to readable text — including emoji and international characters, thanks to full UTF-8 support.',
      'Everything runs in your browser using built-in browser functions. There is no API key to buy, no account to create, and nothing is uploaded. Your data stays on your device until you copy or download it.'
    ],
    features: [
      ['Encode to Base64', 'Convert plain text into a Base64 string instantly.'],
      ['Decode from Base64', 'Turn a Base64 string back into readable plain text.'],
      ['UTF-8 support', 'Emoji and international characters encode and decode correctly.'],
      ['Live preview', 'The result updates as you type — no extra clicks needed.'],
      ['Copy, download and share', 'Copy the result to clipboard, download it as a .txt file, or share the setup via link.'],
      ['100% client-side', 'No API key, no sign-up, no upload — all conversion happens in your own browser.']
    ],
    steps: [
      'Pick Encode to Base64 or Decode from Base64 from the mode dropdown.',
      'Paste or type your text or Base64 string into the input box.',
      'Read the live result below, and check the input/output character counts.',
      'Copy the result, download it as a .txt file, or share the setup link.'
    ],
    faqs: [
      ['Is the Base64 Encoder/Decoder free?', 'Yes. Encoding, decoding, live preview, copy, download and the shareable link are free with no watermark or sign-up.'],
      ['Do I need an API key?', 'No. Base64 encoding and decoding are done with your browser\'s built-in functions — no key, no account, no upload.'],
      ['Does it support UTF-8 and emoji?', 'Yes. The converter uses TextEncoder/TextDecoder, so emoji and international characters encode and decode correctly.'],
      ['Is my data uploaded?', 'No. Everything runs in your own browser. The conversion is client-side and only leaves the page when you copy or download it yourself.'],
      ['Does it work offline?', 'Yes. Once loaded, it works completely offline with zero ads or sign-up.']
    ]
  },

  'gitignore-generator': {
    tagline: 'Generate a .gitignore file by combining templates — Node, Python, Java, Android, Unity, Docker and more.',
    intro: [
      'A .gitignore file tells Git which files and folders to ignore — dependencies, build outputs, logs, environment files, IDE settings and OS clutter. Writing one from scratch is tedious and easy to get wrong. This generator lets you pick templates for your stack (language, OS, IDE, package manager, tools) and combines them into a ready-to-use .gitignore file with section headers, all in your browser.',
      'Everything runs locally. There is no account to create, no API key to buy, and nothing is uploaded. The generated file stays on your device until you copy or download it.'
    ],
    features: [
      ['50+ templates', 'Languages (Node, Python, Java, Go, Rust, C#, C++, PHP, Ruby, Swift, Kotlin, Dart, TypeScript…), OS (Windows, macOS, Linux), IDEs (VS Code, IntelliJ, Eclipse, Xcode, Vim, Emacs…), mobile (Android, iOS, Flutter, React Native) and tools (Docker, Kubernetes, Terraform, Unity, Unreal, Godot…).'],
      ['Multi-template selection', 'Combine as many templates as your stack needs into one file with section headers.'],
      ['Live preview', 'The combined .gitignore content updates as you select templates.'],
      ['Copy and download', 'Copy the result to clipboard or download it as a .gitignore file.'],
      ['Shareable link', 'Share your exact template selection through a link.'],
      ['100% client-side', 'No sign-up, no API key, no upload — all generation happens in your own browser.']
    ],
    steps: [
      'Pick templates for your stack (you can select several).',
      'Review the combined .gitignore content in the live preview.',
      'Copy the result or download it as a .gitignore file.',
      'Save it in your repository root and share the setup link if needed.'
    ],
    faqs: [
      ['Is the Gitignore Generator free?', 'Yes. All templates, multi-template selection, live preview, copy, download and the shareable link are free with no watermark or sign-up.'],
      ['Do I need an account?', 'No. Just pick your templates, preview the .gitignore content and download it — no account, no API key, no upload.'],
      ['Can I combine multiple templates?', 'Yes. Select as many templates as you need (for example Node, React, Docker and macOS together) and they are combined into one .gitignore file with section headers.'],
      ['Are my selections uploaded?', 'No. Everything runs in your own browser. Templates are bundled in the page and combined locally — nothing is uploaded or stored on a server.'],
      ['Does it work offline?', 'Yes. Once loaded, it works completely offline with zero ads or sign-up.']
    ]
  },

  'html-encoder-decoder': {
    tagline: 'Encode plain text into HTML entities (&amp; &lt; &gt; &quot;) and decode HTML entities back to plain text.',
    intro: [
      'HTML reserves certain characters for markup — &amp; starts an entity, &lt; and &gt; create tags, and quotes delimit attributes. To show these characters as visible text instead of HTML, they must be encoded into entities: &amp;amp;, &amp;lt;, &amp;gt;, &amp;quot; and &#39;. This tool encodes any plain text into HTML entities and decodes any valid HTML entity string back to readable text — live as you type.',
      'Everything runs in your browser using built-in browser functions. There is no API key to buy, no account to create, and nothing is uploaded. Your data stays on your device until you copy or download it.'
    ],
    features: [
      ['Encode to HTML entities', 'Convert plain text into &amp;amp;, &amp;lt;, &amp;gt;, &amp;quot; and &#39; so it renders as visible text.'],
      ['Decode HTML entities', 'Turn HTML entity strings back into readable plain text.'],
      ['Live preview', 'The result updates as you type — no extra clicks needed.'],
      ['Copy and download', 'Copy the result to clipboard or download it as a .txt file.'],
      ['Shareable link', 'Share your exact input and mode through a link.'],
      ['100% client-side', 'No API key, no sign-up, no upload — all conversion happens in your own browser.']
    ],
    steps: [
      'Pick Encode to HTML entities or Decode HTML entities from the mode dropdown.',
      'Paste or type your text or HTML entity string into the input box.',
      'Read the live result below, and check the input/output character counts.',
      'Copy the result, download it as a .txt file, or share the setup link.'
    ],
    faqs: [
      ['Is the HTML Encoder/Decoder free?', 'Yes. Encoding, decoding, live preview, copy, download and the shareable link are free with no watermark or sign-up.'],
      ['Do I need an API key?', 'No. HTML encoding and decoding are done with your browser\'s built-in functions — no key, no account, no upload.'],
      ['Which characters are encoded?', '&amp; becomes &amp;amp;, &lt; becomes &amp;lt;, &gt; becomes &amp;gt;, &quot; becomes &amp;quot;, and &#39; becomes &#39;.'],
      ['Is my data uploaded?', 'No. Everything runs in your own browser. The conversion is client-side and only leaves the page when you copy or download it yourself.'],
      ['Does it work offline?', 'Yes. Once loaded, it works completely offline with zero ads or sign-up.']
    ]
  },

  'css-minifier': {
    tagline: 'Minify CSS by removing comments and whitespace to shrink file size.',
    intro: [
      'CSS files often contain comments, indentation, line breaks and extra spaces that help humans read them but are ignored by browsers. Minification strips all of that out, producing a smaller file that downloads and parses faster — with zero change to how the styles render. This tool removes comments, collapses whitespace, tightens punctuation and drops redundant semicolons, all live as you type.',
      'Everything runs in your browser. There is no API key to buy, no account to create, and nothing is uploaded. Your CSS stays on your device until you copy or download it.'
    ],
    features: [
      ['Strip comments', 'Removes all /* ... */ block comments from your CSS.'],
      ['Collapse whitespace', 'Removes indentation, line breaks and extra spaces.'],
      ['Tighten punctuation', 'Removes spaces around { } : ; , and other CSS punctuation.'],
      ['Byte savings', 'Shows original vs. minified size and percentage saved.'],
      ['Copy and download', 'Copy the minified CSS or download it as styles.min.css.'],
      ['100% client-side', 'No API key, no sign-up, no upload — all minification happens in your own browser.']
    ],
    steps: [
      'Paste your CSS into the input box.',
      'Read the minified result and the byte savings shown below.',
      'Copy the minified CSS or download it as styles.min.css.',
      'Use the minified file in your project and share the setup link if needed.'
    ],
    faqs: [
      ['Is the CSS Minifier free?', 'Yes. Minification, live preview, byte savings, copy, download and the shareable link are free with no watermark or sign-up.'],
      ['Do I need an API key?', 'No. CSS minification is done in your browser — no key, no account, no upload.'],
      ['Will minified CSS render the same?', 'Yes. Minification only removes comments, whitespace and redundant semicolons — the browser renders minified CSS identically to the original.'],
      ['Is my CSS uploaded?', 'No. Everything runs in your own browser. The minification is client-side and only leaves the page when you copy or download it yourself.'],
      ['Does it work offline?', 'Yes. Once loaded, it works completely offline with zero ads or sign-up.']
    ]
  },

  'placeholder-image-generator': {
    tagline: 'Generate custom placeholder images with your own size, text and colors. Download as PNG.',
    intro: [
      'Placeholder images stand in for real images while you design layouts, build prototypes or develop websites. Instead of hunting for a suitable stock photo, you can generate a placeholder with exactly the dimensions, text and colors you need. This tool draws the image on an HTML canvas in your browser — pick width and height, add custom text, choose background and text colors, preview live, and download as PNG.',
      'Everything runs in your browser. There is no API key to buy, no account to create, and nothing is uploaded. Your image stays on your device until you download it.'
    ],
    features: [
      ['Custom size', 'Set any width and height in pixels (up to 2000 × 2000).'],
      ['Custom text', 'Add your own placeholder text, or let it default to the dimensions.'],
      ['Custom colors', 'Pick any background and text color with color pickers.'],
      ['Live preview', 'The canvas updates instantly as you change options.'],
      ['Download as PNG', 'Save the generated image as a .png file.'],
      ['100% client-side', 'No API key, no sign-up, no upload — everything is drawn in your own browser.']
    ],
    steps: [
      'Set the width and height in pixels.',
      'Add custom placeholder text (optional).',
      'Pick background and text colors.',
      'Preview the result and download it as PNG.'
    ],
    faqs: [
      ['Is the Placeholder Image Generator free?', 'Yes. Custom sizing, colors, live preview and PNG download are free with no watermark or sign-up.'],
      ['Do I need an API key?', 'No. Images are drawn on a canvas in your browser — no key, no account, no upload.'],
      ['What image format is the download?', 'PNG. The generated image downloads as a .png file with your chosen dimensions.'],
      ['Is my configuration uploaded?', 'No. Everything runs in your own browser. The image is drawn client-side and only leaves the page when you download it yourself.'],
      ['Does it work offline?', 'Yes. Once loaded, it works completely offline with zero ads or sign-up.']
    ]
  },
  'nutri-maya': {
    tagline: 'AI smart kitchen, 5+5 recipe generator, and women\'s healthy food companion.',
    intro: [
      'Nutri Maya is a free, privacy-first AI smart kitchen and healthy food assistant designed for everyday home cooking and women\'s nutrition education. Enter whatever ingredients you already have in your kitchen—along with servings, dietary preference, cooking time, and allergies—and Nutri Maya generates 5 tailored recipes with approximate calorie and protein estimates, plus 5 more on demand.',
      'Beyond ingredient-based cooking, Nutri Maya includes an interactive AI Chat & Voice assistant (with speech-to-text mic input and text-to-speech recipe reading), 14 curated healthy recipe modes (from High Protein and Quick 15-Minute meals to Indian, Gujarati, South Indian, and Vegan dishes), and a dedicated Women\'s Health stage advisor covering iron-rich foods, calcium, menstrual comfort, pregnancy, breastfeeding, and menopause nutrition.'
    ],
    features: [
      ['Smart Kitchen 5+5 Generator', 'Turn leftover or available kitchen ingredients into 5 custom recipes instantly, with a one-click option to generate 5 more.'],
      ['AI Chat & Voice Companion', 'Ask cooking or nutrition questions by typing or speaking with the built-in microphone, and listen to answers read aloud.'],
      ['14 Curated Recipe Modes', 'Explore Healthy Breakfast, High Protein, Weight Management, Quick 15-Minute, Budget-Friendly, Vegan, and regional Indian meals.'],
      ['Women\'s Life-Stage Nutrition', 'Educational food guides for everyday balance, iron absorption, bone health, menstrual comfort, pregnancy, and menopause.'],
      ['100% Client-Side Privacy', 'Runs directly in your browser using your own AI provider key—your kitchen queries and preferences are never stored on our servers.']
    ],
    steps: [
      'Open Nutri Maya and choose between AI Chat & Voice, Smart Kitchen (5+5), Recipe Modes, or Women\'s Health.',
      'In Smart Kitchen, type the ingredients you have on hand (e.g. spinach, paneer, tomatoes, rice).',
      'Select your servings, dietary preference (Vegetarian, Vegan, Eggetarian, Non-Vegetarian), and max cooking time.',
      'Click "Generate 5 Recipes" to view step-by-step instructions, approximate calories, and protein, or click "Show Me 5 More Recipes".',
      'Use the mic button for hands-free voice questions or click "Read" on any recipe card to hear the steps aloud.'
    ],
    faqs: [
      ['Is Nutri Maya free to use?', 'Yes, Nutri Maya is completely free on Tools Maya with no sign-up or subscription required.'],
      ['Are my ingredients or health questions uploaded to a server?', 'No. Nutri Maya runs 100% client-side in your browser using your configured AI key.'],
      ['Are the calorie and protein numbers exact?', 'No, all nutrition values are approximate AI estimates for educational and meal-planning purposes, not lab-verified medical advice.'],
      ['Can I use Nutri Maya in Hindi or Gujarati?', 'Yes! Nutri Maya automatically replies in the language you use, including English, Hindi, Hinglish, and Gujarati.'],
      ['Does Nutri Maya work on mobile phones?', 'Yes, the interface, recipe cards, and voice controls are fully responsive on mobile and desktop browsers.']
    ]
  },
  'ai-math-solver-step-by-step-equation-explainer': {
    tagline: 'Solve equations and math word problems with clear step-by-step explanations, 100% free and private.',
    intro: [
      'The AI Math Solver & Step-by-Step Equation Explainer gives students, parents, and teachers instant solutions without paywalls or mandatory sign-ups. Arithmetic expressions and linear equations are solved deterministically right in your browser with zero server calls.',
      'For complex word problems, calculus, or multi-step algebra, you can optionally paste your own free Google Gemini API key (BYOK). Your key stays in your browser localStorage, and every explanation is generated directly between your device and Gemini.'
    ],
    features: [
      'Deterministic local solver for arithmetic, exponents, and linear equations',
      'Clear step-by-step breakdown instead of just a final number',
      'Optional BYOK Gemini AI mode for word problems and advanced math',
      'One-click sample presets and instant Copy Result button',
      'Zero ads, zero paywalls, and 100% mobile-friendly layout'
    ],
    steps: [
      'Type or paste your math expression, linear equation (e.g., 3x + 7 = 22), or word problem.',
      'Click Solve Step-by-Step for instant local calculation and breakdown.',
      'For word problems or calculus, paste your free Google Gemini API key once (saved locally).',
      'Click Explain with Gemini AI (BYOK) to get a detailed step-by-step walkthrough.',
      'Use Copy Result to save the solution to your clipboard.'
    ],
    faqs: [
      ['Is the AI Math Solver free?', 'Yes, it is 100% free with no daily limits, subscriptions, or sign-up required.'],
      ['Does it work without an API key?', 'Yes! Arithmetic and linear equations are solved 100% locally in your browser without any API key.'],
      ['Is my Gemini API key safe?', 'Your API key is stored only in your browser localStorage and never sent to Tools Maya servers.'],
      ['Can I use it on my phone?', 'Yes, the solver is fully responsive and works smoothly on mobile and desktop browsers.'],
      ['Does it use dynamic code execution?', 'No, the local math parser uses a safe recursive-descent parser.']
    ]
  },
  'free-pdf-to-jpg-png-image-converter': {
    tagline: 'Convert PDF pages to high-quality JPG or PNG images in your browser — free, private, and no upload.',
    intro: [
      'The Free PDF to JPG PNG Image Converter turns every page of a PDF into a crisp image you can share, edit, or post anywhere. It runs 100% locally in your browser using a bundled PDF engine, so your document never leaves your device.',
      'Choose JPG for smaller files or PNG for lossless text clarity, pick a resolution from 1x to 3x, select specific page ranges, and download images one by one or as a single ZIP. There is no sign-up, no watermark, and no file-size limit imposed by a server.'
    ],
    features: [
      'Convert PDF pages to JPG or PNG with selectable quality and resolution (1x–3x)',
      'Export all pages or a custom range like 1-3,5,8-10',
      'Download individual images or bundle everything as a ZIP',
      'Fast local rendering with vendored pdf.js — works after page load',
      '100% private: files never uploaded, no account, no watermark'
    ],
    steps: [
      'Click "Choose a PDF" or drag and drop your PDF file into the tool.',
      'Pick output format (JPG or PNG), quality, resolution scale, and optional page range.',
      'Click "Convert to Images" to render the selected pages locally.',
      'Preview the converted pages and download any single image you need.',
      'Click "Download All as ZIP" to save every converted page in one file.'
    ],
    faqs: [
      ['Is this PDF to JPG/PNG converter free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no daily limits.'],
      ['Are my PDF files uploaded to a server?', 'No. Conversion happens 100% in your browser. Your PDF never leaves your device.'],
      ['Can I convert only selected pages?', 'Yes. Enter a page range like 1-3,5 to convert only those pages, or leave it blank for all pages.'],
      ['Should I choose JPG or PNG?', 'Choose JPG for smaller file sizes (photos/scans). Choose PNG for lossless quality and sharp text or diagrams.'],
      ['Does it work on mobile phones?', 'Yes. The converter is mobile-friendly and works on modern Android, iPhone, and desktop browsers.'],
      ['Can I download all pages at once?', 'Yes. After conversion, use the "Download All as ZIP" button to save every page in one ZIP file.']
    ]
  },
  'free-image-cropper-resizer-rotate-aspect-ratio-tool': {
    tagline: 'Crop, resize, rotate, and export images in your browser — free, private, and no watermark.',
    intro: [
      'The Free Image Cropper Resizer & Aspect Ratio Tool helps you quickly prepare images for social posts, websites, documents, and profile photos. Everything runs locally in your browser, so your photos never get uploaded to a server.',
      'Drag to select the exact crop area, lock to popular aspect ratios like 1:1, 16:9, 4:5, or 9:16, rotate/flip, resize the output, and export as JPG, PNG, or WebP. It is fast, mobile-friendly, and free with no sign-up or watermark.'
    ],
    features: [
      'Drag-to-crop with freeform and preset aspect ratios (1:1, 4:5, 16:9, 9:16, 4:3, 3:2, custom)',
      'Resize final output by width/height with automatic proportions',
      'Rotate left/right and flip horizontally or vertically',
      'Export as JPG, PNG, or WebP with adjustable quality',
      'Optional circle crop export (PNG transparent corners) and 100% local processing'
    ],
    steps: [
      'Upload an image by clicking the chooser or dragging and dropping a file.',
      'Select an aspect ratio preset or choose Free/Custom, then drag on the image to set the crop area.',
      'Adjust output width/height, rotation, flip, format, and quality as needed.',
      'Click "Apply Crop / Resize" to generate the preview.',
      'Click "Download Image" to save the final image locally.'
    ],
    faqs: [
      ['Is this image cropper and resizer free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['Are my images uploaded anywhere?', 'No. All cropping and resizing happens 100% in your browser. Your image never leaves your device.'],
      ['Can I crop to Instagram or YouTube sizes?', 'Yes. Use presets like 1:1, 4:5, 9:16, and 16:9, or enter a custom ratio.'],
      ['Can I resize without cropping?', 'Yes. You can keep the full image crop and set a target width or height for the exported file.'],
      ['Does it support PNG and WebP?', 'Yes. You can export as JPG, PNG, or WebP and control quality for JPG/WebP.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on modern mobile and desktop browsers.']
    ]
  },
  'free-online-signature-generator-draw-download-png': {
    tagline: 'Draw or type a signature and download it as a transparent PNG — free, private, and local.',
    intro: [
      'The Free Online Signature Generator lets you create a digital signature by drawing on a canvas or typing your name in a handwritten style. Everything happens in your browser, so your signature image never leaves your device.',
      'Export as transparent PNG (or white background) at high resolution. Use it for documents, emails, invoices, PDFs, and digital forms. There is no sign-up, no watermark, no file upload, and no daily limit.'
    ],
    features: [
      'Draw signature with mouse, stylus, or finger on canvas',
      'Type signature in handwritten fonts with custom color',
      'Download as transparent PNG or white-background PNG',
      'Undo last stroke and clear canvas controls',
      'High-resolution export; 100% local, no uploads, no sign-up, no watermark'
    ],
    steps: [
      'Choose “Draw Signature” or “Type Signature” mode.',
      'Draw your signature on the canvas, or type your name and pick a color.',
      '(Draw mode) Use Undo to remove the last stroke or Clear to start over.',
      'Choose transparent or white background for export.',
      'Click “Download Signature PNG” to save the image locally.'
    ],
    faqs: [
      ['Is this signature generator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['Is my signature uploaded to a server?', 'No. The signature is created and exported 100% locally in your browser. Nothing is uploaded.'],
      ['Can I download a transparent PNG?', 'Yes. Choose “Transparent PNG” as the export background for a signature with no background.'],
      ['Can I type instead of drawing?', 'Yes. Use Type mode to generate a handwritten-style signature from text.'],
      ['Does it work on mobile phones?', 'Yes. The canvas works with touch, and the layout is responsive on mobile and desktop.']
    ]
  },
  'minecraft-circle-generator': {
    tagline: 'Generate perfect circles and ovals for your Minecraft builds — block coordinates, PNG export, 100% local.',
    intro: [
      'The Minecraft Circle Generator helps you create perfect circles and ovals for Minecraft builds. Whether you are building a tower, dome, pixel art, or a circular base, this tool gives you the exact block layout to follow in-game.',
      'Enter the width and height in blocks, choose outline or filled mode, adjust thickness, and click Generate. The green cells show which blocks to place. Click any block to see its coordinates. Export the grid as a PNG reference image. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Generate circles and ovals by width and height in blocks',
      'Adjustable outline thickness from 1 to 10 blocks',
      'Outline only or filled circle mode',
      'Click any block to see its X, Y, Z coordinates for in-game placement',
      'Export the circle grid as a PNG image; 100% client-side, no server'
    ],
    steps: [
      'Enter the circle width and height in blocks (for a perfect circle, keep them equal).',
      'Choose outline or filled mode and set the thickness.',
      'Click “Generate Circle” to see the block grid.',
      'Place blocks in Minecraft matching the green cells.',
      'Click any block for its coordinates, or download the grid as PNG.'
    ],
    faqs: [
      ['Is this Minecraft circle generator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['Do I need to upload my Minecraft world?', 'No. Nothing is uploaded. The circle grid is generated locally in your browser.'],
      ['Can I make ovals too?', 'Yes. Enter different width and height values to create an oval.'],
      ['Can I download the circle as an image?', 'Yes. Click “Download PNG” to save the circle grid as a reference image.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'minecraft-sphere-generator': {
    tagline: 'Generate Minecraft sphere and dome layer-by-layer block layouts — exact coordinates, PNG export, 100% local.',
    intro: [
      'The Minecraft Sphere Generator helps you build perfect spheres and domes in Minecraft. Instead of guessing block placement, this tool calculates every horizontal layer (Y level) and shows you exactly which blocks to place.',
      'Choose full sphere or dome, set the radius in blocks, and click Generate. Each layer appears as a 2D grid — green cells are the blocks to place at that Y level. Click any block for its relative X, Y, Z coordinates. Export the full sphere as a PNG reference image. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Generate full spheres or half domes layer by layer',
      'Adjustable radius from 1 to 64 blocks',
      'Each Y layer shown as a 2D block grid',
      'Click any block for relative X, Y, Z coordinates',
      'Export all layers as a PNG reference image; 100% client-side'
    ],
    steps: [
      'Enter the sphere radius in blocks (larger = bigger sphere).',
      'Choose Full Sphere or Dome (half sphere) type.',
      'Click “Generate Sphere” to see all Y layers.',
      'Build each layer in Minecraft using the green blocks at the shown Y level.',
      'Click any block for coordinates, or download the full sphere as PNG.'
    ],
    faqs: [
      ['Is this Minecraft sphere generator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['Can I make domes instead of full spheres?', 'Yes. Choose “Dome (half)” to generate only the top half of a sphere.'],
      ['Do I need to upload my Minecraft world?', 'No. Nothing is uploaded. All sphere layers are calculated locally in your browser.'],
      ['Can I download the sphere layout as an image?', 'Yes. Click “Download PNG” to save all layers as a reference image.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'among-us-kill-cooldown-calculator': {
    tagline: 'Plan Among Us imposter kills with cooldown timing, win math, and kills-per-window estimates.',
    intro: [
      'The Among Us Kill Cooldown Calculator helps imposters and lobby hosts understand kill cooldown timing. Enter the lobby cooldown, players left, impostors alive, and a time window to see how many kills are possible and how many kills are needed for imposter parity.',
      'It also estimates ideal minimum time for solo or team impostor kills. Everything runs locally in your browser — no uploads, no sign-up, and no data leaves your device. Real matches still depend on meetings, sabotages, and positioning.'
    ],
    features: [
      'Calculate kills possible in a time window by cooldown',
      'See time for 2nd/3rd kill based on cooldown',
      'Kills needed for imposter parity/win',
      'Solo and team ideal minimum time estimate',
      '100% client-side; no signup, no uploads'
    ],
    steps: [
      'Enter the lobby kill cooldown in seconds.',
      'Enter players left and impostors alive.',
      'Set a time window (for example 60 seconds).',
      'Click “Calculate”.',
      'Review kills possible, kills needed, and ideal timing.'
    ],
    faqs: [
      ['Is this Among Us kill cooldown calculator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['What is kill cooldown in Among Us?', 'Kill cooldown is the waiting time an imposter must wait after a kill before killing again. Lobby hosts can usually set it between 10 and 60 seconds.'],
      ['How many kills do impostors need to win?', 'Impostors win when the number of impostors is equal to the number of crewmates. This tool shows the kills needed for that parity.'],
      ['Does this guarantee a win strategy?', 'No. It is a timing/math helper. Real Among Us outcomes depend on vision, tasks, meetings, sabotages, and player decisions.'],
      ['Is any data uploaded?', 'No. All calculations happen 100% locally in your browser.']
    ]
  },
  'pokemon-go-cp-calculator': {
    tagline: 'Calculate Pokemon GO CP and HP from base stats, IVs, and level using the official formula.',
    intro: [
      'The Pokemon GO CP Calculator calculates Combat Power (CP) and HP using Pokemon GO’s official formula. Enter base stats, individual values (IVs), and the Pokemon level to see the exact CP and HP instantly.',
      'This is useful for checking power-up results, comparing IVs, and planning evolutions. Everything runs locally in your browser — no login, no uploads, and no data leaves your device.'
    ],
    features: [
      'Calculate Pokemon GO CP and HP with the official formula',
      'Supports Pokemon levels 1 to 51 (including half levels)',
      'Attack/Defense/Stamina IV inputs (0-15)',
      'Shows IV total, IV %, and final stats',
      '100% client-side; no signup, no uploads'
    ],
    steps: [
      'Enter the Pokemon base Attack, Defense, and Stamina.',
      'Enter IVs (0-15) and the Pokemon level (1-51).',
      'Click “Calculate CP”.',
      'Read CP, HP, IV %, and stat breakdown.',
      'Change level/IVs to compare power-ups or perfect IVs.'
    ],
    faqs: [
      ['Is this Pokemon GO CP calculator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['Does this use the official Pokemon GO CP formula?', 'Yes. It uses the standard CP formula with the level CPM multiplier: CP = floor((Atk)×sqrt(Def)×sqrt(Sta)×CPM²/10), minimum 10.'],
      ['What IV range does Pokemon GO use?', 'Pokemon GO IVs range from 0 to 15 for Attack, Defense, and Stamina (total 45).'],
      ['Can I use this for power-up planning?', 'Yes. Change the level to see how CP and HP increase as you power up.'],
      ['Is any data uploaded?', 'No. All calculations happen 100% locally in your browser.']
    ]
  },
  'ea-fc-squad-rating-calculator': {
    tagline: 'Calculate EA FC / FIFA Ultimate Team squad rating from 11 players and plan upgrades to hit your target.',
    intro: [
      'The EA FC / FIFA Ultimate Team Squad Rating Calculator helps you calculate your base squad rating from 11 player ratings. It shows the exact average, total rating points, and how many points you need to reach a target squad rating for SBCs or squad building.',
      'Enter each player rating, set your target rating, and get instant results. Everything runs locally in your browser — no login, no uploads, and no data leaves your device. Use it as a fast planning estimate before buying players in Ultimate Team.'
    ],
    features: [
      'Calculate base squad rating from 11 player ratings',
      'See exact average and total rating points',
      'Target squad rating planner with points needed',
      'Highest/lowest player rating summary',
      '100% client-side; no signup, no uploads'
    ],
    steps: [
      'Enter the overall rating for all 11 players.',
      'Set your target squad rating (for example 85).',
      'Click “Calculate Squad Rating”.',
      'Check base rating, exact average, and total points.',
      'Use the points-needed result to plan cheap upgrades.'
    ],
    faqs: [
      ['Is this EA FC squad rating calculator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['How is EA FC/FIFA squad rating calculated?', 'The base squad rating is the average of the 11 player overall ratings (commonly rounded down). In-game rating can also depend on rating distribution, so use this as a fast estimate.'],
      ['Can I use this for SBC squad rating requirements?', 'Yes. It is useful for planning SBC squads by estimating the total rating points needed to reach a target squad rating.'],
      ['Does this work for EA FC 24/25 and FIFA Ultimate Team?', 'Yes. The 11-player average method is useful across EA FC and FIFA Ultimate Team squad planning.'],
      ['Is any data uploaded?', 'No. All calculations happen 100% locally in your browser.']
    ]
  },
  'call-of-duty-kd-ratio-calculator': {
    tagline: 'Calculate your Call of Duty K/D, KDA, and the kills needed to reach your target KD.',
    intro: [
      'The Call of Duty KD Ratio Calculator helps you track your performance by calculating your K/D ratio, KDA, and how many more kills you need to reach a target KD. It works for Warzone, Modern Warfare, and any Call of Duty mode where you know your kills, deaths, and assists.',
      'Enter your stats and target KD to get instant results. The tool also shows whether you are above or below your goal. Everything runs locally in your browser — no account login, no uploads, and no data leaves your device.'
    ],
    features: [
      'Calculate K/D ratio instantly from kills and deaths',
      'Calculate KDA using kills + assists over deaths',
      'See kills needed to reach a target K/D',
      'Works for Warzone, Modern Warfare, and other COD modes',
      '100% client-side; no signup, no uploads'
    ],
    steps: [
      'Enter your total kills and deaths.',
      'Optionally enter assists and a target K/D.',
      'Click “Calculate KD”.',
      'Check your K/D, KDA, and total eliminations.',
      'See how many kills you need (with no deaths) to hit your target KD.'
    ],
    faqs: [
      ['Is this Call of Duty KD calculator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['How is K/D calculated in COD?', 'K/D is kills divided by deaths (K/D = Kills ÷ Deaths). If deaths are zero, your ratio is shown as your kill count.'],
      ['What is the difference between KD and KDA?', 'KD uses only kills and deaths. KDA usually includes assists: (Kills + Assists) ÷ Deaths.'],
      ['Does this work for Warzone and Modern Warfare?', 'Yes. Enter your stats manually and it works for Warzone, Modern Warfare, and other Call of Duty modes.'],
      ['Is any data uploaded?', 'No. All calculations happen 100% locally in your browser.']
    ]
  },
  'league-of-legends-ability-haste-calculator': {
    tagline: 'Convert LoL ability haste to CDR% and calculate your real ability cooldown in seconds.',
    intro: [
      'The League of Legends Ability Haste Calculator converts ability haste into cooldown reduction percentage and shows your final cooldown for any base ability cooldown. Since Riot switched from old CDR to ability haste, this tool makes the math instant and clear.',
      'Enter your ability haste and base cooldown to see CDR%, final cooldown, seconds saved, and casts per 60 seconds. A quick reference table is included. Everything runs locally in your browser — no uploads, no sign-up, no data leaves your device.'
    ],
    features: [
      'Convert ability haste to cooldown reduction (CDR %)',
      'Calculate final cooldown from any base cooldown',
      'See seconds saved per cast and casts per 60 seconds',
      'Quick reference table for common haste values',
      '100% client-side; no signup, no uploads'
    ],
    steps: [
      'Enter your total ability haste.',
      'Enter the ability base cooldown in seconds.',
      'Click “Calculate Cooldown”.',
      'Read CDR%, final cooldown, and seconds saved.',
      'Use the reference table to compare common haste breakpoints.'
    ],
    faqs: [
      ['Is this LoL ability haste calculator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['How do you convert ability haste to CDR?', 'Use the formula: CDR% = Ability Haste / (100 + Ability Haste) × 100. For example, 50 haste gives 33.33% CDR.'],
      ['Is ability haste the same as old CDR?', 'No. Old CDR was capped and linear. Ability haste has no hard cap and gives diminishing returns, which is why the formula uses 100 + haste.'],
      ['Does this work for ultimates and basic abilities?', 'Yes. Enter any base cooldown in seconds and the tool calculates the final cooldown from your ability haste.'],
      ['Is any data uploaded?', 'No. All calculations happen 100% locally in your browser.']
    ]
  },
  'fortnite-storm-damage-calculator': {
    tagline: 'Estimate Fortnite storm damage per second by circle phase and see total HP lost over time.',
    intro: [
      'The Fortnite Storm Damage Calculator shows how much damage the storm deals per second in each circle phase and estimates your total HP loss based on how long you stay in it. It is a quick planning tool for rotations, heal management, and clutch endgames.',
      'Select the storm phase and enter seconds in storm to see damage per second and total damage. The tool also includes a quick phase table for reference. Everything runs locally in your browser — no uploads, no sign-up. Values are estimates and can vary by Fortnite mode or updates.'
    ],
    features: [
      'Storm damage per second by Fortnite circle phase',
      'Total storm damage estimate for seconds spent in storm',
      'Quick reference table from Circle 1 to final circle',
      'Mobile-friendly, fast calculator',
      '100% client-side; no signup, no uploads'
    ],
    steps: [
      'Choose the current storm circle phase.',
      'Enter how many seconds you expect to stay in the storm.',
      'Click Calculate to see DPS and total damage.',
      'Use the phase table to compare early vs late storm damage.',
      'Plan heals/rotations in-game (values are estimates; verify in-game).'
    ],
    faqs: [
      ['Is this Fortnite storm damage calculator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['Is Fortnite storm damage the same in every mode?', 'Not always. Storm damage can vary by mode (Battle Royale, Zero Build, Ranked) and can change with updates. Use this as an estimate and verify in-game.'],
      ['Which storm circle does the most damage?', 'Later circles deal much more damage per second than early circles. The final circles can quickly eliminate you if you stay in the storm.'],
      ['Does this tool connect to my Fortnite account?', 'No. It is a simple browser calculator. No login, no uploads, and no game connection.'],
      ['Is my data uploaded?', 'No. All calculations happen 100% locally in your browser.']
    ]
  },
  'valorant-edpi-calculator': {
    tagline: 'Calculate your Valorant eDPI, cm/360, and in/360 instantly — see how your sensitivity compares to pro ranges.',
    intro: [
      'The Valorant eDPI Calculator helps you find your true Valorant sensitivity by multiplying your mouse DPI by your in-game sensitivity. It also converts that into cm/360 and inches/360 so you know exactly how far you need to move your mouse for a full turn.',
      'Enter your DPI and Valorant sens to get instant results, plus a suggested sensitivity for a target eDPI and a simple pro-range indicator. Everything runs locally in your browser — no uploads, no sign-up, and no data leaves your device.'
    ],
    features: [
      'Calculate Valorant eDPI (DPI × in-game sensitivity)',
      'See cm/360 and inches/360 for a full 360° turn',
      'Suggested sensitivity for a target eDPI',
      'Visual indicator vs common Valorant pro eDPI range',
      '100% client-side calculation; no signup, no uploads'
    ],
    steps: [
      'Enter your mouse DPI (for example 800).',
      'Enter your Valorant in-game sensitivity (for example 0.35).',
      'Optionally enter a target eDPI to get a suggested sensitivity.',
      'Click “Calculate eDPI” to see your eDPI, cm/360, and inches/360.',
      'Use the pro-range indicator and fine-tune in Valorant’s Range/Deathmatch.'
    ],
    faqs: [
      ['Is this Valorant eDPI calculator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['What is eDPI in Valorant?', 'eDPI means effective DPI. In Valorant it is calculated as mouse DPI multiplied by your in-game sensitivity (eDPI = DPI × sens).'],
      ['What eDPI do Valorant pros use?', 'Many Valorant pros fall around roughly 200–350 eDPI, but the best setting is the one you can aim with consistently. Use this as a reference, not a rule.'],
      ['How is cm/360 calculated for Valorant?', 'The calculator uses Valorant’s yaw value (0.07) to estimate how many centimeters you move for a 360° turn: cm/360 = 13062.86 / eDPI.'],
      ['Is my data uploaded?', 'No. All calculations happen 100% locally in your browser.']
    ]
  },
  'minecraft-stack-calculator': {
    tagline: 'Convert Minecraft items to stacks (and back) instantly — with chest and shulker storage estimates.',
    intro: [
      'The Minecraft Stack Calculator converts any item count into full stacks plus leftover items, or turns stacks back into a total item count. It supports the common Minecraft stack sizes: 64 for most blocks/items, 16 for items like ender pearls and eggs, and 1 for unstackable tools and armor.',
      'It also estimates how many inventory slots, single chests, double chests, or shulker boxes you need to store the items. Everything runs locally in your browser — no uploads, no sign-up, and no data leaves your device.'
    ],
    features: [
      'Convert total items into stacks + leftover items instantly',
      'Convert stacks + leftover back into total items',
      'Supports stack sizes 64, 16, and 1 (unstackable)',
      'Storage estimate for inventory, chests, double chests, shulkers',
      '100% client-side calculation; no signup, no uploads'
    ],
    steps: [
      'Choose Items → Stacks or Stacks → Items mode.',
      'Select the stack size (64, 16, or 1).',
      'Enter your item count (or stacks + leftover).',
      'Click Calculate to see stacks, leftover, and total items.',
      'Check the storage estimate to plan chests or shulkers.'
    ],
    faqs: [
      ['Is this Minecraft stack calculator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['How many items are in a Minecraft stack?', 'Most blocks and items stack to 64. Some items like ender pearls, eggs, snowballs, and signs stack to 16. Tools, armor, and potions do not stack (1).'],
      ['How many stacks fit in a chest?', 'A single chest has 27 slots and a double chest has 54 slots. With 64-stackable items, a double chest holds 3,456 items.'],
      ['Does this work for Java and Bedrock?', 'Yes. Stack sizes and inventory/chest slot counts are the same for Minecraft Java and Bedrock.'],
      ['Is any data uploaded?', 'No. All calculations happen 100% locally in your browser.']
    ]
  },
  'minecraft-nether-portal-calculator': {
    tagline: 'Convert Overworld and Nether coordinates instantly (8:1) and build perfectly linked Minecraft portals.',
    intro: [
      'The Minecraft Nether Portal Calculator converts your Overworld coordinates to Nether coordinates (and back) using Minecraft’s exact 8:1 ratio. If your portals keep linking to the wrong place, this tool tells you the exact block coordinates where each portal should be built.',
      'Enter your X, Y, Z from either dimension, click calculate, and you get the matching coordinates in the other dimension plus a ready-to-use /tp command. Everything runs locally in your browser — no uploads, no sign-up, no game login, and no data leaves your device.'
    ],
    features: [
      'Convert Overworld → Nether coordinates using the real 8:1 ratio',
      'Convert Nether → Overworld coordinates instantly',
      'Shows exact portal build coordinates for both dimensions',
      'Copy-ready /tp command for Java/Bedrock-style coordinates',
      'One-click swap direction and reset; 100% client-side, no signup'
    ],
    steps: [
      'Choose whether you know your coordinates in the Overworld or the Nether.',
      'Enter your X, Y, and Z coordinates.',
      'Click “Calculate Portal Coordinates”.',
      'Read the matching Overworld and Nether portal locations.',
      'Build the Nether portal at the calculated X, Y, Z to link it cleanly (stay within 128 Nether blocks of the target).'
    ],
    faqs: [
      ['Is this Minecraft Nether portal calculator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['What is the Nether portal coordinate formula?', 'Minecraft converts coordinates at an 8:1 ratio on X and Z: divide Overworld X/Z by 8 to get Nether coordinates, or multiply Nether X/Z by 8 to get Overworld coordinates. Y (height) stays the same.'],
      ['Why do my Minecraft portals link to the wrong place?', 'Mislinks happen when portals are too close in the destination dimension. Minecraft searches within 128 blocks in the Nether (1024 in the Overworld) for an existing portal. Build the portal at the exact calculated coordinates to force the correct link.'],
      ['Does this work for Java and Bedrock?', 'Yes. The 8:1 Overworld-to-Nether coordinate ratio is the same in Minecraft Java and Bedrock editions.'],
      ['Is any game data uploaded?', 'No. You just type coordinates. All calculations happen 100% locally in your browser and nothing is uploaded.']
    ]
  },
  'minecraft-xp-level-calculator': {
    tagline: 'Convert Minecraft XP to levels and back — exact XP needed, next-level progress, 100% local.',
    intro: [
      'The Minecraft XP / Level Calculator helps you quickly convert between experience points and player levels. Whether you are planning an enchantment setup or tracking your progress, this tool gives you exact numbers.',
      'Enter your current XP to see your level, or enter a target level to see the total XP required. The tool also shows how much XP you need for the next level and a progress bar. Everything is calculated locally in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Convert XP to Minecraft level instantly',
      'Convert level to total XP required',
      'See XP needed for the next level',
      'Visual progress bar to next level',
      '100% client-side calculation; no server, no sign-up'
    ],
    steps: [
      'Choose “XP → Level” or “Level → XP” mode.',
      'Enter your XP value or target level.',
      'Click “Calculate” to see the result.',
      'Read the level, total XP, XP for next level, and progress percentage.',
      'Use the progress bar to see how close you are to the next level.'
    ],
    faqs: [
      ['Is this Minecraft XP calculator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['Does it work for all Minecraft versions?', 'Yes. It uses the standard Minecraft XP formula used across most versions.'],
      ['Can I calculate XP for level 100?', 'Yes. The calculator supports high levels using the standard XP formula.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'minecraft-name-generator': {
    tagline: 'Generate cool, unique Minecraft usernames and gamertags — pick style, set length, copy to clipboard.',
    intro: [
      'The Minecraft Name Generator helps you create cool, unique usernames for your Minecraft account. Whether you want something OG, cute, fantasy, or pro-style, this tool generates names you can use right away.',
      'Pick a style, set the length (3-16 characters), and click Generate. Twelve names appear at once — click any name to copy it to your clipboard. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Generate 12 unique Minecraft usernames at once',
      'Choose style: Mixed, Cool, Cute, OG, Fantasy, Pro',
      'Set custom username length (3-16 characters)',
      'Click to copy any name to clipboard',
      '100% client-side generation; no server'
    ],
    steps: [
      'Choose a username style from the dropdown.',
      'Set the desired name length (3 to 16 characters).',
      'Click Generate to see 12 name suggestions.',
      'Click any name to copy it to your clipboard.',
      'Use the copied name when creating your Minecraft account.'
    ],
    faqs: [
      ['Is this Minecraft name generator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['Are the names checked for availability?', 'No. The generator creates suggestions; you still need to check availability on Minecraft.'],
      ['Can I generate OG (short) names?', 'Yes. Choose the OG style and set a short length like 3-4 characters.'],
      ['Is my data sent to a server?', 'No. All names are generated 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'minecraft-sensitivity-converter': {
    tagline: 'Convert mouse sensitivity between Minecraft and other games — CS:GO, Valorant, Fortnite, Apex, Overwatch.',
    intro: [
      'The Minecraft Sensitivity Converter helps you match your mouse sensitivity across games. Whether you are moving from CS:GO, Valorant, Fortnite, Apex Legends, or Overwatch 2 to Minecraft (or vice versa), this tool gives you the converted sensitivity instantly.',
      'Pick the source game, enter your sensitivity, pick the target game, and click Convert. The result shows your equivalent sensitivity so your aim feels the same everywhere. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Convert sensitivity from any game to Minecraft',
      'Convert Minecraft sensitivity to other games',
      'Supports CS:GO/CS2, Valorant, Fortnite, Apex, Overwatch 2',
      'Custom multiplier option for any game',
      '100% client-side calculation; no server'
    ],
    steps: [
      'Select the source game from the “From” dropdown.',
      'Select the target game from the “To” dropdown.',
      'Enter your sensitivity value.',
      'Click Convert to see the converted sensitivity.',
      'Use the result in your target game settings.'
    ],
    faqs: [
      ['Is this Minecraft sensitivity converter free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['Are the multipliers accurate?', 'They are approximate standard multipliers. Fine-tune in-game to match your muscle memory.'],
      ['Can I convert from Minecraft to CS:GO?', 'Yes. Select Minecraft as “From” and CS:GO/CS2 as “To.”'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'minecraft-breeding-calculator': {
    tagline: 'Calculate food needed to breed Minecraft animals and grow babies — plan your farm exactly.',
    intro: [
      'The Minecraft Breeding Calculator helps you plan your animal farm. Choose the animal, enter how many babies you want, and get the exact food items and parent pairs needed.',
      'Supports cow, sheep, pig, chicken, wolf, cat, horse, rabbit, axolotl, and turtle. Each breed needs 2 food items (one per parent) and produces 1 baby. Babies take about 20 minutes to grow into adults. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Calculate food needed for target number of babies',
      'Supports cow, sheep, pig, chicken, wolf, cat, horse, rabbit, axolotl, turtle',
      'Shows parent pairs and food items needed',
      'Shows baby growth time and breed cooldown',
      '100% client-side calculation; no server'
    ],
    steps: [
      'Select the animal from the dropdown.',
      'Enter the number of babies you want.',
      'Click Calculate to see food needed, pairs, growth time, and cooldown.',
      'Gather the food items and breed the animals in-game.',
      'Wait for babies to grow (about 20 minutes).'
    ],
    faqs: [
      ['Is this Minecraft breeding calculator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['How many food items per breed?', 'Each breed needs 2 food items (1 per parent) and produces 1 baby.'],
      ['How long do babies take to grow?', 'About 20 minutes (1 in-game day) to grow into adults.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'minecraft-seed-analyzer': {
    tagline: 'Analyze Minecraft world seeds, convert block↔chunk coordinates, and get structure hints.',
    intro: [
      'The Minecraft Seed Analyzer helps you understand your world seed and convert block coordinates to chunk coordinates. Enter a number or text seed to see its type and structure hints.',
      'Supports both numeric seeds and text seeds (hashed to a number). The block→chunk converter divides block coords by 16 and floors to get chunk coords. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Analyze any Minecraft world seed (number or text)',
      'Convert block coordinates to chunk coordinates',
      'Get structure hints based on seed',
      'Shows seed type (positive/negative)',
      '100% client-side calculation; no server'
    ],
    steps: [
      'Enter your Minecraft world seed (number or text).',
      'Click Analyze Seed to see seed type and structure hints.',
      'Use the Block → Chunk converter to find chunk coordinates.',
      'Divide block X/Z by 16 and floor to get chunk X/Z.',
      'Explore in-game to confirm structure locations.'
    ],
    faqs: [
      ['Is this Minecraft seed analyzer free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['Can I analyze text seeds?', 'Yes. Text seeds are hashed to a number for analysis.'],
      ['How do I convert blocks to chunks?', 'Chunks are 16×16 blocks. Divide block coords by 16 and floor the result.'],
      ['Is my data sent to a server?', 'No. All analysis happens 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'minecraft-enchantment-calculator': {
    tagline: 'Calculate Minecraft enchantment XP cost, lapis lazuli cost, and bookshelves needed.',
    intro: [
      'The Minecraft Enchantment Calculator helps you prepare for the enchantment table. Enter an enchantment level (1-30) to see the XP levels needed, lapis lazuli cost, and bookshelves required.',
      'Also convert the number of bookshelves you have into the maximum enchantment level you can reach. Level 30 needs 15 bookshelves. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Calculate XP levels needed for enchantment level 1-30',
      'Show lapis lazuli cost (1-3)',
      'Show bookshelves needed for the level',
      'Convert bookshelves to max enchantment level',
      '100% client-side calculation; no server'
    ],
    steps: [
      'Enter the enchantment level you want (1 to 30).',
      'Click Calculate to see XP cost, lapis cost, and bookshelves needed.',
      'Enter your available bookshelves to see the max enchantment level.',
      'Gather XP, lapis, and bookshelves, then enchant in-game.',
      'Remember: enchantment results are random.'
    ],
    faqs: [
      ['Is this Minecraft enchantment calculator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['How many bookshelves for level 30?', 'You need 15 bookshelves around the enchantment table for level 30 enchantments.'],
      ['Is the lapis cost exact?', 'Lapis cost is 1-3 and scales with the enchantment level shown in-game.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'minecraft-coordinate-distance': {
    tagline: 'Calculate the distance between two block coordinates in Minecraft.',
    intro: [
      'The Minecraft Coordinate Distance calculator helps you find the distance between two sets of block coordinates. Enter two points to get the 3D distance, horizontal distance, and vertical difference.',
      'Also includes nether conversion: nether X/Z = overworld ÷ 8, and overworld X/Z = nether × 8. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Calculate 3D distance between two block coordinates',
      'Show horizontal (XZ) distance and vertical difference',
      'Show ΔX / ΔY / ΔZ deltas',
      'Nether conversion (÷8 overworld → nether)',
      '100% client-side calculation; no server'
    ],
    steps: [
      'Enter the X, Y, Z coordinates of point 1.',
      'Enter the X, Y, Z coordinates of point 2.',
      'Click Calculate to see 3D distance, horizontal distance, and vertical difference.',
      'Enter an overworld X/Z to convert it to nether coordinates.',
      'Use the results to plan travel and nether portals in-game.'
    ],
    faqs: [
      ['Is this Minecraft coordinate distance calculator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['What is the formula for 3D distance?', 'Distance = √(ΔX² + ΔY² + ΔZ²). Horizontal distance uses only X and Z.'],
      ['How does nether conversion work?', 'Nether = Overworld ÷ 8 for X and Z. Overworld = Nether × 8. Y is unchanged.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'minecraft-server-status': {
    tagline: 'Save and format Minecraft server addresses with direct connect links.',
    intro: [
      'The Minecraft Server Status tool helps you save your favorite Minecraft server addresses and format them for direct connect. Browsers cannot ping game ports directly, so live status is not checked — you record and store servers yourself.',
      'Add a server address and port to get a direct connect string. Saved servers stay in your browser localStorage only — nothing is uploaded. Everything runs in your browser — no sign-up, no watermark.'
    ],
    features: [
      'Save Minecraft server addresses and ports locally',
      'Format direct connect strings (address:port)',
      'Remove saved servers anytime',
      'Stored in browser localStorage only',
      '100% client-side; no server contact'
    ],
    steps: [
      'Enter the server address (e.g. play.example.com).',
      'Enter the port (default 25565).',
      'Click Add server to save and see the direct connect string.',
      'Use the direct connect string in a compatible launcher.',
      'Remove servers you no longer need from the saved list.'
    ],
    faqs: [
      ['Is this Minecraft server status tool free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['Can it check live server status?', 'No. Browsers cannot ping game ports directly, so status is recorded by you, not fetched live.'],
      ['Where are saved servers stored?', 'In your browser localStorage only. Clearing site data removes them.'],
      ['Is my data sent to a server?', 'No. Nothing is uploaded or contacted.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'roblox-robux-calculator': {
    tagline: 'Convert Robux to USD and USD to Robux with Premium payout estimates.',
    intro: [
      'The Roblox Robux Calculator helps you convert Robux to US dollars and back. Whether you want to know how much your Robux balance is worth in USD, or how many Robux you get for a dollar amount, this tool gives you the answer instantly.',
      'It uses the standard rate of 80 Robux = $1 USD and also shows an estimated Roblox Premium payout (about 30% more). Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Convert Robux to USD (80 Robux = $1)',
      'Convert USD to Robux',
      'Shows Roblox Premium payout estimate (~30% more)',
      'Works both directions instantly',
      '100% client-side calculation; no server'
    ],
    steps: [
      'Choose Robux → USD or USD → Robux using the tabs.',
      'Enter the amount you want to convert.',
      'Click Calculate to see the converted value.',
      'Check the Premium payout estimate if you have Roblox Premium.',
      'Use the result to plan your Robux purchases or sales.'
    ],
    faqs: [
      ['Is this Roblox robux calculator free?', 'Yes. It is completely free on Tools Maya with no sign-up, no watermark, and no limits.'],
      ['What is the conversion rate?', 'The standard rate used is 80 Robux = $1 USD. Actual purchase rates may vary by region and method.'],
      ['Does it include Roblox Premium?', 'Yes. It shows an estimated Premium payout of about 30% more than the standard rate.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'roblox-username-generator': {
    tagline: 'Generate cool, unique Roblox usernames with style filters.',
    intro: [
      'Need a Roblox username that stands out? The Roblox Username Generator helps you create cool, unique, and available-sounding usernames in seconds. Choose from styles like Mixed, Cool, Cute, OG, Aesthetic, and Pro, set your preferred length, and get instant suggestions.',
      'All generation happens 100% in your browser — no uploads, no sign-up, no watermark. Click Copy to save any name you like.'
    ],
    features: [
      'Multiple username styles: Mixed, Cool, Cute, OG, Aesthetic, Pro',
      'Adjustable length (3–20 characters)',
      'Copy any generated name to clipboard',
      '12 instant suggestions per click',
      '100% local; no uploads, no sign-up'
    ],
    steps: [
      'Pick a username style from the dropdown.',
      'Set the desired length (3–20 characters).',
      'Click Generate to see 12 suggestions.',
      'Click Copy on any name you like to save it to clipboard.',
      'Generate again for more options.'
    ],
    faqs: [
      ['Is the Roblox username generator free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['Can I copy the generated names?', 'Yes. Each suggestion has a Copy button to save it to your clipboard.'],
      ['What is the Roblox username length limit?', 'Roblox usernames must be 3–20 characters. The generator respects this range.'],
      ['Is my data sent to a server?', 'No. All generation happens 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'roblox-game-pass-profit-calculator': {
    tagline: 'Calculate Robux profit after Roblox 30% marketplace fee.',
    intro: [
      'Selling game passes on Roblox? Roblox takes a 30% marketplace fee on every sale. The Roblox Game Pass Profit Calculator helps you figure out exactly how much Robux you keep after the fee, so you can price your passes and predict your earnings accurately.',
      'Enter your game pass price and expected number of sales, and get instant results: gross revenue, Roblox fee, and your net profit. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Calculate gross revenue from game pass sales',
      'Shows Roblox 30% marketplace fee',
      'Shows your net profit (70% you keep)',
      'Profit per sale breakdown',
      '100% local calculation; no server'
    ],
    steps: [
      'Enter your game pass price in Robux.',
      'Enter the expected number of sales.',
      'Click Calculate to see the results.',
      'Review gross revenue, Roblox fee, and net profit.',
      'Check profit per sale to set your pricing.'
    ],
    faqs: [
      ['Is this Roblox game pass profit calculator free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['What fee does Roblox charge?', 'Roblox takes a 30% marketplace fee on game pass and clothing sales. You keep 70%.'],
      ['Does it include Roblox Premium payout?', 'No. This calculates the standard 70/30 split. Premium payouts may differ.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'roblox-fps-estimator': {
    tagline: 'Estimate Roblox FPS from GPU, CPU, RAM, and graphics settings.',
    intro: [
      'Wondering what FPS you will get in Roblox? The Roblox FPS Performance Estimator gives you a quick estimate based on your GPU tier, CPU tier, RAM, and graphics quality settings. Since Roblox is mostly single-threaded and CPU-bound, the estimator weighs CPU heavily while still factoring in GPU and RAM.',
      'Pick your hardware tier and graphics setting, then click Estimate to see your approximate FPS and a smooth / good / playable / low verdict. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Estimate FPS from GPU, CPU, RAM, and graphics tier',
      'Shows smooth / good / playable / low verdict',
      'Accounts for Roblox being CPU-bound',
      'Instant estimate with one click',
      '100% local calculation; no server'
    ],
    steps: [
      'Select your GPU tier (Low, Mid, High, Ultra).',
      'Select your CPU tier (Low, Mid, High).',
      'Select your RAM amount (4, 8, 16, 32 GB).',
      'Select graphics quality (Low, Medium, High).',
      'Click Estimate to see your FPS and verdict.'
    ],
    faqs: [
      ['Is this Roblox FPS estimator free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['Is the FPS estimate accurate?', 'It is an approximation based on typical hardware performance. Actual FPS varies by game, server, resolution, and background apps.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.']
    ]
  },
  'roblox-devex-calculator': {
    tagline: 'Estimate USD payout from Robux via Roblox DevEx.',
    intro: [
      'Roblox Developer Exchange (DevEx) lets creators cash out earned Robux for real money. The Roblox DevEx Calculator estimates how much USD you will receive based on the current DevEx rate of about $0.0035 per Robux (~$3.50 per 1,000 Robux).',
      'Enter your Robux amount to see the estimated USD payout. It also reminds you of the 100,000 Robux minimum payout requirement. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Convert Robux to USD at DevEx rate (~$0.0035 per Robux)',
      'Shows payout per 1,000 Robux',
      'Highlights 100,000 Robux minimum payout rule',
      'Instant estimate with one click',
      '100% local calculation; no server'
    ],
    steps: [
      'Enter the amount of Robux you want to cash out.',
      'Click Calculate to see the estimated USD payout.',
      'Check the rate used (per 1,000 Robux).',
      'Review the 100,000 Robux minimum requirement note.',
      'Adjust the amount and recalculate as needed.'
    ],
    faqs: [
      ['Is this Roblox DevEx calculator free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['What is the DevEx rate?', 'About $0.0035 per Robux (~$3.50 per 1,000 Robux). The actual rate may change over time.'],
      ['How is DevEx different from buying Robux?', 'Buying uses ~80 Robux = $1. DevEx pays out at ~$0.0035 per Robux (~285 Robux = $1) and is only for developers cashing out earned Robux.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'roblox-ping-estimator': {
    tagline: 'Estimate Roblox ping by server region and connection type.',
    intro: [
      'Lag can ruin a Roblox game. The Roblox Ping / Latency Estimator helps you estimate how much latency to expect when connecting to Roblox servers in different regions, based on your internet connection type.',
      'Pick your server region and connection type, then click Estimate to see your approximate ping in milliseconds and an experience verdict. Everything runs in your browser — no uploads, no sign-up, no watermark. Note: browsers cannot ping game ports directly, so this is an estimate, not a live measurement.'
    ],
    features: [
      'Estimate ping to Roblox server regions',
      'Adjusts for connection type (fiber, cable, DSL, mobile, Wi-Fi)',
      'Shows excellent / good / fair / poor / very poor verdict',
      'Instant estimate with one click',
      '100% local; no server, no live ping'
    ],
    steps: [
      'Select your Roblox server region from the dropdown.',
      'Select your internet connection type.',
      'Click Estimate to see the estimated ping.',
      'Review the ping in ms and experience verdict.',
      'Switch region or connection to compare results.'
    ],
    faqs: [
      ['Is this Roblox ping estimator free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['Is this a live ping test?', 'No. Browsers cannot ping game ports directly, so this is an estimate based on typical latency. For real-time ping, press Shift+F3 in Roblox.'],
      ['Which Roblox regions are supported?', 'US East, US West, Europe (London/Frankfurt), Asia Pacific (Singapore/Tokyo), and South America (São Paulo).'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'roblox-limited-item-value-calculator': {
    tagline: 'Estimate Roblox limited item value from RAP and demand.',
    intro: [
      'Trading Roblox limited items? The Roblox Limited Item Value Calculator helps you estimate an item’s value from its RAP (Recent Average Price) and current demand level. Whether you are buying, selling, or trading, you get a quick sense of what a limited item is worth.',
      'Enter the RAP and pick a demand level to see the estimated value and a low–high range. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Estimate limited item value from RAP',
      'Adjusts for demand (Low, Medium, High, Extreme)',
      'Shows estimated value and range',
      'Instant estimate with one click',
      '100% local calculation; no server'
    ],
    steps: [
      'Enter the item’s RAP (Recent Average Price) in Robux.',
      'Pick the demand level (Low, Medium, High, Extreme).',
      'Click Estimate to see the result.',
      'Review the estimated value and value range.',
      'Use the range as a rough guide for trading.'
    ],
    faqs: [
      ['Is this Roblox limited item value calculator free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['What is RAP?', 'RAP stands for Recent Average Price — Roblox’s average price for a limited item over time.'],
      ['Is the estimated value accurate?', 'No. Actual trading value depends on buyer demand, stock, and recent sales. Use this as a rough guide only.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'roblox-group-funds-splitter': {
    tagline: 'Split Roblox group Robux funds evenly among members.',
    intro: [
      'Managing Roblox group funds? The Roblox Group Funds Splitter helps you divide group Robux evenly among members. Enter the total funds and number of members, and see exactly how much each member gets, plus any remainder that cannot be distributed.',
      'Robux are whole numbers, so the tool handles the remainder correctly. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Split group Robux funds evenly among members',
      'Shows each member’s share and remainder',
      'Handles whole-number Robux correctly',
      'Instant calculation with one click',
      '100% local calculation; no server'
    ],
    steps: [
      'Enter the total group funds in Robux.',
      'Enter the number of members to split among.',
      'Click Split Evenly to see the result.',
      'Review each member’s share and any remainder.',
      'Adjust the numbers and recalculate as needed.'
    ],
    faqs: [
      ['Is this Roblox group funds splitter free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['Does it handle remainders?', 'Yes. Since Robux are whole numbers, any leftover Robux that cannot be divided evenly is shown as a remainder.'],
      ['Does it send group funds anywhere?', 'No. This tool only does the math locally. Actual group payouts are handled by Roblox.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'roblox-trade-calculator': {
    tagline: 'Check if a Roblox trade is fair by comparing item values.',
    intro: [
      'Trading Roblox limited items? The Roblox Trade Calculator helps you check if a trade is fair. Enter the value of items you give and the value of items you receive, and see the difference plus a fairness verdict.',
      'A fair trade has roughly equal value on both sides. If you receive more value than you give, it is good for you. If you give more, it is bad for you. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Compare value you give vs. value you get',
      'Shows difference in Robux',
      'Verdict: fair / good for you / bad for you',
      'Instant check with one click',
      '100% local calculation; no server'
    ],
    steps: [
      'Enter the total value of items you are giving (Robux).',
      'Enter the total value of items you are receiving (Robux).',
      'Click Check Trade to see the result.',
      'Review the difference and fairness verdict.',
      'Adjust values and recalculate as needed.'
    ],
    faqs: [
      ['Is this Roblox trade calculator free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['What counts as a fair trade?', 'A trade is fair when the value given and received are within about 10% of each other.'],
      ['Does it execute trades?', 'No. This tool only calculates fairness. You still need to complete the trade in Roblox yourself.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'roblox-outfit-cost-calculator': {
    tagline: 'Calculate total Robux cost of a Roblox avatar outfit.',
    intro: [
      'Building a Roblox avatar outfit? The Roblox Avatar Outfit Cost Calculator helps you add up the cost of shirt, pants, t-shirt, and accessories in Robux. See the total cost at a glance before you buy.',
      'Enter the price of each item (or 0 if you already own it) and get the total instantly. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Add shirt, pants, t-shirt, and accessories prices',
      'Shows total outfit cost in Robux',
      'Per-item cost breakdown',
      'Instant total with one click',
      '100% local calculation; no server'
    ],
    steps: [
      'Enter the shirt price in Robux (or 0).',
      'Enter the pants price in Robux (or 0).',
      'Enter the t-shirt price in Robux (or 0).',
      'Enter the accessories price in Robux (or 0).',
      'Click Total Cost to see the outfit total.'
    ],
    faqs: [
      ['Is this Roblox outfit cost calculator free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['Does it include Roblox Premium discount?', 'No. It shows the raw sum of entered prices. Premium discounts may apply in the catalog.'],
      ['Can I calculate for multiple outfits?', 'Yes. Just change the values and recalculate for a new outfit.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'fortnite-vbucks-calculator': {
    tagline: 'Convert V-Bucks to USD and USD to V-Bucks with pack estimates.',
    intro: [
      'Wondering how much your Fortnite V-Bucks are worth in dollars? The Fortnite V-Bucks Calculator converts V-Bucks to USD and back, using the standard rate of 1,000 V-Bucks ≈ $7.99. It also shows which V-Bucks packs you can afford with your amount.',
      'Pick a direction, enter your amount, and click Calculate to see the converted value and pack estimates. Everything runs in your browser — no uploads, no sign-up, no watermark.'
    ],
    features: [
      'Convert V-Bucks to USD (1,000 V-Bucks ≈ $7.99)',
      'Convert USD to V-Bucks',
      'Shows affordable pack estimates',
      'Works both directions instantly',
      '100% local calculation; no server'
    ],
    steps: [
      'Choose V-Bucks → USD or USD → V-Bucks using the tabs.',
      'Enter the amount you want to convert.',
      'Click Calculate to see the converted value.',
      'Check the pack estimates to see what you can afford.',
      'Use the result to plan your V-Bucks purchase.'
    ],
    faqs: [
      ['Is this Fortnite V-Bucks calculator free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['What is the conversion rate?', 'The standard rate used is 1,000 V-Bucks ≈ $7.99 USD. Actual pack prices vary by region and platform.'],
      ['Does it show pack prices?', 'Yes. It shows standard pack prices and whether each pack is affordable with your amount.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'fortnite-name-generator': {
    tagline: 'Generate random Fortnite-style gamertags and usernames.',
    intro: [
      'Need a fresh Fortnite display name? The Fortnite Name Generator creates random Fortnite-style gamertags and usernames in several styles — classic, compound, short, mythic, and stylized.',
      'Pick how many names you want, click Generate, and copy your favorite with one click. Everything runs in your browser — no uploads, no sign-up, no watermark.',
    ],
    features: [
      'Generate random Fortnite-style gamertags',
      'Multiple styles: classic, compound, short, mythic, stylized',
      'Choose how many names to generate',
      'One-click copy to clipboard',
      '100% local; no server'
    ],
    steps: [
      'Choose how many names to generate (5, 10, 20, or 50).',
      'Click Generate to see the names.',
      'Browse the generated Fortnite-style gamertags.',
      'Click Copy next to any name you like.',
      'Check availability in Fortnite before claiming.'
    ],
    faqs: [
      ['Is this Fortnite name generator free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['Are the names available in Fortnite?', 'Availability is not guaranteed. Check the name in Fortnite before trying to claim it.'],
      ['How long can a Fortnite name be?', 'Fortnite display names can be up to 16 characters. Some longer generated names may need to be shortened.'],
      ['Is my data sent to a server?', 'No. All generation happens 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'fortnite-sensitivity-converter': {
    tagline: 'Convert Fortnite sensitivity to eDPI, cm/360, and other-game equivalents.',
    intro: [
      'Want to know your Fortnite eDPI or cm/360? The Fortnite Sensitivity Converter turns your sensitivity X/Y and DPI into eDPI, cm per 360°, inches per 360°, and a speed rating. It also shows approximate equivalents in CS2, Valorant, Apex Legends, Overwatch 2, and Rainbow Six Siege.',
      'Enter your sens and DPI, click Convert, and see your mouse speed at a glance. Cross-game numbers are estimates — always verify in-game. Everything runs in your browser — no uploads, no sign-up, no watermark.',
    ],
    features: [
      'Convert Fortnite sens X/Y to eDPI',
      'Shows cm/360° and inches/360°',
      'Speed category (very fast to very slow)',
      'Approximate cross-game equivalents',
      '100% local calculation; no server'
    ],
    steps: [
      'Enter your Fortnite sensitivity X and Y.',
      'Enter your mouse DPI.',
      'Click Convert to see eDPI, cm/360°, and speed.',
      'Review approximate equivalents in other games.',
      'Adjust values and recalculate as needed.'
    ],
    faqs: [
      ['Is this Fortnite sensitivity converter free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['What is eDPI?', 'eDPI = in-game sensitivity × mouse DPI. It is a single number that represents your effective sensitivity.'],
      ['What is cm/360°?', 'cm/360° is how many centimeters you move your mouse to turn 360 degrees in-game. Lower means faster turning.'],
      ['Are cross-game conversions accurate?', 'No. They are approximate because each game handles mouse input differently. Always verify in-game.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'fortnite-storm-timer': {
    tagline: 'Countdown timer for Fortnite storm circle phases.',
    intro: [
      'Losing track of the storm? The Fortnite Storm Circle Timer lets you set a countdown for any storm circle phase, with a reference table of typical phase durations and storm damage per second.',
      'Pick a phase preset or enter your own minutes and seconds, start the countdown, and get notified when time is up. Timings vary by match, so this is a reference tool — always check in-game. Everything runs in your browser — no uploads, no sign-up, no watermark.',
    ],
    features: [
      'Countdown timer for any storm phase',
      'Preset storm circle 1-7 timings',
      'Shows storm damage per phase',
      'Start, stop, reset controls',
      '100% local; no server, no live game data'
    ],
    steps: [
      'Choose a storm circle preset or enter your own minutes and seconds.',
      'Click Start to begin the countdown.',
      'Watch the timer count down to zero.',
      'Click Stop or Reset as needed.',
      'Use the reference table to compare phase durations.'
    ],
    faqs: [
      ['Is this Fortnite storm timer free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['Does it read live storm data from Fortnite?', 'No. Fortnite storm timings are not exposed publicly, and they vary by match and mode. Set your own countdown manually.'],
      ['Are the preset timings accurate?', 'They are typical reference values. Actual storm timing differs between Battle Royale, Zero Build, Ranked, and updates. Verify in-game.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'fortnite-xp-calculator': {
    tagline: 'Convert Fortnite total XP to level and target level to XP needed.',
    intro: [
      'Trying to hit level 100 in Fortnite? The Fortnite XP / Level Calculator converts your total XP into your current level, shows how much XP you have into the current level, how much is needed for the next level, and draws a progress bar.',
      'You can also enter a target level to see the total XP needed and how much XP remains. Using 80,000 XP per level as the baseline. Everything runs in your browser — no uploads, no sign-up, no watermark.',
    ],
    features: [
      'Convert total XP to Fortnite level',
      'Shows XP into current level and XP for next level',
      'Progress bar to next level',
      'Target level: total XP needed and XP remaining',
      '100% local calculation; no server'
    ],
    steps: [
      'Enter your total Fortnite XP earned.',
      'Click Calculate to see your current level and progress.',
      'Review XP into current level and XP needed for next level.',
      'Enter a target level to see total XP needed and XP remaining.',
      'Adjust values and recalculate as needed.'
    ],
    faqs: [
      ['Is this Fortnite XP calculator free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['How much XP is one Fortnite level?', 'The baseline used is 80,000 XP per level. Exact XP per level can vary by season, chapter, and mode.'],
      ['Does it read my real Fortnite XP?', 'No. Enter your XP manually — this tool does not connect to your Epic account or read live data.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'fortnite-materials-calculator': {
    tagline: 'Calculate wood, brick, and metal needed for Fortnite builds.',
    intro: [
      'Running low on materials mid-build? The Fortnite Build Materials Calculator helps you plan ahead. Enter how many walls, ramps, floors, and roofs you want to build, and see the total wood, brick, and metal needed.',
      'Each structure piece costs 10 of its material. Get a per-piece breakdown and a grand total so you know exactly what to farm. Everything runs in your browser — no uploads, no sign-up, no watermark.',
    ],
    features: [
      'Calculate wood, brick, and metal for builds',
      'Inputs for walls, ramps, floors, roofs',
      'Per-piece cost breakdown',
      'Total pieces and total materials',
      '100% local calculation; no server'
    ],
    steps: [
      'Enter the number of walls you plan to build.',
      'Enter the number of ramps, floors, and roofs.',
      'Click Calculate to see the totals.',
      'Review the per-piece breakdown and grand total.',
      'Adjust the counts and recalculate as needed.'
    ],
    faqs: [
      ['Is this Fortnite materials calculator free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['How much material is one build piece?', 'Each structure piece (wall, ramp, floor, roof) costs 10 wood, 10 brick, or 10 metal depending on the material you choose.'],
      ['Does it track my real materials?', 'No. Enter the piece counts manually — this tool does not connect to your Fortnite account or read live data.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'fortnite-ping-estimator': {
    tagline: 'Estimate Fortnite ping by server region and connection type.',
    intro: [
      'Lag can cost you a build fight. The Fortnite Ping / Latency Estimator helps you estimate how much latency to expect when connecting to Fortnite servers in different regions, based on your internet connection type.',
      'Pick your server region and connection type, click Estimate, and see your approximate ping in milliseconds plus a quality verdict. Everything runs in your browser — no uploads, no sign-up, no watermark. Note: browsers cannot ping game ports directly, so this is an estimate, not a live measurement.',
    ],
    features: [
      'Estimate ping to Fortnite server regions',
      'Adjusts for connection type (fiber, cable, DSL, mobile, Wi-Fi)',
      'Shows excellent / good / fair / poor / very poor verdict',
      'Instant estimate with one click',
      '100% local estimate; no server, no live ping'
    ],
    steps: [
      'Select your Fortnite server region from the dropdown.',
      'Select your internet connection type.',
      'Click Estimate to see the estimated ping.',
      'Review the ping in ms and quality verdict.',
      'Switch region or connection to compare results.'
    ],
    faqs: [
      ['Is this Fortnite ping estimator free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['Is this a live ping test?', 'No. Browsers cannot ping game ports directly, so this is an estimate based on typical latency. For real-time ping, enable net debug stats in Fortnite settings.'],
      ['Which Fortnite regions are supported?', 'North America East, North America West, Europe, Brazil, Asia, Oceania, Middle East, and South America.'],
      ['Is my data sent to a server?', 'No. All calculations happen 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },
  'fortnite-island-code-validator': {
    tagline: 'Validate and format Fortnite Creative island codes.',
    intro: [
      'Found a Fortnite Creative island code and want to check if it is formatted correctly? The Fortnite Island Code Validator validates and formats island codes into the standard XXXX-XXXX-XXXX pattern.',
      'Paste your code, click Validate, and get an instant valid / invalid verdict plus a copy-ready formatted code. Everything runs in your browser — no uploads, no sign-up, no watermark.',
    ],
    features: [
      'Validate Fortnite island code format',
      'Auto-format 12 digits into XXXX-XXXX-XXXX',
      'Shows valid / invalid verdict',
      'One-click copy to clipboard',
      '100% local; no server'
    ],
    steps: [
      'Paste or type the island code into the input box.',
      'Click Validate to check the format.',
      'Review the valid / invalid verdict.',
      'Copy the formatted code with one click.',
      'Use the code in Fortnite Creative to join the island.'
    ],
    faqs: [
      ['Is this Fortnite island code validator free?', 'Yes. It is completely free with no sign-up, no watermark, and no limits.'],
      ['What is a Fortnite island code?', 'An island code is a 12-digit code (XXXX-XXXX-XXXX) used in Fortnite Creative to join a published player-made island.'],
      ['Does it check if the island exists?', 'No. It only validates the code format. It does not verify whether the island is published or exists in Fortnite.'],
      ['Is my data sent to a server?', 'No. All validation happens 100% locally in your browser.'],
      ['Does it work on mobile?', 'Yes. The tool is responsive and works on mobile and desktop browsers.']
    ]
  },

  'flipkart-shipping-label-crop-tool': {
    tagline: 'Crop Flipkart label PDFs down to clean shipping labels without clipping a barcode.',
    intro: [
      'A Flipkart label PDF is built for a printer, not for a 4x6 thermal roll. Each page usually carries the shipping label plus a tax-invoice block, wide white margins, and sometimes a second label on the same sheet. Printing that page as-is wastes label paper, and cutting it by eye with scissors is how barcodes and pin codes get sliced in half.',
      'This tool reads the PDF in your browser, finds the "Shipping/Customer Address" anchor on every page, and snaps each crop to a real empty band of white space instead of a guessed pixel height. The tax-invoice section is detected from its own heading and left out of your label file, while the barcode, AWB number, address and order details stay complete. Nothing is uploaded: the file is read by JavaScript on your device, so it works even with mobile data switched off.'
    ],
    features: [
      ['Anchors plus white-space detection', 'The label count comes from Flipkart\'s own address heading, and every crop edge lands on an empty band of the page, so text and barcodes are never cut.'],
      ['Automatic invoice separation', 'When a page also holds a tax invoice, the tool cuts the label just above the invoice heading and only then trims the margins.'],
      ['Adjustable crop boxes', 'Every preview opens a drag-and-resize editor with a reset button, so a new Flipkart template can still be cropped exactly by hand.'],
      ['Sharp, vector PDF output', 'The export sets a real crop box on the original PDF page instead of taking a screenshot, so small text and barcodes stay crisp at any print size.'],
      ['A4 sheets or PNG images', 'Print 2, 4, 6 or 8 labels per A4 sheet, or download every label as a high-resolution PNG inside one ZIP.'],
      ['No upload, no login, no limit', 'The PDF never leaves your device. There is no account, no watermark, no daily cap and no login popup after the download.']
    ],
    steps: [
      'Download the label PDF from Flipkart Seller Hub and drop it into the tool, or tap the file picker on your phone.',
      'Wait for the page previews: each detected label is listed with its page number and, when printed, the AWB or SKU it contains.',
      'Open Adjust crop on any preview that looks wrong and drag the box; the shaded area shows exactly what will be exported.',
      'Choose what to keep (labels only, or labels plus invoices) and sort by page order, SKU or AWB if your packing table needs it.',
      'Pick an output — cropped PDF, A4 sheet PDF or PNG ZIP — and tap Build my file. The download starts on your device.'
    ],
    faqs: [
      ['Is this Flipkart label crop tool free?', 'Yes. Every feature is free, with no sign-up, no watermark and no limit on the number of PDFs you process.'],
      ['Do you upload my Flipkart label PDF?', 'No. The PDF is opened with a bundled copy of pdf.js inside this browser tab. There is no API call and no server copy, so customer names, phone numbers and addresses stay on your device.'],
      ['Will the crop cut the barcode or address?', 'The automatic crop keeps all printed content of the label and only removes white space outside it, plus the invoice block below it. If a new template confuses the detection, the Adjust crop editor lets you place the box yourself.'],
      ['Does it only work with 4x6 thermal labels?', 'No. The tool crops to the actual label content, so the same file prints on a 4x6 thermal printer, an A4 sheet at 2, 4, 6 or 8 labels per page, or as PNG images for any label app.'],
      ['Does it work on an Android phone?', 'Yes. The layout is mobile-first, file picking works from the browser, and the finished file is offered as a normal download link if your in-app browser blocks the automatic download.'],
      ['Can I keep the invoices as well?', 'Yes. Choose Labels + invoices to append the invoice blocks to the same PDF, or use the separate invoice button to download only the invoice pages.'],
      ['Why does one page show a warning?', 'That page did not contain the expected Flipkart address heading, for example a scanned copy or a different template. Open Adjust crop to confirm the box before exporting.']
    ],
    caseStudy: {
      title: 'A seller printing 60 Flipkart labels a day',
      scenario: 'A seller downloads one 60-page Flipkart label PDF every morning. Printing full A4 pages on a thermal label printer wastes half a roll, and cutting each page with scissors takes about 25 seconds per order.',
      result: 'The tool detects all 60 labels in a few seconds, strips the invoice blocks and blank margins, and exports a 60-page PDF with one label per page. The whole packing run is cut on screen once, so no barcode is damaged and the label roll lasts roughly twice as long.'
    }
  },
  'meesho-shipping-label-crop-tool': {
    tagline: 'Separate the Meesho shipping label from the tax invoice — cleanly, in your browser.',
    intro: [
      'Meesho order PDFs normally put two things on one page: the shipping label with the customer address and courier barcode, and the GST tax invoice below it. A thermal label printer cannot use that page, and a pair of scissors cannot reliably find the line between the two blocks. Cut too high and the address or barcode is damaged; cut too low and you print the invoice on expensive label stock.',
      'This tool reads the PDF locally, finds the "Customer Address" heading that starts each label, and uses the "TAX INVOICE" heading as the end of the label block. The cut itself is placed in the empty white band above that heading, never on a guessed height, so every line of the label survives. It also reads the courier name and SKU so you can sort the stack to match your packing list, and it never uploads the file.'
    ],
    features: [
      ['Label and invoice split correctly', 'The "Customer Address" heading marks the label and the "TAX INVOICE" heading marks the invoice; the cut is placed in the white gap between them.'],
      ['Courier and SKU detection', 'Delhivery, Shadowfax, Valmo, Xpressbees, Ekart, DTDC, Ecom Express and Blue Dart labels are recognised, along with the SKU printed in the order table.'],
      ['Sort before you print', 'Reorder the labels by SKU, by delivery partner or by the original PDF order so the printout matches the way you pack.'],
      ['Drag-to-fix crop editor', 'If Meesho changes the template, open a preview and move or resize the box by hand; reset returns to the automatic crop.'],
      ['Three output formats', 'Export a cropped PDF (one label per page), an A4 sheet with 2, 4, 6 or 8 labels per page, or PNG images inside a ZIP.'],
      ['Private and unlimited', 'No upload, no account, no watermark and no page limit. Once the page has loaded it works offline as an installed web app.']
    ],
    steps: [
      'Download the Meesho label PDF from the panel and drop it into the tool — or pick it from your phone storage.',
      'Check the detected label previews. Each card shows the page, the SKU and the courier the tool recognised.',
      'Use Adjust crop on anything that looks off, then decide whether to keep labels only or labels plus invoices.',
      'Sort by SKU or courier if you want the printout in packing order.',
      'Choose the output format and tap Build my file; the download is created on your device, not on a server.'
    ],
    faqs: [
      ['Is this Meesho label crop tool free?', 'Yes, completely free. No account, no watermark, no limit and no upsell popup after the download.'],
      ['Is my Meesho PDF uploaded anywhere?', 'No. The file is parsed and rendered inside this browser tab. Customer names, phone numbers and addresses never reach a server.'],
      ['Does it remove the tax invoice?', 'It removes the invoice block from the label file by cutting in the white space above the "TAX INVOICE" heading. The invoice content is not lost: you can download it separately or append it to the same PDF.'],
      ['What if my Meesho template has no TAX INVOICE heading?', 'The tool falls back to the label anchor and the page ink bounds, marks the page as needing a check, and you can fine-tune the box with Adjust crop.'],
      ['Can I print the labels on an A4 sheet instead of thermal?', 'Yes. Choose the A4 sheet output and select 2, 4, 6 or 8 labels per page. Each label is scaled to fit without stretching.'],
      ['Does it work with Shadowfax, Valmo or Xpressbees labels?', 'Yes. Courier names are read from the page text for sorting; the crop itself depends on the Meesho label layout, not on the courier.'],
      ['Does it work on a phone?', 'Yes. The interface is mobile-first and the finished file is also offered as a visible download link for browsers that block automatic downloads.']
    ],
    caseStudy: {
      title: 'A Meesho reseller with 120 orders in one PDF',
      scenario: 'A reseller downloads a 120-page Meesho PDF where every page is half label and half tax invoice. Printing the full pages on a 4x6 thermal printer uses three rolls a week, and manually folding each page to guess the cut line damages a few barcodes every batch.',
      result: 'The tool finds all 120 labels, cuts each one above the invoice heading, and sorts them by SKU so the printout matches the packing table. Two rolls a week are saved, no barcode is clipped, and the invoices can be exported as a separate PDF for the accountant.'
    }
  },
  'wedding-budget-calculator': {
    tagline: 'Wedding budget planner — category breakdown, planned vs actual, deposits, per-head guest cost and CSV export.',
    intro: [
      'A wedding budget can spiral quickly when costs are spread across a dozen vendors and no one is tracking the total. This wedding budget calculator lets you set a total budget and guest count, then split the money across venue, catering, attire, photography, flowers, music, invitations, rings, transportation, cake, favors and miscellaneous. Every category shows planned versus actual spend, the remaining amount, and its share of the total budget as a percentage.',
      'Enter your total budget and expected guest count to see the per-head cost right away. As you fill in planned and actual amounts for each category, the totals, balance due and deposit tracking recalculate instantly. Export the full breakdown as CSV, or copy a shareable result link to save your scenario. Everything runs in your browser — no account, no uploads, no sign-up.'
    ],
    features: [
      ['Total budget and guest count', 'Set your overall wedding budget and guest list size to see the per-head cost immediately.'],
      ['Twelve budget categories', 'Venue, catering, attire, photography, flowers, music, invitations, rings, transportation, cake, favors and miscellaneous — each with its own planned, actual and deposit fields.'],
      ['Planned vs actual tracking', 'Compare what you planned to spend against what you actually spent, with a remaining balance per category and color-coded over-budget warnings.'],
      ['Deposit and balance tracking', 'Record deposits paid per vendor and see the total balance still due across the whole wedding.'],
      ['Percentage of budget', 'Each category shows its share of the total budget so you can spot where spending is concentrated.'],
      ['CSV export', 'Download the complete category breakdown as a CSV file for your records or to share with a planner.'],
      ['Shareable result link', 'Copy a link that encodes your entire budget scenario so you can reopen it later or send it to a partner.'],
      ['Currency selector', 'Choose USD, INR, EUR, GBP, CAD or AUD — all amounts format with the right symbol and locale.'],
      ['100% local and private', 'Every calculation happens in your browser tab. Nothing is uploaded, stored or sent to a server.']
    ],
    steps: [
      'Enter your total wedding budget and the expected number of guests.',
      'Review the per-head cost that appears at the top of the page.',
      'Fill in the planned amount for each category — venue, catering, attire and so on.',
      'Update the actual amount as you receive vendor quotes and make bookings.',
      'Record any deposits paid so you can see the total balance still due.',
      'Export the breakdown to CSV or copy the result link to save your scenario.'
    ],
    faqs: [
      ['Is the wedding budget calculator free?', 'Yes. There is no account, no watermark and no limit on how many budgets you can plan.'],
      ['Is my wedding data uploaded?', 'No. The calculation runs entirely in your browser tab. Nothing is sent to a server and nothing is stored beyond your own device.'],
      ['How is per-head cost calculated?', 'It divides your total actual spend by your guest count, so you can see the cost per invited guest at a glance.'],
      ['Can I track deposits?', 'Yes. Each category has a deposit field, and the page shows the total balance still due after deposits.'],
      ['Can I export my budget?', 'Yes. Press Export CSV to download the full category breakdown as a spreadsheet-friendly file.'],
      ['Can I share my budget with my partner?', 'Yes. Copy the result link — it encodes your entire budget scenario so it can be reopened later.'],
      ['Does it work on a phone?', 'Yes. The layout stacks categories vertically on small screens and every input is touch-friendly.']
    ]
  },
  'weekly-study-timetable-generator': {
    tagline: 'Build a weekly study timetable that fits your real available hours.',
    intro: [
      "A good study plan is not the one with the most hours on paper — it is the one you can actually follow. The Weekly Study Timetable Generator turns your subjects, weekly hour targets, and available study days into a clear day-by-day plan in seconds. Instead of guessing how to split time between Math, Science, English, or any other subject, you get a practical schedule that shows exactly what to study on each day.",
      "Everything runs 100% in your browser. You can add unlimited subjects, choose the days you can study, set how many hours you have per day, and instantly see whether your plan is realistic. If your subjects need more time than you have available, the tool flags the overload so you can adjust before the week starts. No account, no uploads, and no distractions."
    ],
    features: [
      'Add unlimited subjects with custom weekly hour targets so every course gets the time it needs.',
      'Choose study days from Monday to Sunday and set daily study hours to match your real routine.',
      'Auto-distributes subject hours across selected days and shows a subject-wise split for each day.',
      'Overload warning compares needed hours vs available hours so you can fix unrealistic plans early.',
      'Works on mobile and desktop with instant recalculation as you edit subjects, days, or hours.',
      '100% client-side and private — your timetable stays in your browser with no signup or uploads.'
    ],
    steps: [
      'Add each subject and enter how many hours per week you want to spend on it.',
      'Select the days you can study (for example Monday to Friday or the full week).',
      'Enter how many hours you can study per day.',
      'Review the generated day-by-day timetable and the total needed vs available hours.',
      'Adjust subject hours or study days until the plan fits, then copy the result link to reopen it later.'
    ],
    faqs: [
      ['Is the Weekly Study Timetable Generator free?', 'Yes. It is completely free to use with no account, no watermark, and no daily limit.'],
      ['Does this study planner upload my subjects or schedule?', 'No. The timetable is generated in your browser. Your subjects and hours are not sent to a Tools Maya server.'],
      ['Can I use it on my phone?', 'Yes. The tool is mobile-friendly and works in modern browsers on phones, tablets, and desktops.'],
      ['What happens if I need more hours than I have available?', 'The tool shows an overload warning with your needed hours versus available hours so you can add study days, increase daily hours, or reduce subject targets.'],
      ['How many subjects can I add?', 'You can add as many subjects as you need. Use the Add subject button to create more rows and the remove button to delete one.'],
      ['Can I create a weekend-only or weekday-only plan?', 'Yes. You can select any combination of days from Monday to Sunday, including weekend-only or weekday-only schedules.'],
      ['Does it work offline?', 'After the page loads, the planner runs in your browser. Installed PWA usage can also work offline depending on your device cache.']
    ]
  },
  'cumulative-gpa-calculator': {
    tagline: 'Cumulative GPA across courses and semesters on any scale — free, private, and instant.',
    intro: [
      'Cumulative GPA Calculator removes the guesswork from tracking academic progress. You add each course, its credit hours and the letter grade you earned, choose a grading scale, and the page instantly shows your total quality points, total credits and cumulative GPA — total quality points divided by total credits. There is no student portal to log into, no app to install and nothing to upload.',
      'It supports the 4.0 scale, 4.33 scale (with A+), 5.0 weighted scale (AP/IB), 10.0 point scale (India CBCS) and percentage mode, so it works for high school, college and university students alike. An optional Target GPA planner shows how many more quality points or top-grade credits you would need to reach a goal GPA. Everything is calculated in your browser, so your grades stay private.'
    ],
    features: [
      ['Unlimited courses', 'Add as many courses as you need, each with a name, credit hours and a grade, then add or remove courses at any time.'],
      ['Multiple grading scales', 'Pick 4.0, 4.33 (A+), 5.0 weighted (AP/IB), 10.0 point (India CBCS) or percentage mode — each converts letter grades to grade points correctly.'],
      ['Cumulative GPA formula', 'Every grade becomes quality points (credits × grade points); cumulative GPA is total quality points ÷ total credits, shown live as you type.'],
      ['Target GPA planner', 'Enter a goal GPA and see the extra quality points and approximate top-grade credits you would need to reach it.'],
      ['Live recalculation', 'Results update immediately when you change a credit, grade or scale, so you can test "what if" scenarios for your next semester.'],
      ['100% client-side', 'No account, no sign-up, no uploads and no ads — your grades never leave your device and the page works offline once loaded.'],
    ],
    steps: [
      'Open Cumulative GPA Calculator and choose your grading scale at the top (4.0, 4.33, 5.0, 10.0 or percentage).',
      'Add each course with its name, credit hours and the letter grade you earned.',
      'Add more courses with + Add course, or remove any course with ✕.',
      'Read the live result: total credits, total quality points and cumulative GPA.',
      'Use the Target GPA planner to see what it takes to reach a goal GPA.',
      'Copy the result link to share the same setup with a friend or counselor.'
    ],
    faqs: [
      ['Is Cumulative GPA Calculator really free?', 'Yes. There is no account, no watermark and no daily limit.'],
      ['Does Cumulative GPA Calculator upload my data?', 'No. The tool runs in your browser and does not send your grades or credits to a Tools Maya server.'],
      ['Does Cumulative GPA Calculator work on a phone?', 'Yes. The layout is responsive and Tools Maya can be installed as a web app.'],
      ['How do I open Cumulative GPA Calculator?', 'Use the Open tool button on the Tools Maya page, or find it in the Students & Education section of the directory.'],
      ['Which grading scale should I pick?', 'Match your school: 4.0 for most US schools, 4.33 if your school awards A+, 5.0 for weighted AP/IB classes, 10.0 for India CBCS, or percentage if your grades are percentages.'],
      ['Is this my official GPA?', 'It is an estimation and planning tool. Your school\'s official grading policy, rounding and repeated-course rules may differ — always check your transcript for the official GPA.'],
      ['Does it work offline?', 'Yes. Once the page has loaded, all calculations happen in your browser with no internet needed.']
    ]
  },
  'free-printable-flashcard-maker-with-spaced-repetition-study': {
    tagline: 'Make flashcards, study with spaced repetition, and print double-sided cards — free and private.',
    intro: [
      'Flashcards work because they force active recall, but most flashcard sites hide that behind an account, a subscription, or an app install. This Flashcard Maker gives you the whole loop in one page: write cards or paste a list, study them with a Leitner spaced-repetition scheduler, and print physical cards for the classroom, the desk, or the commute. There is no sign-up, no upload and no daily limit.',
      'Each card lives in a review box from 1 to 5. A correct answer moves the card forward, a miss sends it back, and the tool sets the next review date at 0, 1, 3, 7 or 14 days so you revise the cards you are about to forget instead of re-reading everything. Your deck is saved in your browser, can be exported as CSV or shared as a link, and prints on A4, US Letter or index cards with cut guides and mirrored backs for duplex printing.'
    ],
    features: [
      ['Create and edit cards', 'Add unlimited cards with a front question and a back answer, edit any card in place, and remove cards you no longer need.'],
      ['Bulk import', 'Paste a whole list in one go — front | back, comma, semicolon or tab separated — or import a CSV/TSV export from another flashcard app.'],
      ['Leitner spaced repetition', 'Five review boxes with 0, 1, 3, 7 and 14-day intervals; Again, Hard, Good and Easy grading moves each card automatically.'],
      ['Due-today study queue', 'The study tab only shows cards that are due today, with a cram mode when you want to revise the whole deck before an exam.'],
      ['Printable double-sided cards', 'Print fronts and mirrored backs on A4, US Letter or index cards in 4, 8, 10 or 12 per page layouts with dashed cut guides.'],
      ['CSV export and share link', 'Download the deck as CSV for backup or spreadsheets, and copy a deck link that opens the same cards on another device.'],
      ['Private and offline', 'The deck is stored in your browser localStorage; nothing is uploaded and the tool keeps working offline once loaded.']
    ],
    steps: [
      'Open the tool — a sample six-card deck loads so you can try the workflow immediately.',
      'Edit the sample cards or press + Add card to write your own front and back text.',
      'Paste your word list or CSV into Bulk import (front | back per line) and press Import cards.',
      'Open the Study tab, press Show answer, then grade yourself with Again, Hard, Good or Easy to schedule the next review.',
      'Switch to Print, choose A4, US Letter or index cards and the cards-per-page layout, then print or save as PDF.',
      'Download the CSV or copy the deck link to keep a backup or move the deck to another device.'
    ],
    faqs: [
      ['Is the flashcard maker really free?', 'Yes. The tool is free with no account, no watermark, no card limit and no daily limit.'],
      ['Do my cards get uploaded to a server?', 'No. Cards are stored in your browser localStorage and never leave your device. The site has no backend for this tool.'],
      ['How does the spaced repetition schedule work?', 'Cards start in box 1 and are due today. Good moves a card up one box, Easy moves it up two, Hard drops it one box and Again sends it back to box 1. Boxes 1 to 5 wait 0, 1, 3, 7 and 14 days.'],
      ['Can I print the flashcards?', 'Yes. The Print tab lays the cards out with cut guides on A4, US Letter or 3 × 5 index cards, and the backs page is mirrored so a long-edge duplex print lines up.'],
      ['Can I import cards from Quizlet, Anki or a spreadsheet?', 'Export your deck as CSV or a two-column list, then paste it into Bulk import using comma, pipe, semicolon or tab as the separator.'],
      ['Which paper or layout should I choose?', 'A4 or US Letter with 8 per page works for most home printers; index card mode is for 3 × 5 cards; 12 per page saves paper for small, short answers.'],
      ['Does it work on a phone and offline?', 'Yes. The layout is mobile-first, the deck is saved locally, and the tool keeps working offline after the first load.']
    ],
    caseStudy: {
      title: 'A nursing student revising 320 terms before finals',
      scenario: 'Maya had four days before a pharmacology final and 320 drug terms spread across lecture slides. Quizlet wanted an account for offline study, and printing from the slides wasted hours of cutting and taping.',
      result: 'She pasted the term list into Bulk import, studied the due queue each morning, and printed 10-per-page sheets for the two topics that kept slipping. Cards she missed came back the next day automatically, and the CSV backup let her reopen the deck on her tablet.'
    }
  },
  'test-grade-curve-calculator-for-teachers': {
    tagline: 'Curve a class test with clear math, class statistics and a printable report.',
    intro: [
      'Curving a test should not require a spreadsheet formula you have to re-check at 11 pm. This Test Grade Curve Calculator for Teachers takes your whole class list at once, converts raw points to percentages using your test maximum, and applies the curve method you choose: a flat point boost, scaling the top score to 100%, a square-root curve, or shifting the class to a target average.',
      'Every student gets a curved percentage and a letter grade from a scale you control, and the page shows the class mean, median and highest score before and after the curve, plus the letter-grade distribution. A comparison table puts all four methods side by side so you can pick the fairest one, and the printable report or CSV export gives you a clean record for your gradebook. Nothing is uploaded — scores stay in your browser.'
    ],
    features: [
      ['Whole-class input', 'Paste one student per line as “Name, score” or plain scores; the parser ignores blank lines and reports invalid entries.'],
      ['Four curve methods', 'Flat points added to everyone, scale so the highest score becomes 100%, square-root curve (10 × √score) or shift the class to a target average.'],
      ['Test maximum aware', 'Set what the test was out of (for example 60 points) and raw scores are converted to percentages before curving.'],
      ['Before/after statistics', 'Class mean, median and highest score before and after the curve, plus a letter-grade distribution (A to F).'],
      ['Method comparison', 'See the average and top score each curve method would produce for the same class before committing to one.'],
      ['Report, CSV and share link', 'Print a clean curved-grades report, download a CSV for your gradebook, or copy a link that reopens the same setup.']
    ],
    steps: [
      'Enter what the test was out of, then paste your class list — one “Name, score” per line (or just the scores).',
      'Pick a curve method: flat points, scale to highest, square root or target class average.',
      'Adjust the points to add, or the target average, and choose whether curved scores cap at 100%.',
      'Check the class statistics and the comparison table to see which method is fairest for this test.',
      'Adjust the letter-grade cut-offs if your school uses a different scale, then review each student’s curved score and grade.',
      'Print the report, download the CSV for your gradebook, or copy the result link to reopen the same setup.'
    ],
    faqs: [
      ['Is the grade curve calculator free?', 'Yes. There is no account, no ads inside the tool, no watermark and no limit on how many classes you curve.'],
      ['Are my students’ scores uploaded?', 'No. All parsing and math happens in your browser; scores are saved only in your own localStorage if you keep the page open.'],
      ['Which curve method should I use?', 'A flat curve is simplest and transparent. Scaling to the highest score rewards a class that found the test hard. Square root lifts low scores more than high ones, and the target-average curve is best when you need the class mean to land on a specific value.'],
      ['Does it handle tests marked out of 60 or 80?', 'Yes. Enter the maximum points at the top; raw scores are converted to percentages before any curve is applied.'],
      ['What happens to scores that go above 100%?', 'With the “Cap curved scores at 100%” option on (the default), curved scores stop at 100%. Turn it off if your school allows bonus percentages.'],
      ['Can I use a different letter-grade scale?', 'Yes. The A, B, C and D minimum percentages are editable inputs, so you can match a 10-point, 7-point or custom scale.'],
      ['Does it work on a phone?', 'Yes. The layout is mobile-first, the results table scrolls horizontally on small screens, and the tool works offline after it loads.']
    ],
    caseStudy: {
      title: 'A biology teacher curving a test that averaged 61%',
      scenario: 'A 10th-grade biology test out of 60 points averaged 61% and the top student scored 52/60. Rebuilding the class list in a spreadsheet and checking a square-root formula for 28 students took the teacher most of a lunch break, and three hand-typed scores had errors.',
      result: 'Pasting the gradebook list into the calculator converted every raw score, compared a flat +6 curve with scaling to the top score, and showed both means before choosing the flat curve. The letter distribution and printable report matched the gradebook on the first try, and the CSV went straight into the school system.'
    }
  },
  'job-offer-comparison-calculator-total-compensation': {
    tagline: 'Compare job offers on real total compensation, not just base salary.',
    intro: [
      'A job offer is never just a salary number. Signing bonus, annual bonus, equity that vests over four years, retirement matching, health benefits, paid time off and the cost of commuting all change what a package is really worth — and a bigger base salary in an expensive city can easily leave you with less. This Job Offer Comparison Calculator puts every component in one place and ranks offers by purchasing power instead of headline pay.',
      'You can compare up to four offers side by side in eight currencies. For each one the tool computes annual bonus value, equity per year, retirement match, total compensation, a cost-of-living adjusted total, monthly gross and an effective hourly rate based on your PTO. The ranking shows the winner and the exact yearly and monthly gap to the runner-up, and you can print a clean comparison, download a CSV or copy a shareable link. Everything is calculated in your browser — your salary details are never uploaded.'
    ],
    features: [
      ['Up to four offers', 'Add, rename and remove offers to compare several packages side by side on the same screen.'],
      ['Real total compensation', 'Base + signing bonus + annual bonus + equity per year + retirement match + benefits value − commute cost, all itemised.'],
      ['Cost-of-living ranking', 'Each offer is divided by its cost-of-living index so a high salary in an expensive city is judged fairly against a lower one.'],
      ['Monthly and hourly view', 'See monthly gross pay and an effective hourly rate that accounts for paid time off.'],
      ['Eight currencies', 'USD, INR, EUR, GBP, CAD, AUD, SGD and AED, formatted with your locale’s separators.'],
      ['Print, CSV and share link', 'Print a comparison report, export every field to CSV for a spreadsheet, or copy a link that reopens the same offers.']
    ],
    steps: [
      'Pick the currency your offers are quoted in.',
      'Enter each offer’s base salary, signing bonus, annual bonus percentage, equity grant and vesting years.',
      'Add the retirement match, benefits value, yearly commute cost, PTO days and cost-of-living index (100 = your current city).',
      'Press + Add offer to compare a third or fourth package — up to four at a time.',
      'Check the purchasing-power ranking, the winner line and the yearly and monthly gap between the top two offers.',
      'Print the comparison, download the CSV for your records, or copy the result link to share or reopen later.'
    ],
    faqs: [
      ['Is the job offer comparison calculator free?', 'Yes. There is no account, no ads inside the tool, no watermark and no limit on how many comparisons you run.'],
      ['Are my salary details uploaded?', 'No. Every calculation happens in your browser and the offers are only saved to your own localStorage; nothing is sent to a server.'],
      ['How is total compensation calculated?', 'Base salary + signing bonus + (base × annual bonus %) + (equity grant ÷ vesting years) + (base × retirement match %) + benefits value − yearly commute cost. Income tax is not included.'],
      ['What is the cost-of-living adjustment?', 'Each offer’s total is divided by its cost-of-living index ÷ 100. An offer in a city with index 120 needs 20% more pay to have the same purchasing power as one at 100.'],
      ['Which index should I use?', 'Use any consistent index, such as a national cost-of-living index or your city’s index. Only the ratios matter, so 100 for your current city works well as a baseline.'],
      ['Does it include taxes?', 'No. The comparison is gross compensation; take-home pay depends on your country, state and filing status. Use a tax calculator after you pick a favourite.'],
      ['Can I share the comparison with someone?', 'Yes. Copy the result link — the offers, currency and values are encoded in the link and open the same comparison on another device.'],
      ['Does it work on a phone and offline?', 'Yes. The layout stacks offer cards on small screens and the tool keeps working offline once it has loaded.']
    ],
    caseStudy: {
      title: 'A product manager choosing between two offers in different cities',
      scenario: 'Two offers looked close: one paid $110,000 in a city with a cost-of-living index of 115, the other $100,000 back home at index 100. The first offered 5% bonus and no equity, the second 10% bonus, $40,000 of equity over four years and a 5% retirement match, but a longer commute.',
      result: 'Entering both packages showed the $100,000 offer was worth about $122,900 in total compensation and the $110,000 offer about $112,800 — and after the cost-of-living adjustment the lower salary was clearly ahead. The printable comparison made the decision easy to explain to family, and the CSV kept a record of the assumptions.'
    }
  },
  'star-method-interview-answer-builder-with-practice-plan': {
    tagline: 'Turn rough interview notes into a structured STAR answer you can actually say out loud.',
    intro: [
      'Most candidates know the STAR method — Situation, Task, Action, Result — but freeze when they try to tell the story in 90 seconds. This answer builder keeps the structure in front of you: choose a behavioural question, write each part in plain language, and the page assembles one clean answer with a speaking-time estimate, a word count and a readiness score built from detail, quantified results, strong action verbs and length.',
      'It goes beyond a text box. The readiness score flags the exact weak spots — an unquantified result, a thin Action, an answer that runs long — and a five-question practice plan rotates through roles, conflicts, failures and pressure questions so you rehearse a balanced set instead of one well-polished story. Save answers on your device, print a rehearsal sheet, download the answer as text, or copy a link that reopens the same answer. Everything runs in your browser and nothing is uploaded.'
    ],
    features: [
      ['Behavioural question bank', 'Twenty-four curated questions across teamwork, conflict, leadership, failure, pressure, customer impact, initiative and adaptability — plus your own custom question.'],
      ['Guided STAR fields', 'Separate Situation, Task, Action and Result boxes with live character counts and prompts that show what belongs in each part.'],
      ['Readiness score out of 100', 'Points for a detailed sentence in each STAR part, a quantified Result, at least two strong action verbs and a spoken length between 80 and 220 words.'],
      ['Speaking-time estimate', 'Word count and an out-loud duration at 130 words per minute, so you know whether the answer fits a 60–90 second slot.'],
      ['Targeted fixes', 'Plain-language tips point at what to change — quantify the result, lead with strong verbs, add detail, or trim the answer.'],
      ['Saved answers and print sheet', 'Keep up to 40 answers on your device, reload one into the form, print a clean rehearsal sheet or download it as a .txt file.'],
      ['Five-question practice plan', 'A rotating plan of five questions with progress ticks, so you rehearse the themes interviewers actually ask about.']
    ],
    steps: [
      'Pick a behavioural question from the bank, or type your own into the custom field.',
      'Write the Situation in two or three sentences — where you worked, what was at stake.',
      'Fill in the Task you owned, then the Action steps you personally took (start sentences with verbs).',
      'Add the Result with numbers: time saved, percent improved, users reached or money earned.',
      'Watch the score and speaking time, and apply the fixes until the answer is interview ready.',
      'Save the answer, print the rehearsal sheet or download the text, then tick questions off the practice plan.'
    ],
    faqs: [
      ['Is the STAR answer builder free?', 'Yes. There is no account, no ads inside the tool, no watermark and no limit on how many answers you build or save.'],
      ['Are my answers uploaded?', 'No. Everything is assembled and scored in your browser, and saved answers live only in your own localStorage — nothing is sent to a server.'],
      ['What is a good STAR answer length?', 'Aim for 120–180 spoken words, which is about 60–90 seconds at a normal pace. The score rewards 80–220 words and warns when the answer runs longer than roughly two minutes.'],
      ['How is the readiness score calculated?', 'Each of the four STAR parts earns 15 points when it has at least one full sentence (40 characters), a quantified Result earns 15, two or more strong action verbs earn 10, and a good spoken length earns 15.'],
      ['What counts as a quantified result?', 'Any number in the Result — hours saved, percent faster, tickets closed, revenue added or people trained. Numbers make the story credible and easy to remember.'],
      ['Can I practise questions for my own role?', 'Yes. Type a role-specific question into the custom field and the builder scores and plans around it just like the built-in questions.'],
      ['Does it work on a phone and offline?', 'Yes. The form stacks cleanly on small screens and the tool keeps working offline once it has loaded.']
    ],
    caseStudy: {
      title: 'A support lead rebuilding three interview stories the night before',
      scenario: 'After eight years at one company, a support lead had strong stories in her head but no structure. Her first mock answer about a difficult teammate rambled for four minutes and never mentioned a result, and she had a final-round panel the next morning.',
      result: 'Writing the same story into the builder cut it to 140 words, added the ticket-volume numbers she had forgotten, and raised the score from 45 to 90. She saved three answers, printed the rehearsal sheets, and practised the five-question plan out loud — the panel asked two of those exact themes.'
    }
  },
  'startup-runway-and-cash-flow-forecast-calculator': {
    tagline: 'See how many months of cash you really have, and when it runs out.',
    intro: [
      'Cash ÷ monthly burn is the runway number most founders quote, and it is usually wrong. Revenue changes, costs scale with it, and one-off payments land in specific months. This Startup Runway & Cash Flow Forecast Calculator projects 18 months month by month from your starting cash, monthly revenue and its growth rate, fixed expenses, variable costs as a percentage of revenue, and any one-off cash event you schedule.',
      'The result is a fractional runway (for example 10.5 months), the calendar month your cash hits zero, net and gross burn, the first break-even month and the cash you will have left after a year. A chart shows the cash curve, bear and bull scenarios show what two points of slower or faster growth does to survival, and the forecast table gives every month’s revenue, expenses, net and closing cash. Print the report, export the CSV or copy a shareable link — all calculated locally in your browser, with no account and no uploads.'
    ],
    features: [
      ['Real runway, not cash ÷ burn', 'Projects revenue and expenses month by month and interpolates the exact month cash crosses zero.'],
      ['Growth-aware revenue', 'Set a monthly growth rate and see how compounding revenue changes the burn over 18 months.'],
      ['Fixed + variable costs', 'Fixed monthly expenses plus variable costs as a percentage of revenue, matching how most businesses actually spend.'],
      ['One-off cash events', 'Schedule a large payment or inflow in a specific month — equipment, a tax bill, a grant or a big invoice.'],
      ['Burn and break-even', 'Net burn, gross burn, the first break-even month and cash left at month 12, all from the same model.'],
      ['Bear, base and bull scenarios', 'Compare runway at two points slower and two points faster growth with the same cost base.'],
      ['Chart, table, print, CSV and share link', 'An 18-month cash curve, a full forecast table, a printable report, CSV export and a link that reopens the same assumptions.']
    ],
    steps: [
      'Enter the cash you have in the bank today and your current monthly revenue.',
      'Set the monthly revenue growth rate you expect, then add fixed monthly expenses and variable costs as a percentage of revenue.',
      'If a large one-off payment is coming, enter the amount and the month number it lands in.',
      'Read the runway chip, cash-out date, net and gross burn, break-even month and cash at month 12.',
      'Check the cash curve and the bear / base / bull scenarios to see how sensitive your survival is to growth.',
      'Print the forecast, download the CSV for your finance sheet, or copy the result link to share with a co-founder or advisor.'
    ],
    faqs: [
      ['Is the runway calculator free?', 'Yes. There is no account, no ads inside the tool, no watermark and no limit on how many scenarios you run.'],
      ['Are my financial numbers uploaded?', 'No. The model runs entirely in your browser and assumptions are saved only to your own localStorage — nothing is sent to a server.'],
      ['How is runway calculated?', 'Each month the tool grows revenue by your monthly rate, adds fixed expenses plus variable costs plus any one-off event, and updates the cash balance. The runway is the number of full months before cash goes negative plus the fraction of the final month, so 10.5 months means cash runs out mid-way through month 11.'],
      ['What is the difference between gross and net burn?', 'Gross burn is total monthly spending (fixed plus variable costs). Net burn subtracts the revenue that month, so it is the real cash you are losing. Net burn is the number that drives runway.'],
      ['Does it include taxes?', 'Only if you include them in your expenses or variable percentage. The forecast is a cash model, not an accounting P&L; add a rough tax reserve as a fixed monthly cost if you want it reflected.'],
      ['What do the bear and bull scenarios do?', 'Bear runs the same model with growth two percentage points slower, bull two points faster. It shows how much your runway depends on hitting the revenue plan.'],
      ['Can I use it for a small business, not just a startup?', 'Yes. Any business with recurring revenue and monthly costs can use it — a shop, a freelance studio or a SaaS product all work with the same inputs.'],
      ['Does it work on a phone and offline?', 'Yes. The forecast table scrolls horizontally on small screens and the tool keeps working offline once loaded.']
    ],
    caseStudy: {
      title: 'A two-founder SaaS with 100k in the bank and a hardware bill',
      scenario: 'A two-person SaaS had $100,000 in the bank, $22,000 of monthly revenue growing about 3% a month, $30,000 of fixed costs, hosting and payment fees around 12% of revenue, and a $20,000 server contract due in month three. The founders believed they had “about seven months” because they divided cash by total spend.',
      result: 'The forecast showed a 10.5-month runway with cash running out mid-way through month 11 and break-even only around month 16 — so the real gap was growth, not the cash balance. Running the bear scenario at 1% growth cut the runway to 8 months, which started a cost review, while the bull case at 5% kept them solvent past 18 months. The CSV became the base of their next investor update.'
    }
  },
  'utm-campaign-link-builder-with-bulk-tracking-export': {
    tagline: 'Tag campaign links correctly the first time, then bulk-tag a whole launch in one go.',
    intro: [
      'UTM parameters look simple until the first report: Newsletter and newsletter show up as two sources, spaces turn into %20, one link carries three campaign names, and nobody can remember which URL went into the Instagram bio. This builder keeps the five standard parameters — source, medium, campaign, term and content — plus the four optional GA4 fields in one form, rebuilds the tagged URL live, and scores the naming before it reaches analytics.',
      'The score is a checklist, not a mystery: a valid http(s) landing page, the three required parameters, lowercase values, no spaces, sensible lengths, no emails or phone numbers, no #fragment and no duplicate utm_ tags, and https on the page. Each failed check tells you exactly what to fix. It also works the other way round — paste a link a partner sent you and the builder reads its tags back into the form — and it will bulk-tag up to 200 URLs at once, with a per-line campaign override, then export the whole set as CSV. Save campaigns on your device, print a campaign sheet, or copy a setup link that reopens the same parameters. Everything runs in your browser and nothing is uploaded.'
    ],
    features: [
      ['Five standard parameters plus GA4 extras', 'utm_source, utm_medium, utm_campaign, utm_term and utm_content, plus utm_id, utm_source_platform, utm_creative_format and utm_marketing_tactic.'],
      ['Naming score with a fix list', 'A 100-point checklist for required tags, lowercase values, spacing, length, personal data, fragments and duplicate tags.'],
      ['Live tagged URL', 'The link rebuilds on every keystroke, and any existing utm_ parameters on the page URL are replaced rather than duplicated.'],
      ['Inspect an existing link', 'Paste a tagged URL from a partner or agency and load its values straight back into the form.'],
      ['Bulk tagging', 'Up to 200 URLs at once, with “ | campaign ” overrides per line, then a CSV with the base URL, tags, tagged link and validity.'],
      ['Saved campaigns and printable sheet', 'Keep up to 50 campaigns in this browser, print a clean campaign sheet or copy a setup link that reopens the parameters.']
    ],
    steps: [
      'Paste the full landing page URL, including https:// and the domain.',
      'Fill utm_source, utm_medium and utm_campaign — or tap a preset for newsletter, cpc or social.',
      'Add utm_term for paid keywords and utm_content for the ad or link variant.',
      'Open the optional GA4 parameters if you report on campaign IDs, platforms, creative formats or tactics.',
      'Read the score and clear every failing check until the link is tracking ready.',
      'Copy the link, save the campaign, or paste a list of URLs into section 6 and export the whole campaign as CSV.'
    ],
    faqs: [
      ['Is the UTM builder free?', 'Yes. There is no account, no ads inside the tool, no watermark and no limit on how many links you build, save or export.'],
      ['Are my links uploaded?', 'No. The tags are assembled in your browser and saved campaigns live only in your own localStorage — nothing is sent to a server.'],
      ['Which parameters does GA4 actually need?', 'Source, medium and campaign are the three that GA4 uses to group traffic. Term and content are optional but worth adding for paid search and for comparing two creatives in the same campaign.'],
      ['Why does case matter in UTM values?', 'Analytics tools treat values as case-sensitive strings in most reports, so Newsletter and newsletter can appear as two separate sources. Keep everything lowercase and hyphenated so the report stays clean.'],
      ['What happens if I tag a URL that already has utm_ parameters?', 'The builder removes the old utm_ values before adding yours, so a link is never double-tagged. The page URL field also warns you when it spots existing tags.'],
      ['Can I tag a whole list of URLs at once?', 'Yes. Section 6 accepts one URL per line, up to 200 lines, and you can add “ | campaign-name ” to a line to override the campaign for that row before exporting the CSV.'],
      ['Should I use a #fragment in the landing page URL?', 'No. A #section is never sent to the server and can hide the tracking parameters from some tools, so point the campaign at the clean page URL instead.'],
      ['Does it work on a phone and offline?', 'Yes. The form stacks on small screens and the tool keeps working offline once it has loaded.']
    ],
    caseStudy: {
      title: 'A 14-link product launch, tagged correctly the first time',
      scenario: 'A small marketing team was about to launch a feature across a newsletter, three paid ad sets, two Instagram posts, a LinkedIn post and a partner’s blog. Their last launch produced four separate campaign names in GA4, two “email” and “Email” mediums, and one link that had been copied with the previous campaign’s tags still attached.',
      result: 'They built the first link, cleared the two failing checks (a capital letter in the source and a space in the creative name), and saved it as the reference. Section 6 tagged the remaining thirteen URLs in one pass — the two Instagram posts got their own campaign override — and the CSV went straight into the tracking sheet. The launch reported under one campaign, one medium and one source, with no duplicate tags and no cleanup the following week.'
    }
  },
  'ab-test-significance-calculator-with-revenue-impact': {
    tagline: 'Find out whether your A/B test actually won — and what the lift is worth.',
    intro: [
      '“Variant B is 3% higher, ship it” is how teams make expensive mistakes. A difference of a few conversions is usually noise, and the only honest way to separate signal from noise is a significance test. This calculator runs a two-tailed two-proportion z-test on your two variants: it takes visitors and conversions for the control and the variant, returns the conversion rate of each, the relative uplift in percent, the absolute difference in percentage points, the z-score, the exact p-value and a confidence interval for the uplift.',
      'It also answers the two questions a dashboard never does. The sample size planner tells you how much traffic each variant needs to detect the lift you actually care about at 80% power, and the business section turns the measured lift into extra conversions, monthly revenue and yearly revenue using your own traffic and conversion value. A verdict line states the outcome in plain language and warns you when the sample is too small to trust. Print a report for the growth meeting, export the metrics as CSV or copy a link that reopens the same numbers — all in the browser, with no account and no uploads.'
    ],
    features: [
      ['Two-tailed z-test with a real p-value', 'Two-proportion test using the pooled standard error, with a normal CDF accurate to four decimals.'],
      ['Relative and absolute lift', 'See “+30.0% better” and “+3.00 percentage points” — the numbers analytics tools disagree about.'],
      ['Confidence interval for the uplift', 'A log-ratio interval shows the plausible range, so a wide interval never gets mistaken for a sure win.'],
      ['Plain-language verdict', 'Winner, no significant difference, or sample too small — with the reason stated.'],
      ['Sample size planner', 'Visitors needed per variant for any relative lift at 80% power, plus the progress and days at your traffic.'],
      ['Revenue impact', 'Extra conversions, monthly revenue and yearly revenue if you ship the winning variant.'],
      ['Print, CSV and share link', 'A printable report for the growth meeting, a CSV of every metric and a link that reopens the same test.']
    ],
    steps: [
      'Enter the total visitors and total conversions for the control and for the variant, using the same date range.',
      'Pick a confidence level — 95% is the normal choice, 99% when a mistake is expensive.',
      'Read the verdict: the winner is only called when the p-value clears the threshold and the sample is large enough.',
      'Check the confidence interval and the p-value before anyone says “ship it”.',
      'In the planner, enter the smallest lift worth acting on to see how much traffic the test really needed.',
      'Add monthly traffic and conversion value to see the revenue at stake, then print, export or share the result.'
    ],
    faqs: [
      ['Is the A/B test calculator free?', 'Yes. There is no account, no ads inside the tool, no watermark and no limit on how many tests you check.'],
      ['Are my test numbers uploaded?', 'No. The statistics run entirely in your browser and inputs are saved only to your own localStorage — nothing is sent to a server.'],
      ['What test does it use?', 'A two-tailed two-proportion z-test on conversion rates, which is the standard test for A/B conversion data. The p-value is the chance of seeing a difference this large, or larger, if the two variants were really identical.'],
      ['Is the p-value one-tailed or two-tailed?', 'Two-tailed, because you usually do not know in advance which variant will win. A one-tailed test would roughly halve the p-value and is only defensible when the direction was fixed before the test began.'],
      ['Why does the tool say the sample is too small?', 'Below roughly 30 conversions per variant, the normal approximation behind the z-test gets shaky and small samples swing wildly. The tool still computes the numbers but refuses to call a winner.'],
      ['How many visitors do I need?', 'It depends on the baseline rate and the lift. With a 10% baseline, detecting a 10% relative lift takes about 14,700 visitors per variant at 95% confidence and 80% power; detecting a 5% lift takes roughly four times as many.'],
      ['Does a significant result mean the variant will keep winning?', 'No. Significance is evidence for the test window only. Seasonality, tracking changes or a novelty effect can all flip a result, so rerun the test or validate before you rebuild the whole funnel.'],
      ['Can I use it for email, ads or app tests?', 'Yes. Any two groups with a visitor count and a conversion count work — email subjects, ad creatives, landing pages, onboarding flows or pricing pages.']
    ],
    caseStudy: {
      title: 'A pricing page test that looked like a 3% win and was not',
      scenario: 'A subscription team ran a new pricing-page headline for six days. The variant converted 13% against 10% on 1,000 visitors each, the dashboard showed “+30%”, and the team was ready to rebuild the page. One person ran the numbers first: the p-value was 0.0355 at 95% confidence, which is significant — but the confidence interval for the lift stretched from +1.7% to +66%, and the planner showed that a 10% lift needed nearly 14,700 visitors per variant.',
      result: 'They kept the test running instead of rebuilding the page on six days of data. Traffic continued for three more weeks, the lift settled at about +11%, and the team shipped the headline with a measured revenue gain rather than a guessed one. The printed report became the standard “before we ship” attachment for every later test.'
    }
  },
  'social-media-character-counter-multi-platform': {
    tagline: 'Count characters, words and hashtags against X, Instagram, LinkedIn, TikTok, YouTube, Facebook and Threads limits — live progress bars, reading time and one-click cleanup, all in your browser.',
    intro: [
      'Social platforms each enforce a different character limit, and going over by even one character can break a caption or get a post rejected. This character counter checks your text against X/Twitter (280), Instagram captions (2,200), Instagram bio (150), LinkedIn posts (3,000), TikTok captions (2,200), YouTube titles (100) and descriptions (5,000), Facebook posts (63,206) and Threads posts (500) as you type, so you know exactly how much room you have left before you publish.',
      'Every platform gets a live progress bar that fills as you type and turns red when you pass the limit, showing exactly how many characters are over or remaining. The page also counts words, sentences, hashtags and emojis, estimates reading and speaking time, and offers one-click cleanup for case conversion, extra spaces, hashtags and emojis. Nothing you type is uploaded — it stays in your browser tab.'
    ],
    features: [
      ['Multi-platform limits', 'X/Twitter, Instagram, LinkedIn, TikTok, YouTube, Facebook and Threads, each with its own live character limit.'],
      ['Live progress bars', 'A bar per platform fills as you type and turns red past the limit, with an over-by count and a characters-left readout.'],
      ['Words, sentences, hashtags, emojis', 'Separate counters for words, sentences, hashtags and emojis alongside the total character count.'],
      ['Reading and speaking time', 'Estimates how long the caption takes to read at 200 wpm and speak at 130 wpm.'],
      ['One-click cleanup', 'Convert to UPPERCASE, lowercase or Sentence case, strip extra spaces, hashtags or emojis in a single tap.'],
      ['Copy, download and shareable link', 'Copy the text, download it as a .txt file, or copy a result link that reopens this exact caption.'],
      ['100% local and private', 'Runs entirely in your browser — nothing uploads, no sign-up, works offline after the first visit.']
    ],
    steps: [
      'Paste or type your caption or post into the text box.',
      'Watch the per-platform bars fill as you type — red means you have gone over that platform’s limit.',
      'Use the quick-cleanup buttons to fix case, remove extra spaces or strip hashtags and emojis.',
      'Copy the text, download it as a .txt file, or copy a shareable result link to reuse it later.'
    ],
    faqs: [
      ['Is the character counter free?', 'Yes. There is no account, no watermark and no limit on how many captions you check.'],
      ['Is my text uploaded?', 'No. The counting runs entirely in your browser tab and nothing is sent to a Tools Maya server.'],
      ['Does it work on a phone?', 'Yes. The layout is responsive and Tools Maya can be installed as a web app for one-tap access.'],
      ['Which platforms are supported?', 'X/Twitter, Instagram captions and bio, LinkedIn, TikTok, YouTube titles and descriptions, Facebook and Threads.'],
      ['What happens when I go over the limit?', 'The platform’s progress bar turns red and shows exactly how many characters you are over, so you can trim before posting.'],
      ['Can I save my result?', 'Yes. You can copy the text, download it as a .txt file, or copy a result link that reopens this exact caption.'],
      ['Does it work offline?', 'Yes. Once the page has loaded it keeps working offline because Tools Maya is a PWA.']
    ],
    caseStudy: {
      title: 'A LinkedIn post that fit exactly once the creator counted first',
      scenario: 'A content writer drafted a 3,200-character LinkedIn post about a product launch, only to find LinkedIn cuts posts at 3,000 characters. Instead of guessing which sentences to delete, they pasted the draft into Social Media Character Counter, saw the LinkedIn bar turn red with “200 over”, trimmed the closing paragraph until the bar showed “0 left”, and published with the full call-to-action intact.',
      result: 'The post went live without being truncated, and the writer now runs every caption through the counter before scheduling.'
    }
  },
  'break-even-roas-dropshipping-profit-calculator': {
    tagline: 'Find the break-even ROAS, the real profit per order and the ad return your store needs for a target margin — in any currency.',
    intro: [
      'A store can look busy and still lose money on every sale. The usual reason is simple: the selling price has to cover the product, shipping, packaging, payment fees, marketplace commission and refunds before a single dollar is left to buy traffic. This calculator works through all of those numbers at once and turns them into the two figures that actually decide whether a campaign is worth running: break-even ROAS and break-even CPA.',
      'Enter your average order value and costs, then the ad spend and order volume for a month. The tool shows net revenue per order, the contribution left before advertising, the profit or loss per order, your net margin, the ROAS you currently get and the ROAS you would need to hit a target margin such as 20%. A sensitivity table repeats the break-even ROAS at different refund rates, so you can see how fragile the numbers are. Everything runs in your browser — nothing is uploaded, and no account is needed.'
    ],
    features: [
      ['Break-even ROAS and CPA', 'See the exact ad return where profit hits zero, and the highest cost per order you can afford before losing money.'],
      ['Full order economics', 'Product cost, shipping, packaging, payment percentage plus fixed fee, marketplace commission and refund rate are all included.'],
      ['Target-margin ROAS', 'Pick a net margin such as 20% and the tool calculates the maximum ad spend per order and the ROAS required to reach it.'],
      ['Monthly projection', 'Revenue, ad spend and net profit for the month, using your actual order volume and conversion cost.'],
      ['Refund sensitivity table', 'Break-even ROAS and CPA at 0%, 2%, 5%, 10% and 15% refund rates, so a fragile margin is obvious before you scale.'],
      ['60+ currencies', 'Every input and result is formatted in the currency you choose, from USD and EUR to INR, NGN, BRL and AED.'],
      ['Instant health verdict', 'A plain-language line tells you whether the unit is winning, profitable but below target, or losing money on delivery.'],
      ['CSV export and copy', 'Download a record of the scenario as CSV or copy a clean summary for your media buyer or business partner.']
    ],
    steps: [
      'Choose your currency and enter the selling price or average order value.',
      'Add the real cost of the order: product cost, shipping and packaging.',
      'Enter your payment fee percentage and fixed fee, plus any marketplace commission such as Etsy or Amazon.',
      'Set an honest refund or return rate — this is the number most profit calculations quietly ignore.',
      'Add your monthly ad spend and order volume, then read break-even ROAS, profit per order and net margin.',
      'Adjust the target margin to see the ROAS your campaigns must hold, then download the CSV to track the scenario.'
    ],
    faqs: [
      ['What is break-even ROAS?', 'Break-even ROAS is the advertising return at which your net revenue per order equals everything you spend to get that order, before ad spend. If your break-even ROAS is 1.93x, a campaign returning 1.80x loses money and one returning 2.50x is profitable.'],
      ['Why does refund rate change the break-even point?', 'A refund removes the revenue but usually not the product cost, shipping or payment fee. Higher refund rates therefore shrink the contribution left for ads and push break-even ROAS up, which is why the sensitivity table can change quickly.'],
      ['Is break-even CPA the same as profit per order?', 'Break-even CPA is the maximum you can pay to acquire one order before profit becomes zero. Profit per order is what remains after your actual cost per order, which is monthly ad spend divided by orders.'],
      ['Does this work for services and digital products?', 'Yes. Set product cost, shipping and packaging to zero for a digital product, or use your delivery cost for a service. The formulas for fees, refunds and ad return stay the same.'],
      ['Should I include fixed business costs?', 'No. Break-even ROAS is about the contribution from one order, so only costs that scale with an order belong in the calculator. Rent, salaries and software subscriptions should be checked separately against total monthly profit.'],
      ['Is my data uploaded or stored?', 'No. Every calculation happens in your browser, nothing is sent to a server, and the tool works offline once the page has loaded.'],
      ['Can I use it on a phone?', 'Yes. The inputs stack vertically, the results use a single column on narrow screens, and the sensitivity table scrolls horizontally instead of squashing.']
    ],
    caseStudy: {
      title: 'A print-on-demand store found the fee it forgot',
      scenario: 'A store selling 39.99 USD hoodies assumed a healthy 30% margin. The owner entered the real product cost, shipping, a 2.9% plus 0.30 payment fee, 3% refunds and a 1,500 USD monthly ad budget across 100 orders. The calculator showed break-even ROAS at 1.93x and a net margin of 13.1% — profitable, but far below the 20% target. Moving the payment fee and refunds into the model explained most of the gap.',
      result: 'The store raised the price to 44.99 USD and renegotiated shipping. Profit per order climbed to 8.92 USD, the margin cleared the 20% target, and the scaled ad account stayed above its new 1.79x break-even ROAS.'
    }
  },
  'marketplace-fee-net-payout-comparison-calculator': {
    tagline: 'Compare what you really keep on Amazon, Etsy, eBay, Walmart, TikTok Shop and Shopify — fees, refunds and ad spend included.',
    intro: [
      'The same product can earn very different amounts depending on where it sells. A 39.99 USD item keeps about 6.29 USD on Amazon FBA, 13.04 USD on Etsy and 15.83 USD on a Shopify store once commission, payment processing, fulfilment, refunds and a five-dollar cost per order are all counted. Guessing at these differences is how sellers end up spending months on a marketplace that quietly keeps a third of every sale.',
      'This comparison calculator puts six marketplaces side by side with editable fee rates, so you can match your actual account level and category instead of relying on a blog post from last year. It calculates total fees, profit per order, net margin and monthly profit for each platform, highlights the winner, and exports the whole comparison to CSV. It works in more than 60 currencies, runs completely in your browser, and never asks for an account.'
    ],
    features: [
      ['Six marketplaces at once', 'Amazon FBA, Etsy, eBay, Walmart, TikTok Shop and a Shopify store are compared side by side on the same product.'],
      ['Editable fee tables', 'Commission, payment processing, fixed per-order fees and fulfilment costs can be changed per platform to match your category and account level.'],
      ['True profit per order', 'Product cost, your shipping, packaging, refund rate and a blended ad cost per order are all deducted before the comparison is shown.'],
      ['Automatic best platform', 'The highest net payout is highlighted with a BEST badge, along with its margin and monthly profit.'],
      ['Monthly projection', 'Enter orders per month to see what each marketplace would have paid you over the same period, at the same volume.'],
      ['CSV and copy', 'Download a clean CSV of every rate and result, or copy a readable summary for a partner or accountant.'],
      ['60+ currencies and mobile ready', 'Format everything in your own currency; the table scrolls sideways on phones instead of squashing the numbers.']
    ],
    steps: [
      'Choose your currency and enter the product price, product cost, shipping and packaging.',
      'Set the refund or return rate you actually see, plus the blended ad cost per order from your ad account.',
      'Check the default commission, payment, fixed and fulfilment fees for each marketplace and edit them to match your account.',
      'Read the profit per order and margin for every platform — negative values turn red.',
      'Change orders per month to see the monthly profit each marketplace would pay at that volume.',
      'Download the CSV to keep the comparison with your pricing notes.'
    ],
    faqs: [
      ['Which marketplace takes the smallest cut?', 'On the sample numbers a Shopify store keeps the most because the seller pays no referral commission — only payment processing — but the monthly subscription, apps and the traffic cost of running your own store are not included. Etsy often beats Amazon for low-cost handmade items because its commission is lower than a typical Amazon referral fee.'],
      ['Are the default fees accurate for my category?', 'They are realistic starting points: 15% referral for Amazon, 6.5% transaction for Etsy, 13.25% final value fee for eBay, 15% referral for Walmart, 8% commission for TikTok Shop and 2.9% + 0.30 payment processing for a Shopify store. Categories, account levels and FBA size tiers change these figures, so every field is editable.'],
      ['Why does Amazon show a fulfilment fee for FBA?', 'FBA charges a pick-and-pack fee per unit based on size and weight, on top of the referral fee. If you ship yourself, set the fulfilment fee to zero and add your real shipping cost in the shipping field instead.'],
      ['Does the calculator include taxes?', 'No. Sales tax, VAT, GST and income tax are not part of the comparison because they vary by country and entity. Use the pre-tax profit figures and apply your accountant’s tax treatment afterwards.'],
      ['What ad cost per order should I use?', 'Divide your total monthly ad spend by the number of orders it produced. That blended cost per acquisition is the fairest single number to apply to every marketplace, unless one channel clearly converts at a different cost.'],
      ['Is my data uploaded?', 'No. All calculations run in your browser tab, and nothing is stored on a server. The tool also works offline once loaded.'],
      ['Does it work on a phone?', 'Yes. The input grid stacks, the results stay readable, and the fee table scrolls horizontally. Tools Maya can be installed as a web app for quick access.']
    ],
    caseStudy: {
      title: 'A handmade jewellery seller moved 40% of orders to a better channel',
      scenario: 'A seller priced a 39.99 USD necklace identically on Amazon FBA and Etsy and assumed both paid roughly the same. Running the numbers with a 12 USD product cost, 4.50 USD shipping, 3% refunds and 5 USD ad cost per order showed 6.29 USD profit on Amazon after the referral and fulfilment fees, but 13.04 USD on Etsy — more than double.',
      result: 'The seller kept Amazon for discovery but pushed repeat buyers to the Etsy listing and a Shopify store, and monthly profit rose by roughly 470 USD at the same 100 orders without increasing ad spend.'
    }
  },
  'freelance-rate-calculator': {
    tagline: 'Turn the take-home income you want into the hourly, day and project rate that actually gets you there.',
    intro: [
      'Most freelance rate advice starts with what other people charge, which is how freelancers end up busy, tired and underpaid. The honest starting point is the opposite: decide what you need to take home, add the tax and overhead that come out before it reaches you, and divide by the hours you can genuinely bill. That number is your floor — and it is usually much higher than the rate quoted in forums or in a client’s first offer.',
      'This calculator does that arithmetic with the details freelancers actually face: unpaid holiday weeks, admin and sales hours that never reach an invoice, income tax plus self-employment or social contributions, a profit buffer for slow months, and a project quote that leaves room for revisions. Change one input and every figure updates, including how far your current rate sits from the target. It runs entirely in your browser, in 45 currencies, with country tax presets as a starting point.'
    ],
    features: [
      ['Rate from real take-home pay', 'Enter the money you want in your pocket after tax, and the calculator works backwards to the invoice revenue and hourly rate that produce it.'],
      ['Utilization instead of wishful hours', 'Working weeks, weekly hours and a billable percentage turn 40-hour weeks into the 25 to 30 hours that can actually be invoiced.'],
      ['Tax and contribution modelling', 'Set the combined income tax, self-employment and social contribution rate that applies to you, with editable presets for 33 countries.'],
      ['Day rate, retainer and revenue', 'See the equivalent day rate, weekly revenue, full-time monthly retainer and annual invoice total from the same numbers.'],
      ['Project quotes with buffers', 'Estimate billable hours, add a scope-risk buffer and an optional rush uplift, then split the quote into an upfront deposit and the balance on delivery.'],
      ['Coverage bar for your current rate', 'Type what you charge today and see the percentage of your target it covers, the gap per hour, and the raise or extra billable hours needed to close it.'],
      ['45 currencies, nothing uploaded', 'Format every figure in your own currency without any conversion, and keep the whole plan on your device — no account, no email, no upload.']
    ],
    steps: [
      'Choose your currency and enter the annual take-home income you want after tax.',
      'Add your yearly business expenses: software, hardware, insurance, accounting, coworking, professional fees.',
      'Pick a country tax preset or type your own combined tax and contribution rate, then set the profit buffer you want to keep for slow months and reinvestment.',
      'Enter how many weeks you will work, hours per week and the percentage of those hours that can be billed — admin, proposals and learning do not count.',
      'Read your minimum hourly rate, day rate, monthly retainer and the comparison bar against what you charge today.',
      'Quote a project: add the estimated hours, a scope-risk buffer, a rush uplift if the client needs it sooner, and the deposit percentage you require.'
    ],
    faqs: [
      ['Is this the rate I should charge every client?', 'It is your floor, not a ceiling. The number is what your target income requires given your billable hours, tax, overhead and profit buffer. Specialised, high-demand skills can and should go above it; discounting below it means giving up part of your own income.'],
      ['What is a realistic billable utilization percentage?', 'Solo freelancers usually bill 55 to 70 percent of their working hours, because sales calls, proposals, invoicing, admin and learning are unpaid. Small agencies that separate sales from delivery often reach 75 to 85 percent for delivery staff. Start with 65 percent and adjust to your own time log.'],
      ['Why is this rate higher than what other freelancers quote?', 'People who quote 30 USD an hour often bill far more hours, skip tax, insurance and retirement, or quietly work evenings for free. Once tax, expenses, unpaid admin time and a profit buffer are included, a comfortable take-home needs a much higher sticker rate.'],
      ['What should the tax percentage include?', 'Combined income tax plus self-employment or social contributions on your profit — for example US self-employment tax, UK National Insurance, or continental European social charges. Sales tax, VAT and GST are not included, because you collect them from clients and pass them on; they are not your income.'],
      ['Does changing the currency convert the numbers?', 'No. The currency option only changes the symbol and formatting of the amounts you type. No exchange rate is applied and no data leaves your browser; convert yourself if you invoice in a different currency.'],
      ['Can I use the monthly retainer figure for a part-time client?', 'The retainer shown is for your full target workload. For a part-time client, multiply the hourly rate by the billable hours per month you will reserve for them, and keep the unused capacity in mind when you agree to a low retainer.'],
      ['Is my income data uploaded anywhere?', 'No. The calculation runs in your browser tab only, with no server, account or tracking of the values you enter. The page also works offline once loaded.'],
      ['Does it work on a phone?', 'Yes. Inputs stack into a single column, the breakdown table scrolls sideways instead of shrinking, and Tools Maya can be installed as a web app for quick access.']
    ],
    caseStudy: {
      title: 'A freelance designer found a 38% gap between the market rate and the rate she needed',
      scenario: 'A designer wanted 60,000 USD take-home and spent 7,200 USD a year on software, insurance and accounting, with roughly 30% going to income tax and self-employment contributions. She worked 46 weeks at 40 hours with a 65% billable rate — about 1,196 billable hours — but quoted 65 USD an hour because that is what peers quoted. The calculator put her floor near 94 USD an hour and a 562 USD day rate before any profit buffer.',
      result: 'She moved new clients to a 95 USD hourly and 550 USD day rate, kept two long-standing clients on their old rate for three months, and crossed her income target within two quarters at the same number of working hours. The written scope and revision buffer in each quote did more for client acceptance than the price change itself.'
    }
  },
  'depreciation-calculator': {
    tagline: 'Work out what an asset loses in value each year — book depreciation or US tax depreciation, with a full schedule.',
    intro: [
      'Depreciation answers one question: how much of an asset’s cost can be written off this year? The answer changes the profit a business reports, the tax it pays and the book value left on the balance sheet, and it depends entirely on the method chosen. Straight-line spreads the cost evenly, declining balance front-loads it, sum-of-years-digits falls in between, units of production follows actual usage, and US MACRS uses fixed IRS percentages with a half-year convention.',
      'This calculator runs all five approaches from the same cost and salvage figures, so the difference is visible side by side instead of buried in a spreadsheet. It also handles the details that change the first year — half-year and mid-month conventions, bonus depreciation and partial-year service — then prints the year-by-year schedule with accumulated depreciation, book value and the percentage of cost recovered. Everything stays in your browser in the currency you choose.'
    ],
    features: [
      ['Five methods, one asset', 'Straight-line, double-declining (200%), 150% declining, sum-of-years-digits and units of production all use the same inputs.'],
      ['US MACRS tables built in', 'Official GDS half-year percentages for 3, 5, 7, 10, 15 and 20-year property, straight from IRS Publication 946.'],
      ['Bonus depreciation', 'Add the bonus percentage that applies to your tax year and see it taken in year one before the regular MACRS percentages.'],
      ['First-year conventions', 'Full-year, half-year and mid-month conventions show exactly how a partial first year changes the deduction and adds a final stub year.'],
      ['Year-by-year schedule', 'Every year lists the deduction, accumulated depreciation, closing book value and the share of cost recovered.'],
      ['Scrub any year', 'A year slider shows accumulated depreciation and book value at any point in the asset’s life, with a live percentage recovered bar.'],
      ['CSV, 30 currencies, offline', 'Download the schedule as CSV for your accountant, format figures in your own currency, and reopen the page without a connection.']
    ],
    steps: [
      'Enter the asset cost, its salvage or residual value and pick your currency.',
      'Choose a method: straight-line for books, declining balance for faster write-offs, units of production for machinery, or MACRS for US tax.',
      'Set the useful life, or pick the MACRS property class if you are following US tax rules.',
      'Choose the first-year convention and, for MACRS, the bonus depreciation percentage for your tax year.',
      'Move the year slider to inspect accumulated depreciation and book value at any point.',
      'Download the CSV or copy the summary for your bookkeeper or tax preparer.'
    ],
    faqs: [
      ['Which depreciation method should I use?', 'For internal books, straight-line is the simplest and most common. For US federal tax, MACRS is normally required for tangible business property. Declining balance and sum-of-years-digits are accelerated methods used in some accounting and management reporting. Use the method your accountant or tax software expects.'],
      ['How does MACRS half-year convention work?', 'MACRS assumes every asset is placed in service halfway through the first year, whatever the actual date, so year one gets half of the first annual percentage and the schedule runs one year past the class life. Mid-quarter convention applies instead when more than 40% of depreciable property is placed in service in the last quarter — this calculator does not apply that test.'],
      ['Why does MACRS ignore salvage value?', 'US tax depreciation writes off the full cost of the asset, so salvage value is not subtracted. Book depreciation under straight-line or declining balance usually does subtract salvage, which is why the totals can differ between the two.'],
      ['Is bonus depreciation always available?', 'No. The percentage depends on the tax year, the property type and current legislation, and it has been phased down in recent years. Enter the rate that applies to your situation or leave it at zero; the calculator does not assume a legal rate for you.'],
      ['What is book value here — is it market value?', 'No. Book value is cost minus accumulated depreciation. It is an accounting figure, not what the asset would sell for, and it is not a valuation of the business.'],
      ['Can I depreciate part of a year only?', 'Yes, for straight-line. Choose the mid-month convention and the month the asset entered service; the first year takes the remaining months and the final year takes the matching stub. Declining balance and MACRS half-year already spread the first year.'],
      ['Is my asset data uploaded anywhere?', 'No. Every calculation runs in your browser tab. Nothing is sent to a server, no account is needed, and the page works offline once loaded.'],
      ['Does this replace my accountant?', 'No. It is a planning and checking tool. Depreciation rules, listed property limits, Section 179 elections and state rules vary, so confirm the final schedule with a qualified tax professional.']
    ],
    caseStudy: {
      title: 'A two-person studio found 4,320 USD of year-one deductions instead of 2,400',
      scenario: 'A design studio spent 12,000 USD on laptops, cameras and monitors — all 5-year MACRS property. Under straight-line over five years the first-year deduction was 2,400 USD. With bonus depreciation entered at 20%, the calculator took 2,400 USD of bonus plus 20% of the 9,600 USD remaining basis, for a 4,320 USD first-year deduction and the rest spread across the six-year MACRS schedule.',
      result: 'At a 25% combined tax rate the higher first-year deduction reduced the tax bill by roughly 480 USD in that year alone, and the studio kept the printed schedule for its records instead of rebuilding a spreadsheet each April.'
    }
  },
  'late-payment-interest-calculator': {
    tagline: 'Work out exactly what an overdue invoice is worth today — interest, late fees and a reminder email ready to send.',
    intro: [
      'A late invoice is a small loan the client did not ask for and you did not agree to give. Most freelancers and small businesses absorb that cost silently, partly because the arithmetic feels awkward: statutory interest, a base rate that moves, grace days, and a fixed compensation charge that only some countries allow. This calculator does the arithmetic and shows the number you can put on a reminder without guessing.',
      'Enter the invoice amount, how many days late it is and the rate that applies — statutory presets are provided for the UK, EU, US, India, UAE and many more, and every rate stays editable because reference rates change. Add a grace period, choose simple or monthly compound interest, and include a flat fee or fixed compensation if your contract or local law allows it. You get the amount due today, what it becomes in 30, 60 and 90 more days, a month-by-month accrual table, and a polite reminder email you can copy straight into your mail app.'
    ],
    features: [
      ['Interest the way statutes work', 'Simple daily interest on a 365-day year, or monthly compounding when your contract allows it.'],
      ['Statutory country presets', 'Starting rates for the UK, eurozone, US, Canada, Australia, India, UAE, Saudi Arabia, Singapore and 20 more, all editable.'],
      ['Grace period', 'Set the days you allow before interest begins — common in net-30 and net-45 contracts.'],
      ['Flat fee and compensation', 'Add a contractual late fee percentage and a UK-style fixed compensation amount in one calculation.'],
      ['Projections and accrual table', 'See the total if payment arrives in 30, 60 or 90 more days, with the month-by-month build-up underneath.'],
      ['Reminder email included', 'A factual, non-aggressive email is generated with the invoice number, days late, interest and total due.'],
      ['30 currencies, nothing uploaded', 'Format the figures in your own currency; all maths happens in your browser and the page works offline.']
    ],
    steps: [
      'Enter the invoice amount and how many days overdue it is — today minus the due date.',
      'Set a grace period if your contract gives the client extra days before interest starts.',
      'Pick a country preset or type the annual rate from your contract or statute.',
      'Choose simple daily interest, monthly compounding, or no interest if you only want the flat fee.',
      'Add a late fee percentage and a fixed compensation amount if they apply.',
      'Copy the generated reminder email, or copy the summary figures into your accounting notes before you send it.'
    ],
    faqs: [
      ['Can I legally charge interest on a late invoice?', 'In most countries commercial invoices can carry interest if the contract says so, and several jurisdictions provide a statutory right when the contract is silent — for example the UK Late Payment of Commercial Debts Act and the EU Late Payment Directive. Consumer invoices follow different rules, often with caps. Check your contract and local law before you charge anything.'],
      ['Which rate should I enter?', 'Use the rate written in your contract first. If there is none, use the statutory rate for the governing law: roughly 8% above the Bank of England base rate in the UK, the ECB rate plus 8 points in the eurozone, and a state or court rate in the US. Presets are a starting point only because reference rates change every few months.'],
      ['Simple or compound interest?', 'Statutory late payment interest is normally simple. Compound interest needs clear contractual wording and courts may treat aggressive compounding as a penalty. When in doubt, use simple daily interest.'],
      ['Is a fixed compensation charge allowed?', 'In the UK, businesses can claim a fixed sum of 40, 70 or 100 GBP depending on the invoice size on top of statutory interest, with no need to prove a loss. The EU directive provides a similar 40 EUR charge. Elsewhere the contract must usually create the right, so enter zero if you are unsure.'],
      ['Can I charge both interest and a late fee?', 'Only if the contract allows both. A modest late fee plus statutory interest is common, but stacking several penalties can look unreasonable and may not be enforced. Keep the total proportionate to the delay and the amount owed.'],
      ['What if the client is in another country?', 'Cross-border commercial invoices usually follow the law named in the contract, and inside the EU the Late Payment Directive sets minimum protection. The presets help you pick a defensible starting rate, but the contract governs.'],
      ['Does the calculator add VAT or sales tax?', 'No. It works on the invoice amount as entered. If your contract allows interest on the tax-inclusive total, enter that total; otherwise use the net figure and keep the treatment consistent.'],
      ['Is my invoice data uploaded?', 'No. The invoice amount, client name and every figure stay in your browser tab. There is no account, no server and no tracking of the values, and the page keeps working offline once loaded.']
    ],
    caseStudy: {
      title: 'A design agency turned a 95-day-old invoice into a clear, sendable demand',
      scenario: 'An agency had a 4,800 GBP invoice 95 days past its due date with no interest clause in the contract, so UK statutory interest applied: 8% above a 4% base rate, or 12% a year. The calculator produced 149.92 GBP of interest plus the 70 GBP fixed compensation for invoices between 1,000 and 9,999 GBP, taking the amount due to 5,019.92 GBP. It also projected the total climbing by about 1.58 GBP a day.',
      result: 'The agency sent the generated reminder with the breakdown instead of another vague chase email. The client paid the full amount within eight days and accepted the compensation charge without dispute, because the figures were itemised and traceable to the statute.'
    }
  },
  'gratuity-leave-encashment-calculator': {
    tagline: 'Work out your gratuity, leave encashment and how much of the settlement is tax-free — in one place.',
    intro: [
      'Gratuity is the thank-you cheque most Indian employees only think about on their last day, and the formula is easy to get wrong. Covered employers pay 15 days of wages for every completed year at a monthly salary divided by 26, while contract schemes often use 15/30, and a part-year over six months rounds up to a full year. Leave encashment then sits on top of that, taxed under a separate set of caps that almost no calculator bothers to show.',
      'This calculator does both. Enter your last drawn Basic + Dearness Allowance, years and months of service, and your unused leave days. It shows the gratuity using the right formula for your employer, the leave encashment at a ÷26 or ÷30 day rate, the five-year eligibility warning, and a clean split between the tax-exempt and taxable portions using the ₹20 lakh gratuity and ₹25 lakh leave-encashment limits. Everything runs in your browser, so salary figures never leave your phone.'
    ],
    features: [
      ['The right gratuity formula', '15/26 when the Payment of Gratuity Act covers your employer, 15/30 for contract or company schemes that use calendar days.'],
      ['Service rounding handled', 'A part-year over six months counts as a full year when the Act applies, so 10 years 7 months is paid as 11 years.'],
      ['Five-year check', 'The status line warns when you are below the five years of continuous service normally needed for gratuity.'],
      ['Leave encashment included', 'Price unused leave at monthly salary ÷ 26 or ÷ 30 and add it to the settlement.'],
      ['Exempt vs taxable split', 'Gratuity is tested against the ₹20 lakh lifetime limit and leave encashment against the least of 30 days per year, 10 months’ salary, ₹25 lakh or the actual amount.'],
      ['Settlement table and CSV', 'A component-by-component table shows amount, exempt and taxable figures, with a CSV download for your records.'],
      ['Nothing uploaded', 'No sign-up, no server and no analytics on the values — the page keeps working offline once loaded.']
    ],
    steps: [
      'Enter your last drawn Basic + Dearness Allowance per month, not the full CTC.',
      'Add completed years of service and any extra months in the final year.',
      'Choose whether the Payment of Gratuity Act covers your employer (15/26) or a contract scheme applies (15/30).',
      'Enter unused leave days and pick the per-day basis your company uses, ÷26 or ÷30.',
      'Set the leave days allowed per year so the exemption cap matches your policy.',
      'Read the exempt and taxable split, then download the CSV or copy the summary for your full-and-final settlement.'
    ],
    faqs: [
      ['How is gratuity calculated in India?', 'For employers covered by the Payment of Gratuity Act it is 15 days of wages for every completed year of service, calculated as (Basic + DA) ÷ 26 × 15 × years. Service beyond six months in the last year rounds up to a full year. Employees need five years of continuous service, except in cases of death or disablement.'],
      ['What is the difference between 15/26 and 15/30?', '15/26 divides the monthly salary by 26 working days, which is the method under the Payment of Gratuity Act. 15/30 divides by 30 calendar days and is common in contract schemes or company policies that are not covered by the Act, and usually gives a lower amount.'],
      ['Is gratuity taxable?', 'For non-government employees, gratuity up to ₹20,00,000 over your lifetime is exempt from income tax. Anything above that is added to your salary income and taxed at your slab. Government employees have different, more generous treatment.'],
      ['How is leave encashment taxed?', 'On retirement, superannuation or termination, the exempt amount is the least of: 30 days’ leave for every completed year (capped by your yearly accrual), 10 months’ average salary, ₹25,00,000, or the actual encashment. Leave encashed on resignation is generally taxable for private-sector employees, so check your situation.'],
      ['Does the calculator work if I am not covered by the Gratuity Act?', 'Yes. Choose the 15/30 option and the tool uses completed years only. The tax exemption for employees not covered by the Act is also narrower: it is limited to half a month’s salary for each completed year, capped at ₹20 lakh, which the calculator applies.'],
      ['Should I enter Basic + DA or my full salary?', 'Use Basic + Dearness Allowance only. HRA, special allowance, bonuses and employer PF contributions are excluded from the gratuity wage definition, so including them overstates the payout.'],
      ['What if I have 4 years and 10 months of service?', 'Gratuity normally requires five years of continuous service, so the calculator shows a warning and treats the amount as not yet payable. Some employers pay ex gratia at their own discretion, but that is a policy decision, not a statutory right.'],
      ['Is my salary data sent anywhere?', 'No. Every calculation happens inside your browser tab. There is no account, no upload and no tracking of the amounts, and the page keeps working offline after it loads.']
    ],
    caseStudy: {
      title: 'A 25-year employee found ₹6.46 lakh of the settlement was taxable before signing',
      scenario: 'A operations manager retired with a last drawn Basic + DA of ₹1,20,000, 25 completed years and 400 unused leave days. The calculator produced ₹17,30,769 of gratuity, fully exempt under the ₹20 lakh limit, and ₹18,46,154 of leave encashment. The leave exemption was capped at 10 months’ salary, ₹12,00,000, leaving ₹6,46,154 taxable.',
      result: 'Knowing the split in advance, the manager asked HR to confirm the TDS treatment and set aside the tax instead of spending the whole cheque. The CSV breakdown also settled a disagreement about how the leave days had been priced.'
    }
  },
  'stamp-duty-registration-calculator': {
    tagline: 'See the full cost of buying a property — stamp duty, registration, GST, loan and the cash you need on the day.',
    intro: [
      'The price on the agreement is never the amount you pay to buy a home in India. Stamp duty, registration charges, a metro cess in large cities, GST on under-construction property and a handful of legal fees all land on top, and most of them must be paid before the keys change hands. Buyers usually discover the real number at the sub-registrar’s office, when it is far too late to adjust the budget.',
      'This calculator builds the whole bill. Stamp duty and registration are charged on the higher of the agreement value and the circle (ready reckoner) rate, so the tool compares the two automatically. Pick an indicative state preset or type your own rates, add the metro cess, GST and legal charges, and set the home loan percentage. You get the total acquisition cost, the loan amount, the down payment and — the figure that actually matters — the cash you need on registration day. Everything is calculated in your browser and the page works offline.'
    ],
    features: [
      ['Circle rate checked automatically', 'Uses the higher of the agreement value and the circle or ready reckoner rate, which is how states actually levy stamp duty.'],
      ['Twelve state presets', 'Indicative starting rates for Maharashtra, Delhi, Karnataka, Tamil Nadu, Telangana, Uttar Pradesh, Gujarat, Rajasthan, West Bengal, Haryana, Punjab and Kerala — every field stays editable.'],
      ['Metro cess and GST', 'Add the municipal cess charged in Mumbai, Pune and similar cities, plus 5% or 1% GST for under-construction property.'],
      ['Every charge in one table', 'Stamp duty, cess, registration, GST and legal costs are itemised with base, rate and amount, then totalled.'],
      ['Real cash requirement', 'The loan funds a share of the property value, not the duty bill, so the tool adds the down payment and every charge to show the cash you need.'],
      ['Women-buyer concession ready', 'Many states charge a lower stamp duty for women buyers — enter the discounted rate and the whole calculation follows.'],
      ['CSV and copyable summary', 'Download the breakdown for your loan application or family budget. Nothing is uploaded and no account is needed.']
    ],
    steps: [
      'Enter the agreement value and, if you know it, the circle or ready reckoner rate for the locality.',
      'Pick your state to load indicative stamp duty, registration and metro cess rates.',
      'Adjust the rate fields for your municipal area, buyer category or any state concession.',
      'Add GST if the property is under construction, and any legal or franking charges.',
      'Set the home loan percentage your bank has offered.',
      'Read the total cost, down payment and cash needed on registration day, then download the CSV or copy the summary.'
    ],
    faqs: [
      ['How is stamp duty calculated in India?', 'States charge a percentage of the property value, and the value used is the higher of the agreement value and the circle (ready reckoner) rate. For example, 6% on a ₹50 lakh flat is ₹3 lakh, before registration and any cess. Rates, concessions and cesses differ by state and municipal area, so confirm the current figure locally.'],
      ['What is the circle rate and why does it matter?', 'The circle rate, also called the ready reckoner rate, is the minimum value the state assigns to a locality. If you agree to buy below it, stamp duty is still charged on the circle rate. That is why an undervalued agreement does not reduce the duty bill, and why the calculator compares both figures.'],
      ['How much is registration charged?', 'Usually between 0.5% and 4% of the property value, with some states applying a minimum fee or a cap. Tamil Nadu, for example, charges a comparatively high registration percentage, while Telangana charges a low one. Enter the rate that applies to you.'],
      ['Is GST payable on a property purchase?', 'GST applies only to under-construction property bought from a developer: 5% standard and 1% for affordable housing, with no input tax credit for the buyer. Resale property and ready-to-move projects with a completion certificate do not attract GST.'],
      ['Do women buyers pay less stamp duty?', 'In several states, yes. Delhi charges 4% for women against 6% for men, Maharashtra offers a 1% concession, and Punjab and Haryana have similar benefits. Joint ownership may get a partial concession. Enter the discounted rate in the stamp duty field to see the saving.'],
      ['How much cash do I need on registration day?', 'The down payment plus every government and legal charge. A bank typically lends 75–90% of the property value, never the stamp duty, so on a ₹50 lakh flat with a 20% down payment and 8.5% charges you need about ₹14.25 lakh in cash. The calculator shows this figure directly.'],
      ['Are the state presets exact?', 'No — they are indicative starting points compiled from commonly published rates. Stamp duty changes with state budgets, municipal boundaries and buyer category, and registration fees can have caps or minimums. Always confirm with the sub-registrar or your lawyer, then edit the fields.'],
      ['Does the calculator store my property details?', 'No. The property value, loan and every rate stay in your browser tab. There is no sign-up, no server and no tracking, and the page keeps working offline once loaded.']
    ],
    caseStudy: {
      title: 'A Mumbai buyer found ₹10.7 lakh of charges hidden behind the ₹80 lakh price',
      scenario: 'A first-time buyer shortlisted an under-construction flat at ₹80,00,000 in Mumbai. At 6% stamp duty, 1% metro cess, 1% registration, 5% GST and ₹30,000 of legal costs, the calculator showed ₹10,70,000 of charges on top of the price, taking the acquisition cost to ₹90,70,000. With an 80% loan of ₹64,00,000, the down payment was ₹16,00,000 and the cash needed on registration day was ₹26,70,000.',
      result: 'The buyer had budgeted ₹20 lakh in cash. Seeing the real figure a month before booking let them negotiate a slightly lower price and arrange a family top-up instead of cancelling the booking at the last minute.'
    }
  },
  'paint-quantity-cost-calculator': {
    tagline: 'Find out how many litres of paint, primer and kilos of putty a room needs — and what the whole job will cost.',
    intro: [
      'Paint estimates go wrong in two directions. Buy too little and the second coat ends with a half-painted wall and a different batch number; buy too much and an expensive tin sits in the store room for years. The arithmetic is not difficult, but it has more parts than most people expect: wall area minus doors and windows, the ceiling, the number of coats, and the coverage printed on the tin in square feet per litre.',
      'This calculator handles all of it. Enter the room dimensions, how many rooms repeat, the doors and windows to deduct, and whether the ceiling is being painted. Choose one to five coats, set the coverage from your paint tin and add a wastage allowance. Tick primer or putty and the tool converts the same area into litres and kilos. Finally, enter local prices and a labour rate to get a full material and labour estimate, the cost per square foot, and the rounded-up quantity to ask for at the shop. Everything runs in your browser and works offline.'
    ],
    features: [
      ['Area done properly', 'Adds all four walls, optionally the ceiling, and deducts standard door (20 sq ft) and window (12 sq ft) openings.'],
      ['Paint, primer and putty', 'Converts one paintable area into litres of paint and primer and kilos of putty using the coverage you set.'],
      ['Coats and wastage', 'One to five coats with a wastage allowance for texture, spills and touch-ups.'],
      ['Metric or imperial', 'Switch between feet and metres; coverage defaults convert with the unit.'],
      ['Material and labour cost', 'Enter paint, primer and putty prices plus a per-square-foot labour rate for a complete estimate.'],
      ['Shop-ready quantity', 'Shows litres rounded up to whole litres, so you ask for the right pack size instead of guessing.'],
      ['30 currencies, no upload', 'Price the job in your own currency; no account, no server and no tracking of your room or budget.']
    ],
    steps: [
      'Enter the room length, width and wall height, and how many rooms of that size are being painted.',
      'Count the doors and windows to deduct; the tool removes standard openings automatically.',
      'Tick the ceiling if it is being painted as well.',
      'Set the number of coats, the coverage per litre from your paint tin and a wastage percentage.',
      'Tick primer or putty to include them, and adjust their coverage if your product differs.',
      'Enter local prices and labour, then read the material, labour and total estimate, and download or copy it.'
    ],
    faqs: [
      ['How much paint do I need for a 12x10 room?', 'With 10 ft walls, one door and two windows, the paintable area is 396 sq ft. At 120 sq ft per litre and two coats with 10% wastage, that is about 7.3 litres, so buy 8 litres. Add the ceiling (120 sq ft) and it rises to roughly 9.5 litres.'],
      ['How do I calculate wall area?', 'Add length and width, double it, then multiply by the wall height: 2 × (length + width) × height. For a 12 × 10 room with 10 ft walls that is 440 sq ft. Subtract about 20 sq ft per door and 12 sq ft per window, then add the ceiling area if you are painting it.'],
      ['How much area does one litre of paint cover?', 'Most interior emulsions cover 110–140 sq ft per litre per coat on a smooth, primed surface. Rough texture, fresh plaster and deep colours reduce that. Use the figure on your tin; the calculator default is 120 sq ft.'],
      ['Is primer included in the paint quantity?', 'No, primer is separate. Primer seals the wall and reduces how much paint the plaster absorbs, so it is usually applied as one coat before two coats of paint. Tick the primer box to add it to the estimate.'],
      ['How much putty do I need?', 'Wall putty coverage is roughly 10–15 sq ft per kg for a thin levelling coat, depending on the brand and how uneven the wall is. The calculator uses 12 sq ft per kg by default and shows the kilos to buy.'],
      ['Should I add wastage to the estimate?', 'Yes, a 5–10% allowance is sensible. It covers roller loss, cutting in, touch-ups and the odd patch that needs a third pass. Textured walls can absorb noticeably more.'],
      ['Why is labour separate from material?', 'Painters usually quote per square foot of surface, while paint is priced per litre. Keeping them separate lets you compare quotes and see whether a higher material cost is actually buying better coverage.'],
      ['Does the calculator store my room sizes?', 'No. The dimensions, prices and every other value stay in your browser tab. There is no sign-up, no upload and no tracking, and the page keeps working offline once loaded.']
    ],
    caseStudy: {
      title: 'A living room repaint came in within ₹300 of the estimate',
      scenario: 'A homeowner planned a 16 × 12 ft living room with 10 ft walls, two doors, three windows and the ceiling included. The calculator found 676 sq ft of surface, about 12.4 litres of paint for two coats, 5 litres of primer and 62 kg of putty. At local prices of ₹450 per litre of paint, ₹280 per litre of primer, ₹45 per kg of putty and ₹22 per sq ft of labour, the estimate came to roughly ₹24,630.',
      result: 'The painter quoted for 15 litres of paint and 80 kg of putty. Showing the breakdown brought the order down to 13 litres and 65 kg, and the final bill landed within ₹300 of the calculator estimate with enough paint left for touch-ups.'
    }
  },
  'tile-quantity-cost-calculator': {
    tagline: 'Turn a room size and a tile size into tiles, boxes, adhesive bags and grout — with a complete material and labour estimate.',
    intro: [
      'Buying tiles is one of the easiest places to waste money. Tiles are sold by the box, cuts and breakages eat into the count, and adhesive and grout are almost always forgotten until the tiler asks for them. A room that looks like a simple rectangle can still need a surprising number of boxes once wastage and skirting are included, and the difference between 300 × 300 and 600 × 600 tiles changes both the tile count and the number of boxes you carry home.',
      'This calculator does the whole shopping list in one pass. Enter the room length, width and how many identical rooms there are, choose a tile size or type your own millimetres, set wastage, tiles per box and the price per box. Tick skirting to add the wall-edge strip at the same time. The tool then converts the area into tiles, rounds up to whole boxes, works out adhesive and grout bags from coverage per square metre, and adds a labour rate. You get a material total, a labour total, cost per square foot or square metre, a downloadable CSV and a copyable summary — all calculated in your browser with nothing uploaded.'
    ],
    features: [
      ['Tiles and boxes together', 'Converts the covered area into a tile count and then rounds up to the number of boxes you actually order.'],
      ['Wastage that matches the job', 'A 10% default for straight lays and up to 40% for diagonal patterns, large-format tiles or rooms with many cuts.'],
      ['Adhesive and grout included', 'Turns square metres into adhesive kilos and bags plus grout kilos and bags, using editable coverage rates.'],
      ['Skirting in the same order', 'Optionally adds the perimeter skirting strip so you do not need a second small tile order later.'],
      ['Tile size presets', 'Common sizes from 300 × 300 to 1200 × 600 mm, or type any custom millimetre size from the box.'],
      ['Feet or metres', 'Enter the room in feet or metres; the tool handles square-foot and square-metre area, labour units and conversions.'],
      ['Full cost and 30 currencies', 'Tiles, adhesive, grout and labour with a cost per unit, CSV export, copyable summary and no account needed.']
    ],
    steps: [
      'Enter the room length and width, and how many rooms of the same size are being tiled.',
      'Tick skirting if the same tile runs up the wall edge, and set the skirting height.',
      'Pick a tile size preset or type the tile length and width in millimetres.',
      'Set the wastage percentage, the number of tiles per box and the price per box.',
      'Enter adhesive and grout coverage, bag sizes and prices, then add a labour rate per square foot or square metre.',
      'Read the tiles, boxes, adhesive bags, grout bags and total estimate, then download the CSV or copy the summary.'
    ],
    faqs: [
      ['How many tiles do I need for a 12x10 room with 600x600 tiles?', 'A 12 × 10 ft floor is 120 sq ft, about 11.15 sq m. With 10% wastage you need 12.27 sq m, which is 34.1 tiles of 0.36 sq m each, so 35 tiles. At 4 tiles per box that is 9 boxes.'],
      ['How much wastage should I add for tiles?', '10% is normal for a simple straight lay in a rectangular room. Use 15% for diagonal or herringbone patterns, large-format tiles, small rooms with many cuts, or if you want a spare box for future repairs.'],
      ['How many boxes of tiles should I buy?', 'Divide the required tiles by the tiles per box and round up. Always buy all boxes in one go from the same batch so the shade and calibre match, and keep one spare box.'],
      ['How much adhesive and grout do I need?', 'Thin-set adhesive typically covers 4–5 kg per square metre and grout use depends on joint width and tile size. The calculator defaults to 4 kg/m² of adhesive and 0.5 kg/m² of grout, both editable to match the bag.'],
      ['Should I include skirting in the tile order?', 'If the skirting uses the same tile, yes. Adding it here avoids a second order and a possible shade mismatch. A common skirting height is 4 inches (about 10 cm).'],
      ['Does the calculator work in feet and metres?', 'Yes. Choose feet or metres for the room, and the area, labour rate and cost per unit switch with it. Tile sizes stay in millimetres because that is how boxes are labelled.'],
      ['Is my room data uploaded anywhere?', 'No. Every calculation runs locally in your browser, the page works offline once loaded, and there is no account, upload or tracking of your room size or budget.']
    ],
    caseStudy: {
      title: 'A kitchen floor order dropped from 12 boxes to 9',
      scenario: 'A homeowner measured a 12 × 10 ft kitchen floor and chose 600 × 600 mm tiles at 1,200 per box, 4 tiles per box. With 10% wastage the calculator found 35 tiles, 9 boxes, 3 adhesive bags and 2 grout bags. At a labour rate of 25 per sq ft the material estimate was 12,800 and labour 3,000, for a total of 15,800.',
      result: 'The showroom initially suggested 12 boxes “to be safe”, which would have left three spare boxes. The printed breakdown justified 9 boxes plus one kept spare, and the tiler finished the floor with only a few cut tiles left over.'
    }
  },
  'room-area-square-footage-calculator': {
    tagline: 'Work out the floor area of one or more rooms in square feet, metres, inches and yards, with wastage and flooring cost.',
    intro: [
      'Buying flooring by guesswork is an easy way to order too little — or pay for boxes you never use. A room that looks like a simple rectangle can still need extra material once skirting, doorways and cut waste are included, and an L-shaped room needs two rectangles added together before you know the real square footage.',
      'This calculator turns room measurements into a usable area in square feet, square metres, square inches and square yards. Add as many rooms as you need, choose feet or metres, set a wastage percentage and an optional flooring cost, and the page totals everything in your browser. Nothing is uploaded and no account is required.'
    ],
    features: [
      ['Room area in any unit', 'Square feet, square metres, square inches and square yards from the same length and width inputs.'],
      ['Multiple rooms', 'Add any number of rooms and the tool sums their areas into one total.'],
      ['L-shaped layouts', 'Enter a room as two rectangles — a main area plus an extension — so irregular floor plans are covered.'],
      ['Wastage allowance', 'Add a wastage percentage for cuts, breakage and spare material, then see the adjusted area and cost.'],
      ['Flooring cost estimate', 'Set a cost per square foot or square metre and get a total materials estimate in your chosen currency.'],
      ['Feet or metres', 'Switch the whole tool between feet and metres; every input, result and cost converts with it.'],
      ['Copy and CSV export', 'Copy the summary or download the room-by-room breakdown as a CSV file, all calculated locally.']
    ],
    steps: [
      'Choose feet or metres as your unit.',
      "Enter each room's length and width. For an L-shaped room, tick 'Extension' and add the second rectangle.",
      'Add more rooms with the Add room button, then review the per-room list.',
      'Set the wastage percentage and, optionally, the flooring cost per unit and currency.',
      'Read the total area, wastage-adjusted area and cost estimate, then copy the summary or download the CSV.'
    ],
    faqs: [
      ['How do I calculate square footage?', 'Multiply the room length by the width. A 12 × 10 ft room is 120 square feet. The calculator does this for every room you add and sums the total.'],
      ['What is wastage and how much should I add?', 'Wastage covers off-cuts, breakage and spare tiles or planks. Ten per cent is a common default for a straightforward rectangular room; use more for diagonal layouts, lots of cuts or small rooms.'],
      ['Can I measure an L-shaped room?', 'Yes. Tick "Extension" on a room and enter the second rectangle\'s length and width; the tool adds both rectangles together.'],
      ['Does it work in metres too?', 'Yes. Switch to metres and every input, result, wastage area and cost converts to square metres automatically.'],
      ['Is my room data uploaded anywhere?', 'No. Every calculation runs in your browser. The page works offline once loaded, and there is no account, upload or tracking of your room measurements.'],
      ['Can I export the results?', 'Yes. Copy the summary to your clipboard or download the room-by-room breakdown as a CSV file.']
    ],
    caseStudy: {
      title: 'A living-room reorder avoided with one measurement',
      scenario: 'A renter measured a 15 × 12 ft living room and a 6 × 4 ft alcove, chose laminate at $3.50 per sq ft with 10% wastage. The calculator found 204 sq ft of floor, 224.4 sq ft with wastage, and a materials estimate of about $785.',
      result: 'The salesperson had suggested buying enough for 250 sq ft "to be safe". The printed breakdown showed 224.4 sq ft was enough with wastage included, so the renter ordered the right amount and avoided roughly $90 of unused flooring.'
    }
  },
  'blueprint-scale-converter-floor-plan': {
    tagline: 'Convert blueprint and drawing measurements to real-world sizes — and back — using standard architectural scales such as 1:50 and 1:100.',
    intro: [
      'Architects, engineers, students and DIYers constantly move between a drawing and the real world. A wall that measures 100 millimetres on a 1:50 floor plan is actually 5 metres long, and getting that wrong means ordering the wrong materials or mis-sizing a room. Most floor-plan apps lock scale conversion behind a subscription, and desktop CAD tools are overkill for a single measurement.',
      'This converter does one thing and does it locally: pick a standard architectural or engineering scale from 1:10 to 1:1000, or enter a custom ratio, then convert a drawing measurement to its real-world size, or a real-world size back to the drawing size. It supports millimetres, centimetres, metres, kilometres, inches, feet, yards and miles, updates as you type, and never uploads your measurements anywhere.'
    ],
    features: [
      ['Drawing to real-world and back', 'Enter a measurement on the drawing and get the real-world size, or enter a real-world size and get what it would measure on the drawing at the chosen scale.'],
      ['Standard architectural scales', 'Presets from 1:10 detail drawings up to 1:1000 site plans, including 1:50, 1:75, 1:100, 1:200 and 1:250, plus a custom ratio field for any non-standard scale.'],
      ['Any length unit', 'Convert between millimetres, centimetres, metres, kilometres, inches, feet, yards and miles on both the drawing and real-world sides.'],
      ['Live results', 'Change the scale, unit or input and the result updates immediately. Copy the summary to your clipboard or download a CSV of the conversion.'],
      ['100% local and private', 'Every calculation runs in your browser. Nothing is uploaded, no account is needed, and the page works offline once loaded.']
    ],
    steps: [
      'Choose the conversion direction: Drawing → Real-world, or Real-world → Drawing.',
      'Pick a standard scale such as 1:50 or 1:100, or choose Custom and type your own ratio.',
      'Choose the length unit for the drawing side and the real-world side.',
      'Type the measurement you know; the other side updates automatically.',
      'Copy the summary or download the CSV for your records.'
    ],
    faqs: [
      ['What does 1:50 mean on a blueprint?', 'It means one unit on the drawing equals fifty of the same units in reality. So 100 mm on a 1:50 drawing is 5 metres in the real world.'],
      ['Can I use inches and feet together?', 'Yes. You can measure the drawing in millimetres and read the result in feet, or any combination — the tool converts units on both sides automatically.'],
      ['How do I enter a custom scale?', 'Choose Custom from the scale list and type the denominator, such as 75 for a 1:75 scale. The conversion updates as soon as you type.'],
      ['Is this accurate enough for construction?', 'It uses plain decimal arithmetic and is suitable for planning and estimates. For formal construction work, always verify against the dimensioned drawing and the architect\u2019s stated scale.'],
      ['Are my drawings or measurements uploaded?', 'No. Everything runs in your browser; nothing leaves your device and no account is required.'],
      ['Does it work offline?', 'Yes. Once the page has loaded, the conversion works without an internet connection.']
    ],
    caseStudy: {
      title: 'A kitchen cabinet order checked against the plan',
      scenario: 'A homeowner measured a wall as 86 millimetres on a 1:100 kitchen floor plan. The converter showed the real-world length as 8.6 metres, which matched the cabinet run the fitter had quoted.',
      result: 'Because the drawing measurement was confirmed before ordering, the cabinets arrived the right length and no return or re-cut was needed.'
    }
  }
};






















/* Core pages that get the same head/OG treatment but are not tools. */
export const CORE_PAGES = [
  { file: 'index.html', url: 'https://toolsmaya.com/', image: 'home.png', title: 'Free PDF, Image & Finance Tools — No Uploads | Tools Maya', desc: 'Convert PDFs and images, calculate US taxes and loans, format code and more — free browser tools that never upload your files. No sign-up, no limits.' },
  { file: 'blog/index.html', url: 'https://toolsmaya.com/blog/', image: 'blog.png', title: 'Tools Maya Blog — Guides for Every Free Browser Tool', desc: 'In-depth guides and tutorials for every Tools Maya browser utility, from PDF redaction and image conversion to mortgage maths and passport photos.' },
  { file: 'about.html', url: 'https://toolsmaya.com/about', image: 'home.png', title: 'About Tools Maya — 100% Local, Private Browser Tools', desc: 'Tools Maya is a fast, privacy-first collection of free browser utilities. Every calculator, converter and PDF tool runs 100% locally — no uploads, no signup.' },
  { file: 'contact.html', url: 'https://toolsmaya.com/contact', image: 'home.png', title: 'Contact Tools Maya — Tool Requests, Bugs & Feedback', desc: 'Contact Tools Maya for tool requests, bug reports or feedback. Email support@toolsmaya.com — we read every message and keep all tools free and local-first.' },
  { file: 'privacy-policy.html', url: 'https://toolsmaya.com/privacy-policy', image: 'home.png', title: 'Privacy Policy — Tools Maya Keeps Your Data 100% Local', desc: 'Tools Maya processes all files, calculations and conversions locally in your browser. Zero uploads, zero file storage, and standard privacy-safe analytics.' },
  { file: 'terms.html', url: 'https://toolsmaya.com/terms', image: 'home.png', title: 'Terms of Service — Tools Maya Free Local Browser Tools', desc: 'Terms of Service for Tools Maya. All browser utilities are provided free of charge for informational and productivity purposes, with no account required.' },
  { file: 'disclaimer.html', url: 'https://toolsmaya.com/disclaimer', image: 'home.png', title: 'Disclaimer — Tools Maya Free Local Browser Tools & Limits', desc: 'Disclaimer for Tools Maya. Calculators, converters, PDF redactors, and photo tools are for informational and productivity purposes only. Verify before use.' },
  { file: 'faq.html', url: 'https://toolsmaya.com/faq', image: 'home.png', title: 'Tools Maya FAQ — Local-First Browser Tools Explained', desc: 'Common questions about Tools Maya: are tools really 100% local, do I need an account, is it free, does it work offline, and how do I report a bug?' }
];

