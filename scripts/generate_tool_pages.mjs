/*
 * Builds one indexable landing page per tool: /tools/<slug>
 *
 * Why this exists: tools open through /?tool=<slug>, a single URL the search
 * engines cannot rank for 110 different queries. Each tool now has its own
 * canonical page with unique copy, screenshots, FAQ schema and internal links,
 * while the live tool still runs from the home page.
 *
 * Run: node scripts/generate_tool_pages.mjs
 * build_seo.mjs imports this file, so every build keeps the pages in sync.
 */
import fs from 'fs';
import path from 'path';
import { buildContent, landingTitle, metaFor } from './tool_content.mjs';

const SITE = 'https://toolsmaya.com';
const GA_ID = 'G-92DVV1X949';

const catalog = JSON.parse(fs.readFileSync('tools_catalog.json', 'utf8'));
const liveTools = catalog.tools.filter((t) => t.status === 'live');

const esc = (v = '') =>
  String(v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const jsonld = (data) =>
  `<script type="application/ld+json">${JSON.stringify(data)}</script>`;

const CAT_COLORS = {
  'Developer & Security': ['#6366f1', '#8b5cf6'],
  'US Converters': ['#f59e0b', '#f97316'],
  'Image & Media': ['#ec4899', '#f43f5e'],
  'Privacy & PDF': ['#10b981', '#06b6d4'],
  'US Finance & Tax': ['#3b82f6', '#06b6d4'],
  'General Utilities': ['#8b5cf6', '#ec4899'],
  'Gaming & Fun': ['#f43f5e', '#8b5cf6'],
  'Social Media & Creators': ['#fb7185', '#f43f5e'],
  'Freelancers & Agencies': ['#14b8a6', '#22c55e'],
  'Accounting & Bookkeeping': ['#0ea5e9', '#6366f1'],
  'Invoice & Billing': ['#f59e0b', '#ef4444'],
  'HR & Payroll': ['#6366f1', '#a855f7'],
  'Real Estate & Property': ['#0891b2', '#22c55e'],
  'Home & Interior': ['#84cc16', '#14b8a6'],
  'Construction & Renovation': ['#f97316', '#facc15']
};

function relatedFor(tool, count = 4) {
  const others = liveTools.filter((t) => t.slug !== tool.slug);
  const same = others.filter((t) => t.category === tool.category);
  const rest = others.filter((t) => t.category !== tool.category);
  return [...same, ...rest].slice(0, count);
}

function relatedCards(tool, items) {
  return items
    .map((t) => {
      const [c1, c2] = CAT_COLORS[t.category] || ['#6366f1', '#ec4899'];
      return `      <a href="/?tool=${t.slug}" class="tool-card" style="text-decoration:none;color:inherit;--cat-color:${c1};--cat-color-2:${c2};">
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
    .join('\n');
}

function pageHtml(tool) {
  const c = buildContent(tool);
  const title = landingTitle(tool);
  const desc = metaFor(tool);
  const url = `${SITE}/tools/${tool.slug}`;
  const image = `${SITE}/assets/og/tool-${tool.slug}.png`;
  const [c1, c2] = CAT_COLORS[tool.category] || ['#6366f1', '#ec4899'];
  const related = relatedFor(tool, 4);

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: tool.name,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any (browser-based)',
      description: tool.description,
      url,
      image,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      isAccessibleForFree: true,
      featureList: (tool.features || []).slice(0, 8),
      publisher: {
        '@type': 'Organization',
        name: 'Tools Maya',
        url: `${SITE}/`,
        logo: { '@type': 'ImageObject', url: `${SITE}/assets/og/logo.png`, width: 600, height: 600 }
      }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'Tools', item: `${SITE}/tools/` },
        { '@type': 'ListItem', position: 3, name: tool.name, item: url }
      ]
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: c.faqs.slice(0, 4).map(([q, a]) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a }
      }))
    }
  ]
    .map(jsonld)
    .join('\n  ');

  const featureCards = c.features
    .slice(0, 6)
    .map(
      ([h, t]) => `<div class="tool-workspace" style="padding:14px 16px;">
          <strong style="display:block;margin-bottom:4px;">${esc(h)}</strong>
          <span style="color:var(--muted);font-size:0.9rem;">${esc(t)}</span>
        </div>`
    )
    .join('\n        ');

  const stepItems = c.steps
    .slice(0, 4)
    .map(
      ([h, t], i) => `<li><strong>${esc(h === `Step ${i + 1}` ? h : `${i + 1}. ${h}`)}</strong> — ${esc(t)}</li>`
    )
    .join('\n          ');

  const faqHtml = c.faqs
    .slice(0, 4)
    .map(
      ([q, a]) => `<div style="border-top:1px solid var(--border-outer);padding-top:12px;">
            <strong>${esc(q)}</strong>
            <p style="color:var(--muted);margin-top:4px;">${esc(a)}</p>
          </div>`
    )
    .join('\n          ');

  return `<!DOCTYPE html>
<html lang="en-US">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}" />
  <link rel="canonical" href="${url}" />
  <meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Tools Maya" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${image}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(desc)}" />
  <meta name="twitter:image" content="${image}" />
  <meta name="theme-color" content="#0f172a" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  <link rel="manifest" href="/manifest.webmanifest" />
  <link rel="stylesheet" href="/styles.css?v=20261206e" />
  <link rel="alternate" type="application/rss+xml" title="Tools Maya Blog RSS" href="${SITE}/feed.xml" />
  ${schema}
  <script src="/assets/analytics.js" defer></script>
</head>
<body>
  <header class="topbar">
    <div class="container topbar-inner">
      <a href="/" class="brand"><img src="/Logo/logo.png" alt="Logo" class="brand-logo" /><span class="brand-name">Tools Maya</span></a>
      <div class="topbar-actions">
        <a href="/tools/" class="btn-ghost" style="text-decoration:none;">All Tools</a>
        <a href="/blog/" class="btn-ghost" style="text-decoration:none;">Guides</a>
        <a href="/about" class="btn-ghost" style="text-decoration:none;">About</a>
        <a href="/?tool=${tool.slug}" class="btn-primary" style="text-decoration:none;">Open Tool</a>
      </div>
    </div>
  </header>

  <main class="container" style="padding:26px 16px 40px;max-width:900px;">
    <nav aria-label="Breadcrumb" style="font-size:0.82rem;color:var(--muted);margin-bottom:10px;">
      <a href="/" style="color:inherit;">Home</a> / <a href="/tools/" style="color:inherit;">Tools</a> / <span>${esc(tool.name)}</span>
    </nav>

    <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-bottom:6px;">
      <span class="cat-tab active" style="--cat-color:${c1};--cat-color-2:${c2};display:inline-block;">${esc(tool.category)}</span>
      <span style="color:var(--muted);font-size:0.85rem;">Free · No sign-up · Runs in your browser</span>
    </div>

    <h1 style="margin:6px 0 8px;font-size:1.9rem;line-height:1.2;">${esc(tool.name)}</h1>
    <p style="color:var(--muted);font-size:1rem;margin:0 0 16px;">${esc(c.tagline)}</p>

    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:20px;">
      <a href="/?tool=${tool.slug}" class="btn-primary" style="text-decoration:none;">Open ${esc(tool.name)} &rarr;</a>
      <a href="/blog/${tool.slug}" class="btn-ghost" style="text-decoration:none;">Read the full guide</a>
    </div>

    <figure style="margin:0 0 22px;">
      <img src="${image}" alt="${esc(tool.name)} — Tools Maya" width="1200" height="630" loading="eager" fetchpriority="high" decoding="async" style="width:100%;height:auto;border-radius:12px;border:1px solid var(--border-outer);" />
    </figure>

    <section>
      <h2 style="font-size:1.2rem;margin-bottom:8px;">What ${esc(tool.name)} does</h2>
      ${c.intro.map((p) => `<p style="margin:0 0 10px;">${esc(p)}</p>`).join('\n      ')}
    </section>

    <section style="margin-top:24px;">
      <h2 style="font-size:1.2rem;margin-bottom:10px;">Key features</h2>
      <div style="display:grid;gap:10px;">
        ${featureCards}
      </div>
    </section>

    <section style="margin-top:24px;">
      <h2 style="font-size:1.2rem;margin-bottom:8px;">How to use it</h2>
      <ol style="margin:0 0 0 20px;display:grid;gap:8px;">
          ${stepItems}
      </ol>
    </section>

    <section style="margin-top:24px;">
      <h2 style="font-size:1.2rem;margin-bottom:8px;">Example</h2>
      <p style="margin:0 0 10px;">${esc(c.exampleIntro)}</p>
      <div style="overflow-x:auto;border:1px solid var(--border-outer);border-radius:10px;">
        <table style="width:100%;border-collapse:collapse;font-size:0.9rem;">
          <thead>
            <tr>${c.sample.headers.map((h) => `<th style="text-align:left;padding:10px 12px;border-bottom:1px solid var(--border-outer);">${esc(h)}</th>`).join('')}</tr>
          </thead>
          <tbody>
            ${c.sample.rows
              .map(
                (r) => `<tr>${r.map((cell) => `<td style="padding:10px 12px;border-bottom:1px solid var(--border-outer);vertical-align:top;">${esc(cell)}</td>`).join('')}</tr>`
              )
              .join('\n            ')}
          </tbody>
        </table>
      </div>
      <p style="color:var(--muted);font-size:0.85rem;margin-top:8px;">${esc(c.exampleNote)}</p>
    </section>

    <section style="margin-top:24px;">
      <h2 style="font-size:1.2rem;margin-bottom:8px;">Real-life example</h2>
      <p style="margin:0 0 10px;"><strong>${esc(c.caseStudy.title)}</strong></p>
      <p style="margin:0 0 10px;">${esc(c.caseStudy.scenario)}</p>
      <p style="margin:0 0 10px;"><strong>Result:</strong> ${esc(c.caseStudy.result)}</p>
    </section>

    <section style="margin-top:24px;">
      <h2 style="font-size:1.2rem;margin-bottom:8px;">Frequently asked questions</h2>
      <div style="display:grid;gap:12px;">
          ${faqHtml}
      </div>
      <p style="margin-top:12px;"><a href="/blog/${tool.slug}">Read the complete ${esc(tool.name)} guide, with worked examples and tips &rarr;</a></p>
    </section>

    <section style="margin-top:30px;">
      <h2 style="font-size:1.2rem;margin-bottom:12px;">Related tools</h2>
      <div class="tools-grid">
${relatedCards(tool, related)}
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <span>&copy; 2026 Tools Maya. 100% local-first browser utilities.</span>
      <nav class="footer-links">
        <a href="/tools/">All tools</a>
        <a href="/blog/">Guides</a>
        <a href="/about">About</a>
        <a href="/privacy-policy">Privacy</a>
        <a href="/contact">Contact</a>
      </nav>
    </div>
  </footer>
</body>
</html>
`;
}

function indexHtml() {
  const byCategory = new Map();
  for (const t of liveTools) {
    if (!byCategory.has(t.category)) byCategory.set(t.category, []);
    byCategory.get(t.category).push(t);
  }
  const sections = [...byCategory.entries()]
    .map(
      ([cat, tools]) => `    <section style="margin-top:26px;">
      <h2 style="font-size:1.15rem;margin-bottom:10px;">${esc(cat)} <span style="color:var(--muted);font-weight:400;font-size:0.9rem;">(${tools.length})</span></h2>
      <ul style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px 18px;margin:0;padding:0;list-style:none;">
${tools
  .map(
    (t) => `        <li><a href="/?tool=${t.slug}" style="display:block;padding:8px 0;border-bottom:1px solid var(--border-outer);">${esc(t.name)}</a></li>`
  )
  .join('\n')}
      </ul>
    </section>`
    )
    .join('\n');

  const desc =
    'Every free Tools Maya utility: PDF and image tools, US finance and tax calculators, converters, developer utilities and GTA 6 planners. No uploads, no sign-up.';

  return `<!DOCTYPE html>
<html lang="en-US">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>All Free Tools — PDF, Image, Finance &amp; Dev | Tools Maya</title>
  <meta name="description" content="${desc}" />
  <link rel="canonical" href="${SITE}/tools/" />
  <meta name="robots" content="index,follow,max-image-preview:large" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Tools Maya" />
  <meta property="og:title" content="All Free Tools — PDF, Image, Finance &amp; Dev | Tools Maya" />
  <meta property="og:description" content="${desc}" />
  <meta property="og:url" content="${SITE}/tools/" />
  <meta property="og:image" content="${SITE}/assets/og/home.png" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="stylesheet" href="/styles.css?v=20261206e" />
  <script src="/assets/analytics.js" defer></script>
  <script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'All Tools Maya tools',
    url: `${SITE}/tools/`,
    description: desc,
    isPartOf: { '@type': 'WebSite', name: 'Tools Maya', url: `${SITE}/` }
  })}</script>
</head>
<body>
  <header class="topbar">
    <div class="container topbar-inner">
      <a href="/" class="brand"><img src="/Logo/logo.png" alt="Logo" class="brand-logo" /><span class="brand-name">Tools Maya</span></a>
      <div class="topbar-actions">
        <a href="/tools/" class="btn-ghost" style="text-decoration:none;">All Tools</a>
        <a href="/blog/" class="btn-ghost" style="text-decoration:none;">Guides</a>
        <a href="/about" class="btn-ghost" style="text-decoration:none;">About</a>
      </div>
    </div>
  </header>
  <main class="container" style="padding:28px 16px 40px;max-width:960px;">
    <h1 style="font-size:1.9rem;margin:0 0 8px;">Every Tools Maya tool, in one place</h1>
    <p style="color:var(--muted);max-width:70ch;">Free browser utilities for PDFs, images, US finance and tax, unit conversion, developer work and GTA 6 planning. Every tool runs on your own device, with no uploads and no account.</p>
${sections}
  </main>
  <footer class="site-footer">
    <div class="container footer-inner">
      <span>&copy; 2026 Tools Maya.</span>
      <nav class="footer-links"><a href="/">Home</a><a href="/blog/">Guides</a><a href="/about">About</a></nav>
    </div>
  </footer>
</body>
</html>
`;
}

fs.mkdirSync('tools', { recursive: true });
let count = 0;
for (const tool of liveTools) {
  fs.writeFileSync(path.join('tools', `${tool.slug}.html`), pageHtml(tool), 'utf8');
  count += 1;
}
fs.writeFileSync(path.join('tools', 'index.html'), indexHtml(), 'utf8');
console.log(`tool pages: ${count} + tools/index.html`);
