/*
 * US Capital Gains Tax Calculator 2026-27 — 100% client-side.
 * Estimates federal capital gains tax (short-term vs long-term), 2026 brackets,
 * Net Investment Income Tax (NIIT), optional state tax, loss harvesting simulator,
 * crypto/digital asset mode, inflation-adjusted real gain, filing status comparison,
 * and interactive tax bracket visualizer.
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

// Tax Year 2026 long-term capital gains brackets (filed in 2027). Estimates.
const LTCG_BRACKETS = {
  single: [ { max: 48350, rate: 0 }, { max: 533400, rate: 0.15 }, { max: Infinity, rate: 0.20 } ],
  married: [ { max: 96700, rate: 0 }, { max: 600000, rate: 0.15 }, { max: Infinity, rate: 0.20 } ],
  mfs: [ { max: 48350, rate: 0 }, { max: 300000, rate: 0.15 }, { max: Infinity, rate: 0.20 } ],
  hoh: [ { max: 48350, rate: 0 }, { max: 533400, rate: 0.15 }, { max: Infinity, rate: 0.20 } ]
};

// Tax Year 2026 ordinary income brackets (IRS Rev. Proc. 2025-32) — used for short-term gains.
const ORDINARY_BRACKETS = {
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
  mfs: [
    { max: 11925, rate: 0.10 }, { max: 48475, rate: 0.12 }, { max: 103350, rate: 0.22 },
    { max: 197300, rate: 0.24 }, { max: 250525, rate: 0.32 }, { max: 375800, rate: 0.35 },
    { max: Infinity, rate: 0.37 }
  ],
  hoh: [
    { max: 17000, rate: 0.10 }, { max: 64850, rate: 0.12 }, { max: 103350, rate: 0.22 },
    { max: 197300, rate: 0.24 }, { max: 250500, rate: 0.32 }, { max: 626350, rate: 0.35 },
    { max: Infinity, rate: 0.37 }
  ]
};

const STATUS_LABEL = {
  single: 'Single',
  married: 'Married Filing Jointly',
  mfs: 'Married Filing Separately',
  hoh: 'Head of Household'
};

const NIIT_RATE = 0.038;
const NIIT_THRESHOLD = { single: 200000, married: 250000, mfs: 125000, hoh: 200000 };

// Approximate state capital-gains tax rates (most states tax gains as ordinary income).
// States with no personal income tax: AK, FL, NV, NH, SD, TN, TX, WA, WY.
const STATE_RATES = {
  AL: 0.05, AK: 0, AZ: 0.025, AR: 0.049, CA: 0.093, CO: 0.044, CT: 0.06, DC: 0.085,
  DE: 0.066, FL: 0, GA: 0.0549, HI: 0.11, ID: 0.058, IL: 0.0495, IN: 0.03, IA: 0.06,
  KS: 0.057, KY: 0.04, LA: 0.0425, ME: 0.0715, MD: 0.0575, MA: 0.05, MI: 0.0425,
  MN: 0.0985, MS: 0.05, MO: 0.0495, MT: 0.0675, NE: 0.0664, NV: 0, NH: 0,
  NJ: 0.1075, NM: 0.059, NY: 0.109, NC: 0.045, ND: 0.029, OH: 0.0375, OK: 0.0475,
  OR: 0.09, PA: 0.0307, RI: 0.0599, SC: 0.07, SD: 0, TN: 0, TX: 0, UT: 0.0465,
  VT: 0.0875, VA: 0.0575, WA: 0, WV: 0.065, WI: 0.0765, WY: 0
};
const STATE_NAMES = {
  AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California',
  CO: 'Colorado', CT: 'Connecticut', DC: 'District of Columbia', DE: 'Delaware',
  FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois',
  IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana',
  ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota',
  MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada',
  NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York',
  NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon',
  PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota',
  TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia',
  WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming'
};

function ordinaryTax(taxable, status) {
  const brackets = ORDINARY_BRACKETS[status] || ORDINARY_BRACKETS.single;
  let tax = 0, prev = 0;
  for (const b of brackets) {
    if (taxable <= prev) break;
    const amt = Math.min(taxable, b.max) - prev;
    if (amt > 0) tax += amt * b.rate;
    prev = b.max;
  }
  return tax;
}

function ltGainTax(gain, ordinaryIncome, status) {
  const brackets = LTCG_BRACKETS[status] || LTCG_BRACKETS.single;
  let tax = 0, remaining = gain, incomeSoFar = ordinaryIncome;
  for (const b of brackets) {
    if (remaining <= 0) break;
    const top = b.max;
    const space = Math.max(0, top - incomeSoFar);
    if (space <= 0) { incomeSoFar = top; continue; }
    const amt = Math.min(remaining, space);
    tax += amt * b.rate;
    remaining -= amt;
    incomeSoFar += amt;
  }
  return tax;
}

function getLtcgSlices(gain, ordinaryIncome, status) {
  const brackets = LTCG_BRACKETS[status] || LTCG_BRACKETS.single;
  const slices = [];
  let remaining = Math.max(0, gain);
  let incomeSoFar = Math.max(0, ordinaryIncome);
  for (const b of brackets) {
    if (remaining <= 0) break;
    const top = b.max;
    const space = Math.max(0, top - incomeSoFar);
    if (space <= 0) { incomeSoFar = top; continue; }
    const amt = Math.min(remaining, space);
    slices.push({ rate: b.rate, amount: amt, tax: amt * b.rate });
    remaining -= amt;
    incomeSoFar += amt;
  }
  return slices;
}

function calcForStatus(taxableGain, ordinaryIncome, status, longTerm, includeNIIT, stateRate) {
  let fedTax = 0;
  if (taxableGain > 0) {
    if (longTerm) {
      fedTax = ltGainTax(taxableGain, ordinaryIncome, status);
    } else {
      fedTax = Math.max(0, ordinaryTax(ordinaryIncome + taxableGain, status) - ordinaryTax(ordinaryIncome, status));
    }
  }
  let niit = 0;
  if (includeNIIT && taxableGain > 0) {
    const magi = ordinaryIncome + taxableGain;
    const thr = NIIT_THRESHOLD[status];
    if (magi > thr) niit = NIIT_RATE * Math.min(taxableGain, magi - thr);
  }
  const stateTax = Math.max(0, taxableGain) * stateRate;
  const totalTax = fedTax + niit + stateTax;
  return { fedTax, niit, stateTax, totalTax };
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- About -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;">Tax Year 2026 (file in 2027) · Federal + NIIT + State · Crypto &amp; Loss Harvesting · Bracket Visualizer · All figures are estimates.</p>
      </section>

      <!-- Inputs -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/><line x1="12" y1="22" x2="12" y2="2"/><path d="M5 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-1"/></svg>
          Sale &amp; Asset Details
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Asset Type</label>
            <select id="cg-asset-type" style="${selectStyle}">
              <option value="stock">Stocks / ETFs / Real Estate</option>
              <option value="crypto">Crypto / Digital Assets</option>
              <option value="crypto-reward">Crypto Airdrop / Mining / Staking</option>
            </select>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Purchase price / FMV per unit ($)</label>
            <input id="cg-purchase" type="number" min="0" step="0.01" value="100" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Sale price per unit ($)</label>
            <input id="cg-sale" type="number" min="0" step="0.01" value="150" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Quantity (shares / coins)</label>
            <input id="cg-shares" type="number" min="0" step="any" value="100" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Purchase / Receipt date</label>
            <input id="cg-buy-date" type="date" value="2025-06-01" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Sale date</label>
            <input id="cg-sell-date" type="date" value="2026-07-01" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Filing status</label>
            <select id="cg-status" style="${selectStyle}">
              <option value="single">Single</option>
              <option value="married">Married Filing Jointly</option>
              <option value="mfs">Married Filing Separately</option>
              <option value="hoh">Head of Household</option>
            </select>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Other annual taxable income ($)</label>
            <input id="cg-income" type="number" min="0" step="1000" value="60000" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">State</label>
            <select id="cg-state" style="${selectStyle}">
              <option value="">None (federal only)</option>
              <option value="custom">Custom rate</option>
              <option value="AL">Alabama</option><option value="AK">Alaska</option><option value="AZ">Arizona</option><option value="AR">Arkansas</option><option value="CA">California</option><option value="CO">Colorado</option><option value="CT">Connecticut</option><option value="DC">District of Columbia</option><option value="DE">Delaware</option><option value="FL">Florida</option><option value="GA">Georgia</option><option value="HI">Hawaii</option><option value="ID">Idaho</option><option value="IL">Illinois</option><option value="IN">Indiana</option><option value="IA">Iowa</option><option value="KS">Kansas</option><option value="KY">Kentucky</option><option value="LA">Louisiana</option><option value="ME">Maine</option><option value="MD">Maryland</option><option value="MA">Massachusetts</option><option value="MI">Michigan</option><option value="MN">Minnesota</option><option value="MS">Mississippi</option><option value="MO">Missouri</option><option value="MT">Montana</option><option value="NE">Nebraska</option><option value="NV">Nevada</option><option value="NH">New Hampshire</option><option value="NJ">New Jersey</option><option value="NM">New Mexico</option><option value="NY">New York</option><option value="NC">North Carolina</option><option value="ND">North Dakota</option><option value="OH">Ohio</option><option value="OK">Oklahoma</option><option value="OR">Oregon</option><option value="PA">Pennsylvania</option><option value="RI">Rhode Island</option><option value="SC">South Carolina</option><option value="SD">South Dakota</option><option value="TN">Tennessee</option><option value="TX">Texas</option><option value="UT">Utah</option><option value="VT">Vermont</option><option value="VA">Virginia</option><option value="WA">Washington</option><option value="WV">West Virginia</option><option value="WI">Wisconsin</option><option value="WY">Wyoming</option>
            </select>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Custom state rate (%)</label>
            <input id="cg-state-rate" type="number" min="0" step="0.1" value="0" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Capital Loss Offset ($)</label>
            <input id="cg-loss-harvest" type="number" min="0" step="100" value="0" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Annual Inflation Rate (%)</label>
            <input id="cg-inflation" type="number" min="0" max="25" step="0.1" value="3.0" style="${inputStyle}" />
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:16px;margin-top:12px;">
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
            <input id="cg-niit" type="checkbox" checked style="width:16px;height:16px;cursor:pointer;" />
            <span style="font-size:0.82rem;color:var(--muted);">Include 3.8% NIIT</span>
          </label>
          <span id="cg-crypto-note" style="font-size:0.8rem;color:var(--muted);display:none;"></span>
        </div>
      </section>

      <!-- Results -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l3 3 9-9"/></svg>
          Tax Estimate
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:14px;min-width:0;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Total Sale Proceeds</div>
            <div style="font-size:1.35rem;font-weight:700;" id="res-proceeds">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Cost Basis</div>
            <div style="font-size:1.35rem;font-weight:700;color:var(--muted);" id="res-basis">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Net Taxable Gain</div>
            <div style="font-size:1.35rem;font-weight:700;" id="res-gain">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Holding Period</div>
            <div style="font-size:1.15rem;font-weight:700;" id="res-holding">—</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Federal Tax</div>
            <div style="font-size:1.35rem;font-weight:700;color:#ef4444;" id="res-fed">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">NIIT (3.8%)</div>
            <div style="font-size:1.35rem;font-weight:700;color:#ef4444;" id="res-niit">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">State Tax</div>
            <div style="font-size:1.35rem;font-weight:700;color:#ef4444;" id="res-state">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Total Tax</div>
            <div style="font-size:1.5rem;font-weight:700;color:#ef4444;" id="res-total">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">After-Tax Proceeds</div>
            <div style="font-size:1.35rem;font-weight:700;color:#059669;" id="res-aftertax">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Effective Rate on Gain</div>
            <div style="font-size:1.35rem;font-weight:700;" id="res-effective">0%</div>
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;min-width:0;">
          <button id="btn-copy" class="btn-ghost btn-sm">Copy Results</button>
          <button id="btn-reset" class="btn-ghost btn-sm">Clear</button>
        </div>
        <p id="cg-status-msg" style="font-size:0.8rem;color:var(--muted);margin-top:10px;min-height:1.2em;"></p>
      </section>

      <!-- Tax Bracket Visualizer -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">Interactive Tax Bracket Visualizer</h3>
        <p style="margin:0 0 10px;font-size:0.82rem;color:var(--muted);">Shows how your capital gain stacks on top of your ordinary taxable income.</p>
        <div id="cg-bracket-bar" style="display:flex;height:22px;border-radius:8px;overflow:hidden;background:var(--bg);border:1px solid var(--border-outer);margin-bottom:10px;"></div>
        <div id="cg-bracket-legend" style="display:flex;flex-wrap:wrap;gap:12px;font-size:0.8rem;color:var(--muted);"></div>
      </section>

      <!-- Loss Harvesting & Inflation Adjustment -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Loss Harvesting &amp; Inflation-Adjusted Gain</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;min-width:0;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Loss Harvesting Tax Saved</div>
            <div style="font-size:1.25rem;font-weight:700;color:#059669;" id="res-harvest-saved">$0</div>
            <div style="font-size:0.78rem;color:var(--muted);margin-top:4px;" id="res-harvest-note">—</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Ordinary Income Deduction / Carryover</div>
            <div style="font-size:1.1rem;font-weight:700;" id="res-carryover">$0</div>
            <div style="font-size:0.78rem;color:var(--muted);margin-top:4px;">Up to $3,000/yr ($1,500 MFS) offsets ordinary income</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Inflation-Adjusted Cost Basis</div>
            <div style="font-size:1.25rem;font-weight:700;" id="res-real-basis">$0</div>
            <div style="font-size:0.78rem;color:var(--muted);margin-top:4px;" id="res-real-gain">Real gain: $0 (IRS taxes nominal)</div>
          </div>
        </div>
      </section>

      <!-- Filing Status Comparison -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Filing Status Breakdown (Side-by-Side)</h3>
        <div style="overflow-x:auto;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.85rem;">
            <thead>
              <tr style="border-bottom:2px solid var(--border-outer);">
                <th style="text-align:left;padding:8px 4px;color:var(--muted);">Filing Status</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">Federal</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">NIIT</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">State</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">Total Tax</th>
              </tr>
            </thead>
            <tbody id="cg-status-compare"></tbody>
          </table>
        </div>
      </section>

      <!-- Detail -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">How It's Calculated</h3>
        <div style="overflow-x:auto;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.85rem;">
            <thead>
              <tr style="border-bottom:2px solid var(--border-outer);">
                <th style="text-align:left;padding:8px 4px;color:var(--muted);">Component</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">Amount</th>
                <th style="text-align:left;padding:8px 4px;color:var(--muted);">Notes</th>
              </tr>
            </thead>
            <tbody id="cg-detail-table"></tbody>
          </table>
        </div>
        <p style="font-size:0.8rem;color:var(--muted);margin-top:10px;">Short-term gains (held under 1 year) are taxed as ordinary income. Long-term gains use 0%/15%/20% brackets. NIIT applies at 3.8% when MAGI exceeds $200,000 (single/HOH), $250,000 (married filing jointly), or $125,000 (married filing separately). State tax uses an approximate top rate.</p>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const statusMsg = q('#cg-status-msg');

  function compute() {
    const assetType = q('#cg-asset-type').value;
    const purchase = Number(q('#cg-purchase').value) || 0;
    const sale = Number(q('#cg-sale').value) || 0;
    const shares = Number(q('#cg-shares').value) || 0;
    const status = q('#cg-status').value;
    const otherIncome = Number(q('#cg-income').value) || 0;
    const stateV = q('#cg-state').value;
    const customRate = Number(q('#cg-state-rate').value) || 0;
    const buyDate = q('#cg-buy-date').value;
    const sellDate = q('#cg-sell-date').value;
    const includeNIIT = q('#cg-niit').checked;
    const lossHarvest = Math.max(0, Number(q('#cg-loss-harvest').value) || 0);
    const inflationPct = Math.max(0, Number(q('#cg-inflation').value) || 0) / 100;

    const proceeds = sale * shares;
    const basis = purchase * shares;
    const rawGain = (sale - purchase) * shares;

    let days = 0, longTerm = false, holdingText = '—';
    if (buyDate && sellDate) {
      const b = new Date(buyDate + 'T00:00:00');
      const s = new Date(sellDate + 'T00:00:00');
      days = Math.round((s - b) / 86400000);
      longTerm = days >= 365;
      holdingText = longTerm ? 'Long-term (≥ 1 year)' : 'Short-term (< 1 year)';
    }

    // Loss harvesting offset
    const netGain = rawGain - lossHarvest;
    const taxableGain = Math.max(0, netGain);
    const maxOrdDeduction = status === 'mfs' ? 1500 : 3000;
    const excessLoss = netGain < 0 ? Math.abs(netGain) : 0;
    const ordDeduction = Math.min(maxOrdDeduction, excessLoss);
    const carryover = Math.max(0, excessLoss - ordDeduction);

    let stateRate = 0, stateLabel = 'None';
    if (stateV === 'custom') { stateRate = customRate / 100; stateLabel = 'Custom'; }
    else if (stateV && STATE_RATES[stateV] !== undefined) { stateRate = STATE_RATES[stateV]; stateLabel = STATE_NAMES[stateV]; }

    const current = calcForStatus(taxableGain, otherIncome, status, longTerm, includeNIIT, stateRate);
    const withoutHarvest = calcForStatus(Math.max(0, rawGain), otherIncome, status, longTerm, includeNIIT, stateRate);
    const harvestSaved = Math.max(0, withoutHarvest.totalTax - current.totalTax);

    // Inflation-adjusted basis
    const yearsHeld = Math.max(0, days / 365.25);
    const realBasis = basis * Math.pow(1 + inflationPct, yearsHeld);
    const realGain = proceeds - realBasis;

    const afterTax = proceeds - current.totalTax;
    const effective = taxableGain > 0 ? current.totalTax / taxableGain : 0;

    return {
      assetType, purchase, sale, shares, status, otherIncome, stateV, stateLabel, stateRate,
      rawGain, lossHarvest, netGain, taxableGain, ordDeduction, carryover, harvestSaved,
      proceeds, basis, realBasis, realGain, days, longTerm, holdingText, includeNIIT,
      fedTax: current.fedTax, niit: current.niit, stateTax: current.stateTax, totalTax: current.totalTax,
      afterTax, effective, perShareTax: shares > 0 ? current.totalTax / shares : 0
    };
  }

  function render(r) {
    const cryptoNote = q('#cg-crypto-note');
    if (r.assetType === 'crypto') {
      cryptoNote.style.display = 'inline';
      cryptoNote.textContent = 'Crypto note: Wash-sale rules currently apply to securities, not spot crypto.';
    } else if (r.assetType === 'crypto-reward') {
      cryptoNote.style.display = 'inline';
      cryptoNote.textContent = 'Airdrops/mining/staking: FMV at receipt is ordinary income; subsequent gain/loss is capital.';
    } else {
      cryptoNote.style.display = 'none';
    }

    q('#res-proceeds').textContent = money(r.proceeds);
    q('#res-basis').textContent = money(r.basis);
    q('#res-gain').textContent = money(r.netGain);
    q('#res-gain').style.color = r.netGain >= 0 ? '#059669' : '#ef4444';
    q('#res-holding').textContent = r.holdingText;
    q('#res-holding').style.color = r.longTerm ? '#059669' : '#ef4444';
    q('#res-fed').textContent = money(r.fedTax);
    q('#res-niit').textContent = money(r.niit);
    q('#res-state').textContent = money(r.stateTax);
    q('#res-total').textContent = money(r.totalTax);
    q('#res-aftertax').textContent = money(r.afterTax);
    q('#res-effective').textContent = pc(r.effective);

    // Loss harvesting & inflation
    q('#res-harvest-saved').textContent = money(r.harvestSaved);
    q('#res-harvest-note').textContent = r.lossHarvest > 0
      ? `Offsetting ${money(Math.min(Math.max(0, r.rawGain), r.lossHarvest))} of gains`
      : 'Enter a capital loss above to simulate';
    q('#res-carryover').textContent = `${money(r.ordDeduction)} / ${money(r.carryover)}`;
    q('#res-real-basis').textContent = money(r.realBasis);
    q('#res-real-gain').textContent = `Real gain: ${money(r.realGain)} (IRS taxes nominal)`;

    // Bracket Visualizer
    const bar = q('#cg-bracket-bar');
    const legend = q('#cg-bracket-legend');
    const totalStack = r.otherIncome + r.taxableGain;
    if (totalStack <= 0) {
      bar.innerHTML = '';
      legend.textContent = 'Enter income or gain to visualize tax brackets.';
    } else {
      const colors = { 0: '#10b981', 0.15: '#f59e0b', 0.20: '#ef4444', ord: '#6366f1', stcg: '#ec4899' };
      const ordPct = (r.otherIncome / totalStack) * 100;
      let barHtml = `<div title="Ordinary Income: ${money(r.otherIncome)}" style="width:${ordPct.toFixed(2)}%;background:${colors.ord};"></div>`;
      let legHtml = `<span><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${colors.ord};margin-right:4px;"></span>Ordinary Income (${money(r.otherIncome)})</span>`;

      if (r.taxableGain > 0) {
        if (r.longTerm) {
          const slices = getLtcgSlices(r.taxableGain, r.otherIncome, r.status);
          for (const s of slices) {
            const w = (s.amount / totalStack) * 100;
            const c = colors[s.rate] || '#ef4444';
            barHtml += `<div title="${pc(s.rate)} LTCG: ${money(s.amount)}" style="width:${w.toFixed(2)}%;background:${c};"></div>`;
            legHtml += `<span><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${c};margin-right:4px;"></span>${pc(s.rate)} LTCG (${money(s.amount)})</span>`;
          }
        } else {
          const stPct = (r.taxableGain / totalStack) * 100;
          barHtml += `<div title="Short-Term Gain: ${money(r.taxableGain)}" style="width:${stPct.toFixed(2)}%;background:${colors.stcg};"></div>`;
          legHtml += `<span><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${colors.stcg};margin-right:4px;"></span>Short-Term Gain (${money(r.taxableGain)})</span>`;
        }
      }
      bar.innerHTML = barHtml;
      legend.innerHTML = legHtml;
    }

    // Filing status comparison
    const compareBody = q('#cg-status-compare');
    compareBody.innerHTML = Object.keys(STATUS_LABEL).map((st) => {
      const res = calcForStatus(r.taxableGain, r.otherIncome, st, r.longTerm, r.includeNIIT, r.stateRate);
      const isCurrent = st === r.status;
      return `
        <tr style="border-bottom:1px solid var(--border-outer);${isCurrent ? 'font-weight:700;background:var(--bg);' : ''}">
          <td style="padding:6px 4px;color:var(--text);">${STATUS_LABEL[st]}${isCurrent ? ' (Selected)' : ''}</td>
          <td style="padding:6px 4px;text-align:right;color:var(--muted);">${money(res.fedTax)}</td>
          <td style="padding:6px 4px;text-align:right;color:var(--muted);">${money(res.niit)}</td>
          <td style="padding:6px 4px;text-align:right;color:var(--muted);">${money(res.stateTax)}</td>
          <td style="padding:6px 4px;text-align:right;color:#ef4444;">${money(res.totalTax)}</td>
        </tr>`;
    }).join('');

    // Detail table
    const tbody = q('#cg-detail-table');
    const rows = [
      { label: 'Gross capital gain', value: money(r.rawGain), note: '(Sale price − purchase price) × quantity' },
      { label: 'Loss harvesting offset', value: '-' + money(r.lossHarvest), note: 'Reduces taxable capital gain' },
      { label: 'Net taxable gain', value: money(r.taxableGain), note: 'Used for federal, NIIT, and state tax' },
      { label: 'Federal capital gains tax', value: money(r.fedTax), note: r.longTerm ? 'Long-term: 0% / 15% / 20% brackets' : 'Short-term: ordinary income brackets' },
      { label: 'Net Investment Income Tax (3.8%)', value: money(r.niit), note: 'Only if MAGI over threshold' },
      { label: 'State tax (' + r.stateLabel + ')', value: money(r.stateTax), note: r.stateRate ? 'Approx. top rate × gain' : '—' },
      { label: 'Total tax', value: money(r.totalTax), note: 'Federal + NIIT + State' },
      { label: 'After-tax proceeds', value: money(r.afterTax), note: 'Sale proceeds − total tax' },
      { label: 'Effective rate on gain', value: pc(r.effective), note: 'Total tax ÷ taxable gain' },
      { label: 'Tax per unit', value: money(r.perShareTax), note: 'Total tax ÷ quantity' },
    ];
    tbody.innerHTML = rows.map((row) => `
      <tr style="border-bottom:1px solid var(--border-outer);">
        <td style="padding:6px 4px;color:var(--text);">${row.label}</td>
        <td style="padding:6px 4px;color:var(--muted);text-align:right;white-space:nowrap;">${row.value}</td>
        <td style="padding:6px 4px;color:var(--muted);font-size:0.8rem;">${row.note}</td>
      </tr>`).join('');

    statusMsg.style.color = 'var(--badge-text, #065f46)';
    statusMsg.textContent =
      'Net Gain: ' + money(r.netGain) + ' · ' + r.holdingText + ' · Est. total tax: ' + money(r.totalTax) +
      ' · Effective rate: ' + pc(r.effective) + ' · After-tax proceeds: ' + money(r.afterTax) + '.';
  }

  function runAll() { render(compute()); }

  const inputs = container.querySelectorAll('input, select');
  inputs.forEach((inp) => {
    inp.addEventListener('input', runAll);
    inp.addEventListener('change', runAll);
  });

  q('#btn-copy').addEventListener('click', () => {
    const r = compute();
    const txt = `US Capital Gains Tax 2026-27: Proceeds ${money(r.proceeds)} | Cost Basis ${money(r.basis)} | Net Gain ${money(r.netGain)} | ${r.holdingText} | Federal ${money(r.fedTax)} | NIIT ${money(r.niit)} | State ${money(r.stateTax)} | Total Tax ${money(r.totalTax)} | After-Tax Proceeds ${money(r.afterTax)} | Effective ${pc(r.effective)}`;
    navigator.clipboard.writeText(txt).then(() => {
      statusMsg.style.color = 'var(--badge-text, #065f46)';
      statusMsg.textContent = 'Results copied to clipboard.';
    });
  });

  q('#btn-reset').addEventListener('click', () => {
    q('#cg-asset-type').value = 'stock';
    q('#cg-purchase').value = '100';
    q('#cg-sale').value = '150';
    q('#cg-shares').value = '100';
    q('#cg-buy-date').value = '2025-06-01';
    q('#cg-sell-date').value = '2026-07-01';
    q('#cg-status').value = 'single';
    q('#cg-income').value = '60000';
    q('#cg-state').value = '';
    q('#cg-state-rate').value = '0';
    q('#cg-loss-harvest').value = '0';
    q('#cg-inflation').value = '3.0';
    q('#cg-niit').checked = true;
    runAll();
    statusMsg.textContent = '';
  });

  runAll();
}
