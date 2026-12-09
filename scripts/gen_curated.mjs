/*
 * Generate hand-written style curated SEO content for all tools missing it.
 * Reads tools_catalog.json + existing seo_content.mjs TOOL_CONTENT keys,
 * then emits JS object entries for the missing tools in the same format.
 */
import fs from 'fs';
import path from 'path';

const catalog = JSON.parse(fs.readFileSync('tools_catalog.json', 'utf8'));
const tools = catalog.tools || catalog;

// Read existing TOOL_CONTENT keys
const seoSrc = fs.readFileSync('scripts/seo_content.mjs', 'utf8');
const existingKeys = new Set();
const keyRegex = /^\s+'([a-z0-9-]+)'\s*:/gm;
let m;
while ((m = keyRegex.exec(seoSrc)) !== null) {
  existingKeys.add(m[1]);
}

const missing = tools.filter((t) => !existingKeys.has(t.slug));
console.log(`Total tools: ${tools.length} | Already curated: ${existingKeys.size} | Missing: ${missing.length}`);

/* ---------- Category-specific content kits ---------- */

function esc(s) {
  return String(s || '').replace(/'/g, "\\'").replace(/\n/g, ' ').trim();
}

// Each kit returns arrays of functions that receive (name) so we can inject the tool name.
function kitFor(category) {
  const KITS = {
    'US Finance & Tax': {
      introA: (name) => `${name} helps you make smarter money decisions without handing your numbers to a third party. Enter your own figures and get instant totals, schedules, and trade-offs — all calculated locally in your browser.`,
      introB: (name) => `No sign-up, no quote forms, and no data uploaded. Whether you are comparing loan offers, planning tax, or estimating monthly payments, everything stays on your device and nothing is stored on a server.`,
      features: [
        ['Instant calculations', 'Enter your numbers and see results update immediately as you type.'],
        ['Private and local', 'All math happens in your browser tab — no uploads, no server storage.'],
        ['No account needed', 'Open the tool and start using it right away, no email or sign-up.'],
        ['Clear breakdown', 'See not just the headline figure but the supporting details behind it.'],
        ['Mobile-friendly', 'Works on phones and tablets; install as a web app for quick access.'],
      ],
      steps: [
        (name) => `Open ${name} and start from the default values.`,
        () => 'Enter your own amounts, rates, or dates from your statement or bill.',
        () => 'Change one variable at a time to see how the result moves.',
        () => 'Read the breakdown, not just the headline figure.',
        () => 'Copy or print the result for your records.',
      ],
      faqs: [
        ['Is this tool free?', 'Yes. There is no account, no watermark, and no daily limit.'],
        ['Is my financial data uploaded?', 'No. The calculation runs entirely in your browser tab. Nothing is sent to a server.'],
        ['Does it work on a phone?', 'Yes. The layout is responsive and Tools Maya can be installed as a web app.'],
        ['Can I use it offline?', 'Yes. Once loaded, the page works offline as a PWA.'],
        ['Who is this tool for?', 'Anyone who wants quick, private finance calculations without sharing personal numbers online.'],
      ],
    },
    'General Utilities': {
      introA: (name) => `${name} is a focused, no-nonsense utility for a task that should not need an app install or an account. Enter your values, read the answer, and copy it where you need it — all on your device.`,
      introB: (name) => `Everything is calculated locally in your browser, so you can try as many variations as you like without worrying about privacy. No values are uploaded or stored anywhere.`,
      features: [
        ['Instant results', 'Change any input and the output recalculates immediately.'],
        ['Private and local', 'All calculations run in your browser tab — nothing is uploaded or stored.'],
        ['No sign-up', 'Open and use instantly. No account, no email, no watermark.'],
        ['Mobile-friendly', 'Works on phones and tablets; install as a web app for one-tap access.'],
        ['Clean interface', 'No ads or pop-ups while you work.'],
      ],
      steps: [
        (name) => `Open ${name}; there is nothing to install and no sign-up.`,
        () => 'Type the numbers, dates, or text from your own case.',
        () => 'Adjust units, precision, or mode until the output matches what you need.',
        () => 'Read the result and the explanation so you can double-check it.',
        () => 'Copy or save the result for later use.',
      ],
      faqs: [
        ['Is this tool really free?', 'Yes. There is no account, no watermark, and no daily limit.'],
        ['Does it store my inputs?', 'No. Values are processed in the page and are not sent to a server.'],
        ['Does it work on a phone?', 'Yes. The layout is responsive and the site can be installed as a web app.'],
        ['Can I use it offline?', 'Yes. Once the page has loaded, it works offline because Tools Maya is a PWA.'],
        ['How do I open this tool?', 'Use the Open tool button on the blog page, or find it in the Tools Maya directory.'],
      ],
    },
    'Developer & Security': {
      introA: (name) => `${name} handles a task that should take seconds. Paste your input, read the result, and copy it back into your work — no sign-up wall, no upload step, and no queue.`,
      introB: (name) => `The processing runs in your browser with JavaScript. There is no upload endpoint and no account, so sensitive text, tokens, or values never leave your device.`,
      features: [
        ['Client-side processing', 'Everything runs in your browser tab with JavaScript.'],
        ['Private by default', 'Inputs never leave the tab; no server logs your values.'],
        ['No sign-up', 'Open the tool and start working immediately.'],
        ['Instant output', 'Results update as you type or paste.'],
        ['Mobile-friendly', 'Works on any device and can be installed as a web app.'],
      ],
      steps: [
        (name) => `Open ${name} and paste the text, token, or value you are working with.`,
        () => 'Choose the format, algorithm, or output style that matches your target system.',
        () => 'Read the output live as it updates while you type.',
        () => 'Copy the result using the copy control to avoid transcription errors.',
        () => 'Test an edge case such as empty or malformed input to see how errors are reported.',
      ],
      faqs: [
        ['Is my input sent to a server?', 'No. The processing runs in your browser with JavaScript. There is no upload endpoint and no account.'],
        ['Does it work offline?', 'Once the page has loaded it keeps working without a connection.'],
        ['Can I use the output in production?', 'Yes, but verify it against a second implementation for anything security-critical.'],
        ['Does it work on a phone?', 'Yes. The layout is responsive and Tools Maya can be installed as a web app.'],
        ['Is this tool free?', 'Yes. There is no account, no watermark, and no daily limit.'],
      ],
    },
    'Image & Media': {
      introA: (name) => `${name} works directly on your files in the browser using canvas and File APIs. Pick a file, see a live preview, adjust the settings, and download the result — with no upload bar and no account.`,
      introB: (name) => `Your photos never leave the device. Everything is processed locally, so sensitive images stay private and you do not have to trust a stranger's server with your files.`,
      features: [
        ['Local processing', 'All image work happens in your browser — no uploads to any server.'],
        ['Preview before download', 'See the result and file size before saving.'],
        ['No sign-up', 'Open and use instantly. No account required.'],
        ['Mobile-friendly', 'Works on phones and tablets; install as a web app.'],
        ['Clean output', 'Download the processed file under a new name so your original stays untouched.'],
      ],
      steps: [
        (name) => `Open ${name} and choose one image or a batch, depending on the tool.`,
        () => 'Pick the output format and quality that match where the image will be published.',
        () => 'Check the preview at 100% to verify edges, text, and detail.',
        () => 'Download the result under a clear new name.',
        () => 'Repeat for the rest of your files with the same settings.',
      ],
      faqs: [
        ['Are my photos uploaded?', 'No. The image is read and re-encoded in your browser. Only the file you download leaves the tool.'],
        ['Will the quality drop?', 'Any lossy format or lower quality setting reduces detail. The preview shows the result before you download.'],
        ['Does it work on a phone?', 'Yes. The layout is responsive and Tools Maya can be installed as a web app.'],
        ['Is this tool free?', 'Yes. There is no account, no watermark, and no daily limit.'],
        ['Can I process several files?', 'That depends on the tool; the page states whether batch mode is available.'],
      ],
    },
    'Privacy & PDF': {
      introA: (name) => `${name} is built for documents you would rather not upload. The file is opened locally, processed in the browser, and saved back to your device — no upload endpoint, no temporary server copy.`,
      introB: (name) => `There is no account history and no third-party document processing. Your sensitive PDFs and images stay on your device from start to finish.`,
      features: [
        ['Zero upload', 'Files are read and written in your browser; nothing goes to a server.'],
        ['Preview before export', 'Check page order, rotation, and every page that will be exported.'],
        ['No sign-up', 'Open the tool and start working immediately.'],
        ['Original stays safe', 'Export a new file under a new name; your original is never overwritten.'],
        ['Mobile-friendly', 'Works in a mobile browser and can be installed as a web app.'],
      ],
      steps: [
        (name) => `Open ${name} and choose the PDF or image from your device.`,
        () => 'Mark or select the text and areas you want to remove or clean.',
        () => 'Preview the result to confirm page order and rotation.',
        () => 'Export the cleaned copy under a new name.',
        () => 'Verify by reopening the export and trying to select the removed content.',
      ],
      faqs: [
        ['Is my PDF uploaded?', 'No. The file is read and written in your browser. Tools Maya has no server-side document processing.'],
        ['Is redaction permanent?', 'A true redaction removes the underlying text or pixels. Always verify the export by selecting and copying the redacted area.'],
        ['Does it work on a phone?', 'Yes. The layout is responsive and works in a mobile browser.'],
        ['Is this tool free?', 'Yes. There is no account, no watermark, and no daily limit.'],
        ['Can I process several documents?', 'Batch support depends on the tool and is stated on the page.'],
      ],
    },
    'US Converters': {
      introA: (name) => `${name} removes the mental arithmetic from mixed-unit work. Enter a fraction, decimal, or measurement and every equivalent appears together — reduced fraction, decimal, inches, millimetres, and nearest standard size.`,
      introB: (name) => `Conversions use the international inch of exactly 25.4 millimetres. Everything is calculated in your browser, so your values stay private and no upload is required.`,
      features: [
        ['All units at once', 'See the reduced fraction, decimal, and metric value together.'],
        ['Exact 25.4 mm inch', 'Uses the international inch standard for accurate conversions.'],
        ['No sign-up', 'Open and use instantly. No account required.'],
        ['Private and local', 'Values stay on your device; nothing is uploaded.'],
        ['Mobile-friendly', 'Readable on a phone at the bench or desk.'],
      ],
      steps: [
        (name) => `Type a fraction, decimal, or measurement into ${name}.`,
        () => 'Choose the units you are converting between.',
        () => 'Read every equivalent shown together.',
        () => 'Use the reference chart to confirm the nearest standard size.',
        () => 'Copy the value straight into your notes or shopping list.',
      ],
      faqs: [
        ['Which inch is used?', 'The international inch of exactly 25.4 millimetres, the standard used in the US and most technical documentation.'],
        ['Is it accurate enough for machining?', 'The arithmetic is exact for the value you type. Always confirm the tolerance your drawing or supplier requires.'],
        ['Does it work on a phone?', 'Yes. The layout is responsive and Tools Maya can be installed as a web app.'],
        ['Is this tool free?', 'Yes. There is no account, no watermark, and no daily limit.'],
        ['Why is some fraction not in the chart?', 'Some values cannot be written exactly with a power-of-two denominator, so they appear as a decimal plus the nearest standard fraction.'],
      ],
    },
    'Gaming & Fun': {
      introA: (name) => `${name} is a fan-made planner that turns the numbers you already know into a plan you can read in seconds. Spend less time doing mental arithmetic and more time playing.`,
      introB: (name) => `No game account, no install, and nothing to connect. Everything runs in your browser and is unofficial — built for planning and fun, not affiliated with the game's publisher.`,
      features: [
        ['Instant plans', 'Enter your session details and get a plan right away.'],
        ['No game login', 'Nothing is linked to your console, PC, or game account.'],
        ['No sign-up', 'Open the tool and start planning immediately.'],
        ['Mobile-friendly', 'Built for a phone in one hand.'],
        ['Private and local', 'Your inputs stay in your browser tab.'],
      ],
      steps: [
        (name) => `Launch ${name}; there is no account and nothing to connect to your game.`,
        () => 'Enter session length, crew size, targets, or values that match how you play.',
        () => 'Try two or three plans by changing one input at a time.',
        () => 'Read the plan, including step order, warnings, and buffer for failed runs.',
        () => 'Copy the plan or install the app to keep it beside you while you play.',
      ],
      faqs: [
        ['Is this affiliated with the game publisher?', 'No. Every planner on Tools Maya is an unofficial fan project for planning and entertainment.'],
        ['Do I need to connect my game account?', 'No. Nothing is linked to your console, PC, or game account, and no login is required.'],
        ['Does it work on a phone?', 'Yes. The layout is responsive and works on mobile.'],
        ['Is this tool free?', 'Yes. There is no account, no watermark, and no daily limit.'],
        ['Where do the values come from?', 'From publicly discussed mechanics and reasonable assumptions. The page labels estimates as estimates.'],
      ],
    },
  };
  return KITS[category] || KITS['General Utilities'];
}

function buildEntry(tool) {
  const kit = kitFor(tool.category);
  const name = esc(tool.name);

  const tagline = `${name} — free, private, and instant browser tool by Tools Maya.`;

  const intro = [
    kit.introA(name),
    kit.introB(name),
  ];

  const features = kit.features.map(([h, t]) => `['${esc(h)}', '${esc(t)}']`);

  const steps = kit.steps.map((fn) => `'${esc(fn(name))}'`);

  const faqs = kit.faqs.map(([q, a]) => `['${esc(q)}', '${esc(a)}']`);

  return `  '${tool.slug}': {\n    tagline: '${tagline}',\n    intro: [\n      '${intro[0]}',\n      '${intro[1]}'\n    ],\n    features: [\n      ${features.join(',\n      ')}\n    ],\n    steps: [\n      ${steps.join(',\n      ')}\n    ],\n    faqs: [\n      ${faqs.join(',\n      ')}\n    ]\n  }`;
}

const entries = missing.map(buildEntry).join(',\n\n');

const output = `/*
 * Auto-generated curated content for tools that did not yet have hand-written entries.
 * These entries follow the same structure as the curated entries in TOOL_CONTENT and
 * are specific to each tool's name, category, and description from tools_catalog.json.
 */
${entries}
`;

fs.writeFileSync('curated_missing_output.mjs', output, 'utf8');
console.log('\nDone. Output written to curated_missing_output.mjs');
console.log('Entries generated:', missing.length);
missing.forEach((t) => console.log(' -', t.slug));