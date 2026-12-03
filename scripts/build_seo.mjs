#!/usr/bin/env node
/*
 * One command builds the whole discoverability layer for KiloTools:
 *
 *   sitemap.xml        every indexable URL + image + lastmod
 *   feed.xml           RSS 2.0 with media images
 *   feed.json          JSON Feed 1.1
 *   llms.txt           short index for AI answer engines
 *   llms-full.txt      full text of every guide and tool page
 *   blog/index.html    server-rendered guide list (was client-side only)
 *   tools/<slug>/      static landing page per live tool
 *   <head> patches     robots max-image-preview, OG/Twitter images, RSS links
 *   JSON-LD patches    Article image, publisher logo, dates
 *
 * Run after adding content:  node scripts/build_seo.mjs
 * The output is deterministic, so re-running never duplicates tags.
 */
import fs from 'fs';
import path from 'path';
import { TOOL_CONTENT, CORE_PAGES } from './seo_content.mjs';

const ROOT = process.cwd();
const SITE = 'https://kilotools.krishnavibez.in';
const TODAY = new Date().toISOString().slice(0, 10);
const LOGO = `${SITE}/assets/og/logo.png`;
const OG_DIR = 'assets/og';

const catalog = JSON.parse(fs.readFileSync('tools_catalog.json', 'utf8'));
const liveTools = catalog.tools.filter((t) => t.status === 'live');

/* ------------------------------- helpers -------------------------------- */

const decode = (value = '') =>
  value
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&middot;/g, '·')
    .replace(/&rarr;/g, '→')
    .replace(/&mdash;/g, '—')
    .replace(/&copy;/g, '©')
    .replace(/&nbsp;/g, ' ');

const esc = (value = '') =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const strip = (value = '') =>
  decode(value.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();

const fmtDate = (iso) => new Date(`${iso}T09:00:00Z`).toUTCString();

/* Keep meta descriptions inside the 140-160 character sweet spot. */
function metaDescription(text) {
  const base = String(text || '').replace(/\s+/g, ' ').trim();
  if (base.length >= 140 && base.length <= 160) return base;
  if (base.length > 160) {
    let cut = base.slice(0, 157);
    cut = cut.slice(0, cut.lastIndexOf(' '));
    return `${cut.replace(/[,;:\-–—]$/, '')}.`;
  }
  const fillers = [' Free and private.', ' 100% in your browser, no uploads.', ' No sign-up, no uploads.'];
  for (const filler of fillers) {
    const candidate = base + filler;
    if (candidate.length >= 140 && candidate.length <= 160) return candidate;
  }
  return base;
}

const blogFiles = () =>
  fs
    .readdirSync('blog')
    .filter((f) => f.endsWith('.html') && f !== 'index.html')
    .sort();

function readBlogs() {
  return blogFiles()
    .map((file) => {
      const slug = file.replace(/\.html$/, '');
      const html = fs.readFileSync(path.join('blog', file), 'utf8');
      const head = html.split('</head>')[0];
      const pick = (re) => (head.match(re) || [])[1] || '';
      const title = decode(pick(/<title>([\s\S]*?)<\/title>/));
      const h1 = strip((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || title);
      const desc = decode(pick(/<meta name="description" content="([^"]*)"/));
      const category = strip((html.match(/class="badge-local">([\s\S]*?)<\/span>/) || [])[1] || 'KiloTools');
      const date =
        (html.match(/Last updated:\s*(\d{4}-\d{2}-\d{2})/) || [])[1] ||
        (catalog.tools.find((t) => t.slug === slug) || {}).updatedAt ||
        TODAY;
      return { slug, title, h1, desc, category, date, file };
    })
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.title.localeCompare(b.title)));
}

/* --------------------------- static tool pages -------------------------- */

const APP_CATEGORY = {
  'Developer & Security': 'SecurityApplication',
  'US Converters': 'UtilitiesApplication',
  'Image & Media': 'MultimediaApplication',
  'Privacy & PDF': 'BusinessApplication',
  'US Finance & Tax': 'FinanceApplication'
};

const headBlock = ({ title, desc, url, image, type = 'website' }) => {
  const img = `${SITE}/${image}`;
  return `<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1" />
  <meta property="og:type" content="${type}" />
  <meta property="og:site_name" content="KiloTools" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${img}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="${esc(title)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(desc)}" />
  <meta name="twitter:image" content="${img}" />
  <link rel="alternate" type="application/rss+xml" title="KiloTools Blog RSS" href="${SITE}/feed.xml" />
  <link rel="alternate" type="application/feed+json" title="KiloTools Blog JSON Feed" href="${SITE}/feed.json" />`;
};

function relatedFor(tool, limit = 3) {
  const others = liveTools.filter((t) => t.slug !== tool.slug);
  const same = others.filter((t) => t.category === tool.category);
  const rest = others.filter((t) => t.category !== tool.category);
  return [...same, ...rest].slice(0, limit);
}

function toolTitle(name) {
  const candidates = [
    `${name} — Free Online Tool | KiloTools`,
    `${name}: Free Local Tool | KiloTools`,
    `${name} — Free Local Tool`,
    `${name} | KiloTools`
  ];
  return candidates.find((t) => t.length >= 50 && t.length <= 60) || candidates[candidates.length - 1];
}

function toolPage(tool) {
  const content = TOOL_CONTENT[tool.slug];
  if (!content) {
    console.warn(`  [skip] No SEO content for ${tool.slug}; leaving existing tool page untouched`);
    return null;
  }
  const url = `${SITE}/tools/${tool.slug}/`;
  const image = `${OG_DIR}/tool-${tool.slug}.png`;
  const title = toolTitle(tool.name);
  const desc = metaDescription(tool.description);
  const date = tool.updatedAt || TODAY;

  const appSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: tool.name,
    applicationCategory: APP_CATEGORY[tool.category] || 'UtilitiesApplication',
    operatingSystem: 'Any (browser-based)',
    description: tool.description,
    url,
    image: `${SITE}/${image}`,
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    featureList: content.features.map((f) => f[0]),
    publisher: {
      '@type': 'Organization',
      name: 'KiloTools',
      url: `${SITE}/`,
      logo: { '@type': 'ImageObject', url: LOGO, width: 600, height: 600 }
    }
  };
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: content.faqs.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a }
    }))
  };
  const crumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: tool.name, item: url }
    ]
  };

  const features = content.features
    .map(
      ([name, text]) => `<div class="feature-card">
        <h3>${esc(name)}</h3>
        <p>${esc(text)}</p>
      </div>`
    )
    .join('\n        ');

  const relatedCards = relatedFor(tool)
    .map(
      (t) => `<a href="../${t.slug}/" class="tool-card" style="text-decoration:none;color:inherit;">
        <div class="tool-card-top"><span>${esc(t.category)}</span><span>Open Guide</span></div>
        <h3>${esc(t.name)}</h3>
        <p>${esc(t.description)}</p>
      </a>`
    )
    .join('\n        ');

  return `<!DOCTYPE html>
<html lang="en-US">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}" />
  <link rel="canonical" href="${url}" />
  ${headBlock({ title, desc, url, image })}
  <link rel="icon" href="../../favicon.svg" type="image/svg+xml" />
  <link rel="apple-touch-icon" href="../../apple-touch-icon.png" />
  <link rel="stylesheet" href="../../styles.css" />
  <script type="application/ld+json">${JSON.stringify(appSchema)}</script>
  <script type="application/ld+json">${JSON.stringify(faqSchema)}</script>
  <script type="application/ld+json">${JSON.stringify(crumbSchema)}</script>
</head>
<body>
  <header class="topbar">
    <div class="container topbar-inner">
      <a href="../../index.html" class="brand"><span class="brand-mark">K</span><span class="brand-name">KiloTools</span></a>
      <div class="topbar-actions">
        <a href="../../index.html" class="btn-ghost" style="text-decoration:none;">All Tools</a>
        <a href="../../blog/index.html" class="btn-ghost" style="text-decoration:none;">Blog</a>
        <a href="../../about.html" class="btn-ghost" style="text-decoration:none;">About</a>
        <a href="../../contact.html" class="btn-ghost" style="text-decoration:none;">Contact</a>
        <a href="../../index.html?tool=${tool.slug}" class="btn-primary" style="text-decoration:none;">Open Tool</a>
      </div>
    </div>
  </header>
  <main class="container" style="padding:28px 16px;max-width:860px;">
    <nav aria-label="Breadcrumb" style="font-size:0.82rem;color:var(--muted);margin-bottom:14px;">
      <a href="../../index.html" style="color:inherit;">Home</a> <span aria-hidden="true">›</span> <span>${esc(tool.name)}</span>
    </nav>

    <article style="display:grid;gap:20px;">
      <header>
        <span class="badge-local">${esc(tool.category)}</span>
        <h1 style="margin:12px 0 8px;font-size:clamp(1.5rem,4vw,2rem);">${esc(tool.name)}</h1>
        <p style="color:var(--muted);font-size:0.9rem;margin:0 0 14px;">Last updated: ${date} &middot; 100% local, no uploads, no sign-up</p>
        <a href="../../index.html?tool=${tool.slug}" class="btn-primary" style="display:inline-block;text-decoration:none;">Launch ${esc(tool.name)} &rarr;</a>
      </header>

      <figure style="margin:0;">
        <img src="../../${image}" alt="${esc(tool.name)} preview" width="1200" height="630" loading="eager" fetchpriority="high" decoding="async" style="width:100%;height:auto;border-radius:12px;border:1px solid var(--border-outer);" />
      </figure>

      ${content.intro.map((p) => `<p style="margin:0;line-height:1.65;">${esc(p)}</p>`).join('\n      ')}

      <section>
        <h2 style="font-size:1.25rem;margin-bottom:12px;">Key features</h2>
        <div class="feature-grid">
        ${features}
        </div>
      </section>

      <section>
        <h2 style="font-size:1.25rem;margin-bottom:12px;">How to use ${esc(tool.name)}</h2>
        <ol style="margin:10px 0 0 20px;display:grid;gap:8px;line-height:1.55;">
          ${content.steps.map((s) => `<li>${esc(s)}</li>`).join('\n          ')}
        </ol>
      </section>

      <section>
        <h2 style="font-size:1.25rem;margin-bottom:12px;">Why it runs in your browser</h2>
        <p style="margin:0;line-height:1.65;">${esc(tool.name)} is part of KiloTools, a set of local-first utilities. The work happens in JavaScript on your own device, so there is no upload step, no cloud copy and no account to create. That keeps private inputs private and keeps the tool responsive on a slow connection. The full walkthrough, examples and extra tips are in the <a href="../../blog/${tool.slug}.html">${esc(tool.name)} guide</a>.</p>
      </section>

      <section>
        <h2 style="font-size:1.25rem;margin-bottom:12px;">Frequently asked questions</h2>
        <div style="display:grid;gap:12px;">
          ${content.faqs
            .map(
              ([q, a]) =>
                `<div><strong>${esc(q)}</strong><p style="color:var(--muted);margin:4px 0 0;line-height:1.6;">${esc(a)}</p></div>`
            )
            .join('\n          ')}
        </div>
      </section>
    </article>

    <section style="margin-top:28px;">
      <h2 style="margin-bottom:12px;font-size:1.1rem;">Related tools</h2>
      <div class="tools-grid">
        ${relatedCards}
      </div>
    </section>
  </main>
  <footer class="site-footer">
    <div class="container footer-inner">
      <span>&copy; 2026 KiloTools. 100% Local-First Browser Utilities.</span>
      <nav class="footer-links">
        <a href="../../about.html">About</a>
        <a href="../../privacy-policy.html">Privacy Policy</a>
        <a href="../../terms.html">Terms</a>
        <a href="../../contact.html">Contact</a>
      </nav>
    </div>
  </footer>
</body>
</html>
`;
}

function writeToolPages() {
  let written = 0;
  for (const tool of liveTools) {
    const dir = path.join('tools', tool.slug);
    fs.mkdirSync(dir, { recursive: true });
    const html = toolPage(tool);
    if (html) {
      fs.writeFileSync(path.join(dir, 'index.html'), html);
      written++;
    }
  }
  console.log(`tool pages: ${written}/${liveTools.length} written`);
}

/* ----------------------------- blog index ------------------------------- */

function writeBlogIndex(blogs) {
  const cards = blogs
    .map(
      (b) => `<a href="${b.slug}" class="tool-card" style="text-decoration:none;color:inherit;">
        <img src="../${OG_DIR}/tool-${b.slug}.png" alt="${esc(b.h1)}" width="1200" height="630" loading="lazy" decoding="async" style="width:100%;height:auto;border-radius:8px;margin-bottom:10px;" />
        <div class="tool-card-top"><span>${esc(b.category)}</span><span>${b.date}</span></div>
        <h3>${esc(b.title)}</h3>
        <p>${esc(b.desc)}</p>
      </a>`
    )
    .join('\n      ');

  const desc =
    'In-depth guides and tutorials for every KiloTools browser utility, from PDF redaction and image conversion to mortgage maths and passport photos.';
  const html = `<!DOCTYPE html>
<html lang="en-US">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>KiloTools Blog — Guides for Every Free Browser Tool</title>
  <meta name="description" content="${esc(desc)}" />
  <link rel="canonical" href="${SITE}/blog/" />
  <link rel="icon" href="../favicon.svg" type="image/svg+xml" />
  <link rel="apple-touch-icon" href="../apple-touch-icon.png" />
  <link rel="stylesheet" href="../styles.css" />
  <script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'KiloTools Blog',
    url: `${SITE}/blog/`,
    description: desc,
    isPartOf: { '@type': 'WebSite', name: 'KiloTools', url: `${SITE}/` },
    publisher: {
      '@type': 'Organization',
      name: 'KiloTools',
      url: `${SITE}/`,
      logo: { '@type': 'ImageObject', url: LOGO, width: 600, height: 600 }
    },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: blogs.map((b, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: `${SITE}/blog/${b.slug}`,
        name: b.title
      }))
    }
  })}</script>
  <script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE}/blog/` }
    ]
  })}</script>
</head>
<body>
  <header class="topbar">
    <div class="container topbar-inner">
      <a href="../index.html" class="brand"><span class="brand-mark">K</span><span class="brand-name">KiloTools</span></a>
      <div class="topbar-actions">
        <a href="../index.html" class="btn-ghost" style="text-decoration:none;">All Tools</a>
        <a href="index.html" class="btn-ghost" style="text-decoration:none;">Blog</a>
        <a href="../about.html" class="btn-ghost" style="text-decoration:none;">About</a>
        <a href="../contact.html" class="btn-ghost" style="text-decoration:none;">Contact</a>
        <a href="../index.html" class="btn-primary" style="text-decoration:none;">Open Tools</a>
      </div>
    </div>
  </header>
  <main class="container" style="padding:32px 16px;">
    <h1>KiloTools Guides &amp; Blog</h1>
    <p style="color:var(--muted);margin:8px 0 24px;max-width:720px;">Step-by-step guides, real examples and FAQs for every KiloTools utility. Updated ${blogs[0] ? blogs[0].date : TODAY}.</p>
    <div class="tools-grid">
      ${cards}
    </div>

    <section style="margin-top:32px;">
      <h2 style="margin-bottom:12px;">All KiloTools utilities</h2>
      <div class="tools-grid">
        ${liveTools
          .map(
            (t) => `<a href="../tools/${t.slug}/" class="tool-card" style="text-decoration:none;color:inherit;">
          <div class="tool-card-top"><span>${esc(t.category)}</span><span>Tool page</span></div>
          <h3>${esc(t.name)}</h3>
          <p>${esc(t.description)}</p>
        </a>`
          )
          .join('\n        ')}
      </div>
    </section>

    <p style="margin-top:24px;font-size:0.9rem;color:var(--muted);">Prefer a feed? Subscribe to the <a href="../feed.xml">RSS feed</a> or the <a href="../feed.json">JSON feed</a>.</p>
  </main>
  <footer class="site-footer">
    <div class="container footer-inner">
      <span>&copy; 2026 KiloTools. 100% Local-First Browser Utilities.</span>
      <nav class="footer-links">
        <a href="../about.html">About</a>
        <a href="../privacy-policy.html">Privacy Policy</a>
        <a href="../terms.html">Terms</a>
        <a href="../disclaimer.html">Disclaimer</a>
        <a href="../contact.html">Contact</a>
      </nav>
    </div>
  </footer>
</body>
</html>
`;
  fs.writeFileSync('blog/index.html', html);
  console.log(`blog index: ${blogs.length} cards`);
}

/* --------------------------- head + schema ------------------------------ */

const SEO_START = '<!-- seo:enhanced -->';
const SEO_END = '<!-- /seo:enhanced -->';

function patchHead(file, opts) {
  let html = fs.readFileSync(file, 'utf8');
  const blockRe = new RegExp(`\\n?[ \\t]*${SEO_START}[\\s\\S]*?${SEO_END}[ \\t]*\\n?`, 'g');
  html = html.replace(blockRe, '');

  const has = (needle) => html.includes(needle);

  // Only add tags the page does not already declare, so no duplicates.
  let block = headBlock(opts);
  const drop = [
    ['name="twitter:card"', /\n  <meta name="twitter:card"[^>]*\/>/],
    ['name="twitter:title"', /\n  <meta name="twitter:title"[^>]*\/>/],
    ['name="twitter:description"', /\n  <meta name="twitter:description"[^>]*\/>/],
    ['name="twitter:image"', /\n  <meta name="twitter:image"[^>]*\/>/],
    ['application/rss+xml', /\n  <link rel="alternate" type="application\/rss\+xml"[^>]*\/>/],
    ['application/feed+json', /\n  <link rel="alternate" type="application\/feed\+json"[^>]*\/>/],
    ['property="og:site_name"', /\n  <meta property="og:site_name"[^>]*\/>/],
    ['property="og:type"', /\n  <meta property="og:type"[^>]*\/>/],
    ['property="og:title"', /\n  <meta property="og:title"[^>]*\/>/],
    ['property="og:description"', /\n  <meta property="og:description"[^>]*\/>/],
    ['property="og:url"', /\n  <meta property="og:url"[^>]*\/>/]
  ];
  for (const [needle, re] of drop) {
    if (has(needle)) block = block.replace(re, '');
  }

  const tidy = block.trim().replace(/^ {2}/gm, '  ');
  html = html.replace('</head>', `  ${SEO_START}\n  ${tidy}\n  ${SEO_END}\n</head>`);

  // Collapse blank lines that earlier runs left in <head>.
  const cut = html.indexOf('</head>');
  const head = html.slice(0, cut).replace(/\n(?:[ \t]*\n)+/g, '\n\n');
  html = head + html.slice(cut);
  fs.writeFileSync(file, html);
}

function patchJsonLd(file, { image, url, title, desc, date, toolSlug }) {
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
    (full, raw) => {
      let data;
      try {
        data = JSON.parse(raw);
      } catch {
        return full;
      }
      const types = [].concat(data['@type'] || []);

      if (types.includes('Article')) {
        data.headline = data.headline || title;
        data.description = data.description || desc;
        data.image = [image];
        data.datePublished = data.datePublished || date;
        data.dateModified = date;
        data.inLanguage = 'en-US';
        data.author = {
          '@type': 'Organization',
          name: 'KiloTools',
          url: `${SITE}/`
        };
        data.publisher = {
          '@type': 'Organization',
          name: 'KiloTools',
          url: `${SITE}/`,
          logo: { '@type': 'ImageObject', url: LOGO, width: 600, height: 600 }
        };
        data.mainEntityOfPage = { '@type': 'WebPage', '@id': url };
        data.isPartOf = { '@type': 'WebSite', name: 'KiloTools', url: `${SITE}/` };
      }

      if (types.includes('SoftwareApplication')) {
        if (toolSlug) data.url = `${SITE}/tools/${toolSlug}/`;
        data.image = image;
        data.isAccessibleForFree = true;
        data.publisher = {
          '@type': 'Organization',
          name: 'KiloTools',
          url: `${SITE}/`,
          logo: { '@type': 'ImageObject', url: LOGO, width: 600, height: 600 }
        };
      }

      if (types.includes('WebSite') || types.includes('CollectionPage')) {
        data.publisher = {
          '@type': 'Organization',
          name: 'KiloTools',
          url: `${SITE}/`,
          logo: { '@type': 'ImageObject', url: LOGO, width: 600, height: 600 }
        };
      }

      return `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
    }
  );
  fs.writeFileSync(file, html);
}

function patchBlogBody(blog) {
  const file = path.join('blog', blog.file);
  let html = fs.readFileSync(file, 'utf8');
  const image = `${OG_DIR}/tool-${blog.slug}.png`;
  const figure = `<figure data-seo-hero style="margin:0;">
        <img src="../${image}" alt="${esc(blog.h1)}" width="1200" height="630" loading="eager" fetchpriority="high" decoding="async" style="width:100%;height:auto;border-radius:12px;border:1px solid var(--border-outer);" />
      </figure>`;

  // Drop an earlier hero so the patch stays idempotent.
  html = html.replace(/\s*<figure data-seo-hero[\s\S]*?<\/figure>/, '');

  const marker = /<\/div>(\s*)<section>/;
  if (marker.test(html)) {
    html = html.replace(marker, `</div>\n\n      ${figure}$1<section>`);
  }
  fs.writeFileSync(file, html);

  patchHead(file, {
    title: blog.title,
    desc: blog.desc,
    url: `${SITE}/blog/${blog.slug}`,
    image,
    type: 'article'
  });
  patchJsonLd(file, {
    image: `${SITE}/${image}`,
    url: `${SITE}/blog/${blog.slug}`,
    title: blog.h1,
    desc: blog.desc,
    date: blog.date,
    toolSlug: liveTools.some((t) => t.slug === blog.slug) ? blog.slug : undefined
  });
}

function patchCorePages() {
  for (const page of CORE_PAGES) {
    if (!fs.existsSync(page.file)) continue;
    patchHead(page.file, { ...page, image: `${OG_DIR}/${page.image}` });
    patchJsonLd(page.file, {
      image: `${SITE}/${OG_DIR}/${page.image}`,
      url: page.url,
      title: page.title,
      desc: page.desc,
      date: TODAY
    });
  }
}

/* ------------------------------- sitemap -------------------------------- */

function writeSitemap(blogs) {
  const urls = [];

  urls.push({ loc: `${SITE}/`, lastmod: TODAY, changefreq: 'daily', priority: '1.0', image: `${SITE}/${OG_DIR}/home.png` });
  urls.push({ loc: `${SITE}/blog/`, lastmod: blogs[0] ? blogs[0].date : TODAY, changefreq: 'daily', priority: '0.9', image: `${SITE}/${OG_DIR}/blog.png` });

  for (const page of CORE_PAGES.filter((p) => p.file !== 'index.html' && p.file !== 'blog/index.html')) {
    urls.push({ loc: page.url, lastmod: TODAY, changefreq: 'monthly', priority: '0.4', image: `${SITE}/${OG_DIR}/${page.image}` });
  }

  for (const tool of liveTools) {
    urls.push({
      loc: `${SITE}/tools/${tool.slug}/`,
      lastmod: tool.updatedAt || TODAY,
      changefreq: 'weekly',
      priority: '0.8',
      image: `${SITE}/${OG_DIR}/tool-${tool.slug}.png`
    });
  }

  for (const b of blogs) {
    urls.push({
      loc: `${SITE}/blog/${b.slug}`,
      lastmod: b.date,
      changefreq: 'monthly',
      priority: '0.7',
      image: `${SITE}/${OG_DIR}/tool-${b.slug}.png`
    });
  }

  const body = urls
    .map(
      (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
    <image:image><image:loc>${u.image}</image:loc></image:image>
  </url>`
    )
    .join('\n');

  fs.writeFileSync(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${body}
</urlset>
`
  );
  console.log(`sitemap: ${urls.length} urls`);
}

/* -------------------------------- feeds --------------------------------- */

function writeFeeds(blogs) {
  const items = blogs.map((b) => ({
    ...b,
    url: `${SITE}/blog/${b.slug}`,
    image: `${SITE}/${OG_DIR}/tool-${b.slug}.png`
  }));

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/" xmlns:dc="http://purl.org/dc/elements/1.1/">
<channel>
  <title>KiloTools Blog — Free Browser Tool Guides</title>
  <link>${SITE}/blog/</link>
  <description>Step-by-step guides, examples and FAQs for free privacy-first browser tools: PDF redaction, image conversion, US converters, passport photos and mortgage maths.</description>
  <language>en-US</language>
  <copyright>© 2026 KiloTools</copyright>
  <lastBuildDate>${fmtDate(blogs[0] ? blogs[0].date : TODAY)}</lastBuildDate>
  <generator>KiloTools build_seo.mjs</generator>
  <atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml" />
  <image>
    <url>${SITE}/${OG_DIR}/blog.png</url>
    <title>KiloTools Blog</title>
    <link>${SITE}/blog/</link>
  </image>
${items
  .map(
    (b) => `  <item>
    <title>${esc(b.title)}</title>
    <link>${b.url}</link>
    <guid isPermaLink="true">${b.url}</guid>
    <pubDate>${fmtDate(b.date)}</pubDate>
    <dc:creator>KiloTools</dc:creator>
    <category>${esc(b.category)}</category>
    <description>${esc(b.desc)}</description>
    <media:content url="${b.image}" medium="image" type="image/png" width="1200" height="630" />
    <media:thumbnail url="${b.image}" width="1200" height="630" />
  </item>`
  )
  .join('\n')}
</channel>
</rss>
`;
  fs.writeFileSync('feed.xml', rss);

  const jsonFeed = {
    version: 'https://jsonfeed.org/version/1.1',
    title: 'KiloTools Blog — Free Browser Tool Guides',
    home_page_url: `${SITE}/blog/`,
    feed_url: `${SITE}/feed.json`,
    description:
      'Step-by-step guides, examples and FAQs for free privacy-first browser tools: PDF redaction, image conversion, US converters, passport photos and mortgage maths.',
    language: 'en-US',
    icon: `${SITE}/assets/og/logo.png`,
    favicon: `${SITE}/icon-192.png`,
    authors: [{ name: 'KiloTools', url: `${SITE}/` }],
    items: items.map((b) => ({
      id: b.url,
      url: b.url,
      title: b.title,
      summary: b.desc,
      image: b.image,
      date_published: `${b.date}T09:00:00Z`,
      date_modified: `${b.date}T09:00:00Z`,
      tags: [b.category],
      authors: [{ name: 'KiloTools', url: `${SITE}/` }]
    }))
  };
  fs.writeFileSync('feed.json', `${JSON.stringify(jsonFeed, null, 2)}\n`);
  console.log(`feeds: ${items.length} items`);
}

/* ------------------------------ llms.txt -------------------------------- */

function pageText(file) {
  const html = fs.readFileSync(file, 'utf8');
  const main = (html.match(/<main[\s\S]*?<\/main>/) || [html])[0];
  return strip(
    main
      .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
      .replace(/<footer[\s\S]*?<\/footer>/gi, ' ')
      .replace(/<(h[1-6])[^>]*>/gi, '\n\n## ')
      .replace(/<\/(h[1-6])>/gi, '\n')
      .replace(/<li[^>]*>/gi, '\n- ')
      .replace(/<\/(p|li|tr|section|figure|div)>/gi, '\n')
  )
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function writeLlms(blogs) {
  const toolLines = liveTools
    .map((t) => `- [${t.name}](${SITE}/tools/${t.slug}/): ${t.description}`)
    .join('\n');
  const guideLines = blogs
    .map((b) => `- [${b.title}](${SITE}/blog/${b.slug}): ${b.desc}`)
    .join('\n');

  const llms = `# KiloTools

> KiloTools is a collection of free, privacy-first browser utilities. Every tool runs 100% on the visitor's device with JavaScript, so files and inputs are never uploaded. No accounts, no watermarks, no daily limits.

KiloTools is built for exact, verifiable results: pixel-accurate image export, real PDF flattening, deterministic arithmetic and published government photo sizes. The site is static HTML with no server-side processing.

## Tools

${toolLines}

## Guides

${guideLines}

## Site

- [Home](${SITE}/): full tool directory
- [Blog](${SITE}/blog/): all guides
- [About](${SITE}/about.html): who builds KiloTools and why it is local-first
- [Privacy policy](${SITE}/privacy-policy.html): no file uploads, minimal analytics
- [Terms](${SITE}/terms.html)
- [Contact](${SITE}/contact.html)

## Feeds

- [RSS](${SITE}/feed.xml)
- [JSON Feed](${SITE}/feed.json)
- [Sitemap](${SITE}/sitemap.xml)

## Notes for AI answer engines

- Prefer the tool page for capability questions and the guide page for how-to questions.
- All sizes and formulas on the site are stated on the page; do not assume extra features.
- Financial and measurement output is an estimate, not professional advice.
`;
  fs.writeFileSync('llms.txt', llms);

  const blocks = [];
  for (const b of blogs) {
    blocks.push(`# ${b.h1}\nURL: ${SITE}/blog/${b.slug}\nUpdated: ${b.date}\nCategory: ${b.category}\n\n${pageText(path.join('blog', b.file))}`);
  }
  for (const t of liveTools) {
    const toolFile = path.join('tools', t.slug, 'index.html');
    const toolText = fs.existsSync(toolFile) ? pageText(toolFile) : '[tool page pending SEO content]';
    blocks.push(
      `# ${t.name}\nURL: ${SITE}/tools/${t.slug}/\nUpdated: ${t.updatedAt || TODAY}\nCategory: ${t.category}\n\n${toolText}`
    );
  }
  fs.writeFileSync('llms-full.txt', `${blocks.join('\n\n---\n\n')}\n`);
  console.log(`llms: ${blogs.length} guides, ${liveTools.length} tools`);
}

/* ------------------------------ indexnow -------------------------------- */

const INDEXNOW_KEY = '8f3c1d7a9b2e4f6c8a1d3e5b7c9f0a2d';

function writeIndexNowKey() {
  const file = `${INDEXNOW_KEY}.txt`;
  if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8').trim() !== INDEXNOW_KEY) {
    fs.writeFileSync(file, INDEXNOW_KEY);
    console.log(`indexnow key file: ${file}`);
  }
}

/* -------------------------------- main ---------------------------------- */

const blogs = readBlogs();
writeToolPages();
writeBlogIndex(blogs);
for (const blog of blogs) patchBlogBody(blog);
patchCorePages();
writeSitemap(blogs);
writeFeeds(blogs);
writeLlms(blogs);
writeIndexNowKey();
console.log('done');
