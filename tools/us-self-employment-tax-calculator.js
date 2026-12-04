/*
 * US Self-Employment Tax Calculator 2026 — 100% client-side.
 * Calculates 2026 Schedule SE (15.3% SE tax: 12.4% Social Security + 2.9% Medicare + 0.9% Additional Medicare),
 * 50% SE tax deduction, 20% QBI deduction estimate, federal/state income tax, and Q1-Q4 quarterly payments.
 * No uploads, no sign-up, everything runs locally in your browser.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

function money(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n || 0);
}

function pc(n) {
  return new Intl.NumberFormat('en-US', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(n || 0);
}

// 2026 Social Security wage base estimate ($184,500)
const SS_WAGE_BASE_2026 = 184500;

const STD_DEDUCTION_2026 = {
  single: 15000,
  married: 30000,
  hoh: 22500
};

const ADD_MEDICARE_THRESHOLD = {
  single: 200000,
  married: 250000,
  hoh: 200000
};

const BRACKETS_2026 = {
  single: [
    { max: 11925, rate: 0.10 }, { max: 48475, rate: 0.12 }, { max: 103350, rate: 0.22 },
    { max: 197300, rate: 0.24 }, { max: 250525, rate: 0.32 }, { max: 626350, rate: 0.35 },
    { max: Infinity, rate: 0.37 }
  ],
  married: [
    { max: 23850, rate: 0.10 }, { max: 96950, rate: 0.12 }, { max: 206700, rate: 0.22 },
    { max: 394600, rate: 0.24 }, { max: 501050, rate: 0.32 }, { max: 751600, rate: 0.35 },
    { max: Infinity, rate: 0.37 }
  ],
  hoh: [
    { max: 17000, rate: 0.10 }, { max: 64850, rate: 0.12 }, { max: 103350, rate: 0.22 },
    { max: 197300, rate: 0.24 }, { max: 250500, rate: 0.32 }, { max: 626350, rate: 0.35 },
    { max: Infinity, rate: 0.37 }
  ]
};

function calcProgressiveTax(taxable, brackets) {
  let tax = 0;
  let prev = 0;
  for (const b of brackets) {
    if (taxable <= prev) break;
    const slice = Math.min(taxable, b.max) - prev;
    tax += slice * b.rate;
    prev = b.max;
  }
  return tax;
}

export function mount(root) {
  root.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:18px;width:100%;max-width:100%;box-sizing:border-box;">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;width:100%;box-sizing:border-box;">
        <div style="background:var(--surface);border:1px solid var(--border-outer);border-radius:12px;padding:16px;min-width:0;box-sizing:border-box;">
          <h3 style="margin:0 0 12px 0;font-size:1.05rem;">1. Income &amp; Expenses (2026)</h3>
          <label style="display:block;font-size:0.85rem;font-weight:600;margin-bottom:12px;">
            Gross 1099 / Self-Employment Income ($)
            <input id="se-gross" type="number" min="0" step="500" value="95000" style="${inputStyle}" />
          </label>
          <label style="display:block;font-size:0.85rem;font-weight:600;margin-bottom:12px;">
            Deductible Business Expenses ($)
            <input id="se-expenses" type="number" min="0" step="250" value="12000" style="${inputStyle}" />
          </label>
          <label style="display:block;font-size:0.85rem;font-weight:600;margin-bottom:12px;">
            Other W-2 Wages (Optional, $)
            <input id="se-w2" type="number" min="0" step="1000" value="0" style="${inputStyle}" />
          </label>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <label style="display:block;font-size:0.85rem;font-weight:600;">
              Filing Status
              <select id="se-status" style="${selectStyle}">
                <option value="single">Single</option>
                <option value="married">Married Jointly</option>
                <option value="hoh">Head of Household</option>
              </select>
            </label>
            <label style="display:block;font-size:0.85rem;font-weight:600;">
              State Tax Rate (%)
              <input id="se-state" type="number" min="0" max="15" step="0.1" value="5.0" style="${inputStyle}" />
            </label>
          </div>
          <label style="display:flex;align-items:center;gap:8px;margin-top:12px;font-size:0.85rem;cursor:pointer;">
            <input id="se-qbi" type="checkbox" checked />
            Apply 20% QBI Deduction (Section 199A)
          </label>
          <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap;">
            <button id="se-copy" type="button" style="flex:1;min-width:120px;padding:10px 14px;border:none;border-radius:8px;background:var(--accent);color:#fff;font-weight:600;cursor:pointer;">Copy Summary</button>
            <button id="se-reset" type="button" style="padding:10px 14px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;">Reset</button>
          </div>
          <div id="se-msg" style="font-size:0.8rem;color:var(--accent);margin-top:8px;min-height:18px;"></div>
        </div>

        <div style="background:var(--surface);border:1px solid var(--border-outer);border-radius:12px;padding:16px;min-width:0;box-sizing:border-box;display:flex;flex-direction:column;gap:12px;">
          <h3 style="margin:0;font-size:1.05rem;">2. 2026 Tax Breakdown</h3>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
              <div style="font-size:0.78rem;opacity:0.75;">Total Estimated Tax</div>
              <div id="se-total-tax" style="font-size:1.35rem;font-weight:800;color:var(--accent);margin-top:4px;">$0</div>
              <div id="se-eff-rate" style="font-size:0.78rem;opacity:0.8;margin-top:2px;">0.0% effective</div>
            </div>
            <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
              <div style="font-size:0.78rem;opacity:0.75;">Quarterly Payment</div>
              <div id="se-quarterly" style="font-size:1.35rem;font-weight:800;margin-top:4px;">$0</div>
              <div style="font-size:0.78rem;opacity:0.8;margin-top:2px;">Per quarter (4×/yr)</div>
            </div>
          </div>
          <div id="se-breakdown" style="display:flex;flex-direction:column;gap:8px;font-size:0.88rem;border-top:1px solid var(--border-outer);padding-top:10px;"></div>
        </div>
      </div>

      <div style="background:var(--surface);border:1px solid var(--border-outer);border-radius:12px;padding:16px;min-width:0;box-sizing:border-box;">
        <h3 style="margin:0 0 10px 0;font-size:1rem;">3. 2026 IRS Quarterly Estimated Tax Due Dates</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;" id="se-quarters"></div>
      </div>
    </div>
  `;

  const grossEl = root.querySelector('#se-gross');
  const expEl = root.querySelector('#se-expenses');
  const w2El = root.querySelector('#se-w2');
  const statusEl = root.querySelector('#se-status');
  const stateEl = root.querySelector('#se-state');
  const qbiEl = root.querySelector('#se-qbi');
  const msgEl = root.querySelector('#se-msg');

  let lastSummary = '';

  function update() {
    const gross = Math.max(0, Number(grossEl.value) || 0);
    const expenses = Math.max(0, Number(expEl.value) || 0);
    const w2 = Math.max(0, Number(w2El.value) || 0);
    const status = statusEl.value;
    const stateRate = Math.max(0, Math.min(15, Number(stateEl.value) || 0)) / 100;
    const useQbi = qbiEl.checked;

    const netSE = Math.max(0, gross - expenses);
    const taxableSE = netSE * 0.9235;

    // Social Security (12.4% up to wage base minus W-2 wages)
    const remainingSSBase = Math.max(0, SS_WAGE_BASE_2026 - w2);
    const ssTaxable = Math.min(taxableSE, remainingSSBase);
    const ssTax = ssTaxable * 0.124;

    // Medicare (2.9% on all taxable SE)
    const medicareTax = taxableSE * 0.029;

    // Additional Medicare (0.9% above threshold)
    const addMedThreshold = ADD_MEDICARE_THRESHOLD[status];
    const combinedEarnings = w2 + taxableSE;
    const addMedTax = Math.max(0, combinedEarnings - addMedThreshold) * 0.009;

    const totalSETax = netSE >= 400 ? (ssTax + medicareTax + addMedTax) : 0;
    const seDeduction = totalSETax * 0.5;

    const agi = Math.max(0, netSE + w2 - seDeduction);
    const stdDed = STD_DEDUCTION_2026[status];
    const preQbiTaxable = Math.max(0, agi - stdDed);
    const qbiDed = useQbi ? Math.min(netSE * 0.20, preQbiTaxable * 0.20) : 0;
    const fedTaxable = Math.max(0, preQbiTaxable - qbiDed);

    const fedIncomeTax = calcProgressiveTax(fedTaxable, BRACKETS_2026[status]);
    const stateTax = Math.max(0, netSE - seDeduction) * stateRate;
    const totalTax = totalSETax + fedIncomeTax + stateTax;
    const quarterly = totalTax / 4;
    const effRate = (netSE + w2) > 0 ? totalTax / (netSE + w2) : 0;

    root.querySelector('#se-total-tax').textContent = money(totalTax);
    root.querySelector('#se-eff-rate').textContent = `${pc(effRate)} effective rate`;
    root.querySelector('#se-quarterly').textContent = money(quarterly);

    const rows = [
      ['Net Self-Employment Profit', money(netSE)],
      ['Taxable SE Earnings (92.35%)', money(taxableSE)],
      ['Social Security Tax (12.4%)', money(ssTax)],
      ['Medicare Tax (2.9% + 0.9%)', money(medicareTax + addMedTax)],
      ['Total Schedule SE Tax', money(totalSETax)],
      ['50% SE Tax Deduction', `-${money(seDeduction)}`],
      ['20% QBI Deduction (Est.)', `-${money(qbiDed)}`],
      ['Federal Income Tax (Est.)', money(fedIncomeTax)],
      ['State Income Tax (Est.)', money(stateTax)],
      ['Estimated Net Take-Home', money(Math.max(0, netSE + w2 - totalTax))]
    ];

    root.querySelector('#se-breakdown').innerHTML = rows.map(([label, val]) => `
      <div style="display:flex;justify-content:space-between;gap:8px;">
        <span style="opacity:0.85;">${label}</span>
        <strong style="white-space:nowrap;">${val}</strong>
      </div>
    `).join('');

    const quarters = [
      ['Q1 (Jan–Mar)', 'Apr 15, 2026'],
      ['Q2 (Apr–May)', 'Jun 15, 2026'],
      ['Q3 (Jun–Aug)', 'Sep 15, 2026'],
      ['Q4 (Sep–Dec)', 'Jan 15, 2027']
    ];
    root.querySelector('#se-quarters').innerHTML = quarters.map(([q, due]) => `
      <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
        <div style="font-size:0.8rem;font-weight:700;">${q}</div>
        <div style="font-size:0.75rem;opacity:0.75;margin-top:2px;">Due: ${due}</div>
        <div style="font-size:1.1rem;font-weight:800;color:var(--accent);margin-top:6px;">${money(quarterly)}</div>
      </div>
    `).join('');

    lastSummary = `US Self-Employment Tax (2026)\nNet SE Profit: ${money(netSE)}\nSchedule SE Tax: ${money(totalSETax)}\nFederal Income Tax: ${money(fedIncomeTax)}\nState Tax: ${money(stateTax)}\nTotal Tax: ${money(totalTax)} (${pc(effRate)})\nQuarterly Payment: ${money(quarterly)}`;
  }

  [grossEl, expEl, w2El, statusEl, stateEl, qbiEl].forEach((el) => {
    el.addEventListener('input', update);
    el.addEventListener('change', update);
  });

  root.querySelector('#se-copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(lastSummary);
      msgEl.textContent = 'Summary copied to clipboard!';
      setTimeout(() => { msgEl.textContent = ''; }, 2500);
    } catch {
      msgEl.textContent = 'Copy failed — please copy manually.';
    }
  });

  root.querySelector('#se-reset').addEventListener('click', () => {
    grossEl.value = '95000';
    expEl.value = '12000';
    w2El.value = '0';
    statusEl.value = 'single';
    stateEl.value = '5.0';
    qbiEl.checked = true;
    msgEl.textContent = '';
    update();
  });

  update();
}
