/*
 * Unique SEO copy for each live tool landing page.
 *
 * Google treats thin, near-duplicate landing pages as doorway pages, so every
 * tool gets its own intro, feature list, steps and FAQ instead of a template
 * with the name swapped in. Keep the claims factual: they must match what the
 * tool actually does.
 */
export const TOOL_CONTENT = {
  'strong-password-generator': {
    tagline: 'Cryptographic passwords, passphrases and PINs with live entropy.',
    intro: [
      'Most account takeovers still begin with a password that is short, reused, or built from a predictable pattern such as a name plus a year. This generator creates random passwords, memorable passphrases and device PINs inside your browser, so nothing you generate is ever sent to a server or written to a log.',
      'Randomness comes from the Web Crypto API with rejection sampling, which avoids the modulo bias that affects naive random generators. Each result shows its entropy in bits and an estimated offline crack time at 10 billion guesses per second, so you can see for yourself why length matters more than swapping a letter for a symbol.'
    ],
    features: [
      ['Cryptographic randomness', 'Uses the browser CSPRNG with rejection sampling instead of Math.random().'],
      ['Live entropy and crack time', 'Every password shows its bits of entropy and an offline cracking estimate.'],
      ['Passwords, passphrases, PINs', 'Random strings with custom symbol sets, word-based passphrases, or numeric PINs.'],
      ['Bulk copy and export', 'Generate a batch, copy everything at once, or download a .txt for your password manager.']
    ],
    steps: [
      'Choose Password, Passphrase or PIN at the top of the tool.',
      'Set the length, word count or digit count you need.',
      'Toggle uppercase, digits, symbols and ambiguous characters.',
      'Copy a single result or download the whole batch as a text file.'
    ],
    faqs: [
      ['Is the password generated on my device?', 'Yes. The characters come from crypto.getRandomValues() in your own browser. There is no network request, so the password never crosses the internet.'],
      ['Are generated passwords stored anywhere?', 'No. Nothing is saved in a database, and nothing survives a page refresh. Copy or download the password before you close the tab.'],
      ['How long should a password be?', 'Sixteen or more random characters is roughly 100 bits of entropy and is a solid default. A five or six word passphrase is easier to type and can be just as strong.'],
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
      ['Tape-measure chart', 'A complete 1/64 inch table with decimal and millimetre values for quick reference.'],
      ['Honest rounding', 'Float noise is corrected before display, so metric conversions do not drift.'],
      ['Copy in one click', 'Copy the decimal, the fraction or the full chart row for a build note or shopping list.']
    ],
    steps: [
      'Type a fraction, decimal or measurement into the input box.',
      'Pick a precision for the decimal and fraction output if you need a specific tolerance.',
      'Read the decimal, reduced fraction, inch and millimetre results together.',
      'Use the 1/64 chart below to confirm the nearest standard size.'
    ],
    faqs: [
      ['Does it handle mixed numbers and feet?', 'Yes. Inputs like 1 1/2 and 2\' 3 1/2" are parsed, and the result is also shown as a total in inches and millimetres.'],
      ['What is 3/8 inch in millimetres?', '3/8 inch is 0.375 inches, which is 9.525 millimetres exactly at the standard 25.4 mm per inch.'],
      ['Why does 1/3 inch not appear in the 1/64 chart?', 'One third cannot be written exactly with a power-of-two denominator, so it is shown as a decimal and as the nearest 1/64 value.'],
      ['Is the converter accurate for machining?', 'The maths is exact for the values you type, but always confirm the tolerance your drawing or supplier requires before cutting metal.']
    ]
  },

  'us-passport-photo-maker': {
    tagline: 'Passport and visa photos for 7 countries at exact 300 DPI.',
    intro: [
      'A passport photo is rejected for millimetres, not for looks. This tool turns an ordinary phone photo into the correct pixel size for US, India, EU, UK, Canada, China and Australia, with a head guide based on each country published rule, then writes 300 DPI into the JPEG header so a lab prints it at the right physical size.',
      'You drag the portrait until the crown, eye line and chin sit on the guide, adjust brightness and contrast, and download either a single photo for an online portal or a 4x6 inch sheet with multiple copies for printing. Nothing is uploaded and no account is needed.'
    ],
    features: [
      ['Seven country presets', 'US 2x2 in, India and EU 35x45 mm, UK, Canada 50x70 mm, China 33x48 mm, Australia.'],
      ['Real 300 DPI files', 'The JPEG header is rewritten, so a 600x600 image prints at 2x2 inches, not 8x8.'],
      ['Head and eye guides', 'Overlay lines show where the crown, eyes and chin belong for the selected country.'],
      ['Print sheet', 'A 4x6 inch sheet keeps every photo at its true aspect ratio with cutting borders.']
    ],
    steps: [
      'Pick the document preset, for example United States 2x2 inch or India 35x45 mm.',
      'Choose a photo taken against a plain light wall, facing the camera.',
      'Drag and zoom until the head guide matches the crown, eyes and chin.',
      'Check the live warnings, then download the single photo or the 4x6 sheet.'
    ],
    faqs: [
      ['Is the passport photo maker free?', 'Yes. Every preset, the guides, the 300 DPI export and the print sheet are free with no watermark or sign-up.'],
      ['Are my photos uploaded?', 'No. The photo is decoded and drawn by your own browser. Nothing is uploaded, stored or logged, which matters for identity photos.'],
      ['Why does 300 DPI matter?', 'Photo labs read the DPI value in the file header. Without it a 600 pixel photo can be printed too small or too large, so the tool embeds 300 DPI directly.'],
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
      ['PDF and images', 'Works with multi-page PDFs plus JPG, PNG and WebP screenshots.'],
      ['Page-level control', 'Move between pages, add or remove boxes, and export a single page as PNG for a quick check.'],
      ['Nothing uploaded', 'The file is read locally by pdf.js. No server sees the document.']
    ],
    steps: [
      'Open a PDF or image file from your device.',
      'Draw a box over each sensitive area; drag the corners to adjust it.',
      'Move through the pages and redact everything that must not be shared.',
      'Download the redacted PDF and reopen it to confirm the text is no longer selectable.'
    ],
    faqs: [
      ['Does it remove the text or just cover it?', 'It removes it. The export is a flattened image-based PDF with no text layer, so the original characters are not present.'],
      ['Can someone recover the redacted content?', 'Not from the exported file, because the text is not stored. Keep the original file safe and share only the flattened copy.'],
      ['Is my document uploaded to a server?', 'No. pdf.js and the canvas work run in your browser, so the file never leaves the device.'],
      ['Does it work with scanned PDFs?', 'Yes. A scan is already an image, so the same box-and-flatten workflow applies.']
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
      'This tool re-encodes the pixels onto a canvas and exports a fresh image, so the EXIF segment — GPS coordinates, camera make and model, date and time, orientation — is not merely hidden behind a strip, it is gone from the file. Everything runs in your browser; the photo is never uploaded.',
    ],
    features: [
      ['GPS coordinates removed', 'Latitude and longitude embedded by your phone are stripped, so a stripped photo cannot be geolocated from its file.'],
      ['Camera and date removed', 'Make, model, serial-adjacent data and the shot date are dropped with the rest of the EXIF block.'],
      ['Works with JPG, PNG and WebP', 'Open any common image format; the output is a clean PNG with no metadata block at all.'],
      ['Nothing uploaded', 'Decoding and re-encoding happen entirely on your device. No server sees the photo.']
    ],
    steps: [
      'Select a photo from your device with the file picker.',
      'See the metadata the tool found — GPS, camera, date — listed on the left.',
      'Click "Strip metadata & download" to get a clean PNG with the EXIF block removed.',
      'Verify the stripped image has no location data before sharing it online.'
    ],
    faqs: [
      ['Does this really remove the data, or just hide it?', 'It removes it. The image is drawn onto a canvas and saved as a new PNG, which has no EXIF segment at all. The original characters and coordinates are not present in the output.'],
      ['Can someone still recover the location from the stripped image?', 'Not from the stripped file. The GPS bytes are never written to the output. Keep the original safe and share only the cleaned copy.'],
      ['What formats does it support?', 'JPG, JPEG, PNG and WebP as input; the output is always a PNG so there is no format that can silently re-attach metadata.'],
      ['Is my photo uploaded anywhere?', 'No. FileReader and canvas work in your browser tab. The file never crosses the internet, and nothing is stored after you close the tab.']
    ]
  },

  'qr-code-generator': {
    tagline: 'QR codes for links, Wi-Fi, email, SMS and vCards, with no expiry.',
    intro: [
      'A QR code is only useful if it still works next year. This generator encodes the final destination directly into the pattern, with no redirect through a third-party domain, so a printed code cannot expire because a subscription lapsed.',
      'Create codes for a URL, a Wi-Fi network, an email draft, an SMS or a vCard contact. Add custom foreground and background colours, a centre logo, a quiet zone and an export size, then download a PNG for print or an SVG that stays sharp at any scale. Everything is generated locally, so a Wi-Fi password never leaves the device.'
    ],
    features: [
      ['Five code types', 'URL, Wi-Fi, email, SMS and vCard, each with the fields that type needs.'],
      ['Logo and colours', 'Place a logo in the centre with a safe size limit and set high-contrast colours.'],
      ['PNG and SVG export', 'A PNG at your chosen pixel size for print, or vector SVG for signs and packaging.'],
      ['No expiry, no redirect', 'The destination is encoded in the code itself, not in a short link that can die.']
    ],
    steps: [
      'Pick the code type: URL, Wi-Fi, email, SMS or vCard.',
      'Fill in the destination fields, such as the link or the network name and password.',
      'Adjust colours, quiet zone, export size and optional logo.',
      'Download the PNG or SVG and scan it with a phone before you print.'
    ],
    faqs: [
      ['Do the QR codes expire?', 'No. The data is encoded directly in the pattern, so there is no redirect service that can shut down or start charging.'],
      ['Can I add a logo in the middle?', 'Yes. Keep the logo small relative to the code and test the scan; too much coverage breaks error correction.'],
      ['Does it work offline?', 'Yes. Code generation runs in your browser, and the page works offline once it has loaded.'],
      ['Is my Wi-Fi password uploaded?', 'No. The password is encoded locally into the image and is never sent to a server.']
    ]
  }
};

/* Core pages that get the same head/OG treatment but are not tools. */
export const CORE_PAGES = [
  { file: 'index.html', url: 'https://kilotools.krishnavibez.in/', image: 'home.png', title: 'KiloTools — Free Local-First Browser Tools', desc: 'Fast, privacy-first browser tools for PDF redaction, image conversion, finance and US converters. 100% local, no uploads, no sign-up.' },
  { file: 'blog/index.html', url: 'https://kilotools.krishnavibez.in/blog/', image: 'blog.png', title: 'KiloTools Blog — Guides for Every Free Browser Tool', desc: 'In-depth guides and tutorials for every KiloTools browser utility, from PDF redaction and image conversion to mortgage maths and passport photos.' },
  { file: 'about.html', url: 'https://kilotools.krishnavibez.in/about.html', image: 'home.png', title: 'About KiloTools — Local-First Browser Utilities', desc: 'Why KiloTools builds privacy-first tools that run entirely in your browser, with no uploads, accounts or tracking.' },
  { file: 'contact.html', url: 'https://kilotools.krishnavibez.in/contact.html', image: 'home.png', title: 'Contact KiloTools — Support and Feedback', desc: 'Report a bug, request a tool or ask a question about any KiloTools browser utility.' },
  { file: 'privacy-policy.html', url: 'https://kilotools.krishnavibez.in/privacy-policy.html', image: 'home.png', title: 'Privacy Policy — KiloTools', desc: 'How KiloTools keeps files on your device, what limited data is collected, and why there are no uploads.' },
  { file: 'terms.html', url: 'https://kilotools.krishnavibez.in/terms.html', image: 'home.png', title: 'Terms of Use — KiloTools', desc: 'The terms that apply when you use KiloTools free browser utilities.' },
  { file: 'disclaimer.html', url: 'https://kilotools.krishnavibez.in/disclaimer.html', image: 'home.png', title: 'Disclaimer — KiloTools', desc: 'Important limits of the financial, legal and measurement information provided by KiloTools.' }
];
