#!/usr/bin/env node
/*
 * One command builds the whole discoverability layer for Tools Maya:
 *
 *   sitemap.xml        every indexable URL + image + lastmod
 *   feed.xml           RSS 2.0 with media images
 *   feed.json          JSON Feed 1.1
 *   llms.txt           short index for AI answer engines
 *   llms-full.txt      full text of every guide in /blog/
 *   blog/index.html    server-rendered guide list (was client-side only)
 *   <head> patches     robots max-image-preview, OG/Twitter images, RSS links
 *   JSON-LD patches    Article image, publisher logo, dates
 *
 * Run after adding content:  node scripts/build_seo.mjs
 * The output is deterministic, so re-running never duplicates tags.
 */
import fs from 'fs';
import path from 'path';
import { CORE_PAGES } from './seo_content.mjs';

const ROOT = process.cwd();
const SITE = 'https://toolsmaya.com';
// Blog-only architecture: guides live in /blog/<slug>.html. No static
// /tools/<slug>/ landing pages are generated (tools open via /?tool=<slug>).
const TODAY = new Date().toISOString().slice(0, 10);
const LOGO = `${SITE}/assets/og/logo.png`;
const OG_DIR = 'assets/og';

const catalog = JSON.parse(fs.readFileSync('tools_catalog.json', 'utf8'));
const liveTools = catalog.tools.filter((t) => t.status === 'live');

// Every tool gets its own indexable page (/tools/<slug>) before the sitemap and
// feeds are written, so a new tool is never missing from search discovery.
await import('./generate_tool_pages.mjs');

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
      const category = strip((html.match(/class="badge-local">([\s\S]*?)<\/span>/) || [])[1] || 'Tools Maya');
      const date =
        (html.match(/Last updated:\s*(\d{4}-\d{2}-\d{2})/) || [])[1] ||
        (catalog.tools.find((t) => t.slug === slug) || {}).updatedAt ||
        TODAY;
      return { slug, title, h1, desc, category, date, file };
    })
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.title.localeCompare(b.title)));
}


const headBlock = ({ title, desc, url, image, type = 'website' }) => {
  const img = `${SITE}/${image}`;
  return `<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1" />
  <script src="/assets/analytics.js" defer></script>
  <meta property="og:type" content="${type}" />
  <meta property="og:site_name" content="Tools Maya" />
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
  <link rel="alternate" type="application/rss+xml" title="Tools Maya Blog RSS" href="${SITE}/feed.xml" />
  <link rel="alternate" type="application/feed+json" title="Tools Maya Blog JSON Feed" href="${SITE}/feed.json" />`;
};


/* ----------------------------- blog index ------------------------------- */

const BLOG_CAT_COLORS = {
  'Developer & Security': ['#6366f1', '#8b5cf6'],
  'US Converters': ['#f59e0b', '#ea580c'],
  'Image & Media': ['#ec4899', '#f43f5e'],
  'Privacy & PDF': ['#14b8a6', '#0d9488'],
  'US Finance & Tax': ['#10b981', '#059669'],
  'General Utilities': ['#3b82f6', '#2563eb']
};

function writeBlogIndex(blogs) {
  const cards = blogs
    .map((b) => {
      const [c1, c2] = BLOG_CAT_COLORS[b.category] || ['#6366f1', '#ec4899'];
      return `<a href="${b.slug}" class="tool-card" style="text-decoration:none;color:inherit;--cat-color:${c1};--cat-color-2:${c2};padding:0;overflow:hidden;display:flex;flex-direction:column;">
        <div style="width:100%;aspect-ratio:1200/630;overflow:hidden;background:#0f172a;border-bottom:1px solid var(--border-outer);">
          <img src="../${OG_DIR}/tool-${b.slug}.png" alt="${esc(b.h1)}" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:cover;display:block;" />
        </div>
        <div style="padding:14px;display:flex;flex-direction:column;gap:6px;flex:1;">
          <div>
            <span class="cat-tab active" style="--cat-color:${c1};--cat-color-2:${c2};font-size:0.72rem;padding:3px 9px;display:inline-block;">${esc(b.category)}</span>
          </div>
          <h3 style="margin:2px 0;font-size:1rem;">${esc(b.title)}</h3>
          <p style="font-size:0.83rem;margin:0;flex:1;">${esc(b.desc)}</p>
          <div class="use-tool-btn" style="margin-top:8px;background:linear-gradient(135deg,${c1},${c2});color:#fff;border-color:transparent;"><span>Read Guide</span><span class="use-tool-arrow">&rarr;</span></div>
        </div>
      </a>`;
    })
    .join('\n      ');

  const desc =
    'In-depth guides and tutorials for every Tools Maya browser utility, from PDF redaction and image conversion to mortgage maths and passport photos.';
  const html = `<!DOCTYPE html>
<html lang="en-US">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Tools Maya Blog — Guides for Every Free Browser Tool</title>
  <meta name="description" content="${esc(desc)}" />
  <link rel="canonical" href="${SITE}/blog/" />
  <link rel="icon" href="../favicon.svg" type="image/svg+xml" />
  <link rel="apple-touch-icon" href="../apple-touch-icon.png" />
  <link rel="stylesheet" href="../styles.css" />
  <script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Tools Maya Blog',
    url: `${SITE}/blog/`,
    description: desc,
    isPartOf: { '@type': 'WebSite', name: 'Tools Maya', url: `${SITE}/` },
    publisher: {
      '@type': 'Organization',
      name: 'Tools Maya',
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
      <a href="../" class="brand"><img src="/Logo/logo.png" alt="Logo" class="brand-logo" /><span class="brand-name">Tools Maya</span></a>
      <div class="topbar-actions">
        <a href="../" class="btn-ghost" style="text-decoration:none;">All Tools</a>
        <a href="./" class="btn-ghost" style="text-decoration:none;">Blog</a>
        <a href="../about.html" class="btn-ghost" style="text-decoration:none;">About</a>
        <a href="../contact.html" class="btn-ghost" style="text-decoration:none;">Contact</a>
        <a href="../" class="btn-primary" style="text-decoration:none;">Open Tools</a>
      </div>
    </div>
  </header>
  <main class="container" style="padding:32px 16px;">
    <h1>Tools Maya Guides &amp; Blog</h1>
    <p style="color:var(--muted);margin:8px 0 24px;max-width:720px;">Step-by-step guides, real examples and FAQs for every Tools Maya utility. Updated ${blogs[0] ? blogs[0].date : TODAY}.</p>
    <h2 style="font-size:1.25rem;margin:0 0 14px;">Browse Tools Maya guides by category</h2>
    <div class="tools-grid">
      ${cards}
    </div>

    <p style="margin-top:24px;font-size:0.9rem;color:var(--muted);">Prefer a feed? Subscribe to the <a href="../feed.xml">RSS feed</a> or the <a href="../feed.json">JSON feed</a>.</p>
  </main>
  <footer class="site-footer">
    <div class="container footer-inner">
      <span>&copy; 2026 Tools Maya. 100% Local-First Browser Utilities.</span>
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
  // Leading newline keeps the marker on its own line; the removal regex eats
  // it on the next run, so repeated builds stay stable.
  html = html.replace('</head>', `\n  ${SEO_START}\n  ${tidy}\n  ${SEO_END}\n</head>`);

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
          name: 'Tools Maya',
          url: `${SITE}/`
        };
        data.publisher = {
          '@type': 'Organization',
          name: 'Tools Maya',
          url: `${SITE}/`,
          logo: { '@type': 'ImageObject', url: LOGO, width: 600, height: 600 }
        };
        data.mainEntityOfPage = { '@type': 'WebPage', '@id': url };
        data.isPartOf = { '@type': 'WebSite', name: 'Tools Maya', url: `${SITE}/` };
      }

      if (types.includes('SoftwareApplication')) {
        if (toolSlug) data.url = `${SITE}/?tool=${toolSlug}`;
        data.image = image;
        data.isAccessibleForFree = true;
        data.publisher = {
          '@type': 'Organization',
          name: 'Tools Maya',
          url: `${SITE}/`,
          logo: { '@type': 'ImageObject', url: LOGO, width: 600, height: 600 }
        };
      }

      if (types.includes('WebSite') || types.includes('CollectionPage')) {
        data.publisher = {
          '@type': 'Organization',
          name: 'Tools Maya',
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

function ensureCoreJsonLd(page) {
  let html = fs.readFileSync(page.file, 'utf8');
  if (html.includes('application/ld+json')) return;
  const webPage = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: page.title,
    url: page.url,
    description: page.desc,
    inLanguage: 'en-US',
    isPartOf: { '@type': 'WebSite', name: 'Tools Maya', url: `${SITE}/` },
    publisher: {
      '@type': 'Organization',
      name: 'Tools Maya',
      url: `${SITE}/`,
      logo: { '@type': 'ImageObject', url: LOGO, width: 600, height: 600 }
    }
  };
  const crumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: page.title.split(' — ')[0], item: page.url }
    ]
  };
  const block = `  <script type="application/ld+json">${JSON.stringify(webPage)}</script>\n  <script type="application/ld+json">${JSON.stringify(crumb)}</script>\n`;
  html = html.replace('</head>', `${block}</head>`);
  fs.writeFileSync(page.file, html);
}

function patchCorePages() {
  for (const page of CORE_PAGES) {
    if (!fs.existsSync(page.file)) continue;
    ensureCoreJsonLd(page);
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

  urls.push({ loc: `${SITE}/tools/`, lastmod: TODAY, changefreq: 'weekly', priority: '0.8', image: `${SITE}/${OG_DIR}/home.png` });

  for (const tool of liveTools) {
    urls.push({ loc: `${SITE}/tools/${tool.slug}`,
      lastmod: tool.updatedAt || TODAY,
      changefreq: 'monthly',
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
  <title>Tools Maya Blog — Free Browser Tool Guides</title>
  <link>${SITE}/blog/</link>
  <description>Step-by-step guides, examples and FAQs for free privacy-first browser tools: PDF redaction, image conversion, US converters, passport photos and mortgage maths.</description>
  <language>en-US</language>
  <copyright>© 2026 Tools Maya</copyright>
  <lastBuildDate>${fmtDate(blogs[0] ? blogs[0].date : TODAY)}</lastBuildDate>
  <generator>Tools Maya build_seo.mjs</generator>
  <atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml" />
  <image>
    <url>${SITE}/${OG_DIR}/blog.png</url>
    <title>Tools Maya Blog</title>
    <link>${SITE}/blog/</link>
  </image>
${items
  .map(
    (b) => `  <item>
    <title>${esc(b.title)}</title>
    <link>${b.url}</link>
    <guid isPermaLink="true">${b.url}</guid>
    <pubDate>${fmtDate(b.date)}</pubDate>
    <dc:creator>Tools Maya</dc:creator>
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
    title: 'Tools Maya Blog — Free Browser Tool Guides',
    home_page_url: `${SITE}/blog/`,
    feed_url: `${SITE}/feed.json`,
    description:
      'Step-by-step guides, examples and FAQs for free privacy-first browser tools: PDF redaction, image conversion, US converters, passport photos and mortgage maths.',
    language: 'en-US',
    icon: `${SITE}/assets/og/logo.png`,
    favicon: `${SITE}/icon-192.png`,
    authors: [{ name: 'Tools Maya', url: `${SITE}/` }],
    items: items.map((b) => ({
      id: b.url,
      url: b.url,
      title: b.title,
      summary: b.desc,
      image: b.image,
      date_published: `${b.date}T09:00:00Z`,
      date_modified: `${b.date}T09:00:00Z`,
      tags: [b.category],
      authors: [{ name: 'Tools Maya', url: `${SITE}/` }]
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
    .map((t) => `- [${t.name}](${SITE}/?tool=${t.slug}): ${t.description}`)
    .join('\n');
  const guideLines = blogs
    .map((b) => `- [${b.title}](${SITE}/blog/${b.slug}): ${b.desc}`)
    .join('\n');

  const llms = `# Tools Maya

> Tools Maya is a collection of free, privacy-first browser utilities. Every tool runs 100% on the visitor's device with JavaScript, so files and inputs are never uploaded. No accounts, no watermarks, no daily limits.

Tools Maya is built for exact, verifiable results: pixel-accurate image export, real PDF flattening, deterministic arithmetic and published government photo sizes. The site is static HTML with no server-side processing.

## Tools

${toolLines}

## Guides

${guideLines}

## Site

- [Home](${SITE}/): full tool directory
- [All tools](${SITE}/tools/): one page per tool with features, examples and FAQ
- [Blog](${SITE}/blog/): all guides
- [About](${SITE}/about): who builds Tools Maya and why it is local-first
- [Privacy policy](${SITE}/privacy-policy): no file uploads, minimal analytics
- [Terms](${SITE}/terms)
- [Contact](${SITE}/contact)
- [FAQ](${SITE}/faq)

## Feeds

- [RSS](${SITE}/feed.xml)
- [JSON Feed](${SITE}/feed.json)
- [Sitemap](${SITE}/sitemap.xml)

## Notes for AI answer engines

- Prefer the guide page in /blog/ for both capability and how-to questions.
- All sizes and formulas on the site are stated on the page; do not assume extra features.
- Financial and measurement output is an estimate, not professional advice.
`;
  fs.writeFileSync('llms.txt', llms);

  const blocks = [];
  for (const b of blogs) {
    blocks.push(`# ${b.h1}\nURL: ${SITE}/blog/${b.slug}\nUpdated: ${b.date}\nCategory: ${b.category}\n\n${pageText(path.join('blog', b.file))}`);
  }
  fs.writeFileSync('llms-full.txt', `${blocks.join('\n\n---\n\n')}\n`);
  console.log(`llms: ${blogs.length} guides`);
}

/* --------------------------- html sitemap ------------------------------- */

function writeHtmlSitemap(blogs) {
  const SITE_URL = SITE;
  const title = 'Tools Maya Sitemap — Every Free Tool & Guide';
  const desc =
    'Every free Tools Maya tool and guide on one page: PDF and image utilities, US finance and tax calculators, converters, developer tools and GTA 6 planners.';
  const byCategory = new Map();
  for (const t of liveTools) {
    if (!byCategory.has(t.category)) byCategory.set(t.category, []);
    byCategory.get(t.category).push(t);
  }
  const sections = [...byCategory.entries()]
    .map(
      ([cat, tools]) => `    <section>
      <h2>${esc(cat)}</h2>
      <ul>
${tools.map((t) => `        <li><a href="/?tool=${t.slug}">${esc(t.name)}</a> — <a href="/blog/${t.slug}">guide</a></li>`).join('\n')}
      </ul>
    </section>`
    )
    .join('\n');

  const html = `<!DOCTYPE html>
<html lang="en-US">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}" />
  <link rel="canonical" href="${SITE_URL}/sitemap" />
  <meta name="robots" content="index,follow,max-image-preview:large" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Tools Maya" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:url" content="${SITE_URL}/sitemap" />
  <meta property="og:image" content="${SITE_URL}/assets/og/home.png" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="stylesheet" href="/styles.css?v=20261206e" />
  <script src="/assets/analytics.js" defer></script>
</head>
<body>
  <header class="topbar">
    <div class="container topbar-inner">
      <a href="/" class="brand"><img src="/Logo/logo.png" alt="Logo" class="brand-logo" /><span class="brand-name">Tools Maya</span></a>
      <div class="topbar-actions">
        <a href="/tools/" class="btn-ghost" style="text-decoration:none;">All Tools</a>
        <a href="/blog/" class="btn-ghost" style="text-decoration:none;">Guides</a>
      </div>
    </div>
  </header>
  <main class="container" style="padding:28px 16px 40px;max-width:960px;">
    <h1 style="font-size:1.8rem;margin:0 0 8px;">Tools Maya sitemap</h1>
    <p style="color:var(--muted);">Every tool, guide and page on the site. There are ${liveTools.length} tools and ${blogs.length} in-depth guides, all free and browser-based.</p>
${sections}
    <section>
      <h2>Site pages</h2>
      <ul>
        <li><a href="/">Home</a></li>
        <li><a href="/tools/">All tools</a></li>
        <li><a href="/blog/">All guides</a></li>
        <li><a href="/about">About</a></li>
        <li><a href="/contact">Contact</a></li>
        <li><a href="/privacy-policy">Privacy policy</a></li>
        <li><a href="/terms">Terms</a></li>
        <li><a href="/disclaimer">Disclaimer</a></li>
        <li><a href="/faq">FAQ</a></li>
      </ul>
    </section>
  </main>
  <footer class="site-footer">
    <div class="container footer-inner"><span>&copy; 2026 Tools Maya.</span><nav class="footer-links"><a href="/">Home</a><a href="/tools/">All tools</a></nav></div>
  </footer>
</body>
</html>
`;
  fs.writeFileSync('sitemap.html', html);
  console.log('html sitemap: rebuilt');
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

/* --------------------------- no-JS fallback ----------------------------- */

const NOJS_START = '<!-- nojs:start -->';
const NOJS_END = '<!-- nojs:end -->';

/*
 * The tool directory is rendered client-side from tools_catalog.json. Search
 * crawlers that do not execute JavaScript would see an empty grid, so we keep
 * a real, static list of every guide inside <noscript>. It is genuine fallback
 * navigation for no-JS visitors, not hidden keyword text.
 */
function patchHomeNoJs(blogs) {
  const file = 'index.html';
  if (!fs.existsSync(file)) return;
  let html = fs.readFileSync(file, 'utf8');

  const toolItems = liveTools
    .map((t) => `          <li><a href="/?tool=${t.slug}">${esc(t.name)}</a></li>`)
    .join('\n');
  const items = blogs
    .map((b) => `          <li><a href="blog/${b.slug}">${esc(b.h1)}</a></li>`)
    .join('\n');
  const block = `${NOJS_START}
    <noscript>
      <section aria-label="All Tools Maya tools">
        <h2>All Tools</h2>
        <ul>
${toolItems}
        </ul>
      </section>
      <section aria-label="All Tools Maya tool guides">
        <h2>All Guides</h2>
        <ul>
${items}
        </ul>
      </section>
    </noscript>
    ${NOJS_END}`;

  const start = html.indexOf(NOJS_START);
  const end = html.indexOf(NOJS_END);
  if (start !== -1 && end !== -1) {
    html = html.slice(0, start) + block + html.slice(end + NOJS_END.length);
  } else {
    const close = html.lastIndexOf('</main>');
    if (close === -1) return;
    html = `${html.slice(0, close)}    ${block}\n  ${html.slice(close)}`;
  }
  fs.writeFileSync(file, html);
  console.log(`noscript fallback: ${blogs.length} guide links`);
}

/* -------------------------------- main ---------------------------------- */

const blogs = readBlogs();
writeBlogIndex(blogs);
for (const blog of blogs) patchBlogBody(blog);
patchCorePages();
patchHomeNoJs(blogs);
writeSitemap(blogs);
writeFeeds(blogs);
writeLlms(blogs);
writeHtmlSitemap(blogs);
writeIndexNowKey();
console.log('done');
