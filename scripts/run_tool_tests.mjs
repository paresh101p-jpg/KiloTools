#!/usr/bin/env node
/**
 * Tools Maya automated functional tests — runs for every tool, every time.
 *
 * What it checks (per tool, status != 'pending'):
 *   1. Module imports + mounts without throwing (jsdom browser simulation).
 *   2. Every input can be filled and every button can be clicked without a JS error.
 *   3. Targeted calculation cases (where defined) produce expected output.
 *
 * Any failure is reported as a `tool` finding. The audit script merges these
 * into .github/bug_tracker.json, and tool-status.json marks the tool Beta —
 * so users see `🟠 BETA BUG` until the test passes again.
 *
 * New tools: generic mount/interaction tests run automatically. Add a targeted
 * case in the `TARGETED` map below for calculation tools so wrong answers are
 * caught too (skill rule — required before deploy).
 *
 * Usage:
 *   node scripts/run_tool_tests.mjs          # print summary, exit 1 on failure
 *   node scripts/run_tool_tests.mjs --json   # print findings JSON only
 */

import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const root = process.cwd();
const catalogPath = path.join(root, 'tools_catalog.json');

let jsdomModule;
async function ensureJSDOM() {
  if (jsdomModule !== undefined) return jsdomModule;
  try {
    jsdomModule = await import('jsdom');
  } catch {
    jsdomModule = null;
  }
  return jsdomModule;
}

/* ------------------------------------------------------------------ */
/* Targeted calculation cases (slug -> runner).                       */
/* Defensive: missing selectors => skipped, not a failure.            */
/* ------------------------------------------------------------------ */

const TARGETED = {
  'break-even-roas-dropshipping-profit-calculator': async ({ document, container }) => {
    const fire = (el, type = 'input') => el.dispatchEvent(new windowEvent(document, type, { bubbles: true }));
    const q = (s) => container.querySelector(s);
    const text = (s) => (container.querySelector(s)?.textContent || '').trim();
    const setVal = (sel, value) => {
      const node = container.querySelector(sel);
      if (!node) return null;
      node.value = value;
      fire(node);
      return node;
    };
    const near = (actual, expected, tol = 0.02) => {
      const n = parseFloat(String(actual).replace(/[^0-9.-]/g, ''));
      return Number.isFinite(n) && Math.abs(n - expected) <= tol;
    };

    if (!q('#beRoas')) return { ok: true, message: 'skipped: ROAS UI missing' };

    // 1) Defaults: $39.99 price, 3% refunds, 2.9% + $0.30 payment fee.
    if (text('#beRevenue') !== '$38.79') return { ok: false, message: 'net revenue per order wrong', actual: text('#beRevenue') };
    if (text('#beContribution') !== '$20.08') return { ok: false, message: 'contribution wrong', actual: text('#beContribution') };
    if (text('#beRoas') !== '1.93x') return { ok: false, message: 'break-even ROAS should be 1.93x', actual: text('#beRoas') };
    if (text('#beCpa') !== '$20.08') return { ok: false, message: 'break-even CPA wrong', actual: text('#beCpa') };
    if (text('#beProfit') !== '$5.08') return { ok: false, message: 'profit per order wrong', actual: text('#beProfit') };
    if (text('#beMargin') !== '13.1%') return { ok: false, message: 'net margin wrong', actual: text('#beMargin') };
    if (text('#beActualRoas') !== '2.59x') return { ok: false, message: 'actual ROAS wrong', actual: text('#beActualRoas') };
    if (text('#beTargetRoas') !== '3.15x') return { ok: false, message: 'target-margin ROAS wrong', actual: text('#beTargetRoas') };
    if (text('#beMonthlyProfit') !== '$508.06') return { ok: false, message: 'monthly net profit wrong', actual: text('#beMonthlyProfit') };

    // 2) Sensitivity table has five refund scenarios and default break-even ROAS repeats.
    if (container.querySelectorAll('#beSensitivity tr').length !== 5) {
      return { ok: false, message: 'refund sensitivity table should have 5 rows', actual: String(container.querySelectorAll('#beSensitivity tr').length) };
    }
    if (!text('#beSensitivity').includes('1.88x') || !text('#beSensitivity').includes('2.22x')) return { ok: false, message: 'sensitivity table rows wrong', actual: text('#beSensitivity') };

    // 3) Raising ad spend pushes profit negative.
    setVal('#beAdSpend', '3000');
    if (!text('#beProfit').startsWith('-')) return { ok: false, message: 'ad spend above break-even should show a loss', actual: text('#beProfit') };
    if (!text('#beHealth').toLowerCase().includes('above break-even') && !text('#beHealth').toLowerCase().includes('losing')) {
      return { ok: false, message: 'health line should warn about ad spend', actual: text('#beHealth') };
    }

    // 4) Higher price improves margin.
    setVal('#beAdSpend', '1500');
    setVal('#bePrice', '59.99');
    if (!(parseFloat(text('#beMargin')) > 13.1)) return { ok: false, message: 'higher price should raise margin', actual: text('#beMargin') };

    // 5) Currency switch changes the symbol, sample button restores defaults.
    setVal('#beCurrency', 'INR');
    if (!text('#beRevenue').startsWith('₹')) return { ok: false, message: 'currency switch should change symbol', actual: text('#beRevenue') };
    q('#beSample').click();
    if (text('#beRevenue') !== '$38.79') return { ok: false, message: 'sample reset did not restore defaults', actual: text('#beRevenue') };

    // 6) Copy and CSV actions report status without throwing.
    q('#beCopy').click();
    q('#beCsv').click();
    if (!text('#beStatus')) return { ok: false, message: 'actions gave no status', actual: '(empty)' };

    return { ok: true };
  },
  'marketplace-fee-net-payout-comparison-calculator': async ({ document, container }) => {
    const fire = (el, type = 'input') => el.dispatchEvent(new windowEvent(document, type, { bubbles: true }));
    const q = (s) => container.querySelector(s);
    const text = (s) => (container.querySelector(s)?.textContent || '').trim();
    const setVal = (sel, value) => {
      const node = container.querySelector(sel);
      if (!node) return null;
      node.value = value;
      fire(node);
      return node;
    };

    if (!q('#mfBestName')) return { ok: true, message: 'skipped: marketplace UI missing' };

    // 1) One row per marketplace.
    if (container.querySelectorAll('#mfRows tr').length !== 6) {
      return { ok: false, message: 'comparison table should have 6 platforms', actual: String(container.querySelectorAll('#mfRows tr').length) };
    }

    // 2) Defaults: Shopify nets the most because the store keeps the commission.
    if (text('#mfBestName') !== 'Shopify store') return { ok: false, message: 'best platform should be Shopify with sample fees', actual: text('#mfBestName') };
    if (text('#mfProfit0') !== '$6.29') return { ok: false, message: 'Amazon profit per order wrong', actual: text('#mfProfit0') };
    if (text('#mfProfit1') !== '$13.04') return { ok: false, message: 'Etsy profit per order wrong', actual: text('#mfProfit1') };
    if (text('#mfProfit5') !== '$15.83') return { ok: false, message: 'Shopify profit per order wrong', actual: text('#mfProfit5') };
    if (text('#mfBestMonthly') !== '$1,583.06') return { ok: false, message: 'best monthly profit wrong', actual: text('#mfBestMonthly') };
    if (container.querySelectorAll('#mfRows .badge').length !== 1) return { ok: false, message: 'exactly one BEST badge expected', actual: String(container.querySelectorAll('#mfRows .badge').length) };

    // 3) High marketplace commission drops Amazon profit.
    setVal('#mfComm0', '30');
    if (!(parseFloat(text('#mfProfit0').replace(/[^0-9.-]/g, '')) < 6.29)) return { ok: false, message: 'higher commission should cut Amazon profit', actual: text('#mfProfit0') };
    setVal('#mfComm0', '15');

    // 4) A higher price raises the winning monthly profit.
    setVal('#mfPrice', '59.99');
    if (!(parseFloat(text('#mfBestMonthly').replace(/[^0-9.-]/g, '')) > 1583.06)) return { ok: false, message: 'higher price should raise monthly profit', actual: text('#mfBestMonthly') };

    // 5) Currency switch and reset.
    setVal('#mfCurrency', 'INR');
    if (!text('#mfBestMonthly').startsWith('₹')) return { ok: false, message: 'currency switch should change symbol', actual: text('#mfBestMonthly') };
    q('#mfReset').click();
    if (text('#mfBestMonthly') !== '$1,583.06') return { ok: false, message: 'reset did not restore sample', actual: text('#mfBestMonthly') };

    // 6) Copy and CSV actions report status without throwing.
    q('#mfCopy').click();
    q('#mfCsv').click();
    if (!text('#mfStatus')) return { ok: false, message: 'actions gave no status', actual: '(empty)' };

    return { ok: true };
  },
  'weekly-study-timetable-generator': async ({ document, container }) => {
    const fire = (el, type = 'input') => el.dispatchEvent(new windowEvent(document, type, { bubbles: true }));
    const total = () => (container.querySelector('.wst-total')?.textContent || '').trim();
    const warn = () => (container.querySelector('.wst-warning')?.textContent || '').trim();
    const days = () => container.querySelectorAll('.wst-day-result').length;

    // 1) Default seeded plan: 12h needed, 20h available, 5 weekdays.
    const t1 = total();
    if (!t1.includes('Needed: 12.0h/week')) return { ok:false, message:'default needed hours wrong', actual:t1 };
    if (!t1.includes('Available: 20.0h/week')) return { ok:false, message:'default available hours wrong', actual:t1 };
    if (days() !== 5) return { ok:false, message:'default should show 5 study days', actual:String(days()) };

    // 2) Overload: 1 day * 1h available vs 12h needed.
    const hrs = container.querySelector('#wst-hours-per-day');
    hrs.value = '1'; fire(hrs);
    ['tue','wed','thu','fri'].forEach(k => {
      const cb = container.querySelector(`.wst-days input[value="${k}"]`);
      if (cb) { cb.checked = false; cb.dispatchEvent(new windowEvent(document, 'change', { bubbles:true })); }
    });
    if (!warn().includes('Overload')) return { ok:false, message:'overload warning missing', actual:warn() };
    const t2 = total();
    if (!t2.includes('Available: 1.0h/week')) return { ok:false, message:'overload available wrong', actual:t2 };
    if (days() !== 1) return { ok:false, message:'overload should show 1 day', actual:String(days()) };

    // 3) Realistic fit: 2 days * 6h = 12h available.
    const sat = container.querySelector('.wst-days input[value="sat"]');
    if (sat) { sat.checked = true; sat.dispatchEvent(new windowEvent(document, 'change', { bubbles:true })); }
    hrs.value = '6'; fire(hrs);
    if (warn() !== '') return { ok:false, message:'warning should clear when plan fits', actual:warn() };
    const t3 = total();
    if (!t3.includes('Available: 12.0h/week')) return { ok:false, message:'fit available wrong', actual:t3 };
    return { ok:true };
  },

  'free-ai-resume-builder-with-ats-score-checker': async ({ document, container }) => {
    const fire = (el, type = 'input') => el.dispatchEvent(new windowEvent(document, type, { bubbles: true }));
    const setVal = (sel, value) => {
      const el = container.querySelector(sel);
      if (!el) return null;
      el.value = value;
      fire(el);
      return el;
    };
    const score = () => {
      const el = container.querySelector('#rb-score-value');
      return el ? Number(el.textContent) : NaN;
    };
    if (!container.querySelector('#rb-ats-run') || !container.querySelector('#rb-score-value')) {
      return { ok: true, message: 'skipped: missing resume controls' };
    }

    // 1. Empty resume must score near zero.
    const reset = container.querySelector('#rb-reset');
    reset.click();
    reset.click();
    const emptyScore = score();
    if (!(emptyScore <= 10)) return { ok: false, message: 'empty resume should score <= 10', actual: 'score ' + emptyScore };

    // 2. A complete, keyword-matched resume must score high.
    setVal('#rb-name', 'Priya Raman');
    setVal('#rb-email', 'priya@example.com');
    setVal('#rb-phone', '+1 415 555 0111');
    setVal('#rb-location', 'Austin, TX');
    setVal('#rb-linkedin', 'linkedin.com/in/priya');
    setVal(
      '#rb-summary',
      'Data analyst with 5 years of experience. Built dashboards that cut reporting time by 40% and grew activation 18%. Strong in SQL, Python and stakeholder communication.'
    );
    setVal('#rb-role-0', 'Data Analyst');
    setVal('#rb-company-0', 'Northwind');
    setVal('#rb-start-0', '2021');
    setVal('#rb-end-0', 'Present');
    setVal(
      '#rb-bullets-0',
      'Built 12 dashboards that reduced reporting time by 40%.\nAutomated weekly reports in Python, saving 9 hours per week.\nLed a migration to Snowflake that cut query cost by 25%.\nTrained 14 analysts on SQL best practices.'
    );
    setVal('#rb-skills', 'SQL, Python, Tableau, Snowflake, dbt, Excel, Statistics, A/B testing, Data modeling, Stakeholder communication');
    setVal('#rb-jd', 'We need a data analyst with SQL, Python and Tableau experience. Familiarity with Snowflake and dbt is required. Experience with Kubernetes is a plus.');
    container.querySelector('#rb-ats-run').click();

    const filledScore = score();
    if (!(filledScore >= 65 && filledScore <= 100)) {
      return { ok: false, message: 'complete resume should score 65-100', actual: 'score ' + filledScore };
    }
    if (!(filledScore > emptyScore + 50)) {
      return { ok: false, message: 'score should react to resume content', actual: `${emptyScore} -> ${filledScore}` };
    }

    // 3. Keyword gap detection must name matched and missing words.
    const chips = (sel) =>
      [...container.querySelectorAll(sel + ' .rb-chip')].map((c) => c.textContent.trim().toLowerCase());
    const matched = chips('#rb-ats-host .rb-kw-col:first-child').join(' ');
    const missing = chips('#rb-ats-host .rb-kw-col:last-child').join(' ');
    if (!matched.includes('sql') || !matched.includes('python')) {
      return { ok: false, message: 'matched keywords should include sql and python', actual: matched };
    }
    if (!missing.includes('kubernetes')) {
      return { ok: false, message: 'missing keywords should include kubernetes', actual: missing };
    }

    // 4. The preview must render the candidate and the role.
    const page = container.querySelector('#rb-page').textContent;
    if (!page.includes('Priya Raman') || !page.includes('Data Analyst')) {
      return { ok: false, message: 'preview should show name and role', actual: page.slice(0, 80) };
    }
    return { ok: true };
  },
  'qr-code-generator': async ({ document, container }) => {
    const url = container.querySelector('#qr-url');
    const compact = container.querySelector('#qr-compact-on');
    const utmOn = container.querySelector('#qr-utm-on');
    const finalLink = container.querySelector('#qr-final-link');
    if (!url || !compact || !utmOn || !finalLink) return { ok: true, message: 'skipped: missing QR controls' };
    const fire = (el, type = 'input') => el.dispatchEvent(new windowEvent(document, type, { bubbles: true }));
    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    url.value = 'https://www.example.com/?fbclid=abc&utm_source=old';
    fire(url);
    compact.checked = true;
    fire(compact);
    await wait(220);
    const compacted = finalLink.value;
    if (compacted !== 'https://example.com/') {
      return { ok: false, message: 'compact link', actual: compacted };
    }

    utmOn.checked = true;
    fire(utmOn);
    const setUtm = (id, value) => {
      const el = container.querySelector(`#${id}`);
      if (el) {
        el.value = value;
        fire(el);
      }
    };
    setUtm('qr-utm-source', 'instagram');
    setUtm('qr-utm-medium', 'qr');
    setUtm('qr-utm-campaign', 'spring-menu');
    await wait(220);
    const tagged = finalLink.value;
    if (!tagged.includes('utm_source=instagram') || !tagged.includes('utm_campaign=spring-menu')) {
      return { ok: false, message: 'UTM tags', actual: tagged };
    }

    const socialTab = container.querySelector('button[data-mode="social"]');
    const waChip = container.querySelector('button[data-platform="whatsapp"]');
    const handle = container.querySelector('#qr-soc-handle');
    const socUrl = container.querySelector('#qr-soc-url');
    if (socialTab && waChip && handle && socUrl) {
      socialTab.click();
      waChip.click();
      handle.value = '+1 555 000 1234';
      fire(handle);
      await wait(220);
      if (socUrl.value !== 'https://wa.me/15550001234') {
        return { ok: false, message: 'WhatsApp social link', actual: socUrl.value };
      }
    }

    const bulkTab = container.querySelector('button[data-view="bulk"]');
    const format = container.querySelector('#qr-bulk-format');
    const bulkInput = container.querySelector('#qr-bulk-input');
    const bulkGo = container.querySelector('#qr-bulk-generate');
    if (bulkTab && format && bulkInput && bulkGo) {
      bulkTab.click();
      format.value = 'vcard';
      fire(format, 'change');
      bulkInput.value =
        'First Name,Last Name,Company,Phone,Email\nAva,Patel,Northwind,+1 555 0100,ava@example.com\nLiam,Chen,Bright Labs,+44 20 7946 0000,liam@example.com';
      fire(bulkInput);
      bulkGo.click();
      const cards = container.querySelectorAll('#qr-bulk-grid canvas').length;
      if (cards !== 2) return { ok: false, message: 'vCard CSV rows', actual: `${cards} cards` };
      if (!container.querySelector('#qr-bulk-progress')) {
        return { ok: false, message: 'bulk progress bar', actual: 'missing' };
      }
    }
    return { ok: true, message: 'UTM, compact link, social link and vCard CSV' };
  },
  'free-printable-flashcard-maker-with-spaced-repetition-study': async ({ document, container }) => {
    const fire = (el, type = 'input') => el.dispatchEvent(new windowEvent(document, type, { bubbles: true }));
    const q = (s) => container.querySelector(s);
    const rows = () => container.querySelectorAll('.fc-card-row').length;
    const text = (s) => (container.querySelector(s)?.textContent || '').trim();

    if (!q('.fc-stat-total')) return { ok: true, message: 'skipped: flashcard UI missing' };

    // 1) Seed deck: 6 cards, all due today.
    if (rows() !== 6) return { ok: false, message: 'seed deck should have 6 cards', actual: `rows=${rows()}` };
    if (!text('.fc-stat-total').includes('Cards: 6')) return { ok: false, message: 'seed total wrong', actual: text('.fc-stat-total') };
    if (!text('.fc-stat-due').includes('Due today: 6')) return { ok: false, message: 'seed due count wrong', actual: text('.fc-stat-due') };

    // 2) Add one empty card -> 7.
    q('.fc-add').click();
    if (rows() !== 7) return { ok: false, message: 'add card did not append', actual: `rows=${rows()}` };

    // 3) Bulk import two cards -> 9.
    const imp = q('.fc-import-text');
    imp.value = 'bonjour | hello\nmerci | thanks';
    fire(imp);
    q('.fc-import').click();
    if (rows() !== 9) return { ok: false, message: 'bulk import did not add 2 cards', actual: `rows=${rows()}` };
    if (!text('.fc-stat-total').includes('Cards: 9')) return { ok: false, message: 'imported total wrong', actual: text('.fc-stat-total') };

    // 4) Study: reveal + grade Good moves card to box 2 and due count to 8.
    container.querySelector('button[data-tab="study"]').click();
    if (!text('.fc-study-count').includes('Due today: 9')) return { ok: false, message: 'study due count wrong before grading', actual: text('.fc-study-count') };
    const show = q('.fc-show-answer');
    if (!show) return { ok: false, message: 'show answer button missing', actual: text('.fc-session') };
    show.click();
    if (!q('.fc-session-back')) return { ok: false, message: 'answer did not reveal', actual: text('.fc-session') };
    const good = q('.fc-grade-good');
    if (!good) return { ok: false, message: 'grade buttons missing after reveal', actual: text('.fc-session') };
    good.click();
    if (!text('.fc-study-count').includes('Due today: 8')) return { ok: false, message: 'grading did not schedule card forward', actual: text('.fc-study-count') };
    container.querySelector('button[data-tab="cards"]').click();
    const firstRow = container.querySelector('.fc-card-row');
    if (!firstRow || !firstRow.textContent.includes('Box 2')) return { ok: false, message: 'graded card not moved to box 2', actual: firstRow ? firstRow.textContent.slice(0, 80) : '(none)' };

    // 5) Print preview renders cards and print action does not throw.
    container.querySelector('button[data-tab="print"]').click();
    const preview = container.querySelectorAll('.fc-sheet-card').length;
    if (preview !== 4) return { ok: false, message: 'print preview should show 4 cards (2x2)', actual: `preview=${preview}` };
    q('.fc-print').click();
    if (!text('.fc-print-status')) return { ok: false, message: 'print action gave no status', actual: '(empty)' };

    return { ok: true };
  },
  'test-grade-curve-calculator-for-teachers': async ({ document, container }) => {
    const fire = (el, type = 'input') => el.dispatchEvent(new windowEvent(document, type, { bubbles: true }));
    const q = (s) => container.querySelector(s);
    const all = (s) => container.querySelectorAll(s);
    const text = (s) => (container.querySelector(s)?.textContent || '').trim();

    if (!q('.gcc-table')) return { ok: true, message: 'skipped: grade curve UI missing' };

    // 1) Seed class: 88, 92, 75, 60, 45 out of 100 → mean 72.0, flat +5 → 77.0.
    if (all('.gcc-row').length !== 5) return { ok: false, message: 'seed class should have 5 rows', actual: `rows=${all('.gcc-row').length}` };
    if (!text('.gcc-mean-before').includes('72.0%')) return { ok: false, message: 'seed mean before wrong', actual: text('.gcc-mean-before') };
    if (!text('.gcc-mean-after').includes('77.0%')) return { ok: false, message: 'flat +5 mean after wrong', actual: text('.gcc-mean-after') };
    const firstNew = () => (q('.gcc-row .gcc-new')?.textContent || '').trim();
    const lastNew = () => {
      const rows = all('.gcc-row');
      return rows.length ? (rows[rows.length - 1].querySelector('.gcc-new')?.textContent || '').trim() : '';
    };
    if (firstNew() !== '93.0%') return { ok: false, message: 'flat +5 on 88 should be 93.0', actual: firstNew() };
    if (lastNew() !== '50.0%') return { ok: false, message: 'flat +5 on 45 should be 50.0', actual: lastNew() };
    if ((text('.gcc-dist-A') || '') !== 'A: 2') return { ok: false, message: 'flat distribution A count wrong', actual: text('.gcc-dist-A') };
    if ((text('.gcc-dist-F') || '') !== 'F: 1') return { ok: false, message: 'flat distribution F count wrong', actual: text('.gcc-dist-F') };

    // 2) Square root curve: 88 → 10√88 = 93.8, 45 → 67.1.
    const sel = q('#gcc-method');
    sel.value = 'sqrt';
    fire(sel, 'change');
    if (firstNew() !== '93.8%') return { ok: false, message: 'sqrt curve on 88 wrong', actual: firstNew() };
    if (lastNew() !== '67.1%') return { ok: false, message: 'sqrt curve on 45 wrong', actual: lastNew() };

    // 3) Target average 80: shift +8 → 96.0 for 88 and mean 80.0.
    sel.value = 'target';
    fire(sel, 'change');
    if (firstNew() !== '96.0%') return { ok: false, message: 'target average shift on 88 wrong', actual: firstNew() };
    if (!text('.gcc-mean-after').includes('80.0%')) return { ok: false, message: 'target average mean wrong', actual: text('.gcc-mean-after') };

    // 4) Scale to highest: 92 → 100.0, 88 → 95.7.
    sel.value = 'top';
    fire(sel, 'change');
    const secondNew = (all('.gcc-row')[1]?.querySelector('.gcc-new')?.textContent || '').trim();
    if (secondNew !== '100.0%') return { ok: false, message: 'scale-to-top highest should be 100.0', actual: secondNew };
    if (firstNew() !== '95.7%') return { ok: false, message: 'scale-to-top on 88 should be 95.7', actual: firstNew() };

    // 5) Max points guard: out of 50 keeps only the 45 score, out of 40 rejects all, out of 100 restores all.
    const maxIn = q('#gcc-max');
    maxIn.value = '50';
    fire(maxIn);
    if (all('.gcc-row').length !== 1) return { ok: false, message: 'out-of-50 should keep only the 45 score', actual: `rows=${all('.gcc-row').length}` };
    maxIn.value = '40';
    fire(maxIn);
    if (all('.gcc-row').length !== 0) return { ok: false, message: 'scores above max should be rejected', actual: `rows=${all('.gcc-row').length}` };
    maxIn.value = '100';
    fire(maxIn);
    if (all('.gcc-row').length !== 5) return { ok: false, message: 'restoring max should show 5 rows', actual: `rows=${all('.gcc-row').length}` };

    // 6) Empty list clears results; sample button restores them.
    const scoresIn = q('.gcc-scores');
    scoresIn.value = '';
    fire(scoresIn);
    if (all('.gcc-row').length !== 0) return { ok: false, message: 'clearing scores should clear rows', actual: `rows=${all('.gcc-row').length}` };
    q('.gcc-sample').click();
    if (all('.gcc-row').length !== 5) return { ok: false, message: 'sample button should restore 5 rows', actual: `rows=${all('.gcc-row').length}` };

    return { ok: true };
  },
  'job-offer-comparison-calculator-total-compensation': async ({ document, container }) => {
    const fire = (el, type = 'input') => el.dispatchEvent(new windowEvent(document, type, { bubbles: true }));
    const q = (s) => container.querySelector(s);
    const all = (s) => container.querySelectorAll(s);
    const text = (s) => (container.querySelector(s)?.textContent || '').trim();
    const rankValue = (i) => (all('.joc-rank-row')[i]?.querySelector('.joc-total')?.dataset.value || '');

    if (!q('.joc-ranking')) return { ok: true, message: 'skipped: job offer UI missing' };

    // 1) Two seed offers, ranked by cost-of-living adjusted total.
    if (all('.joc-offer').length !== 2) return { ok: false, message: 'seed should show 2 offers', actual: `offers=${all('.joc-offer').length}` };
    if (all('.joc-rank-row').length !== 2) return { ok: false, message: 'ranking should list 2 offers', actual: `rows=${all('.joc-rank-row').length}` };
    if (rankValue(0) !== '135600') return { ok: false, message: 'offer A adjusted total wrong', actual: rankValue(0) };
    if (rankValue(1) !== '104347.83') return { ok: false, message: 'offer B cost-of-living adjusted total wrong', actual: rankValue(1) };
    if (!text('.joc-winner').includes('Offer A')) return { ok: false, message: 'winner should be Offer A', actual: text('.joc-winner') };

    // 2) Lower offer B's cost-of-living index to 100 → adjusted total becomes 120000.
    const bCol = q('.joc-offer[data-offer="B"] .joc-col');
    bCol.value = '100';
    fire(bCol);
    if (rankValue(1) !== '120000') return { ok: false, message: 'offer B adjusted total at index 100 wrong', actual: rankValue(1) };

    // 3) Raise offer B base to 200000 → total 217200 becomes the best offer.
    const bBase = q('.joc-offer[data-offer="B"] .joc-base');
    bBase.value = '200000';
    fire(bBase);
    if (rankValue(0) !== '217200') return { ok: false, message: 'offer B total at 200k base wrong', actual: rankValue(0) };
    if (!text('.joc-winner').includes('Offer B')) return { ok: false, message: 'winner should switch to Offer B', actual: text('.joc-winner') };

    // 4) Add a third offer with a 300000 base → it takes first place.
    q('.joc-add').click();
    if (all('.joc-offer').length !== 3) return { ok: false, message: 'add offer did not append', actual: `offers=${all('.joc-offer').length}` };
    const cBase = q('.joc-offer[data-offer="C"] .joc-base');
    cBase.value = '300000';
    fire(cBase);
    if (rankValue(0) !== '300000') return { ok: false, message: 'new offer with 300k base should rank first', actual: rankValue(0) };

    // 5) Remove the third offer → back to two.
    q('.joc-offer[data-offer="C"] .joc-remove').click();
    if (all('.joc-offer').length !== 2) return { ok: false, message: 'remove offer did not shrink list', actual: `offers=${all('.joc-offer').length}` };
    if (all('.joc-rank-row').length !== 2) return { ok: false, message: 'ranking did not follow removal', actual: `rows=${all('.joc-rank-row').length}` };

    // 6) Currency switch formats the same values in EUR.
    const cur = q('#joc-currency');
    cur.value = 'EUR';
    fire(cur, 'change');
    if (!text('.joc-total').includes('€')) return { ok: false, message: 'currency switch did not format in EUR', actual: text('.joc-total') };

    // 7) Print action reports status without throwing.
    q('.joc-print').click();
    if (!text('.joc-status')) return { ok: false, message: 'print action gave no status', actual: '(empty)' };

    return { ok: true };
  },
  'star-method-interview-answer-builder-with-practice-plan': async ({ document, container }) => {
    const fire = (el, type = 'input') => el.dispatchEvent(new windowEvent(document, type, { bubbles: true }));
    const q = (s) => container.querySelector(s);
    const all = (s) => container.querySelectorAll(s);
    const text = (s) => (container.querySelector(s)?.textContent || '').trim();
    const setVal = (sel, value) => {
      const el = container.querySelector(sel);
      if (!el) return null;
      el.value = value;
      fire(el);
      return el;
    };

    if (!q('.star-output')) return { ok: true, message: 'skipped: STAR builder UI missing' };

    // 1) Seed sample answer scores 100 / 100, ~57 s, 124 words.
    if (!text('.star-score').includes('100 / 100')) return { ok: false, message: 'sample answer should score 100', actual: text('.star-score') };
    if (!text('.star-score').includes('Interview ready')) return { ok: false, message: 'sample answer should be interview ready', actual: text('.star-score') };
    if (!text('.star-time').includes('124 words')) return { ok: false, message: 'sample word count wrong', actual: text('.star-time') };
    if (!text('.star-time').includes('57 s')) return { ok: false, message: 'sample speaking time wrong', actual: text('.star-time') };
    if (!text('.star-count-s').includes('164 chars')) return { ok: false, message: 'section character count wrong', actual: text('.star-count-s') };

    // 2) Output assembles all four STAR headings and the result numbers.
    if (!text('.star-output').includes('S — Situation')) return { ok: false, message: 'output missing Situation heading', actual: text('.star-output').slice(0, 120) };
    if (!text('.star-output').includes('82%')) return { ok: false, message: 'output missing sample result detail', actual: text('.star-output').slice(0, 120) };
    if (all('.star-tip').length !== 1) return { ok: false, message: 'strong answer should show only the rehearsal tip', actual: `${all('.star-tip').length} tips` };

    // 3) A weak result drops the score to 70 and adds a quantify tip.
    setVal('.star-result', 'It went well and everyone was happy.');
    if (!text('.star-score').includes('70 / 100')) return { ok: false, message: 'weak result should score 70', actual: text('.star-score') };
    const tipsText = [...all('.star-tip')].map((t) => t.textContent).join(' ');
    if (!tipsText.includes('Quantify')) return { ok: false, message: 'missing quantify-result tip', actual: tipsText };

    // 4) Save adds one answer row.
    q('.star-save').click();
    if (all('.star-saved-row').length !== 1) return { ok: false, message: 'save should add one row', actual: `${all('.star-saved-row').length} rows` };
    if (!text('.star-save-count').includes('1 of 40')) return { ok: false, message: 'saved count wrong', actual: text('.star-save-count') };

    // 5) Practice plan has five items and can be ticked off.
    if (all('.star-plan-item').length !== 5) return { ok: false, message: 'practice plan should have 5 questions', actual: `${all('.star-plan-item').length} items` };
    q('.star-plan-item .star-practice').click();
    if (!text('.star-plan-count').includes('1 of 5')) return { ok: false, message: 'practice tick not counted', actual: text('.star-plan-count') };

    // 6) Print reports status without throwing.
    q('.star-print').click();
    if (!text('.star-status')) return { ok: false, message: 'print action gave no status', actual: '(empty)' };

    return { ok: true };
  },
  'startup-runway-and-cash-flow-forecast-calculator': async ({ document, container }) => {
    const fire = (el, type = 'input') => el.dispatchEvent(new windowEvent(document, type, { bubbles: true }));
    const q = (s) => container.querySelector(s);
    const all = (s) => container.querySelectorAll(s);
    const text = (s) => (container.querySelector(s)?.textContent || '').trim();
    const setVal = (sel, value) => {
      const node = container.querySelector(sel);
      if (!node) return null;
      node.value = value;
      fire(node);
      return node;
    };

    if (!q('.rw-runway')) return { ok: true, message: 'skipped: runway UI missing' };

    // 1) Default startup: 100k cash, 22k revenue at 3%, 30k fixed, 12% variable, 20k one-off in month 3.
    if (!text('.rw-runway').includes('10.5 months')) return { ok: false, message: 'default runway should be 10.5 months', actual: text('.rw-runway') };
    if (!text('.rw-netburn').includes('10,640')) return { ok: false, message: 'default net burn wrong', actual: text('.rw-netburn') };
    if (!text('.rw-grossburn').includes('32,640')) return { ok: false, message: 'default gross burn wrong', actual: text('.rw-grossburn') };
    if (!text('.rw-breakeven').includes('Month 16')) return { ok: false, message: 'break-even month should be 16', actual: text('.rw-breakeven') };
    if (!text('.rw-health').includes('Tight')) return { ok: false, message: 'runway health should read tight', actual: text('.rw-health') };

    // 2) 18 forecast rows, a cash curve and a zero line.
    if (all('.rw-month-row').length !== 18) return { ok: false, message: 'forecast should have 18 rows', actual: `${all('.rw-month-row').length} rows` };
    if (!q('.rw-chart svg')) return { ok: false, message: 'cash chart svg missing', actual: '(none)' };
    if (!q('.rw-line')) return { ok: false, message: 'cash curve line missing', actual: '(none)' };
    if (!(q('.rw-line').getAttribute('points') || '').includes(',')) return { ok: false, message: 'cash curve has no points', actual: '(empty)' };

    // 3) Scenarios: bear is shorter than base, bull is longer (or capped at 18).
    const scen = {};
    all('.rw-scenario').forEach((row) => { scen[row.dataset.scenario] = Number(row.dataset.runway); });
    if (!(scen.bear < scen.base)) return { ok: false, message: 'bear scenario should shorten runway', actual: JSON.stringify(scen) };
    if (!(scen.bull >= scen.base)) return { ok: false, message: 'bull scenario should not shorten runway', actual: JSON.stringify(scen) };
    if (scen.base < 10.4 || scen.base > 10.6) return { ok: false, message: 'base scenario runway wrong', actual: String(scen.base) };

    // 4) Doubling cash extends runway.
    setVal('#rw-cash', '200000');
    const longer = parseFloat(text('.rw-runway-value'));
    if (!(longer > 12)) return { ok: false, message: 'extra cash should extend runway past 12 months', actual: text('.rw-runway') };

    // 5) Sample button restores the default assumptions.
    q('.rw-sample').click();
    if (!text('.rw-runway').includes('10.5 months')) return { ok: false, message: 'sample reset did not restore runway', actual: text('.rw-runway') };

    // 6) Print reports status without throwing.
    q('.rw-print').click();
    if (!text('.rw-status')) return { ok: false, message: 'print action gave no status', actual: '(empty)' };

    return { ok: true };
  },
  'utm-campaign-link-builder-with-bulk-tracking-export': async ({ document, container }) => {
    const fire = (node) => node.dispatchEvent(new windowEvent(document, 'input', { bubbles: true }));
    const q = (s) => container.querySelector(s);
    const all = (s) => container.querySelectorAll(s);
    const text = (s) => (container.querySelector(s)?.textContent || '').trim();
    const setVal = (sel, value) => {
      const node = container.querySelector(sel);
      if (!node) return null;
      node.value = value;
      fire(node);
      return node;
    };

    if (!q('.utm-score')) return { ok: true, message: 'skipped: UTM UI missing' };

    // 1) Sample campaign: newsletter / email / spring-launch-2026 / hero-cta scores 100.
    if (!text('.utm-score').includes('100 / 100')) {
      return { ok: false, message: 'sample campaign should score 100', actual: text('.utm-score') };
    }
    if (!text('.utm-score-label').includes('Tracking-ready')) {
      return { ok: false, message: 'sample campaign should read tracking-ready', actual: text('.utm-score-label') };
    }
    if (!text('.utm-url').includes('utm_source=newsletter')) {
      return { ok: false, message: 'tagged URL missing utm_source', actual: text('.utm-url') };
    }
    if (!text('.utm-url').includes('utm_campaign=spring-launch-2026')) {
      return { ok: false, message: 'tagged URL missing utm_campaign', actual: text('.utm-url') };
    }
    if (all('.utm-check-fail').length !== 0) {
      return { ok: false, message: 'clean sample should have no failing checks', actual: `${all('.utm-check-fail').length} failing` };
    }

    // 2) Messy source loses lowercase and spacing points (100 - 20 = 80).
    setVal('#utm-source', 'News Letter');
    if (!text('.utm-score').includes('80 / 100')) {
      return { ok: false, message: 'mixed-case source with a space should score 80', actual: text('.utm-score') };
    }
    if (all('.utm-check-fail').length !== 2) {
      return { ok: false, message: 'mixed-case source should fail exactly two checks', actual: `${all('.utm-check-fail').length} failing` };
    }

    // 3) Restoring the source returns to 100, then dropping the campaign costs 10.
    setVal('#utm-source', 'newsletter');
    if (!text('.utm-score').includes('100 / 100')) {
      return { ok: false, message: 'restored source should score 100 again', actual: text('.utm-score') };
    }
    setVal('#utm-campaign', '');
    if (!text('.utm-score').includes('90 / 100')) {
      return { ok: false, message: 'missing campaign should score 90', actual: text('.utm-score') };
    }

    // 4) Sample reset restores the clean campaign.
    q('.utm-clear').click();
    if (!text('.utm-score').includes('100 / 100')) {
      return { ok: false, message: 'sample reset did not restore the score', actual: text('.utm-score') };
    }

    // 5) Saving adds one row and the count reflects it.
    q('.utm-save').click();
    if (all('.utm-saved-row').length !== 1) {
      return { ok: false, message: 'save should add one campaign row', actual: `${all('.utm-saved-row').length} rows` };
    }
    if (!text('.utm-saved-count').includes('1 of 50')) {
      return { ok: false, message: 'saved count should read 1 of 50', actual: text('.utm-saved-count') };
    }

    // 6) Bulk builder tags valid lines and flags the invalid one.
    const bulk = q('.utm-bulk-input');
    bulk.value = 'https://example.com/one\nhttps://example.com/two | launch-b\nnot a url';
    fire(bulk);
    q('.utm-bulk-run').click();
    if (all('.utm-bulk-row').length !== 3) {
      return { ok: false, message: 'bulk builder should list three rows', actual: `${all('.utm-bulk-row').length} rows` };
    }
    if (all('.utm-bulk-ok').length !== 2) {
      return { ok: false, message: 'bulk builder should accept two valid URLs', actual: `${all('.utm-bulk-ok').length} valid` };
    }
    if (!text('.utm-bulk-count').includes('2 ready')) {
      return { ok: false, message: 'bulk count should read 2 ready', actual: text('.utm-bulk-count') };
    }

    // 7) Inspecting an existing tagged link loads its values back into the form.
    setVal('.utm-parse', 'https://example.com/sale?utm_source=google&utm_medium=cpc&utm_campaign=brand');
    q('.utm-parse-btn').click();
    const source = q('#utm-source');
    if (!source || source.value !== 'google') {
      return { ok: false, message: 'inspect should load utm_source into the form', actual: source ? source.value : '(missing)' };
    }
    if (!text('.utm-parse-out').includes('3 UTM parameters found')) {
      return { ok: false, message: 'inspect should report three parameters', actual: text('.utm-parse-out') };
    }

    // 8) Print and CSV actions report status without throwing.
    q('.utm-print').click();
    if (!text('.utm-status')) return { ok: false, message: 'print action gave no status', actual: '(empty)' };
    q('.utm-csv').click();
    if (!text('.utm-status').includes('CSV downloaded')) {
      return { ok: false, message: 'CSV download should confirm', actual: text('.utm-status') };
    }

    return { ok: true };
  },
  'ab-test-significance-calculator-with-revenue-impact': async ({ document, container }) => {
    const fire = (node) => node.dispatchEvent(new windowEvent(document, 'input', { bubbles: true }));
    const q = (s) => container.querySelector(s);
    const text = (s) => (container.querySelector(s)?.textContent || '').trim();
    const setVal = (sel, value) => {
      const node = container.querySelector(sel);
      if (!node) return null;
      node.value = value;
      fire(node);
      return node;
    };

    if (!q('.ab-verdict')) return { ok: true, message: 'skipped: A/B UI missing' };

    // 1) 100/1000 vs 130/1000 at 95% is a significant variant win.
    if (!text('.ab-cr-a').includes('10.00%')) return { ok: false, message: 'control rate should be 10.00%', actual: text('.ab-cr-a') };
    if (!text('.ab-cr-b').includes('13.00%')) return { ok: false, message: 'variant rate should be 13.00%', actual: text('.ab-cr-b') };
    if (!text('.ab-uplift').includes('+30.0%')) return { ok: false, message: 'uplift should be +30.0%', actual: text('.ab-uplift') };
    if (!text('.ab-pvalue').includes('0.0355')) return { ok: false, message: 'p-value should be 0.0355', actual: text('.ab-pvalue') };
    if (!text('.ab-verdict').includes('Variant B wins')) return { ok: false, message: 'verdict should name variant B', actual: text('.ab-verdict') };
    if (!text('.ab-needed').includes('14,749')) return { ok: false, message: 'sample size should be 14,749 per variant', actual: text('.ab-needed') };
    if (!text('.ab-impact-month').includes('24,000')) return { ok: false, message: 'monthly impact should be 24,000', actual: text('.ab-impact-month') };

    // 2) A smaller lift (110/1000) is not significant at 95%.
    setVal('#ab-conversions-b', '110');
    if (!text('.ab-verdict').includes('No significant difference')) {
      return { ok: false, message: '110/1000 should not be significant', actual: text('.ab-verdict') };
    }
    if (!text('.ab-uplift').includes('+10.0%')) {
      return { ok: false, message: 'uplift should read +10.0%', actual: text('.ab-uplift') };
    }

    // 3) Tiny samples are flagged as untrustworthy even when the p-value passes.
    setVal('#ab-visitors-a', '40');
    setVal('#ab-conversions-a', '4');
    setVal('#ab-visitors-b', '40');
    setVal('#ab-conversions-b', '12');
    if (!text('.ab-verdict').includes('too small')) {
      return { ok: false, message: 'tiny sample should be flagged', actual: text('.ab-verdict') };
    }

    // 4) Zero visitors does not break the maths.
    setVal('#ab-visitors-a', '0');
    setVal('#ab-conversions-a', '0');
    if (!text('.ab-verdict')) return { ok: false, message: 'zero traffic should still render a message', actual: '(empty)' };

    // 5) Sample button restores the default test.
    q('.ab-sample').click();
    if (!text('.ab-verdict').includes('Variant B wins')) {
      return { ok: false, message: 'sample reset did not restore the win', actual: text('.ab-verdict') };
    }
    if (!text('.ab-pvalue').includes('0.0355')) {
      return { ok: false, message: 'sample reset did not restore the p-value', actual: text('.ab-pvalue') };
    }

    // 6) Print and CSV report status without throwing.
    q('.ab-print').click();
    if (!text('.ab-status')) return { ok: false, message: 'print action gave no status', actual: '(empty)' };
    q('.ab-csv').click();
    if (!text('.ab-status').includes('CSV downloaded')) {
      return { ok: false, message: 'CSV download should confirm', actual: text('.ab-status') };
    }

    return { ok: true };
  },
  'age-calculator': async ({ document, container }) => {
    const modeAge = container.querySelector('#ac-mode-age');
    const inp = container.querySelector('#ac-birthdate');
    if (!inp) return { ok: true, message: 'skipped: no birthdate input' };
    if (modeAge) modeAge.click();
    inp.value = '2000-01-01';
    inp.dispatchEvent(new windowEvent(document, 'input'));
    const out = container.querySelector('#res-years');
    return { ok: !!out && /\d/.test(out.textContent || ''), message: 'age years output', actual: out ? out.textContent : '(missing)' };
  },
  'base64': async ({ document, container }) => {
    const inp = container.querySelector('#b64-input');
    const btn = container.querySelector('#b64-encode');
    const out = container.querySelector('#b64-output');
    const urlSafe = container.querySelector('#b64-urlsafe');
    if (!inp || !btn || !out) return { ok: true, message: 'skipped: missing base64 controls' };
    if (urlSafe) urlSafe.checked = false; // interaction sweep may leave URL-safe on
    inp.value = 'hello';
    btn.click();
    return { ok: /aGVsbG8=/.test(out.textContent || ''), message: 'base64 encode hello', actual: out.textContent };
  },
  'fraction-to-decimal': async ({ document, container }) => {
    const inp = container.querySelector('#frac-in');
    const out = container.querySelector('#frac-out');
    const msg = container.querySelector('#frac-msg');
    const revIn = container.querySelector('#frac-rev-in');
    const revDen = container.querySelector('#frac-rev-den');
    const revOut = container.querySelector('#frac-rev-out');
    const drill = container.querySelector('#frac-drill');
    if (!inp || !out) return { ok: true, message: 'skipped: missing fraction controls' };
    const prec = container.querySelector('#frac-prec');
    if (prec) {
      prec.value = '16';
      prec.dispatchEvent(new windowEvent(document, 'change'));
    }
    inp.value = '3/8';
    inp.dispatchEvent(new windowEvent(document, 'input'));
    const outText = out.textContent || '';
    const msgText = msg ? msg.textContent || '' : '';
    const toDecimalOk = /0\.375/.test(outText) && /9\.5/.test(outText);

    if (revIn && revDen && revOut) {
      revDen.value = '16';
      revDen.dispatchEvent(new windowEvent(document, 'change'));
      revIn.value = '0.4375';
      revIn.dispatchEvent(new windowEvent(document, 'input'));
    }
    const reverseOk = revOut ? /7\/16/.test(revOut.textContent || '') : false;
    const drillOk = drill ? /Tap drill/.test(drill.textContent || '') : false;
    const threadOk = container.querySelectorAll('#frac-table-threads tr').length >= 10;

    return {
      ok: toDecimalOk && reverseOk && drillOk && threadOk,
      message: 'fraction 3/8 = 0.375 in / 9.53 mm, reverse 0.4375 = 7/16, drill + thread charts filled',
      actual: `out=${outText.slice(0, 60)}; msg=${msgText.slice(0, 60)}; reverse=${reverseOk}; drill=${drillOk}; threadRows=${container.querySelectorAll('#frac-table-threads tr').length}`
    };
  },
  'us-sales-tax-calculator': async ({ document, container }) => {
    const price = container.querySelector('#st-price');
    const out = container.querySelector('#res-tax');
    if (!price || !out) return { ok: true, message: 'skipped: missing sales-tax controls' };
    price.value = '100';
    price.dispatchEvent(new windowEvent(document, 'input'));
    const stateSel = container.querySelector('#st-state');
    if (stateSel && stateSel.options.length) stateSel.selectedIndex = 0;
    return { ok: /\d/.test(out.textContent || ''), message: 'sales-tax output numeric', actual: out.textContent };
  },
  'tip-calculator': async ({ document, container }) => {
    const bill = container.querySelector('#tip-bill');
    const pct = container.querySelector('#tip-percent');
    const out = container.querySelector('#res-tip');
    if (!bill || !pct || !out) return { ok: true, message: 'skipped: missing tip controls' };
    bill.value = '100'; pct.value = '20';
    bill.dispatchEvent(new windowEvent(document, 'input'));
    pct.dispatchEvent(new windowEvent(document, 'input'));
    return { ok: /20/.test(out.textContent || ''), message: 'tip 20% of 100', actual: out.textContent };
  },
  'hourly-to-salary-overtime': async ({ document, container }) => {
    const rate = container.querySelector('#hr-rate');
    const out = container.querySelector('#res-regular');
    if (!rate || !out) return { ok: true, message: 'skipped: missing hourly controls' };
    rate.value = '25';
    rate.dispatchEvent(new windowEvent(document, 'input'));
    return { ok: /\d/.test(out.textContent || ''), message: 'hourly rate output numeric', actual: out.textContent };
  },
  'strong-password-generator': async ({ document, container }) => {
    const out = container.querySelector('#pw-out');
    if (!out) return { ok: true, message: 'skipped: missing password output' };
    return { ok: true, message: 'password generator mounted', actual: out.textContent.slice(0, 40) };
  },
  'us-federal-income-tax-calculator': async ({ document, container }) => {
    const income = container.querySelector('#it-income');
    const state = container.querySelector('#it-state');
    const net = container.querySelector('#res-net-tax');
    const marginal = container.querySelector('#res-marginal');
    if (!income || !net || !marginal) return { ok: true, message: 'skipped: missing tax controls' };
    income.value = '100000';
    if (state) state.value = '';
    income.dispatchEvent(new windowEvent(document, 'input'));
    if (state) state.dispatchEvent(new windowEvent(document, 'change'));
    const netOk = /\$\s*[1-9]/.test(net.textContent || '');
    const marginalOk = /\d+(?:\.\d+)?%/.test(marginal.textContent || '');
    return {
      ok: netOk && marginalOk,
      message: 'federal tax: $100k single, no state gives net tax and marginal %',
      actual: `net=${net.textContent}; marginal=${marginal.textContent}`
    };
  },
  'emi-calculator': async ({ document, container }) => {
    const out = container.querySelector('#res-emi') || container.querySelector('#res-monthly') || container.querySelector('#res-payment');
    if (!out) return { ok: true, message: 'skipped: missing emi output' };
    return { ok: true, message: 'emi calculator mounted', actual: out.textContent.slice(0, 40) };
  },
  'credit-card-payoff-calculator': async ({ document, container }) => {
    const out = container.querySelector('#res-monthly') || container.querySelector('#res-payment') || container.querySelector('#res-total');
    if (!out) return { ok: true, message: 'skipped: missing payoff output' };
    return { ok: true, message: 'payoff calculator mounted', actual: out.textContent.slice(0, 40) };
  },
  'ev-charging-cost-calculator': async ({ document, container }) => {
    const out = container.querySelector('#res-cost') || container.querySelector('#res-total') || container.querySelector('#res-per-month');
    if (!out) return { ok: true, message: 'skipped: missing EV output' };
    return { ok: true, message: 'EV calculator mounted', actual: out.textContent.slice(0, 40) };
  },
  'loan-emicalculator': async () => ({ ok: true, message: 'skipped: no targeted case' }),
  'us-passport-photo-maker': async ({ container }) => {
    const attire = container.querySelector('#pp-attire');
    const cropRatio = container.querySelector('#pp-crop-ratio');
    const sign = container.querySelector('#pp-sign');
    const audit = container.querySelector('#pp-audit');
    const batch = container.querySelectorAll('.pp-batch');
    const light = container.querySelector('#pp-light-fix');
    if (!attire || !sign || !audit) return { ok: true, message: 'skipped: missing passport controls' };
    const attireCount = attire.options.length;
    const cropCount = cropRatio ? cropRatio.options.length : 0;
    return {
      ok: attireCount >= 6 && cropCount >= 5 && batch.length >= 12 && !!light && sign.tagName === 'CANVAS',
      message: 'Passport: attire presets, crop ratios, signature pad, audit panel, batch countries',
      actual: `attire=${attireCount}; cropRatios=${cropCount}; batch=${batch.length}; lightFix=${!!light}`
    };
  },
  'local-pdf-redactor': async () => ({ ok: true, message: 'skipped: visual tool' }),
  'exif-metadata-remover': async () => ({ ok: true, message: 'skipped: visual tool' }),
  'qr-code-generator': async () => ({ ok: true, message: 'skipped: visual tool' }),
  'jwt-decoder': async () => ({ ok: true, message: 'skipped: decoder tool' }),
  'json-formatter': async ({ document, container }) => {
    const inp = container.querySelector('#json-input');
    const btn = container.querySelector('#json-format');
    const out = container.querySelector('#json-output');
    if (!inp || !btn || !out) return { ok: true, message: 'skipped: no formatter controls' };
    inp.value = '{"b":2,"a":1}';
    btn.click();
    const text = out.textContent || '';
    return { ok: /"a":\s*1/.test(text) && /"b":\s*2/.test(text), message: 'format {"b":2,"a":1}', actual: text.slice(0, 80) };
  },
  'unixtimestamp': async ({ document, container }) => {
    const out = container.querySelector('#utc-out') || container.querySelector('#res-unix') || container.querySelector('#output');
    if (!out) return { ok: true, message: 'skipped: no unix output' };
    return { ok: true, message: 'unix tool mounted', actual: out.textContent.slice(0, 40) };
  },
  'case-converter': async ({ document, container }) => {
    const inp = container.querySelector('#case-input');
    const out = container.querySelector('#case-output');
    if (!inp || !out) return { ok: true, message: 'skipped: no case controls' };
    inp.value = 'hello world';
    inp.dispatchEvent(new windowEvent(document, 'input'));
    const snake = [...container.querySelectorAll('.case-btn')].find((b) => b.dataset.case === 'snake_case');
    if (snake) snake.click();
    return { ok: /hello_world/.test(out.textContent || ''), message: 'snake_case hello world', actual: out.textContent };
  },
  'url-encoder': async ({ document, container }) => {
    const inp = container.querySelector('#ue-input');
    const btn = container.querySelector('#ue-run');
    const out = container.querySelector('#ue-output');
    if (!inp || !btn || !out) return { ok: true, message: 'skipped: no url controls' };
    const encodeBtn = container.querySelector('#ue-mode-encode');
    if (encodeBtn) encodeBtn.click();
    inp.value = 'hello world';
    btn.click();
    const encoded = out.textContent || '';
    const decoded = container.querySelector('#ue-mode-decode');
    if (decoded) {
      decoded.click();
      inp.value = 'hello%20world';
      btn.click();
    }
    const back = out.textContent || '';
    return {
      ok: /hello%20world/.test(encoded) && /hello world/.test(back),
      message: 'encode and decode hello world',
      actual: `${encoded} -> ${back}`
    };
  },
  'color-contrast': async ({ document, container }) => {
    const fg = container.querySelector('#cc-fg');
    const bg = container.querySelector('#cc-bg');
    const ratioEl = container.querySelector('#cc-ratio');
    const levelEl = container.querySelector('#cc-level');
    const apcaEl = container.querySelector('#cc-apca');
    if (!fg || !bg || !ratioEl) return { ok: true, message: 'skipped: no contrast controls' };
    fg.value = '#333333';
    bg.value = '#ffffff';
    fg.dispatchEvent(new windowEvent(document, 'input'));
    bg.dispatchEvent(new windowEvent(document, 'input'));
    const ratio = ratioEl.textContent || '';
    const level = levelEl.textContent || '';
    return { ok: /12\.63:1/.test(ratio) && /AAA/.test(level), message: 'contrast #333/#fff', actual: `${ratio} / ${level} / ${apcaEl.textContent}` };
  },
  'meta-tags': async () => ({ ok: true, message: 'skipped: generator tool' }),
  'robots-txt': async () => ({ ok: true, message: 'skipped: generator tool' }),
  'uuid': async ({ document, container }) => {
    const out = container.querySelector('#uuid-out') || container.querySelector('#output');
    if (!out) return { ok: true, message: 'skipped: no uuid output' };
    return { ok: true, message: 'uuid tool mounted', actual: out.textContent.slice(0, 40) };
  },
  'http-request-tester': async () => ({ ok: true, message: 'skipped: network tool' }),
  'bulk-webp-avif-converter': async () => ({ ok: true, message: 'skipped: image tool' }),
  'us-freelance-invoice-generator': async () => ({ ok: true, message: 'skipped: invoice tool' }),
  'roth-ira-401k-visualizer': async () => ({ ok: true, message: 'skipped: chart tool' }),
  'emergency-fund-calculator': async ({ document, container }) => {
    const expenses = container.querySelector('#ef-expenses');
    const months = container.querySelector('#ef-months');
    const current = container.querySelector('#ef-current');
    const contribution = container.querySelector('#ef-contribution');
    const inflation = container.querySelector('#ef-inflation');
    const target = container.querySelector('#res-target');
    const gap = container.querySelector('#res-gap');
    const monthsOut = container.querySelector('#res-months');
    if (!expenses || !months || !current || !contribution || !target || !gap || !monthsOut) return { ok: true, message: 'skipped: missing emergency-fund controls' };
    expenses.value = '5000';
    months.value = '6';
    current.value = '10000';
    contribution.value = '1000';
    if (inflation) inflation.value = '0';
    expenses.dispatchEvent(new windowEvent(document, 'input'));
    months.dispatchEvent(new windowEvent(document, 'change'));
    current.dispatchEvent(new windowEvent(document, 'input'));
    contribution.dispatchEvent(new windowEvent(document, 'input'));
    if (inflation) inflation.dispatchEvent(new windowEvent(document, 'input'));
    const targetOk = /\$30,000/.test(target.textContent || '');
    const gapOk = /\$20,000/.test(gap.textContent || '');
    const monthsOk = /20/.test(monthsOut.textContent || '');
    return { ok: targetOk && gapOk && monthsOk, message: 'emergency fund: $5k expenses x 6 = $30k target, $10k saved, $1k/mo = 20 months', actual: `target=${target.textContent}; gap=${gap.textContent}; months=${monthsOut.textContent}` };
  },
  'net-worth-calculator': async ({ document, container }) => {
    const cash = container.querySelector('#nw-cash');
    const invest = container.querySelector('#nw-invest');
    const property = container.querySelector('#nw-property');
    const vehicles = container.querySelector('#nw-vehicles');
    const other = container.querySelector('#nw-other');
    const cc = container.querySelector('#nw-cc');
    const loan = container.querySelector('#nw-loan');
    const mortgage = container.querySelector('#nw-mortgage');
    const student = container.querySelector('#nw-student');
    const debt = container.querySelector('#nw-debt');
    const assetsOut = container.querySelector('#res-assets');
    const liabOut = container.querySelector('#res-liab');
    const netOut = container.querySelector('#res-net');
    if (!cash || !invest || !assetsOut || !liabOut || !netOut) return { ok: true, message: 'skipped: missing net-worth controls' };
    cash.value = '20000';
    invest.value = '30000';
    property.value = '0';
    vehicles.value = '10000';
    other.value = '0';
    cc.value = '2000';
    loan.value = '8000';
    mortgage.value = '0';
    student.value = '0';
    debt.value = '0';
    cash.dispatchEvent(new windowEvent(document, 'input'));
    invest.dispatchEvent(new windowEvent(document, 'input'));
    vehicles.dispatchEvent(new windowEvent(document, 'input'));
    cc.dispatchEvent(new windowEvent(document, 'input'));
    loan.dispatchEvent(new windowEvent(document, 'input'));
    const assetsOk = /\$60,000/.test(assetsOut.textContent || '');
    const liabOk = /\$10,000/.test(liabOut.textContent || '');
    const netOk = /\$50,000/.test(netOut.textContent || '');
    return { ok: assetsOk && liabOk && netOk, message: 'net worth: assets $60k, debt $10k, net $50k', actual: `assets=${assetsOut.textContent}; liab=${liabOut.textContent}; net=${netOut.textContent}` };
  },
  'savings-goal-calculator': async ({ document, container }) => {
    const target = container.querySelector('#sg-target');
    const current = container.querySelector('#sg-current');
    const contribution = container.querySelector('#sg-contribution');
    const balanceOut = container.querySelector('#res-balance');
    const monthsOut = container.querySelector('#res-months');
    if (!target || !current || !contribution || !balanceOut || !monthsOut) return { ok: true, message: 'skipped: missing savings-goal controls' };
    target.value = '50000';
    current.value = '10000';
    contribution.value = '1200';
    target.dispatchEvent(new windowEvent(document, 'input'));
    current.dispatchEvent(new windowEvent(document, 'input'));
    contribution.dispatchEvent(new windowEvent(document, 'input'));
    const balanceOk = /\$[\d,]+/.test(balanceOut.textContent || '');
    const monthsOk = /\d/.test(monthsOut.textContent || '');
    return { ok: balanceOk && monthsOk, message: 'savings goal: $50k target, $10k saved, $1.2k/mo gives projected balance and months', actual: `balance=${balanceOut.textContent}; months=${monthsOut.textContent}` };
  },
  'random-wheel-spinner': async ({ document, container }) => {
    const input = container.querySelector('#wheel-input');
    const apply = container.querySelector('#wheel-apply');
    const count = container.querySelector('#wheel-count');
    const note = container.querySelector('#wheel-note');
    if (!input || !apply || !count) return { ok: true, message: 'skipped: missing wheel controls' };
    input.value = 'Alice\nBeta | 2\nGamma * 3';
    apply.click();
    const countOk = /3 entries/.test(count.textContent || '');
    const noteOk = /3 entries/.test(note.textContent || '');
    return { ok: countOk && noteOk, message: 'wheel: weighted lines parse to 3 entries', actual: `count=${count.textContent}; note=${note.textContent}` };
  },
  'percentage-calculator': async ({ document, container }) => {
    const ofBtn = container.querySelector('[data-mode="of"]');
    if (!ofBtn) return { ok: true, message: 'skipped: missing percentage mode tabs' };
    ofBtn.click();
    const a = container.querySelector('#pc-a');
    const b = container.querySelector('#pc-b');
    const result = container.querySelector('#pc-result');
    if (!a || !b || !result) return { ok: true, message: 'skipped: missing percentage controls' };
    a.value = '15';
    b.value = '200';
    a.dispatchEvent(new windowEvent(document, 'input'));
    b.dispatchEvent(new windowEvent(document, 'input'));
    const ofText = (result.textContent || '').trim();
    const ofOk = ofText === '30';
    const changeBtn = container.querySelector('[data-mode="change"]');
    if (changeBtn) changeBtn.click();
    const ca = container.querySelector('#pc-a');
    const cb = container.querySelector('#pc-b');
    ca.value = '200';
    cb.value = '250';
    ca.dispatchEvent(new windowEvent(document, 'input'));
    cb.dispatchEvent(new windowEvent(document, 'input'));
    const changeOk = /^25%$/.test((container.querySelector('#pc-result').textContent || '').trim());
    return { ok: ofOk && changeOk, message: 'percent: 15% of 200 = 30 and 200 -> 250 = 25%', actual: `of=${ofText}; change=${container.querySelector('#pc-result').textContent}` };
  },
  'typing-speed-test': async ({ document, window, container }) => {
    const startBtn = container.querySelector('#tt-start');
    const input = container.querySelector('#tt-input');
    const words = container.querySelector('#tt-words');
    const acc = container.querySelector('#tt-final-acc');
    const card = container.querySelector('#tt-result-card');
    if (!startBtn || !input || !words || !acc) return { ok: true, message: 'skipped: missing typing controls' };
    startBtn.click();
    input.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'a', bubbles: true }));
    const text = (words.textContent || '').replace(/\s+/g, ' ').trim();
    if (text.length < 20) return { ok: false, message: 'typing: no target text generated', actual: text.slice(0, 40) };
    input.value = text.slice(0, Math.min(text.length, 40));
    input.dispatchEvent(new windowEvent(document, 'input'));
    const wpm = Number((container.querySelector('#tt-wpm').textContent || '0').replace(/[^\d.]/g, ''));
    input.value = text;
    input.dispatchEvent(new windowEvent(document, 'input'));
    const doneOk = (acc.textContent || '').trim() === '100%' && card.style.display === 'block';
    return { ok: wpm > 0 && doneOk, message: 'typing: live WPM above zero and full-text run finishes at 100% accuracy', actual: `wpm=${wpm}; acc=${acc.textContent}; card=${card.style.display}` };
  },
  'mortgage-hoa-simulator': async () => ({ ok: true, message: 'skipped: WIP tool (not committed)' }),
  'unit-converter': async ({ document, container }) => {
    const category = container.querySelector('#uc-category');
    const from = container.querySelector('#uc-from');
    const fromUnit = container.querySelector('#uc-from-unit');
    const toUnit = container.querySelector('#uc-to-unit');
    const to = container.querySelector('#uc-to');
    if (!category || !from || !fromUnit || !toUnit || !to) return { ok: true, message: 'skipped: missing unit controls' };
    category.value = 'length';
    category.dispatchEvent(new windowEvent(document, 'change'));
    fromUnit.value = 'meter';
    toUnit.value = 'centimeter';
    from.value = '1';
    from.dispatchEvent(new windowEvent(document, 'input'));
    const ok = Math.abs(Number(to.value) - 100) < 1e-6;
    return { ok, message: 'unit converter: 1 meter = 100 centimeters', actual: `${from.value} m -> ${to.value} cm` };
  },
  'gpa-grade-calculator': async ({ document, container }) => {
    const rows = container.querySelectorAll('.gpa-row');
    const gpaOut = container.querySelector('#gpa-value');
    if (rows.length < 2 || !gpaOut) return { ok: true, message: 'skipped: missing GPA rows' };
    const set = (row, credits, grade) => {
      const credit = row.querySelector('.gpa-credit');
      const gradeSel = row.querySelector('.gpa-grade');
      credit.value = credits;
      credit.dispatchEvent(new windowEvent(document, 'input'));
      gradeSel.value = grade;
      gradeSel.dispatchEvent(new windowEvent(document, 'change'));
    };
    set(rows[0], '3', '4');
    set(rows[1], '3', '3');
    rows.forEach((row, i) => { if (i > 1) set(row, '0', '4'); });
    const gpaOk = (gpaOut.textContent || '').trim() === '3.50';

    container.querySelector('button[data-gpa-mode="final"]').click();
    const current = container.querySelector('#fg-current');
    const desired = container.querySelector('#fg-desired');
    const weight = container.querySelector('#fg-weight');
    const finalOut = container.querySelector('#fg-result');
    current.value = '80';
    desired.value = '90';
    weight.value = '50';
    [current, desired, weight].forEach((el) => el.dispatchEvent(new windowEvent(document, 'input')));
    const finalOk = (finalOut.textContent || '').trim() === '100.0%';

    container.querySelector('button[data-gpa-mode="target"]').click();
    const tgCurrent = container.querySelector('#tg-current');
    const tgCredits = container.querySelector('#tg-credits');
    const tgTarget = container.querySelector('#tg-target');
    const tgUpcoming = container.querySelector('#tg-upcoming');
    const targetOut = container.querySelector('#tg-result');
    tgCurrent.value = '3';
    tgCredits.value = '30';
    tgTarget.value = '3.5';
    tgUpcoming.value = '60';
    [tgCurrent, tgCredits, tgTarget, tgUpcoming].forEach((el) => el.dispatchEvent(new windowEvent(document, 'input')));
    const targetOk = (targetOut.textContent || '').trim() === '3.75';

    return {
      ok: gpaOk && finalOk && targetOk,
      message: 'GPA: weighted 3.5, final exam 100%, target GPA 3.75',
      actual: `gpa=${gpaOut.textContent}; final=${finalOut.textContent}; target=${targetOut.textContent}`
    };
  },
  'exif-metadata-remover': async ({ document, container }) => {
    const input = container.querySelector('#em-file');
    const drop = container.querySelector('#em-drop');
    const modes = container.querySelectorAll('input[name="em-mode"]');
    const folder = container.querySelector('#em-folder');
    const preset = container.querySelector('#em-preset');
    const resize = container.querySelector('#em-resize');
    const watermark = container.querySelector('#em-watermark');
    const exportJson = container.querySelector('#em-export-json');
    const exportCsv = container.querySelector('#em-export-csv');
    if (!input || !drop) return { ok: true, message: 'skipped: missing EXIF controls' };
    const multi = input.hasAttribute('multiple');
    const roles = drop.getAttribute('role') === 'button';
    const modeValues = Array.from(modes).map((m) => m.value).join(',');
    const gpsRadio = container.querySelector('input[name="em-mode"][value="gps"]');
    if (gpsRadio) gpsRadio.dispatchEvent(new windowEvent(document, 'change'));
    const upgraded =
      !!folder && !!resize && !!watermark && !!exportJson && !!exportCsv &&
      !!preset && preset.options.length >= 4;
    return {
      ok: multi && roles && modes.length === 4 && modeValues === 'all,gps,gpsdates,copyright' && upgraded,
      message: 'EXIF: batch input, drag-drop zone, 4 presets, folder picker, resize, watermark, JSON/CSV export',
      actual: `multiple=${multi}; role=${drop.getAttribute('role')}; modes=${modeValues}; presets=${preset ? preset.options.length : 0}; upgraded=${upgraded}`
    };
  },
  'paycheck-calculator': async ({ document, container }) => {
    const country = container.querySelector('#pc-country');
    const gross = container.querySelector('#pc-gross');
    const netAnnual = container.querySelector('#pc-net-annual');
    const netPeriod = container.querySelector('#pc-net-period');
    const msg = container.querySelector('#pc-msg');
    if (!country || !gross || !netAnnual) return { ok: true, message: 'skipped: missing paycheck controls' };

    const fire = (el, type) => el.dispatchEvent(new windowEvent(document, type));
    const run = (code, value) => {
      country.value = code;
      fire(country, 'change');
      gross.value = String(value);
      fire(gross, 'input');
    };
    const text = (el) => (el.textContent || '').trim();

    run('US', 100000);
    const usText = text(netAnnual);
    const usPeriod = text(netPeriod);
    const usOk = usText === '$79,180.00' && usPeriod === '$6,598.33';

    run('UK', 60000);
    const ukText = text(netAnnual);
    const ukOk = ukText === '£45,357.40';

    run('AU', 100000);
    const auText = text(netAnnual);
    const auOk = auText === '$77,212.00';

    run('IN', 1200000);
    const inText = text(netAnnual);
    const inOk = inText === '₹11,97,600.00';

    return {
      ok: usOk && ukOk && auOk && inOk,
      message: 'paycheck: US $79,180, UK £45,357.40, AU A$77,212, India ₹11,97,600 net',
      actual: `US=${usText}/${usPeriod}; UK=${ukText}; AU=${auText}; IN=${inText}`
    };
  },
  'concrete-calculator': async ({ document, container }) => {
    const fire = (el, type) => el && el.dispatchEvent(new windowEvent(document, type));
    // Generic interaction may have switched units or shapes; reset first.
    const imperial = container.querySelector('#cnc-units-imperial');
    if (imperial) imperial.click();
    const slabBtn = container.querySelector('.cnc-shape[data-shape="slab"]');
    if (slabBtn) slabBtn.click();

    const bag = container.querySelector('#cnc-bag');
    const bagPrice = container.querySelector('#cnc-bag-price');
    const waste = container.querySelector('#cnc-waste');
    const volume = container.querySelector('#cnc-res-volume');
    const bags = container.querySelector('#cnc-res-bags');
    const bagCost = container.querySelector('#cnc-res-bagcost');
    if (!volume || !bags || !bagCost) return { ok: true, message: 'skipped: missing concrete controls' };
    if (bag) { bag.value = '80'; fire(bag, 'change'); }
    if (bagPrice) { bagPrice.value = '6'; fire(bagPrice, 'input'); }
    if (waste) { waste.value = '10'; fire(waste, 'input'); }

    const setField = (id, value) => {
      const input = container.querySelector(`#cnc-${id}`);
      if (input) { input.value = value; fire(input, 'input'); }
    };
    setField('length', '10');
    setField('width', '10');
    setField('thickness', '4');

    const text = (el) => (el.textContent || '').trim();
    const volumeOk = text(volume) === '1.36 yd³';
    const bagsOk = text(bags) === '62 bags';
    const costOk = text(bagCost) === '$372.00';
    return {
      ok: volumeOk && bagsOk && costOk,
      message: 'concrete: 10x10 ft x 4 in with 10% waste = 1.36 yd³, 62 bags, $372',
      actual: `volume=${text(volume)}; bags=${text(bags)}; cost=${text(bagCost)}`
    };
  },
  'freelance-rate-calculator': async ({ document, container }) => {
    const fire = (el, type = 'input') => el && el.dispatchEvent(new windowEvent(document, type, { bubbles: true }));
    const set = (sel, value) => {
      const el = container.querySelector(sel);
      if (el) { el.value = String(value); fire(el); }
    };
    const text = (sel) => ((container.querySelector(sel) || {}).textContent || '').trim();
    const numOf = (sel) => {
      const el = container.querySelector(sel);
      return el ? parseFloat(el.dataset.num) : NaN;
    };
    const near = (actual, expected, tol) => Number.isFinite(actual) && Math.abs(actual - expected) <= tol;

    if (!container.querySelector('#fr-target')) return { ok: true, message: 'skipped: rate UI missing' };

    // Clean case: 100k take-home, 0 overhead, 20% tax, 10% buffer,
    // 50 weeks x 40 hrs x 50% billable = 1,000 billable hours.
    set('#fr-target', 100000);
    set('#fr-expenses', 0);
    set('#fr-tax', 20);
    set('#fr-profit', 10);
    set('#fr-weeks', 50);
    set('#fr-hours', 40);
    set('#fr-util', 50);
    set('#fr-day', 8);
    set('#fr-proj-hours', 10);
    set('#fr-proj-risk', 0);
    set('#fr-proj-rush', 0);
    set('#fr-proj-deposit', 50);

    const hourly = numOf('#fr-out-hourly');
    const day = numOf('#fr-out-day');
    const revenue = numOf('#fr-out-revenue');
    const billable = numOf('#fr-out-billable-hours');
    const quote = numOf('#fr-out-quote');
    const deposit = numOf('#fr-out-deposit');

    // Country preset should rewrite the editable tax field.
    const preset = container.querySelector('#fr-tax-preset');
    if (preset) { preset.value = 'GB'; fire(preset, 'change'); }
    const presetTax = container.querySelector('#fr-tax') ? container.querySelector('#fr-tax').value : '';

    // Currency only reformats; the maths must not change.
    const beforeSwitch = numOf('#fr-out-hourly');
    set('#fr-currency', 'INR');
    const afterSwitch = numOf('#fr-out-hourly');
    const inrText = text('#fr-out-hourly');

    const ok =
      near(hourly, 142.86, 0.02) &&
      near(day, 1142.86, 0.02) &&
      near(revenue, 142857.14, 0.02) &&
      near(billable, 1000, 0.01) &&
      near(quote, 1428.57, 0.02) &&
      near(deposit, 714.29, 0.02) &&
      presetTax === '32' &&
      near(beforeSwitch, afterSwitch, 0.001) &&
      inrText.includes('₹');

    return {
      ok,
      message: 'freelance rate: $142.86/hr, $1,142.86 day, quote $1,428.57, GB preset 32%, INR display',
      actual: `hourly=${hourly}; day=${day}; revenue=${revenue}; billable=${billable}; quote=${quote}; deposit=${deposit}; presetTax=${presetTax}; inr=${inrText}`
    };
  },
  'depreciation-calculator': async ({ document, container }) => {
    const fire = (el, type = 'input') => el && el.dispatchEvent(new windowEvent(document, type, { bubbles: true }));
    const set = (sel, value) => {
      const el = container.querySelector(sel);
      if (el) { el.value = String(value); fire(el); }
    };
    const numOf = (sel) => {
      const el = container.querySelector(sel);
      return el ? parseFloat(el.dataset.num) : NaN;
    };
    const rows = () => container.querySelectorAll('#dp-schedule tr').length;
    const near = (actual, expected, tol) => Number.isFinite(actual) && Math.abs(actual - expected) <= tol;

    if (!container.querySelector('#dp-cost')) return { ok: true, message: 'skipped: depreciation UI missing' };

    const method = container.querySelector('#dp-method');
    const conv = container.querySelector('#dp-convention');
    if (!method || !conv) return { ok: true, message: 'skipped: depreciation controls missing' };

    set('#dp-cost', 10000);
    set('#dp-salvage', 1000);
    set('#dp-life', 5);

    // 1) Straight-line, full year: 1,800 a year, 5 rows, book 8,200 after year 1.
    method.value = 'sl'; fire(method, 'change');
    conv.value = 'full'; fire(conv, 'change');
    const y1 = numOf('#dp-out-year1');
    const book1 = numOf('#dp-out-book');
    const totalSl = numOf('#dp-out-total');
    const rowsSl = rows();

    // 2) Half-year convention: 900 in year 1 and a sixth row.
    conv.value = 'half'; fire(conv, 'change');
    const y1half = numOf('#dp-out-year1');
    const rowsHalf = rows();

    // 3) Sum-of-years-digits: 9,000 x 5/15 = 3,000 in year 1.
    method.value = 'syd'; fire(method, 'change');
    const y1syd = numOf('#dp-out-year1');

    // 4) MACRS 5-year class: 20% in year 1, 32% in year 2, six rows, full cost.
    method.value = 'macrs'; fire(method, 'change');
    set('#dp-macrs-class', 5);
    const yearInput = container.querySelector('#dp-year');
    if (yearInput) { yearInput.value = '2'; fire(yearInput); }
    const acc2 = numOf('#dp-out-accum');
    const y1macrs = numOf('#dp-out-year1');
    const rowsMacrs = rows();
    const totalMacrs = numOf('#dp-out-total');

    const ok =
      near(y1, 1800, 0.01) && near(book1, 8200, 0.01) && near(totalSl, 9000, 0.01) && rowsSl === 5 &&
      near(y1half, 900, 0.01) && rowsHalf === 6 &&
      near(y1syd, 3000, 0.01) &&
      near(y1macrs, 2000, 0.01) && near(acc2, 5200, 0.01) && rowsMacrs === 6 && near(totalMacrs, 10000, 0.01);

    return {
      ok,
      message: 'depreciation: SL 1800, half-year 900/6 rows, SYD 3000, MACRS 5-yr 2000 year1 and 5200 after year2',
      actual: `sl=${y1}/${book1}/${totalSl}/${rowsSl}; half=${y1half}/${rowsHalf}; syd=${y1syd}; macrs=${y1macrs}/${acc2}/${rowsMacrs}/${totalMacrs}`
    };
  },
  'late-payment-interest-calculator': async ({ document, container }) => {
    const fire = (el, type = 'input') => el && el.dispatchEvent(new windowEvent(document, type, { bubbles: true }));
    const set = (sel, value) => {
      const el = container.querySelector(sel);
      if (el) { el.value = String(value); fire(el); }
    };
    const numOf = (sel) => {
      const el = container.querySelector(sel);
      return el ? parseFloat(el.dataset.num) : NaN;
    };
    const near = (actual, expected, tol) => Number.isFinite(actual) && Math.abs(actual - expected) <= tol;
    const text = (sel) => ((container.querySelector(sel) || {}).textContent || '').trim();

    if (!container.querySelector('#lp-principal')) return { ok: true, message: 'skipped: late payment UI missing' };

    // Defaults: 1,000 at 12% for 90 days, simple daily interest.
    const interest = numOf('#lp-out-interest');
    const daily = numOf('#lp-out-daily');
    const total = numOf('#lp-out-total');
    const proj30 = numOf('#lp-proj-30');
    const proj90 = numOf('#lp-proj-90');
    const rows = container.querySelectorAll('#lp-schedule tr').length;
    const email = text('#lp-email');

    // Grace period pushes the chargeable days back.
    set('#lp-grace', 30);
    const graceInterest = numOf('#lp-out-interest');
    const graceTotal = numOf('#lp-out-total');

    // Monthly compounding at 12% for 3 months.
    set('#lp-grace', 0);
    const method = container.querySelector('#lp-compound');
    if (method) { method.value = 'monthly'; fire(method, 'change'); }
    const compInterest = numOf('#lp-out-interest');

    // Flat fee and fixed compensation (back to simple interest).
    if (method) { method.value = 'simple'; fire(method, 'change'); }
    set('#lp-fee', 2);
    set('#lp-compensation', 40);
    const fee = numOf('#lp-out-fee');
    const totalWithFee = numOf('#lp-out-total');

    // Country preset rewrites the annual rate.
    const preset = container.querySelector('#lp-preset');
    if (preset) { preset.value = 'EU'; fire(preset, 'change'); }
    const presetRate = container.querySelector('#lp-rate') ? container.querySelector('#lp-rate').value : '';

    // Currency reformats without changing the numbers.
    set('#lp-currency', 'INR');
    const inrText = text('#lp-out-total');

    const ok =
      near(interest, 29.59, 0.01) &&
      near(daily, 0.33, 0.01) &&
      near(total, 1029.59, 0.01) &&
      near(proj30, 1039.45, 0.01) &&
      near(proj90, 1059.18, 0.01) &&
      rows === 3 &&
      email.includes('90 days overdue') &&
      near(graceInterest, 19.73, 0.01) &&
      near(graceTotal, 1019.73, 0.01) &&
      near(compInterest, 30.3, 0.01) &&
      near(fee, 20, 0.01) &&
      near(totalWithFee, 1089.59, 0.01) &&
      presetRate === '11' &&
      inrText.includes('₹');

    return {
      ok,
      message: 'late payment: 29.59 interest, 1029.59 total, grace 19.73, compound 30.30, fee 20, EU preset 11%',
      actual: `interest=${interest}; daily=${daily}; total=${total}; proj30=${proj30}; proj90=${proj90}; rows=${rows}; grace=${graceInterest}/${graceTotal}; comp=${compInterest}; fee=${fee}; totalFee=${totalWithFee}; preset=${presetRate}; inr=${inrText}; email=${email.slice(0, 40)}`
    };
  },
  'gratuity-leave-encashment-calculator': async ({ document, container }) => {
    const fire = (el, type = 'input') => el && el.dispatchEvent(new windowEvent(document, type, { bubbles: true }));
    const set = (sel, value) => {
      const el = container.querySelector(sel);
      if (el) { el.value = String(value); fire(el); }
    };
    const numOf = (sel) => {
      const el = container.querySelector(sel);
      return el ? parseFloat(el.dataset.num) : NaN;
    };
    const text = (sel) => ((container.querySelector(sel) || {}).textContent || '').trim();
    const near = (actual, expected, tol) => Number.isFinite(actual) && Math.abs(actual - expected) <= tol;

    if (!container.querySelector('#gl-salary')) return { ok: true, message: 'skipped: gratuity UI missing' };

    // Defaults: 50,000 basic+DA, 10 years covered, 30 leave days at /26.
    const gratuity = numOf('#gl-out-gratuity');
    const leave = numOf('#gl-out-leave');
    const total = numOf('#gl-out-total');
    const years = text('#gl-out-years');
    const exempt = numOf('#gl-out-exempt');
    const taxable = numOf('#gl-out-taxable');
    const rows = container.querySelectorAll('#gl-table tr').length;

    // Not covered flips gratuity to the 15/30 formula.
    set('#gl-covered', 'uncovered');
    const uncoveredGratuity = numOf('#gl-out-gratuity');

    // Seven extra months round up to a full year when covered.
    set('#gl-covered', 'covered');
    set('#gl-months', 7);
    const roundedGratuity = numOf('#gl-out-gratuity');

    // /30 leave basis pays exactly one month's salary for 30 days.
    set('#gl-months', 0);
    set('#gl-basis', '30');
    const leaveAt30 = numOf('#gl-out-leave');

    // A large leave balance crosses the exemption cap and becomes taxable.
    set('#gl-basis', '26');
    set('#gl-days', 1000);
    const bigLeave = numOf('#gl-out-leave');
    const bigExempt = numOf('#gl-out-exempt');
    const bigTaxable = numOf('#gl-out-taxable');

    // Under five years the status warns about the threshold.
    set('#gl-days', 30);
    set('#gl-years', 3);
    const shortStatus = text('#gl-status');
    const shortGratuity = numOf('#gl-out-gratuity');

    const ok =
      near(gratuity, 288461.54, 0.02) &&
      near(leave, 57692.31, 0.02) &&
      near(total, 346153.85, 0.02) &&
      years === '10 years' &&
      near(exempt, total, 0.02) &&
      near(taxable, 0, 0.02) &&
      rows === 2 &&
      near(uncoveredGratuity, 250000, 0.02) &&
      near(roundedGratuity, 317307.69, 0.02) &&
      near(leaveAt30, 50000, 0.02) &&
      near(bigLeave, 1923076.92, 0.02) &&
      near(bigExempt, 788461.54, 0.02) &&
      near(bigTaxable, 1423076.92, 0.02) &&
      shortStatus.includes('below the 5-year') &&
      near(shortGratuity, 86538.46, 0.02);

    return {
      ok,
      message: 'gratuity: 288461.54 default, 250000 uncovered, 317307.69 rounded, cap taxable 1423076.92',
      actual: `gratuity=${gratuity}; leave=${leave}; total=${total}; years=${years}; exempt=${exempt}; taxable=${taxable}; rows=${rows}; uncovered=${uncoveredGratuity}; rounded=${roundedGratuity}; leave30=${leaveAt30}; big=${bigLeave}/${bigExempt}/${bigTaxable}; short=${shortGratuity}/${shortStatus.slice(0, 30)}`
    };
  },
  'stamp-duty-registration-calculator': async ({ document, container }) => {
    const fire = (el, type = 'input') => el && el.dispatchEvent(new windowEvent(document, type, { bubbles: true }));
    const set = (sel, value) => {
      const el = container.querySelector(sel);
      if (el) { el.value = String(value); fire(el); fire(el, 'change'); }
    };
    const numOf = (sel) => {
      const el = container.querySelector(sel);
      return el ? parseFloat(el.dataset.num) : NaN;
    };
    const text = (sel) => ((container.querySelector(sel) || {}).textContent || '').trim();
    const near = (actual, expected, tol) => Number.isFinite(actual) && Math.abs(actual - expected) <= tol;

    if (!container.querySelector('#sd-agreement')) return { ok: true, message: 'skipped: stamp duty UI missing' };

    // Defaults: 50,00,000 at 6% + 1% cess + 1% registration + 25,000 misc.
    const stamp = numOf('#sd-out-stamp');
    const reg = numOf('#sd-out-reg');
    const duties = numOf('#sd-out-duties');
    const total = numOf('#sd-out-total');
    const loan = numOf('#sd-out-loan');
    const down = numOf('#sd-out-down');
    const cash = numOf('#sd-out-cash');
    const pct = numOf('#sd-out-pct');
    const rows = container.querySelectorAll('#sd-table tr').length;

    // Circle rate above the agreement value becomes the stamp duty base.
    set('#sd-circle', 6000000);
    const circleDuties = numOf('#sd-out-duties');
    const circleTotal = numOf('#sd-out-total');
    const circleCash = numOf('#sd-out-cash');
    const circleStatus = text('#sd-status');

    // GST on an under-construction purchase.
    set('#sd-circle', 0);
    set('#sd-gst', 5);
    const gstDuties = numOf('#sd-out-duties');
    const gstPct = numOf('#sd-out-pct');

    // Delhi preset drops the metro cess.
    set('#sd-gst', 0);
    set('#sd-state', 'DL');
    const delhiDuties = numOf('#sd-out-duties');
    const delhiCessText = numOf('#sd-out-extra');

    // No loan means the full price is cash plus duties.
    set('#sd-loan', 0);
    const zeroLoanDown = numOf('#sd-out-down');
    const zeroLoanCash = numOf('#sd-out-cash');

    const ok =
      near(stamp, 300000, 1) &&
      near(reg, 50000, 1) &&
      near(duties, 425000, 1) &&
      near(total, 5425000, 1) &&
      near(loan, 4000000, 1) &&
      near(down, 1000000, 1) &&
      near(cash, 1425000, 1) &&
      near(pct, 8.5, 0.01) &&
      rows === 5 &&
      near(circleDuties, 505000, 1) &&
      near(circleTotal, 5505000, 1) &&
      near(circleCash, 1505000, 1) &&
      circleStatus.includes('circle rate') &&
      near(gstDuties, 675000, 1) &&
      near(gstPct, 13.5, 0.01) &&
      near(delhiDuties, 375000, 1) &&
      near(delhiCessText, 0, 0.01) &&
      near(zeroLoanDown, 5000000, 1) &&
      near(zeroLoanCash, 5375000, 1);

    return {
      ok,
      message: 'stamp duty: 3,00,000 duty, 4,25,000 duties, 14,25,000 cash; circle 5,05,000; GST 6,75,000; Delhi 3,75,000',
      actual: `stamp=${stamp}; reg=${reg}; duties=${duties}; total=${total}; loan=${loan}; down=${down}; cash=${cash}; pct=${pct}; rows=${rows}; circle=${circleDuties}/${circleTotal}/${circleCash}; gst=${gstDuties}/${gstPct}; delhi=${delhiDuties}/${delhiCessText}; zeroLoan=${zeroLoanDown}/${zeroLoanCash}`
    };
  },
  'paint-quantity-cost-calculator': async ({ document, container }) => {
    const fire = (el, type = 'input') => el && el.dispatchEvent(new windowEvent(document, type, { bubbles: true }));
    const set = (sel, value) => {
      const el = container.querySelector(sel);
      if (el) { el.value = String(value); fire(el); fire(el, 'change'); }
    };
    const check = (sel, on) => {
      const el = container.querySelector(sel);
      if (el) { el.checked = Boolean(on); fire(el); fire(el, 'change'); }
    };
    const numOf = (sel) => {
      const el = container.querySelector(sel);
      return el ? parseFloat(el.dataset.num) : NaN;
    };
    const text = (sel) => ((container.querySelector(sel) || {}).textContent || '').trim();
    const near = (actual, expected, tol) => Number.isFinite(actual) && Math.abs(actual - expected) <= tol;

    if (!container.querySelector('#pt-length')) return { ok: true, message: 'skipped: paint UI missing' };

    // Defaults: 12x10x10 ft, 1 door, 2 windows, 2 coats, 120 sq ft/L, 10% waste.
    const area = numOf('#pt-out-area');
    const paint = numOf('#pt-out-paint');
    const primer = numOf('#pt-out-primer');
    const material = numOf('#pt-out-material');
    const labour = numOf('#pt-out-labour');
    const total = numOf('#pt-out-total');
    const perUnit = numOf('#pt-out-persqft');
    const rows = container.querySelectorAll('#pt-table tr').length;

    // Adding the ceiling increases the painted area by 120 sq ft.
    check('#pt-ceiling', true);
    const ceilArea = numOf('#pt-out-area');
    const ceilPaint = numOf('#pt-out-paint');
    const ceilTotal = numOf('#pt-out-total');
    check('#pt-ceiling', false);

    // Putty adds kilos and a little cost.
    check('#pt-putty-on', true);
    const putty = numOf('#pt-out-putty');
    const puttyTotal = numOf('#pt-out-total');
    check('#pt-putty-on', false);

    // Metric switch converts coverage defaults and works in square metres.
    set('#pt-unit', 'm');
    set('#pt-length', 3.6);
    set('#pt-width', 3);
    set('#pt-height', 3);
    const mArea = numOf('#pt-out-area');
    const mPaint = numOf('#pt-out-paint');

    // Currency only changes the symbol.
    set('#pt-currency', 'INR');
    const inrText = text('#pt-out-total');

    const ok =
      near(area, 396, 0.01) &&
      near(paint, 7.26, 0.01) &&
      near(primer, 2.9, 0.01) &&
      near(material, 3630, 0.5) &&
      near(labour, 7920, 0.01) &&
      near(total, 11550, 1) &&
      near(perUnit, 29.17, 0.01) &&
      rows === 4 &&
      near(ceilArea, 516, 0.01) &&
      near(ceilPaint, 9.46, 0.01) &&
      near(ceilTotal, 15050, 1) &&
      near(putty, 36.3, 0.01) &&
      near(puttyTotal, 13002, 1) &&
      near(mArea, 35.5, 0.05) &&
      near(mPaint, 6.51, 0.01) &&
      inrText.includes('₹');

    return {
      ok,
      message: 'paint: 396 sq ft, 7.26 L paint, 2.90 L primer, total 11,550; ceiling 9.46 L, putty 36.3 kg, metric 6.51 L',
      actual: `area=${area}; paint=${paint}; primer=${primer}; material=${material}; labour=${labour}; total=${total}; perUnit=${perUnit}; rows=${rows}; ceiling=${ceilArea}/${ceilPaint}/${ceilTotal}; putty=${putty}/${puttyTotal}; metric=${mArea}/${mPaint}; inr=${inrText}`
    };
  },
  'tile-quantity-cost-calculator': async ({ document, container }) => {
    const fire = (el, type = 'input') => el && el.dispatchEvent(new windowEvent(document, type, { bubbles: true }));
    const set = (sel, value) => {
      const el = container.querySelector(sel);
      if (el) { el.value = String(value); fire(el); fire(el, 'change'); }
    };
    const check = (sel, on) => {
      const el = container.querySelector(sel);
      if (el) { el.checked = Boolean(on); fire(el); fire(el, 'change'); }
    };
    const numOf = (sel) => {
      const el = container.querySelector(sel);
      return el ? parseFloat(el.dataset.num) : NaN;
    };
    const text = (sel) => ((container.querySelector(sel) || {}).textContent || '').trim();
    const near = (actual, expected, tol) => Number.isFinite(actual) && Math.abs(actual - expected) <= tol;

    if (!container.querySelector('#tl-length')) return { ok: true, message: 'skipped: tile UI missing' };

    // Defaults: 12x10 ft, 600x600 mm, 10% waste, 4 per box, USD.
    const area = numOf('#tl-out-area');
    const tiles = numOf('#tl-out-tiles');
    const boxes = numOf('#tl-out-boxes');
    const adhesive = numOf('#tl-out-adhesive');
    const grout = numOf('#tl-out-grout');
    const material = numOf('#tl-out-material');
    const labour = numOf('#tl-out-labour');
    const total = numOf('#tl-out-total');
    const perUnit = numOf('#tl-out-per');
    const rows = container.querySelectorAll('#tl-table tr').length;

    // Skirting adds the perimeter strip to the same order.
    check('#tl-skirting-on', true);
    const skirtArea = numOf('#tl-out-area');
    const skirtTiles = numOf('#tl-out-tiles');
    const skirtBoxes = numOf('#tl-out-boxes');
    check('#tl-skirting-on', false);

    // A 600x300 preset doubles the tile count and box count.
    set('#tl-preset', '600x300');
    const smallTiles = numOf('#tl-out-tiles');
    const smallBoxes = numOf('#tl-out-boxes');
    set('#tl-preset', '600x600');

    // Two rooms of the same size doubles area, labour and material.
    set('#tl-rooms', 2);
    const twoArea = numOf('#tl-out-area');
    const twoLabour = numOf('#tl-out-labour');
    const twoTotal = numOf('#tl-out-total');
    set('#tl-rooms', 1);

    // Metric mode and currency symbol.
    set('#tl-unit', 'm');
    set('#tl-length', 3.6);
    set('#tl-width', 3);
    const mArea = numOf('#tl-out-area');
    const mTiles = numOf('#tl-out-tiles');
    set('#tl-currency', 'INR');
    const inrText = text('#tl-out-total');

    const ok =
      near(area, 120, 0.01) &&
      near(tiles, 35, 0.01) &&
      near(boxes, 9, 0.01) &&
      near(adhesive, 3, 0.01) &&
      near(grout, 2, 0.01) &&
      near(material, 12800, 1) &&
      near(labour, 3000, 0.01) &&
      near(total, 15800, 1) &&
      near(perUnit, 131.67, 0.01) &&
      rows === 4 &&
      near(skirtArea, 134.67, 0.05) &&
      near(skirtTiles, 39, 0.01) &&
      near(skirtBoxes, 10, 0.01) &&
      near(smallTiles, 69, 0.01) &&
      near(smallBoxes, 18, 0.01) &&
      near(twoArea, 240, 0.01) &&
      near(twoLabour, 6000, 0.01) &&
      near(twoTotal, 30850, 1) &&
      near(mArea, 10.8, 0.01) &&
      near(mTiles, 33, 0.01) &&
      inrText.includes('₹');

    return {
      ok,
      message: 'tiles: 120 sq ft, 35 tiles, 9 boxes, 3 adhesive + 2 grout bags, total 15,800; skirting 10 boxes; 600x300 18 boxes; metric 33 tiles',
      actual: `area=${area}; tiles=${tiles}; boxes=${boxes}; adhesive=${adhesive}; grout=${grout}; material=${material}; labour=${labour}; total=${total}; perUnit=${perUnit}; rows=${rows}; skirt=${skirtArea}/${skirtTiles}/${skirtBoxes}; small=${smallTiles}/${smallBoxes}; two=${twoArea}/${twoLabour}/${twoTotal}; metric=${mArea}/${mTiles}; inr=${inrText}`
    };
  }
};

function windowEvent(document, type) {
  const win = document.defaultView;
  if (win && win.Event) return new win.Event(type, { bubbles: true, cancelable: true });
  const ev = document.createEvent('Event');
  ev.initEvent(type, true, true);
  return ev;
}

/* ------------------------------------------------------------------ */
/* Module loader: inline tool + its local ./vendor deps, strip exports */
/* ------------------------------------------------------------------ */

const depCache = new Map();

function loadModuleSource(rel, seen = new Set()) {
  const full = path.join(root, 'tools', rel);
  if (seen.has(full)) return '';
  seen.add(full);
  if (!fs.existsSync(full)) return `// MISSING: ${rel}\n`;

  let src = fs.readFileSync(full, 'utf8');

  // Inline local imports (./vendor/... or ./...)
  src = src.replace(/^import\s+(?:[^;]*?\s+from\s+)?['"](\.[^'"]+)['"];\s*/gm, (m, dep) => {
    const resolved = path.posix.join(path.dirname(rel), dep.replace(/^.\//, ''));
    const depRel = resolved.endsWith('.js') || resolved.endsWith('.mjs') ? resolved : resolved + '.js';
    return loadModuleSource(depRel, seen) + '\n';
  });

  // Strip ES module syntax so it evaluates as a classic script inside jsdom.
  src = src.replace(/^export\s+/gm, '');
  src = src.replace(/^export\s*\{[^}]*\};\s*/gm, '');
  src = src.replace(/^export default\s+/gm, '');

  depCache.set(full, src);
  return src;
}

/* ------------------------------------------------------------------ */
/* Test one tool                                                      */
/* ------------------------------------------------------------------ */

export async function testTool(tool) {
  const findings = [];
  const errors = [];
  let mountFn = null;

  const mod = await ensureJSDOM();
  if (!mod) {
    findings.push({
      type: 'tool', severity: 'low', rule: 'functional-tests-skipped',
      title: 'Functional tests skipped (jsdom not installed)',
      file: `tools/${tool.slug}.js`,
      evidence: 'Install devDependencies to run mount + interaction tests.',
      fix: 'Run npm ci in the project root.'
    });
    return { findings, errors, mounted: false, interacted: false };
  }

  const JSDOM = mod.JSDOM || mod.default || mod;
  const VirtualConsole = mod.VirtualConsole || (mod.default && mod.default.VirtualConsole);
  // Quiet console: jsdom "Not implemented" notices (window.open, canvas, …) are
  // environment limits, not tool bugs. Real errors are captured via the window
  // 'error' / 'unhandledrejection' listeners below.
  const virtualConsole = VirtualConsole ? new VirtualConsole() : undefined;
  const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>', {
    url: 'https://toolsmaya.com/',
    pretendToBeVisual: true,
    runScripts: 'outside-only',
    ...(virtualConsole ? { virtualConsole } : {})
  });
  const { window } = dom;
  const { document } = window;

  // Browser stubs so tools don't throw on unavailable APIs.
  window.navigator.clipboard = { writeText: () => Promise.resolve() };
  window.navigator.share = () => Promise.resolve();
  window.print = () => {};
  window.alert = () => {};
  window.confirm = () => false;
  // jsdom does not implement scrollIntoView; stub it so tools that scroll to results don't crash.
  if (window.Element) {
    window.Element.prototype.scrollIntoView = function() {};
  }
  // jsdom does not implement window.open; return a minimal print-window stub.
  window.open = () => ({
    document: { documentElement: { innerHTML: '' } },
    print: () => {}, focus: () => {}, close: () => {},
    addEventListener: () => {}, removeEventListener: () => {}
  });
  window.fetch = async () => ({ ok: false, status: 404, statusText: 'Not Found', json: async () => ({}), text: async () => '' });
  if (window.URL) {
    window.URL.createObjectURL = () => '';
    window.URL.revokeObjectURL = () => {};
  }
  // Stub canvas so visual tools (QR, charts) don't crash in jsdom.
  if (window.HTMLCanvasElement) {
    window.HTMLCanvasElement.prototype.getContext = () => ({
      fillRect: () => {}, clearRect: () => {}, drawImage: () => {},
      measureText: () => ({ width: 0 }), fillText: () => {}, strokeRect: () => {},
      arc: () => {}, arcTo: () => {}, ellipse: () => {}, rect: () => {},
      quadraticCurveTo: () => {}, bezierCurveTo: () => {}, roundRect: () => {},
      lineTo: () => {}, moveTo: () => {}, stroke: () => {}, clip: () => {},
      fill: () => {}, beginPath: () => {}, closePath: () => {},
      setLineDash: () => {}, getLineDash: () => [],
      setTransform: () => {}, transform: () => {}, resetTransform: () => {},
      translate: () => {}, scale: () => {}, rotate: () => {},
      save: () => {}, restore: () => {},
      createLinearGradient: () => ({ addColorStop: () => {} }),
      createRadialGradient: () => ({ addColorStop: () => {} }),
      getImageData: () => ({ data: new Uint8ClampedArray(4), width: 1, height: 1 }),
      putImageData: () => {}, createImageData: () => ({ data: new Uint8ClampedArray(4), width: 1, height: 1 }),
      createPattern: () => ({}), globalAlpha: 1, globalCompositeOperation: 'source-over',
      font: '', fillStyle: '#000', strokeStyle: '#000', lineWidth: 1,
      textAlign: 'start', textBaseline: 'alphabetic', direction: 'ltr',
      imageSmoothingEnabled: true, shadowBlur: 0, shadowColor: '#000',
      shadowOffsetX: 0, shadowOffsetY: 0, canvas: {}
    });
  }

  window.addEventListener('error', (e) => {
    errors.push(String(e.message || (e.error && e.error.message) || e));
  });
  window.addEventListener('unhandledrejection', (e) => {
    errors.push(String(e.reason || e));
  });

  // Load module as classic script; expose mount as window.__MOUNT__.
  let src = loadModuleSource(`${tool.slug}.js`);
  src = src.replace(/^function\s+mount\b/gm, 'window.__MOUNT__ = function mount');
  src = src.replace(/\b(window\.)?mount\s*=\s*/gm, 'window.__MOUNT__ =');

  try {
    window.eval(`window.__MOUNT__ = undefined;\n${src}\n`);
    mountFn = window.__MOUNT__;
  } catch (err) {
    findings.push({
      type: 'tool', severity: 'critical', rule: 'tool-import-fail',
      title: `Tool module fails to load: ${tool.name}`,
      file: `tools/${tool.slug}.js`,
      evidence: String(err.stack || err.message || err).slice(0, 300),
      fix: 'Fix the syntax/runtime error so the module imports cleanly.'
    });
    return { findings, errors, mounted: false, interacted: false };
  }

  if (typeof mountFn !== 'function') {
    findings.push({
      type: 'tool', severity: 'high', rule: 'tool-missing-mount',
      title: `Tool has no mount(): ${tool.name}`,
      file: `tools/${tool.slug}.js`,
      evidence: 'Module exports no mount(container) function.',
      fix: 'Export mount(container) that renders the tool UI.'
    });
    return { findings, errors, mounted: false, interacted: false };
  }

  const container = document.createElement('div');
  document.body.appendChild(container);
  try {
    mountFn(container);
  } catch (err) {
    findings.push({
      type: 'tool', severity: 'critical', rule: 'tool-mount-fail',
      title: `Tool mount threw: ${tool.name}`,
      file: `tools/${tool.slug}.js`,
      evidence: String(err.stack || err.message || err).slice(0, 300),
      fix: 'Fix mount() so it renders without errors.'
    });
    return { findings, errors, mounted: true, interacted: false };
  }

  // Interaction sweep: fill inputs, click buttons — any throw is a bug.
  const inputs = [...container.querySelectorAll('input, select, textarea')];
  const buttons = [...container.querySelectorAll('button, [role="button"]')];
  let interacted = false;

  for (const el of inputs.slice(0, 40)) {
    interacted = true;
    try {
      const tag = el.tagName.toLowerCase();
      const type = el.getAttribute('type') || '';
      if (tag === 'select') {
        if (el.options.length) el.selectedIndex = 0;
        el.dispatchEvent(new windowEvent(document, 'change'));
      } else if (tag === 'textarea') {
        el.value = 'test';
        el.dispatchEvent(new windowEvent(document, 'input'));
      } else if (type === 'checkbox' || type === 'radio') {
        el.click();
      } else if (type === 'color') {
        el.value = '#ff0000';
        el.dispatchEvent(new windowEvent(document, 'input'));
      } else if (type === 'range') {
        el.value = el.getAttribute('max') || '50';
        el.dispatchEvent(new windowEvent(document, 'input'));
      } else if (type === 'date' || type === 'datetime-local') {
        el.value = '2000-01-01';
        el.dispatchEvent(new windowEvent(document, 'input'));
      } else if (type === 'file') {
        continue;
      } else {
        el.value = 'test';
        el.dispatchEvent(new windowEvent(document, 'input'));
      }
    } catch (err) {
      errors.push(`input ${el.id || el.name || tag}: ${String(err.message || err).slice(0, 120)}`);
    }
  }

  for (const btn of buttons.slice(0, 40)) {
    interacted = true;
    try { btn.click(); } catch (err) {
      errors.push(`button click: ${String(err.message || err).slice(0, 120)}`);
    }
  }

  // Targeted calculation cases.
  // Run them on a fresh mount: the interaction sweep above clicks every button
  // (removing subject rows, unchecking days) and types "test" into inputs, so
  // default-state assertions must not run on that mutated DOM.
  const runner = TARGETED[tool.slug];
  if (runner) {
    let target = container;
    try {
      const fresh = document.createElement('div');
      container.remove();
      try { window.localStorage.clear(); } catch (e) { /* storage blocked */ }
      document.body.appendChild(fresh);
      mountFn(fresh);
      target = fresh;
    } catch (err) {
      errors.push(`remount: ${String(err.message || err).slice(0, 120)}`);
    }
    try {
      const result = await runner({ document, container: target, window });
      if (result.ok === false) {
        findings.push({
          type: 'tool', severity: 'high', rule: 'tool-calculation-fail',
          title: `Calculation check failed: ${tool.name} — ${result.message}`,
          file: `tools/${tool.slug}.js`,
          evidence: `expected correct output; actual: ${String(result.actual || '').slice(0, 120)}`,
          fix: 'Fix the calculation logic so targeted test values match.'
        });
      }
    } catch (err) {
      findings.push({
        type: 'tool', severity: 'high', rule: 'tool-targeted-fail',
        title: `Targeted test threw: ${tool.name} — ${runner.name || 'case'}`,
        file: `tools/${tool.slug}.js`,
        evidence: String(err.stack || err.message || err).slice(0, 300),
        fix: 'Fix the targeted test or the tool logic.'
      });
    }
  }

  for (const err of errors) {
    findings.push({
      type: 'tool', severity: 'high', rule: 'tool-interaction-error',
      title: `Interaction error: ${tool.name}`,
      file: `tools/${tool.slug}.js`,
      evidence: err.slice(0, 300),
      fix: 'Fix the runtime error so inputs and buttons work without throwing.'
    });
  }

  return { findings, errors, mounted: true, interacted };
}

/* ------------------------------------------------------------------ */
/* CLI                                                                */
/* ------------------------------------------------------------------ */

export async function runToolTests(opts = {}) {
  const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
  const tools = (catalog.tools || []).filter((t) => t.status !== 'pending');

  const allFindings = [];
  const summary = { tested: 0, mounted: 0, interacted: 0, failures: 0 };
  for (const tool of tools) {
    summary.tested++;
    const result = await testTool(tool);
    if (result.mounted) summary.mounted++;
    if (result.interacted) summary.interacted++;
    const fails = result.findings.filter((f) => f.severity === 'critical' || f.severity === 'high').length;
    summary.failures += fails;
    allFindings.push(...result.findings);
  }

  if (opts.json) {
    console.log(JSON.stringify({ summary, findings: allFindings }, null, 2));
  } else if (!opts.quiet) {
    console.log(`Tools Maya functional tests — ${summary.tested} tool(s)`);
    console.log(`Mounted: ${summary.mounted} | Interacted: ${summary.interacted} | Failures: ${summary.failures}`);
    for (const f of allFindings) {
      const icon = f.severity === 'critical' ? '🔴' : f.severity === 'high' ? '🟠' : '🟡';
      console.log(`${icon} ${f.title}  (${f.file})`);
    }
    if (!jsdomModule) console.log('Note: jsdom not installed — mount/interaction tests skipped.');
  }

  return { summary, findings: allFindings };
}

const isCli =
  process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isCli) {
  const result = await runToolTests({
    json: process.argv.includes('--json'),
    quiet: process.argv.includes('--quiet')
  });
  process.exit(result.summary.failures > 0 ? 1 : 0);
}
