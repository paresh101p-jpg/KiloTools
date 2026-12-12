/*
 * Mortgage Calculator — 100% client-side, original Tools Maya build.
 * Monthly home-loan payment with down payment, term, interest rate, PMI,
 * property tax, home insurance, HOA and optional extra payment.
 * Plus: bi-weekly acceleration, affordability calculator, rent-vs-buy,
 * DTI ratio analyzer and refinance break-even analysis.
 * No uploads, no sign-up — everything runs locally in your browser.
 */

const inputStyle =
  'width:100%;padding:9px;margin-top:5px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing:border-box;';

const cardStyle =
  'display:grid;gap:8px;padding:12px;border:1px solid var(--border-outer);border-radius:10px;min-width:0;background:var(--bg);';

const statStyle =
  'display:grid;gap:7px;padding:11px;border:1px solid var(--border-outer);border-radius:10px;min-width:0;background:var(--bg);';

const CURRENCIES = [
  { code: 'USD', symbol: '$', locale: 'en-US' },
  { code: 'INR', symbol: '₹', locale: 'en-IN' },
  { code: 'EUR', symbol: '€', locale: 'de-DE' },
  { code: 'GBP', symbol: '£', locale: 'en-GB' },
  { code: 'CAD', symbol: 'C$', locale: 'en-CA' },
  { code: 'AUD', symbol: 'A$', locale: 'en-AU' }
];

const TERM_OPTS = [
  { value: '360', label: '30 years' },
  { value: '240', label: '20 years' },
  { value: '180', label: '15 years' },
  { value: '120', label: '10 years' }
];

function fmtCur(n, code) {
  const c = CURRENCIES.find((x) => x.code === code) || CURRENCIES[0];
  return new Intl.NumberFormat(c.locale, {
    style: 'currency',
    currency: c.code,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(Math.max(0, Number(n) || 0));
}

function fmtNum(n) {
  return (Math.max(0, Number(n) || 0)).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function monthlyPayment(principal, annualRate, months) {
  if (!(principal > 0) || !(months > 0)) return 0;
  const r = Math.max(0, annualRate) / 100 / 12;
  if (r === 0) return principal / months;
  const growth = Math.pow(1 + r, months);
  return (principal * r * growth) / (growth - 1);
}

function buildModel(inputs, currency) {
  const price = Math.max(0, Number(inputs.price) || 0);
  const down = Math.min(price, Math.max(0, Number(inputs.down) || 0));
  const principal = Math.max(0, price - down);
  const annualRate = Math.max(0, Number(inputs.rate) || 0);
  const term = Math.max(12, Math.round(Number(inputs.term) || 360));
  const taxYr = Math.max(0, Number(inputs.tax) || 0);
  const insYr = Math.max(0, Number(inputs.ins) || 0);
  const hoaMo = Math.max(0, Number(inputs.hoa) || 0);
  const extraMo = Math.max(0, Number(inputs.extraMo) || 0);
  const extraYr = Math.max(0, Number(inputs.extraYr) || 0);
  const pmiRate = Math.max(0, Number(inputs.pmiRate) || 0);
  const income = Math.max(0, Number(inputs.income) || 0);
  const otherDebts = Math.max(0, Number(inputs.otherDebts) || 0);
  const isBiweekly = inputs.frequency === 'biweekly';

  const r = annualRate / 100 / 12;
  const pi = monthlyPayment(principal, annualRate, term);
  const taxMo = taxYr / 12;
  const insMo = insYr / 12;
  const biweeklyExtra = isBiweekly ? pi / 12 : 0;

  const pmiThreshold = price * 0.8;
  const pmiMonthly = principal * (pmiRate / 100) / 12;
  const pmiApplies = principal > 0 && down < price * 0.2 && pmiMonthly > 0;

  const rows = [];
  let bal = principal;
  let totalInterest = 0;
  let totalPmi = 0;
  let totalExtra = 0;
  let pmiDropMonth = null;
  let months = 0;
  const start = new Date();
  start.setDate(1);
  start.setHours(0, 0, 0, 0);

  while (bal > 0.005 && months < 1200) {
    months += 1;
    const interest = bal * r;
    const extra = extraMo + biweeklyExtra + (months % 12 === 0 ? extraYr : 0);
    const pmi = pmiApplies && bal > pmiThreshold ? pmiMonthly : 0;
    const scheduledPrincipal = Math.max(0, pi - interest);
    const towardPrincipal = Math.min(bal, scheduledPrincipal + extra);
    const extraApplied = Math.max(0, towardPrincipal - scheduledPrincipal);
    const payment = towardPrincipal + interest;

    bal = Math.max(0, bal - towardPrincipal);
    totalInterest += interest;
    totalPmi += pmi;
    totalExtra += extraApplied;

    if (pmiApplies && pmiDropMonth === null && bal <= pmiThreshold) pmiDropMonth = months;

    const d = new Date(start);
    d.setMonth(start.getMonth() + months - 1);
    rows.push({
      m: months,
      date: d,
      payment,
      extra: extraApplied,
      principal: towardPrincipal,
      interest,
      pmi,
      balance: bal,
      cumInterest: totalInterest
    });

    if (bal <= 0.005) break;
  }

  const escrowMo = taxMo + insMo + hoaMo;
  const firstPmi = pmiApplies ? pmiMonthly : 0;
  const monthlyOutflow = pi + escrowMo + firstPmi + extraMo + biweeklyExtra;

  const baseInterest = pi * term - principal;
  const interestSaved = Math.max(0, baseInterest - totalInterest);
  const monthsSaved = Math.max(0, term - months);

  const payoffDate = new Date(start);
  payoffDate.setMonth(start.getMonth() + Math.max(0, months - 1));

  const totalEscrow = escrowMo * months;
  const totalCost = principal + totalInterest + totalPmi + totalEscrow;

  const housingPct = income > 0 ? ((monthlyOutflow * 12) / income) * 100 : null;

  const years = [];
  rows.forEach((row) => {
    const idx = Math.ceil(row.m / 12) - 1;
    if (!years[idx]) {
      years[idx] = { year: idx + 1, payment: 0, extra: 0, principal: 0, interest: 0, pmi: 0, balance: 0, cumInterest: 0 };
    }
    const y = years[idx];
    y.payment += row.payment;
    y.extra += row.extra;
    y.principal += row.principal;
    y.interest += row.interest;
    y.pmi += row.pmi;
    y.balance = row.balance;
    y.cumInterest = row.cumInterest;
  });

  const comparison = TERM_OPTS.map((t) => {
    const p = monthlyPayment(principal, annualRate, Number(t.value));
    return { term: Number(t.value), payment: p, interest: Math.max(0, p * Number(t.value) - principal), selected: Number(t.value) === term };
  });

  // ----- Affordability: max home price from income -----
  // Convention: housing <= 28% of gross monthly income; total DTI <= 36%.
  const incomeMo = income / 12;
  const maxHousingByIncome = incomeMo * 0.28;
  const maxTotalByIncome = incomeMo * 0.36;
  let maxPrice = 0;
  if (incomeMo > 0 && annualRate > 0 && term > 0) {
    // Solve: pi + taxMo + insMo + hoaMo <= maxHousingByIncome
    // pi = monthlyPayment(price * 0.8, rate, term)  (assume 20% down for affordability)
    // Approximate via iteration.
    const r = annualRate / 100 / 12;
    const monthsT = term;
    let lo = 0, hi = incomeMo * 600;
    for (let i = 0; i < 60; i++) {
      const mid = (lo + hi) / 2;
      const p = monthlyPayment(mid * 0.8, annualRate, monthsT);
      const esc = taxYr / 12 + insYr / 12 + hoaMo;
      if (p + esc <= maxHousingByIncome) lo = mid; else hi = mid;
    }
    maxPrice = lo;
  }

  // ----- Rent vs Buy -----
  const rentMo = Math.max(0, Number(inputs.rentMo) || 0);
  const rentIncrease = Math.max(0, Number(inputs.rentIncrease) || 3) / 100;
  const homeAppreciation = Math.max(0, Number(inputs.homeAppreciation) || 3) / 100;
  const buyVsRentYears = Math.max(1, Math.round(Number(inputs.buyVsRentYears) || 5));
  let rentTotal = 0;
  let rentBal = 0;
  for (let y = 0; y < buyVsRentYears; y++) {
    rentTotal += rentMo * 12 * Math.pow(1 + rentIncrease, y);
  }
  // Rough equity after N years of buying (balance remaining).
  let buyBalAfterN = principal;
  let buyBalTmp = principal;
  for (let m = 1; m <= buyVsRentYears * 12 && buyBalTmp > 0.005; m++) {
    const interest = buyBalTmp * r;
    const extra = extraMo + biweeklyExtra + (m % 12 === 0 ? extraYr : 0);
    const sched = Math.max(0, pi - interest);
    const toward = Math.min(buyBalTmp, sched + extra);
    buyBalTmp = Math.max(0, buyBalTmp - toward);
    buyBalAfterN = buyBalTmp;
  }
  const equityAfterN = Math.max(0, price * Math.pow(1 + homeAppreciation, buyVsRentYears) - buyBalAfterN);
  const buyCostN = totalInterest * (buyVsRentYears / Math.max(months, 1)) + escrowMo * buyVsRentYears * 12 + (pmiApplies ? pmiMonthly * buyVsRentYears * 12 : 0);

  // ----- DTI -----
  const front = incomeMo > 0 ? ((monthlyOutflow / incomeMo) * 100) : null;
  const back = incomeMo > 0 ? (((monthlyOutflow + otherDebts) / incomeMo) * 100) : null;

  // ----- Refinance break-even -----
  // computed separately from inputs.refiRate / inputs.refiTerm / inputs.refiCosts

  return {
    price, down, downPct: price > 0 ? (down / price) * 100 : 0, principal, annualRate, term,
    taxYr, insYr, hoaMo, extraMo, extraYr, pmiRate, income, otherDebts,
    isBiweekly, currency,
    pi, taxMo, insMo, escrowMo, firstPmi, monthlyOutflow,
    rows, years, months, payoffDate, totalInterest, totalPmi, totalExtra, totalEscrow, totalCost,
    baseInterest, interestSaved, monthsSaved, pmiApplies, pmiDropMonth, pmiThreshold, housingPct,
    comparison, maxPrice, maxHousingByIncome, maxTotalByIncome,
    rentMo, rentIncrease, homeAppreciation, buyVsRentYears, rentTotal, equityAfterN, buyCostN,
    front, back
  };
}

function refiBreakEven(model, refiRate, refiTerm, refiCosts) {
  const rate = Math.max(0, Number(refiRate) || 0);
  const term = Math.max(12, Math.round(Number(refiTerm) || 360));
  const costs = Math.max(0, Number(refiCosts) || 0);
  const newPi = monthlyPayment(model.principal, rate, term);
  const savings = model.pi - newPi;
  if (savings <= 0) return { newPi, savings: 0, months: null, never: true };
  const months = costs / savings;
  return { newPi, savings, months, never: false };
}

export function mount(container) {
  const savedCur = localStorage.getItem('mortgage-calculator-currency') || 'USD';
  let currency = savedCur;
  let model = null;
  let refiInputs = { rate: '5.5', term: '360', costs: '5000' };
  let rentInputs = { rentMo: '0', rentIncrease: '3', homeAppreciation: '3', buyVsRentYears: '5' };

  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">

      <!-- Currency + mode -->
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;min-width:0;">
        <strong style="font-size:0.82rem;color:var(--muted);">Currency</strong>
        <select id="mc-currency" style="${inputStyle}min-width:90px;">
          ${CURRENCIES.map((c) => `<option value="${c.code}" ${c.code === savedCur ? 'selected' : ''}>${c.code} ${c.symbol}</option>`).join('')}
        </select>
        <span style="font-size:0.74rem;color:var(--muted);">100% local · no sign-up</span>
      </div>

      <!-- Loan inputs -->
      <div style="${cardStyle}">
        <strong style="font-size:0.86rem;">Loan</strong>
        <label style="font-size:0.8rem;">Home price
          <input id="mc-price" type="number" value="400000" min="0" step="5000" style="${inputStyle}" />
        </label>
        <label style="font-size:0.8rem;">Down payment
          <input id="mc-down" type="number" value="80000" min="0" step="1000" style="${inputStyle}" />
        </label>
        <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));">
          <label style="font-size:0.8rem;">Rate (%/yr)
            <input id="mc-rate" type="number" value="6.5" min="0" max="20" step="0.05" style="${inputStyle}" />
          </label>
          <label style="font-size:0.8rem;">Term
            <select id="mc-term" style="${inputStyle}">${TERM_OPTS.map((t) => `<option value="${t.value}">${t.label}</option>`).join('')}</select>
          </label>
        </div>
        <p style="font-size:0.72rem;color:var(--muted);margin:6px 0 0;">
          <input id="mc-biweekly" type="checkbox" style="margin-right:6px;" />
          <strong>Bi-weekly payments</strong> — pay half the monthly amount every two weeks (13 full payments/yr) to shorten the term.
        </p>
      </div>

      <!-- Monthly costs -->
      <div style="${cardStyle}">
        <strong style="font-size:0.86rem;">Monthly costs</strong>
        <label style="font-size:0.8rem;">Property tax ($/yr)
          <input id="mc-tax" type="number" value="4800" min="0" step="100" style="${inputStyle}" />
        </label>
        <label style="font-size:0.8rem;">Home insurance ($/yr)
          <input id="mc-ins" type="number" value="1500" min="0" step="100" style="${inputStyle}" />
        </label>
        <label style="font-size:0.8rem;">HOA fee ($/mo)
          <input id="mc-hoa" type="number" value="150" min="0" step="25" style="${inputStyle}" />
        </label>
        <label style="font-size:0.8rem;">PMI rate (%/yr, if under 20% down)
          <input id="mc-pmi" type="number" value="0.5" min="0" max="5" step="0.05" style="${inputStyle}" />
        </label>
      </div>

      <!-- Extra payments -->
      <div style="${cardStyle}">
        <strong style="font-size:0.86rem;">Extra payments</strong>
        <label style="font-size:0.8rem;">Extra monthly ($)
          <input id="mc-extra-mo" type="number" value="0" min="0" step="50" style="${inputStyle}" />
        </label>
        <label style="font-size:0.8rem;">Extra yearly lump ($)
          <input id="mc-extra-yr" type="number" value="0" min="0" step="500" style="${inputStyle}" />
        </label>
        <label style="font-size:0.8rem;">Gross annual income ($)
          <input id="mc-income" type="number" value="0" min="0" step="5000" placeholder="optional" style="${inputStyle}" />
        </label>
        <label style="font-size:0.8rem;">Other monthly debts ($)
          <input id="mc-other-debts" type="number" value="0" min="0" step="100" placeholder="car, student, cards" style="${inputStyle}" />
        </label>
      </div>

      <!-- Hero result -->
      <div id="mc-hero" style="${cardStyle}gap:10px;"></div>

      <!-- Summary cards -->
      <div id="mc-summary" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:9px;width:100%;min-width:0;"></div>

      <!-- Affordability -->
      <div id="mc-afford" style="${statStyle}"></div>

      <!-- Rent vs Buy -->
      <div id="mc-rentvsbuy" style="${statStyle}">
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px;">
          <strong style="font-size:0.86rem;">Rent vs. Buy</strong>
        </div>
        <label style="font-size:0.8rem;">Monthly rent ($)
          <input id="mc-rent-mo" type="number" value="0" min="0" step="50" style="${inputStyle}" />
        </label>
        <label style="font-size:0.8rem;">Rent increase (%/yr)
          <input id="mc-rent-inc" type="number" value="3" min="0" max="20" step="0.5" style="${inputStyle}" />
        </label>
        <label style="font-size:0.8rem;">Home appreciation (%/yr)
          <input id="mc-home-app" type="number" value="3" min="0" max="20" step="0.5" style="${inputStyle}" />
        </label>
        <label style="font-size:0.8rem;">Horizon (years)
          <input id="mc-buy-years" type="number" value="5" min="1" max="30" step="1" style="${inputStyle}" />
        </label>
        <div id="mc-rentvsbuy-result" style="margin-top:8px;font-size:0.82rem;color:var(--muted);"></div>
      </div>

      <!-- DTI -->
      <div id="mc-dti" style="${statStyle}">
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px;">
          <strong style="font-size:0.86rem;">Debt-to-Income (DTI) Ratio</strong>
        </div>
        <div style="margin-top:6px;display:grid;gap:6px;">
          <div style="display:flex;justify-content:space-between;font-size:0.78rem;color:var(--muted);">
            <span>Front-end (housing): <strong id="mc-dti-front">—</strong></span>
            <span id="mc-dti-front-badge">—</span>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:0.78rem;color:var(--muted);">
            <span>Back-end (total): <strong id="mc-dti-back">—</strong></span>
            <span id="mc-dti-back-badge">—</span>
          </div>
          <div id="mc-dti-verdict" style="margin-top:6px;font-size:0.76rem;color:var(--muted);"></div>
        </div>
      </div>

      <!-- Refinance break-even -->
      <div id="mc-refi" style="${statStyle}">
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px;">
          <strong style="font-size:0.86rem;">Refinance Break-Even</strong>
        </div>
        <label style="font-size:0.8rem;">New rate (%/yr)
          <input id="mc-refi-rate" type="number" value="5.5" min="0" max="20" step="0.05" style="${inputStyle}" />
        </label>
        <label style="font-size:0.8rem;">New term
          <select id="mc-refi-term" style="${inputStyle}">${TERM_OPTS.map((t) => `<option value="${t.value}">${t.label}</option>`).join('')}</select>
        </label>
        <label style="font-size:0.8rem;">Closing costs ($)
          <input id="mc-refi-costs" type="number" value="5000" min="0" step="500" style="${inputStyle}" />
        </label>
        <div id="mc-refi-result" style="margin-top:8px;font-size:0.82rem;color:var(--muted);"></div>
      </div>

      <!-- Chart -->
      <div style="${cardStyle}padding:12px;">
        <strong style="font-size:0.86rem;display:block;margin-bottom:8px;">Interest vs Principal Over Time</strong>
        <canvas id="mc-chart" style="width:100%;height:240px;background:var(--bg);border-radius:8px;border:1px solid var(--border-outer);"></canvas>
        <div style="margin-top:8px;display:flex;gap:16px;justify-content:center;font-size:0.75rem;color:var(--muted);flex-wrap:wrap;">
          <span><span style="color:#ef4444;">&#9632;</span> Cumulative interest</span>
          <span><span style="color:#2563eb;">&#9632;</span> Cumulative principal</span>
          <span><span style="color:#10b981;">&#9632;</span> Remaining balance</span>
        </div>
      </div>

      <!-- Actions -->
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;min-width:0;">
        <button id="mc-view-monthly" class="btn-ghost btn-sm" type="button">Monthly schedule</button>
        <button id="mc-view-yearly" class="btn-ghost btn-sm" type="button">Yearly summary</button>
        <button id="mc-csv" class="btn-primary" type="button">Export CSV</button>
        <a id="mc-download" class="btn-ghost btn-sm" style="display:none;margin-left:auto;">⬇ Open downloaded file</a>
        <span id="mc-status" role="status" aria-live="polite" style="font-size:0.78rem;color:var(--muted);min-width:140px;"></span>
      </div>

      <!-- Schedule table -->
      <div id="mc-table-wrap" style="width:100%;min-width:0;overflow:auto;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);max-height:520px;">
        <table id="mc-sched" style="width:100%;border-collapse:collapse;min-width:660px;">
          <thead></thead><tbody></tbody>
        </table>
      </div>

      <p style="font-size:0.74rem;color:var(--muted);margin:0;">
        Estimates only. Lenders round differently; tax, insurance and PMI rules vary — confirm with your loan officer.
      </p>
    </div>
  `;

  const q = (id) => container.querySelector(`#${id}`);
  const currencyEl = q('mc-currency');
  currencyEl.addEventListener('change', () => {
    currency = currencyEl.value;
    localStorage.setItem('mortgage-calculator-currency', currency);
    render();
  });

  let view = 'monthly';
  let pendingDownloadUrl = null;

  const statCard = (label, value, hint = '', tone = '') => `
    <div style="${statStyle}padding:10px;">
      <div style="font-size:0.72rem;color:var(--muted);text-transform:uppercase;letter-spacing:0.03em;">${label}</div>
      <div style="font-size:1.05rem;font-weight:700;${tone};font-variant-numeric:tabular-nums;">${value}</div>
      ${hint ? `<div style="font-size:0.72rem;color:var(--muted);">${hint}</div>` : ''}
    </div>`;

  const breakdownSegments = (m) => {
    const parts = [
      { key: 'pi', label: 'Principal & interest', value: m.pi, color: '#2563eb' },
      { key: 'tax', label: 'Property tax', value: m.taxMo, color: '#f59e0b' },
      { key: 'ins', label: 'Home insurance', value: m.insMo, color: '#10b981' },
      { key: 'hoa', label: 'HOA', value: m.hoaMo, color: '#8b5cf6' },
      { key: 'pmi', label: 'PMI', value: m.firstPmi, color: '#ef4444' }
    ].filter((p) => p.value > 0);
    const total = parts.reduce((s, p) => s + p.value, 0);
    return { parts, total };
  };

  const renderHero = (m) => {
    const { parts, total } = breakdownSegments(m);
    const bar = parts.map((p) =>
      `<div title="${p.label}: ${fmtCur(p.value, m.currency)}" style="width:${total > 0 ? (p.value / total) * 100 : 0}%;background:${p.color};"></div>`).join('');
    const legend = parts.map((p) =>
      `<div style="display:flex;align-items:center;gap:8px;font-size:0.78rem;min-width:0;">
        <span style="width:10px;height:10px;border-radius:3px;background:${p.color};flex:none;"></span>
        <span style="color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${p.label}</span>
        <strong style="margin-left:auto;font-variant-numeric:tabular-nums;">${fmtCur(p.value, m.currency)}</strong>
      </div>`).join('');
    q('mc-hero').innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:baseline;">
        <span style="font-size:0.78rem;color:var(--muted);">Estimated monthly payment</span>
        <strong id="mc-monthly-payment" style="font-size:1.9rem;line-height:1.1;font-variant-numeric:tabular-nums;">${fmtCur(m.monthlyOutflow, m.currency)}</strong>
        ${m.extraMo > 0 ? `<span style="font-size:0.76rem;color:var(--muted);">includes ${fmtCur(m.extraMo, m.currency)} extra</span>` : ''}
      </div>
      <div style="display:flex;height:14px;border-radius:999px;overflow:hidden;background:var(--surface);" role="img" aria-label="Monthly payment breakdown">${bar}</div>
      <div style="display:grid;gap:6px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));">${legend}</div>
      <div style="font-size:0.78rem;color:var(--muted);">
        Lifetime cost: ${fmtCur(m.totalCost, m.currency)} (loan + interest + PMI + escrow), before closing costs.
      </div>`;
  };

  const renderSummary = (m) => {
    const pmiTone = m.pmiApplies ? '' : 'color:var(--badge-text, #065f46);';
    const savedTone = m.interestSaved > 0 ? 'color:var(--badge-text, #065f46);' : '';
    q('mc-summary').innerHTML = [
      statCard('Loan amount', fmtCur(m.principal, m.currency), `${fmtCur(m.down, m.currency)} down · ${m.downPct.toFixed(1)}%`),
      statCard('Principal & interest', fmtCur(m.pi, m.currency) + '/mo', `${m.term / 12}-year fixed`),
      statCard('Total interest', fmtCur(m.totalInterest, m.currency), `${((m.totalInterest / Math.max(1, m.principal)) * 100).toFixed(0)}% of loan`),
      statCard('Total cost', fmtCur(m.totalCost, m.currency), 'loan + interest + PMI + escrow'),
      statCard('Payoff date', m.payoffDate.toLocaleDateString(undefined, { year: 'numeric', month: 'short' }), `${m.months} payments`),
      statCard('PMI drops off', m.pmiApplies ? (m.pmiDropMonth ? m.rows[m.pmiDropMonth - 1].date.toLocaleDateString(undefined, { month: 'short', year: 'numeric' }) : 'Not within term') : 'Not required', m.pmiApplies ? `${fmtCur(m.firstPmi, m.currency)}/mo` : '20%+ down', pmiTone),
      statCard('Interest saved', fmtCur(m.interestSaved, m.currency), m.monthsSaved > 0 ? `${Math.floor(m.monthsSaved / 12)} yr ${m.monthsSaved % 12} mo earlier` : 'add an extra payment', savedTone),
      statCard('Housing ratio', m.housingPct === null ? '—' : `${m.housingPct.toFixed(0)}%`, m.housingPct === null ? 'enter income' : 'of gross income')
    ].join('');
  };

  const renderCompare = (m) => {
    const tbody = q('mc-sched').querySelector('thead');
    // comparison rendered inside affordability section below
  };

  const renderAfford = (m) => {
    const el = q('mc-afford');
    el.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px;">
        <strong style="font-size:0.86rem;">Affordability Calculator</strong>
      </div>
      <p style="font-size:0.78rem;color:var(--muted);margin:0 0 8px;">
        Max home price you can afford based on gross income (housing ≤ 28% of monthly income, 20% down assumed).
      </p>
      <div style="display:flex;align-items:baseline;gap:8px;">
        <strong style="font-size:1.6rem;color:#2563eb;font-variant-numeric:tabular-nums;">${fmtCur(m.maxPrice, m.currency)}</strong>
        <span style="color:var(--muted);">max purchase price</span>
      </div>
      <div style="height:8px;border-radius:999px;background:var(--surface);overflow:hidden;margin:6px 0 4px;">
        <div style="height:100%;width:${Math.min(100, (m.maxHousingByIncome > 0 ? (m.monthlyOutflow / m.maxHousingByIncome) * 100 : 0))}%;background:#2563eb;"></div>
      </div>
      <div style="font-size:0.74rem;color:var(--muted);">
        Monthly housing budget ≈ ${fmtCur(m.maxHousingByIncome, m.currency)} · your outflow ${fmtCur(m.monthlyOutflow, m.currency)}.
      </div>`;
  };

  const renderRentVsBuy = (m) => {
    const el = q('mc-rentvsbuy-result');
    const rent = m.rentTotal;
    const buy = m.buyCostN;
    const net = Math.max(0, m.equityAfterN - buy);
    let verdict = '';
    if (rent > buy + net) verdict = `Buying is ahead by ${fmtCur(rent - buy - net, m.currency)} over ${m.buyVsRentYears} yrs (incl. equity ${fmtCur(m.equityAfterN, m.currency)}).`;
    else if (buy + net > rent) verdict = `Renting is ahead by ${fmtCur(buy + net - rent, m.currency)} over ${m.buyVsRentYears} yrs.`;
    else verdict = 'Renting and buying are roughly even over this horizon.';
    el.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-top:6px;">
        <div style="${statStyle}padding:8px;">
          <div style="font-size:0.72rem;color:var(--muted);text-transform:uppercase;">Total rent paid</div>
          <div style="font-size:0.95rem;font-weight:700;font-variant-numeric:tabular-nums;">${fmtCur(rent, m.currency)}</div>
        </div>
        <div style="${statStyle}padding:8px;">
          <div style="font-size:0.72rem;color:var(--muted);text-transform:uppercase;">Buying cost</div>
          <div style="font-size:0.95rem;font-weight:700;font-variant-numeric:tabular-nums;">${fmtCur(buy, m.currency)}</div>
        </div>
        <div style="${statStyle}padding:8px;">
          <div style="font-size:0.72rem;color:var(--muted);text-transform:uppercase;">Equity after ${m.buyVsRentYears} yrs</div>
          <div style="font-size:0.95rem;font-weight:700;font-variant-numeric:tabular-nums;">${fmtCur(m.equityAfterN, m.currency)}</div>
        </div>
      </div>
      <div style="font-size:0.74rem;color:var(--muted);margin-top:6px;">${verdict}</div>`;
  };

  const renderDti = (m) => {
    const frontEl = q('mc-dti-front');
    const backEl = q('mc-dti-back');
    const frontBadge = q('mc-dti-front-badge');
    const backBadge = q('mc-dti-back-badge');
    const verdict = q('mc-dti-verdict');
    if (m.front === null) {
      frontEl.textContent = '—'; backEl.textContent = '—';
      frontBadge.textContent = '—'; backBadge.textContent = '—';
      verdict.textContent = 'Enter gross income to see DTI.';
      verdict.style.color = 'var(--muted)';
      return;
    }
    frontEl.textContent = `${m.front.toFixed(1)}%`;
    backEl.textContent = `${m.back.toFixed(1)}%`;
    const fBadge = m.front <= 28 ? 'Within 28%' : m.front <= 36 ? 'Elevated' : 'Above 36%';
    const bBadge = m.back <= 36 ? 'Within 36%' : m.back <= 43 ? 'High but possible' : 'Above 43%';
    frontBadge.textContent = fBadge; backBadge.textContent = bBadge;
    frontBadge.style.color = m.front <= 28 ? '#065f46' : m.front <= 36 ? '#b45309' : '#b91c1c';
    backBadge.style.color = m.back <= 36 ? '#065f46' : m.back <= 43 ? '#b45309' : '#b91c1c';
    const msg = m.back <= 36 ? 'DTI looks healthy for most lenders.'
      : m.back <= 43 ? 'DTI is elevated — pay down debt or raise income to improve approval odds.'
      : 'DTI is too high for most conventional loans — consider a cheaper home, bigger down payment, or pay off debts.';
    verdict.textContent = msg;
    verdict.style.color = m.back <= 36 ? '#065f46' : m.back <= 43 ? '#b45309' : '#b91c1c';
  };

  const renderRefi = (m) => {
    const rate = Math.max(0, Number(q('mc-refi-rate').value || 0));
    const term = Math.max(12, Math.round(Number(q('mc-refi-term').value || 360)));
    const costs = Math.max(0, Number(q('mc-refi-costs').value || 0));
    const newPi = monthlyPayment(m.principal, rate, term);
    const savings = m.pi - newPi;
    const el = q('mc-refi-result');
    if (savings <= 0) {
      el.innerHTML = `<div style="color:#b91c1c;">No break-even — new payment is not lower.</div>`;
      return;
    }
    const months = costs / savings;
    const ok = months <= 60;
    el.innerHTML = `
      <div style="display:flex;justify-content:space-between;font-size:0.78rem;color:var(--muted);margin-bottom:2px;">
        <span>Breaks even in</span><strong style="font-variant-numeric:tabular-nums;">${months.toFixed(0)} months</strong>
      </div>
      <div style="font-size:0.74rem;color:${ok ? '#065f46' : '#b45309'};">
        New P&I ${fmtCur(newPi, m.currency)}/mo, saving ${fmtCur(savings, m.currency)}/mo. ${costs > 0 ? `Recovers $${Math.round(costs)} closing costs.` : 'No closing costs — immediate.'}
      </div>`;
  };

  const drawChart = (m) => {
    const canvas = q('mc-chart');
    if (!canvas || !m.rows.length) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    const W = Math.max(rect.width, 300);
    const H = Math.max(rect.height, 240);
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, W, H);
    const rows = m.rows;
    const n = rows.length;
    const step = Math.ceil(n / 400);
    const pts = [];
    for (let i = 0; i < n; i += step) pts.push(rows[i]);
    if (pts[pts.length - 1] !== rows[n - 1]) pts.push(rows[n - 1]);
    const maxVal = Math.max(m.totalInterest, m.principal, 1);
    const pad = 34;
    const plotW = W - pad * 2;
    const plotH = H - pad * 2 - 24;
    const x0 = pad;
    const yBase = pad + plotH;
    const grid = (y, label, color) => {
      ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + plotW, y);
      ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = color; ctx.font = '10px system-ui';
      ctx.fillText(label, x0 - 4, y + 5);
      ctx.textAlign = 'right';
    };
    grid(pad + plotH, '$0', '#e2e8f0');
    grid(pad + plotH * 0.5, '$' + Math.round(maxVal / 2).toLocaleString(), '#e2e8f0');
    grid(pad, '$' + Math.round(maxVal).toLocaleString(), '#e2e8f0');
    ctx.textAlign = 'left';
    const drawLine = (getY, color) => {
      ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = 2;
      let first = true;
      pts.forEach((row) => {
        const x = x0 + (pts.indexOf(row) / Math.max(pts.length - 1, 1)) * plotW;
        const y = yBase - (getY(row) / maxVal) * plotH;
        if (first) { ctx.moveTo(x, y); first = false; }
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    };
    drawLine((row) => row.cumInterest, '#ef4444');
    drawLine((row) => row.principal, '#2563eb');
    drawLine((row) => row.balance, '#10b981');
    ctx.fillStyle = '#64748b'; ctx.font = '10px system-ui';
    ctx.fillText('Months →', x0 + plotW - 40, yBase + 18);
    ctx.textAlign = 'right';
    ctx.fillText('Amount →', x0, pad - 6);
  };

  const renderTable = (m) => {
    const head = q('mc-sched').querySelector('thead');
    const body = q('mc-sched').querySelector('tbody');
    if (view === 'monthly') {
      head.innerHTML = `<tr style="position:sticky;top:0;background:var(--surface);z-index:2;">
        ${['Month', 'Date', 'Payment', 'Extra', 'Principal', 'Interest', 'PMI', 'Balance']
          .map((h, i) =>
            `<th style="padding:8px 7px;text-align:${i < 2 ? 'left' : 'right'};font-size:0.72rem;color:var(--muted);border-bottom:1px solid var(--border-outer);">${h}</th>`)
          .join('')}
      </tr>`;
      body.innerHTML = m.rows.map((row) =>
        `<tr style="border-bottom:1px solid var(--border-outer);">
        <td style="padding:5px 7px;font-size:0.72rem;color:var(--muted);">${row.m}</td>
        <td style="padding:5px 7px;font-size:0.72rem;">${row.date.toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}</td>
        ${[row.payment, row.extra, row.principal, row.interest, row.pmi, row.balance]
          .map((v, i) =>
            `<td style="padding:5px 7px;text-align:right;font-size:0.72rem;font-variant-numeric:tabular-nums;${i === 5 ? 'font-weight:600;' : ''}">${fmtCur(v, m.currency)}</td>`)
          .join('')}
      </tr>`).join('');
    } else {
      head.innerHTML = `<tr style="position:sticky;top:0;background:var(--surface);z-index:2;">
        ${['Year', 'Payments', 'Principal', 'Interest', 'PMI', 'Ending balance']
          .map((h, i) =>
            `<th style="padding:8px 7px;text-align:${i === 0 ? 'left' : 'right'};font-size:0.72rem;color:var(--muted);border-bottom:1px solid var(--border-outer);">${h}</th>`)
          .join('')}
      </tr>`;
      body.innerHTML = m.years.map((y, i) =>
        `<tr style="border-bottom:1px solid var(--border-outer);">
        <td style="padding:5px 7px;font-size:0.72rem;">Year ${i + 1}</td>
        <td style="padding:5px 7px;text-align:right;font-size:0.72rem;color:var(--muted);">${Math.min(12, m.months - i * 12)}</td>
        ${[y.principal, y.interest, y.pmi, y.balance]
          .map((v, idx) =>
            `<td style="padding:5px 7px;text-align:right;font-size:0.72rem;font-variant-numeric:tabular-nums;${idx === 3 ? 'font-weight:600;' : ''}">${fmtCur(v, m.currency)}</td>`)
          .join('')}
      </tr>`).join('');
    }
  };

  const setStatus = (text, processing = false) => {
    const el = q('mc-status');
    el.textContent = text;
    if (processing) el.textContent = `Processing… ${text}`;
  };

  const render = () => {
    const inputs = {
      price: q('mc-price').value, down: q('mc-down').value, rate: q('mc-rate').value, term: q('mc-term').value,
      tax: q('mc-tax').value, ins: q('mc-ins').value, hoa: q('mc-hoa').value,
      extraMo: q('mc-extra-mo').value, extraYr: q('mc-extra-yr').value,
      pmiRate: q('mc-pmi').value, income: q('mc-income').value, otherDebts: q('mc-other-debts').value,
      frequency: q('mc-biweekly').checked ? 'biweekly' : 'monthly',
      rentMo: q('mc-rent-mo').value, rentIncrease: q('mc-rent-inc').value,
      homeAppreciation: q('mc-home-app').value, buyVsRentYears: q('mc-buy-years').value,
      currency
    };
    setStatus('Processing… 0%', true);
    // Defer so the "Processing" text is visible, then compute synchronously.
    setTimeout(() => {
      model = buildModel(inputs, currency);
      q('mc-down-pct-display') && (q('mc-down-pct-display').textContent = `${model.downPct.toFixed(1)}%`);
      renderHero(model);
      renderSummary(model);
      renderAfford(model);
      renderRentVsBuy(model);
      renderDti(model);
      renderRefi(model);
      drawChart(model);
      renderTable(model);
      setStatus(`${model.months} payments · ${fmtCur(model.totalInterest, m ? m.currency : currency)} interest`, false);
    }, 0);
  };

  const setView = (next) => {
    view = next;
    q('mc-view-monthly').classList.toggle('active', next === 'monthly');
    q('mc-view-yearly').classList.toggle('active', next === 'yearly');
    if (model) renderTable(model);
  };

  const exportCsv = () => {
    if (!model) return;
    setStatus('Processing… 100%', true);
    setTimeout(() => {
      const lines = ['Month,Date,Payment,Extra,Principal,Interest,PMI,Balance,Cumulative Interest'];
      model.rows.forEach((row) => {
        lines.push([
          row.m,
          `${row.date.getFullYear()}-${String(row.date.getMonth() + 1).padStart(2, '0')}-${String(row.date.getDate()).padStart(2, '0')}`,
          row.payment.toFixed(2), row.extra.toFixed(2), row.principal.toFixed(2),
          row.interest.toFixed(2), row.pmi.toFixed(2), row.balance.toFixed(2), row.cumInterest.toFixed(2)
        ].join(','));
      });
      const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'mortgage-amortization-schedule.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      const dl = q('mc-download');
      dl.href = url;
      dl.download = 'mortgage-amortization-schedule.csv';
      dl.style.display = 'inline-block';
      dl.textContent = '⬇ Open downloaded file';
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      setStatus(`CSV exported with ${model.rows.length} rows · Download fallback link shown`, false);
    }, 0);
  };

  container.addEventListener('input', (event) => {
    if (event.target && event.target.id && event.target.id.startsWith('mc-')) render();
  });
  container.addEventListener('change', (event) => {
    if (event.target && event.target.id && event.target.id.startsWith('mc-')) render();
  });

  q('mc-view-monthly').addEventListener('click', () => setView('monthly'));
  q('mc-view-yearly').addEventListener('click', () => setView('yearly'));
  q('mc-csv').addEventListener('click', exportCsv);

  setView('monthly');
  render();
}
