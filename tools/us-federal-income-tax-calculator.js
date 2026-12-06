/*
 * US Federal Income Tax Calculator 2026-27 — 100% client-side.
 * Estimates federal + state tax liability, refund or amount owed using 2026 tax brackets,
 * standard deduction (incl. 65+/blind), Child Tax Credit, FICA (Social Security & Medicare),
 * capital gains tax, and a side-by-side filing-status comparison.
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

// Tax Year 2026 federal brackets (filed in 2027). Source: IRS Rev. Proc. 2025-32.
const BRACKETS = {
  single: [
    { max: 11925, rate: 0.10 },
    { max: 48475, rate: 0.12 },
    { max: 103350, rate: 0.22 },
    { max: 197300, rate: 0.24 },
    { max: 250525, rate: 0.32 },
    { max: 626350, rate: 0.35 },
    { max: Infinity, rate: 0.37 }
  ],
  married: [
    { max: 23850, rate: 0.10 },
    { max: 96950, rate: 0.12 },
    { max: 206700, rate: 0.22 },
    { max: 394600, rate: 0.24 },
    { max: 501050, rate: 0.32 },
    { max: 751600, rate: 0.35 },
    { max: Infinity, rate: 0.37 }
  ],
  hoh: [
    { max: 17000, rate: 0.10 },
    { max: 64850, rate: 0.12 },
    { max: 103350, rate: 0.22 },
    { max: 197300, rate: 0.24 },
    { max: 250500, rate: 0.32 },
    { max: 626350, rate: 0.35 },
    { max: Infinity, rate: 0.37 }
  ]
};

const STATUS_LABEL = { single: 'Single', married: 'Married Filing Jointly', hoh: 'Head of Household' };
const ALL_STATUSES = ['single', 'married', 'hoh'];

// Approximate 2026 state income tax rates (flat or top-marginal for progressive states).
const STATE_TAX = {
  AL: { name: 'Alabama', rate: 0.05 }, AK: { name: 'Alaska', rate: 0 },
  AZ: { name: 'Arizona', rate: 0.025 }, AR: { name: 'Arkansas', rate: 0.049 },
  CA: { name: 'California', rate: 0.093 }, CO: { name: 'Colorado', rate: 0.044 },
  CT: { name: 'Connecticut', rate: 0.06 }, DC: { name: 'District of Columbia', rate: 0.085 },
  DE: { name: 'Delaware', rate: 0.066 }, FL: { name: 'Florida', rate: 0 },
  GA: { name: 'Georgia', rate: 0.0549 }, HI: { name: 'Hawaii', rate: 0.0825 },
  ID: { name: 'Idaho', rate: 0.058 }, IL: { name: 'Illinois', rate: 0.0495 },
  IN: { name: 'Indiana', rate: 0.03 }, IA: { name: 'Iowa', rate: 0.057 },
  KS: { name: 'Kansas', rate: 0.057 }, KY: { name: 'Kentucky', rate: 0.04 },
  LA: { name: 'Louisiana', rate: 0.0425 }, ME: { name: 'Maine', rate: 0.0715 },
  MD: { name: 'Maryland', rate: 0.0575 }, MA: { name: 'Massachusetts', rate: 0.05 },
  MI: { name: 'Michigan', rate: 0.0425 }, MN: { name: 'Minnesota', rate: 0.0985 },
  MS: { name: 'Mississippi', rate: 0.05 }, MO: { name: 'Missouri', rate: 0.0495 },
  MT: { name: 'Montana', rate: 0.0675 }, NE: { name: 'Nebraska', rate: 0.0664 },
  NV: { name: 'Nevada', rate: 0 }, NH: { name: 'New Hampshire', rate: 0 },
  NJ: { name: 'New Jersey', rate: 0.0637 }, NM: { name: 'New Mexico', rate: 0.059 },
  NY: { name: 'New York', rate: 0.0633 }, NC: { name: 'North Carolina', rate: 0.045 },
  ND: { name: 'North Dakota', rate: 0.029 }, OH: { name: 'Ohio', rate: 0.0375 },
  OK: { name: 'Oklahoma', rate: 0.0475 }, OR: { name: 'Oregon', rate: 0.09 },
  PA: { name: 'Pennsylvania', rate: 0.0307 }, RI: { name: 'Rhode Island', rate: 0.0599 },
  SC: { name: 'South Carolina', rate: 0.07 }, SD: { name: 'South Dakota', rate: 0 },
  TN: { name: 'Tennessee', rate: 0 }, TX: { name: 'Texas', rate: 0 },
  UT: { name: 'Utah', rate: 0.0465 }, VT: { name: 'Vermont', rate: 0.0875 },
  VA: { name: 'Virginia', rate: 0.0575 }, WA: { name: 'Washington', rate: 0 },
  WV: { name: 'West Virginia', rate: 0.065 }, WI: { name: 'Wisconsin', rate: 0.0765 },
  WY: { name: 'Wyoming', rate: 0 }
};

// 2026 standard deduction.
const STD_DED = { single: 15000, married: 30000, hoh: 22500 };
const AGE_ADD = { single: 2000, married: 1600, hoh: 2000 }; // per 65+ / blind person

// FICA 2026: Social Security 6.2% up to wage base; Medicare 1.45% all wages + 0.9% additional over $200k/$250k.
const FICA_SS_RATE = 0.062;
const FICA_SS_WAGE_BASE = 176100; // 2026 estimate
const FICA_MED_RATE = 0.0145;
const FICA_MED_ADD_RATE = 0.009;
const FICA_MED_ADD_THRESHOLD = { single: 200000, married: 250000, hoh: 200000 };

// Long-term capital gains brackets (taxable income thresholds) for 2026.
const LTCG_BRACKETS = {
  single: [ { max: 47025, rate: 0 }, { max: 518900, rate: 0.15 }, { max: Infinity, rate: 0.20 } ],
  married: [ { max: 94050, rate: 0 }, { max: 583750, rate: 0.15 }, { max: Infinity, rate: 0.20 } ],
  hoh: [ { max: 63000, rate: 0 }, { max: 551350, rate: 0.15 }, { max: Infinity, rate: 0.20 } ]
};
const NIIT_RATE = 0.038;
const NIIT_THRESHOLD = { single: 200000, married: 250000, hoh: 200000 };

function fedTax(taxable, status) {
  let tax = 0;
  let prev = 0;
  const brackets = BRACKETS[status] || BRACKETS.single;
  const breakdown = [];
  for (const b of brackets) {
    if (taxable <= prev) break;
    const amt = Math.min(taxable, b.max) - prev;
    if (amt > 0) {
      tax += amt * b.rate;
      breakdown.push({ bracket: b, amount: amt, tax: amt * b.rate });
    }
    prev = b.max;
  }
  return { tax, breakdown };
}

function marginalBracket(taxable, status) {
  const brackets = BRACKETS[status] || BRACKETS.single;
  let prev = 0;
  for (const b of brackets) {
    if (taxable <= b.max) return b;
    prev = b.max;
  }
  return brackets[brackets.length - 1];
}

function ficaTax(wages, status) {
  const ssWage = Math.min(wages, FICA_SS_WAGE_BASE);
  const ssTax = ssWage * FICA_SS_RATE;
  const medTax = wages * FICA_MED_RATE;
  const addMed = Math.max(0, wages - FICA_MED_ADD_THRESHOLD[status]) * FICA_MED_ADD_RATE;
  return { ssWage, ssTax, medTax, addMed, total: ssTax + medTax + addMed };
}

function ltgTax(lgcg, taxableOrdinary, status) {
  // Long-term gains stack on top of ordinary taxable income.
  let remaining = lgcg;
  let tax = 0;
  const brackets = LTCG_BRACKETS[status] || LTCG_BRACKETS.single;
  let prevOrd = taxableOrdinary;
  for (const b of brackets) {
    if (remaining <= 0) break;
    const room = Math.max(0, b.max - prevOrd);
    const amt = Math.min(remaining, room);
    if (amt > 0) {
      tax += amt * b.rate;
      remaining -= amt;
    }
    prevOrd = b.max;
  }
  // Any gains above the top bracket are taxed at the top rate.
  if (remaining > 0) {
    tax += remaining * brackets[brackets.length - 1].rate;
  }
  return tax;
}

function niit(netInvestmentIncome, magi, status) {
  const excess = Math.max(0, magi - NIIT_THRESHOLD[status]);
  return Math.min(netInvestmentIncome, excess) * NIIT_RATE;
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- About -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <p style="margin:0 0 8px;color:var(--muted);font-size:0.88rem;">Tax Year 2026 (file in 2027) · Federal + State + FICA + Capital Gains · All figures are estimates; consult a tax professional for filing.</p>
      </section>

      <!-- Inputs -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          Your Income &amp; Profile
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Gross Annual Income ($)</label>
            <input id="it-income" type="number" min="0" step="1000" value="75000" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Pay Frequency</label>
            <select id="it-frequency" style="${selectStyle}">
              <option value="year">Annual</option>
              <option value="month">Monthly</option>
              <option value="biweekly">Bi-weekly</option>
              <option value="weekly">Weekly</option>
            </select>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Filing Status</label>
            <select id="it-status" style="${selectStyle}">
              <option value="single">Single</option>
              <option value="married">Married Filing Jointly</option>
              <option value="hoh">Head of Household</option>
            </select>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">State</label>
            <select id="it-state" style="${selectStyle}">
              <option value="">None (federal only)</option>
              <option value="AL">Alabama</option><option value="AK">Alaska</option><option value="AZ">Arizona</option><option value="AR">Arkansas</option><option value="CA">California</option><option value="CO">Colorado</option><option value="CT">Connecticut</option><option value="DC">District of Columbia</option><option value="DE">Delaware</option><option value="FL">Florida</option><option value="GA">Georgia</option><option value="HI">Hawaii</option><option value="ID">Idaho</option><option value="IL">Illinois</option><option value="IN">Indiana</option><option value="IA">Iowa</option><option value="KS">Kansas</option><option value="KY">Kentucky</option><option value="LA">Louisiana</option><option value="ME">Maine</option><option value="MD">Maryland</option><option value="MA">Massachusetts</option><option value="MI">Michigan</option><option value="MN">Minnesota</option><option value="MS">Mississippi</option><option value="MO">Missouri</option><option value="MT">Montana</option><option value="NE">Nebraska</option><option value="NV">Nevada</option><option value="NH">New Hampshire</option><option value="NJ">New Jersey</option><option value="NM">New Mexico</option><option value="NY">New York</option><option value="NC">North Carolina</option><option value="ND">North Dakota</option><option value="OH">Ohio</option><option value="OK">Oklahoma</option><option value="OR">Oregon</option><option value="PA">Pennsylvania</option><option value="RI">Rhode Island</option><option value="SC">South Carolina</option><option value="SD">South Dakota</option><option value="TN">Tennessee</option><option value="TX">Texas</option><option value="UT">Utah</option><option value="VT">Vermont</option><option value="VA">Virginia</option><option value="WA">Washington</option><option value="WV">West Virginia</option><option value="WI">Wisconsin</option><option value="WY">Wyoming</option>
            </select>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Pre-tax 401(k) / Trad. IRA ($/yr)</label>
            <input id="it-contrib" type="number" min="0" step="500" value="0" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Short-Term Capital Gains ($/yr)</label>
            <input id="it-stg" type="number" min="0" step="500" value="0" style="${inputStyle}" />
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-top:10px;min-width:0;">
          <div style="display:flex;align-items:center;gap:8px;">
            <input id="it-age65" type="checkbox" style="width:16px;height:16px;cursor:pointer;" />
            <span style="font-size:0.82rem;color:var(--muted);">You are 65+ or blind</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <input id="it-spouse65" type="checkbox" style="width:16px;height:16px;cursor:pointer;" />
            <span style="font-size:0.82rem;color:var(--muted);">Spouse 65+ or blind (MFJ)</span>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Dependent Children (&lt;17)</label>
            <input id="it-kids" type="number" min="0" step="1" value="0" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Other Dependents</label>
            <input id="it-otherdep" type="number" min="0" step="1" value="0" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Federal Tax Already Withheld ($/yr)</label>
            <input id="it-withheld" type="number" min="0" step="500" value="0" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Long-Term Capital Gains ($/yr)</label>
            <input id="it-ltcg" type="number" min="0" step="500" value="0" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Qualified Dividends ($/yr)</label>
            <input id="it-qdiv" type="number" min="0" step="500" value="0" style="${inputStyle}" />
          </div>
        </div>
      </section>

      <!-- Results -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l3 3 9-9"/></svg>
          Federal Tax Estimate
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:14px;min-width:0;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Taxable Income</div>
            <div style="font-size:1.35rem;font-weight:700;" id="res-taxable">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Federal Tax Before Credits</div>
            <div style="font-size:1.35rem;font-weight:700;color:#ef4444;" id="res-tax">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Credits (CTC + Other)</div>
            <div style="font-size:1.35rem;font-weight:700;color:#10b981;" id="res-credits">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Net Federal Tax</div>
            <div style="font-size:1.35rem;font-weight:700;" id="res-net-tax">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Effective Rate</div>
            <div style="font-size:1.35rem;font-weight:700;color:#6366f1;" id="res-effective">0%</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Marginal Bracket</div>
            <div style="font-size:1.35rem;font-weight:700;color:#a855f7;" id="res-marginal">0%</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">FICA (SS + Medicare)</div>
            <div style="font-size:1.35rem;font-weight:700;color:#6366f1;" id="res-fica">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Capital Gains Tax</div>
            <div style="font-size:1.35rem;font-weight:700;color:#a855f7;" id="res-cg">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">State Tax</div>
            <div style="font-size:1.35rem;font-weight:700;color:#ef4444;" id="res-state-tax">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Combined All Taxes</div>
            <div style="font-size:1.35rem;font-weight:700;" id="res-combined-tax">$0</div>
          </div>
        </div>
        <div style="display:flex;gap:10px;margin-bottom:14px;min-width:0;">
          <div style="flex:1;background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Refund or Amount Owed</div>
            <div style="font-size:1.6rem;font-weight:700;" id="res-refund">$0</div>
          </div>
        </div>
        <div style="display:flex;gap:10px;min-width:0;">
          <button id="btn-copy" class="btn-ghost btn-sm">Copy Results</button>
          <button id="btn-reset" class="btn-ghost btn-sm">Clear</button>
        </div>
        <p id="it-status-msg" style="font-size:0.8rem;color:var(--muted);margin-top:10px;min-height:1.2em;"></p>
      </section>

      <!-- Scenario comparison -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0;">
          <h3 style="margin:0;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
            <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
            Compare Two Scenarios
          </h3>
          <button id="btn-toggle-compare" style="padding:6px 10px;font-size:0.82rem;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);cursor:pointer;">Add scenario to compare</button>
        </div>
        <div id="compare-panel" style="display:none;flex-direction:column;gap:10px;min-width:0;">
          <p style="margin:0;font-size:0.8rem;color:var(--muted);">Scenario B starts from your current entries — change any field to see the tax difference.</p>
          <div id="compare-inputs" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;">
            <div>
              <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Gross Annual Income ($)</label>
              <input id="it-income-b" type="number" min="0" step="1000" value="75000" style="${inputStyle}" />
            </div>
            <div>
              <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Pay Frequency</label>
              <select id="it-frequency-b" style="${selectStyle}">
                <option value="year">Annual</option><option value="month">Monthly</option><option value="biweekly">Bi-weekly</option><option value="weekly">Weekly</option>
              </select>
            </div>
            <div>
              <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Filing Status</label>
              <select id="it-status-b" style="${selectStyle}">
                <option value="single">Single</option><option value="married">Married Filing Jointly</option><option value="hoh">Head of Household</option>
              </select>
            </div>
            <div>
              <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">State</label>
              <select id="it-state-b" style="${selectStyle}">
                <option value="">None (federal only)</option><option value="AL">Alabama</option><option value="AK">Alaska</option><option value="AZ">Arizona</option><option value="AR">Arkansas</option><option value="CA">California</option><option value="CO">Colorado</option><option value="CT">Connecticut</option><option value="DC">District of Columbia</option><option value="DE">Delaware</option><option value="FL">Florida</option><option value="GA">Georgia</option><option value="HI">Hawaii</option><option value="ID">Idaho</option><option value="IL">Illinois</option><option value="IN">Indiana</option><option value="IA">Iowa</option><option value="KS">Kansas</option><option value="KY">Kentucky</option><option value="LA">Louisiana</option><option value="ME">Maine</option><option value="MD">Maryland</option><option value="MA">Massachusetts</option><option value="MI">Michigan</option><option value="MN">Minnesota</option><option value="MS">Mississippi</option><option value="MO">Missouri</option><option value="MT">Montana</option><option value="NE">Nebraska</option><option value="NV">Nevada</option><option value="NH">New Hampshire</option><option value="NJ">New Jersey</option><option value="NM">New Mexico</option><option value="NY">New York</option><option value="NC">North Carolina</option><option value="ND">North Dakota</option><option value="OH">Ohio</option><option value="OK">Oklahoma</option><option value="OR">Oregon</option><option value="PA">Pennsylvania</option><option value="RI">Rhode Island</option><option value="SC">South Carolina</option><option value="SD">South Dakota</option><option value="TN">Tennessee</option><option value="TX">Texas</option><option value="UT">Utah</option><option value="VT">Vermont</option><option value="VA">Virginia</option><option value="WA">Washington</option><option value="WV">West Virginia</option><option value="WI">Wisconsin</option><option value="WY">Wyoming</option>
              </select>
            </div>
            <div>
              <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Pre-tax 401(k) / Trad. IRA ($/yr)</label>
              <input id="it-contrib-b" type="number" min="0" step="500" value="0" style="${inputStyle}" />
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <input id="it-age65-b" type="checkbox" style="width:16px;height:16px;cursor:pointer;" />
              <span style="font-size:0.82rem;color:var(--muted);">You are 65+ or blind</span>
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <input id="it-spouse65-b" type="checkbox" style="width:16px;height:16px;cursor:pointer;" />
              <span style="font-size:0.82rem;color:var(--muted);">Spouse 65+ or blind (MFJ)</span>
            </div>
            <div>
              <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Dependent Children (&lt;17)</label>
              <input id="it-kids-b" type="number" min="0" step="1" value="0" style="${inputStyle}" />
            </div>
            <div>
              <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Other Dependents</label>
              <input id="it-otherdep-b" type="number" min="0" step="1" value="0" style="${inputStyle}" />
            </div>
            <div>
              <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Short-Term Capital Gains ($/yr)</label>
              <input id="it-stg-b" type="number" min="0" step="500" value="0" style="${inputStyle}" />
            </div>
            <div>
              <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Federal Tax Withheld ($/yr)</label>
              <input id="it-withheld-b" type="number" min="0" step="500" value="0" style="${inputStyle}" />
            </div>
            <div>
              <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Long-Term Capital Gains ($/yr)</label>
              <input id="it-ltcg-b" type="number" min="0" step="500" value="0" style="${inputStyle}" />
            </div>
            <div>
              <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Qualified Dividends ($/yr)</label>
              <input id="it-qdiv-b" type="number" min="0" step="500" value="0" style="${inputStyle}" />
            </div>
          </div>
          <div style="display:flex;gap:8px;min-width:0;">
            <button id="btn-compare-copy" class="btn-ghost btn-sm">Copy A → B</button>
            <button id="btn-compare-swap" class="btn-ghost btn-sm">Swap A ↔ B</button>
            <button id="btn-compare-clear" class="btn-ghost btn-sm">Clear</button>
          </div>
          <div id="compare-table-wrap" style="overflow-x:auto;min-width:0;">
            <table style="width:100%;border-collapse:collapse;font-size:0.85rem;">
              <thead>
                <tr style="border-bottom:2px solid var(--border-outer);">
                  <th style="text-align:left;padding:8px 4px;color:var(--muted);">Item</th>
                  <th style="text-align:right;padding:8px 4px;color:var(--muted);">Scenario A</th>
                  <th style="text-align:right;padding:8px 4px;color:var(--muted);">Scenario B</th>
                  <th style="text-align:right;padding:8px 4px;color:var(--muted);">Difference</th>
                </tr>
              </thead>
              <tbody id="compare-table"></tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- All filing statuses side by side -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5"/></svg>
          All Filing Statuses (same income)
        </h3>
        <div style="overflow-x:auto;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.85rem;">
            <thead>
              <tr style="border-bottom:2px solid var(--border-outer);">
                <th style="text-align:left;padding:8px 4px;color:var(--muted);">Item</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">Single</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">Married Filing Jointly</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">Head of Household</th>
              </tr>
            </thead>
            <tbody id="status-table"></tbody>
          </table>
        </div>
      </section>

      <!-- Bracket breakdown -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Tax Bracket Breakdown</h3>
        <div style="overflow-x:auto;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.85rem;">
            <thead>
              <tr style="border-bottom:2px solid var(--border-outer);">
                <th style="text-align:left;padding:8px 4px;color:var(--muted);">Bracket</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">Rate</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">Amount in Bracket</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">Tax</th>
              </tr>
            </thead>
            <tbody id="brk-table"></tbody>
          </table>
        </div>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#it-status-msg');

  const freqMultiplier = { year: 1, month: 12, biweekly: 26, weekly: 52 };

  function calculate(p) {
    const statusV = p.status;
    const ageBlindCount = p.age65 + p.spouse65;
    const stdDeduction = STD_DED[statusV] + AGE_ADD[statusV] * ageBlindCount;

    const agi = Math.max(0, p.income - p.contrib);
    const taxableOrdinary = Math.max(0, agi - stdDeduction);

    const { tax: taxBeforeCredits, breakdown } = fedTax(taxableOrdinary, statusV);

    // Credits: Child Tax Credit up to $2,000/child (phases out $200k single / $400k MFJ)
    let ctcPhaseoutThreshold = statusV === 'married' ? 400000 : 200000;
    let ctc = p.kids * 2000;
    if (agi > ctcPhaseoutThreshold) {
      ctc = Math.max(0, ctc - Math.floor((agi - ctcPhaseoutThreshold) / 1000) * 50);
    }
    const odc = p.otherDep * 500;
    const totalCredits = ctc + odc;
    const creditsApplied = Math.min(totalCredits, taxBeforeCredits);
    const netOrdinaryTax = Math.max(0, taxBeforeCredits - creditsApplied);

    const effectiveRate = agi > 0 ? netOrdinaryTax / agi : 0;
    const marginal = marginalBracket(taxableOrdinary, statusV);

    const refund = p.withheld - netOrdinaryTax;

    // FICA
    const fica = ficaTax(p.income, statusV);

    // Capital gains: short-term taxed as ordinary, long-term at preferential rates
    const cgTotal = p.stg + p.ltcg + p.qdiv;
    const cgTax = fedTax(Math.max(0, taxableOrdinary + p.stg), statusV).tax - taxBeforeCredits
      + ltgTax(p.ltcg + p.qdiv, taxableOrdinary + p.stg, statusV);

    // NIIT on net investment income
    const netInvestmentIncome = p.ltcg + p.qdiv;
    const magi = agi;
    const niitTax = niit(netInvestmentIncome, magi, statusV);

    const totalFederal = netOrdinaryTax + cgTax + niitTax;
    const stateInfo = p.state ? STATE_TAX[p.state] : null;
    const stateTax = stateInfo ? Math.max(0, taxableOrdinary * stateInfo.rate) : 0;
    const combinedTax = totalFederal + fica.total + stateTax;

    const totalTaxAll = totalFederal + fica.total + stateTax;
    const totalRefund = p.withheld - totalTaxAll;

    return {
      statusV, income: p.income, contrib: p.contrib, agi, stdDeduction, ageBlindCount,
      taxableOrdinary, taxBeforeCredits, ctc, odc, totalCredits, creditsApplied,
      netOrdinaryTax, effectiveRate, marginal, withheld: p.withheld, refund,
      breakdown, state: p.state, stateInfo, stateTax,
      fica, cgTax, niitTax, totalFederal, combinedTax, totalTaxAll, totalRefund,
      stg: p.stg, ltcg: p.ltcg, qdiv: p.qdiv
    };
  }

  function compute() {
    const statusV = q('#it-status').value;
    const income = (Number(q('#it-income').value) || 0) * freqMultiplier[q('#it-frequency').value];
    const contrib = Number(q('#it-contrib').value) || 0;
    const age65 = q('#it-age65').checked ? 1 : 0;
    const spouse65 = q('#it-spouse65').checked && statusV === 'married' ? 1 : 0;
    const kids = Number(q('#it-kids').value) || 0;
    const otherDep = Number(q('#it-otherdep').value) || 0;
    const withheld = Number(q('#it-withheld').value) || 0;
    const stateV = q('#it-state').value;
    const stg = Number(q('#it-stg').value) || 0;
    const ltcg = Number(q('#it-ltcg').value) || 0;
    const qdiv = Number(q('#it-qdiv').value) || 0;
    return calculate({ status: statusV, income, contrib, age65, spouse65, kids, otherDep, withheld, state: stateV, stg, ltcg, qdiv });
  }

  function computeB() {
    const statusV = q('#it-status-b').value;
    const income = (Number(q('#it-income-b').value) || 0) * freqMultiplier[q('#it-frequency-b').value];
    const contrib = Number(q('#it-contrib-b').value) || 0;
    const age65 = q('#it-age65-b').checked ? 1 : 0;
    const spouse65 = q('#it-spouse65-b').checked && statusV === 'married' ? 1 : 0;
    const kids = Number(q('#it-kids-b').value) || 0;
    const otherDep = Number(q('#it-otherdep-b').value) || 0;
    const withheld = Number(q('#it-withheld-b').value) || 0;
    const stateV = q('#it-state-b').value;
    const stg = Number(q('#it-stg-b').value) || 0;
    const ltcg = Number(q('#it-ltcg-b').value) || 0;
    const qdiv = Number(q('#it-qdiv-b').value) || 0;
    return calculate({ status: statusV, income, contrib, age65, spouse65, kids, otherDep, withheld, state: stateV, stg, ltcg, qdiv });
  }

  function render(r) {
    q('#res-taxable').textContent = money(r.taxableOrdinary);
    q('#res-tax').textContent = money(r.taxBeforeCredits);
    q('#res-credits').textContent = money(r.creditsApplied);
    q('#res-net-tax').textContent = money(r.netOrdinaryTax);
    q('#res-effective').textContent = pc(r.effectiveRate);
    q('#res-marginal').textContent = `${r.marginal.rate * 100}%`;

    // FICA
    q('#res-fica').textContent = money(r.fica.total);

    // Capital gains + NIIT
    q('#res-cg').textContent = money(r.cgTax + r.niitTax);

    // State
    q('#res-state-tax').textContent = money(r.stateTax);
    q('#res-combined-tax').textContent = money(r.combinedTax);

    const refundEl = q('#res-refund');
    const isRefund = r.totalRefund >= 0;
    refundEl.textContent = (isRefund ? '+' : '−') + money(Math.abs(r.totalRefund));
    refundEl.style.color = isRefund ? '#059669' : '#ef4444';

    // Bracket table
    const tbody = q('#brk-table');
    let running = 0;
    const rows = r.breakdown.map((b) => {
      running += b.tax;
      return `<tr style="border-bottom:1px solid var(--border-outer);">
        <td style="padding:6px 4px;color:var(--text);">${b.bracket.max === Infinity ? 'Over ' + money(Number(String(b.bracket.max).replace(/,/g,'')) - 1) : money(b.bracket.max)}</td>
        <td style="padding:6px 4px;color:var(--muted);text-align:right;">${(b.bracket.rate * 100).toFixed(0)}%</td>
        <td style="padding:6px 4px;color:var(--muted);text-align:right;">${money(b.amount)}</td>
        <td style="padding:6px 4px;color:var(--muted);text-align:right;">${money(b.tax)}</td>
      </tr>`;
    }).join('');
    tbody.innerHTML = rows;

    const perPeriod = r.income / freqMultiplier[q('#it-frequency').value];
    const stateLabel = r.stateInfo ? ` + ${r.stateInfo.name} state ${money(r.stateTax)}` : '';
    status.style.color = 'var(--badge-text, #065f46)';
    status.textContent =
      'Est. federal tax: ' + money(r.totalFederal) + ' · FICA: ' + money(r.fica.total) +
      stateLabel + ' · Effective rate: ' + pc(r.effectiveRate) +
      ' · ' + (isRefund ? 'Refund' : 'Amount owed') + ': ' + money(Math.abs(r.totalRefund)) +
      ' · (' + money(perPeriod) + ' per ' + q('#it-frequency').options[q('#it-frequency').selectedIndex].text.toLowerCase() + ' gross).';

    renderStatusTable(r);
  }

  function renderStatusTable(cur) {
    // Recompute for each status using current income-like inputs
    const rows = [];
    const income = cur.income;
    const contrib = cur.contrib;
    const kids = cur.kids;
    const otherDep = cur.otherDep;
    const withheld = cur.withheld;
    const stateV = cur.state;
    const stg = cur.stg;
    const ltcg = cur.ltcg;
    const qdiv = cur.qdiv;
    ALL_STATUSES.forEach(s => {
      const age65 = s === 'single' || s === 'hoh' ? (q('#it-age65').checked ? 1 : 0) : (q('#it-age65').checked ? 1 : 0);
      const spouse65 = s === 'married' ? (q('#it-spouse65').checked ? 1 : 0) : 0;
      const r = calculate({
        status: s, income, contrib,
        age65: s === 'married' ? (q('#it-spouse65').checked ? 1 : 0) : 0,
        spouse65: s === 'married' ? (q('#it-spouse65').checked ? 1 : 0) : 0,
        kids, otherDep, withheld, state: stateV, stg, ltcg, qdiv
      });
      // fix age65 handling for single/hoh: pass age65 properly
      const r2 = calculate({
        status: s, income, contrib,
        age65: (s === 'married' ? 0 : (q('#it-age65').checked ? 1 : 0)),
        spouse65: (s === 'married' ? (q('#it-spouse65').checked ? 1 : 0) : 0),
        kids, otherDep, withheld, state: stateV, stg, ltcg, qdiv
      });
      rows.push(r2);
    });
    const tbody = q('#status-table');
    const itemRows = [
      { key: 'taxableOrdinary', label: 'Taxable income', fmt: money },
      { key: 'netOrdinaryTax', label: 'Ordinary income tax', fmt: money },
      { key: 'fica.total', label: 'FICA (SS + Medicare)', fmt: money },
      { key: 'cgTax', label: 'Capital gains tax', fmt: money },
      { key: 'niitTax', label: 'NIIT (3.8%)', fmt: money },
      { key: 'totalFederal', label: 'Total federal tax', fmt: money },
      { key: 'stateTax', label: 'State tax', fmt: money },
      { key: 'totalTaxAll', label: 'Combined all taxes', fmt: money },
      { key: 'totalRefund', label: 'Refund / Owed', fmt: (m) => (m.totalRefund >= 0 ? '+' : '−') + money(Math.abs(m.totalRefund)) }
    ];
    const num = (o, key) => {
      const parts = key.split('.');
      let v = o;
      for (const p of parts) v = v[p];
      if (key === 'totalRefund') return o.totalRefund;
      return v || 0;
    };
    tbody.innerHTML = itemRows.map((r) => {
      const vals = rows.map(o => num(o, r.key));
      return `<tr style="border-bottom:1px solid var(--border-outer);">
        <td style="padding:6px 4px;color:var(--text);">${r.label}</td>
        ${vals.map((v, i) => {
          const curSel = ALL_STATUSES.indexOf(cur.statusV) === i;
          const fmtV = r.key === 'totalRefund' ? (rows[i].totalRefund >= 0 ? '+' : '−') + money(Math.abs(rows[i].totalRefund)) : r.fmt(v);
          return `<td style="padding:6px 4px;color:${curSel ? 'var(--text)' : 'var(--muted)'};text-align:right;font-weight:${curSel ? '700' : '400'};">${fmtV}</td>`;
        }).join('')}
      </tr>`;
    }).join('');
  }

  function runAll() {
    const a = compute();
    render(a);
    const panel = q('#compare-panel');
    if (panel && panel.style.display !== 'none') renderComparison(a, computeB());
  }

  function renderComparison(a, b) {
    const rows = [
      { key: 'taxableOrdinary', label: 'Taxable income', fmt: money },
      { key: 'taxBeforeCredits', label: 'Federal tax before credits', fmt: money },
      { key: 'totalCredits', label: 'Credits (CTC + Other)', fmt: money },
      { key: 'netOrdinaryTax', label: 'Net ordinary tax', fmt: money },
      { key: 'fica.total', label: 'FICA (SS + Medicare)', fmt: money },
      { key: 'cgTax', label: 'Capital gains tax', fmt: money },
      { key: 'niitTax', label: 'NIIT', fmt: money },
      { key: 'totalFederal', label: 'Total federal tax', fmt: money },
      { key: 'effectiveRate', label: 'Effective tax rate', fmt: pc },
      { key: 'marginal', label: 'Marginal bracket', fmt: (m) => (m ? (m.rate * 100).toFixed(0) + '%' : '—') },
      { key: 'stateTax', label: 'State tax', fmt: money },
      { key: 'combinedTax', label: 'Combined federal + state', fmt: money },
      { key: 'totalRefund', label: 'Refund / Amount owed', fmt: (m) => (m.totalRefund >= 0 ? '+' : '−') + money(Math.abs(m.totalRefund)) }
    ];
    const num = (o, key) => {
      const parts = key.split('.');
      let v = o;
      for (const p of parts) v = v[p];
      if (key === 'totalRefund') return o.totalRefund;
      if (key === 'effectiveRate') return o.effectiveRate * 100;
      if (key === 'marginal') return o.marginal ? o.marginal.rate * 100 : 0;
      return v || 0;
    };
    const tbody = q('#compare-table');
    tbody.innerHTML = rows.map((r) => {
      const diff = num(b, r.key) - num(a, r.key);
      const fmtV = (o) => {
        if (r.key === 'totalRefund') return (o.totalRefund >= 0 ? '+' : '−') + money(Math.abs(o.totalRefund));
        if (r.key === 'effectiveRate') return pc(o.effectiveRate);
        if (r.key === 'marginal') return o.marginal ? (o.marginal.rate * 100).toFixed(0) + '%' : '—';
        return r.fmt(o);
      };
      return `<tr style="border-bottom:1px solid var(--border-outer);">
        <td style="padding:6px 4px;color:var(--text);">${r.label}</td>
        <td style="padding:6px 4px;color:var(--muted);text-align:right;">${fmtV(a)}</td>
        <td style="padding:6px 4px;color:var(--muted);text-align:right;">${fmtV(b)}</td>
        <td style="padding:6px 4px;color:var(--muted);text-align:right;font-weight:700;">${(diff >= 0 ? '+' : '−')}${r.key === 'effectiveRate' ? diff.toFixed(2) + ' pts' : r.key === 'marginal' ? diff.toFixed(0) + ' pts' : money(Math.abs(diff))}</td>
      </tr>`;
    }).join('');
  }

  const inputs = container.querySelectorAll('input, select');
  inputs.forEach((inp) => {
    inp.addEventListener('input', runAll);
    inp.addEventListener('change', runAll);
  });

  // Scenario comparison controls
  q('#btn-toggle-compare').addEventListener('click', () => {
    const panel = q('#compare-panel');
    const showing = panel.style.display !== 'none';
    panel.style.display = showing ? 'none' : 'flex';
    q('#btn-toggle-compare').textContent = showing ? 'Add scenario to compare' : 'Hide comparison';
    if (!showing) runAll();
  });

  q('#btn-compare-copy').addEventListener('click', () => {
    const pairs = [['income', 'income'], ['frequency', 'frequency'], ['status', 'status'], ['state', 'state'], ['contrib', 'contrib'], ['kids', 'kids'], ['otherdep', 'otherdep'], ['withheld', 'withheld'], ['stg', 'stg'], ['ltcg', 'ltcg'], ['qdiv', 'qdiv']];
    pairs.forEach(([a, b]) => { q('#it-' + b + '-b').value = q('#it-' + a).value; });
    q('#it-age65-b').checked = q('#it-age65').checked;
    q('#it-spouse65-b').checked = q('#it-spouse65').checked;
    runAll();
  });

  q('#btn-compare-swap').addEventListener('click', () => {
    const fields = ['income', 'frequency', 'status', 'state', 'contrib', 'kids', 'otherdep', 'withheld', 'stg', 'ltcg', 'qdiv'];
    fields.forEach((f) => {
      const ea = q('#it-' + f), eb = q('#it-' + f + '-b');
      const t = ea.value; ea.value = eb.value; eb.value = t;
    });
    const ca = q('#it-age65').checked, cb = q('#it-age65-b').checked;
    q('#it-age65').checked = cb; q('#it-age65-b').checked = ca;
    const sa = q('#it-spouse65').checked, sb = q('#it-spouse65-b').checked;
    q('#it-spouse65').checked = sb; q('#it-spouse65-b').checked = sa;
    runAll();
  });

  q('#btn-compare-clear').addEventListener('click', () => {
    q('#it-income-b').value = '75000';
    q('#it-frequency-b').value = 'year';
    q('#it-status-b').value = 'single';
    q('#it-state-b').value = '';
    q('#it-contrib-b').value = '0';
    q('#it-age65-b').checked = false;
    q('#it-spouse65-b').checked = false;
    q('#it-kids-b').value = '0';
    q('#it-otherdep-b').value = '0';
    q('#it-withheld-b').value = '0';
    q('#it-stg-b').value = '0';
    q('#it-ltcg-b').value = '0';
    q('#it-qdiv-b').value = '0';
    runAll();
  });

  const bInputs = q('#compare-panel').querySelectorAll('input, select');
  bInputs.forEach((inp) => {
    inp.addEventListener('input', runAll);
    inp.addEventListener('change', runAll);
  });

  q('#btn-copy').addEventListener('click', () => {
    const r = compute();
    const txt = `US Tax 2026: Gross ${money(r.income)} | Taxable ${money(r.taxableOrdinary)} | Ordinary Tax ${money(r.netOrdinaryTax)} | FICA ${money(r.fica.total)} | Cap Gains ${money(r.cgTax)} | NIIT ${money(r.niitTax)} | State ${money(r.stateTax)} | Combined ${money(r.totalTaxAll)} | Refund/Owed ${money(Math.abs(r.totalRefund))}`;
    navigator.clipboard.writeText(txt).then(() => {
      status.style.color = 'var(--badge-text, #065f46)';
      status.textContent = 'Results copied to clipboard.';
    });
  });

  q('#btn-reset').addEventListener('click', () => {
    q('#it-income').value = '75000';
    q('#it-frequency').value = 'year';
    q('#it-status').value = 'single';
    q('#it-state').value = '';
    q('#it-contrib').value = '0';
    q('#it-age65').checked = false;
    q('#it-spouse65').checked = false;
    q('#it-kids').value = '0';
    q('#it-otherdep').value = '0';
    q('#it-withheld').value = '0';
    q('#it-stg').value = '0';
    q('#it-ltcg').value = '0';
    q('#it-qdiv').value = '0';
    runAll();
    status.textContent = '';
  });

  runAll();
}
