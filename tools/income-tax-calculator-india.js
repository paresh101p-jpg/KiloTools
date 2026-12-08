/*
 * Income Tax Calculator (India) — 100% client-side.
 * Old vs New tax regime comparison with slab-wise breakdown, deductions,
 * surcharge and 4% health & education cess. FY 2025-26 (AY 2026-27) slabs.
 * No uploads, no sign-up, everything runs locally in your browser.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const btnStyle = 'padding:8px 14px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.84rem;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;';

const FY_OPTIONS = [
  { label: 'FY 2025-26 (AY 2026-27)', value: '2025-26' },
  { label: 'FY 2024-25 (AY 2025-26)', value: '2024-25' },
];
const AGE_OPTIONS = [
  { label: 'Below 60 years', value: 'below60' },
  { label: 'Senior citizen (60–80 years)', value: 'senior' },
  { label: 'Super senior citizen (80+ years)', value: 'super' },
];
const REGIME_OPTIONS = [
  { label: 'Old Regime', value: 'old' },
  { label: 'New Regime', value: 'new' },
];

function fmtINR(n) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number.isFinite(n) ? n : 0);
}

// Tax slabs: array of {limit, rate}. Tax is computed progressively up to each limit.
// limit = null means the top slab (applies to everything above previous limit).
const SLABS = {
  '2025-26': {
    old: [
      { limit: 250000, rate: 0 },
      { limit: 500000, rate: 0.05 },
      { limit: 1000000, rate: 0.20 },
      { limit: null, rate: 0.30 },
    ],
    new: [
      { limit: 400000, rate: 0 },
      { limit: 800000, rate: 0.05 },
      { limit: 1200000, rate: 0.10 },
      { limit: 1600000, rate: 0.15 },
      { limit: 2000000, rate: 0.20 },
      { limit: 2400000, rate: 0.25 },
      { limit: null, rate: 0.30 },
    ],
  },
  '2024-25': {
    old: [
      { limit: 250000, rate: 0 },
      { limit: 500000, rate: 0.05 },
      { limit: 1000000, rate: 0.20 },
      { limit: null, rate: 0.30 },
    ],
    new: [
      { limit: 300000, rate: 0 },
      { limit: 600000, rate: 0.05 },
      { limit: 900000, rate: 0.10 },
      { limit: 1200000, rate: 0.15 },
      { limit: 1500000, rate: 0.20 },
      { limit: null, rate: 0.30 },
    ],
  },
};

const BASIC_EXEMPTION = {
  '2025-26': { below60: 250000, senior: 300000, super: 500000, new: 400000 },
  '2024-25': { below60: 250000, senior: 300000, super: 500000, new: 300000 },
};

const STANDARD_DEDUCTION = { '2025-26': 50000, '2024-25': 50000 };

// Surcharge rates on income tax (above thresholds) — simplified FY 2025-26
const SURCHARGE_TIERS = [
  { threshold: 50000000, rate: 0.10 },   // 50 lakh – 1 crore
  { threshold: 100000000, rate: 0.15 },  // 1 crore – 2 crore
  { threshold: 200000000, rate: 0.25 },  // 2 crore – 5 crore
  { threshold: 500000000, rate: 0.37 },  // above 5 crore
];
const CESS_RATE = 0.04;

function computeTax(taxableIncome, regime, fy, age) {
  const slabs = SLABS[fy][regime];
  let tax = 0;
  let prev = 0;
  const breakdown = [];
  for (const slab of slabs) {
    const upper = slab.limit === null ? Infinity : slab.limit;
    if (taxableIncome > prev) {
      const slabAmt = Math.min(taxableIncome, upper) - prev;
      const slabTax = slabAmt * slab.rate;
      tax += slabTax;
      breakdown.push({ from: prev, to: upper === Infinity ? null : upper, amt: slabAmt, rate: slab.rate * 100, tax: slabTax });
    }
    prev = upper;
    if (taxableIncome <= upper) break;
  }
  return { tax, breakdown };
}

function surchargeOn(tax) {
  let surcharge = 0;
  let applied = 'None';
  // Marginal relief: surcharge cannot exceed income above threshold
  for (const tier of SURCHARGE_TIERS) {
    // Approximate: surcharge applies if total income (before deductions) exceeds threshold.
    // Simplified here: apply based on taxable income proxy via tax amount.
  }
  // Keep simple: surcharge on tax if income tax > certain proxy — use taxableIncome passed separately.
  return { surcharge, applied };
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;">India Income Tax Calculator — old vs new tax regime comparison, slab-wise breakdown, deductions (80C, 80D, standard deduction, HRA), surcharge and 4% cess — 100% local, no uploads.</p>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="22 12 18 12 15 21 9 21 6 12 2 12"/></svg>
            Tax Parameters
          </h3>
          <button id="itc-reset" type="button" style="${btnStyle}">Reset</button>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label for="itc-fy" style="font-size:0.82rem;color:var(--muted);display:block;">Financial Year</label>
            <select id="itc-fy" style="${selectStyle}">
              ${FY_OPTIONS.map((f) => `<option value="${f.value}">${f.label}</option>`).join('')}
            </select>
          </div>
          <div>
            <label for="itc-age" style="font-size:0.82rem;color:var(--muted);display:block;">Age Category</label>
            <select id="itc-age" style="${selectStyle}">
              ${AGE_OPTIONS.map((a) => `<option value="${a.value}">${a.label}</option>`).join('')}
            </select>
          </div>
          <div>
            <label for="itc-income" style="font-size:0.82rem;color:var(--muted);display:block;">Annual Income (₹)</label>
            <input id="itc-income" type="number" min="0" step="1000" value="1000000" style="${inputStyle}" />
          </div>
          <div>
            <label for="itc-80c" style="font-size:0.82rem;color:var(--muted);display:block;">Section 80C Deduction (₹)</label>
            <input id="itc-80c" type="number" min="0" step="1000" value="150000" style="${inputStyle}" />
          </div>
          <div>
            <label for="itc-80d" style="font-size:0.82rem;color:var(--muted);display:block;">Section 80D Deduction (₹)</label>
            <input id="itc-80d" type="number" min="0" step="1000" value="25000" style="${inputStyle}" />
          </div>
          <div>
            <label for="itc-hra" style="font-size:0.82rem;color:var(--muted);display:block;">HRA Exemption (₹)</label>
            <input id="itc-hra" type="number" min="0" step="1000" value="0" style="${inputStyle}" />
          </div>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;">Tax Comparison</h3>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button id="itc-copy" type="button" style="${btnStyle}">Copy Summary</button>
            <button id="itc-csv" type="button" style="${btnStyle}">Export CSV</button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;min-width:0;margin-bottom:14px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;color:var(--muted);">Old Regime Tax</div>
            <div id="itc-res-old" style="font-size:1.25rem;font-weight:700;color:#6366f1;">₹0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;color:var(--muted);">New Regime Tax</div>
            <div id="itc-res-new" style="font-size:1.25rem;font-weight:700;color:#10b981;">₹0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;color:var(--muted);">You Save</div>
            <div id="itc-res-save" style="font-size:1.25rem;font-weight:700;color:#10b981;">₹0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;color:var(--muted);">Better Regime</div>
            <div id="itc-res-better" style="font-size:1.1rem;font-weight:700;color:#f59e0b;">—</div>
          </div>
        </div>

        <div id="itc-breakdown" style="margin-top:12px;min-width:0;"></div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;">Regime Slab Guide</h3>
        </div>
        <div style="overflow-x:auto;max-width:100%;">
          <table style="width:100%;border-collapse:collapse;font-size:0.84rem;min-width:560px;">
            <thead>
              <tr style="border-bottom:1px solid var(--border);text-align:left;color:var(--muted);">
                <th style="padding:7px 6px;">Slab (₹)</th>
                <th style="padding:7px 6px;">Old Regime Rate</th>
                <th style="padding:7px 6px;">New Regime Rate (FY 25-26)</th>
              </tr>
            </thead>
            <tbody id="itc-slab-table"></tbody>
          </table>
        </div>
      </section>
    </div>
  `;

  const elFy = container.querySelector('#itc-fy');
  const elAge = container.querySelector('#itc-age');
  const elIncome = container.querySelector('#itc-income');
  const el80c = container.querySelector('#itc-80c');
  const el80d = container.querySelector('#itc-80d');
  const elHra = container.querySelector('#itc-hra');
  const elOld = container.querySelector('#itc-res-old');
  const elNew = container.querySelector('#itc-res-new');
  const elSave = container.querySelector('#itc-res-save');
  const elBetter = container.querySelector('#itc-res-better');
  const elBreakdown = container.querySelector('#itc-breakdown');
  const btnCopy = container.querySelector('#itc-copy');
  const btnCsv = container.querySelector('#itc-csv');
  const btnReset = container.querySelector('#itc-reset');
  const elSlab = container.querySelector('#itc-slab-table');

  let lastSummary = '';
  let history = [];

  function getExemption(fy, regime, age) {
    if (regime === 'new') return BASIC_EXEMPTION[fy].new;
    return BASIC_EXEMPTION[fy][age];
  }

  function getDeductions(regime, _80c, _80d, hra) {
    // New regime: most deductions not allowed except standard deduction (and limited others)
    if (regime === 'new') {
      return STANDARD_DEDUCTION['2025-26']; // standard deduction only (simplified)
    }
    return _80c + _80d + hra + STANDARD_DEDUCTION['2025-26'];
  }

  function compute() {
    const fy = elFy.value;
    const age = elAge.value;
    const income = Math.max(0, Number(elIncome.value) || 0);
    const c80c = Math.max(0, Number(el80c.value) || 0);
    const c80d = Math.max(0, Number(el80d.value) || 0);
    const hra = Math.max(0, Number(elHra.value) || 0);

    const results = {};
    for (const regime of ['old', 'new']) {
      const exemption = getExemption(fy, regime, age);
      const deductions = getDeductions(regime, c80c, c80d, hra);
      const taxableIncome = Math.max(0, income - exemption - deductions);
      const computed = computeTax(taxableIncome, regime, fy, age);
      let tax = computed.tax;

      // Surcharge (simplified: apply if taxable income exceeds thresholds)
      let surcharge = 0;
      let applied = 'None';
      for (const tier of SURCHARGE_TIERS) {
        if (income > tier.threshold) {
          surcharge = tax * tier.rate;
          applied = Math.round(tier.rate * 100) + '%';
        }
      }
      tax += surcharge;
      const cess = tax * CESS_RATE;
      const total = tax + cess;

      results[regime] = { taxableIncome, taxBeforeCess: tax, surcharge, cess, total, breakdown: computed.breakdown, deductions, exemption };
    }

    const oldTotal = results.old.total;
    const newTotal = results.new.total;
    const save = Math.max(0, oldTotal - newTotal);
    const better = oldTotal < newTotal ? 'Old Regime' : (newTotal < oldTotal ? 'New Regime' : 'Equal');

    elOld.textContent = fmtINR(oldTotal);
    elNew.textContent = fmtINR(newTotal);
    elSave.textContent = fmtINR(save);
    elBetter.textContent = better;
    elBetter.style.color = better === 'Old Regime' ? '#6366f1' : (better === 'New Regime' ? '#10b981' : '#f59e0b');

    const rOld = results.old;
    const rNew = results.new;
    elBreakdown.innerHTML = `
      <div style="font-size:0.82rem;color:var(--muted);margin-bottom:8px;"><strong>FY ${fy}</strong> · Age: ${AGE_OPTIONS.find((a)=>a.value===age).label}</div>
      <table style="width:100%;border-collapse:collapse;font-size:0.82rem;min-width:420px;">
        <thead><tr style="border-bottom:2px solid var(--border);text-align:left;color:var(--muted);">
          <th style="padding:7px 6px;">Component</th>
          <th style="padding:7px 6px;">Old Regime</th>
          <th style="padding:7px 6px;">New Regime</th>
        </tr></thead>
        <tbody>
          <tr style="border-bottom:1px solid var(--border-outer);"><td style="padding:6px;color:var(--muted);">Gross Income</td><td style="padding:6px;">${fmtINR(income)}</td><td style="padding:6px;">${fmtINR(income)}</td></tr>
          <tr style="border-bottom:1px solid var(--border-outer);"><td style="padding:6px;color:var(--muted);">Basic Exemption</td><td style="padding:6px;">-${fmtINR(rOld.exemption)}</td><td style="padding:6px;">-${fmtINR(rNew.exemption)}</td></tr>
          <tr style="border-bottom:1px solid var(--border-outer);"><td style="padding:6px;color:var(--muted);">Deductions (80C/80D/HRA/Std)</td><td style="padding:6px;">-${fmtINR(rOld.deductions)}</td><td style="padding:6px;">-${fmtINR(rNew.deductions)}</td></tr>
          <tr style="border-bottom:1px solid var(--border-outer);"><td style="padding:6px;font-weight:600;">Taxable Income</td><td style="padding:6px;font-weight:600;">${fmtINR(rOld.taxableIncome)}</td><td style="padding:6px;font-weight:600;">${fmtINR(rNew.taxableIncome)}</td></tr>
          <tr style="border-bottom:1px solid var(--border-outer);"><td style="padding:6px;color:var(--muted);">Income Tax</td><td style="padding:6px;">${fmtINR(rOld.tax)}</td><td style="padding:6px;">${fmtINR(rNew.tax)}</td></tr>
          <tr style="border-bottom:1px solid var(--border-outer);"><td style="padding:6px;color:var(--muted);">Surcharge</td><td style="padding:6px;">${fmtINR(rOld.surcharge)}</td><td style="padding:6px;">${fmtINR(rNew.surcharge)}</td></tr>
          <tr style="border-bottom:1px solid var(--border-outer);"><td style="padding:6px;color:var(--muted);">Cess (4%)</td><td style="padding:6px;">${fmtINR(rOld.cess)}</td><td style="padding:6px;">${fmtINR(rNew.cess)}</td></tr>
          <tr style="border-bottom:2px solid var(--border);"><td style="padding:6px;font-weight:700;">Total Tax Payable</td><td style="padding:6px;font-weight:700;color:#6366f1;">${fmtINR(oldTotal)}</td><td style="padding:6px;font-weight:700;color:#10b981;">${fmtINR(newTotal)}</td></tr>
        </tbody>
      </table>
    `;

    lastSummary = `Income Tax India (${fy}, ${AGE_OPTIONS.find((a)=>a.value===age).label}): Income ${fmtINR(income)} | Old Regime ${fmtINR(oldTotal)} | New Regime ${fmtINR(newTotal)} | Better: ${better} | Save ${fmtINR(save)}`;
    history.push({ fy, age, income, oldTotal, newTotal, better, save, ts: Date.now() });
    if (history.length > 50) history.shift();
  }

  [elFy, elAge, elIncome, el80c, el80d, elHra].forEach((el) => {
    el.addEventListener('input', compute);
    el.addEventListener('change', compute);
  });

  // Slab guide table
  const slabRows = [
    { slab: 'Up to ₹2.5 lakh', old: '0%', new: '0%' },
    { slab: '₹2.5L – ₹3 lakh', old: '5%', new: '0%' },
    { slab: '₹3L – ₹4 lakh', old: '5%', new: '0%' },
    { slab: '₹4L – ₹5 lakh', old: '5%', new: '5%' },
    { slab: '₹5L – ₹6 lakh', old: '20%', new: '5%' },
    { slab: '₹6L – ₹8 lakh', old: '20%', new: '5%' },
    { slab: '₹8L – ₹10 lakh', old: '20%', new: '10%' },
    { slab: '₹10L – ₹12 lakh', old: '30%', new: '10%' },
    { slab: '₹12L – ₹15 lakh', old: '30%', new: '15%' },
    { slab: '₹15L and above', old: '30%', new: '20%–30%' },
  ];
  elSlab.innerHTML = slabRows.map((s) => `
    <tr style="border-bottom:1px solid var(--border-outer);">
      <td style="padding:7px 6px;font-weight:600;">${s.slab}</td>
      <td style="padding:7px 6px;color:#6366f1;">${s.old}</td>
      <td style="padding:7px 6px;color:#10b981;">${s.new}</td>
    </tr>
  `).join('');

  btnCopy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(lastSummary);
      btnCopy.textContent = 'Copied!';
      setTimeout(() => { btnCopy.textContent = 'Copy Summary'; }, 1500);
    } catch {
      btnCopy.textContent = 'Copy Failed';
      setTimeout(() => { btnCopy.textContent = 'Copy Summary'; }, 1500);
    }
  });

  btnCsv.addEventListener('click', () => {
    try {
      const header = 'FY,Age,Income,OldRegimeTax,NewRegimeTax,BetterRegime,Savings\n';
      const body = history.map((h) => `${h.fy},${h.age},${h.income},${h.oldTotal},${h.newTotal},${h.better},${h.save}`).join('\n');
      const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
      if (typeof URL.createObjectURL !== 'function') return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'income-tax-calculator-india.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch {}
  });

  btnReset.addEventListener('click', () => {
    elFy.value = '2025-26';
    elAge.value = 'below60';
    elIncome.value = '1000000';
    el80c.value = '150000';
    el80d.value = '25000';
    elHra.value = '0';
    compute();
  });

  compute();
}
