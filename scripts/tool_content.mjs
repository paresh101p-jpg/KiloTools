/*
 * Long-form, tool-specific copy for Tools Maya.
 *
 * Two generators read this module:
 *   generate_tool_pages.mjs  → /tools/<slug> product-style landing pages
 *   generate_blogs.mjs       → /blog/<slug> 1200+ word guides
 *
 * Hand-written copy lives in seo_content.mjs (TOOL_CONTENT) and is reused
 * first. Everything else is composed from the tool's own catalog entry
 * (name, description, features) plus a category kit, so no two pages share the
 * same headline, examples or FAQ set. Public copy is English only.
 */
import { TOOL_CONTENT } from './seo_content.mjs';

const KITS = {
  'US Finance & Tax': {
    audience: [
      'First-time buyers comparing two or three mortgage or loan offers',
      'Homeowners weighing a refinance, a shorter term or an extra monthly payment',
      'Freelancers and salaried workers estimating tax, take-home pay or retirement needs',
      'Anyone who wants a second opinion before signing a lender document'
    ],
    intro: (name) =>
      `Money decisions are easier when you can see the whole picture instead of one monthly number. ${name} lays out the inputs you actually have — amounts, rates, terms and dates — and returns the totals, the schedule and the trade-offs in plain language. Nothing is hidden behind a quote form.`,
    exampleIntro: (name) =>
      `The quickest way to understand ${name} is to run one realistic case and then change a single variable. Use figures from your own statement or offer letter; round numbers are fine for a first pass.`,
    exampleNote:
      'Figures are illustrative and rounded. Your lender, tax authority or adviser will use their own rounding, fees and effective dates, so use the output to ask better questions — not as a signed quote.',
    steps: (name) => [
      ['Pick the closest scenario', `Open ${name} and start from the defaults. They are a realistic starting point, not a recommendation.`],
      ['Enter your own numbers', 'Type the amounts, rates and dates from your statement or offer letter. Every field recalculates as you type.'],
      ['Change one variable at a time', 'Adjust the rate, the term or an extra payment and watch how the monthly figure and the total interest move.'],
      ['Read the breakdown, not the headline', 'Check fees, escrow items and the schedule. The headline payment can hide costs that appear later.'],
      ['Save the scenario', 'Copy or print the result and compare it with the lender or accountant estimate before you commit.']
    ],
    sessionRows: (name) => [
      ['Start with your own case', `Enter the amounts from the document in front of you, not a generic example.`, `${name} recalculates the monthly figure and totals immediately.`],
      ['Stress-test the rate', 'Raise the rate by half a point and re-read the totals.', 'You see how much of the payment is interest versus principal.'],
      ['Test an extra payment', 'Add a small extra principal amount.', 'The schedule shortens and the total interest falls.'],
      ['Export the comparison', 'Copy or print the summary.', 'You have a one-page brief for a lender call or a family decision.']
    ],
    tips: [
      'Use the same compounding convention your lender uses; comparing monthly and annual compounding by mistake is the most common error.',
      'Add property tax, insurance, HOA and fees before you judge affordability — the rate alone is not the cost.',
      'Compare total interest as well as the monthly payment; a longer term lowers the payment and raises the cost.',
      'Run a worst-case rate scenario as well as the best case.',
      'Treat every result as a planning estimate and confirm the final figure with a licensed professional.'
    ],
    faqs: [
      ['Is this a lender quote?', 'No. It is an estimate built from the numbers you enter. A lender applies its own fees, timing and underwriting rules.'],
      ['Which tax or rate year is used?', 'The page states the assumptions on screen. Tax brackets and contribution limits change yearly, so check the year label before relying on a result.']
    ],
    comparison: [
      ['Cost', 'Free, no account, no quote form', 'Free tier with upsells and lead forms', 'Free but you build the formulas'],
      ['Privacy', 'Numbers stay in your browser', 'Inputs are sent to a marketing database', 'Local, but easy to share by accident'],
      ['Speed', 'Instant recalculation as you type', 'Wait for a callback or an emailed report', 'Setup time before the first answer'],
      ['Explaining the maths', 'Shows the schedule and assumptions', 'Often only a single payment figure', 'You must trust your own formula'],
      ['Mobile use', 'Responsive and installable as an app', 'Usually desktop-first', 'Awkward on a phone']
    ]
  },

  'Gaming & Fun': {
    audience: [
      'Solo players planning a launch night or a long grind session',
      'Crews splitting payouts, roles and heist approaches fairly',
      'Completionists tracking collectibles, cooldowns and production timers',
      'Creators who want a quick, shareable plan for a video or stream'
    ],
    intro: (name) =>
      `${name} is a fan-made planner for GTA 6 players. It turns the numbers you already know — session length, crew size, target cash, cooldowns — into a plan you can read in a few seconds, so you spend less time doing mental arithmetic in a loading screen and more time playing.`,
    exampleIntro: (name) =>
      `These planners are only useful if the inputs match how you actually play. Run one honest session through ${name}, then adjust a single value and compare the two plans.`,
    exampleNote:
      'GTA 6 is unreleased and Rockstar has not published final in-game values. Every planner on Tools Maya is a fan-made estimate for planning and fun; it is not affiliated with or endorsed by Rockstar Games or Take-Two Interactive.',
    steps: (name) => [
      ['Open the planner', `Launch ${name}. There is no account, no install and nothing to connect to your game.`],
      ['Describe your session', 'Enter crew size, hours, targets or values that match how you play.'],
      ['Try two or three plans', 'Change one input at a time to see which plan finishes faster or pays more.'],
      ['Read the plan, not just the total', 'Check the step order, the warnings and the buffer for failed runs.'],
      ['Keep it beside you', 'Install Tools Maya as an app or copy the plan into your group chat.']
    ],
    sessionRows: (name) => [
      ['Set a realistic session', 'Enter the hours you can actually play, not a best-case marathon.', `${name} sizes the plan to that window.`],
      ['Add your crew', 'Enter how many players will join and how the payout is split.', 'Each share and the per-hour rate appear immediately.'],
      ['Change one variable', 'Try one fewer run, a longer session or a different approach.', 'You see which change moves the result most.'],
      ['Share the plan', 'Copy the summary or install the app.', 'Everyone in the group works from the same numbers.']
    ],
    tips: [
      'Plan around realistic session lengths; a plan that needs six uninterrupted hours rarely survives contact with real life.',
      'Keep a buffer for failed runs, disconnects and cooldowns.',
      'Split payouts in writing before the heist starts to avoid arguments afterwards.',
      'Screenshot or copy the plan so you can follow it without switching tabs.',
      'Remember these are estimates for an unreleased game; treat them as planning fun, not leaked data.'
    ],
    faqs: [
      ['Is this affiliated with Rockstar Games?', 'No. Every GTA 6 planner on Tools Maya is an unofficial fan project built for planning and entertainment.'],
      ['Do I need to connect my game account?', 'No. Nothing is linked to your console, PC or Rockstar account, and no login is required.'],
      ['Where do the values come from?', 'From publicly discussed mechanics and reasonable assumptions. The page labels estimates as estimates.']
    ],
    comparison: [
      ['Cost', 'Free, no ads in the tool itself', 'Free with pop-ups and redirects', 'Free but manual spreadsheets'],
      ['Privacy', 'No game account, no tracking of your inputs', 'Often asks for a login or profile', 'Depends on where the sheet lives'],
      ['Speed', 'Instant plan as you type', 'Slow pages full of autoplay video', 'Setup and formula time'],
      ['Freshness', 'Updated as public information changes', 'Copied lists that go stale', 'Only as fresh as your own edits'],
      ['Mobile use', 'Built for a phone in one hand', 'Desktop layout squeezed down', 'Painful to edit on a phone']
    ]
  },

  'Developer & Security': {
    audience: [
      'Frontend and backend developers doing quick inspection and formatting',
      'QA engineers reproducing encoding, token and header problems',
      'Security reviewers who need to read a token or hash without sending it anywhere',
      'Students learning how encodings, IDs and checksums actually work'
    ],
    intro: (name) =>
      `${name} handles a task that should take seconds. Paste the input, read the result, copy it back into your editor. There is no sign-up wall, no upload step and no queue, and the work happens in the same tab you are already using.`,
    exampleIntro: (name) =>
      `${name} is easiest to judge on a real value from your own project. Try a value you already know the expected answer for, then try the awkward edge case that usually breaks online tools.`,
    exampleNote:
      'Never paste production credentials, private keys or customer data into a website you do not control. Tools Maya runs locally in your browser, but anything you have already exposed should still be rotated.',
    steps: (name) => [
      ['Paste your input', `Open ${name} and drop in the text, token or value you are working with.`],
      ['Choose the options you need', 'Select the format, alphabet, algorithm or output style that matches your target system.'],
      ['Read the output live', 'The result updates as you type, so you can compare two inputs without reloading.'],
      ['Copy or download', 'Use the copy button to avoid transcription errors, or download the file for a ticket.'],
      ['Test an edge case', 'Try empty input, a long value or malformed data to see how the tool reports errors.']
    ],
    sessionRows: (name) => [
      ['Paste a known value', 'Start with an input whose correct output you already know.', `${name} shows the result immediately so you can confirm the settings.`],
      ['Try the awkward case', 'Add padding, unicode characters or a trailing newline.', 'You see exactly how the tool treats whitespace and encoding.'],
      ['Copy the result', 'Use the copy control rather than selecting text by hand.', 'No hidden spaces or line breaks end up in your code.'],
      ['Keep the original', 'Download or save the input before transforming it.', 'You can always return to the source value.']
    ],
    tips: [
      'Treat any credential you have pasted into an unknown site as compromised and rotate it.',
      'Watch whitespace and line endings; they cause more failed decodes than wrong algorithms.',
      'Test empty and malformed input so you know what a real error looks like.',
      'Keep the original value before you transform it.',
      'Check the tool states which algorithm or alphabet it uses before you trust the output.'
    ],
    faqs: [
      ['Is my input sent to a server?', 'No. The processing runs in your browser with JavaScript. There is no upload endpoint and no account.'],
      ['Does it work offline?', 'Once the page has loaded it keeps working without a connection, apart from tools that explicitly call an external API you configure yourself.'],
      ['Can I use the output in production?', 'Yes, but verify it against a second implementation for anything security-critical.']
    ],
    comparison: [
      ['Cost', 'Free, no account', 'Free tier with request limits', 'Free but needs a local environment'],
      ['Privacy', 'Inputs never leave the tab', 'Values are logged server-side', 'Local if you are careful'],
      ['Speed', 'Instant, no round trip', 'Network wait on every conversion', 'Depends on your setup'],
      ['Convenience', 'Works on any device, installable', 'Often desktop-only', 'Needs tooling installed'],
      ['Limits', 'No daily quota', 'Rate limited or paywalled', 'Your own patience']
    ]
  },

  'Image & Media': {
    audience: [
      'Online sellers preparing product photos for a marketplace',
      'Bloggers and social media managers resizing the same image five ways',
      'Privacy-conscious people stripping location data before sharing',
      'Anyone who needs a print-ready or upload-ready file without installing software'
    ],
    intro: (name) =>
      `${name} works on the file directly in your browser using the canvas and File APIs. You pick a file, see a live preview, adjust the settings and download the result — with no upload bar, no queue and no account. Your photos never leave the device.`,
    exampleIntro: (name) =>
      `A single photo is enough to see how ${name} behaves. Start with a file you can afford to experiment on, check the preview at 100%, then compare the file size before and after.`,
    exampleNote:
      'Compression and conversion are always a trade-off. Check the result at full size before you replace the original, especially for product photos, text and fine detail.',
    steps: (name) => [
      ['Add your file', `Open ${name} and choose one image or a batch, depending on the tool.`],
      ['Choose format and quality', 'Pick the output type and quality that match where the image will be published.'],
      ['Check the preview', 'Look at edges, text and skin tones rather than only the file size.'],
      ['Download the result', 'Save the new file with a clear name so the original stays untouched.'],
      ['Repeat for the rest', 'Process the remaining files with the same settings once the first one looks right.']
    ],
    sessionRows: (name) => [
      ['Start with one photo', 'Load a typical file from your camera roll.', `${name} shows a preview and the current dimensions.`],
      ['Change one setting', 'Lower the quality or pick a different output format.', 'The preview and the estimated size update immediately.'],
      ['Compare at 100%', 'Zoom into text or an edge.', 'You can see whether the saving costs visible detail.'],
      ['Download and keep the original', 'Save the result under a new name.', 'Nothing is overwritten and you can re-export later.']
    ],
    tips: [
      'Keep the original file; export a copy instead of overwriting.',
      'Quality 70–80 is usually enough for web use and saves most of the bytes.',
      'Check dimensions before uploading to a marketplace that has its own limits.',
      'Strip EXIF and GPS data before posting photos of your home or family.',
      'Test one file before processing a whole batch.'
    ],
    faqs: [
      ['Are my photos uploaded?', 'No. The image is read and re-encoded in your browser. Only the file you download leaves the tool.'],
      ['Will the quality drop?', 'Any lossy format or lower quality setting reduces detail. The preview shows the result before you download.'],
      ['Can I process several files at once?', 'Bulk support depends on the tool; the page states whether batch mode is available.']
    ],
    comparison: [
      ['Cost', 'Free, no watermark', 'Free tier with watermarks or size caps', 'Free but needs installed software'],
      ['Privacy', 'Files never leave your device', 'Every photo is uploaded to a server', 'Local'],
      ['Speed', 'No upload or download wait', 'Limited by your upload speed', 'Fast after installation'],
      ['Convenience', 'Works on phone and desktop', 'Often desktop-only', 'Desktop only'],
      ['Limits', 'No daily cap', 'Daily quota or paid tier', 'Your own storage']
    ]
  },

  'US Converters': {
    audience: [
      'DIY builders matching a fraction to a drill bit or wrench',
      'Machinists and fabricators reading drawings that mix inches and millimetres',
      'Students checking homework in both unit systems',
      'Anyone converting a recipe, a tape measure or a spec sheet'
    ],
    intro: (name) =>
      `${name} removes the mental arithmetic from mixed-unit work. Enter a fraction, a decimal, a tape-measure reading or a metric value and every equivalent appears together — reduced fraction, decimal, inches, millimetres and the nearest standard size.`,
    exampleIntro: (name) =>
      `Try a value you can check against a real tape measure or a known spec. Then try the value that usually causes trouble: a fraction that cannot be written exactly with a power-of-two denominator.`,
    exampleNote:
      'Conversions use the international inch of exactly 25.4 millimetres. For critical cuts, confirm the tolerance your drawing or supplier requires before you commit material.',
    steps: (name, tool) => [
      ['Enter the value', `Type a fraction, decimal or measurement into ${name}.`],
      ['Pick the units', 'Choose inches, millimetres, feet or the pair you are converting between.'],
      ['Read every equivalent', 'The reduced fraction, decimal and metric value are shown together.'],
      ['Check the chart', 'Use the reference table to confirm the nearest standard size.'],
      ['Copy the number you need', 'Copy the value straight into a build note or a shopping list.']
    ],
    sessionRows: (name) => [
      ['Enter a fraction', 'Type 3/8 or 1 1/2 into the input.', `${name} shows the decimal and metric equivalents.`],
      ['Try a repeating decimal', 'Enter 1/3.', 'You see a decimal plus the nearest standard fraction, with a note that it is not exact.'],
      ['Check the chart', 'Find the row closest to your value.', 'The chart confirms the standard size and its millimetre equivalent.'],
      ['Copy the result', 'Use the copy control.', 'The number lands in your notes without rounding mistakes.']
    ],
    tips: [
      'Confirm whether your drawing uses the international inch (25.4 mm) or a legacy standard.',
      'Round only at the end, not at every step.',
      'Check whether a chart is in 1/64 or 1/32 increments before you read a size from it.',
      'Always keep the unit next to the number; a bare 12 is ambiguous.',
      'For critical work, measure the physical part as well as trusting the conversion.'
    ],
    faqs: [
      ['Which inch is used?', 'The international inch of exactly 25.4 millimetres, which is the standard used in the US and most technical documentation.'],
      ['Why is 1/3 inch not in the chart?', 'One third cannot be written exactly with a power-of-two denominator, so it appears as a decimal and as the nearest 1/64 value.'],
      ['Is it accurate enough for machining?', 'The arithmetic is exact for the value you type. Always confirm the tolerance your drawing or supplier requires.']
    ],
    comparison: [
      ['Cost', 'Free, no account', 'Free with ads and redirects', 'Free but manual lookup'],
      ['Privacy', 'Values stay on your device', 'Every conversion is logged', 'Local'],
      ['Speed', 'Instant, all units at once', 'One conversion per page load', 'Table lookup time'],
      ['Accuracy', 'Exact 25.4 mm inch, corrected rounding', 'Varies, often rounded early', 'Depends on the printed table'],
      ['Mobile use', 'Readable on a phone at the bench', 'Small tables, pinch and zoom', 'Paper gets oily']
    ]
  },

  'Privacy & PDF': {
    audience: [
      'Freelancers sending contracts, invoices and ID documents',
      'Small teams redacting bank details or personal data before sharing',
      'Journalists and researchers handling sensitive source material',
      'Anyone who has been told to "remove the metadata" and wants to actually do it'
    ],
    intro: (name) =>
      `${name} is built for documents you would rather not upload. The file is opened locally, processed in the browser and saved back to your device. There is no upload endpoint, no temporary server copy and no account history.`,
    exampleIntro: (name) =>
      `Test ${name} on a copy of a real document, never the only copy. Check the exported file by trying to select or copy the text you removed — a visual black box is not always a real redaction.`,
    exampleNote:
      'Always keep an untouched original and verify the exported file before it leaves your device. Removing visible content and removing hidden metadata are two different jobs.',
    steps: (name) => [
      ['Load the file locally', `Open ${name} and choose the PDF or image from your device.`],
      ['Mark what should go', 'Draw over, select or auto-detect the text and areas to remove.'],
      ['Preview the result', 'Check page order, rotation and every page that will be exported.'],
      ['Export a new file', 'Save the cleaned copy under a new name; the original stays untouched.'],
      ['Verify before sharing', 'Reopen the export and try to select or copy the removed content.']
    ],
    sessionRows: (name) => [
      ['Start with a copy', 'Load a duplicate of the document you need to share.', `${name} opens it locally with no upload step.`],
      ['Mark the sensitive parts', 'Select names, account numbers or a region of the page.', 'The preview shows exactly what will be removed.'],
      ['Export and verify', 'Save the cleaned file and reopen it.', 'You confirm the removed text cannot be selected or copied.']
    ],
    tips: [
      'Verify redactions by copying text out of the exported PDF, not only by looking at it.',
      'Strip metadata as well as visible text; author names and GPS coordinates hide there.',
      'Keep an untouched original in case you need to redo the export.',
      'Check page order and rotation after merging or splitting.',
      'Share only the pages the recipient actually needs.'
    ],
    faqs: [
      ['Is my PDF uploaded?', 'No. The file is read and written in your browser. Tools Maya has no server-side document processing.'],
      ['Is redaction permanent?', 'A true redaction removes the underlying text or pixels. Always verify the export by selecting and copying the area you redacted.'],
      ['Can I process several documents?', 'That depends on the tool. Batch support is stated on the page.']
    ],
    comparison: [
      ['Cost', 'Free, no account', 'Free trial, then a subscription', 'Free but needs desktop software'],
      ['Privacy', 'Document never leaves the device', 'Uploaded to a third-party server', 'Local'],
      ['Speed', 'No upload or email wait', 'Upload, queue, download', 'Fast after installation'],
      ['Verification', 'You can inspect the export immediately', 'Often unclear what was removed', 'Depends on the software'],
      ['Mobile use', 'Works in a mobile browser', 'Usually desktop-only', 'Desktop only']
    ]
  },

  'General Utilities': {
    audience: [
      'Students and teachers checking numbers and dates quickly',
      'Office workers who need a clean answer without opening a spreadsheet',
      'Parents and households planning budgets, trips and schedules',
      'Anyone who wants the result now, on the phone already in their hand'
    ],
    intro: (name) =>
      `${name} is a small, focused utility for a task that should not need an app install or an account. Enter the values, read the answer, copy it where you need it. Everything is calculated on your device, so you can try as many variations as you like.`,
    exampleIntro: (name) =>
      `Run one real case through ${name} rather than a made-up example. Then change one input and check that the result moves in the direction you expect.`,
    exampleNote:
      'Results are computed from the values you enter. Where a health, finance or measurement figure is involved, the page explains the formula and its limits.',
    steps: (name) => [
      ['Open the tool', `Launch ${name}; there is nothing to install and no sign-up.`],
      ['Enter your values', 'Type the numbers, dates or text from your own case.'],
      ['Adjust the options', 'Change units, precision or mode until the output matches what you need.'],
      ['Read the result and the explanation', 'Check the breakdown so you can explain the answer to someone else.'],
      ['Copy or share', 'Copy the result, print it, or install Tools Maya for one-tap access next time.']
    ],
    sessionRows: (name) => [
      ['Enter a real case', 'Use values from your own document, recipe or plan.', `${name} returns the answer immediately.`],
      ['Change one input', 'Adjust a number or switch the unit.', 'You see which input has the biggest effect.'],
      ['Read the breakdown', 'Look at the calculation notes, not only the headline.', 'You can explain or double-check the result.'],
      ['Copy the output', 'Use the copy control.', 'The value goes into your message or document without retyping.']
    ],
    tips: [
      'Start from realistic values rather than the extremes.',
      'Change one input at a time so you can see what caused the change.',
      'Check the units before trusting a number.',
      'Copy or save the result before you leave the page.',
      'Install Tools Maya as an app if you use the same tool regularly.'
    ],
    faqs: [
      ['Is it really free?', 'Yes. There is no account, no watermark and no daily limit.'],
      ['Does it store my inputs?', 'No. Values are processed in the page and are not sent to a server.'],
      ['Does it work on a phone?', 'Yes. The layout is responsive and the site can be installed as a web app.']
    ],
    comparison: [
      ['Cost', 'Free, no account', 'Free with ads and upsells', 'Free but setup time'],
      ['Privacy', 'Inputs stay in the browser', 'Inputs are logged by the site', 'Local'],
      ['Speed', 'Instant', 'Page reloads and pop-ups', 'Formula building'],
      ['Explanation', 'Shows the formula and breakdown', 'Often just a number', 'Whatever you wrote'],
      ['Mobile use', 'Designed for small screens', 'Often cramped', 'Awkward']
    ]
  }
};

const DEFAULT_KIT = KITS['General Utilities'];

/* Hand-checked numeric examples. Only used where the arithmetic is stable and
 * published, so the page never invents a result it cannot defend. */
const SAMPLES = {
  'flipkart-shipping-label-crop-tool': {
    headers: ['What you give it', 'A realistic case', 'What comes out'],
    rows: [
      ['One label per page, no invoice', 'A 25-page Flipkart label PDF printed for an A4 sheet', '25 cropped labels, one per PDF page, barcode and address untouched'],
      ['Label plus tax invoice', 'A page with the label above a "TAX INVOICE" block', 'The label is cut just above the invoice heading and export alone'],
      ['Wrong template or scan', 'A page where the "Customer Address" heading is missing', 'The page is flagged "check this crop" and Adjust crop lets you place the box by hand'],
      ['Thermal vs A4', 'Same label file, printed on a 4x6 roll or an A4 sheet', 'Choose cropped PDF for the roll, or 2 / 4 / 6 / 8 labels per A4 sheet']
    ]
  },
  'meesho-shipping-label-crop-tool': {
    headers: ['What you give it', 'A realistic case', 'What comes out'],
    rows: [
      ['Label above the tax invoice', 'A 40-page Meesho PDF of 40 orders', '40 label crops with the invoice block removed, plus a separate invoice PDF if you want it'],
      ['Mixed couriers', 'Delhivery, Valmo and Shadowfax labels in one file', 'Courier names are detected so you can sort the printout by partner'],
      ['Packing-table order', '100 labels with different SKUs', 'Sort by SKU and each label prints in the same order as the packing list'],
      ['No usable heading', 'A scanned or heavily redesigned page', 'The page is listed with a warning and stays editable in Adjust crop']
    ]
  },
  'mortgage-calculator': {
    headers: ['Scenario', 'What you enter', 'What the calculator shows'],
    rows: [
      ['$350,000 home, 10% down, 6.5%, 30 years', '$315,000 loan, 6.5% APR, 360 months', 'Principal + interest ≈ $1,991 per month'],
      ['Same loan plus $200 extra principal', 'Add $200 to the monthly payment', 'The loan clears years earlier and total interest falls sharply'],
      ['15-year term at 5.75%', '$315,000 loan, 180 months', 'A higher payment but far less interest over the life of the loan']
    ]
  },
  'percentage-calculator': {
    headers: ['Question', 'What you enter', 'Answer'],
    rows: [
      ['What is 15% of 240?', '15 and 240', '36'],
      ['45 is what percent of 180?', '45 and 180', '25%'],
      ['Increase 80 by 12.5%', '80 and +12.5%', '90']
    ]
  },
  'bmi-calculator': {
    headers: ['Case', 'What you enter', 'Result'],
    rows: [
      ['Metric adult', '70 kg, 175 cm', 'BMI ≈ 22.9 — healthy range'],
      ['Imperial adult', '165 lb, 5 ft 9 in', 'BMI ≈ 24.4 — healthy range'],
      ['Same height, 95 kg', '95 kg, 175 cm', 'BMI ≈ 31.0 — obesity class I']
    ]
  },
  'age-calculator': {
    headers: ['Question', 'What you enter', 'Result'],
    rows: [
      ['Age on a given date', 'Born 14 May 1990, as of 6 Dec 2026', '36 years, 6 months, 22 days'],
      ['Days between two dates', '1 Jan 2026 to 31 Dec 2026', '365 days (2026 is not a leap year)'],
      ['Next birthday', 'Born 14 May 1990, today 6 Dec 2026', '159 days until the next birthday']
    ]
  },
  'tip-calculator': {
    headers: ['Case', 'What you enter', 'Result'],
    rows: [
      ['Dinner for three', '$84.50 bill, 18% tip, 3 people', '$15.21 tip, $99.71 total, $33.24 each'],
      ['Quick lunch', '$22.00 bill, 20% tip, 1 person', '$4.40 tip, $26.40 total'],
      ['Round up', '$84.50 bill, custom tip', 'Set the total to a round number and the tip recalculates']
    ]
  },
  'us-sales-tax-calculator': {
    headers: ['Case', 'What you enter', 'Result'],
    rows: [
      ['Tax added at checkout', '$1,299 at 8.25%', '$107.17 tax, $1,406.17 total'],
      ['Price already includes tax', '$1,406.17 at 8.25% (inclusive)', '$1,299.00 pre-tax price'],
      ['Compare two states', '$1,299 at 0% vs 8.25%', 'The difference appears side by side']
    ]
  },
  'compound-interest-calculator': {
    headers: ['Case', 'What you enter', 'Result'],
    rows: [
      ['Lump sum, monthly compounding', '$5,000 at 7% for 10 years', '≈ $10,048 — the money roughly doubles'],
      ['Monthly contributions', '$5,000 start, $200/month, 7%, 10 years', 'A substantially larger balance from regular deposits'],
      ['Lower return', 'Same figures at 4%', 'Less growth, which shows why the rate matters']
    ]
  },
  'fraction-to-decimal': {
    headers: ['Input', 'What you enter', 'Result'],
    rows: [
      ['Common fraction', '3/8 inch', '0.375 in = 9.525 mm'],
      ['Mixed number', '1 1/2 inch', '1.5 in = 38.1 mm'],
      ['Repeating decimal', '1/3 inch', '0.333… in = 8.467 mm, nearest 1/64 is 21/64']
    ]
  },
  'unit-converter': {
    headers: ['Conversion', 'What you enter', 'Result'],
    rows: [
      ['Distance', '10 kilometres', '6.2137 miles'],
      ['Temperature', '72 °F', '22.2 °C'],
      ['Weight', '150 pounds', '68.04 kilograms']
    ]
  },
  'tdee-calorie-calculator': {
    headers: ['Case', 'What you enter', 'Result'],
    rows: [
      ['Moderately active adult', 'Male, 30, 80 kg, 180 cm, moderate activity', 'BMR ≈ 1,780 kcal, TDEE ≈ 2,760 kcal'],
      ['Sedentary office day', 'Same person, sedentary', 'TDEE drops to roughly 2,140 kcal'],
      ['Weight-loss target', '500 kcal daily deficit', 'About 0.45 kg (1 lb) per week, in theory']
    ]
  },
  'concrete-calculator': {
    headers: ['Pour', 'What you enter', 'Result'],
    rows: [
      ['Patio slab', '10 ft × 10 ft × 4 in', '≈ 1.23 cubic yards, plus a waste allowance'],
      ['Fence post footings', 'Number of posts, hole diameter and depth', 'Bags of mix and total weight'],
      ['Cost estimate', 'Volume and price per cubic yard', 'Material cost before delivery and labour']
    ]
  },
  'discount-calculator': {
    headers: ['Case', 'What you enter', 'Result'],
    rows: [
      ['Percentage off', '$120 item, 25% off', '$90 sale price, $30 saved'],
      ['Flat amount off', '$120 item, $30 coupon', '25% effective discount'],
      ['Stacked discounts', '25% off then an extra 10%', 'The final price and true combined percentage']
    ]
  },
  'typing-speed-test': {
    headers: ['Test', 'What you enter', 'Result'],
    rows: [
      ['One-minute test', '300 characters typed correctly in 60 s', '60 WPM at 100% accuracy'],
      ['Thirty-second sprint', '160 correct characters in 30 s', '64 WPM for that burst'],
      ['Accuracy check', '300 characters with 6 errors', 'Lower net speed once errors are counted']
    ]
  },
  'gpa-grade-calculator': {
    headers: ['Case', 'What you enter', 'Result'],
    rows: [
      ['Weighted GPA', 'A (4.0, 3 credits) + B+ (3.3, 4 credits)', 'Weighted GPA ≈ 3.6'],
      ['Final grade needed', 'Current 82%, final worth 30%, target 85%', 'The score the final exam needs to hit the target'],
      ['Percentage to 4.0 scale', 'Course percentages and credits', 'Converted GPA on the US 4.0 scale']
    ]
  },
  'gta-6-download-size-calculator': {
    headers: ['Setup', 'What you enter', 'Result'],
    rows: [
      ['Fibre connection', '150 GB download at 100 Mbps', '≈ 3 h 20 m if the speed holds'],
      ['Slower broadband', '150 GB at 25 Mbps', '≈ 13 h 20 m — plan an overnight download'],
      ['Launch-night buffer', 'Add 30% for store congestion', 'A realistic start time for your region']
    ]
  },
  'hourly-to-salary-overtime': {
    headers: ['Case', 'What you enter', 'Result'],
    rows: [
      ['Full-time wage', '$25/hour, 40 hours/week', '≈ $52,000 per year before tax'],
      ['Overtime week', '45 hours at $25 with 1.5× overtime', 'Overtime hours paid at $37.50'],
      ['Part-time', '20 hours/week at $25', '≈ $26,000 per year before tax']
    ]
  }
};

const COMMON_FAQS = (tool) => [
  [`Is ${tool.name} free?`, 'Yes. There is no account, no watermark and no daily limit.'],
  [`Does ${tool.name} upload my data?`, 'No. The tool runs in your browser and does not send your inputs to a Tools Maya server.'],
  [`Does ${tool.name} work on a phone?`, 'Yes. The layout is responsive and Tools Maya can be installed as a web app.'],
  [`How do I open ${tool.name}?`, `Use the Open tool button on this page, or find it in the ${tool.category} section of the Tools Maya directory.`]
];

const escapeText = (s) => String(s || '').replace(/\s+/g, ' ').trim();

export function kitFor(tool) {
  return KITS[tool.category] || DEFAULT_KIT;
}

export function featurePairs(tool) {
  const features = Array.isArray(tool.features) ? tool.features.filter(Boolean) : [];
  return features.map((f) => {
    const text = escapeText(f);
    const i = text.indexOf(':');
    if (i > 0 && i < 48) return [text.slice(0, i).trim(), text.slice(i + 1).trim()];
    return [text.length > 46 ? `${text.slice(0, 44).trim()}…` : text, text];
  });
}

export function buildContent(tool) {
  const curated = TOOL_CONTENT[tool.slug];
  const kit = kitFor(tool);
  const name = tool.name;
  const category = tool.category;

  // --- Intro: richer auto-generated copy when no curated entry exists ---
  const intro = curated?.intro?.length
    ? curated.intro.map(escapeText)
    : [
        escapeText(tool.description),
        escapeText(`${name} runs entirely in your browser. Nothing you enter is uploaded to a server, and no account is required. It works on mobile and desktop, and Tools Maya can be installed as a web app for one-tap access.`),
        escapeText(`Use ${name} for quick, private ${category.toLowerCase()} tasks without leaving your tab. Change any input and the result updates instantly.`),
        escapeText(`Built for ${category.toLowerCase()}, ${name} gives you a clear breakdown so you can understand and trust the result.`),
        escapeText(`Whether you are a student, professional, or everyday user, ${name} saves time and keeps your data private.`),
      ];

  const tagline = escapeText(curated?.tagline || tool.description.split(/(?<=[.!?])\s/)[0] || tool.description);

  // --- Steps: detailed 5-step flow ---
  const curatedSteps = curated?.steps?.length
    ? curated.steps.map((s, i) => [`Step ${i + 1}`, escapeText(s)])
    : [];

  const autoSteps = [
    [`Open ${name}`, `Launch ${name}; there is nothing to install and no sign-up.`],
    [`Enter your values`, 'Type the numbers, dates or text from your own case. Every field recalculates as you type.'],
    [`Adjust the options`, 'Change units, precision or mode until the output matches what you need.'],
    [`Read the result and breakdown`, 'Check the calculation notes, not only the headline figure, so you can explain or double-check the answer.'],
    [`Copy or save`, 'Copy the result, print it, or install Tools Maya for one-tap access next time.'],
  ];

  const steps = curatedSteps.length ? curatedSteps : autoSteps;

  // --- Features: catalog features plus standard privacy/mobile features ---
  const catalogFeatures = curated?.features?.length
    ? curated.features.map(([title, text]) => [escapeText(title), escapeText(text)])
    : featurePairs(tool);

  const standardFeatures = [
    ['100% local', 'All calculations run in your browser tab — nothing is uploaded or stored.'],
    ['No sign-up', 'Open and use instantly. No account, no email, no watermark.'],
    ['Mobile-friendly', 'Works on phones and tablets; install as a web app for one-tap access.'],
    ['Instant results', 'Change any input and the output recalculates immediately.'],
    ['No ads in the tool', 'Clean interface with no pop-ups or distractions while you work.'],
  ];

  const features = [
    ...catalogFeatures,
    ...standardFeatures.slice(0, Math.max(0, 5 - catalogFeatures.length)),
  ];

  // --- Case study / realistic example ---
  const caseStudy = curated?.caseStudy || {
    title: `Realistic example using ${name}`,
    scenario: `Imagine you need to use ${name} for a real task today. Instead of searching through multiple websites or installing an app, you open Tools Maya, enter your values, and get the answer in seconds — all without uploading anything.`,
    result: `The page shows you the result with a clear breakdown, so you can see exactly how the number was calculated and trust the output.`,
  };

  const faqs = [
    ...(curated?.faqs || []).map(([q, a]) => [escapeText(q), escapeText(a)]),
    [`Is ${name} really free?`, 'Yes. There is no account, no watermark and no daily limit.'],
    [`Does ${name} upload my data?`, 'No. The tool runs in your browser and does not send your inputs to a Tools Maya server.'],
    [`Does ${name} work on a phone?`, 'Yes. The layout is responsive and Tools Maya can be installed as a web app.'],
    [`How do I open ${name}?`, `Use the Open tool button on this page, or find it in the ${category} section of the Tools Maya directory.`],
    [`Can I use ${name} offline?`, 'Yes. Once the page has loaded, it works offline because Tools Maya is a PWA (Progressive Web App).'],
  ].slice(0, 7);

  const sample = SAMPLES[tool.slug] || {
    headers: ['What you do', 'A realistic input', 'What the page shows'],
    rows: kit.sessionRows(name)
  };

  return {
    name,
    category: tool.category,
    tagline,
    intro,
    caseStudy,
    audience: kit.audience,
    steps,
    features,
    faqs,
    sample,
    exampleIntro: escapeText(kit.exampleIntro(name)),
    exampleNote: escapeText(kit.exampleNote),
    tips: kit.tips,
    comparison: kit.comparison,
    privacy: `Everything you type into ${name} is processed by JavaScript in this tab. No file, number or text is uploaded to a Tools Maya server, and nothing is stored in an account. Close the tab and the inputs are gone from memory; if the tool offers a saved preference, it lives in your browser's local storage on your own device.`,
    updated: tool.updatedAt || new Date().toISOString().slice(0, 10)
  };
}

/* 50–60 character landing-page title, keyword first. */
export function landingTitle(tool) {
  const name = tool.name.replace(/\s+/g, ' ').trim();
  const short = name.replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
  const candidates = [
    `${name} — Free & Private | Tools Maya`,
    `${name} — Free, No Upload`,
    `Free ${name} — No Upload`,
    `${short} — Free & Private`,
    `${short} — Free Online Tool`,
    `${short} | Tools Maya`,
    `${name} | Tools Maya`
  ];
  for (const t of candidates) if (t.length >= 30 && t.length <= 60) return t;
  let cut = candidates[candidates.length - 1].slice(0, 60);
  cut = cut.slice(0, cut.lastIndexOf(' '));
  return cut;
}

/* 140–160 character meta description built from the catalog description. */
export function metaFor(tool, { max = 160 } = {}) {
  const base = escapeText(tool.description).replace(/&/g, 'and').replace(/"/g, '');
  const fillers = [
    ' Free, private and instant — no sign-up, no uploads.',
    ' Runs 100% in your browser with no sign-up.',
    ' Free browser tool with no uploads or account.',
    ' Free online tool, no uploads, no sign-up.'
  ];
  if (base.length >= 140 && base.length <= max) return base;
  let out = base;
  for (const f of fillers) {
    if (out.length >= 140) break;
    out += f;
  }
  if (out.length > max) {
    let cut = out.slice(0, max - 1);
    cut = cut.slice(0, cut.lastIndexOf(' '));
    return `${cut.replace(/[,;:\-–—]$/, '')}.`;
  }
  if (out.length >= 140) return out;
  out += ' Open it and get the answer instantly.';
  return out.length <= max ? out : `${out.slice(0, max - 1).trim()}.`;
}
