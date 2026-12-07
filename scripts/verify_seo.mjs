#!/usr/bin/env node
/*
 * Verify the discoverability layer. Run after `node scripts/build_seo.mjs`.
 * Exits non-zero when something that matters for Search, Discover or AI
 * indexing is missing, duplicated or malformed.
 */
import fs from 'fs';
import path from 'path';

const SITE = 'https://kilotools.krishnavibez.in';
const errors = [];
const warns = [];
const ok = [];

const read = (f) => fs.readFileSync(f, 'utf8');
const decode = (v = '') =>
  v.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&middot;/g, '·').replace(/&rarr;/g, '→').replace(/&mdash;/g, '—').replace(/&copy;/g, '©');
const one = (html, re) => (html.match(re) || [])[1];

function countMeta(html, needle) {
  return (html.match(new RegExp(needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length;
}

function checkPage(file, { article = false } = {}) {
  if (!fs.existsSync(file)) return errors.push(`${file}: missing`);
  const html = read(file);
  const head = html.split('</head>')[0];

  const title = decode(one(html, /<title>([\s\S]*?)<\/title>/) || '');
  if (title.length < 50 || title.length > 60) warns.push(`${file}: title ${title.length} chars`);
  if (!title) errors.push(`${file}: no title`);

  const desc = decode(one(head, /<meta\s+name="description"\s+content="([^"]*)"/) || '');
  if (desc.length < 140 || desc.length > 160) warns.push(`${file}: description ${desc.length} chars`);
  if (!desc) errors.push(`${file}: no description`);

  if ((html.match(/rel="canonical"/g) || []).length !== 1) errors.push(`${file}: canonical count != 1`);
  const canonical = one(head, /<link rel="canonical" href="([^"]+)"/) || '';
  if (!canonical.startsWith(SITE)) errors.push(`${file}: canonical not absolute site URL`);

  if (countMeta(head, 'name="robots"') !== 1) errors.push(`${file}: robots meta count != 1`);
  if (!/max-image-preview:large/.test(head)) errors.push(`${file}: missing max-image-preview:large`);

  if (countMeta(head, 'property="og:image"') !== 1) errors.push(`${file}: og:image count != 1`);
  const ogImage = one(head, /<meta property="og:image" content="([^"]+)"/) || '';
  if (!/^https:\/\/kilotools\.krishnavibez\.in\/assets\/og\/[a-z0-9-]+\.png$/.test(ogImage)) {
    errors.push(`${file}: og:image not an absolute OG asset (${ogImage})`);
  }
  if (countMeta(head, 'name="twitter:card"') !== 1) errors.push(`${file}: twitter:card count != 1`);
  if (!/summary_large_image/.test(head)) errors.push(`${file}: twitter card not large image`);
  if ((head.match(/application\/rss\+xml/g) || []).length !== 1) errors.push(`${file}: RSS alternate count != 1`);
  if (!/<html lang="en-US">/.test(html)) errors.push(`${file}: missing html lang`);
  if (!/name="viewport"/.test(head)) errors.push(`${file}: missing viewport`);

  const ld = [...head.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (!ld.length) errors.push(`${file}: no JSON-LD`);
  for (const [, raw] of ld) {
    try {
      JSON.parse(raw);
    } catch (e) {
      errors.push(`${file}: invalid JSON-LD (${e.message})`);
    }
  }
  const types = ld.map(([, raw]) => JSON.parse(raw)['@type']).flat();
  if (article) {
    if (!types.includes('Article')) errors.push(`${file}: no Article schema`);
    if (!types.includes('BreadcrumbList')) errors.push(`${file}: no BreadcrumbList`);
    if (!types.includes('FAQPage')) warns.push(`${file}: no FAQPage`);
    if (!/"image":"https:\/\//.test(head)) errors.push(`${file}: Article has no image`);
    if (!/"logo":/.test(head)) errors.push(`${file}: publisher has no logo`);
    if (!/<figure data-seo-hero/.test(html)) errors.push(`${file}: no hero image`);
    const hero = (html.match(/<figure data-seo-hero[\s\S]*?<img[^>]*>/) || [''])[0];
    if (!/width="1200"/.test(hero) || !/height="630"/.test(hero)) errors.push(`${file}: hero img missing dimensions`);
    if (!/loading="eager"/.test(hero)) warns.push(`${file}: hero img not eager`);
  }
  return { file, title, desc, canonical, head, html };
}

/* ------------------------------- sitemap -------------------------------- */
const guideCount = fs.readdirSync('blog').filter((f) => f.endsWith('.html') && f !== 'index.html').length;
const sitemap = read('sitemap.xml');
if (!/xmlns:image="http:\/\/www\.google\.com\/schemas\/sitemap-image\/1\.1"/.test(sitemap)) {
  errors.push('sitemap.xml: missing image namespace');
}
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const locSet = new Set(locs);
if (locs.length !== locSet.size) errors.push('sitemap.xml: duplicate <loc> entries');
if (locs.some((l) => l.includes('?tool='))) errors.push('sitemap.xml: still lists ?tool= URLs');
if (locs.some((l) => !l.startsWith(SITE))) errors.push('sitemap.xml: non-absolute loc');
// 1 home + 1 blog index + 1 tools index + 6 core pages (about, contact,
// privacy, terms, disclaimer, faq) + one URL per guide and per tool page.
const toolCount = fs.readdirSync('tools').filter((f) => f.endsWith('.html') && f !== 'index.html').length;
const expectedSitemap = guideCount + toolCount + 9;
if (locs.length !== expectedSitemap) warns.push(`sitemap.xml: ${locs.length} URLs (expected ${expectedSitemap})`);

const sitemapFile = (loc) => {
  const p = loc.replace(SITE, '');
  if (p === '/' || p === '') return 'index.html';
  if (p.endsWith('/')) return `${p.slice(1)}index.html`;
  // Firebase cleanUrls serves /blog/<slug> from blog/<slug>.html.
  if (p.startsWith('/blog/')) return `blog/${p.slice('/blog/'.length)}.html`;
  if (p === '/tools/') return 'tools/index.html';
  if (p.startsWith('/tools/')) return `tools/${p.slice('/tools/'.length)}.html`;
  // Core pages use clean, extensionless URLs but live in <name>.html.
  const clean = p.slice(1);
  if (!p.endsWith('.html') && fs.existsSync(`${clean}.html`)) return `${clean}.html`;
  return clean;
};
for (const loc of locs) {
  const file = sitemapFile(loc);
  if (!fs.existsSync(file)) errors.push(`sitemap: ${loc} -> missing ${file}`);
}
for (const m of sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(m[1])) errors.push(`sitemap: bad lastmod ${m[1]}`);
}
const imageLocs = [...sitemap.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map((m) => m[1]);
if (imageLocs.length !== locs.length) errors.push('sitemap: every URL should have one image');
for (const img of imageLocs) {
  const file = img.replace(SITE, '').replace(/^\//, '');
  if (!fs.existsSync(file)) errors.push(`sitemap image missing on disk: ${file}`);
}

/* --------------------------------- feeds -------------------------------- */
const feed = read('feed.xml');
if (!/<rss version="2.0"/.test(feed)) errors.push('feed.xml: not RSS 2.0');
if (!/xmlns:media=/.test(feed)) errors.push('feed.xml: missing media namespace');
if (!/<atom:link href="https:\/\/kilotools\.krishnavibez\.in\/feed\.xml" rel="self"/.test(feed)) errors.push('feed.xml: missing atom self link');
const feedItems = [...feed.matchAll(/<item>[\s\S]*?<\/item>/g)];
if (feedItems.length !== guideCount) warns.push(`feed.xml: ${feedItems.length} items (expected ${guideCount})`);
for (const [item] of feedItems) {
  if (!/<media:content url="https:\/\//.test(item)) errors.push('feed.xml: item missing media:content image');
  if (!/<pubDate>/.test(item)) errors.push('feed.xml: item missing pubDate');
}
if ((feed.match(/<media:content /g) || []).length !== feedItems.length) errors.push('feed.xml: media count mismatch');

const jsonFeed = JSON.parse(read('feed.json'));
if (jsonFeed.version !== 'https://jsonfeed.org/version/1.1') errors.push('feed.json: wrong version');
if (!Array.isArray(jsonFeed.items) || jsonFeed.items.length !== feedItems.length) errors.push('feed.json: item count mismatch');
if (jsonFeed.items.some((i) => !i.image || !i.date_published)) errors.push('feed.json: item missing image/date');

/* --------------------------------- llms --------------------------------- */
const llms = read('llms.txt');
if (!/^# KiloTools/m.test(llms)) errors.push('llms.txt: missing H1');
if (!/^> /m.test(llms)) errors.push('llms.txt: missing summary blockquote');
for (const section of ['## Tools', '## Guides', '## Site', '## Feeds']) {
  if (!llms.includes(section)) errors.push(`llms.txt: missing ${section}`);
}
const tools = JSON.parse(read('tools_catalog.json')).tools.filter((t) => t.status === 'live');
for (const t of tools) {
  if (!llms.includes(`${SITE}/?tool=${t.slug}`)) errors.push(`llms.txt: missing tool ${t.slug}`);
}
const full = read('llms-full.txt');
if (full.length < 30000) warns.push(`llms-full.txt only ${full.length} bytes`);
if (!/URL: https:\/\/kilotools\.krishnavibez\.in\//.test(full)) errors.push('llms-full.txt: missing page headers');

/* ------------------------------ robots/keys ----------------------------- */
const robots = read('robots.txt');
if (!robots.includes(`Sitemap: ${SITE}/sitemap.xml`)) errors.push('robots.txt: missing sitemap');
for (const bot of ['GPTBot', 'OAI-SearchBot', 'PerplexityBot', 'ClaudeBot', 'Google-Extended']) {
  if (!robots.includes(bot)) errors.push(`robots.txt: no rule for ${bot}`);
}
const keyFile = '8f3c1d7a9b2e4f6c8a1d3e5b7c9f0a2d.txt';
if (!fs.existsSync(keyFile) || read(keyFile).trim() !== '8f3c1d7a9b2e4f6c8a1d3e5b7c9f0a2d') {
  errors.push('IndexNow key file missing or mismatched');
}

/* -------------------------------- pages --------------------------------- */
const blogFiles = fs
  .readdirSync('blog')
  .filter((f) => f.endsWith('.html') && f !== 'index.html');
const blogList = read('blog/index.html');
for (const f of blogFiles) {
  const page = checkPage(path.join('blog', f), { article: true });
  const slug = f.replace(/\.html$/, '');
  if (page && !blogList.includes(`href="${slug}"`)) errors.push(`blog/index.html: no link to ${f}`);
  if (page && !blogList.includes(`assets/og/tool-${slug}.png`)) {
    errors.push(`blog/index.html: no card image for ${f}`);
  }
}
for (const core of [
  'index.html',
  'blog/index.html',
  'about.html',
  'contact.html',
  'privacy-policy.html',
  'terms.html',
  'disclaimer.html',
  'faq.html'
]) {
  checkPage(core);
}

/* ------------------------------- summary -------------------------------- */
console.log(`Checked ${locs.length} sitemap URLs: ${blogFiles.length} guides and ${toolCount} tool pages.`);
if (ok.length) console.log(ok.join('\n'));
if (warns.length) console.log(`\nWarnings (${warns.length}):\n- ${warns.join('\n- ')}`);
if (errors.length) {
  console.log(`\nErrors (${errors.length}):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log('\nAll discoverability checks passed.');
