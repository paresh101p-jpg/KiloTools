/*
 * Loan EMI Calculator — 100% client-side.
 * Calculates Equated Monthly Installment, total interest, total payable, and amortization schedule.
 * Supports prepayment/extra payments, step-up EMI, Indian numbering (lakhs/crores),
 * CSV export, shareable report link, and side-by-side loan comparison.
 * No uploads, no sign-up, everything runs locally in your browser.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

// Currency & number formatting: Indian (lakhs/crores) or International.
const CURRENCIES = {
  inr: { symbol: '\u20b9', locale: 'en-IN', fractionalDigits: 0, grouping: 'indian' },
  usd: { symbol: '$', locale: 'en-US', fractionalDigits: 2, grouping: 'international' }
};

function formatNumber(n, cfg) {
  n = n || 0;
  const intl = new Intl.NumberFormat(cfg.locale, {
    minimumFractionDigits: cfg.fractionalDigits,
    maximumFractionDigits: cfg.fractionalDigits,
    useGrouping: true
  });
  return intl.format(n);
}

function money(n, cfg) {
  return cfg.symbol + ' ' + formatNumber(n, cfg);
}

function moneyShort(n, cfg) {
  // Indian short form: lakhs/crores
  if (cfg.grouping === 'indian') {
    const abs = Math.abs(n || 0);
    const sign = n < 0 ? '-' : '';
    if (abs >= 10000000) {
      return sign + cfg.symbol + ' ' + (abs / 10000000).toFixed(2) + ' Cr';
    }
    if (abs >= 100000) {
      return sign + cfg.symbol + ' ' + (abs / 100000).toFixed(2) + ' Lakh';
    }
  }
  return money(n, cfg);
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- About -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <p style="margin:0 0 8px;color:var(--muted);font-size:0.88rem;">Loan EMI calculator · Monthly installment, total interest, total payable, amortization schedule · Prepayment, step-up EMI, lakhs/crores · 100% local, no uploads.</p>
      </section>

      <!-- Currency & Loan Inputs -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12h4m16 0l-4 4m0 0l-4-4m4 4V3"/></svg>
          Loan Details
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Currency</label>
            <select id="emi-currency" style="${selectStyle}">
              <option value="inr">Indian Rupee (\u20b9) — Lakhs/Crores</option>
              <option value="usd">US Dollar ($)</option>
            </select>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Loan Amount</label>
            <input id="emi-principal" type="number" min="1000" step="1000" value="500000" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Annual Interest Rate (%)</label>
            <input id="emi-rate" type="number" min="0" max="100" step="0.01" value="8.5" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Loan Tenure (Years)</label>
            <input id="emi-years" type="number" min="1" max="40" step="1" value="5" style="${inputStyle}" />
          </div>
        </div>
      </section>

      <!-- Prepayment / Extra Payment -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 11H5m14 0a2 2 0 012 2v2a2 2 0 01-2 2H5a2 2 0 01-2-2v-2a2 2 0 012-2m14 0V9a2 2 0 00-2-2H5a2 2 0 00-2 2v2a2 2 0 002 2zM6 8h2M16 8h2M6 16h2M16 16h2"/></svg>
          Prepayment / Extra Payment
        </h3>
        <div style="display:flex;align-items:center;gap:8px;min-width:0;">
          <input id="emi-prepay-enabled" type="checkbox" style="width:16px;height:16px;cursor:pointer;" />
          <label style="font-size:0.82rem;color:var(--muted);margin:0;cursor:pointer;">Make extra / prepayment during the loan</label>
        </div>
        <div id="emi-prepay-options" style="display:none;margin-top:10px;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">One-time Prepayment Amount</label>
            <input id="emi-prepay-amount" type="number" min="0" step="1000" value="0" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Month to Apply Prepayment</label>
            <input id="emi-prepay-month" type="number" min="1" step="1" value="12" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Extra Monthly Payment</label>
            <input id="emi-extra-monthly" type="number" min="0" step="500" value="0" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Extra Payments Start Month</label>
            <input id="emi-extra-start" type="number" min="1" step="1" value="1" style="${inputStyle}" />
          </div>
        </div>
      </section>

      <!-- Step-Up EMI -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 10V3L4 14h7v7l3-3 3 3V10z"/></svg>
          Step-Up EMI
        </h3>
        <div style="display:flex;align-items:center;gap:8px;min-width:0;">
          <input id="emi-stepup-enabled" type="checkbox" style="width:16px;height:16px;cursor:pointer;" />
          <label style="font-size:0.82rem;color:var(--muted);margin:0;cursor:pointer;">EMI increases every year (step-up)</label>
        </div>
        <div id="emi-stepup-options" style="display:none;margin-top:10px;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Step-Up % Per Year</label>
            <input id="emi-stepup-pct" type="number" min="0" max="100" step="1" value="5" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">First Year Base EMI</label>
            <div style="font-size:0.8rem;color:var(--muted);">Calculated automatically</div>
          </div>
        </div>
      </section>

      <!-- Results -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
          Results
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:14px;min-width:0;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Monthly EMI (Year 1)</div>
            <div style="font-size:1.5rem;font-weight:700;color:#10b981;" id="res-emi">\u20b90</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Total Interest</div>
            <div style="font-size:1.3rem;font-weight:700;color:#ef4444;" id="res-interest">\u20b90</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Total Payable</div>
            <div style="font-size:1.3rem;font-weight:700;" id="res-total">\u20b90</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Loan Tenure (Months)</div>
            <div style="font-size:1.3rem;font-weight:700;" id="res-months">0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Interest Saved (vs no prepay)</div>
            <div style="font-size:1.3rem;font-weight:700;color:#10b981;" id="res-interest-saved">\u20b90</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Tenure Reduced (Months)</div>
            <div style="font-size:1.3rem;font-weight:700;color:#10b981;" id="res-tenure-reduced">0</div>
          </div>
        </div>
        <p id="emi-status" style="font-size:0.8rem;color:var(--muted);margin-top:10px;min-height:1.2em;"></p>
        <div style="display:flex;gap:10px;min-width:0;">
          <button id="btn-copy" class="btn-ghost btn-sm">Copy</button>
          <button id="btn-export" class="btn-ghost btn-sm">Export CSV</button>
          <button id="btn-share" class="btn-ghost btn-sm">Share Link</button>
          <button id="btn-print" class="btn-ghost btn-sm">Print</button>
          <button id="btn-reset" class="btn-ghost btn-sm">Clear</button>
        </div>
      </section>

      <!-- Loan Comparison -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0;">
          <h3 style="margin:0;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
            <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
            Compare Two Loan Offers
          </h3>
          <button id="btn-toggle-compare" style="padding:6px 10px;font-size:0.82rem;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);cursor:pointer;">Add scenario to compare</button>
        </div>
        <div id="emi-compare-panel" style="display:none;flex-direction:column;gap:10px;min-width:0;">
          <p style="margin:0;font-size:0.8rem;color:var(--muted);">Scenario B starts from your current entries — change any field to see the difference.</p>
          <div id="emi-compare-inputs" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;">
            <div>
              <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Loan Amount</label>
              <input id="emi-principal-b" type="number" min="1000" step="1000" value="500000" style="${inputStyle}" />
            </div>
            <div>
              <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Annual Interest Rate (%)</label>
              <input id="emi-rate-b" type="number" min="0" max="100" step="0.01" value="8.5" style="${inputStyle}" />
            </div>
            <div>
              <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Loan Tenure (Years)</label>
              <input id="emi-years-b" type="number" min="1" max="40" step="1" value="5" style="${inputStyle}" />
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <input id="emi-prepay-enabled-b" type="checkbox" style="width:16px;height:16px;cursor:pointer;" />
              <span style="font-size:0.82rem;color:var(--muted);">Prepayment</span>
            </div>
            <div>
              <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">One-time Prepayment</label>
              <input id="emi-prepay-amount-b" type="number" min="0" step="1000" value="0" style="${inputStyle}" />
            </div>
            <div>
              <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Prepayment Month</label>
              <input id="emi-prepay-month-b" type="number" min="1" step="1" value="12" style="${inputStyle}" />
            </div>
            <div style="display:flex;align-items:center;gap:8px;">
              <input id="emi-stepup-enabled-b" type="checkbox" style="width:16px;height:16px;cursor:pointer;" />
              <span style="font-size:0.82rem;color:var(--muted);">Step-Up EMI</span>
            </div>
            <div>
              <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Step-Up % Per Year</label>
              <input id="emi-stepup-pct-b" type="number" min="0" max="100" step="1" value="5" style="${inputStyle}" />
            </div>
            <div>
              <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Extra Monthly Payment</label>
              <input id="emi-extra-monthly-b" type="number" min="0" step="500" value="0" style="${inputStyle}" />
            </div>
            <div>
              <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Extra Payments Start Month</label>
              <input id="emi-extra-start-b" type="number" min="1" step="1" value="1" style="${inputStyle}" />
            </div>
          </div>
          <div style="display:flex;gap:8px;min-width:0;">
            <button id="emi-compare-copy" class="btn-ghost btn-sm">Copy A → B</button>
            <button id="emi-compare-swap" class="btn-ghost btn-sm">Swap A ↔ B</button>
            <button id="emi-compare-clear" class="btn-ghost btn-sm">Clear</button>
          </div>
          <div id="emi-compare-table-wrap" style="overflow-x:auto;min-width:0;">
            <table style="width:100%;border-collapse:collapse;font-size:0.85rem;">
              <thead>
                <tr style="border-bottom:2px solid var(--border-outer);">
                  <th style="text-align:left;padding:8px 4px;color:var(--muted);">Item</th>
                  <th style="text-align:right;padding:8px 4px;color:var(--muted);">Loan A</th>
                  <th style="text-align:right;padding:8px 4px;color:var(--muted);">Loan B</th>
                  <th style="text-align:right;padding:8px 4px;color:var(--muted);">Difference</th>
                </tr>
              </thead>
              <tbody id="emi-compare-table"></tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- Amortization table -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Month-by-Month Breakdown</h3>
        <div style="overflow-x:auto;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.85rem;">
            <thead>
              <tr style="border-bottom:2px solid var(--border-outer);">
                <th style="text-align:left;padding:6px 4px;color:var(--muted);">Month</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">EMI</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Interest</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Principal</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Prepayment</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Balance</th>
              </tr>
            </thead>
            <tbody id="emi-amort-table"></tbody>
          </table>
        </div>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#emi-status');

  const prepayBox = q('#emi-prepay-options');
  const stepupBox = q('#emi-stepup-options');

  q('#emi-prepay-enabled').addEventListener('change', () => {
    prepayBox.style.display = q('#emi-prepay-enabled').checked ? 'grid' : 'none';
    runAll();
  });
  q('#emi-stepup-enabled').addEventListener('change', () => {
    stepupBox.style.display = q('#emi-stepup-enabled').checked ? 'grid' : 'none';
    runAll();
  });

  function getCurrency() {
    return CURRENCIES[q('#emi-currency').value] || CURRENCIES.inr;
  }

  // Compute base amortization without prepayments/step-up (for interest-saved baseline)
  function computeBase(principal, annualRate, years) {
    const monthlyRate = annualRate / 100 / 12;
    const months = years * 12;
    let emi;
    if (monthlyRate === 0) {
      emi = principal / months;
    } else {
      const onePlusRn = Math.pow(1 + monthlyRate, months);
      emi = principal * monthlyRate * onePlusRn / (onePlusRn - 1);
    }
    let remaining = principal;
    let totalInterest = 0;
    let totalPaid = 0;
    const monthsUsed = [];
    for (let m = 1; m <= months; m++) {
      const interest = remaining * monthlyRate;
      const principalPart = emi - interest;
      const endBalance = Math.max(remaining - principalPart, 0);
      totalInterest += interest;
      totalPaid += emi;
      monthsUsed.push(m);
      remaining = endBalance;
      if (remaining <= 0) break;
    }
    return { emi, totalInterest, totalPaid, months: monthsUsed.length };
  }

  function compute(p) {
    const principal = Number(p.principal) || 0;
    const annualRate = Number(p.annualRate) || 0;
    const years = Number(p.years) || 0;
    const currency = p.cfg;

    if (principal <= 0) {
      return { valid: false, message: 'Please enter a loan amount greater than 0.' };
    }
    if (years <= 0) {
      return { valid: false, message: 'Please enter a tenure greater than 0.' };
    }

    const monthlyRate = annualRate / 100 / 12;
    const totalMonths = years * 12;
    const prepayEnabled = p.prepayEnabled;
    const prepayAmount = p.prepayAmount || 0;
    const prepayMonth = Math.max(1, Math.min(totalMonths, p.prepayMonth || 12));
    const extraMonthly = p.extraMonthly || 0;
    const extraStart = Math.max(1, Math.min(totalMonths, p.extraStart || 1));
    const stepupEnabled = p.stepupEnabled;
    const stepupPct = p.stepupPct || 0;

    // Baseline (no prepay, no step-up, no extra) for interest saved calc
    const base = computeBase(principal, annualRate, years);

    let remaining = principal;
    let totalInterest = 0;
    let totalPaid = 0;
    let month = 0;
    const schedule = [];
    let stepupCount = 0; // number of year-boundaries crossed

    // Determine base EMI (year 1)
    let baseEmi;
    if (monthlyRate === 0) {
      baseEmi = principal / totalMonths;
    } else {
      const onePlusRn = Math.pow(1 + monthlyRate, totalMonths);
      baseEmi = principal * monthlyRate * onePlusRn / (onePlusRn - 1);
    }

    while (remaining > 0 && month < totalMonths * 2) { // safety cap
      month++;
      const yearIndex = Math.floor((month - 1) / 12); // 0-based year
      const stepupMultiplier = stepupEnabled ? Math.pow(1 + stepupPct / 100, yearIndex) : 1;
      let emi = baseEmi * stepupMultiplier;

      // If this is the final month, cap EMI to payoff amount
      const interestThisMonth = remaining * monthlyRate;
      const payoffAmount = remaining + interestThisMonth;
      if (emi > payoffAmount) emi = payoffAmount;

      // Extra monthly payment (starts from extraStart month)
      let extraPayment = 0;
      if (month >= extraStart) extraPayment = extraMonthly;

      // One-time prepayment applied at prepayMonth (before normal EMI that month)
      let prepaymentThisMonth = 0;
      if (prepayEnabled && month === prepayMonth) {
        prepaymentThisMonth = Math.min(prepayAmount, remaining);
      }

      // Apply prepayment first (reduces principal, no interest on prepaid part this month)
      remaining -= prepaymentThisMonth;

      const interest = remaining * monthlyRate;
      const principalFromEmi = emi - interest;
      const totalPrincipalPayment = principalFromEmi + extraPayment;
      const endBalance = Math.max(remaining - totalPrincipalPayment, 0);

      totalInterest += interest;
      totalPaid += emi + extraPayment + prepaymentThisMonth;

      schedule.push({
        month,
        emi,
        interest,
        principal: principalFromEmi,
        prepayment: prepaymentThisMonth + extraPayment,
        balance: endBalance
      });

      remaining = endBalance;
      if (remaining <= 0) break;
    }

    const actualMonths = schedule.length;
    const actualTotalPaid = schedule.reduce((s, r) => s + r.emi + r.prepayment, 0);
    const actualTotalInterest = schedule.reduce((s, r) => s + r.interest, 0);

    const interestSaved = Math.max(0, base.totalInterest - actualTotalInterest);
    const tenureReduced = Math.max(0, base.months - actualMonths);

    return {
      valid: true, emi: baseEmi, interest: actualTotalInterest, total: actualTotalPaid,
      months: actualMonths, schedule, message: '',
      baseTotalInterest: base.totalInterest, baseMonths: base.months,
      interestSaved, tenureReduced, currency, cfg: currency
    };
  }

  function render(r) {
    const cfg = r.cfg || getCurrency();
    if (!r.valid) {
      q('#res-emi').textContent = cfg.symbol + '--';
      q('#res-interest').textContent = cfg.symbol + '--';
      q('#res-total').textContent = cfg.symbol + '--';
      q('#res-months').textContent = '--';
      q('#res-interest-saved').textContent = cfg.symbol + '--';
      q('#res-tenure-reduced').textContent = '--';
      status.style.color = '#ef4444';
      status.textContent = r.message;
      q('#emi-amort-table').innerHTML = '';
      return;
    }

    q('#res-emi').textContent = moneyShort(r.emi, cfg);
    q('#res-interest').textContent = moneyShort(r.interest, cfg);
    q('#res-total').textContent = moneyShort(r.total, cfg);
    q('#res-months').textContent = r.months;
    q('#res-interest-saved').textContent = moneyShort(r.interestSaved, cfg);
    q('#res-tenure-reduced').textContent = r.tenureReduced;
    status.style.color = 'var(--badge-text, #065f46)';
    status.textContent = 'Monthly EMI (Year 1): ' + moneyShort(r.emi, cfg) + ' · Total interest: ' + moneyShort(r.interest, cfg) + ' · Payable over ' + r.months + ' months';

    const tbody = q('#emi-amort-table');
    tbody.innerHTML = '';
    const showRows = Math.min(r.schedule.length, 120);
    for (let i = 0; i < showRows; i++) {
      const row = r.schedule[i];
      const tr = document.createElement('tr');
      tr.style.cssText = 'border-bottom:1px solid var(--border-outer);';
      tr.innerHTML =
        '<td style="padding:6px 4px;color:var(--text);">' + row.month + '</td>' +
        '<td style="padding:6px 4px;color:var(--text);text-align:right;">' + moneyShort(row.emi, cfg) + '</td>' +
        '<td style="padding:6px 4px;color:var(--muted);text-align:right;">' + moneyShort(row.interest, cfg) + '</td>' +
        '<td style="padding:6px 4px;color:var(--text);text-align:right;">' + moneyShort(row.principal, cfg) + '</td>' +
        '<td style="padding:6px 4px;color:var(--text);text-align:right;">' + moneyShort(row.prepayment, cfg) + '</td>' +
        '<td style="padding:6px 4px;color:var(--text);text-align:right;font-weight:600;">' + moneyShort(row.balance, cfg) + '</td>';
      tbody.appendChild(tr);
    }
    if (r.schedule.length > showRows) {
      const tr = document.createElement('tr');
      tr.style.cssText = 'border-bottom:1px solid var(--border-outer);';
      tr.innerHTML = '<td colspan="6" style="padding:8px;color:var(--muted);text-align:center;">… and ' + (r.schedule.length - showRows) + ' more month' + (r.schedule.length - showRows === 1 ? '' : 's') + '</td>';
      tbody.appendChild(tr);
    }
  }

  function runAll() {
    const cfg = getCurrency();
    const p = {
      principal: Number(q('#emi-principal').value) || 0,
      annualRate: Number(q('#emi-rate').value) || 0,
      years: Number(q('#emi-years').value) || 0,
      prepayEnabled: q('#emi-prepay-enabled').checked,
      prepayAmount: Number(q('#emi-prepay-amount').value) || 0,
      prepayMonth: Number(q('#emi-prepay-month').value) || 12,
      extraMonthly: Number(q('#emi-extra-monthly').value) || 0,
      extraStart: Number(q('#emi-extra-start').value) || 1,
      stepupEnabled: q('#emi-stepup-enabled').checked,
      stepupPct: Number(q('#emi-stepup-pct').value) || 0,
      cfg
    };
    render(compute(p));
    const panel = q('#emi-compare-panel');
    if (panel && panel.style.display !== 'none') renderComparison(compute(p), computeB());
  }

  function computeB() {
    const cfg = getCurrency();
    return compute({
      principal: Number(q('#emi-principal-b').value) || 0,
      annualRate: Number(q('#emi-rate-b').value) || 0,
      years: Number(q('#emi-years-b').value) || 0,
      prepayEnabled: q('#emi-prepay-enabled-b').checked,
      prepayAmount: Number(q('#emi-prepay-amount-b').value) || 0,
      prepayMonth: Number(q('#emi-prepay-month-b').value) || 12,
      extraMonthly: Number(q('#emi-extra-monthly-b').value) || 0,
      extraStart: Number(q('#emi-extra-start-b').value) || 1,
      stepupEnabled: q('#emi-stepup-enabled-b').checked,
      stepupPct: Number(q('#emi-stepup-pct-b').value) || 0,
      cfg
    });
  }

  function renderComparison(a, b) {
    const cfg = a.cfg || getCurrency();
    const rows = [
      { key: 'emi', label: 'Monthly EMI (Year 1)', fmt: (v) => moneyShort(v, cfg) },
      { key: 'interest', label: 'Total Interest', fmt: (v) => moneyShort(v, cfg) },
      { key: 'total', label: 'Total Payable', fmt: (v) => moneyShort(v, cfg) },
      { key: 'months', label: 'Tenure (Months)', fmt: (v) => v },
      { key: 'interestSaved', label: 'Interest Saved', fmt: (v) => moneyShort(v, cfg) },
      { key: 'tenureReduced', label: 'Tenure Reduced (Months)', fmt: (v) => v }
    ];
    const num = (o, key) => o[key] || 0;
    const tbody = q('#emi-compare-table');
    tbody.innerHTML = rows.map((r) => {
      const diff = num(b, r.key) - num(a, r.key);
      const fmtV = (o) => r.fmt(o[r.key]);
      return `<tr style="border-bottom:1px solid var(--border-outer);">
        <td style="padding:6px 4px;color:var(--text);">${r.label}</td>
        <td style="padding:6px 4px;color:var(--muted);text-align:right;">${fmtV(a)}</td>
        <td style="padding:6px 4px;color:var(--muted);text-align:right;">${fmtV(b)}</td>
        <td style="padding:6px 4px;color:var(--muted);text-align:right;font-weight:700;">${diff >= 0 ? '+' : '−'}${r.fmt(Math.abs(diff))}</td>
      </tr>`;
    }).join('');
  }

  const inputs = container.querySelectorAll('input, select');
  inputs.forEach((inp) => {
    inp.addEventListener('input', runAll);
    inp.addEventListener('change', runAll);
  });

  // Comparison controls
  q('#btn-toggle-compare').addEventListener('click', () => {
    const panel = q('#emi-compare-panel');
    const showing = panel.style.display !== 'none';
    panel.style.display = showing ? 'none' : 'flex';
    q('#btn-toggle-compare').textContent = showing ? 'Add scenario to compare' : 'Hide comparison';
    if (!showing) runAll();
  });

  q('#emi-compare-copy').addEventListener('click', () => {
    const pairs = [['principal', 'principal'], ['rate', 'rate'], ['years', 'years'],
                   ['prepay-amount', 'prepay-amount'], ['prepay-month', 'prepay-month'],
                   ['extra-monthly', 'extra-monthly'], ['extra-start', 'extra-start'],
                   ['stepup-pct', 'stepup-pct']];
    pairs.forEach(([a, b]) => { q('#emi-' + b + '-b').value = q('#emi-' + a).value; });
    q('#emi-prepay-enabled-b').checked = q('#emi-prepay-enabled').checked;
    q('#emi-stepup-enabled-b').checked = q('#emi-stepup-enabled').checked;
    runAll();
  });

  q('#emi-compare-swap').addEventListener('click', () => {
    const fields = ['principal', 'rate', 'years', 'prepay-amount', 'prepay-month', 'extra-monthly', 'extra-start', 'stepup-pct'];
    fields.forEach((f) => {
      const ea = q('#emi-' + f), eb = q('#emi-' + f + '-b');
      const t = ea.value; ea.value = eb.value; eb.value = t;
    });
    const ca = q('#emi-prepay-enabled').checked, cb = q('#emi-prepay-enabled-b').checked;
    q('#emi-prepay-enabled').checked = cb; q('#emi-prepay-enabled-b').checked = ca;
    const sa = q('#emi-stepup-enabled').checked, sb = q('#emi-stepup-enabled-b').checked;
    q('#emi-stepup-enabled').checked = sb; q('#emi-stepup-enabled-b').checked = sa;
    runAll();
  });

  q('#emi-compare-clear').addEventListener('click', () => {
    q('#emi-principal-b').value = '500000';
    q('#emi-rate-b').value = '8.5';
    q('#emi-years-b').value = '5';
    q('#emi-prepay-enabled-b').checked = false;
    q('#emi-prepay-amount-b').value = '0';
    q('#emi-prepay-month-b').value = '12';
    q('#emi-extra-monthly-b').value = '0';
    q('#emi-extra-start-b').value = '1';
    q('#emi-stepup-enabled-b').checked = false;
    q('#emi-stepup-pct-b').value = '5';
    runAll();
  });

  // Export CSV
  q('#btn-export').addEventListener('click', () => {
    const r = compute({
      principal: Number(q('#emi-principal').value) || 0,
      annualRate: Number(q('#emi-rate').value) || 0,
      years: Number(q('#emi-years').value) || 0,
      prepayEnabled: q('#emi-prepay-enabled').checked,
      prepayAmount: Number(q('#emi-prepay-amount').value) || 0,
      prepayMonth: Number(q('#emi-prepay-month').value) || 12,
      extraMonthly: Number(q('#emi-extra-monthly').value) || 0,
      extraStart: Number(q('#emi-extra-start').value) || 1,
      stepupEnabled: q('#emi-stepup-enabled').checked,
      stepupPct: Number(q('#emi-stepup-pct').value) || 0,
      cfg: getCurrency()
    });
    if (!r.valid) return;
    const cfg = r.cfg;
    let csv = 'Month,EMI,Interest,Principal,Prepayment,Balance\n';
    for (const row of r.schedule) {
      csv += row.month + ',' +
        Number(row.emi.toFixed(2)) + ',' +
        Number(row.interest.toFixed(2)) + ',' +
        Number(row.principal.toFixed(2)) + ',' +
        Number(row.prepayment.toFixed(2)) + ',' +
        Number(row.balance.toFixed(2)) + '\n';
    }
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'emi-amortization-schedule.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    status.style.color = 'var(--badge-text, #065f46)';
    status.textContent = 'Amortization schedule exported to CSV.';
  });

  // Share link: encode inputs into URL hash
  q('#btn-share').addEventListener('click', () => {
    const p = {
      principal: Number(q('#emi-principal').value) || 0,
      rate: Number(q('#emi-rate').value) || 0,
      years: Number(q('#emi-years').value) || 0,
      currency: q('#emi-currency').value,
      prepay: q('#emi-prepay-enabled').checked ? 1 : 0,
      prepayAmt: Number(q('#emi-prepay-amount').value) || 0,
      prepayMonth: Number(q('#emi-prepay-month').value) || 12,
      extra: Number(q('#emi-extra-monthly').value) || 0,
      extraStart: Number(q('#emi-extra-start').value) || 1,
      stepup: q('#emi-stepup-enabled').checked ? 1 : 0,
      stepupPct: Number(q('#emi-stepup-pct').value) || 0
    };
    const hash = '#emi=' + btoa(JSON.stringify(p));
    const shareUrl = location.origin + location.pathname + hash;
    navigator.clipboard.writeText(shareUrl).then(() => {
      status.style.color = 'var(--badge-text, #065f46)';
      status.textContent = 'Shareable report link copied to clipboard.';
    });
  });

  // Read share hash on load
  try {
    const m = location.hash.match(/#emi=([^#]*)/);
    if (m) {
      const p = JSON.parse(atob(m[1]));
      q('#emi-principal').value = p.principal || '';
      q('#emi-rate').value = p.rate || '';
      q('#emi-years').value = p.years || '';
      if (p.currency) q('#emi-currency').value = p.currency;
      q('#emi-prepay-enabled').checked = p.prepay === 1;
      prepayBox.style.display = p.prepay === 1 ? 'grid' : 'none';
      q('#emi-prepay-amount').value = p.prepayAmt || '';
      q('#emi-prepay-month').value = p.prepayMonth || '';
      q('#emi-extra-monthly').value = p.extra || '';
      q('#emi-extra-start').value = p.extraStart || '';
      q('#emi-stepup-enabled').checked = p.stepup === 1;
      stepupBox.style.display = p.stepup === 1 ? 'grid' : 'none';
      q('#emi-stepup-pct').value = p.stepupPct || '';
    }
  } catch (e) {
    // ignore bad hash
  }

  q('#btn-copy').addEventListener('click', () => {
    const r = compute({
      principal: Number(q('#emi-principal').value) || 0,
      annualRate: Number(q('#emi-rate').value) || 0,
      years: Number(q('#emi-years').value) || 0,
      prepayEnabled: q('#emi-prepay-enabled').checked,
      prepayAmount: Number(q('#emi-prepay-amount').value) || 0,
      prepayMonth: Number(q('#emi-prepay-month').value) || 12,
      extraMonthly: Number(q('#emi-extra-monthly').value) || 0,
      extraStart: Number(q('#emi-extra-start').value) || 1,
      stepupEnabled: q('#emi-stepup-enabled').checked,
      stepupPct: Number(q('#emi-stepup-pct').value) || 0,
      cfg: getCurrency()
    });
    if (!r.valid) return;
    const cfg = r.cfg;
    const txt = `Loan EMI: ${moneyShort(r.emi, cfg)} | Total Interest: ${moneyShort(r.interest, cfg)} | Total Payable: ${moneyShort(r.total, cfg)} | Months: ${r.months} | Interest Saved: ${moneyShort(r.interestSaved, cfg)} | Tenure Reduced: ${r.tenureReduced} months`;
    navigator.clipboard.writeText(txt).then(() => {
      status.style.color = 'var(--badge-text, #065f46)';
      status.textContent = 'Result copied to clipboard.';
    });
  });

  q('#btn-print').addEventListener('click', () => {
    window.print();
  });

  q('#btn-reset').addEventListener('click', () => {
    q('#emi-currency').value = 'inr';
    q('#emi-principal').value = '500000';
    q('#emi-rate').value = '8.5';
    q('#emi-years').value = '5';
    q('#emi-prepay-enabled').checked = false;
    prepayBox.style.display = 'none';
    q('#emi-prepay-amount').value = '0';
    q('#emi-prepay-month').value = '12';
    q('#emi-extra-monthly').value = '0';
    q('#emi-extra-start').value = '1';
    q('#emi-stepup-enabled').checked = false;
    stepupBox.style.display = 'none';
    q('#emi-stepup-pct').value = '5';
    runAll();
    status.textContent = '';
  });

  runAll();
}
