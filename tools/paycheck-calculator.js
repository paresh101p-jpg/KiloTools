/*
 * Paycheck & Take-Home Pay Calculator — 100% client-side.
 * Estimates net pay for the United States (2026 federal brackets, FICA and
 * state tax), the United Kingdom (PAYE + National Insurance), Australia
 * (ATO brackets + Medicare levy) and India (new regime + cess).
 * Nothing is uploaded: salary figures never leave the browser.
 */

const card =
  'background:var(--surface);border:1px solid var(--border-outer);border-radius:14px;padding:14px;min-width:0;';
const inputStyle =
  'width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const labelStyle = 'font-size:0.85rem;min-width:0;';

const COUNTRIES = {
  US: { name: 'United States', currency: 'USD', locale: 'en-US', symbol: '$', per: 'year' },
  UK: { name: 'United Kingdom', currency: 'GBP', locale: 'en-GB', symbol: '£', per: 'year' },
  AU: { name: 'Australia', currency: 'AUD', locale: 'en-AU', symbol: 'A$', per: 'year' },
  IN: { name: 'India', currency: 'INR', locale: 'en-IN', symbol: '₹', per: 'year' }
};

// 2026 federal brackets (IRS Rev. Proc. 2025-32).
const US_BRACKETS = {
  single: {
    deduction: 16100,
    brackets: [
      [12400, 0.10], [50400, 0.12], [105700, 0.22], [201775, 0.24],
      [256225, 0.32], [640600, 0.35], [Infinity, 0.37]
    ]
  },
  married: {
    deduction: 32200,
    brackets: [
      [24800, 0.10], [100800, 0.12], [211400, 0.22], [403550, 0.24],
      [512450, 0.32], [768700, 0.35], [Infinity, 0.37]
    ]
  },
  head: {
    deduction: 24150,
    brackets: [
      [17700, 0.10], [67450, 0.12], [105700, 0.22], [201750, 0.24],
      [256200, 0.32], [640600, 0.35], [Infinity, 0.37]
    ]
  }
};

const US_FICA = { socialRate: 0.062, socialCap: 184500, medicareRate: 0.0145, extraRate: 0.009 };
const US_EXTRA_MEDICARE = { single: 200000, married: 250000, head: 200000 };
const US_401K_LIMIT = 24500;

// State income tax. "flat" applies one rate; "bracket" uses real brackets;
// "custom" asks the user for an effective rate because the state has
// graduated rates that vary with income.
const US_STATES = {
  AL: { name: 'Alabama', type: 'custom', top: 5 },
  AK: { name: 'Alaska', type: 'none' },
  AZ: { name: 'Arizona', type: 'flat', rate: 2.5 },
  AR: { name: 'Arkansas', type: 'custom', top: 3.9 },
  CA: {
    name: 'California', type: 'bracket', deduction: 5540,
    brackets: [[10756, 0.01], [25499, 0.02], [40244, 0.04], [55865, 0.06], [70605, 0.08], [360658, 0.093], [432786, 0.103], [721317, 0.113], [Infinity, 0.123]]
  },
  CO: { name: 'Colorado', type: 'flat', rate: 4.4 },
  CT: { name: 'Connecticut', type: 'custom', top: 6.99 },
  DE: { name: 'Delaware', type: 'custom', top: 6.6 },
  DC: { name: 'District of Columbia', type: 'custom', top: 10.75 },
  FL: { name: 'Florida', type: 'none' },
  GA: { name: 'Georgia', type: 'flat', rate: 5.19 },
  HI: { name: 'Hawaii', type: 'custom', top: 11 },
  ID: { name: 'Idaho', type: 'flat', rate: 5.3 },
  IL: { name: 'Illinois', type: 'flat', rate: 4.95 },
  IN: { name: 'Indiana', type: 'flat', rate: 3 },
  IA: { name: 'Iowa', type: 'flat', rate: 3.8 },
  KS: { name: 'Kansas', type: 'flat', rate: 5.2 },
  KY: { name: 'Kentucky', type: 'flat', rate: 3.5 },
  LA: { name: 'Louisiana', type: 'custom', top: 4.25 },
  ME: { name: 'Maine', type: 'custom', top: 7.15 },
  MD: { name: 'Maryland', type: 'custom', top: 5.75 },
  MA: { name: 'Massachusetts', type: 'flat', rate: 5 },
  MI: { name: 'Michigan', type: 'flat', rate: 4.25 },
  MN: { name: 'Minnesota', type: 'custom', top: 9.85 },
  MS: { name: 'Mississippi', type: 'flat', rate: 4 },
  MO: { name: 'Missouri', type: 'custom', top: 4.7 },
  MT: { name: 'Montana', type: 'custom', top: 5.9 },
  NE: { name: 'Nebraska', type: 'custom', top: 5.2 },
  NV: { name: 'Nevada', type: 'none' },
  NH: { name: 'New Hampshire', type: 'none' },
  NJ: { name: 'New Jersey', type: 'custom', top: 10.75 },
  NM: { name: 'New Mexico', type: 'custom', top: 5.9 },
  NY: {
    name: 'New York', type: 'bracket', deduction: 8000,
    brackets: [[8500, 0.04], [11700, 0.045], [13900, 0.0525], [80650, 0.055], [215400, 0.06], [1077550, 0.0685], [5000000, 0.0965], [25000000, 0.103], [Infinity, 0.109]]
  },
  NC: { name: 'North Carolina', type: 'flat', rate: 4.25 },
  ND: { name: 'North Dakota', type: 'flat', rate: 2.5 },
  OH: { name: 'Ohio', type: 'flat', rate: 2.75 },
  OK: { name: 'Oklahoma', type: 'flat', rate: 4.75 },
  OR: { name: 'Oregon', type: 'custom', top: 9.9 },
  PA: { name: 'Pennsylvania', type: 'flat', rate: 3.07 },
  RI: { name: 'Rhode Island', type: 'custom', top: 5.99 },
  SC: { name: 'South Carolina', type: 'custom', top: 6.2 },
  SD: { name: 'South Dakota', type: 'none' },
  TN: { name: 'Tennessee', type: 'none' },
  TX: { name: 'Texas', type: 'none' },
  UT: { name: 'Utah', type: 'flat', rate: 4.55 },
  VT: { name: 'Vermont', type: 'custom', top: 8.75 },
  VA: { name: 'Virginia', type: 'custom', top: 5.75 },
  WA: { name: 'Washington', type: 'none' },
  WV: { name: 'West Virginia', type: 'custom', top: 4.82 },
  WI: { name: 'Wisconsin', type: 'custom', top: 7.65 },
  WY: { name: 'Wyoming', type: 'none' }
};

const UK = { personalAllowance: 12570, basicLimit: 37700, higherLimit: 125140, basic: 0.2, higher: 0.4, additional: 0.45, niPrimary: 12570, niUpper: 50270, niMain: 0.08, niUpperRate: 0.02 };

const AU = { brackets: [[18200, 0], [45000, 0.16], [135000, 0.30], [190000, 0.37], [Infinity, 0.45]], medicare: 0.02, medicareThreshold: 27222 };

const IN = { standardDeduction: 75000, cess: 0.04, professionalTax: 2400, brackets: [[400000, 0], [800000, 0.05], [1200000, 0.10], [1600000, 0.15], [2000000, 0.20], [2400000, 0.25], [Infinity, 0.30]], rebateLimit: 1200000, rebateMax: 60000 };

const FREQUENCIES = [
  { id: 'annual', label: 'Annual', periods: 1, per: 'per year', word: 'annual' },
  { id: 'monthly', label: 'Monthly', periods: 12, per: 'per month', word: 'monthly' },
  { id: 'semimonthly', label: 'Semi-monthly', periods: 24, per: 'per semi-monthly period', word: 'semi-monthly' },
  { id: 'biweekly', label: 'Bi-weekly', periods: 26, per: 'per bi-weekly period', word: 'bi-weekly' },
  { id: 'weekly', label: 'Weekly', periods: 52, per: 'per week', word: 'weekly' }
];

const bracketTax = (taxable, brackets) => {
  let tax = 0;
  let floor = 0;
  for (const [ceiling, rate] of brackets) {
    if (taxable <= floor) break;
    const slice = Math.min(taxable, ceiling) - floor;
    if (slice > 0) tax += slice * rate;
    floor = ceiling;
    if (!Number.isFinite(ceiling)) break;
  }
  return tax;
};

const marginalRate = (taxable, brackets) => {
  for (const [ceiling, rate] of brackets) if (taxable <= ceiling) return rate;
  return 0;
};

const clamp0 = (value) => (Number.isFinite(value) && value > 0 ? value : 0);

export function mount(container) {
  container.innerHTML = `
    <div id="pc-root" style="display:grid;gap:14px;width:100%;min-width:0;">

      <div style="${card}">
        <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));min-width:0;">
          <label style="${labelStyle}">Country
            <select id="pc-country" style="${inputStyle}">
              <option value="US">🇺🇸 United States (2026)</option>
              <option value="UK">🇬🇧 United Kingdom (2025/26)</option>
              <option value="AU">🇦🇺 Australia (2025/26)</option>
              <option value="IN">🇮🇳 India (FY 2025-26)</option>
            </select>
          </label>
          <label style="${labelStyle}">Pay frequency
            <select id="pc-frequency" style="${inputStyle}">
              ${FREQUENCIES.map((f) => `<option value="${f.id}"${f.id === 'monthly' ? ' selected' : ''}>${f.label}</option>`).join('')}
            </select>
          </label>
          <label style="${labelStyle}"><span id="pc-gross-label">Gross annual salary</span>
            <input id="pc-gross" type="number" min="0" step="100" value="100000" inputmode="decimal" style="${inputStyle}" />
          </label>
          <label style="${labelStyle}">Annual bonus (optional)
            <input id="pc-bonus" type="number" min="0" step="100" value="0" inputmode="decimal" style="${inputStyle}" />
          </label>
          <label style="${labelStyle}">Hours per week (optional)
            <input id="pc-hours" type="number" min="0" max="168" step="1" value="40" inputmode="decimal" style="${inputStyle}" />
          </label>
          <label style="${labelStyle}">Overtime hours / week (optional)
            <input id="pc-ot" type="number" min="0" max="168" step="1" value="0" inputmode="decimal" style="${inputStyle}" />
          </label>
        </div>
      </div>

      <div id="pc-us-fields" style="${card}">
        <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));min-width:0;">
          <label style="${labelStyle}">Filing status
            <select id="pc-filing" style="${inputStyle}">
              <option value="single">Single</option>
              <option value="married">Married filing jointly</option>
              <option value="head">Head of household</option>
            </select>
          </label>
          <label style="${labelStyle}">State
            <select id="pc-state" style="${inputStyle}">
              ${Object.entries(US_STATES).map(([code, s]) => `<option value="${code}"${code === 'TX' ? ' selected' : ''}>${s.name}</option>`).join('')}
            </select>
          </label>
          <label style="${labelStyle}" id="pc-state-rate-wrap">State effective rate (%)
            <input id="pc-state-rate" type="number" min="0" max="20" step="0.1" value="0" inputmode="decimal" style="${inputStyle}" />
            <span id="pc-state-hint" style="display:block;font-size:0.72rem;color:var(--muted);margin-top:3px;line-height:1.4;"></span>
          </label>
          <label style="${labelStyle}">401(k) contribution / year
            <input id="pc-401k" type="number" min="0" step="100" value="0" inputmode="decimal" style="${inputStyle}" />
            <span style="display:block;font-size:0.72rem;color:var(--muted);margin-top:3px;">2026 limit: $24,500 (under 50)</span>
          </label>
        </div>
      </div>

      <div style="${card}">
        <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));min-width:0;">
          <label style="${labelStyle}" id="pc-pretax-label">Pre-tax deductions / year
            <input id="pc-pretax" type="number" min="0" step="100" value="0" inputmode="decimal" style="${inputStyle}" />
            <span id="pc-pretax-hint" style="display:block;font-size:0.72rem;color:var(--muted);margin-top:3px;line-height:1.4;">Health premiums and other pre-tax benefits. Retirement goes in the 401(k) field.</span>
          </label>
          <label style="${labelStyle}">Other post-tax deductions / year
            <input id="pc-posttax" type="number" min="0" step="100" value="0" inputmode="decimal" style="${inputStyle}" />
            <span style="display:block;font-size:0.72rem;color:var(--muted);margin-top:3px;">Union dues, garnishments, loan repayments.</span>
          </label>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;">
        <div style="${card}text-align:center;">
          <div style="font-size:0.7rem;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;">Take-home pay <span id="pc-period-word">per month</span></div>
          <div id="pc-net-period" style="font-size:1.9rem;font-weight:900;line-height:1.15;color:var(--cat-color,#6366f1);">—</div>
          <div id="pc-net-annual-note" style="font-size:0.75rem;color:var(--muted);"></div>
        </div>
        <div style="${card}text-align:center;">
          <div style="font-size:0.7rem;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;">Annual net pay</div>
          <div id="pc-net-annual" style="font-size:1.5rem;font-weight:900;">—</div>
        </div>
        <div style="${card}text-align:center;">
          <div style="font-size:0.7rem;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;">Total tax &amp; deductions</div>
          <div id="pc-total-tax" style="font-size:1.5rem;font-weight:900;">—</div>
        </div>
        <div style="${card}text-align:center;">
          <div style="font-size:0.7rem;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;">Effective tax rate</div>
          <div id="pc-effective" style="font-size:1.5rem;font-weight:900;">—</div>
          <div id="pc-marginal-note" style="font-size:0.72rem;color:var(--muted);"></div>
        </div>
      </div>

      <div style="height:12px;border-radius:999px;background:rgba(127,127,127,0.16);overflow:hidden;display:flex;min-width:0;" aria-hidden="true">
        <div id="pc-bar-net" style="height:100%;background:#10b981;width:0%;transition:width 200ms ease;"></div>
        <div id="pc-bar-tax" style="height:100%;background:#ef4444;width:0%;transition:width 200ms ease;"></div>
        <div id="pc-bar-ded" style="height:100%;background:#f59e0b;width:0%;transition:width 200ms ease;"></div>
      </div>

      <div style="${card}">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:center;margin-bottom:8px;">
          <strong style="font-size:0.92rem;">Where the money goes</strong>
          <span id="pc-country-note" style="font-size:0.72rem;color:var(--muted);"></span>
        </div>
        <div style="overflow-x:auto;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.85rem;min-width:300px;">
            <thead>
              <tr>
                <th scope="col" style="text-align:left;padding:7px 8px;border-bottom:1px solid var(--border-outer);">Line</th>
                <th scope="col" style="text-align:right;padding:7px 8px;border-bottom:1px solid var(--border-outer);">Per year</th>
                <th scope="col" style="text-align:right;padding:7px 8px;border-bottom:1px solid var(--border-outer);">Per period</th>
                <th scope="col" style="text-align:right;padding:7px 8px;border-bottom:1px solid var(--border-outer);">% of gross</th>
              </tr>
            </thead>
            <tbody id="pc-breakdown"></tbody>
          </table>
        </div>
        <p id="pc-msg" role="status" aria-live="polite" style="font-size:0.78rem;min-height:1.1em;margin:10px 0 0;color:var(--muted);line-height:1.5;"></p>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:6px;">
        <button id="pc-copy" class="btn-ghost btn-sm" type="button">Copy result</button>
        <button id="pc-print" class="btn-ghost btn-sm" type="button">Print</button>
        <button id="pc-reset" class="btn-ghost btn-sm" type="button">Reset</button>
      </div>

      <details style="border:1px solid var(--border-outer);border-radius:12px;padding:10px 12px;min-width:0;background:var(--surface);">
        <summary style="cursor:pointer;font-weight:700;font-size:0.88rem;">How this estimate works</summary>
        <div id="pc-assumptions" style="font-size:0.8rem;color:var(--muted);line-height:1.6;margin-top:8px;"></div>
      </details>

      <div style="display:flex;flex-wrap:wrap;gap:6px;">
        <span class="badge-local">100% local</span>
        <span class="badge-local">No sign-up</span>
        <span class="badge-local">4 countries</span>
      </div>
    </div>
  `;

  const q = (selector) => container.querySelector(selector);
  const countrySelect = q('#pc-country');
  const freqSelect = q('#pc-frequency');
  const grossInput = q('#pc-gross');
  const bonusInput = q('#pc-bonus');
  const hoursInput = q('#pc-hours');
  const otInput = q('#pc-ot');
  const filingSelect = q('#pc-filing');
  const stateSelect = q('#pc-state');
  const stateRateInput = q('#pc-state-rate');
  const kInput = q('#pc-401k');
  const pretaxInput = q('#pc-pretax');
  const posttaxInput = q('#pc-posttax');
  const usFields = q('#pc-us-fields');
  const msg = q('#pc-msg');
  let lastSummary = '';
  let lastResult = null;

  const money = (value, country, digits = 2) => {
    const meta = COUNTRIES[country];
    try {
      return new Intl.NumberFormat(meta.locale, {
        style: 'currency', currency: meta.currency,
        minimumFractionDigits: digits, maximumFractionDigits: digits
      }).format(Number.isFinite(value) ? value : 0);
    } catch {
      return `${meta.symbol}${Number(value || 0).toFixed(digits)}`;
    }
  };

  const pct = (value) => `${(Number.isFinite(value) ? value : 0).toFixed(1)}%`;

  const periods = () => (FREQUENCIES.find((f) => f.id === freqSelect.value) || FREQUENCIES[1]).periods;

  const setCountryFields = () => {
    const country = countrySelect.value;
    const meta = COUNTRIES[country];
    usFields.style.display = country === 'US' ? '' : 'none';
    q('#pc-gross-label').textContent = country === 'IN' ? 'Gross annual salary (CTC)' : 'Gross annual salary';
    const hints = {
      US: 'Health premiums and other pre-tax benefits. Retirement goes in the 401(k) field.',
      UK: 'Workplace pension paid through salary sacrifice or net pay. Reduces income tax and National Insurance.',
      AU: 'Salary sacrifice or other pre-tax contributions. Reduces taxable income.',
      IN: 'Other eligible deductions. The standard deduction is applied automatically.'
    };
    q('#pc-pretax-hint').textContent = hints[country];
    const notes = {
      US: '2026 IRS brackets, FICA and state estimate',
      UK: '2025/26 PAYE and employee NI (rest of UK)',
      AU: '2025/26 ATO brackets and Medicare levy',
      IN: 'FY 2025-26 new regime, 87A rebate and cess'
    };
    q('#pc-country-note').textContent = notes[country];
    updateStateField();
    calc();
  };

  const updateStateField = () => {
    const state = US_STATES[stateSelect.value] || US_STATES.TX;
    const wrap = q('#pc-state-rate-wrap');
    const hint = q('#pc-state-hint');
    if (state.type === 'flat' || state.type === 'none') {
      wrap.style.display = 'none';
    } else if (state.type === 'bracket') {
      wrap.style.display = 'none';
      hint.textContent = '';
    } else {
      wrap.style.display = '';
      hint.textContent = `${state.name} has graduated rates (top ${state.top}%). Enter your effective rate — for example 4% — or leave 0 to exclude state tax.`;
    }
    if (state.type === 'flat') {
      stateRateInput.value = String(state.rate);
    } else if (state.type === 'custom' && Number(stateRateInput.value) === 0) {
      stateRateInput.value = '0';
    }
  };

  const calcUS = (gross, bonus) => {
    const filing = filingSelect.value;
    const rule = US_BRACKETS[filing] || US_BRACKETS.single;
    const k = clamp0(Number(kInput.value));
    const health = clamp0(Number(pretaxInput.value));
    const post = clamp0(Number(posttaxInput.value));
    const state = US_STATES[stateSelect.value] || US_STATES.TX;
    const stateRate = clamp0(Number(stateRateInput.value)) / 100;

    const taxable = clamp0(gross + bonus - k - health - rule.deduction);
    const federal = bracketTax(taxable, rule.brackets);
    const ficaBase = clamp0(gross + bonus - health);
    const social = Math.min(ficaBase, US_FICA.socialCap) * US_FICA.socialRate;
    const medicare = ficaBase * US_FICA.medicareRate;
    const extraMedicare = Math.max(0, ficaBase - (US_EXTRA_MEDICARE[filing] || 200000)) * US_FICA.extraRate;
    const fica = social + medicare + extraMedicare;

    let stateTax = 0;
    let stateLabel = state.name;
    if (state.type === 'flat') {
      stateTax = clamp0(gross + bonus - k - health) * (state.rate / 100);
      stateLabel = `${state.name} (${state.rate}% flat)`;
    } else if (state.type === 'bracket') {
      const base = clamp0(gross + bonus - k - health - (state.deduction || 0));
      stateTax = bracketTax(base, state.brackets);
      stateLabel = `${state.name} (graduated)`;
    } else if (state.type === 'custom') {
      stateTax = clamp0(gross + bonus - k - health) * stateRate;
      stateLabel = `${state.name} (${pct(stateRate * 100)} effective, entered)`;
    } else {
      stateLabel = `${state.name} (no wage income tax)`;
    }

    const totalDeductions = k + health + stateTax + federal + fica + post;
    const net = clamp0(gross + bonus - totalDeductions);
    const lines = [
      { label: 'Gross pay', amount: gross + bonus, kind: 'gross' },
      { label: '401(k) contribution', amount: k, kind: 'ded' },
      { label: 'Health & other pre-tax', amount: health, kind: 'ded' },
      { label: 'Federal income tax', amount: federal, kind: 'tax' },
      { label: `Social Security (6.2%${ficaBase > US_FICA.socialCap ? ', capped' : ''})`, amount: social, kind: 'tax' },
      { label: 'Medicare (1.45%)', amount: medicare + extraMedicare, kind: 'tax' },
      { label: `State tax — ${stateLabel}`, amount: stateTax, kind: 'tax' },
      { label: 'Post-tax deductions', amount: post, kind: 'ded' }
    ];

    return {
      gross: gross + bonus,
      net,
      totalTax: federal + fica + stateTax,
      totalDeductions,
      effective: (gross + bonus) > 0 ? ((federal + fica + stateTax) / (gross + bonus)) * 100 : 0,
      marginal: marginalRate(taxable, rule.brackets) * 100,
      lines,
      note: state.type === 'custom' && stateRate === 0
        ? `State tax for ${state.name} is not included — enter an effective rate above if you want it in the estimate.`
        : ''
    };
  };

  const calcUK = (gross, bonus) => {
    const pension = clamp0(Number(pretaxInput.value));
    const post = clamp0(Number(posttaxInput.value));
    const total = gross + bonus;
    const taxable = clamp0(total - pension);
    const taper = Math.max(0, (taxable - 100000) / 2);
    const allowance = Math.max(0, UK.personalAllowance - taper);
    const afterAllowance = clamp0(taxable - allowance);
    const basic = Math.min(afterAllowance, UK.basicLimit) * UK.basic;
    const higher = Math.max(0, Math.min(afterAllowance, UK.higherLimit) - UK.basicLimit) * UK.higher;
    const additional = Math.max(0, afterAllowance - UK.higherLimit) * UK.additional;
    const incomeTax = basic + higher + additional;
    const niBase = Math.max(0, Math.min(total, UK.niUpper) - UK.niPrimary);
    const niMain = niBase * UK.niMain;
    const niUpper = Math.max(0, total - UK.niUpper) * UK.niUpperRate;
    const ni = niMain + niUpper;
    const net = clamp0(total - pension - incomeTax - ni - post);

    return {
      gross: total,
      net,
      totalTax: incomeTax + ni,
      totalDeductions: pension + incomeTax + ni + post,
      effective: total > 0 ? ((incomeTax + ni) / total) * 100 : 0,
      marginal: afterAllowance > UK.higherLimit ? 45 : afterAllowance > UK.basicLimit ? 40 : 20,
      lines: [
        { label: 'Gross pay', amount: total, kind: 'gross' },
        { label: 'Workplace pension', amount: pension, kind: 'ded' },
        { label: 'Income tax — basic 20%', amount: basic, kind: 'tax' },
        { label: 'Income tax — higher 40%', amount: higher, kind: 'tax' },
        { label: 'Income tax — additional 45%', amount: additional, kind: 'tax' },
        { label: 'National Insurance (8% / 2%)', amount: ni, kind: 'tax' },
        { label: 'Post-tax deductions', amount: post, kind: 'ded' }
      ],
      note: taxable > 100000 ? 'Personal allowance tapers by £1 for every £2 earned above £100,000.' : ''
    };
  };

  const calcAU = (gross, bonus) => {
    const pretax = clamp0(Number(pretaxInput.value));
    const post = clamp0(Number(posttaxInput.value));
    const total = gross + bonus;
    const taxable = clamp0(total - pretax);
    let tax = bracketTax(taxable, AU.brackets);
    let lito = 0;
    if (taxable <= 37500) lito = 700;
    else if (taxable <= 45000) lito = 700 - (taxable - 37500) * 0.05;
    else if (taxable <= 66667) lito = 325 - (taxable - 45000) * 0.015;
    lito = Math.max(0, Math.min(lito, tax));
    tax -= lito;
    const medicare = taxable > AU.medicareThreshold ? taxable * AU.medicare : 0;
    const net = clamp0(total - pretax - tax - medicare - post);

    return {
      gross: total,
      net,
      totalTax: tax + medicare,
      totalDeductions: pretax + tax + medicare + post,
      effective: total > 0 ? ((tax + medicare) / total) * 100 : 0,
      marginal: marginalRate(taxable, AU.brackets) * 100,
      lines: [
        { label: 'Gross pay', amount: total, kind: 'gross' },
        { label: 'Salary sacrifice / pre-tax', amount: pretax, kind: 'ded' },
        { label: 'Income tax before offsets', amount: tax + lito, kind: 'tax' },
        { label: 'Low income tax offset', amount: -lito, kind: 'tax' },
        { label: 'Medicare levy (2%)', amount: medicare, kind: 'tax' },
        { label: 'Post-tax deductions', amount: post, kind: 'ded' }
      ],
      note: lito > 0 ? `Low income tax offset of ${money(lito, 'AU')} applied.` : ''
    };
  };

  const calcIN = (gross, bonus) => {
    const pretax = clamp0(Number(pretaxInput.value));
    const post = clamp0(Number(posttaxInput.value));
    const total = gross + bonus;
    const taxable = clamp0(total - IN.standardDeduction - pretax);
    let tax = bracketTax(taxable, IN.brackets);
    let rebate = 0;
    if (taxable <= IN.rebateLimit) {
      rebate = Math.min(tax, IN.rebateMax);
      tax -= rebate;
    }
    const cess = tax * IN.cess;
    const pt = total > 0 ? IN.professionalTax : 0;
    const net = clamp0(total - pretax - tax - cess - pt - post);

    return {
      gross: total,
      net,
      totalTax: tax + cess + pt,
      totalDeductions: pretax + tax + cess + pt + post,
      effective: total > 0 ? ((tax + cess + pt) / total) * 100 : 0,
      marginal: marginalRate(taxable, IN.brackets) * 100,
      lines: [
        { label: 'Gross salary (CTC)', amount: total, kind: 'gross' },
        { label: 'Standard deduction', amount: -IN.standardDeduction, kind: 'ded' },
        { label: 'Other pre-tax deductions', amount: pretax, kind: 'ded' },
        { label: 'Income tax before rebate', amount: tax + rebate, kind: 'tax' },
        { label: 'Section 87A rebate', amount: -rebate, kind: 'tax' },
        { label: 'Health & education cess (4%)', amount: cess, kind: 'tax' },
        { label: 'Professional tax (estimated)', amount: pt, kind: 'tax' },
        { label: 'Post-tax deductions', amount: post, kind: 'ded' }
      ],
      note: taxable <= IN.rebateLimit ? 'Section 87A rebate reduces tax to zero for taxable income up to ₹12,00,000.' : ''
    };
  };

  const calc = () => {
    const country = countrySelect.value;
    const per = periods();
    const freq = FREQUENCIES.find((f) => f.id === freqSelect.value) || FREQUENCIES[1];
    const grossAnnual = clamp0(Number(grossInput.value));
    let bonus = clamp0(Number(bonusInput.value));

    const hours = clamp0(Number(hoursInput.value));
    const ot = clamp0(Number(otInput.value));
    if (country === 'US' && hours > 0 && ot > 0 && grossAnnual > 0) {
      // Hourly overtime premium: extra half-time on overtime hours.
      const impliedHourly = grossAnnual / (hours * 52);
      bonus += impliedHourly * 0.5 * ot * 52;
    }

    const result = country === 'US' ? calcUS(grossAnnual, bonus)
      : country === 'UK' ? calcUK(grossAnnual, bonus)
        : country === 'AU' ? calcAU(grossAnnual, bonus)
          : calcIN(grossAnnual, bonus);

    lastResult = { result, country, per };

    q('#pc-net-period').textContent = money(result.net / per, country);
    q('#pc-period-word').textContent = freq.per;
    q('#pc-net-annual').textContent = money(result.net, country);
    q('#pc-total-tax').textContent = money(result.totalTax, country);
    q('#pc-effective').textContent = pct(result.effective);
    q('#pc-marginal-note').textContent = `Marginal rate ${pct(result.marginal)}`;

    const gross = Math.max(result.gross, 1);
    const taxPct = (result.totalTax / gross) * 100;
    const dedPct = (Math.max(0, result.totalDeductions - result.totalTax) / gross) * 100;
    q('#pc-bar-net').style.width = `${Math.max(0, 100 - taxPct - dedPct)}%`;
    q('#pc-bar-tax').style.width = `${Math.max(0, taxPct)}%`;
    q('#pc-bar-ded').style.width = `${Math.max(0, dedPct)}%`;

    const body = q('#pc-breakdown');
    body.innerHTML = '';
    result.lines.forEach((line) => {
      const tr = document.createElement('tr');
      const label = document.createElement('td');
      label.textContent = line.label;
      label.style.cssText = 'padding:6px 8px;border-bottom:1px solid var(--border-outer);';
      const annual = document.createElement('td');
      annual.textContent = money(Math.abs(line.amount), country);
      annual.style.cssText = `padding:6px 8px;border-bottom:1px solid var(--border-outer);text-align:right;white-space:nowrap;${line.amount < 0 ? 'color:#10b981;' : ''}`;
      const period = document.createElement('td');
      period.textContent = money(Math.abs(line.amount) / per, country);
      period.style.cssText = 'padding:6px 8px;border-bottom:1px solid var(--border-outer);text-align:right;white-space:nowrap;';
      const share = document.createElement('td');
      share.textContent = `${Math.abs((line.amount / gross) * 100).toFixed(1)}%`;
      share.style.cssText = 'padding:6px 8px;border-bottom:1px solid var(--border-outer);text-align:right;white-space:nowrap;';
      tr.append(label, annual, period, share);
      body.appendChild(tr);
    });

    const netRow = document.createElement('tr');
    netRow.style.fontWeight = '800';
    const netLabel = document.createElement('td');
    netLabel.textContent = 'Take-home pay';
    netLabel.style.cssText = 'padding:8px;border-top:2px solid var(--border-outer);';
    const netAnnual = document.createElement('td');
    netAnnual.textContent = money(result.net, country);
    netAnnual.style.cssText = 'padding:8px;border-top:2px solid var(--border-outer);text-align:right;white-space:nowrap;';
    const netPeriod = document.createElement('td');
    netPeriod.textContent = money(result.net / per, country);
    netPeriod.style.cssText = 'padding:8px;border-top:2px solid var(--border-outer);text-align:right;white-space:nowrap;';
    const netShare = document.createElement('td');
    netShare.textContent = `${((result.net / gross) * 100).toFixed(1)}%`;
    netShare.style.cssText = 'padding:8px;border-top:2px solid var(--border-outer);text-align:right;white-space:nowrap;';
    netRow.append(netLabel, netAnnual, netPeriod, netShare);
    body.appendChild(netRow);

    lastSummary = [
      `Take-home pay (${COUNTRIES[country].name})`,
      `Gross: ${money(result.gross, country)} per year`,
      `Net: ${money(result.net, country)} per year · ${money(result.net / per, country)} ${freq.label.toLowerCase()}`,
      `Tax: ${money(result.totalTax, country)} (${pct(result.effective)} effective)`,
      result.note
    ].filter(Boolean).join('\n');

    msg.textContent = result.note || `Estimated with ${per === 1 ? 'annual' : freq.label.toLowerCase()} pay. Figures are an estimate, not tax advice.`;
    msg.style.color = result.note ? '#f59e0b' : 'var(--muted)';

    q('#pc-assumptions').innerHTML = assumptions(country);
  };

  const assumptions = (country) => {
    const text = {
      US: 'Federal income tax uses the 2026 IRS brackets and standard deduction ($16,100 single, $32,200 joint, $24,150 head of household). FICA is 6.2% Social Security up to $184,500 and 1.45% Medicare, plus 0.9% additional Medicare above $200,000 single / $250,000 joint. 401(k) contributions reduce income tax but not FICA; health premiums reduce both. California and New York use their published graduated brackets; other graduated states use the effective rate you enter. Local taxes, credits and itemized deductions are not included.',
      UK: 'Uses 2025/26 PAYE bands for England, Wales and Northern Ireland (Scotland has different bands). Personal allowance is £12,570, tapering above £100,000. Employee National Insurance is 8% between £12,570 and £50,270 and 2% above. Student loan repayments, Scottish taxes and local taxes are not included.',
      AU: 'Uses 2025/26 ATO resident tax brackets, the low income tax offset and the 2% Medicare levy. The Medicare levy surcharge, HELP/HECS repayments, superannuation and offsets other than LITO are not included.',
      IN: 'Uses the FY 2025-26 new tax regime for salaried employees: ₹75,000 standard deduction, Section 87A rebate up to ₹12,00,000 taxable income, 4% health and education cess, and an estimated ₹2,400 professional tax. EPF, gratuity, allowances and the old regime are not included.'
    };
    return text[country];
  };

  const copySummary = async (button) => {
    if (!lastSummary) return;
    try {
      if (navigator.clipboard && window.isSecureContext !== false) {
        await navigator.clipboard.writeText(lastSummary);
      } else {
        const area = document.createElement('textarea');
        area.value = lastSummary;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        area.remove();
      }
      const old = button.textContent;
      button.textContent = 'Copied';
      setTimeout(() => { button.textContent = old; }, 1200);
    } catch {
      msg.textContent = 'Copy blocked — select the result and press Ctrl+C.';
    }
  };

  const printSummary = () => {
    if (!lastResult) return;
    const { result, country } = lastResult;
    const rows = result.lines.map((line) => `${line.label}: ${money(line.amount, country)}`).join('\n');
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Print — Tools Maya Paycheck Calculator</title>
<style>body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:24px;color:#111;}h2{margin:0 0 10px;font-size:1.1rem;}pre{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;white-space:pre-wrap;border:1px solid #e5e7eb;border-radius:8px;padding:14px;background:#f8fafc;font-size:0.92rem;}p{font-size:0.82rem;color:#475569;}@media print{body{padding:0;}pre{border:none;background:transparent;}}</style></head>
<body><h2>Tools Maya — Paycheck &amp; Take-Home Pay</h2><pre>${rows}
Take-home pay: ${money(result.net, country)}
Effective tax rate: ${pct(result.effective)}</pre><p>Calculated locally in the browser — nothing is saved or shared.</p><script>window.print();setTimeout(()=>window.close(),500);</script></body></html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const win = window.open(url, '', 'width=620,height=460');
    if (!win) return;
    win.addEventListener('load', () => URL.revokeObjectURL(url), { once: true });
  };

  const reset = () => {
    countrySelect.value = 'US';
    freqSelect.value = 'monthly';
    grossInput.value = '100000';
    bonusInput.value = '0';
    hoursInput.value = '40';
    otInput.value = '0';
    filingSelect.value = 'single';
    stateSelect.value = 'TX';
    stateRateInput.value = '0';
    kInput.value = '0';
    pretaxInput.value = '0';
    posttaxInput.value = '0';
    setCountryFields();
  };

  countrySelect.addEventListener('change', setCountryFields);
  freqSelect.addEventListener('change', calc);
  stateSelect.addEventListener('change', () => { updateStateField(); calc(); });
  [grossInput, bonusInput, hoursInput, otInput, stateRateInput, kInput, pretaxInput, posttaxInput].forEach((el) => {
    el.addEventListener('input', calc);
  });
  filingSelect.addEventListener('change', calc);
  q('#pc-copy').addEventListener('click', (event) => copySummary(event.currentTarget));
  q('#pc-print').addEventListener('click', printSummary);
  q('#pc-reset').addEventListener('click', reset);

  setCountryFields();
  updateStateField();
  calc();
}
