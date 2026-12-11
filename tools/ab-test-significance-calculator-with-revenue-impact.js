/*
 * A/B Test Significance Calculator with Revenue Impact — 100% client-side.
 *
 * Two-proportion z-test with a two-tailed p-value, a log-ratio confidence
 * interval for relative uplift, the sample size needed at 80% power, and a
 * revenue projection if the winner ships. Prints a report, exports CSV, saves
 * inputs on the device and shares a link. Nothing is uploaded.
 */

const STORAGE_KEY = 'mayaAbTestV1';
const Z_POWER = 0.8416212336; // 80% power, one-sided

const CONFIDENCE_OPTIONS = [
  [95, '95% — standard for most tests'],
  [90, '90% — exploratory, weaker evidence'],
  [99, '99% — strict, needs more traffic']
];

const DEFAULTS = {
  visitorsA: 1000,
  conversionsA: 100,
  visitorsB: 1000,
  conversionsB: 130,
  confidence: 95,
  mde: 10,
  monthlyVisitors: 20000,
  revenuePerConversion: 40
};

const inputStyle =
  'width:100%;padding:9px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.86rem;box-sizing:border-box;min-width:0;';
const btnStyle =
  'padding:9px 13px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.84rem;font-weight:600;cursor:pointer;box-sizing:border-box;min-width:0;';
const primaryBtn =
  'padding:9px 13px;border:none;border-radius:8px;background:var(--primary,#6366f1);color:#fff;font-size:0.84rem;font-weight:700;cursor:pointer;box-sizing:border-box;min-width:0;';
const panelStyle =
  'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
const labelStyle = 'font-size:0.74rem;color:var(--muted);display:block;margin-bottom:3px;';

function el(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; return e; }

function num(value, fallback = 0) {
  const n = parseFloat(String(value).replace(/[^0-9.\-]/g, ''));
  return Number.isFinite(n) ? n : fallback;
}

function escHtml(v = '') {
  return String(v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeCsv(v = '') {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function erf(x) {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;
  const t = 1 / (1 + p * ax);
  const y = 1 - ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-ax * ax);
  return sign * y;
}

function normalCdf(z) { return 0.5 * (1 + erf(z / Math.SQRT2)); }

function twoTailedP(z) { return Math.min(1, Math.max(0, 2 * (1 - normalCdf(Math.abs(z))))); }

function zForConfidence(confidence) {
  if (confidence >= 99) return 2.5758293035;
  if (confidence >= 95) return 1.959963985;
  if (confidence >= 90) return 1.6448536270;
  return 1.959963985;
}

function fmtPct(value, decimals = 2) {
  return `${Number.isFinite(value) ? value.toFixed(decimals) : '0.00'}%`;
}

function fmtMoney(value) {
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(Number.isFinite(value) ? value : 0);
  } catch (e) {
    return `$${Math.round(Number.isFinite(value) ? value : 0).toLocaleString()}`;
  }
}

function fmtPValue(p) {
  if (!Number.isFinite(p)) return '—';
  if (p < 0.0001) return '< 0.0001';
  return p.toFixed(4);
}

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const saved = raw ? JSON.parse(raw) : null;
    const state = { ...DEFAULTS };
    if (saved && typeof saved === 'object') {
      ['visitorsA', 'conversionsA', 'visitorsB', 'conversionsB', 'mde', 'monthlyVisitors', 'revenuePerConversion'].forEach((key) => {
        const v = num(saved[key], NaN);
        if (Number.isFinite(v) && v >= 0) state[key] = v;
      });
      const conf = num(saved.confidence, NaN);
      if (CONFIDENCE_OPTIONS.some(([value]) => value === conf)) state.confidence = conf;
    }
    return state;
  } catch (e) {
    return { ...DEFAULTS };
  }
}

export function mount(container) {
  container.innerHTML = ''; // static shell only; all values are rendered as text
  const state = loadState();
  const wrap = el('div');
  wrap.style.cssText = 'display:grid;gap:14px;width:100%;min-width:0;';
  container.appendChild(wrap);

  function persist() {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* keep in memory */ }
  }

  /* ---------------- Header ---------------- */
  const head = el('section');
  head.style.cssText = panelStyle;
  const h2 = el('h2');
  h2.textContent = 'A/B Test Significance Calculator';
  h2.style.cssText = 'margin:0 0 6px;font-size:1.1rem;';
  const desc = el('p');
  desc.textContent = 'Check whether your variant actually beat the control — p-value, confidence interval, required sample size and the revenue at stake. Two-tailed test, everything computed in your browser.';
  desc.style.cssText = 'margin:0;font-size:0.86rem;color:var(--muted);line-height:1.55;';
  head.appendChild(h2);
  head.appendChild(desc);
  wrap.appendChild(head);

  /* ---------------- 1. Test data ---------------- */
  const dataPanel = el('section');
  dataPanel.style.cssText = panelStyle;
  const dataH3 = el('h3');
  dataH3.textContent = '1. Test results';
  dataH3.style.cssText = 'margin:0 0 10px;font-size:0.95rem;';

  const grid = el('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;';
  const inputs = {};

  const FIELDS = [
    ['visitorsA', 'ab-visitors-a', 'Control visitors', '0', '1'],
    ['conversionsA', 'ab-conversions-a', 'Control conversions', '0', '1'],
    ['visitorsB', 'ab-visitors-b', 'Variant visitors', '0', '1'],
    ['conversionsB', 'ab-conversions-b', 'Variant conversions', '0', '1']
  ];
  FIELDS.forEach(([key, id, label, min, step]) => {
    const cell = el('div');
    cell.style.cssText = 'min-width:0;';
    const lab = el('label');
    lab.textContent = label;
    lab.style.cssText = labelStyle;
    const inp = el('input', `ab-in-${key}`);
    inp.id = id;
    inp.type = 'number';
    inp.min = min;
    inp.step = step;
    inp.value = String(state[key]);
    inp.style.cssText = inputStyle;
    inp.addEventListener('input', () => {
      state[key] = Math.max(0, num(inp.value, 0));
      persist();
      renderAll();
    });
    cell.appendChild(lab);
    cell.appendChild(inp);
    grid.appendChild(cell);
    inputs[key] = inp;
  });

  const confCell = el('div');
  confCell.style.cssText = 'min-width:0;';
  const confLab = el('label');
  confLab.textContent = 'Confidence level';
  confLab.style.cssText = labelStyle;
  const confSel = el('select', 'ab-confidence');
  confSel.id = 'ab-confidence';
  confSel.style.cssText = inputStyle;
  CONFIDENCE_OPTIONS.forEach(([value, label]) => {
    const o = el('option');
    o.value = String(value);
    o.textContent = label;
    confSel.appendChild(o);
  });
  confSel.value = String(state.confidence);
  confSel.addEventListener('change', () => {
    state.confidence = num(confSel.value, 95);
    persist();
    renderAll();
  });
  confCell.appendChild(confLab);
  confCell.appendChild(confSel);
  grid.appendChild(confCell);

  dataPanel.appendChild(dataH3);
  dataPanel.appendChild(grid);

  const dataActions = el('div');
  dataActions.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;min-width:0;';
  const sampleBtn = el('button', 'ab-sample');
  sampleBtn.type = 'button';
  sampleBtn.textContent = '↺ Load sample test';
  sampleBtn.style.cssText = btnStyle;
  sampleBtn.addEventListener('click', () => {
    Object.keys(DEFAULTS).forEach((key) => {
      state[key] = DEFAULTS[key];
      if (inputs[key]) inputs[key].value = String(DEFAULTS[key]);
    });
    confSel.value = String(DEFAULTS.confidence);
    persist();
    renderAll();
    status.textContent = 'Sample test loaded: 10% vs 13% conversion.';
  });
  dataActions.appendChild(sampleBtn);
  dataPanel.appendChild(dataActions);

  const dataNote = el('p');
  dataNote.textContent = 'Enter total visitors and total conversions for each variant — the same date range for both. A conversion is whatever you count as success: signup, add to cart, purchase, click.';
  dataNote.style.cssText = 'font-size:0.76rem;color:var(--muted);margin:10px 0 0;line-height:1.5;';
  dataPanel.appendChild(dataNote);
  wrap.appendChild(dataPanel);

  /* ---------------- 2. Verdict ---------------- */
  const resPanel = el('section');
  resPanel.style.cssText = panelStyle;
  const resH3 = el('h3');
  resH3.textContent = '2. Result';
  resH3.style.cssText = 'margin:0 0 10px;font-size:0.95rem;';

  const verdict = el('div', 'ab-verdict');
  verdict.style.cssText = 'padding:12px 14px;border-radius:11px;border:1px solid var(--border-outer);background:var(--bg);font-size:0.95rem;font-weight:700;line-height:1.45;overflow-wrap:anywhere;';

  const statWrap = el('div');
  statWrap.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-top:10px;min-width:0;';
  const makeChip = (cls, label) => {
    const chip = el('div', cls);
    chip.style.cssText = 'padding:10px 12px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);min-width:0;';
    const l = el('div');
    l.textContent = label;
    l.style.cssText = 'font-size:0.7rem;color:var(--muted);margin-bottom:2px;';
    const v = el('div', `${cls}-value`);
    v.style.cssText = 'font-size:0.98rem;font-weight:700;overflow-wrap:anywhere;';
    chip.appendChild(l);
    chip.appendChild(v);
    statWrap.appendChild(chip);
    return v;
  };
  const crAVal = makeChip('ab-cr-a', 'Control conversion rate');
  const crBVal = makeChip('ab-cr-b', 'Variant conversion rate');
  const upliftVal = makeChip('ab-uplift', 'Relative uplift');
  const pVal = makeChip('ab-pvalue', 'p-value (two-tailed)');
  const zVal = makeChip('ab-z', 'z-score');
  const ciVal = makeChip('ab-ci', 'Confidence interval for uplift');
  const sigVal = makeChip('ab-alpha', 'Significance threshold');

  const bars = el('div', 'ab-bars');
  bars.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px;min-width:0;align-items:end;height:120px;';
  const makeBar = (cls, label) => {
    const col = el('div');
    col.style.cssText = 'display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;min-width:0;';
    const bar = el('div', cls);
    bar.style.cssText = 'width:100%;max-width:110px;border-radius:8px 8px 0 0;background:var(--primary,#6366f1);min-height:3px;height:3px;transition:height 0.2s;';
    const cap = el('div');
    cap.textContent = label;
    cap.style.cssText = 'font-size:0.72rem;color:var(--muted);margin-top:5px;text-align:center;';
    col.appendChild(bar);
    col.appendChild(cap);
    bars.appendChild(col);
    return bar;
  };
  const barA = makeBar('ab-bar-a', 'Control');
  const barB = makeBar('ab-bar-b', 'Variant');
  resPanel.appendChild(resH3);
  resPanel.appendChild(verdict);
  resPanel.appendChild(statWrap);
  resPanel.appendChild(bars);

  const status = el('div', 'ab-status');
  status.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-top:8px;min-height:18px;';
  resPanel.appendChild(status);
  wrap.appendChild(resPanel);

  /* ---------------- 3. Sample size planner ---------------- */
  const planPanel = el('section');
  planPanel.style.cssText = panelStyle;
  const planH3 = el('h3');
  planH3.textContent = '3. Sample size planner';
  planH3.style.cssText = 'margin:0 0 6px;font-size:0.95rem;';
  const planNote = el('p');
  planNote.textContent = 'How much traffic each variant needs before a test can detect the lift you care about, at 80% power and the confidence level above.';
  planNote.style.cssText = 'font-size:0.78rem;color:var(--muted);margin:0 0 10px;line-height:1.5;';

  const planGrid = el('div');
  planGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;min-width:0;';
  const mdeCell = el('div');
  mdeCell.style.cssText = 'min-width:0;';
  const mdeLab = el('label');
  mdeLab.textContent = 'Lift you want to detect (% relative)';
  mdeLab.style.cssText = labelStyle;
  const mdeInput = el('input', 'ab-in-mde');
  mdeInput.id = 'ab-mde';
  mdeInput.type = 'number';
  mdeInput.min = '1';
  mdeInput.max = '200';
  mdeInput.step = '1';
  mdeInput.value = String(state.mde);
  mdeInput.style.cssText = inputStyle;
  mdeInput.addEventListener('input', () => {
    state.mde = Math.max(1, Math.min(200, num(mdeInput.value, 10)));
    persist();
    renderAll();
  });
  mdeCell.appendChild(mdeLab);
  mdeCell.appendChild(mdeInput);
  inputs.mde = mdeInput;

  const guideCell = el('div');
  guideCell.style.cssText = 'min-width:0;display:flex;flex-direction:column;justify-content:flex-end;';
  const guide = el('p');
  guide.textContent = 'Small lifts need far more traffic: detecting a 5% lift takes about four times the sample of a 10% lift.';
  guide.style.cssText = 'font-size:0.74rem;color:var(--muted);margin:0 0 4px;line-height:1.5;';
  guideCell.appendChild(guide);

  planGrid.appendChild(mdeCell);
  planGrid.appendChild(guideCell);

  const planStatWrap = el('div');
  planStatWrap.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-top:10px;min-width:0;';
  const makePlanChip = (cls, label) => {
    const chip = el('div', cls);
    chip.style.cssText = 'padding:10px 12px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);min-width:0;';
    const l = el('div');
    l.textContent = label;
    l.style.cssText = 'font-size:0.7rem;color:var(--muted);margin-bottom:2px;';
    const v = el('div', `${cls}-value`);
    v.style.cssText = 'font-size:0.98rem;font-weight:700;overflow-wrap:anywhere;';
    chip.appendChild(l);
    chip.appendChild(v);
    planStatWrap.appendChild(chip);
    return v;
  };
  const needVal = makePlanChip('ab-needed', 'Visitors needed per variant');
  const totalVal = makePlanChip('ab-needed-total', 'Total visitors needed');
  const powerVal = makePlanChip('ab-power', 'Progress on this test');
  const daysVal = makePlanChip('ab-days', 'Days at current traffic');

  planPanel.appendChild(planH3);
  planPanel.appendChild(planNote);
  planPanel.appendChild(planGrid);
  planPanel.appendChild(planStatWrap);

  const planWarn = el('div', 'ab-plan-warn');
  planWarn.style.cssText = 'font-size:0.78rem;margin-top:8px;min-height:16px;line-height:1.5;';
  planPanel.appendChild(planWarn);
  wrap.appendChild(planPanel);

  /* ---------------- 4. Business impact ---------------- */
  const bizPanel = el('section');
  bizPanel.style.cssText = panelStyle;
  const bizH3 = el('h3');
  bizH3.textContent = '4. What the lift is worth';
  bizH3.style.cssText = 'margin:0 0 6px;font-size:0.95rem;';
  const bizNote = el('p');
  bizNote.textContent = 'Project the winning variant across a month of traffic. Uses the control conversion rate as the base, so the number is a realistic forecast rather than only the test window.';
  bizNote.style.cssText = 'font-size:0.78rem;color:var(--muted);margin:0 0 10px;line-height:1.5;';

  const bizGrid = el('div');
  bizGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;min-width:0;';
  const bizField = (key, id, label, step, min) => {
    const cell = el('div');
    cell.style.cssText = 'min-width:0;';
    const lab = el('label');
    lab.textContent = label;
    lab.style.cssText = labelStyle;
    const inp = el('input', `ab-in-${key}`);
    inp.id = id;
    inp.type = 'number';
    inp.min = String(min);
    inp.step = String(step);
    inp.value = String(state[key]);
    inp.style.cssText = inputStyle;
    inp.addEventListener('input', () => {
      state[key] = Math.max(0, num(inp.value, 0));
      persist();
      renderAll();
    });
    cell.appendChild(lab);
    cell.appendChild(inp);
    bizGrid.appendChild(cell);
    inputs[key] = inp;
    return inp;
  };
  bizField('monthlyVisitors', 'ab-monthly-visitors', 'Monthly visitors you can send', 1000, 0);
  bizField('revenuePerConversion', 'ab-revenue-per-conversion', 'Value of one conversion (USD)', 5, 0);
  bizPanel.appendChild(bizH3);
  bizPanel.appendChild(bizNote);
  bizPanel.appendChild(bizGrid);

  const bizStatWrap = el('div');
  bizStatWrap.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-top:10px;min-width:0;';
  const makeBizChip = (cls, label) => {
    const chip = el('div', cls);
    chip.style.cssText = 'padding:10px 12px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);min-width:0;';
    const l = el('div');
    l.textContent = label;
    l.style.cssText = 'font-size:0.7rem;color:var(--muted);margin-bottom:2px;';
    const v = el('div', `${cls}-value`);
    v.style.cssText = 'font-size:0.98rem;font-weight:700;overflow-wrap:anywhere;';
    chip.appendChild(l);
    chip.appendChild(v);
    bizStatWrap.appendChild(chip);
    return v;
  };
  const monthVal = makeBizChip('ab-impact-month', 'Extra revenue per month');
  const yearVal = makeBizChip('ab-impact-year', 'Extra revenue per year');
  const convVal = makeBizChip('ab-impact-conversions', 'Extra conversions per month');
  bizPanel.appendChild(bizStatWrap);

  const bizWarn = el('div', 'ab-biz-warn');
  bizWarn.style.cssText = 'font-size:0.78rem;margin-top:8px;min-height:16px;line-height:1.5;';
  bizPanel.appendChild(bizWarn);
  wrap.appendChild(bizPanel);

  /* ---------------- 5. Actions ---------------- */
  const actPanel = el('section');
  actPanel.style.cssText = panelStyle;
  const actH3 = el('h3');
  actH3.textContent = '5. Save and share';
  actH3.style.cssText = 'margin:0 0 10px;font-size:0.95rem;';
  const actRow = el('div');
  actRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;min-width:0;';
  const printBtn = el('button', 'ab-print');
  printBtn.type = 'button';
  printBtn.textContent = '🖨️ Print report';
  printBtn.style.cssText = primaryBtn;
  const csvBtn = el('button', 'ab-csv');
  csvBtn.type = 'button';
  csvBtn.textContent = '⬇️ Download CSV';
  csvBtn.style.cssText = btnStyle;
  const copyBtn = el('button', 'ab-copy');
  copyBtn.type = 'button';
  copyBtn.textContent = '📋 Copy summary';
  copyBtn.style.cssText = btnStyle;
  const shareBtn = el('button', 'ab-share');
  shareBtn.type = 'button';
  shareBtn.textContent = '🔗 Copy result link';
  shareBtn.style.cssText = btnStyle;
  actRow.appendChild(printBtn);
  actRow.appendChild(csvBtn);
  actRow.appendChild(copyBtn);
  actRow.appendChild(shareBtn);
  actPanel.appendChild(actH3);
  actPanel.appendChild(actRow);

  const caveat = el('p');
  caveat.textContent = 'Two reminders before you ship: a p-value below the threshold is evidence, not proof, and checking the dashboard every day inflates false positives. Decide the sample size first, then read the result once.';
  caveat.style.cssText = 'font-size:0.76rem;color:var(--muted);margin:10px 0 0;line-height:1.55;';
  actPanel.appendChild(caveat);
  wrap.appendChild(actPanel);

  /* ---------------- Model ---------------- */
  function compute() {
    const nA = Math.max(0, Math.floor(state.visitorsA));
    const cA = Math.max(0, Math.min(nA, Math.floor(state.conversionsA)));
    const nB = Math.max(0, Math.floor(state.visitorsB));
    const cB = Math.max(0, Math.min(nB, Math.floor(state.conversionsB)));
    const confidence = state.confidence;
    const alpha = 1 - confidence / 100;
    const zCrit = zForConfidence(confidence);
    const pA = nA > 0 ? cA / nA : 0;
    const pB = nB > 0 ? cB / nB : 0;
    const ready = nA > 0 && nB > 0;
    const pooled = (cA + cB) / Math.max(1, nA + nB);
    const se = nA > 0 && nB > 0 ? Math.sqrt(pooled * (1 - pooled) * (1 / nA + 1 / nB)) : 0;
    const z = se > 0 ? (pB - pA) / se : 0;
    const p = se > 0 ? twoTailedP(z) : 1;
    const relative = pA > 0 ? (pB - pA) / pA : NaN;
    const absolutePp = (pB - pA) * 100;

    let ciLow = NaN;
    let ciHigh = NaN;
    if (pA > 0 && pB > 0 && nA > 0 && nB > 0) {
      const seLog = Math.sqrt((1 - pA) / (nA * pA) + (1 - pB) / (nB * pB));
      const ratio = pB / pA;
      const low = Math.exp(Math.log(ratio) - zCrit * seLog) - 1;
      const high = Math.exp(Math.log(ratio) + zCrit * seLog) - 1;
      ciLow = low * 100;
      ciHigh = high * 100;
    }

    // Sample size for the requested relative lift at 80% power.
    let needed = NaN;
    if (pA > 0 && pA < 1) {
      const target = Math.min(0.95, pA * (1 + state.mde / 100));
      const diff = target - pA;
      if (diff > 0) {
        const numerator = Math.pow(zCrit + Z_POWER, 2) * (pA * (1 - pA) + target * (1 - target));
        needed = Math.ceil(numerator / Math.pow(diff, 2));
      }
    }

    const smallSample = ready && (cA < 30 || cB < 30 || nA < 100 || nB < 100);
    const significant = ready && se > 0 && p < alpha;

    let winner = 'none';
    if (significant) winner = pB > pA ? 'B' : 'A';

    const monthlyVisitors = Math.max(0, num(state.monthlyVisitors, 0));
    const revenuePerConversion = Math.max(0, num(state.revenuePerConversion, 0));
    const extraRate = pB - pA;
    const extraConversions = monthlyVisitors * extraRate;
    const extraRevenue = extraConversions * revenuePerConversion;

    return {
      nA, cA, nB, cB, pA, pB, confidence, alpha, zCrit, z, p,
      relative, absolutePp, ciLow, ciHigh, needed, ready, significant, winner,
      smallSample, monthlyVisitors, revenuePerConversion, extraRate,
      extraConversions, extraRevenue
    };
  }

  function verdictFor(m) {
    if (!m.ready) {
      return { text: 'Add visitor and conversion counts for both variants to see a result.', color: 'var(--muted)' };
    }
    if (m.smallSample) {
      const label = m.significant
        ? `${m.winner === 'B' ? 'Variant' : 'Control'} is ahead, but the sample is too small to trust`
        : 'No reliable difference yet — the sample is too small';
      return { text: label, color: 'var(--warning,#f59e0b)' };
    }
    if (m.significant) {
      const name = m.winner === 'B' ? 'Variant B' : 'Control A';
      const other = m.winner === 'B' ? 'control' : 'variant';
      return {
        text: `${name} wins — ${fmtPct(Math.abs(m.relative * 100), 1)} ${m.winner === 'B' ? 'higher' : 'lower'} than the ${other}, statistically significant at ${m.confidence}%`,
        color: 'var(--success,#10b981)'
      };
    }
    return {
      text: `No significant difference at ${m.confidence}% — keep running or accept the control`,
      color: 'var(--warning,#f59e0b)'
    };
  }

  function renderAll() {
    const m = compute();
    const v = verdictFor(m);

    verdict.textContent = v.text;
    verdict.style.color = v.color;
    verdict.style.borderColor = v.color;
    verdict.style.background = 'var(--bg)';

    crAVal.textContent = `${(m.pA * 100).toFixed(2)}% (${m.cA}/${m.nA})`;
    crBVal.textContent = `${(m.pB * 100).toFixed(2)}% (${m.cB}/${m.nB})`;

    const relativeText = Number.isFinite(m.relative)
      ? `${m.relative >= 0 ? '+' : ''}${(m.relative * 100).toFixed(1)}%`
      : '—';
    upliftVal.textContent = relativeText;
    upliftVal.style.color = m.relative > 0 ? 'var(--success,#10b981)' : m.relative < 0 ? 'var(--danger,#ef4444)' : 'var(--text)';

    pVal.textContent = fmtPValue(m.p);
    pVal.style.color = m.ready && m.p < m.alpha ? 'var(--success,#10b981)' : 'var(--text)';
    zVal.textContent = m.ready ? m.z.toFixed(3) : '—';
    sigVal.textContent = `p < ${(m.alpha).toFixed(2)}`;

    if (Number.isFinite(m.ciLow) && Number.isFinite(m.ciHigh)) {
      ciVal.textContent = `${m.ciLow >= 0 ? '+' : ''}${m.ciLow.toFixed(1)}% to ${m.ciHigh >= 0 ? '+' : ''}${m.ciHigh.toFixed(1)}%`;
    } else {
      ciVal.textContent = '—';
    }

    const maxRate = Math.max(m.pA, m.pB, 0.0001);
    barA.style.height = `${Math.max(3, (m.pA / maxRate) * 100)}%`;
    barB.style.height = `${Math.max(3, (m.pB / maxRate) * 100)}%`;
    barB.style.background = m.significant && m.winner === 'B' ? 'var(--success,#10b981)' : 'var(--primary,#6366f1)';
    barA.style.background = m.significant && m.winner === 'A' ? 'var(--success,#10b981)' : 'var(--primary,#6366f1)';

    // Planner
    if (Number.isFinite(m.needed)) {
      needVal.textContent = m.needed.toLocaleString();
      totalVal.textContent = (m.needed * 2).toLocaleString();
      const progress = m.needed > 0 ? Math.min(100, (Math.min(m.nA, m.nB) / m.needed) * 100) : 0;
      powerVal.textContent = `${progress.toFixed(0)}%`;
      powerVal.style.color = progress >= 100 ? 'var(--success,#10b981)' : 'var(--warning,#f59e0b)';
      const perDay = m.monthlyVisitors > 0 ? m.monthlyVisitors / 30 : 0;
      daysVal.textContent = perDay > 0 ? `${Math.ceil((m.needed * 2) / perDay)} days` : '—';
      planWarn.textContent = progress >= 100
        ? 'This test has already passed the sample it needed for the lift you entered.'
        : `You have ${Math.min(m.nA, m.nB).toLocaleString()} visitors per variant — about ${Math.max(1, Math.ceil((m.needed - Math.min(m.nA, m.nB)) / Math.max(1, m.monthlyVisitors / 30)))} more days at current traffic.`;
      planWarn.style.color = progress >= 100 ? 'var(--success,#10b981)' : 'var(--muted)';
    } else {
      needVal.textContent = '—';
      totalVal.textContent = '—';
      powerVal.textContent = '—';
      daysVal.textContent = '—';
      planWarn.textContent = 'Add a control conversion rate to plan the sample size.';
      planWarn.style.color = 'var(--muted)';
    }

    // Business impact
    monthVal.textContent = fmtMoney(m.extraRevenue);
    yearVal.textContent = fmtMoney(m.extraRevenue * 12);
    convVal.textContent = m.extraConversions.toFixed(0);
    monthVal.style.color = m.extraRevenue >= 0 ? 'var(--success,#10b981)' : 'var(--danger,#ef4444)';
    yearVal.style.color = m.extraRevenue >= 0 ? 'var(--success,#10b981)' : 'var(--danger,#ef4444)';
    if (!m.ready) {
      bizWarn.textContent = 'Add test results above to see the projected impact.';
    } else if (!m.significant) {
      bizWarn.textContent = 'Difference is not significant, so treat this projection as a scenario, not a forecast.';
    } else if (m.smallSample) {
      bizWarn.textContent = 'The sample is small — the projection is directional only.';
    } else {
      bizWarn.textContent = `Shipping variant B at this lift would add about ${m.extraConversions.toFixed(0)} conversions a month.`;
    }
    bizWarn.style.color = 'var(--muted)';
  }

  /* ---------------- Actions ---------------- */
  function summaryText(m) {
    const lines = [
      `A/B test result — ${m.confidence}% confidence`,
      `Control: ${m.cA}/${m.nA} = ${(m.pA * 100).toFixed(2)}%`,
      `Variant: ${m.cB}/${m.nB} = ${(m.pB * 100).toFixed(2)}%`,
      `Relative uplift: ${Number.isFinite(m.relative) ? `${(m.relative * 100).toFixed(2)}%` : 'n/a'}`,
      `Absolute difference: ${m.absolutePp.toFixed(2)} percentage points`,
      `z-score: ${m.z.toFixed(3)}`,
      `p-value (two-tailed): ${fmtPValue(m.p)}`,
      `Significant at ${m.confidence}%: ${m.significant ? 'yes' : 'no'}`,
      `Winner: ${m.winner === 'B' ? 'Variant B' : m.winner === 'A' ? 'Control A' : 'none'}`,
      `95% CI for uplift: ${Number.isFinite(m.ciLow) ? `${m.ciLow.toFixed(2)}% to ${m.ciHigh.toFixed(2)}%` : 'n/a'}`,
      `Visitors needed per variant for ${state.mde}% lift: ${Number.isFinite(m.needed) ? m.needed : 'n/a'}`,
      `Extra revenue per month if shipping the winner: ${fmtMoney(m.extraRevenue)}`,
      'Computed locally at toolsmaya.com — nothing was uploaded.'
    ];
    return lines.join('\n');
  }

  async function copyText(value) {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(value);
        return true;
      }
    } catch (e) { /* fall through */ }
    try {
      const ta = el('textarea');
      ta.value = value;
      ta.setAttribute('readonly', 'readonly');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand && document.execCommand('copy');
      ta.remove();
      return Boolean(ok);
    } catch (e) {
      return false;
    }
  }

  copyBtn.addEventListener('click', async () => {
    const ok = await copyText(summaryText(compute()));
    status.textContent = ok ? 'Result summary copied.' : 'Copy blocked — select the numbers and copy manually.';
    if (ok) {
      copyBtn.textContent = '✅ Copied!';
      setTimeout(() => { copyBtn.textContent = '📋 Copy summary'; }, 1800);
    }
  });

  shareBtn.addEventListener('click', async () => {
    const payload = JSON.stringify({ ...state });
    const link = `${location.origin}${location.pathname}#ab=${btoa(encodeURIComponent(payload))}`;
    const ok = await copyText(link);
    status.textContent = ok ? 'Result link copied — it reopens these exact numbers.' : 'Copy blocked by the browser.';
    if (ok) {
      shareBtn.textContent = '✅ Copied!';
      setTimeout(() => { shareBtn.textContent = '🔗 Copy result link'; }, 1800);
    }
  });

  csvBtn.addEventListener('click', () => {
    const m = compute();
    const rows = [
      ['metric', 'value'],
      ['confidence_level', String(m.confidence)],
      ['control_visitors', String(m.nA)],
      ['control_conversions', String(m.cA)],
      ['control_rate', (m.pA * 100).toFixed(4)],
      ['variant_visitors', String(m.nB)],
      ['variant_conversions', String(m.cB)],
      ['variant_rate', (m.pB * 100).toFixed(4)],
      ['relative_uplift_pct', Number.isFinite(m.relative) ? (m.relative * 100).toFixed(4) : ''],
      ['absolute_diff_pp', m.absolutePp.toFixed(4)],
      ['z_score', m.z.toFixed(4)],
      ['p_value', fmtPValue(m.p)],
      ['significant', m.significant ? 'yes' : 'no'],
      ['winner', m.winner],
      ['ci_low_pct', Number.isFinite(m.ciLow) ? m.ciLow.toFixed(4) : ''],
      ['ci_high_pct', Number.isFinite(m.ciHigh) ? m.ciHigh.toFixed(4) : ''],
      ['needed_per_variant', Number.isFinite(m.needed) ? String(m.needed) : ''],
      ['monthly_visitors', String(m.monthlyVisitors)],
      ['revenue_per_conversion', String(m.revenuePerConversion)],
      ['extra_revenue_per_month', m.extraRevenue.toFixed(2)]
    ];
    const csv = rows.map((r) => r.map(escapeCsv).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = el('a');
    a.href = url;
    a.download = 'ab-test-result.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ } }, 2000);
    status.textContent = 'CSV downloaded with the test metrics.';
  });

  printBtn.addEventListener('click', () => {
    const m = compute();
    const v = verdictFor(m);
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>A/B test report</title>
<style>
@page{size:A4;margin:14mm;}
body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111;margin:0;font-size:10pt;}
h1{font-size:16pt;margin:0 0 4pt;}
h2{font-size:11pt;margin:14pt 0 5pt;}
p.meta{font-size:8.8pt;color:#555;margin:0 0 8pt;}
.verdict{border:1px solid #bbb;padding:8pt;font-weight:700;font-size:11pt;background:#f7f7f7;}
table{width:100%;border-collapse:collapse;font-size:9pt;margin-top:6pt;}
th,td{border:1px solid #bbb;padding:3pt 5pt;text-align:left;}
th{background:#f0f0f0;}
</style></head><body>
<h1>A/B test significance report</h1>
<p class="meta">Confidence level ${m.confidence}% · Printed ${escHtml(new Date().toLocaleString())}</p>
<p class="verdict">${escHtml(v.text)}</p>
<h2>Results</h2>
<table><tbody>
<tr><th>Control</th><td>${m.cA} / ${m.nA} = ${(m.pA * 100).toFixed(2)}%</td></tr>
<tr><th>Variant</th><td>${m.cB} / ${m.nB} = ${(m.pB * 100).toFixed(2)}%</td></tr>
<tr><th>Relative uplift</th><td>${Number.isFinite(m.relative) ? `${(m.relative * 100).toFixed(2)}%` : 'n/a'}</td></tr>
<tr><th>Absolute difference</th><td>${m.absolutePp.toFixed(2)} percentage points</td></tr>
<tr><th>z-score</th><td>${m.z.toFixed(3)}</td></tr>
<tr><th>p-value (two-tailed)</th><td>${escHtml(fmtPValue(m.p))}</td></tr>
<tr><th>Confidence interval for uplift</th><td>${Number.isFinite(m.ciLow) ? `${m.ciLow.toFixed(1)}% to ${m.ciHigh.toFixed(1)}%` : 'n/a'}</td></tr>
<tr><th>Visitors needed per variant (${state.mde}% lift, 80% power)</th><td>${Number.isFinite(m.needed) ? m.needed.toLocaleString() : 'n/a'}</td></tr>
<tr><th>Extra revenue per month</th><td>${escHtml(fmtMoney(m.extraRevenue))}</td></tr>
<tr><th>Extra revenue per year</th><td>${escHtml(fmtMoney(m.extraRevenue * 12))}</td></tr>
</tbody></table>
<p class="meta" style="margin-top:10pt;">Two-tailed two-proportion z-test, computed locally in the browser at toolsmaya.com. Nothing was uploaded. A significant result is evidence, not proof — decide the sample size before reading the p-value.</p>
</body></html>`;
    const win = window.open('', '_blank');
    if (!win || !win.document) {
      status.textContent = 'Pop-up blocked — allow pop-ups to print the report.';
      return;
    }
    try {
      const doc = win.document;
      if (typeof doc.write === 'function') {
        doc.open();
        doc.write(html);
        doc.close();
      } else {
        doc.documentElement.innerHTML = html;
      }
      try { win.focus(); } catch (e) { /* ignore */ }
      status.textContent = 'Report opened for printing.';
    } catch (e) {
      status.textContent = 'Could not open the print window. Use your browser menu → Print.';
    }
  });

  /* ---------------- Shared link ---------------- */
  try {
    if (location.hash && location.hash.indexOf('#ab=') === 0) {
      const incoming = JSON.parse(decodeURIComponent(atob(location.hash.slice(4))));
      if (incoming && typeof incoming === 'object') {
        ['visitorsA', 'conversionsA', 'visitorsB', 'conversionsB', 'mde', 'monthlyVisitors', 'revenuePerConversion'].forEach((key) => {
          const value = num(incoming[key], NaN);
          if (Number.isFinite(value) && value >= 0) {
            state[key] = value;
            if (inputs[key]) inputs[key].value = String(value);
          }
        });
        const conf = num(incoming.confidence, NaN);
        if (CONFIDENCE_OPTIONS.some(([value]) => value === conf)) {
          state.confidence = conf;
          confSel.value = String(conf);
        }
        persist();
        status.textContent = 'Numbers loaded from the shared result link.';
        try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ }
      }
    }
  } catch (e) { /* invalid link: keep local values */ }

  renderAll();

  if (window.MayaShare && typeof window.MayaShare.attach === 'function') {
    try {
      window.MayaShare.attach(wrap, {
        slug: 'ab-test-significance-calculator-with-revenue-impact',
        title: 'A/B Test Significance Calculator with Revenue Impact'
      });
    } catch (e) { /* optional helper */ }
  }
}
