import fs from 'fs';
import path from 'path';
import { buildContent, kitFor } from './tool_content.mjs';

/*
 * Builds the long-form guide for every live tool: /blog/<slug>
 *
 * Each guide is 1200+ words with a real worked example, a comparison table,
 * feature explanations, tips, privacy notes and a seven-question FAQ. Copy is
 * composed from the tool's own catalog entry (description + features) and the
 * hand-written entries in seo_content.mjs, so pages stay specific to the tool.
 *
 * Rebuild one guide:  node scripts/generate_blogs.mjs --slug=<slug> --force
 * Rebuild all:        node scripts/generate_blogs.mjs --force
 */
const catalog = JSON.parse(fs.readFileSync('tools_catalog.json', 'utf8'));
const blogDir = path.resolve('blog');
if (!fs.existsSync(blogDir)) fs.mkdirSync(blogDir, { recursive: true });

const liveTools = catalog.tools.filter((t) => t.status === 'live');
const today = new Date().toISOString().split('T')[0];

const slugFlag = process.argv.find((arg) => arg.startsWith('--slug='));
const targetSlug = slugFlag ? slugFlag.slice('--slug='.length) : null;
const force = process.argv.includes('--force');
const targetTools = targetSlug ? liveTools.filter((t) => t.slug === targetSlug) : liveTools;
if (targetSlug && targetTools.length === 0) {
  console.error(`No live tool with slug "${targetSlug}" in tools_catalog.json`);
  process.exit(1);
}

const esc = (v = '') =>
  String(v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const SITE = 'https://toolsmaya.com';

function makeTitle(name) {
  const short = name.replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
  const candidates = [
    `${name}: Free Tool, Examples, Tips & FAQ`,
    `${name} Guide: Free Tool, Examples, Tips & FAQ`,
    `${name}: Free Tool, Examples & FAQ`,
    `${name} — How to Use It Free (No Upload)`,
    `${name} Guide — Free, Private, No Sign-Up`,
    `${short}: Free Tool, Examples, Tips & FAQ`,
    `${short} Guide: Free Tool, Examples, Tips & FAQ`,
    `${short}: Free Tool, Examples & FAQ`,
    `${short} Guide — Free, Private, No Sign-Up`,
    `${short} Guide | Tools Maya`,
    `${name} Guide | Tools Maya`
  ];
  for (const t of candidates) if (t.length >= 50 && t.length <= 60) return t;
  for (const t of candidates) if (t.length <= 60) return t;
  let cut = candidates[candidates.length - 1].slice(0, 60);
  cut = cut.slice(0, cut.lastIndexOf(' '));
  return cut;
}

function makeDescription(tool) {
  const base = `Guide: ${String(tool.description || '')
    .replace(/\s+/g, ' ')
    .replace(/&/g, 'and')
    .replace(/"/g, '')
    .trim()}`;
  const fillers = [
    ' Free, private and instant.',
    ' No sign-up, no uploads.',
    ' Runs 100% in your browser.',
    ' Free browser tool with no account.',
    ' Free online tool, no uploads.'
  ];
  if (base.length >= 140 && base.length <= 158) return base;
  let out = base;
  for (const f of fillers) {
    if (out.length >= 140) break;
    out += f;
  }
  if (out.length > 158) {
    let cut = out.slice(0, 157);
    cut = cut.slice(0, cut.lastIndexOf(' '));
    return `${cut.replace(/[,;:\-–—]$/, '')}.`;
  }
  if (out.length >= 140) return out;
  out += ' Open it and get the answer instantly.';
  return out.length <= 158 ? out : `${out.slice(0, 157).trim()}.`;
}

const CAT_COLORS = {
  'Developer & Security': ['#6366f1', '#8b5cf6'],
  'US Converters': ['#f59e0b', '#f97316'],
  'Image & Media': ['#ec4899', '#f43f5e'],
  'Privacy & PDF': ['#10b981', '#06b6d4'],
  'US Finance & Tax': ['#3b82f6', '#06b6d4'],
  'General Utilities': ['#8b5cf6', '#ec4899'],
  'Gaming & Fun': ['#f43f5e', '#8b5cf6'],
  'Freelancers & Agencies': ['#14b8a6', '#22c55e'],
  'Accounting & Bookkeeping': ['#0ea5e9', '#6366f1'],
  'Invoice & Billing': ['#f59e0b', '#ef4444'],
  'HR & Payroll': ['#6366f1', '#a855f7'],
  'Real Estate & Property': ['#0891b2', '#22c55e'],
  'Home & Interior': ['#84cc16', '#14b8a6'],
  'Construction & Renovation': ['#f97316', '#facc15']
};

for (const tool of targetTools) {
  const outPath = path.join(blogDir, `${tool.slug}.html`);
  const needsUpdate =
    force || !fs.existsSync(outPath) || tool.updatedAt === today;
  if (!needsUpdate) continue;

  const c = buildContent(tool);
  const kit = kitFor(tool);
  const title = makeTitle(tool.name);
  const description = makeDescription(tool);

  const related = (() => {
    const others = liveTools.filter((t) => t.slug !== tool.slug);
    const same = others.filter((t) => t.category === tool.category);
    const rest = others.filter((t) => t.category !== tool.category);
    return [...same, ...rest].slice(0, 4);
  })();

  const relatedToolsHtml = related
    .map((t) => {
      const [c1, c2] = CAT_COLORS[t.category] || ['#6366f1', '#ec4899'];
      return `
    <a href="/?tool=${t.slug}" class="tool-card" style="text-decoration:none;color:inherit;--cat-color:${c1};--cat-color-2:${c2};">
      <div class="tool-card-top">
        <span style="display:inline-flex;align-items:center;gap:8px;">
          <span class="tool-icon-badge">${t.icon || ''}</span>
          <span>${esc(t.category)}</span>
        </span>
        <span class="badge-local">Ready</span>
      </div>
      <h3>${esc(t.name)}</h3>
      <p>${esc(t.description)}</p>
      <div class="use-tool-btn"><span>View tool</span><span class="use-tool-arrow">&rarr;</span></div>
    </a>`;
    })
    .join('');

  const relatedBlogsHtml = related
    .map((t) => {
      const [c1, c2] = CAT_COLORS[t.category] || ['#6366f1', '#ec4899'];
      return `
    <a href="/blog/${t.slug}" class="tool-card" style="text-decoration:none;color:inherit;--cat-color:${c1};--cat-color-2:${c2};padding:0;overflow:hidden;display:flex;flex-direction:column;">
      <div style="width:100%;aspect-ratio:1200/630;overflow:hidden;background:#0f172a;border-bottom:1px solid var(--border-outer);">
        <img src="../assets/og/tool-${t.slug}.png" alt="${esc(t.name)}" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block;" data-hide-on-error />
      </div>
      <div style="padding:16px;display:flex;flex-direction:column;gap:8px;flex:1;">
        <div><span class="cat-tab active" style="--cat-color:${c1};--cat-color-2:${c2};font-size:0.75rem;padding:4px 10px;display:inline-block;">${esc(t.category)}</span></div>
        <h3 style="margin:2px 0;font-size:1.08rem;">${esc(t.name)}</h3>
        <p style="color:var(--muted);font-size:0.85rem;margin-bottom:8px;flex:1;">${esc(t.description)}</p>
        <span class="btn-primary" style="display:inline-flex;align-items:center;justify-content:space-between;margin-top:auto;"><span>Read Guide</span><span>&rarr;</span></span>
      </div>
    </a>`;
    })
    .join('');

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: c.faqs.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a }
    }))
  };

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: `${tool.name}: Complete Guide, Benefits & Best Practices`,
    image: [`${SITE}/assets/og/tool-${tool.slug}.png`],
    datePublished: tool.updatedAt || today,
    dateModified: today,
    inLanguage: 'en-US',
    author: { '@type': 'Organization', name: 'Tools Maya', url: `${SITE}/` },
    publisher: {
      '@type': 'Organization',
      name: 'Tools Maya',
      url: `${SITE}/`,
      logo: { '@type': 'ImageObject', url: `${SITE}/assets/og/logo.png`, width: 600, height: 600 }
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE}/blog/${tool.slug}` }
  };

  const appSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: tool.name,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any (browser-based)',
    description: tool.description,
    url: `${SITE}/?tool=${tool.slug}`,
    image: `${SITE}/assets/og/tool-${tool.slug}.png`,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    isAccessibleForFree: true
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE}/blog/` },
      { '@type': 'ListItem', position: 3, name: tool.name, item: `${SITE}/blog/${tool.slug}` }
    ]
  };

  const featuresHtml = c.features
    .map(
      ([h, t]) =>
        `<li><strong>${esc(h)}</strong>${t && t !== h ? ` — ${esc(t)}` : ''}</li>`
    )
    .join('\n          ');

  const stepsHtml = c.steps
    .map(
      ([h, t]) =>
        `<li><strong>${esc(h)}</strong> ${esc(t)}</li>`
    )
    .join('\n          ');

  const tipsHtml = c.tips.map((t) => `<li>${esc(t)}</li>`).join('\n          ');

  const faqsHtml = c.faqs
    .map(
      ([q, a]) =>
        `<div style="border-top:1px solid var(--border-outer);padding-top:12px;"><strong>${esc(q)}</strong><p style="color:var(--muted);margin-top:4px;">${esc(a)}</p></div>`
    )
    .join('\n          ');

  const sampleRow = (row) =>
    `<tr>${row
      .map(
        (cell) =>
          `<td style="padding:10px 12px;border-bottom:1px solid var(--border-outer);vertical-align:top;">${esc(cell)}</td>`
      )
      .join('')}</tr>`;

  const html = `<!DOCTYPE html>
<html lang="en-US">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <link rel="canonical" href="${SITE}/blog/${tool.slug}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:type" content="article" />
  <meta property="og:url" content="${SITE}/blog/${tool.slug}" />
  <link rel="icon" href="../favicon.svg" type="image/svg+xml" />
  <link rel="apple-touch-icon" href="../apple-touch-icon.png" />
  <link rel="stylesheet" href="../styles.css" />
  <script type="application/ld+json">${JSON.stringify(articleSchema)}</script>
  <script type="application/ld+json">${JSON.stringify(faqSchema)}</script>
  <script type="application/ld+json">${JSON.stringify(appSchema)}</script>
  <script type="application/ld+json">${JSON.stringify(breadcrumbSchema)}</script>
  <style>
    @media (max-width: 768px) {
      article, .tool-workspace, main.container {
        overflow-x: hidden !important;
        max-width: 100% !important;
        width: 100% !important;
      }
      .tools-grid {
        grid-template-columns: 1fr !important;
        gap: 10px !important;
      }
      table {
        max-width: 100% !important;
        overflow-x: auto !important;
        display: block !important;
      }
      table th, table td {
        white-space: normal !important;
        word-break: break-word !important;
      }
      img, svg, video, iframe {
        max-width: 100% !important;
        height: auto !important;
      }
      pre, code {
        max-width: 100% !important;
        overflow-x: auto !important;
      }
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="container topbar-inner">
      <a href="../" class="brand"><img src="../Logo/logo.png" alt="Logo" class="brand-logo" /><span class="brand-name">Tools Maya</span></a>
      <div class="topbar-actions">
        <a href="../" class="btn-ghost" style="text-decoration:none;">All Tools</a>
        <a href="./" class="btn-ghost" style="text-decoration:none;">Guides</a>
        <a href="../about.html" class="btn-ghost" style="text-decoration:none;">About</a>
      </div>
    </div>
  </header>
  <main class="container" style="padding:24px 16px;">
    <article class="tool-workspace" style="display:grid;gap:18px;">
      <div>
        <span class="badge-local">${esc(tool.category)}</span>
        <h1 style="margin:12px 0 6px;font-size:1.8rem;">${esc(tool.name)}: Complete Guide, Benefits &amp; Best Practices</h1>
        <p style="color:var(--muted);font-size:0.9rem;margin-bottom:14px;">Last updated: ${c.updated} &middot; 100% local-first browser utility</p>
        <a href="../?tool=${tool.slug}" class="btn-primary" style="display:inline-block;text-decoration:none;" data-open-tool="${tool.slug}">Open ${esc(tool.name)} &rarr;</a>
      </div>

      <section>
        <h2>1. What does ${esc(tool.name)} do?</h2>
        ${c.intro.map((p) => `<p style="margin:8px 0 0;">${esc(p)}</p>`).join('\n        ')}
        <p style="margin:10px 0 0;"><strong>In one line:</strong> ${esc(c.tagline)}</p>
      </section>

      <section>
        <h2>2. Who is it for?</h2>
        <ul style="margin:10px 0 0 20px;display:grid;gap:8px;">
          ${c.audience.map((a) => `<li>${esc(a)}</li>`).join('\n          ')}
        </ul>
      </section>

      <section>
        <h2>3. How to use ${esc(tool.name)}, step by step</h2>
        <ol style="margin:10px 0 0 20px;display:grid;gap:8px;">
          ${stepsHtml}
        </ol>
      </section>

      <section>
        <h2>4. A realistic example</h2>
        <p style="margin:8px 0 10px;">${esc(c.exampleIntro)}</p>
        <div style="overflow-x:auto;border:1px solid var(--border-outer);border-radius:10px;">
          <table style="width:100%;border-collapse:collapse;font-size:0.9rem;">
            <thead><tr>${c.sample.headers
              .map((h) => `<th style="text-align:left;padding:10px 12px;border-bottom:1px solid var(--border-outer);">${esc(h)}</th>`)
              .join('')}</tr></thead>
            <tbody>
            ${c.sample.rows.map(sampleRow).join('\n            ')}
            </tbody>
          </table>
        </div>
        <p style="color:var(--muted);font-size:0.85rem;margin-top:8px;">${esc(c.exampleNote)}</p>
      </section>

      <section>
        <h2>5. How ${esc(tool.name)} compares</h2>
        <div style="overflow-x:auto;border:1px solid var(--border-outer);border-radius:10px;margin-top:10px;">
          <table style="width:100%;border-collapse:collapse;font-size:0.9rem;">
            <thead><tr>${c.comparison[0]
              .map((h) => `<th style="text-align:left;padding:10px 12px;border-bottom:1px solid var(--border-outer);">${esc(h)}</th>`)
              .join('')}</tr></thead>
            <tbody>
            ${c.comparison.slice(1).map(sampleRow).join('\n            ')}
            </tbody>
          </table>
        </div>
        <p style="margin-top:10px;">The practical difference is not only price. Ad-funded tool sites have to move files through a server to show ads next to a result, while a spreadsheet leaves the formulas to you. ${esc(tool.name)} keeps the calculation in the tab, shows its working, and lets you repeat the task as often as you need.</p>
      </section>

      <section>
        <h2>6. Key features of ${esc(tool.name)}</h2>
        <ul style="margin:10px 0 0 20px;display:grid;gap:8px;">
          ${featuresHtml}
        </ul>
        <p style="margin-top:10px;">Everything above works without an account. Where a tool needs an optional external service — for example an AI tool that uses your own API key — the page says so before you use it, and the key stays in your browser.</p>
      </section>

      <section>
        <h2>7. Tips and common mistakes</h2>
        <ul style="margin:10px 0 0 20px;display:grid;gap:8px;">
          ${tipsHtml}
        </ul>
      </section>

      <section>
        <h2>8. Privacy and offline behaviour</h2>
        <p style="margin:8px 0 0;">${esc(c.privacy)}</p>
        <p style="margin:8px 0 0;">${esc(kit.exampleNote)}</p>
      </section>

      <section>
        <h2>9. Quick pre-flight checklist</h2>
        <ul style="margin:10px 0 0 20px;display:grid;gap:8px;">
          <li>Decide the exact number, file or answer you need before you start, so you know when the job is done.</li>
          <li>Keep the original file, statement or screenshot untouched until you have checked the output.</li>
          <li>Check units, dates and currency on every field; most wrong answers come from one mismatched unit.</li>
          <li>Run the same case twice with one value changed, and confirm the result moves in the direction you expect.</li>
          <li>Copy or save the result somewhere you will find it again, including the date you ran it.</li>
        </ul>
      </section>

      <section>
        <h2>10. Frequently asked questions</h2>
        <div style="display:grid;gap:12px;margin-top:10px;">
          ${faqsHtml}
        </div>
      </section>
    </article>

    <section style="margin-top:28px;">
      <h2 style="margin-bottom:12px;font-size:1.15rem;">Related tools</h2>
      <div class="tools-grid">${relatedToolsHtml}</div>
    </section>

    <section style="margin-top:24px;">
      <h2 style="margin-bottom:12px;font-size:1.15rem;">Related guides</h2>
      <div class="tools-grid">${relatedBlogsHtml}</div>
    </section>
  </main>
  <footer class="site-footer">
    <div class="container footer-inner">
      <span>&copy; 2026 Tools Maya. 100% local-first browser utilities.</span>
      <nav class="footer-links">
        <a href="../tools/">All tools</a>
        <a href="./">Guides</a>
        <a href="../about.html">About</a>
        <a href="../privacy-policy.html">Privacy Policy</a>
        <a href="../terms.html">Terms</a>
        <a href="../contact.html">Contact</a>
      </nav>
    </div>
  </footer>
  <script src="../blog.js" defer></script>
</body>
</html>`;

  fs.writeFileSync(outPath, html, 'utf8');
  console.log(`Generated/Updated blog: blog/${tool.slug}.html`);
}

// Keep sitemap, feeds, static tool pages and head tags in sync after content changes.
await import('./build_seo.mjs');
