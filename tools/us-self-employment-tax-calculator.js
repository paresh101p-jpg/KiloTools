/*
 * US Self-Employment Tax Calculator 2026 — 100% client-side.
 * Calculates 2026 Schedule SE (15.3% SE tax: 12.4% Social Security + 2.9% Medicare + 0.9% Additional Medicare),
 * 50% SE tax deduction, 20% QBI deduction estimate, federal/state income tax, state disability/paid-leave
 * contributions (CA SDI, WA PFML, MA PFML, NY PFL and more) and Q1-Q4 quarterly payments.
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
  mfs: 15000,
  hoh: 22500
};

const ADD_MEDICARE_THRESHOLD = {
  single: 200000,
  married: 250000,
  mfs: 125000,
  hoh: 200000
};

const BRACKETS_2026 = {
  single: [
    { max: 11925, rate: 0.10 }, { max: 48475, rate: 0.12 }, { max: 103350, rate: 0.22 },
    { max: 197300, rate: 0.24 }, { max: 250525, rate: 0.32 }, { max: 626350, rate: 0.35 },
    { max: Infinity, rate: 0.37 }
  ],
  mfs: [
    { max: 11925, rate: 0.10 }, { max: 48475, rate: 0.12 }, { max: 103350, rate: 0.22 },
    { max: 197300, rate: 0.24 }, { max: 250525, rate: 0.32 }, { max: 375800, rate: 0.35 },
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

/*
 * State rules (2026 estimates, editable in the UI).
 * incomeRate = typical effective state income tax rate for a $60k-$90k self-employed earner.
 * disability = employee-side disability / paid-family-leave premium self-employed workers may elect.
 */
const STATE_RULES = {
  AL: { name: 'Alabama', incomeRate: 3.5, disability: null },
  AK: { name: 'Alaska', incomeRate: 0, disability: null },
  AZ: { name: 'Arizona', incomeRate: 2.5, disability: null },
  AR: { name: 'Arkansas', incomeRate: 3.4, disability: null },
  CA: { name: 'California', incomeRate: 6.0, disability: { rate: 1.2, label: 'CA SDI' } },
  CO: { name: 'Colorado', incomeRate: 4.0, disability: { rate: 0.45, label: 'CO FAMLI (employee share)' } },
  CT: { name: 'Connecticut', incomeRate: 4.5, disability: { rate: 0.5, label: 'CT Paid Leave' } },
  DE: { name: 'Delaware', incomeRate: 4.5, disability: { rate: 0.4, label: 'DE Paid Leave' } },
  DC: { name: 'District of Columbia', incomeRate: 6.5, disability: null },
  FL: { name: 'Florida', incomeRate: 0, disability: null },
  GA: { name: 'Georgia', incomeRate: 4.5, disability: null },
  HI: { name: 'Hawaii', incomeRate: 6.5, disability: { rate: 0.5, label: 'HI TDI' } },
  ID: { name: 'Idaho', incomeRate: 5.3, disability: null },
  IL: { name: 'Illinois', incomeRate: 4.95, disability: null },
  IN: { name: 'Indiana', incomeRate: 3.0, disability: null },
  IA: { name: 'Iowa', incomeRate: 3.8, disability: null },
  KS: { name: 'Kansas', incomeRate: 4.5, disability: null },
  KY: { name: 'Kentucky', incomeRate: 3.5, disability: null },
  LA: { name: 'Louisiana', incomeRate: 2.8, disability: null },
  ME: { name: 'Maine', incomeRate: 5.8, disability: { rate: 0.5, label: 'ME Paid Family Leave' } },
  MD: { name: 'Maryland', incomeRate: 4.5, disability: { rate: 0.45, label: 'MD FAMLI (employee share)' } },
  MA: { name: 'Massachusetts', incomeRate: 4.5, disability: { rate: 0.46, label: 'MA PFML (employee share)' } },
  MI: { name: 'Michigan', incomeRate: 4.25, disability: null },
  MN: { name: 'Minnesota', incomeRate: 6.0, disability: { rate: 0.7, label: 'MN Paid Leave' } },
  MS: { name: 'Mississippi', incomeRate: 4.0, disability: null },
  MO: { name: 'Missouri', incomeRate: 3.5, disability: null },
  MT: { name: 'Montana', incomeRate: 4.7, disability: null },
  NE: { name: 'Nebraska', incomeRate: 4.0, disability: null },
  NV: { name: 'Nevada', incomeRate: 0, disability: null },
  NH: { name: 'New Hampshire', incomeRate: 0, disability: null },
  NJ: { name: 'New Jersey', incomeRate: 4.0, disability: { rate: 0.33, label: 'NJ TDI + FLI' } },
  NM: { name: 'New Mexico', incomeRate: 3.9, disability: null },
  NY: { name: 'New York', incomeRate: 5.5, disability: { rate: 0.388, label: 'NY Paid Family Leave' } },
  NC: { name: 'North Carolina', incomeRate: 3.99, disability: null },
  ND: { name: 'North Dakota', incomeRate: 1.5, disability: null },
  OH: { name: 'Ohio', incomeRate: 2.8, disability: null },
  OK: { name: 'Oklahoma', incomeRate: 3.5, disability: null },
  OR: { name: 'Oregon', incomeRate: 7.5, disability: { rate: 0.6, label: 'OR Paid Leave (employee share)' } },
  PA: { name: 'Pennsylvania', incomeRate: 3.07, disability: null },
  RI: { name: 'Rhode Island', incomeRate: 4.5, disability: { rate: 1.1, label: 'RI TDI' } },
  SC: { name: 'South Carolina', incomeRate: 5.0, disability: null },
  SD: { name: 'South Dakota', incomeRate: 0, disability: null },
  TN: { name: 'Tennessee', incomeRate: 0, disability: null },
  TX: { name: 'Texas', incomeRate: 0, disability: null },
  UT: { name: 'Utah', incomeRate: 4.55, disability: null },
  VT: { name: 'Vermont', incomeRate: 5.5, disability: null },
  VA: { name: 'Virginia', incomeRate: 4.5, disability: null },
  WA: { name: 'Washington', incomeRate: 0, disability: { rate: 0.6, label: 'WA PFML (employee share)' } },
  WV: { name: 'West Virginia', incomeRate: 4.0, disability: null },
  WI: { name: 'Wisconsin', incomeRate: 4.5, disability: null },
  WY: { name: 'Wyoming', incomeRate: 0, disability: null }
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

const STATE_OPTIONS = Object.keys(STATE_RULES)
  .sort((a, b) => STATE_RULES[a].name.localeCompare(STATE_RULES[b].name))
  .map((code) => `<option value="${code}">${STATE_RULES[code].name}</option>`)
  .join('');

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
                <option value="married">Married Filing Jointly</option>
                <option value="mfs">Married Filing Separately</option>
                <option value="hoh">Head of Household</option>
              </select>
            </label>
            <label style="display:block;font-size:0.85rem;font-weight:600;">
              State
              <select id="se-state-code" style="${selectStyle}">
                <option value="">Custom / none</option>
                ${STATE_OPTIONS}
              </select>
            </label>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px;">
            <label style="display:block;font-size:0.85rem;font-weight:600;">
              State Income Tax Rate (%)
              <input id="se-state" type="number" min="0" max="15" step="0.1" value="5.0" style="${inputStyle}" />
            </label>
            <label id="se-dis-wrap" style="display:none;font-size:0.85rem;font-weight:600;">
              <span id="se-dis-label">State Disability</span> (%)
              <input id="se-dis-rate" type="number" min="0" max="5" step="0.01" value="0" style="${inputStyle}" />
            </label>
          </div>
          <label id="se-dis-toggle-wrap" style="display:none;align-items:center;gap:8px;margin-top:10px;font-size:0.85rem;cursor:pointer;">
            <input id="se-dis-toggle" type="checkbox" checked />
            <span>Include state disability / paid-leave contribution</span>
          </label>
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
            <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;min-width:0;">
              <div style="font-size:0.78rem;opacity:0.75;">Total Estimated Tax</div>
              <div id="se-total-tax" style="font-size:1.35rem;font-weight:800;color:var(--accent);margin-top:4px;">$0</div>
              <div id="se-eff-rate" style="font-size:0.78rem;opacity:0.8;margin-top:2px;">0.0% effective</div>
            </div>
            <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;min-width:0;">
              <div style="font-size:0.78rem;opacity:0.75;">Quarterly Payment</div>
              <div id="se-quarterly" style="font-size:1.35rem;font-weight:800;margin-top:4px;">$0</div>
              <div style="font-size:0.78rem;opacity:0.8;margin-top:2px;">Per quarter (4×/yr)</div>
            </div>
          </div>
          <div id="se-breakdown" style="display:flex;flex-direction:column;gap:8px;font-size:0.88rem;border-top:1px solid var(--border-outer);padding-top:10px;"></div>
          <div id="se-state-note" style="font-size:0.78rem;opacity:0.7;"></div>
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
  const stateCodeEl = root.querySelector('#se-state-code');
  const stateEl = root.querySelector('#se-state');
  const disWrap = root.querySelector('#se-dis-wrap');
  const disLabel = root.querySelector('#se-dis-label');
  const disRateEl = root.querySelector('#se-dis-rate');
  const disToggleWrap = root.querySelector('#se-dis-toggle-wrap');
  const disToggleEl = root.querySelector('#se-dis-toggle');
  const qbiEl = root.querySelector('#se-qbi');
  const msgEl = root.querySelector('#se-msg');
  const stateNoteEl = root.querySelector('#se-state-note');

  let lastSummary = '';

  // Restore the last used state (local preference only).
  try {
    const savedState = localStorage.getItem('maya-se-state') || localStorage.getItem('kilo-se-state');
    if (savedState && STATE_RULES[savedState]) {
      stateCodeEl.value = savedState;
      applyState(savedState);
    }
  } catch (e) { /* storage blocked — ignore */ }

  function applyState(code) {
    const rule = STATE_RULES[code];
    if (!rule) {
      disWrap.style.display = 'none';
      disToggleWrap.style.display = 'none';
      stateNoteEl.textContent = 'Custom rate: enter your own state income tax rate above.';
      return;
    }
    stateEl.value = String(rule.incomeRate);
    if (rule.disability) {
      disLabel.textContent = rule.disability.label;
      disRateEl.value = String(rule.disability.rate);
      disWrap.style.display = 'block';
      disToggleWrap.style.display = 'flex';
      stateNoteEl.textContent = `${rule.name} 2026 estimate — ${rule.disability.label} at ${rule.disability.rate}% applies to self-employment earnings if you elected coverage. You can override any number.`;
    } else {
      disWrap.style.display = 'none';
      disToggleWrap.style.display = 'none';
      stateNoteEl.textContent = `${rule.name} 2026 estimate — no employee-side disability/paid-leave premium modeled. You can override the rate.`;
    }
  }

  function update() {
    const gross = Math.max(0, Number(grossEl.value) || 0);
    const expenses = Math.max(0, Number(expEl.value) || 0);
    const w2 = Math.max(0, Number(w2El.value) || 0);
    const status = statusEl.value;
    const stateCode = stateCodeEl.value;
    const stateRate = Math.max(0, Math.min(15, Number(stateEl.value) || 0)) / 100;
    const useQbi = qbiEl.checked;
    const hasDisability = !!(STATE_RULES[stateCode] && STATE_RULES[stateCode].disability);
    const useDisability = hasDisability && disToggleEl.checked;
    const disRate = useDisability ? Math.max(0, Math.min(5, Number(disRateEl.value) || 0)) / 100 : 0;

    const netSE = Math.max(0, gross - expenses);
    const taxableSE = netSE * 0.9235;

    // Social Security (12.4% up to wage base minus W-2 wages)
    const remainingSSBase = Math.max(0, SS_WAGE_BASE_2026 - w2);
    const ssTaxable = Math.min(taxableSE, remainingSSBase);
    const ssTax = ssTaxable * 0.124;

    // Medicare (2.9% on all taxable SE)
    const medicareTax = taxableSE * 0.029;

    // Additional Medicare (0.9% above threshold, threshold depends on filing status)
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
    const stateIncomeTax = Math.max(0, netSE - seDeduction) * stateRate;
    const stateDisabilityTax = Math.max(0, netSE - seDeduction) * disRate;
    const totalStateTax = stateIncomeTax + stateDisabilityTax;
    const totalTax = totalSETax + fedIncomeTax + totalStateTax;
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
      ['State Income Tax (Est.)', money(stateIncomeTax)]
    ];
    if (stateDisabilityTax > 0) {
      rows.push([`${STATE_RULES[stateCode].disability.label} (Est.)`, money(stateDisabilityTax)]);
    }
    rows.push(['Total State Tax', money(totalStateTax)]);
    rows.push(['Estimated Net Take-Home', money(Math.max(0, netSE + w2 - totalTax))]);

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
      <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;min-width:0;">
        <div style="font-size:0.8rem;font-weight:700;">${q}</div>
        <div style="font-size:0.75rem;opacity:0.75;margin-top:2px;">Due: ${due}</div>
        <div style="font-size:1.1rem;font-weight:800;color:var(--accent);margin-top:6px;">${money(quarterly)}</div>
      </div>
    `).join('');

    const statusNames = { single: 'Single', married: 'Married Filing Jointly', mfs: 'Married Filing Separately', hoh: 'Head of Household' };
    const stateName = STATE_RULES[stateCode] ? STATE_RULES[stateCode].name : 'Custom state rate';
    lastSummary = `US Self-Employment Tax (2026)\nFiling Status: ${statusNames[status]}\nState: ${stateName}\nNet SE Profit: ${money(netSE)}\nSchedule SE Tax: ${money(totalSETax)}\nFederal Income Tax: ${money(fedIncomeTax)}\nState Income Tax: ${money(stateIncomeTax)}${stateDisabilityTax > 0 ? `\n${STATE_RULES[stateCode].disability.label}: ${money(stateDisabilityTax)}` : ''}\nTotal Tax: ${money(totalTax)} (${pc(effRate)})\nQuarterly Payment: ${money(quarterly)}`;
  }

  stateCodeEl.addEventListener('change', () => {
    applyState(stateCodeEl.value);
    try { localStorage.setItem('maya-se-state', stateCodeEl.value); } catch (e) { /* ignore */ }
    update();
  });

  [grossEl, expEl, w2El, statusEl, stateEl, disRateEl, qbiEl, disToggleEl].forEach((el) => {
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
    stateCodeEl.value = '';
    stateEl.value = '5.0';
    disRateEl.value = '0';
    disWrap.style.display = 'none';
    disToggleWrap.style.display = 'none';
    disToggleEl.checked = true;
    qbiEl.checked = true;
    msgEl.textContent = '';
    stateNoteEl.textContent = 'Custom rate: enter your own state income tax rate above.';
    try { localStorage.removeItem('maya-se-state'); localStorage.removeItem('kilo-se-state'); } catch (e) { /* ignore */ }
    update();
  });

  update();
}
