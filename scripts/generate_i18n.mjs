#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { LANGUAGES, UI_STRINGS } from './i18n.mjs';

const SITE = 'https://toolsmaya.com';
const catalog = JSON.parse(fs.readFileSync('tools_catalog.json', 'utf8'));
const toolsList = Array.isArray(catalog) ? catalog : (catalog.tools || []);
const liveTools = toolsList.filter((t) => t.status === 'live');
const today = new Date().toISOString().slice(0, 10);

function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildHreflangs(relPath) {
  const links = [
    `<link rel="alternate" hreflang="x-default" href="${SITE}/${relPath}" />`,
    `<link rel="alternate" hreflang="en" href="${SITE}/${relPath}" />`
  ];
  for (const lang of LANGUAGES) {
    links.push(`<link rel="alternate" hreflang="${lang.code}" href="${SITE}/${lang.code}/${relPath}" />`);
  }
  return links.join('\n  ');
}

function buildLangSwitcher(currentLang, relPath) {
  const options = [
    `<option value="/${relPath}"${currentLang === 'en' ? ' selected' : ''}>English</option>`,
    ...LANGUAGES.map(
      (l) => `<option value="/${l.code}/${relPath}"${currentLang === l.code ? ' selected' : ''}>${esc(l.nativeName)}</option>`
    )
  ];
  return `<select aria-label="Language" data-lang-switcher="1" style="padding:6px 10px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#f8fafc;font-size:14px;">${options.join('')}</select>`;
}

const newSitemapUrls = [];

for (const lang of LANGUAGES) {
  const ui = UI_STRINGS[lang.code];
  const langDir = path.join(lang.code);
  const toolsDir = path.join(lang.code, 'tools');
  fs.mkdirSync(toolsDir, { recursive: true });

  // 1. Generate /<lang>/index.html
  const cardsHtml = liveTools
    .map(
      (t) => `<a href="/${lang.code}/tools/${esc(t.slug)}.html" style="display:block;padding:16px;border-radius:12px;background:#1e293b;border:1px solid #334155;text-decoration:none;color:#f8fafc;">
        <div style="font-size:12px;color:#38bdf8;margin-bottom:6px;">${esc(t.category)}</div>
        <div style="font-size:17px;font-weight:700;margin-bottom:6px;">${esc(t.name)}</div>
        <div style="font-size:14px;color:#94a3b8;line-height:1.45;">${esc(t.description)}</div>
      </a>`
    )
    .join('\n      ');

  const homeHtml = `<!DOCTYPE html>
<html lang="${lang.code}" dir="${lang.dir}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(ui.homeTitle)}</title>
  <meta name="description" content="${esc(ui.homeDesc)}" />
  <link rel="canonical" href="${SITE}/${lang.code}/" />
  ${buildHreflangs('')}
  <meta property="og:title" content="${esc(ui.homeTitle)}" />
  <meta property="og:description" content="${esc(ui.homeDesc)}" />
  <meta property="og:url" content="${SITE}/${lang.code}/" />
  <meta property="og:locale" content="${lang.ogLocale}" />
  <meta property="og:type" content="website" />
</head>
<body style="margin:0;font-family:system-ui,-apple-system,sans-serif;background:#0f172a;color:#f8fafc;">
  <header style="max-width:1100px;margin:0 auto;padding:20px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
    <a href="/${lang.code}/" style="font-size:22px;font-weight:800;color:#38bdf8;text-decoration:none;">Tools Maya</a>
    ${buildLangSwitcher(lang.code, '')}
  </header>
  <main style="max-width:1100px;margin:0 auto;padding:12px 20px 48px;">
    <p style="display:inline-block;padding:6px 12px;border-radius:999px;background:#1e293b;color:#38bdf8;font-size:13px;margin:0 0 12px;">${esc(ui.freeBadge)}</p>
    <h1 style="font-size:32px;margin:0 0 10px;">${esc(ui.siteTagline)}</h1>
    <p style="color:#94a3b8;font-size:16px;margin:0 0 28px;">${esc(ui.privacyNote)}</p>
    <h2 style="font-size:20px;margin:0 0 16px;">${esc(ui.allTools)} (${liveTools.length})</h2>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px;">
      ${cardsHtml}
    </div>
  </main>
</body>
</html>`;

  fs.writeFileSync(path.join(langDir, 'index.html'), homeHtml);
  newSitemapUrls.push({ loc: `${SITE}/${lang.code}/`, lastmod: today });

  // 2. Generate /<lang>/tools/<slug>.html
  for (const t of liveTools) {
    const relToolPath = `tools/${t.slug}.html`;
    const toolUrl = `${SITE}/${lang.code}/${relToolPath}`;
    const featuresHtml = (t.features || [])
      .map((f) => `<li style="margin-bottom:6px;">${esc(f)}</li>`)
      .join('');

    const jsonLd = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: t.name,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any',
      inLanguage: lang.code,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      url: toolUrl
    });

    const toolHtml = `<!DOCTYPE html>
<html lang="${lang.code}" dir="${lang.dir}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(t.name)} — ${esc(ui.freeBadge)} | Tools Maya</title>
  <meta name="description" content="${esc(t.description)} ${esc(ui.privacyNote)}" />
  <link rel="canonical" href="${toolUrl}" />
  ${buildHreflangs(relToolPath)}
  <meta property="og:title" content="${esc(t.name)} | Tools Maya" />
  <meta property="og:description" content="${esc(t.description)}" />
  <meta property="og:url" content="${toolUrl}" />
  <meta property="og:locale" content="${lang.ogLocale}" />
  <meta property="og:type" content="website" />
  <script type="application/ld+json">${jsonLd}</script>
</head>
<body style="margin:0;font-family:system-ui,-apple-system,sans-serif;background:#0f172a;color:#f8fafc;">
  <header style="max-width:860px;margin:0 auto;padding:20px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
    <a href="/${lang.code}/" style="font-size:20px;font-weight:800;color:#38bdf8;text-decoration:none;">← Tools Maya</a>
    ${buildLangSwitcher(lang.code, relToolPath)}
  </header>
  <main style="max-width:860px;margin:0 auto;padding:12px 20px 48px;">
    <p style="display:inline-block;padding:6px 12px;border-radius:999px;background:#1e293b;color:#38bdf8;font-size:13px;margin:0 0 12px;">${esc(ui.freeBadge)}</p>
    <h1 style="font-size:30px;margin:0 0 12px;">${esc(t.name)}</h1>
    <p style="color:#cbd5e1;font-size:17px;line-height:1.6;margin:0 0 24px;">${esc(t.description)}</p>
    <a href="/?tool=${esc(t.slug)}&lang=${lang.code}" style="display:inline-block;padding:14px 24px;border-radius:10px;background:#38bdf8;color:#0f172a;font-weight:700;text-decoration:none;font-size:16px;margin-bottom:28px;">${esc(ui.openTool)}</a>
    <section style="padding:20px;border-radius:12px;background:#1e293b;border:1px solid #334155;margin-bottom:20px;">
      <h2 style="font-size:18px;margin:0 0 12px;">${esc(ui.featuresTitle)}</h2>
      <ul style="margin:0;padding-inline-start:20px;color:#cbd5e1;line-height:1.6;">${featuresHtml}</ul>
    </section>
    <p style="color:#94a3b8;font-size:14px;">${esc(ui.privacyNote)}</p>
  </main>
  <script src="/assets/js/lang-switcher.js"></script>
</body>
</html>`;

    fs.writeFileSync(path.join(toolsDir, `${t.slug}.html`), toolHtml);
    newSitemapUrls.push({ loc: toolUrl, lastmod: t.updatedAt || today });
  }
}

// 3. Merge i18n URLs into sitemap.xml
if (fs.existsSync('sitemap.xml')) {
  let sitemap = fs.readFileSync('sitemap.xml', 'utf8');
  const existingLocs = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
  const toAdd = newSitemapUrls
    .filter((u) => !existingLocs.has(u.loc))
    .map((u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n  </url>`)
    .join('\n');

  if (toAdd) {
    sitemap = sitemap.replace('</urlset>', `${toAdd}\n</urlset>`);
    fs.writeFileSync('sitemap.xml', sitemap);
  }
}

console.log(`Generated i18n pages for ${LANGUAGES.length} languages (${newSitemapUrls.length} URLs).`);
