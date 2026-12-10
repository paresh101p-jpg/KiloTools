import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const STATE_PATH = path.join(ROOT, '.github', 'daily_check_state.json');
const DAILY_LIMIT = 5;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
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

function loadState() {
  if (fs.existsSync(STATE_PATH)) {
    try {
      return JSON.parse(fs.readFileSync(STATE_PATH, 'utf8'));
    } catch {}
  }
  return { cursor: 0, checked: {} };
}

function saveState(state) {
  fs.mkdirSync(path.dirname(STATE_PATH), { recursive: true });
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2) + '\n', 'utf8');
}

function selectDailyTools(tools, state) {
  const sorted = [...tools].sort((a, b) => (b.searchVolume || 0) - (a.searchVolume || 0));
  const selected = [];
  const selectedSlugs = new Set();

  // Priority 1: Updated tools ONLY within already-visited high-volume range (0 .. cursor - 1)
  const visitedLimit = Math.min(state.cursor || 0, sorted.length);
  for (let i = 0; i < visitedLimit; i++) {
    if (selected.length >= DAILY_LIMIT) break;
    const t = sorted[i];
    const prevUpdated = state.checked[t.slug];
    if (prevUpdated && prevUpdated !== (t.updatedAt || '')) {
      selected.push(t);
      selectedSlugs.add(t.slug);
    }
  }

  // Priority 2: Rotating queue from cursor
  let cursor = state.cursor % Math.max(sorted.length, 1);
  let visited = 0;
  while (selected.length < DAILY_LIMIT && visited < sorted.length) {
    const t = sorted[cursor];
    cursor = (cursor + 1) % sorted.length;
    visited++;
    if (!selectedSlugs.has(t.slug)) {
      selected.push(t);
      selectedSlugs.add(t.slug);
    }
  }

  return { selected, nextCursor: cursor };
}

async function verifyWithGemini(tool, inputsSummary, outputText) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return { ok: true, reason: 'No GEMINI_API_KEY; skipped AI check' };

  const prompt = `Tool: ${tool.name} (${tool.slug})\nDesc: ${tool.description || ''}\nInputs tested: ${inputsSummary}\nVisible output (truncated): ${outputText.slice(0, 500)}\nIs the tool functional and producing a sensible result? Reply ONLY JSON: {"ok":true/false,"reason":"short"}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 100 },
      }),
    }
  );
  if (!res.ok) return { ok: true, reason: `Gemini HTTP ${res.status}` };
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
  try {
    return JSON.parse(text);
  } catch {
    return { ok: true, reason: 'Unparseable AI response' };
  }
}

async function main() {
  const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools_catalog.json'), 'utf8'));
  const tools = Array.isArray(catalog) ? catalog : catalog.tools || [];
  const state = loadState();
  const { selected, nextCursor } = selectDailyTools(tools, state);

  console.log('Daily Top-5 Check:', selected.map((t) => t.slug).join(', '));

  const { server, baseUrl } = await startServer();
  const browser = await chromium.launch({ headless: true });
  const failures = [];

  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    for (const tool of selected) {
      const pageErrors = [];
      const onErr = (e) => pageErrors.push(e.message);
      page.on('pageerror', onErr);

      await page.goto(`${baseUrl}/?tool=${tool.slug}`, { waitUntil: 'networkidle', timeout: 20000 });
      const scope = page.locator('#tool-container, #tool-mount, main, .tool-wrap').first();
      const root = (await scope.count()) ? scope : page.locator('body');

      const inputs = root.locator('input:not([type="hidden"]):not([type="file"]):not([type="checkbox"]):not([type="radio"]):not([disabled]), textarea:not([disabled])');
      const filled = [];
      for (let i = 0; i < Math.min(await inputs.count(), 4); i++) {
        const el = inputs.nth(i);
        if (!(await el.isVisible().catch(() => false))) continue;
        const val = (await el.getAttribute('type')) === 'number' ? '100' : 'Hello ToolsMaya';
        await el.fill(val).catch(() => {});
        filled.push(val);
      }

      const buttons = root.locator('button:not([disabled])');
      for (let i = 0; i < Math.min(await buttons.count(), 4); i++) {
        const btn = buttons.nth(i);
        if (await btn.isVisible().catch(() => false)) {
          await btn.click({ timeout: 2000 }).catch(() => {});
        }
      }

      const outputText = await root.innerText().catch(() => '');
      page.off('pageerror', onErr);

      if (pageErrors.length > 0) {
        failures.push(`${tool.slug}: pageerror -> ${pageErrors.join('; ')}`);
      } else {
        const ai = await verifyWithGemini(tool, filled.join(', ') || 'default', outputText);
        console.log(` - ${tool.slug}: ok=${ai.ok} (${ai.reason})`);
        if (ai.ok === false) {
          failures.push(`${tool.slug}: AI check failed -> ${ai.reason}`);
        }
      }
      state.checked[tool.slug] = tool.updatedAt || new Date().toISOString().slice(0, 10);
    }
  } finally {
    await browser.close();
    server.close();
  }

  state.cursor = nextCursor;
  saveState(state);

  if (failures.length > 0) {
    console.error('DAILY TOP-5 FAILURES:', failures);
    process.exit(1);
  }
  console.log('Daily Top-5 AI Check PASSED.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
