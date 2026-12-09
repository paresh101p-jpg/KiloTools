import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const MODEL = 'gemini-2.5-flash';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

function startStaticServer(port = 4173) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      let filePath = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!fs.existsSync(filePath)) {
        res.writeHead(404);
        res.end('Not Found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}

function getPagesToAudit() {
  const pages = ['/', '/blog/'];
  const catalogPath = path.join(ROOT, 'tools_catalog.json');
  if (fs.existsSync(catalogPath)) {
    try {
      const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
      const tools = Array.isArray(catalog) ? catalog : catalog.tools || [];
      for (const tool of tools) {
        if (tool.slug) {
          pages.push(`/#${tool.slug}`);
        }
      }
    } catch (err) {
      console.warn('Could not parse tools_catalog.json:', err.message);
    }
  }
  return [...new Set(pages)];
}

async function auditPage(browser, baseUrl, route, viewport) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  const issues = [];

  try {
    await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle', timeout: 20000 });
    await page.waitForTimeout(400);

    const result = await page.evaluate(() => {
      const found = [];
      const docWidth = document.documentElement.scrollWidth;
      const winWidth = window.innerWidth;
      if (docWidth > winWidth + 2) {
        found.push({
          type: 'horizontal-overflow',
          detail: `scrollWidth (${docWidth}) > innerWidth (${winWidth})`,
        });
      }

      // 1. Small text check (< 11px) & clipped text check
      const smallTexts = [];
      const clippedTexts = [];
      const textEls = document.querySelectorAll('p, span, a, button, li, h1, h2, h3, h4, label');
      for (const el of textEls) {
        const style = window.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') continue;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        const fontSize = parseFloat(style.fontSize);
        if (fontSize < 11 && el.textContent.trim().length > 0) {
          smallTexts.push(`${el.tagName.toLowerCase()}("${el.textContent.trim().slice(0, 25)}": ${fontSize}px)`);
        }
        if ((style.overflow === 'hidden' || style.overflowX === 'hidden') && el.scrollWidth > el.clientWidth + 4 && style.textOverflow !== 'ellipsis') {
          clippedTexts.push(`${el.tagName.toLowerCase()}("${el.textContent.trim().slice(0, 25)}")`);
        }
      }
      if (smallTexts.length > 0) {
        found.push({ type: 'small-text', detail: smallTexts.slice(0, 5).join(', ') });
      }
      if (clippedTexts.length > 0) {
        found.push({ type: 'clipped-text', detail: clippedTexts.slice(0, 5).join(', ') });
      }

      // 2. Broken images check
      const brokenImgs = Array.from(document.querySelectorAll('img')).filter(
        (img) => img.complete && img.naturalWidth === 0 && img.getAttribute('src')
      );
      if (brokenImgs.length > 0) {
        found.push({
          type: 'broken-images',
          detail: brokenImgs.slice(0, 5).map((i) => i.getAttribute('src')).join(', '),
        });
      }

      // 3. Card / Box row alignment check
      const cards = Array.from(document.querySelectorAll('.tool-card, .blog-card, .card, article')).filter((el) => {
        const r = el.getBoundingClientRect();
        const s = window.getComputedStyle(el);
        return r.width > 0 && r.height > 0 && s.display !== 'none';
      });
      for (let i = 0; i < Math.min(cards.length, 30); i++) {
        for (let j = i + 1; j < Math.min(cards.length, 30); j++) {
          const a = cards[i].getBoundingClientRect();
          const b = cards[j].getBoundingClientRect();
          // If cards are in roughly the same row (top within 30px) but misaligned (> 4px)
          const topDiff = Math.abs(a.top - b.top);
          if (topDiff > 4 && topDiff < 30 && Math.abs(a.left - b.left) > 20) {
            found.push({
              type: 'box-misalignment',
              detail: `Row cards misaligned vertically by ${Math.round(topDiff)}px`,
            });
            break;
          }
        }
      }

      // 4. Interactive element overlap check
      const buttons = Array.from(document.querySelectorAll('a, button')).filter((el) => {
        const r = el.getBoundingClientRect();
        const s = window.getComputedStyle(el);
        return r.width > 0 && r.height > 0 && s.display !== 'none' && s.visibility !== 'hidden';
      });
      for (let i = 0; i < Math.min(buttons.length, 40); i++) {
        for (let j = i + 1; j < Math.min(buttons.length, 40); j++) {
          const a = buttons[i].getBoundingClientRect();
          const b = buttons[j].getBoundingClientRect();
          const overlapX = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
          const overlapY = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
          if (overlapX > 6 && overlapY > 6) {
            found.push({
              type: 'element-overlap',
              detail: `"${buttons[i].textContent.trim().slice(0, 20)}" overlaps "${buttons[j].textContent.trim().slice(0, 20)}"`,
            });
            break;
          }
        }
      }

      return found;
    });

    for (const item of result) {
      issues.push({ route, viewport: `${viewport.width}x${viewport.height}`, ...item });
    }
  } catch (err) {
    issues.push({
      route,
      viewport: `${viewport.width}x${viewport.height}`,
      type: 'page-error',
      detail: err.message,
    });
  } finally {
    await context.close();
  }

  return issues;
}

async function askGeminiForCssFix(issues) {
  if (!GEMINI_API_KEY) {
    console.log('No GEMINI_API_KEY found; skipping auto-fix.');
    return null;
  }

  const prompt = `You are a senior frontend CSS/UI engineer.
The following UI audit issues were detected on Tools Maya:
${JSON.stringify(issues.slice(0, 15), null, 2)}

Return ONLY a valid JSON object with a single key "css" containing safe, minimal, global CSS rules (e.g. fixing overflow-x, min font-size, card/box grid alignment, button/card spacing) that can be appended to a stylesheet without breaking existing layouts. Do not include markdown fences.`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.1, responseMimeType: 'application/json' },
      }),
    }
  );

  if (!res.ok) {
    console.error('Gemini API error:', res.status, await res.text());
    return null;
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) return null;

  try {
    const parsed = JSON.parse(text);
    return parsed.css || null;
  } catch {
    return null;
  }
}

async function main() {
  const server = await startStaticServer(4173);
  const baseUrl = 'http://127.0.0.1:4173';
  const browser = await chromium.launch({ headless: true });

  try {
    const pages = getPagesToAudit();
    const viewports = [
      { width: 390, height: 844 },
      { width: 1440, height: 900 },
    ];

    const allIssues = [];
    for (const route of pages) {
      for (const vp of viewports) {
        const issues = await auditPage(browser, baseUrl, route, vp);
        allIssues.push(...issues);
      }
    }

    console.log(`Audited ${pages.length} routes x ${viewports.length} viewports. Found ${allIssues.length} issues.`);

    if (allIssues.length === 0) {
      console.log('UI is clean! 0 Gemini API calls used.');
      return;
    }

    console.log('Sample issues:', JSON.stringify(allIssues.slice(0, 10), null, 2));
    const cssFix = await askGeminiForCssFix(allIssues);
    if (cssFix) {
      const fixFile = path.join(ROOT, 'ui-autofix.css');
      fs.writeFileSync(fixFile, `/* Auto-generated UI Audit Fixes */\n${cssFix}\n`, 'utf8');
      console.log('Wrote ui-autofix.css');

      // Ensure ui-autofix.css is linked in index.html and blog/index.html
      const linkTag = '<link rel="stylesheet" href="/ui-autofix.css">';
      for (const relHtml of ['index.html', 'blog/index.html']) {
        const htmlPath = path.join(ROOT, relHtml);
        if (fs.existsSync(htmlPath)) {
          let html = fs.readFileSync(htmlPath, 'utf8');
          if (!html.includes('ui-autofix.css') && html.includes('</head>')) {
            html = html.replace('</head>', `  ${linkTag}\n</head>`);
            fs.writeFileSync(htmlPath, html, 'utf8');
            console.log(`Linked ui-autofix.css in ${relHtml}`);
          }
        }
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
