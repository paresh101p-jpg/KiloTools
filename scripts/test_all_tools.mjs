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
  const header = '%PDF-1.4\n';
  const obj1 = '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n';
  const obj2 = '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n';
  const obj3 = '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] /Resources << >> >>\nendobj\n';
  const body = header + obj1 + obj2 + obj3;
  const off1 = header.length;
  const off2 = off1 + obj1.length;
  const off3 = off2 + obj2.length;
  const xrefOff = body.length;
  const pad = (n) => String(n).padStart(10, '0');
  const xref = `xref\n0 4\n0000000000 65535 f \n${pad(off1)} 00000 n \n${pad(off2)} 00000 n \n${pad(off3)} 00000 n \n`;
  const trailer = `trailer\n<< /Size 4 /Root 1 0 R >>\nstartxref\n${xrefOff}\n%%EOF\n`;
  return Buffer.from(body + xref + trailer, 'utf8');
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
    await page.waitForFunction(() => !document.querySelector('#pdf-dl')?.disabled, { timeout: 15000 });
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 20000 }),
      page.click('#pdf-dl'),
    ]);
    if (!download.suggestedFilename().endsWith('.pdf')) {
      failures.push('pdf-merger: downloaded file is not .pdf');
    }
  } catch (e) {
    const st = await page.locator('#pdf-status').innerText().catch(() => '');
    failures.push(`pdf-merger: ${e.message}${st ? ` (status: ${st})` : ''}`);
  }

  // 3. free-pdf-to-jpg-png-image-converter
  try {
    await page.goto(`${baseUrl}/?tool=free-pdf-to-jpg-png-image-converter`, { waitUntil: 'networkidle' });
    const fileInput = page.locator('input[type="file"]').first();
    await fileInput.setInputFiles({ name: 'sample.pdf', mimeType: 'application/pdf', buffer: pdfBuf });
    const convertBtn = page.locator('#p2iConvert');
    await convertBtn.waitFor({ state: 'visible', timeout: 10000 });
    await page.waitForFunction(() => document.querySelector('#p2iStatus')?.textContent?.includes('PDF loaded'), { timeout: 15000 });
    await page.evaluate(() => document.querySelector('#p2iConvert')?.click());
    await page.waitForFunction(() => !document.querySelector('#p2iZip')?.disabled, { timeout: 15000 });
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 15000 }),
      page.click('#p2iZip'),
    ]);
    if (!download.suggestedFilename()) {
      failures.push('free-pdf-to-jpg-png-image-converter: no download filename');
    }
  } catch (e) {
    const st = await page.locator('#p2iStatus').innerText().catch(() => '');
    failures.push(`free-pdf-to-jpg-png-image-converter: ${e.message}${st ? ` (status: ${st})` : ''}`);
  }

  return failures;
}

async function autoInteractTool(page) {
  const root = page.locator('#tool-container, #tool-mount, main, .tool-wrap').first();
  const scope = (await root.count()) ? root : page.locator('body');

  const inputs = scope.locator('input:not([type="hidden"]):not([type="file"]):not([type="checkbox"]):not([type="radio"]):not([disabled]), textarea:not([disabled])');
  const inputCount = Math.min(await inputs.count(), 6);
  for (let i = 0; i < inputCount; i++) {
    const el = inputs.nth(i);
    if (!(await el.isVisible().catch(() => false))) continue;
    const type = (await el.getAttribute('type')) || 'text';
    await el.fill(type === 'number' ? '100' : 'Hello ToolsMaya').catch(() => {});
  }

  const selects = scope.locator('select:not([disabled])');
  const selectCount = Math.min(await selects.count(), 4);
  for (let i = 0; i < selectCount; i++) {
    const el = selects.nth(i);
    if (!(await el.isVisible().catch(() => false))) continue;
    const optCount = await el.locator('option').count();
    if (optCount > 1) {
      await el.selectOption({ index: 1 }).catch(() => {});
    }
  }

  const buttons = scope.locator('button:not([disabled])');
  const btnCount = Math.min(await buttons.count(), 5);
  for (let i = 0; i < btnCount; i++) {
    const btn = buttons.nth(i);
    if (!(await btn.isVisible().catch(() => false))) continue;
    await btn.click({ timeout: 2000 }).catch(() => {});
  }
}

async function runExactTests(page, baseUrl) {
  const failures = [];
  const cases = [
    {
      slug: 'minecraft-nether-portal-calculator',
      run: async () => {
        await page.goto(`${baseUrl}/?tool=minecraft-nether-portal-calculator`, { waitUntil: 'networkidle' });
        await page.fill('#mnpX', '800');
        await page.fill('#mnpY', '64');
        await page.fill('#mnpZ', '-400');
        await page.selectOption('#mnpMode', 'ow');
        await page.click('#mnpCalc');
        const nx = (await page.textContent('#mnpNeX')||'').trim();
        const nz = (await page.textContent('#mnpNeZ')||'').trim();
        if (nx !== '100' || nz !== '-50') failures.push(`minecraft-nether-portal-calculator: expected Nether 100,-50 got ${nx},${nz}`);
      }
    },
    {
      slug: 'minecraft-stack-calculator',
      run: async () => {
        await page.goto(`${baseUrl}/?tool=minecraft-stack-calculator`, { waitUntil: 'networkidle' });
        await page.selectOption('#mstMode', 'items2stacks');
        await page.selectOption('#mstStackSize', '64');
        await page.fill('#mstItems', '1000');
        await page.click('#mstCalc');
        const stacks = (await page.textContent('#mstOutStacks')||'').trim();
        const left = (await page.textContent('#mstOutLeft')||'').trim();
        if (stacks !== '15' || left !== '40') failures.push(`minecraft-stack-calculator: expected 15 stacks + 40 left got ${stacks}+${left}`);
      }
    },
    {
      slug: 'valorant-edpi-calculator',
      run: async () => {
        await page.goto(`${baseUrl}/?tool=valorant-edpi-calculator`, { waitUntil: 'networkidle' });
        await page.fill('#vedDpi', '800');
        await page.fill('#vedSens', '0.35');
        await page.click('#vedCalc');
        const edpi = (await page.textContent('#vedOutEdpi')||'').trim();
        if (edpi !== '280') failures.push(`valorant-edpi-calculator: expected eDPI 280 got ${edpi}`);
      }
    },
    {
      slug: 'league-of-legends-ability-haste-calculator',
      run: async () => {
        await page.goto(`${baseUrl}/?tool=league-of-legends-ability-haste-calculator`, { waitUntil: 'networkidle' });
        await page.fill('#lahHaste', '50');
        await page.fill('#lahBase', '10');
        await page.click('#lahCalc');
        const cdr = (await page.textContent('#lahOutCdr')||'').trim();
        const fin = (await page.textContent('#lahOutFinal')||'').trim();
        if (!cdr.startsWith('33.33')) failures.push(`league-of-legends-ability-haste-calculator: expected CDR 33.33% got ${cdr}`);
        if (!fin.startsWith('6.67')) failures.push(`league-of-legends-ability-haste-calculator: expected final 6.67s got ${fin}`);
      }
    },
    {
      slug: 'fortnite-storm-damage-calculator',
      run: async () => {
        await page.goto(`${baseUrl}/?tool=fortnite-storm-damage-calculator`, { waitUntil: 'networkidle' });
        await page.fill('#fsdSeconds', '10');
        await page.selectOption('#fsdPhase', { index: 0 });
        await page.click('#fsdCalc');
        const dps = (await page.textContent('#fsdOutDps')||'').trim();
        const total = (await page.textContent('#fsdOutTotal')||'').trim();
        if (!dps.startsWith('1')) failures.push(`fortnite-storm-damage-calculator: expected 1 HP/sec got ${dps}`);
        if (!total.startsWith('10')) failures.push(`fortnite-storm-damage-calculator: expected 10 HP total got ${total}`);
      }
    },
    {
      slug: 'call-of-duty-kd-ratio-calculator',
      run: async () => {
        await page.goto(`${baseUrl}/?tool=call-of-duty-kd-ratio-calculator`, { waitUntil: 'networkidle' });
        await page.fill('#ckdKills', '2500');
        await page.fill('#ckdDeaths', '2000');
        await page.fill('#ckdAssists', '0');
        await page.fill('#ckdTarget', '1.5');
        await page.click('#ckdCalc');
        const kd = (await page.textContent('#ckdOutKd')||'').trim();
        const need = (await page.textContent('#ckdOutNeed')||'').trim();
        if (!kd.startsWith('1.25')) failures.push(`call-of-duty-kd-ratio-calculator: expected KD 1.25 got ${kd}`);
        if (need !== '500') failures.push(`call-of-duty-kd-ratio-calculator: expected 500 kills needed got ${need}`);
      }
    },
    {
      slug: 'ea-fc-squad-rating-calculator',
      run: async () => {
        await page.goto(`${baseUrl}/?tool=ea-fc-squad-rating-calculator`, { waitUntil: 'networkidle' });
        for (let i=1;i<=11;i++) await page.fill(`#fcsP${i}`, '84');
        await page.fill('#fcsTarget', '85');
        await page.click('#fcsCalc');
        const avg = (await page.textContent('#fcsOutAvg')||'').trim();
        const need = (await page.textContent('#fcsOutNeed')||'').trim();
        if (avg !== '84') failures.push(`ea-fc-squad-rating-calculator: expected avg 84 got ${avg}`);
        if (need !== '11') failures.push(`ea-fc-squad-rating-calculator: expected 11 points needed got ${need}`);
      }
    },
    {
      slug: 'pokemon-go-cp-calculator',
      run: async () => {
        await page.goto(`${baseUrl}/?tool=pokemon-go-cp-calculator`, { waitUntil: 'networkidle' });
        await page.fill('#pgcBaseAtk', '250');
        await page.fill('#pgcBaseDef', '200');
        await page.fill('#pgcBaseSta', '200');
        await page.fill('#pgcIvAtk', '15');
        await page.fill('#pgcIvDef', '15');
        await page.fill('#pgcIvSta', '15');
        await page.fill('#pgcLevel', '40');
        await page.click('#pgcCalc');
        const cp = (await page.textContent('#pgcOutCp')||'').trim();
        const hp = (await page.textContent('#pgcOutHp')||'').trim();
        if (cp !== '3558') failures.push(`pokemon-go-cp-calculator: expected CP 3558 got ${cp}`);
        if (hp !== '169') failures.push(`pokemon-go-cp-calculator: expected HP 169 got ${hp}`);
      }
    },
    {
      slug: 'among-us-kill-cooldown-calculator',
      run: async () => {
        await page.goto(`${baseUrl}/?tool=among-us-kill-cooldown-calculator`, { waitUntil: 'networkidle' });
        await page.fill('#aukCooldown', '25');
        await page.fill('#aukPlayers', '8');
        await page.fill('#aukImpostors', '1');
        await page.fill('#aukWindow', '60');
        await page.click('#aukCalc');
        const kills = (await page.textContent('#aukOutKills')||'').trim();
        const need = (await page.textContent('#aukOutNeed')||'').trim();
        if (kills !== '3') failures.push(`among-us-kill-cooldown-calculator: expected 3 kills got ${kills}`);
        if (need !== '6') failures.push(`among-us-kill-cooldown-calculator: expected 6 needed got ${need}`);
      }
    },
    {
      slug: 'fraction-to-decimal',
      run: async () => {
        await page.goto(`${baseUrl}/?tool=fraction-to-decimal`, { waitUntil: 'networkidle' });
        await page.fill('#frac-in', '3/8');
        const msg = (await page.textContent('#frac-msg') || '').trim();
        if (!msg.includes('3/8') || !msg.includes('9.53 mm')) {
          failures.push(`fraction-to-decimal: 3/8 should equal 9.53 mm -> ${msg}`);
        }
        await page.fill('#frac-rev-in', '0.4375');
        await page.selectOption('#frac-rev-den', '16');
        const rev = (await page.textContent('#frac-rev-out') || '').trim();
        if (!rev.includes('7/16')) failures.push(`fraction-to-decimal: reverse 0.4375 at 1/16 should be 7/16 -> ${rev}`);
        const drill = (await page.textContent('#frac-drill') || '').trim();
        if (!drill.includes('Tap drill')) failures.push('fraction-to-decimal: drill cross-reference missing');
        await page.fill('#frac-rev-in', '11.11');
        await page.selectOption('#frac-rev-unit', 'mm');
        const revMm = (await page.textContent('#frac-rev-out') || '').trim();
        if (!revMm.includes('7/16')) failures.push(`fraction-to-decimal: 11.11 mm should round to 7/16 -> ${revMm}`);
      }
    },
    {
      slug: 'us-passport-photo-maker',
      run: async () => {
        await page.goto(`${baseUrl}/?tool=us-passport-photo-maker`, { waitUntil: 'networkidle' });
        await page.setInputFiles('#pp-file', { name: 'face.png', mimeType: 'image/png', buffer: createSamplePngBuffer() });
        await page.waitForFunction(
          () => (document.querySelector('#pp-status')?.textContent || '').includes('Loaded'),
          { timeout: 20000 }
        );
        const verdict = (await page.textContent('#pp-audit-verdict') || '').trim();
        if (!/checks pass/.test(verdict)) {
          failures.push(`us-passport-photo-maker: compliance verdict not produced -> ${verdict}`);
        }
        const attireOptions = await page.locator('#pp-attire option').count();
        if (attireOptions < 5) failures.push(`us-passport-photo-maker: expected 5+ attire presets got ${attireOptions}`);
        const batchCount = await page.locator('.pp-batch').count();
        if (batchCount < 10) failures.push(`us-passport-photo-maker: batch country list too short (${batchCount})`);
        await page.selectOption('#pp-attire', 'navy');
        await page.check('#pp-light-fix');
        if (!(await page.isChecked('#pp-thirds') === false)) {
          failures.push('us-passport-photo-maker: rule-of-thirds grid should start unchecked');
        }
      }
    },
    {
      slug: 'exif-metadata-remover',
      run: async () => {
        await page.goto(`${baseUrl}/?tool=exif-metadata-remover`, { waitUntil: 'networkidle' });
        await page.setInputFiles('#em-file', { name: 'photo.png', mimeType: 'image/png', buffer: createSamplePngBuffer() });
        await page.waitForFunction(
          () => !document.querySelector('#em-report')?.classList.contains('hidden'),
          { timeout: 25000 }
        );
        const presets = await page.locator('#em-preset option').count();
        if (presets < 4) failures.push(`exif-metadata-remover: expected 4 cleaning presets got ${presets}`);
        const [download] = await Promise.all([
          page.waitForEvent('download', { timeout: 20000 }),
          page.click('#em-export-json'),
        ]);
        if (!download.suggestedFilename().endsWith('.json')) {
          failures.push(`exif-metadata-remover: JSON report not downloaded (${download.suggestedFilename()})`);
        }
      }
    },
    {
      slug: 'qr-code-generator',
      run: async () => {
        await page.goto(`${baseUrl}/?tool=qr-code-generator`, { waitUntil: 'networkidle' });
        await page.fill('#qr-url', 'https://www.example.com/?fbclid=abc&utm_source=old');
        await page.check('#qr-compact-on');
        await page.waitForFunction(() => document.querySelector('#qr-final-link').value === 'https://example.com/', { timeout: 5000 });
        const compact = await page.inputValue('#qr-final-link');
        if (compact !== 'https://example.com/') failures.push(`qr-code-generator: compact link expected https://example.com/ got ${compact}`);
        await page.check('#qr-utm-on');
        await page.fill('#qr-utm-source', 'instagram');
        await page.fill('#qr-utm-medium', 'qr');
        await page.fill('#qr-utm-campaign', 'spring-menu');
        await page.waitForFunction(
          () => document.querySelector('#qr-final-link').value.includes('utm_campaign=spring-menu'),
          { timeout: 5000 }
        );
        const tagged = await page.inputValue('#qr-final-link');
        if (!tagged.includes('utm_source=instagram') || !tagged.includes('utm_medium=qr')) {
          failures.push(`qr-code-generator: UTM tags missing in ${tagged}`);
        }
        await page.click('button[data-mode="social"]');
        await page.click('button[data-platform="whatsapp"]');
        await page.fill('#qr-soc-handle', '+1 555 000 1234');
        await page.waitForFunction(() => document.querySelector('#qr-soc-url').value.length > 0, { timeout: 5000 });
        const socialUrl = await page.inputValue('#qr-soc-url');
        if (socialUrl !== 'https://wa.me/15550001234') {
          failures.push(`qr-code-generator: WhatsApp link expected https://wa.me/15550001234 got ${socialUrl}`);
        }
        await page.click('button[data-view="bulk"]');
        await page.selectOption('#qr-bulk-format', 'vcard');
        await page.fill(
          '#qr-bulk-input',
          'First Name,Last Name,Company,Phone,Email\nAva,Patel,Northwind,+1 555 0100,ava@example.com\nLiam,Chen,Bright Labs,+44 20 7946 0000,liam@example.com'
        );
        await page.click('#qr-bulk-generate');
        await page.waitForFunction(() => document.querySelectorAll('#qr-bulk-grid canvas').length === 2, { timeout: 5000 });
        const bulkStatus = await page.textContent('#qr-bulk-status');
        if (!bulkStatus.includes('2 contacts')) failures.push(`qr-code-generator: contacts CSV expected 2 contacts got "${bulkStatus}"`);
        const bar = await page.evaluate(() => document.querySelector('#qr-bulk-progress') !== null);
        if (!bar) failures.push('qr-code-generator: bulk progress bar missing');
      }
    },
    {
      slug: 'cumulative-gpa-calculator',
      run: async () => {
        await page.goto(`${baseUrl}/?tool=cumulative-gpa-calculator`, { waitUntil: 'networkidle' });
        let gpa = (await page.textContent('.cgpa-gpa') || '').trim();
        if (gpa !== '4.00') failures.push(`cumulative-gpa-calculator: default 3 cr A should be 4.00 got "${gpa}"`);
        await page.selectOption('.cgpa-grade-select', '3');
        gpa = (await page.textContent('.cgpa-gpa') || '').trim();
        if (gpa !== '3.00') failures.push(`cumulative-gpa-calculator: grade B (3.0) should be 3.00 got "${gpa}"`);
        await page.selectOption('#cgpa-scale', 'pct');
        await page.fill('.cgpa-grade-select', '80');
        gpa = (await page.textContent('.cgpa-gpa') || '').trim();
        if (gpa !== '80.00') failures.push(`cumulative-gpa-calculator: percentage 80 should be 80.00 got "${gpa}"`);
      }
    },
    {
      slug: 'weekly-study-timetable-generator',
      run: async () => {
        await page.goto(`${baseUrl}/?tool=weekly-study-timetable-generator`, { waitUntil: 'networkidle' });
        // Default seed: Math 6 + Science 4 + English 2 = 12h needed, 5 days * 4h = 20h available.
        const total = (await page.textContent('.wst-total') || '').trim();
        if (!total.includes('Needed: 12.0h/week')) failures.push(`weekly-study-timetable-generator: default needed hours wrong: "${total}"`);
        if (!total.includes('Available: 20.0h/week')) failures.push(`weekly-study-timetable-generator: default available hours wrong: "${total}"`);
        const dayCount = await page.locator('.wst-day-result').count();
        if (dayCount !== 5) failures.push(`weekly-study-timetable-generator: default 5 study days expected, got ${dayCount}`);
        // Overload case: 1 day * 1h available vs 12h needed.
        await page.fill('#wst-hours-per-day', '1');
        for (const day of ['tue','wed','thu','fri']) {
          await page.locator(`.wst-days input[value="${day}"]`).uncheck();
        }
        const warn = (await page.textContent('.wst-warning') || '').trim();
        if (!warn.includes('Overload')) failures.push(`weekly-study-timetable-generator: overload warning missing: "${warn}"`);
        const total2 = (await page.textContent('.wst-total') || '').trim();
        if (!total2.includes('Available: 1.0h/week')) failures.push(`weekly-study-timetable-generator: overloaded available wrong: "${total2}"`);
      }
    },
    {
      slug: 'free-printable-flashcard-maker-with-spaced-repetition-study',
      run: async () => {
        await page.goto(`${baseUrl}/?tool=free-printable-flashcard-maker-with-spaced-repetition-study`, { waitUntil: 'networkidle' });
        const total = (await page.textContent('.fc-stat-total') || '').trim();
        if (!total.includes('Cards: 6')) failures.push(`flashcard-maker: seed deck should have 6 cards, got "${total}"`);
        await page.click('.fc-add');
        await page.fill('.fc-import-text', 'bonjour | hello\nmerci | thanks');
        await page.click('.fc-import');
        const total2 = (await page.textContent('.fc-stat-total') || '').trim();
        if (!total2.includes('Cards: 9')) failures.push(`flashcard-maker: after add + import expected 9 cards, got "${total2}"`);
        await page.click('button[data-tab="study"]');
        await page.click('.fc-show-answer');
        await page.click('.fc-grade-good');
        const due = (await page.textContent('.fc-study-count') || '').trim();
        if (!due.includes('Due today: 8')) failures.push(`flashcard-maker: grading should leave 8 due, got "${due}"`);
        await page.click('button[data-tab="print"]');
        const preview = await page.locator('.fc-sheet-card').count();
        if (preview !== 4) failures.push(`flashcard-maker: print preview should show 4 cards, got ${preview}`);
      }
    },
    {
      slug: 'test-grade-curve-calculator-for-teachers',
      run: async () => {
        await page.goto(`${baseUrl}/?tool=test-grade-curve-calculator-for-teachers`, { waitUntil: 'networkidle' });
        const meanBefore = (await page.textContent('.gcc-mean-before') || '').trim();
        if (!meanBefore.includes('72.0%')) failures.push(`grade-curve: seed mean before should be 72.0, got "${meanBefore}"`);
        const meanAfter = (await page.textContent('.gcc-mean-after') || '').trim();
        if (!meanAfter.includes('77.0%')) failures.push(`grade-curve: flat +5 mean after should be 77.0, got "${meanAfter}"`);
        await page.selectOption('#gcc-method', 'sqrt');
        const sqrtFirst = (await page.textContent('.gcc-row .gcc-new') || '').trim();
        if (sqrtFirst !== '93.8%') failures.push(`grade-curve: sqrt curve on 88 should be 93.8, got "${sqrtFirst}"`);
        await page.selectOption('#gcc-method', 'top');
        const topSecond = (await page.locator('.gcc-row').nth(1).locator('.gcc-new').textContent() || '').trim();
        if (topSecond !== '100.0%') failures.push(`grade-curve: top score should scale to 100.0, got "${topSecond}"`);
        const distA = (await page.textContent('.gcc-dist-A') || '').trim();
        if (distA !== 'A: 2') failures.push(`grade-curve: scale-to-top A count should be 2, got "${distA}"`);
      }
    },
    {
      slug: 'job-offer-comparison-calculator-total-compensation',
      run: async () => {
        await page.goto(`${baseUrl}/?tool=job-offer-comparison-calculator-total-compensation`, { waitUntil: 'networkidle' });
        const offers = await page.locator('.joc-offer').count();
        if (offers !== 2) failures.push(`job-offer: seed should show 2 offers, got ${offers}`);
        const firstTotal = (await page.locator('.joc-rank-row').nth(0).locator('.joc-total').getAttribute('data-value') || '').trim();
        if (firstTotal !== '135600') failures.push(`job-offer: offer A adjusted total should be 135600, got "${firstTotal}"`);
        await page.fill('.joc-offer[data-offer="B"] .joc-base', '200000');
        await page.locator('.joc-offer[data-offer="B"] .joc-base').dispatchEvent('input');
        const newFirst = (await page.locator('.joc-rank-row').nth(0).locator('.joc-total').getAttribute('data-value') || '').trim();
        if (newFirst !== '217200') failures.push(`job-offer: offer B at 200k base should rank first with 217200, got "${newFirst}"`);
        const winner = (await page.textContent('.joc-winner') || '').trim();
        if (!winner.includes('Offer B')) failures.push(`job-offer: winner line should name Offer B, got "${winner}"`);
        await page.selectOption('#joc-currency', 'EUR');
        const firstMoney = (await page.textContent('.joc-total') || '').trim();
        if (!firstMoney.includes('€')) failures.push(`job-offer: EUR currency switch not applied, got "${firstMoney}"`);
        await page.click('.joc-add');
        const offers2 = await page.locator('.joc-offer').count();
        if (offers2 !== 3) failures.push(`job-offer: add offer should reach 3, got ${offers2}`);
      }
    },
    {
      slug: 'star-method-interview-answer-builder-with-practice-plan',
      run: async () => {
        await page.goto(`${baseUrl}/?tool=star-method-interview-answer-builder-with-practice-plan`, { waitUntil: 'networkidle' });
        const score = (await page.textContent('.star-score') || '').trim();
        if (!score.includes('100 / 100')) failures.push(`star-builder: sample should score 100, got "${score}"`);
        const time = (await page.textContent('.star-time') || '').trim();
        if (!time.includes('124 words')) failures.push(`star-builder: sample word count should be 124, got "${time}"`);
        await page.fill('.star-result', 'It went well and everyone was happy.');
        await page.locator('.star-result').dispatchEvent('input');
        const weak = (await page.textContent('.star-score') || '').trim();
        if (!weak.includes('70 / 100')) failures.push(`star-builder: weak result should score 70, got "${weak}"`);
        await page.click('.star-save');
        const saved = await page.locator('.star-saved-row').count();
        if (saved !== 1) failures.push(`star-builder: save should add one row, got ${saved}`);
        const plan = await page.locator('.star-plan-item').count();
        if (plan !== 5) failures.push(`star-builder: practice plan should have 5 items, got ${plan}`);
        await page.click('.star-plan-item .star-practice');
        const planCount = (await page.textContent('.star-plan-count') || '').trim();
        if (!planCount.includes('1 of 5')) failures.push(`star-builder: practice tick should count 1 of 5, got "${planCount}"`);
      }
    },
    {
      slug: 'startup-runway-and-cash-flow-forecast-calculator',
      run: async () => {
        await page.goto(`${baseUrl}/?tool=startup-runway-and-cash-flow-forecast-calculator`, { waitUntil: 'networkidle' });
        const runway = (await page.textContent('.rw-runway-value') || '').trim();
        if (!runway.includes('10.5 months')) failures.push(`runway: default runway should be 10.5 months, got "${runway}"`);
        const breakEven = (await page.textContent('.rw-breakeven') || '').trim();
        if (!breakEven.includes('Month 16')) failures.push(`runway: break-even should be month 16, got "${breakEven}"`);
        const rows = await page.locator('.rw-month-row').count();
        if (rows !== 18) failures.push(`runway: forecast should have 18 rows, got ${rows}`);
        const bear = Number(await page.locator('.rw-scenario[data-scenario="bear"]').getAttribute('data-runway'));
        const base = Number(await page.locator('.rw-scenario[data-scenario="base"]').getAttribute('data-runway'));
        const bull = Number(await page.locator('.rw-scenario[data-scenario="bull"]').getAttribute('data-runway'));
        if (!(bear < base)) failures.push(`runway: bear word count ordering wrong (${bear} vs ${base})`);
        if (!(bull >= base)) failures.push(`runway: bull ordering wrong (${bull} vs ${base})`);
        await page.fill('#rw-cash', '200000');
        await page.locator('#rw-cash').dispatchEvent('input');
        const longer = (await page.textContent('.rw-runway-value') || '').trim();
        if (!longer.includes('18+')) failures.push(`runway: extra cash should reach 18+ months, got "${longer}"`);
      }
    },
    {
      slug: 'utm-campaign-link-builder-with-bulk-tracking-export',
      run: async () => {
        await page.goto(`${baseUrl}/?tool=utm-campaign-link-builder-with-bulk-tracking-export`, { waitUntil: 'networkidle' });
        const score = (await page.textContent('.utm-score') || '').trim();
        if (!score.includes('100 / 100')) failures.push(`utm-builder: sample campaign should score 100, got "${score}"`);
        const url = (await page.textContent('.utm-url') || '').trim();
        if (!url.includes('utm_source=newsletter')) failures.push(`utm-builder: tagged URL missing utm_source, got "${url.slice(0, 90)}"`);
        await page.fill('#utm-source', 'News Letter');
        await page.locator('#utm-source').dispatchEvent('input');
        const messy = (await page.textContent('.utm-score') || '').trim();
        if (!messy.includes('80 / 100')) failures.push(`utm-builder: messy source should score 80, got "${messy}"`);
        await page.click('.utm-clear');
        const reset = (await page.textContent('.utm-score') || '').trim();
        if (!reset.includes('100 / 100')) failures.push(`utm-builder: sample reset should restore 100, got "${reset}"`);
        await page.click('.utm-save');
        const savedRows = await page.locator('.utm-saved-row').count();
        if (savedRows !== 1) failures.push(`utm-builder: save should add one row, got ${savedRows}`);
        await page.fill('.utm-bulk-input', 'https://example.com/one\nhttps://example.com/two | launch-b');
        await page.locator('.utm-bulk-input').dispatchEvent('input');
        await page.click('.utm-bulk-run');
        const bulkRows = await page.locator('.utm-bulk-ok').count();
        if (bulkRows !== 2) failures.push(`utm-builder: bulk builder should tag 2 links, got ${bulkRows}`);
      }
    },
    {
      slug: 'ab-test-significance-calculator-with-revenue-impact',
      run: async () => {
        await page.goto(`${baseUrl}/?tool=ab-test-significance-calculator-with-revenue-impact`, { waitUntil: 'networkidle' });
        const control = (await page.textContent('.ab-cr-a') || '').trim();
        if (!control.includes('10.00%')) failures.push(`ab-test: control rate should be 10.00%, got "${control}"`);
        const verdict = (await page.textContent('.ab-verdict') || '').trim();
        if (!verdict.includes('Variant B wins')) failures.push(`ab-test: sample should show a variant win, got "${verdict}"`);
        const needed = (await page.textContent('.ab-needed') || '').trim();
        if (!needed.includes('14,749')) failures.push(`ab-test: sample size should be 14,749, got "${needed}"`);
        await page.fill('#ab-conversions-b', '110');
        await page.locator('#ab-conversions-b').dispatchEvent('input');
        const weak = (await page.textContent('.ab-verdict') || '').trim();
        if (!weak.includes('No significant difference')) failures.push(`ab-test: 110/1000 should not be significant, got "${weak}"`);
        await page.click('.ab-sample');
        const reset = (await page.textContent('.ab-pvalue') || '').trim();
        if (!reset.includes('0.0355')) failures.push(`ab-test: sample reset should restore p=0.0355, got "${reset}"`);
      }
    },
    {
      slug: 'mortgage-calculator',
      run: async () => {
        await page.goto(`${baseUrl}/?tool=mortgage-calculator`, { waitUntil: 'networkidle' });
        // Defaults: price 400000, down 80000 → principal 320000, rate 6.5%, term 360
        // P&I ≈ $2,023 + escrow (400 + 125 + 150) → monthly outflow ≈ $2,698
        const getPayment = async () => {
          const text = await page.textContent('#mc-monthly-payment') || '';
          return Number(text.replace(/[^0-9.]/g, '')) || 0;
        };
        const p1 = await getPayment();
        if (!(p1 > 2500 && p1 < 2900)) {
          failures.push(`mortgage-calculator: default monthly payment out of range, got ${p1}`);
        }
        // Lower rate should lower the payment
        await page.fill('#mc-rate', '5.5');
        await page.locator('#mc-rate').dispatchEvent('input');
        await page.waitForTimeout(400);
        const p2 = await getPayment();
        if (!(p2 < p1)) {
          failures.push(`mortgage-calculator: lowering rate should reduce payment, ${p2} vs ${p1}`);
        }
        // Shorter term should raise the payment
        await page.selectOption('#mc-term', '180');
        await page.locator('#mc-term').dispatchEvent('input');
        await page.waitForTimeout(400);
        const p3 = await getPayment();
        if (!(p3 > p2)) {
          failures.push(`mortgage-calculator: shorter term should raise payment, ${p3} vs ${p2}`);
        }
      }
    },
    {
      slug: 'wedding-budget-calculator',
      run: async () => {
        await page.goto(`${baseUrl}/?tool=wedding-budget-calculator`, { waitUntil: 'networkidle' });
        // Defaults: planned sum = 33500 (venue 8000 + catering 7000 + attire 3000 + photo 3500 + flowers 2000 +
        // music 2000 + invites 800 + rings 3000 + transport 1500 + cake 1000 + favors 700 + misc 1000)
        const planned = (await page.textContent('#wbc-planned') || '').trim();
        if (!planned.includes('33,500')) {
          failures.push(`wedding-budget-calculator: default planned should be $33,500, got "${planned}"`);
        }
        // Zero actual spend with 150 guests → per-head 0
        const perHead = (await page.textContent('#wbc-perHead') || '').trim();
        if (!perHead.includes('0')) {
          failures.push(`wedding-budget-calculator: default per-head should be 0, got "${perHead}"`);
        }
        // Copy result link button present
        const copy = await page.locator('#wbc-copy-link').count();
        if (copy !== 1) {
          failures.push(`wedding-budget-calculator: copy link button missing, got ${copy}`);
        }
      }
    },
    {
      slug: "social-media-character-counter-multi-platform",
      run: async () => {
        await page.goto(`${baseUrl}/?tool=social-media-character-counter-multi-platform`, { waitUntil: "networkidle" });
        await page.fill("#smc-text", "Hello world");
        await page.locator("#smc-text").dispatchEvent("input");
        const chars = (await page.textContent(".smc-chip.chars") || "").trim();
        if (!chars.includes("11")) failures.push(`social-media-counter: "Hello world" should be 11 chars, got "${chars}"`);
        await page.click(".smc-clear");
        const after = (await page.textContent(".smc-chip.chars") || "").trim();
        if (!after.includes("0")) failures.push(`social-media-counter: clear should reset to 0, got "${after}"`);
        await page.fill("#smc-text", "Hi there!");
        await page.locator("#smc-text").dispatchEvent("input");
        const updated = (await page.textContent(".smc-chip.chars") || "").trim();
        if (!updated.includes("9")) failures.push(`social-media-counter: "Hi there!" should be 9 chars, got "${updated}"`);
      }
    },
  ];
  for (const c of cases) {
    try { await c.run(); } catch (e) { failures.push(`${c.slug}: ${e.message}`); }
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
      } else {
        await autoInteractTool(page);
      }
      if (pageErrors.length > 0) {
        errors.push(`${tool.slug}: pageerror -> ${pageErrors.join('; ')}`);
      }
      page.off('pageerror', onError);
    }

    const pdfFailures = await testPdfTools(page, baseUrl);
    errors.push(...pdfFailures);

    await page.evaluate(() => {
      try { localStorage.clear(); } catch (e) {}
    });
    const exactFailures = await runExactTests(page, baseUrl);
    errors.push(...exactFailures);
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
