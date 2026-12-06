/*
 * US Hourly to Salary & Overtime Calculator — 100% client-side.
 * Convert hourly wage to annual salary with 1.5x overtime and federal bracket estimates.
 * No uploads, no sign-up, everything runs locally in your browser.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

const FED_BRACKETS_2026_SINGLE = [
  { max: 11925, rate: 0.10 },
  { max: 48475, rate: 0.12 },
  { max: 103350, rate: 0.22 },
  { max: 197300, rate: 0.24 },
  { max: 250525, rate: 0.32 },
  { max: 626350, rate: 0.35 },
  { max: Infinity, rate: 0.37 }
];

function money(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n || 0);
}

function fedTax(taxable) {
  let tax = 0;
  let prev = 0;
  for (const b of FED_BRACKETS_2026_SINGLE) {
    if (taxable <= prev) break;
    const amt = Math.min(taxable, b.max) - prev;
    tax += amt * b.rate;
    prev = b.max;
  }
  return tax;
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- Hourly inputs -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          Hourly Wage
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Hourly Rate ($/hr)</label>
            <input id="hr-rate" type="number" min="0" step="0.01" value="25" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Regular Hours / Week</label>
            <input id="hr-weeks" type="number" min="0" max="168" step="0.5" value="40" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Overtime Hours / Week</label>
            <input id="hr-ot" type="number" min="0" max="168" step="0.5" value="0" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Weeks / Year</label>
            <input id="hr-wks-yr" type="number" min="0" max="52" step="1" value="52" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Pay Frequency</label>
            <select id="hr-freq" style="${inputStyle}">
              <option value="weekly">Weekly (52)</option>
              <option value="biweekly">Bi-weekly (26)</option>
              <option value="semimonthly">Semi-monthly (24)</option>
              <option value="monthly">Monthly (12)</option>
            </select>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Paid Time Off (days/yr)</label>
            <input id="hr-pto" type="number" min="0" max="365" step="1" value="10" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">State</label>
            <select id="hr-state" style="${inputStyle}">
              <option value="">None — federal only</option>
              <option value="CA">California (13.3%)</option>
              <option value="NY">New York (10.9%)</option>
              <option value="TX">Texas (0%)</option>
              <option value="FL">Florida (0%)</option>
              <option value="WA">Washington (0%)</option>
              <option value="IL">Illinois (4.95%)</option>
              <option value="GA">Georgia (5.75%)</option>
            </select>
          </div>
        </div>
      </section>

      <!-- Overtime rules -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 12 14 8 18"/><line x1="6" y1="6" x2="18" y2="6"/></svg>
          Overtime Rules
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Overtime Multiplier</label>
            <select id="ot-mult" style="${inputStyle}">
              <option value="1.5">1.5x (Time and a half — US standard)</option>
              <option value="2.0">2.0x (Double time)</option>
              <option value="1.0">1.0x (No premium)</option>
            </select>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">OT Threshold (hrs/week)</label>
            <input id="ot-thresh" type="number" min="0" max="168" step="0.5" value="40" style="${inputStyle}" /><small style="color:var(--muted);">US FLSA standard: 40</small>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Filing Status</label>
            <select id="filing-status" style="${inputStyle}">
              <option value="single">Single</option>
              <option value="married">Married Filing Jointly</option>
            </select>
          </div>
        </div>
      </section>

      <!-- Additional pay & deductions -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8l-7 7 3-3 7 7-7 7M12 12h7v7H12z"/></svg>
          Bonus, Commission & Deductions
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Annual Bonus ($)</label>
            <input id="hr-bonus" type="number" min="0" step="100" value="0" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Annual Commission ($)</label>
            <input id="hr-commission" type="number" min="0" step="100" value="0" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">401(k) Contribution (%)</label>
            <input id="hr-k401" type="number" min="0" max="100" step="1" value="0" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Health Insurance ($/month)</label>
            <input id="hr-health" type="number" min="0" step="10" value="0" style="${inputStyle}" />
          </div>
        </div>
      </section>

      <!-- Results -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l3 3 9-9"/></svg>
          Annual Breakdown
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;margin-bottom:14px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Regular Pay</div>
            <div style="font-size:1.3rem;font-weight:700;" id="res-regular">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Overtime Pay</div>
            <div style="font-size:1.3rem;font-weight:700;color:#10b981;" id="res-ot">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Gross Annual Pay</div>
            <div style="font-size:1.3rem;font-weight:700;" id="res-gross">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Est. Federal Tax</div>
            <div style="font-size:1.3rem;font-weight:700;color:#ef4444;" id="res-tax">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Est. Net Pay</div>
            <div style="font-size:1.3rem;font-weight:700;color:#059669;" id="res-net">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">State Tax</div>
            <div style="font-size:1.3rem;font-weight:700;color:#ef4444;" id="res-state-tax">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Net After Deductions</div>
            <div style="font-size:1.3rem;font-weight:700;color:#059669;" id="res-net-deduct">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Paycheck (per <span id="freq-label">pay period</span>)</div>
            <div style="font-size:1.3rem;font-weight:700;color:#10b981;" id="res-paycheck">$0</div>
          </div>
        </div>
        <div style="display:flex;gap:10px;min-width:0;">
          <button id="btn-copy" class="btn-ghost btn-sm">Copy Results</button>
          <button id="btn-reset" class="btn-ghost btn-sm">Clear</button>
        </div>
        <p id="inv-status" style="font-size:0.8rem;color:var(--muted);margin-top:10px;min-height:1.2em;"></p>
      </section>

      <!-- Weekly breakdown table -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Weekly Breakdown</h3>
        <div style="overflow-x:auto;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.85rem;">
            <thead>
              <tr style="border-bottom:2px solid var(--border-outer);">
                <th style="text-align:left;padding:8px 4px;color:var(--muted);">Item</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">Per Week</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">Per Year</th>
              </tr>
            </thead>
            <tbody id="wk-table"></tbody>
          </table>
        </div>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#inv-status');

  function compute() {
    const rate = Number(q('#hr-rate').value) || 0;
    const regHours = Number(q('#hr-weeks').value) || 0;
    const otHours = Number(q('#hr-ot').value) || 0;
    const wksYr = Number(q('#hr-wks-yr').value) || 52;
    const otMult = Number(q('#ot-mult').value) || 1.5;
    const otThresh = Number(q('#ot-thresh').value) || 40;
    const filing = q('#filing-status').value;
    const state = q('#hr-state').value;
    const ptoDays = Number(q('#hr-pto').value) || 0;
    const freq = q('#hr-freq').value;
    const bonus = Number(q('#hr-bonus').value) || 0;
    const commission = Number(q('#hr-commission').value) || 0;
    const k401Pct = Number(q('#hr-k401').value) || 0;
    const healthMonthly = Number(q('#hr-health').value) || 0;

    const freqMap = { weekly: 52, biweekly: 26, semimonthly: 24, monthly: 12 };
    const payPeriods = freqMap[freq] || 52;

    // PTO reduces paid working weeks (assume 5 workdays per week)
    const ptoWeeks = ptoDays / 5;
    const paidWeeks = Math.max(0, wksYr - ptoWeeks);

    const regHoursEffective = Math.min(regHours, otThresh);
    const otHoursEffective = Math.max(0, regHours - otThresh) + otHours;

    const regWeekly = regHoursEffective * rate;
    const otWeekly = otHoursEffective * rate * otMult;
    const weeklyGross = regWeekly + otWeekly;
    const annualGross = weeklyGross * paidWeeks + bonus + commission;

    // Standard deduction 2026 (estimated): single $15,000, married $30,000
    const stdDeduction = filing === 'married' ? 30000 : 15000;
    const taxable = Math.max(0, annualGross - stdDeduction);
    const federalTax = fedTax(taxable);

    // State tax (flat approximate rate on gross)
    const STATE_RATES = { CA: 0.133, NY: 0.109, TX: 0, FL: 0, WA: 0, IL: 0.0495, GA: 0.0575 };
    const stateRate = STATE_RATES[state] || 0;
    const stateTax = annualGross * stateRate;

    // Deductions: pre-tax 401(k) reduces taxable; health is post-tax
    const k401Amount = annualGross * (k401Pct / 100);
    const healthAnnual = healthMonthly * 12;
    const totalDeductions = k401Amount + healthAnnual;
    const netAfterDeduct = annualGross - federalTax - stateTax - totalDeductions;

    // Paycheck per period (net after deductions)
    const paycheckPerPeriod = netAfterDeduct / payPeriods;

    return {
      regWeekly, otWeekly, weeklyGross, annualGross,
      federalTax, netPay: annualGross - federalTax, taxable, stdDeduction,
      regHoursEffective, otHoursEffective, stateTax, k401Amount, healthAnnual,
      totalDeductions, netAfterDeduct, paycheckPerPeriod, payPeriods, freq
    };
  }

  function render(r) {
    if (!r) return;

    q('#res-regular').textContent = money(r.regWeekly * 52);
    q('#res-ot').textContent = money(r.otWeekly * 52);
    q('#res-gross').textContent = money(r.annualGross);
    q('#res-tax').textContent = money(r.federalTax);
    q('#res-net').textContent = money(r.netPay);
    q('#res-state-tax').textContent = money(r.stateTax);
    q('#res-net-deduct').textContent = money(r.netAfterDeduct);
    q('#res-paycheck').textContent = money(r.paycheckPerPeriod);
    q('#freq-label').textContent = r.freq === 'weekly' ? 'week' : r.freq === 'biweekly' ? '2 weeks' : r.freq === 'semimonthly' ? 'half month' : 'month';

    const tbody = q('#wk-table');
    tbody.innerHTML = `
      <tr style="border-bottom:1px solid var(--border-outer);"><td style="padding:6px 4px;color:var(--text);">Regular Pay</td><td style="padding:6px 4px;color:var(--muted);text-align:right;">${money(r.regWeekly)}</td><td style="padding:6px 4px;color:var(--muted);text-align:right;">${money(r.regWeekly * 52)}</td></tr>
      <tr style="border-bottom:1px solid var(--border-outer);"><td style="padding:6px 4px;color:var(--text);">Overtime Pay</td><td style="padding:6px 4px;color:var(--muted);text-align:right;">${money(r.otWeekly)}</td><td style="padding:6px 4px;color:var(--muted);text-align:right;">${money(r.otWeekly * 52)}</td></tr>
      <tr style="border-bottom:1px solid var(--border-outer);"><td style="padding:6px 4px;font-weight:600;color:var(--text);">Gross Weekly / Yearly</td><td style="padding:6px 4px;font-weight:600;color:var(--text);text-align:right;">${money(r.weeklyGross)}</td><td style="padding:6px 4px;font-weight:600;color:var(--text);text-align:right;">${money(r.annualGross)}</td></tr>
      <tr style="border-bottom:1px solid var(--border-outer);"><td style="padding:6px 4px;color:var(--muted);">Standard Deduction (${q('#filing-status').value === 'married' ? 'Married' : 'Single'})</td><td style="padding:6px 4px;color:var(--muted);text-align:right;">-</td><td style="padding:6px 4px;color:var(--muted);text-align:right;">-${money(r.stdDeduction)}</td></tr>
      <tr style="border-bottom:1px solid var(--border-outer);"><td style="padding:6px 4px;color:var(--muted);">Taxable Income</td><td style="padding:6px 4px;color:var(--muted);text-align:right;">-</td><td style="padding:6px 4px;color:var(--muted);text-align:right;">${money(r.taxable)}</td></tr>
      <tr style="border-bottom:1px solid var(--border-outer);"><td style="padding:6px 4px;color:#ef4444;">Est. Federal Tax</td><td style="padding:6px 4px;color:#ef4444;text-align:right;">-${money(r.federalTax / 52)}</td><td style="padding:6px 4px;color:#ef4444;text-align:right;">-${money(r.federalTax)}</td></tr>
      <tr><td style="padding:6px 4px;font-weight:700;color:var(--text);">Net Pay</td><td style="padding:6px 4px;font-weight:700;color:#059669;text-align:right;">${money(r.netPay / 52)}</td><td style="padding:6px 4px;font-weight:700;color:#059669;text-align:right;">${money(r.netPay)}</td></tr>
      <tr style="border-bottom:1px solid var(--border-outer);"><td style="padding:6px 4px;color:#ef4444;">State Tax (${q('#hr-state').options[q('#hr-state').selectedIndex].text.split('(')[0].trim() || 'None'})</td><td style="padding:6px 4px;color:#ef4444;text-align:right;">-${money(r.stateTax / 52)}</td><td style="padding:6px 4px;color:#ef4444;text-align:right;">-${money(r.stateTax)}</td></tr>
      <tr style="border-bottom:1px solid var(--border-outer);"><td style="padding:6px 4px;color:var(--muted);">401(k) (${q('#hr-k401').value}%) + Health Insurance</td><td style="padding:6px 4px;color:var(--muted);text-align:right;">-${money((r.k401Amount + r.healthAnnual) / 52)}</td><td style="padding:6px 4px;color:var(--muted);text-align:right;">-${money(r.totalDeductions)}</td></tr>
      <tr><td style="padding:6px 4px;font-weight:700;color:var(--text);">Net After All Deductions</td><td style="padding:6px 4px;font-weight:700;color:#059669;text-align:right;">${money(r.netAfterDeduct / 52)}</td><td style="padding:6px 4px;font-weight:700;color:#059669;text-align:right;">${money(r.netAfterDeduct)}</td></tr>
    `;

    status.style.color = 'var(--badge-text, #065f46)';
    status.textContent = 'Complete: gross ' + money(r.annualGross) + ' · federal tax ' + money(r.federalTax) + ' · state tax ' + money(r.stateTax) + ' · net after deductions ' + money(r.netAfterDeduct) + ' · ' + r.payPeriods + ' pay periods of ' + money(r.paycheckPerPeriod) + '.';
  }

  function runAll() {
    const r = compute();
    render(r);
  }

  const inputs = container.querySelectorAll('input, select');
  inputs.forEach(inp => {
    inp.addEventListener('input', runAll);
    inp.addEventListener('change', runAll);
  });

  q('#btn-copy').addEventListener('click', () => {
    const txt = `Gross: ${q('#res-gross').textContent} | Federal Tax: ${q('#res-tax').textContent} | State Tax: ${q('#res-state-tax').textContent} | Net: ${q('#res-net').textContent} | Net After Deductions: ${q('#res-net-deduct').textContent} | Paycheck: ${q('#res-paycheck').textContent}`;
    navigator.clipboard.writeText(txt).then(() => {
      status.style.color = 'var(--badge-text, #065f46)';
      status.textContent = 'Results copied to clipboard.';
    });
  });

  q('#btn-reset').addEventListener('click', () => {
    q('#hr-rate').value = '25';
    q('#hr-weeks').value = '40';
    q('#hr-ot').value = '0';
    q('#hr-wks-yr').value = '52';
    q('#hr-freq').value = 'weekly';
    q('#hr-pto').value = '10';
    q('#hr-state').value = '';
    q('#ot-mult').value = '1.5';
    q('#ot-thresh').value = '40';
    q('#filing-status').value = 'single';
    q('#hr-bonus').value = '0';
    q('#hr-commission').value = '0';
    q('#hr-k401').value = '0';
    q('#hr-health').value = '0';
    runAll();
    status.textContent = '';
  });

  runAll();
}
