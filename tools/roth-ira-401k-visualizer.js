/*
 * 401(k) & Roth IRA Retirement Visualizer — 100% client-side.
 * Projects US retirement savings with employer match, inflation, and compound growth.
 * No uploads, no sign-up, everything runs locally in your browser.
 */

const CURRENT_YEAR = new Date().getFullYear();

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const rangeStyle = 'width:100%;margin-top:6px;accent-color:var(--accent, #0f172a);';

function money(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n || 0);
}

function pct(n) {
  return (n || 0).toFixed(1) + '%';
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- Inputs -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          Your Details
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Current Age</label>
            <input id="cur-age" type="number" min="18" max="70" value="30" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Retirement Age</label>
            <input id="ret-age" type="number" min="55" max="75" value="65" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Current Savings</label>
            <input id="cur-bal" type="number" min="0" step="1000" value="25000" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Monthly Contribution</label>
            <input id="mon-contrib" type="number" min="0" step="50" value="500" style="${inputStyle}" />
          </div>
        </div>
      </section>

      <!-- Employer Match -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/></svg>
          Employer Match (401k)
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Employer Match %</label>
            <input id="emp-match" type="number" min="0" max="100" step="5" value="50" style="${inputStyle}" /><small style="color:var(--muted);">of your contribution</small>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Max Match % of Salary</label>
            <input id="emp-max" type="number" min="0" max="100" step="1" value="6" style="${inputStyle}" /><small style="color:var(--muted);">of annual salary</small>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Annual Salary</label>
            <input id="ann-salary" type="number" min="0" step="5000" value="75000" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Contribution Frequency</label>
            <select id="contrib-freq" style="${inputStyle}">
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>
        </div>
      </section>

      <!-- Assumptions -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
          Growth Assumptions
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Expected Annual Return</label>
            <input id="ret-return" type="number" min="0" max="20" step="0.5" value="7" style="${inputStyle}" /><small style="color:var(--muted);">%</small>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Inflation Rate</label>
            <input id="inf-rate" type="number" min="0" max="10" step="0.5" value="2.5" style="${inputStyle}" /><small style="color:var(--muted);">%</small>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Account Type</label>
            <select id="acct-type" style="${inputStyle}">
              <option value="traditional">Traditional 401(k) / IRA (pre-tax)</option>
              <option value="roth">Roth 401(k) / IRA (after-tax)</option>
            </select>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Marginal Tax Rate (now)</label>
            <input id="tax-now" type="number" min="0" max="50" step="1" value="22" style="${inputStyle}" /><small style="color:var(--muted);">%</small>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Marginal Tax Rate (retirement)</label>
            <input id="tax-ret" type="number" min="0" max="50" step="1" value="12" style="${inputStyle}" /><small style="color:var(--muted);">%</small>
          </div>
        </div>
      </section>

      <!-- Catch-up Contributions -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8v4l3 3"/><path d="M12 16h.01"/></svg>
          Catch-up Contributions (Age 50+)
        </h3>
        <div style="display:flex;align-items:flex-start;gap:14px;min-width:0;">
          <label style="font-size:0.82rem;color:var(--muted);display:flex;align-items:center;gap:6px;cursor:pointer;">
            <input id="catchup-toggle" type="checkbox" style="width:18px;height:18px;accent-color:var(--accent,#0f172a);" />
            Enable catch-up contributions
          </label>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
            <div>
              <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Catch-up Amount ($/yr)</label>
              <input id="catchup-amt" type="number" min="0" step="500" value="7500" style="${inputStyle}" />
            </div>
            <div>
              <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Catch-up Start Age</label>
              <input id="catchup-age" type="number" min="50" max="75" value="50" style="${inputStyle}" />
            </div>
          </div>
          <p style="font-size:0.74rem;color:var(--muted);margin:8px 0 0;">IRS allows extra catch-up contributions once you turn 50 (e.g. +$7,500/yr 401(k), +$1,000/yr IRA in 2025).</p>
        </div>
      </section>

      <!-- Results -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l3 3 9-9"/></svg>
          Projection at Retirement
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;margin-bottom:14px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Nominal Balance</div>
            <div style="font-size:1.4rem;font-weight:700;" id="res-nominal">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Inflation-Adjusted (Today's $)</div>
            <div style="font-size:1.4rem;font-weight:700;color:#10b981;" id="res-real">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Total Contributions</div>
            <div style="font-size:1.4rem;font-weight:700;" id="res-contrib">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Employer Match Total</div>
            <div style="font-size:1.4rem;font-weight:700;" id="res-match">$0</div>
          </div>
        </div>
        <div style="display:flex;gap:10px;min-width:0;">
          <button id="btn-copy" class="btn-ghost btn-sm">Copy Results</button>
          <button id="btn-reset" class="btn-ghost btn-sm">Clear</button>
        </div>
        <p id="inv-status" style="font-size:0.8rem;color:var(--muted);margin-top:10px;min-height:1.2em;"></p>
      </section>

      <!-- Tax-Bracket & Withdrawal Modeling -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/></svg>
          Take-Home Income: Traditional vs Roth
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;min-width:0;margin-bottom:10px;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Annual Withdrawal Rate (%)</label>
            <input id="wdr-rate" type="number" min="0" max="20" step="0.5" value="4" style="${inputStyle}" /><small style="color:var(--muted);">of balance</small>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Tax Rate at Withdrawal (%)</label>
            <input id="wdr-tax" type="number" min="0" max="50" step="1" value="12" style="${inputStyle}" />
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;min-width:0;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Traditional (pre-tax)</div>
            <div style="font-size:1.3rem;font-weight:700;color:#ef4444;" id="wdr-trad">$0</div>
            <div style="font-size:0.74rem;color:var(--muted);margin-top:4px;">after 12% tax</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Roth (after-tax)</div>
            <div style="font-size:1.3rem;font-weight:700;color:#10b981;" id="wdr-roth">$0</div>
            <div style="font-size:0.74rem;color:var(--muted);margin-top:4px;">tax-free withdrawal</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Annual Difference</div>
            <div style="font-size:1.3rem;font-weight:700;" id="wdr-diff">$0</div>
          </div>
        </div>
      </section>

      <!-- Roth Conversion Ladder -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 4l-7 7-3-3"/><path d="M13 18l-7-7 3-3"/></svg>
          Roth Conversion Ladder
        </h3>
        <p style="font-size:0.82rem;color:var(--muted);margin:0 0 10px;">Convert Traditional → Roth during early retirement, paying tax now so withdrawals are tax-free later.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;min-width:0;margin-bottom:10px;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Convert ($/yr)</label>
            <input id="conv-amt" type="number" min="0" step="1000" value="20000" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Ladder Years</label>
            <input id="conv-yrs" type="number" min="0" max="30" step="1" value="5" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Tax on Conversion (%)</label>
            <input id="conv-tax" type="number" min="0" max="50" step="1" value="22" style="${inputStyle}" />
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;min-width:0;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Total Converted</div>
            <div style="font-size:1.3rem;font-weight:700;color:#ef4444;" id="conv-total">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Tax Paid on Conversions</div>
            <div style="font-size:1.3rem;font-weight:700;color:#ef4444;" id="conv-tax-paid">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Tax-Free at Retirement</div>
            <div style="font-size:1.3rem;font-weight:700;color:#10b981;" id="conv-taxfree">$0</div>
          </div>
        </div>
      </section>

      <!-- RMD Calculator -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
          Required Minimum Distribution (RMD)
        </h3>
        <p style="font-size:0.82rem;color:var(--muted);margin:0 0 10px;">Traditional 401(k)/IRA owners must start withdrawing at age 73. Shows annual RMD based on IRS Uniform Lifetime Table.</p>
        <div style="overflow-x:auto;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.85rem;">
            <thead>
              <tr style="border-bottom:2px solid var(--border-outer);">
                <th style="text-align:left;padding:8px 4px;color:var(--muted);">Age</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">Year</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">Balance at Start</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">RMD Divisor</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">RMD Amount</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">Tax Due (at 12%)</th>
              </tr>
            </thead>
            <tbody id="rmd-table"></tbody>
          </table>
        </div>
      </section>

      <!-- Year-by-Year Table -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Year-by-Year Growth</h3>
        <div style="overflow-x:auto;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.85rem;">
            <thead>
              <tr style="border-bottom:2px solid var(--border-outer);">
                <th style="text-align:left;padding:8px 4px;color:var(--muted);">Age</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">Year</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">Start Balance</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">Contribution</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">Employer Match</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">Growth</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">End Balance</th>
              </tr>
            </thead>
            <tbody id="yr-table"></tbody>
          </table>
        </div>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#inv-status');

  let chart = null;

  function compute() {
    const curAge = Number(q('#cur-age').value) || 30;
    const retAge = Number(q('#ret-age').value) || 65;
    const curBal = Number(q('#cur-bal').value) || 0;
    const monContrib = Number(q('#mon-contrib').value) || 0;
    const empMatchPct = Number(q('#emp-match').value) || 0;
    const empMaxPct = Number(q('#emp-max').value) || 0;
    const annualSalary = Number(q('#ann-salary').value) || 0;
    const annualReturn = Number(q('#ret-return').value) || 7;
    const infRate = Number(q('#inf-rate').value) || 2.5;
    const acctType = q('#acct-type').value;
    const taxNow = Number(q('#tax-now').value) || 22;
    const taxRet = Number(q('#tax-ret').value) || 12;

    // Catch-up contributions (age 50+)
    const catchupToggle = q('#catchup-toggle').checked;
    const catchupAmt = Number(q('#catchup-amt').value) || 0;
    const catchupAge = Number(q('#catchup-age').value) || 50;

    // Withdrawal modeling
    const wdrRate = Number(q('#wdr-rate').value) || 4;
    const wdrTax = Number(q('#wdr-tax').value) || 12;

    // Roth conversion ladder
    const convAmt = Number(q('#conv-amt').value) || 0;
    const convYrs = Math.max(0, Math.round(Number(q('#conv-yrs').value) || 0));
    const convTaxRate = Number(q('#conv-tax').value) || 22;

    if (retAge <= curAge) {
      status.style.color = '#ef4444';
      status.textContent = 'Retirement age must be greater than current age.';
      return null;
    }

    const years = retAge - curAge;
    const monthlyReturn = annualReturn / 100 / 12;
    const monthlyInf = infRate / 100 / 12;

    let balance = curBal;
    let totalContrib = 0;
    let totalMatch = 0;
    const rows = [];

    const yearlyContrib = monContrib * 12;
    const maxMatchAmount = annualSalary * (empMaxPct / 100);

    for (let y = 1; y <= years; y++) {
      const age = curAge + y;
      const startBal = balance;

      // Monthly contributions
      let yearlyMatch = 0;
      let yearlyGrowth = 0;
      let yearlyContrib = monContrib * 12;

      for (let m = 0; m < 12; m++) {
        const monthlyContribAmt = monContrib;
        // Employer match: match % of contribution, capped at max % of salary / 12
        const matchForMonth = Math.min(monthlyContribAmt * (empMatchPct / 100), maxMatchAmount / 12);
        yearlyMatch += matchForMonth;
        balance += monthlyContribAmt + matchForMonth;
        totalContrib += monthlyContribAmt;
        totalMatch += matchForMonth;
        const growth = balance * monthlyReturn;
        yearlyGrowth += growth;
        balance += growth;
      }

      // Catch-up contribution (age 50+, added once per year)
      if (catchupToggle && age >= catchupAge) {
        balance += catchupAmt;
        totalContrib += catchupAmt;
        yearlyContrib += catchupAmt;
      }

      const endBal = balance;
      const infFactor = Math.pow(1 + infRate / 100, y);
      const realValue = endBal / infFactor;

      rows.push({
        age,
        year: CURRENT_YEAR + y,
        startBal,
        yearlyContrib,
        yearlyMatch,
        yearlyGrowth,
        endBal,
        realValue
      });
    }

    const nominal = rows[rows.length - 1]?.endBal || curBal;
    const real = rows[rows.length - 1]?.realValue || curBal;

    // Withdrawal modeling: traditional (taxed) vs Roth (tax-free)
    const annualWdr = nominal * (wdrRate / 100);
    const wdrTrad = annualWdr * (1 - wdrTax / 100);
    const wdrRoth = annualWdr;
    const wdrDiff = wdrRoth - wdrTrad;

    // Roth conversion ladder
    let convTotal = 0;
    let convTaxPaid = 0;
    let convTaxFree = 0;
    for (let i = 0; i < convYrs; i++) {
      convTotal += convAmt;
      convTaxPaid += convAmt * (convTaxRate / 100);
      const growYears = Math.max(0, years - i - 1);
      convTaxFree += convAmt * Math.pow(1 + annualReturn / 100, growYears);
    }

    // RMD table (Traditional accounts only, from age 73)
    const rmdDivisors = {
      73: 26.5, 74: 25.5, 75: 24.6, 76: 23.7, 77: 22.9,
      78: 22.0, 79: 21.1, 80: 20.2, 81: 19.4, 82: 18.5,
      83: 17.7, 84: 16.8, 85: 16.0, 86: 15.2, 87: 14.4,
      88: 13.7, 89: 12.9, 90: 12.2, 91: 11.5, 92: 10.8,
      93: 10.1, 94: 9.5, 95: 8.9, 96: 8.4, 97: 7.8,
      98: 7.3, 99: 6.8, 100: 6.4
    };
    const rmdRows = [];
    let rmdBal = acctType === 'traditional' ? nominal : 0;
    const rmdStartAge = Math.max(73, retAge);
    let rmdYear = CURRENT_YEAR + years;
    for (let age = rmdStartAge; age <= 100 && rmdBal > 0.5; age++) {
      const divisor = rmdDivisors[age] || 6.4;
      const rmd = rmdBal / divisor;
      const taxDue = rmd * (wdrTax / 100);
      rmdRows.push({
        age,
        year: rmdYear,
        startBal: rmdBal,
        divisor,
        rmd,
        taxDue
      });
      rmdBal = Math.max(0, rmdBal - rmd);
      rmdBal *= (1 + annualReturn / 100);
      rmdYear++;
    }

    return {
      nominal,
      real,
      totalContrib,
      totalMatch,
      rows,
      years,
      curAge,
      retAge,
      annualReturn,
      infRate,
      acctType,
      taxNow,
      taxRet,
      wdrTrad,
      wdrRoth,
      wdrDiff,
      convTotal,
      convTaxPaid,
      convTaxFree,
      rmdRows,
      rmdStartAge
    };
  }

  function render(results) {
    if (!results) return;

    q('#res-nominal').textContent = money(results.nominal);
    q('#res-real').textContent = money(results.real);
    q('#res-contrib').textContent = money(results.totalContrib);
    q('#res-match').textContent = money(results.totalMatch);

    // Withdrawal modeling
    q('#wdr-trad').textContent = money(results.wdrTrad);
    q('#wdr-roth').textContent = money(results.wdrRoth);
    q('#wdr-diff').textContent = money(results.wdrDiff);

    // Roth conversion ladder
    q('#conv-total').textContent = money(results.convTotal);
    q('#conv-tax-paid').textContent = money(results.convTaxPaid);
    q('#conv-taxfree').textContent = money(results.convTaxFree);

    // RMD table
    const rmdTbody = q('#rmd-table');
    rmdTbody.innerHTML = '';
    if (results.acctType === 'traditional' && results.rmdRows.length > 0) {
      results.rmdRows.forEach(r => {
        const tr = document.createElement('tr');
        tr.style.cssText = 'border-bottom:1px solid var(--border-outer);';
        tr.innerHTML = `
          <td style="padding:6px 4px;color:var(--text);">${r.age}</td>
          <td style="padding:6px 4px;color:var(--muted);text-align:right;">${r.year}</td>
          <td style="padding:6px 4px;color:var(--muted);text-align:right;">${money(r.startBal)}</td>
          <td style="padding:6px 4px;color:var(--muted);text-align:right;">${r.divisor}</td>
          <td style="padding:6px 4px;color:var(--muted);text-align:right;">${money(r.rmd)}</td>
          <td style="padding:6px 4px;color:var(--muted);text-align:right;">${money(r.taxDue)}</td>
        `;
        rmdTbody.appendChild(tr);
      });
    } else {
      rmdTbody.innerHTML = `<tr><td colspan="6" style="padding:8px;color:var(--muted);text-align:center;">RMD applies to Traditional (pre-tax) accounts only.</td></tr>`;
    }

    const tbody = q('#yr-table');
    tbody.innerHTML = '';
    results.rows.forEach(r => {
      const tr = document.createElement('tr');
      tr.style.cssText = 'border-bottom:1px solid var(--border-outer);';
      tr.innerHTML = `
        <td style="padding:6px 4px;color:var(--text);">${r.age}</td>
        <td style="padding:6px 4px;color:var(--muted);text-align:right;">${r.year}</td>
        <td style="padding:6px 4px;color:var(--muted);text-align:right;">${money(r.startBal)}</td>
        <td style="padding:6px 4px;color:var(--muted);text-align:right;">${money(r.yearlyContrib)}</td>
        <td style="padding:6px 4px;color:var(--muted);text-align:right;">${money(r.yearlyMatch)}</td>
        <td style="padding:6px 4px;color:var(--muted);text-align:right;">${money(r.yearlyGrowth)}</td>
        <td style="padding:6px 4px;font-weight:600;color:var(--text);text-align:right;">${money(r.endBal)}</td>
      `;
      tbody.appendChild(tr);
    });

    status.style.color = 'var(--badge-text, #065f46)';
    status.textContent = `Projection complete: ${results.years} years to retirement at age ${results.retAge}.`;
  }

  function runAll() {
    const results = compute();
    render(results);
  }

  // Wire up all inputs
  const inputs = container.querySelectorAll('input, select');
  inputs.forEach(inp => {
    inp.addEventListener('input', runAll);
    inp.addEventListener('change', runAll);
  });

  q('#btn-copy').addEventListener('click', () => {
    const r = q('#res-nominal').textContent + ' | ' + q('#res-real').textContent;
    navigator.clipboard.writeText(r).then(() => {
      status.style.color = 'var(--badge-text, #065f46)';
      status.textContent = 'Results copied to clipboard.';
    });
  });

  q('#btn-reset').addEventListener('click', () => {
    q('#cur-age').value = '30';
    q('#ret-age').value = '65';
    q('#cur-bal').value = '25000';
    q('#mon-contrib').value = '500';
    q('#emp-match').value = '50';
    q('#emp-max').value = '6';
    q('#ann-salary').value = '75000';
    q('#contrib-freq').value = 'monthly';
    q('#ret-return').value = '7';
    q('#inf-rate').value = '2.5';
    q('#acct-type').value = 'traditional';
    q('#tax-now').value = '22';
    q('#tax-ret').value = '12';
    q('#catchup-toggle').checked = false;
    q('#catchup-amt').value = '7500';
    q('#catchup-age').value = '50';
    q('#wdr-rate').value = '4';
    q('#wdr-tax').value = '12';
    q('#conv-amt').value = '20000';
    q('#conv-yrs').value = '5';
    q('#conv-tax').value = '22';
    runAll();
    status.textContent = '';
  });

  runAll();
}
