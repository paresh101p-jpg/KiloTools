import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      let filePath = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!fs.existsSync(filePath)) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

// Minimal valid 1-page PDF buffer
function createSamplePdfBuffer() {
  const pdf = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] >> endobj
xref
0 4
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
trailer << /Size 4 /Root 1 0 R >>
startxref
185
%%EOF`;
  return Buffer.from(pdf, 'utf8');
}

// Minimal 1x1 PNG buffer
function createSamplePngBuffer() {
  return Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
    'base64'
  );
}

async function testPdfTools(page, baseUrl) {
  const pdfBuf = createSamplePdfBuffer();
  const pngBuf = createSamplePngBuffer();
  const failures = [];

  // 1. image-to-pdf
  try {
    await page.goto(`${baseUrl}/?tool=image-to-pdf`, { waitUntil: 'networkidle' });
    await page.setInputFiles('#itp-input', { name: 'test.png', mimeType: 'image/png', buffer: pngBuf });
    await page.waitForFunction(() => !document.querySelector('#itp-download')?.disabled, { timeout: 10000 });
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 15000 }),
      page.click('#itp-download'),
    ]);
    if (!download.suggestedFilename().endsWith('.pdf')) {
      failures.push('image-to-pdf: downloaded file is not .pdf');
    }
  } catch (e) {
    failures.push(`image-to-pdf: ${e.message}`);
  }

  // 2. pdf-merger
  try {
    await page.goto(`${baseUrl}/?tool=pdf-merger`, { waitUntil: 'networkidle' });
    const fileInput = page.locator('input[type="file"]').first();
    await fileInput.setInputFiles([
      { name: 'a.pdf', mimeType: 'application/pdf', buffer: pdfBuf },
      { name: 'b.pdf', mimeType: 'application/pdf', buffer: pdfBuf },
    ]);
    const mergeBtn = page.locator('button:has-text("Merge"), button:has-text("Download")').first();
    await mergeBtn.waitFor({ state: 'visible', timeout: 10000 });
    await page.waitForFunction((el) => !el.disabled, await mergeBtn.elementHandle(), { timeout: 10000 });
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 15000 }),
      mergeBtn.click(),
    ]);
    if (!download.suggestedFilename().endsWith('.pdf')) {
      failures.push('pdf-merger: downloaded file is not .pdf');
    }
  } catch (e) {
    failures.push(`pdf-merger: ${e.message}`);
  }

  // 3. free-pdf-to-jpg-png-image-converter
  try {
    await page.goto(`${baseUrl}/?tool=free-pdf-to-jpg-png-image-converter`, { waitUntil: 'networkidle' });
    const fileInput = page.locator('input[type="file"]').first();
    await fileInput.setInputFiles({ name: 'sample.pdf', mimeType: 'application/pdf', buffer: pdfBuf });
    const zipBtn = page.locator('button:has-text("ZIP"), button:has-text("Download")').first();
    await zipBtn.waitFor({ state: 'visible', timeout: 15000 });
    await page.waitForFunction((el) => !el.disabled, await zipBtn.elementHandle(), { timeout: 15000 });
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 15000 }),
      zipBtn.click(),
    ]);
    if (!download.suggestedFilename()) {
      failures.push('free-pdf-to-jpg-png-image-converter: no download filename');
    }
  } catch (e) {
    failures.push(`free-pdf-to-jpg-png-image-converter: ${e.message}`);
  }

  return failures;
}

async function main() {
  const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools_catalog.json'), 'utf8'));
  const tools = Array.isArray(catalog) ? catalog : catalog.tools || [];
  const { server, baseUrl } = await startServer();
  const browser = await chromium.launch({ headless: true });

  const errors = [];
  try {
    const context = await browser.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();

    for (const tool of tools) {
      const pageErrors = [];
      const onError = (err) => pageErrors.push(err.message);
      page.on('pageerror', onError);

      await page.goto(`${baseUrl}/?tool=${tool.slug}`, { waitUntil: 'networkidle', timeout: 20000 });
      const hasContent = await page.evaluate(() => document.body.innerText.trim().length > 50);
      if (!hasContent) {
        errors.push(`${tool.slug}: empty page content`);
      }
      if (pageErrors.length > 0) {
        errors.push(`${tool.slug}: pageerror -> ${pageErrors.join('; ')}`);
      }
      page.off('pageerror', onError);
    }

    const pdfFailures = await testPdfTools(page, baseUrl);
    errors.push(...pdfFailures);
  } finally {
    await browser.close();
    server.close();
  }

  if (errors.length > 0) {
    console.error(`FAILED (${errors.length} issues):`);
    for (const e of errors) console.error(' -', e);
    process.exit(1);
  }
  console.log(`ALL TESTS PASSED (${tools.length} tools + PDF E2E downloads verified).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
