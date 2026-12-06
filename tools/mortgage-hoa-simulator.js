/*
 * Mortgage & HOA payment simulator — 100% client-side.
 * Builds a full amortization model (P&I, escrow, HOA, PMI, extra payments),
 * then renders a payment breakdown, PMI timeline, term comparison,
 * biweekly acceleration, ARM comparison and affordability check.
 * No data ever leaves the browser.
 */

const inputStyle =
  'width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing:border-box;';

const cardStyle =
  'display:grid;gap:8px;padding:12px;border:1px solid var(--border-outer);border-radius:10px;min-width:0;background:var(--bg);';

const COLORS = {
  pi: '#2563eb',
  tax: '#f59e0b',
  ins: '#10b981',
  hoa: '#8b5cf6',
  pmi: '#ef4444'
};

const PRESETS = [
  { id: '30-20', label: '30-yr · 20% down', term: 360, downPct: 20 },
  { id: '30-5', label: '30-yr · 5% down', term: 360, downPct: 5 },
  { id: '15-20', label: '15-yr · 20% down', term: 180, downPct: 20 }
];

export function monthlyPayment(principal, annualRate, months) {
  if (!(principal > 0) || !(months > 0)) return 0;
  const r = Math.max(0, annualRate) / 100 / 12;
  if (r === 0) return principal / months;
  const growth = Math.pow(1 + r, months);
  return (principal * r * growth) / (growth - 1);
}

/*
 * The single source of truth. Everything rendered (summary, chart, schedule,
 * comparison, CSV) comes from this model so the numbers can never disagree.
 */
export function buildModel(inputs) {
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
  const isBiweekly = inputs.frequency === 'biweekly';

  const r = annualRate / 100 / 12;
  const pi = monthlyPayment(principal, annualRate, term);
  const taxMo = taxYr / 12;
  const insMo = insYr / 12;
  // Biweekly acceleration: 26 half-payments a year = 13 full payments,
  // i.e. one extra monthly P&I payment spread across the year.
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

  // Yearly rollup for the compact schedule view.
  const years = [];
  rows.forEach((row) => {
    const idx = Math.ceil(row.m / 12) - 1;
    if (!years[idx]) {
      years[idx] = {
        year: idx + 1,
        startMonth: row.m,
        payment: 0,
        extra: 0,
        principal: 0,
        interest: 0,
        pmi: 0,
        balance: 0,
        cumInterest: 0
      };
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

  const comparison = [360, 240, 180].map((t) => {
    const p = monthlyPayment(principal, annualRate, t);
    return {
      term: t,
      payment: p,
      interest: Math.max(0, p * t - principal),
      selected: t === term
    };
  });

  return {
    price,
    down,
    downPct: price > 0 ? (down / price) * 100 : 0,
    principal,
    annualRate,
    term,
    taxYr,
    insYr,
    hoaMo,
    extraMo,
    extraYr,
    pmiRate,
    income,
    pi,
    taxMo,
    insMo,
    escrowMo,
    firstPmi,
    monthlyOutflow,
    rows,
    years,
    months,
    payoffDate,
    totalInterest,
    totalPmi,
    totalExtra,
    totalEscrow,
    totalCost,
    baseInterest,
    interestSaved,
    monthsSaved,
    pmiApplies,
    pmiDropMonth,
    pmiThreshold,
    housingPct,
    comparison
  };
}

const money = (n) => '$' + Math.max(0, Math.round(Number(n) || 0)).toLocaleString('en-US');
const money2 = (n) =>
  '$' +
  (Number(n) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const monthYear = (d) => d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
const fullDate = (d) => d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
const duration = (months) => {
  const y = Math.floor(months / 12);
  const m = months % 12;
  if (y === 0) return `${m} mo`;
  return m === 0 ? `${y} yr` : `${y} yr ${m} mo`;
};

const readInputs = (q) => ({
  price: Number(q('m-price').value),
  down: Number(q('m-down').value),
  rate: Number(q('m-rate').value),
  term: Number(q('m-term').value),
  tax: Number(q('m-tax').value),
  ins: Number(q('m-ins').value),
  hoa: Number(q('m-hoa').value),
  extraMo: Number(q('m-extra').value),
  extraYr: Number(q('m-extra-yr').value),
  pmiRate: Number(q('m-pmi').value),
  income: Number(q('m-income').value)
});

const statCard = (label, value, hint = '', tone = '') => `
  <div style="${cardStyle}padding:11px;">
    <div style="font-size:0.72rem;color:var(--muted);text-transform:uppercase;letter-spacing:0.03em;">${label}</div>
    <div style="font-size:1.02rem;font-weight:700;${tone};font-variant-numeric:tabular-nums;">${value}</div>
    ${hint ? `<div style="font-size:0.72rem;color:var(--muted);">${hint}</div>` : ''}
  </div>`;

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;min-width:0;">
        ${PRESETS.map(
          (p) =>
            `<button type="button" class="btn-ghost btn-sm" data-preset="${p.id}" data-term="${p.term}" data-down="${p.downPct}">${p.label}</button>`
        ).join('')}
        <button type="button" class="btn-ghost btn-sm" id="m-reset">Reset</button>
      </div>

      <div style="display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(238px,1fr));min-width:0;">
        <div style="${cardStyle}">
          <strong style="font-size:0.82rem;">Loan</strong>
          <label style="font-size:0.8rem;">Home price ($)
            <input id="m-price" type="number" value="400000" min="0" step="5000" style="${inputStyle}" />
          </label>
          <label style="font-size:0.8rem;">Down payment ($) · <span id="m-down-pct">20.0%</span>
            <input id="m-down" type="number" value="80000" min="0" step="1000" style="${inputStyle}" />
          </label>
          <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));">
            <label style="font-size:0.8rem;">Rate (%/yr)
              <input id="m-rate" type="number" value="6.5" min="0" max="20" step="0.05" style="${inputStyle}" />
            </label>
            <label style="font-size:0.8rem;">Term
              <select id="m-term" style="${inputStyle}">
                <option value="360">30 years</option>
                <option value="240">20 years</option>
                <option value="180">15 years</option>
                <option value="120">10 years</option>
              </select>
            </label>
          </div>
        </div>

        <div style="${cardStyle}">
          <strong style="font-size:0.82rem;">Monthly costs</strong>
          <label style="font-size:0.8rem;">Property tax ($/yr)
            <input id="m-tax" type="number" value="4800" min="0" step="100" style="${inputStyle}" />
          </label>
          <label style="font-size:0.8rem;">Home insurance ($/yr)
            <input id="m-ins" type="number" value="1500" min="0" step="100" style="${inputStyle}" />
          </label>
          <label style="font-size:0.8rem;">HOA fee ($/mo)
            <input id="m-hoa" type="number" value="150" min="0" step="25" style="${inputStyle}" />
          </label>
          <label style="font-size:0.8rem;">Gross income ($/yr, optional)
            <input id="m-income" type="number" value="0" min="0" step="5000" placeholder="e.g. 120000" style="${inputStyle}" />
          </label>
        </div>

        <div style="${cardStyle}">
          <strong style="font-size:0.82rem;">Extra payments &amp; PMI</strong>
          <label style="font-size:0.8rem;">Extra monthly ($)
            <input id="m-extra" type="number" value="0" min="0" step="50" style="${inputStyle}" />
          </label>
          <label style="font-size:0.8rem;">Extra yearly lump ($)
            <input id="m-extra-yr" type="number" value="0" min="0" step="500" style="${inputStyle}" />
          </label>
          <label style="font-size:0.8rem;">PMI rate (%/yr, if under 20% down)
            <input id="m-pmi" type="number" value="0.5" min="0" max="5" step="0.05" style="${inputStyle}" />
          </label>
          <p style="font-size:0.72rem;color:var(--muted);margin:0;">PMI is charged on the original loan amount until the balance reaches 80% of the home price.</p>
        </div>
      </div>

      <div id="m-hero" style="${cardStyle}gap:12px;"></div>

      <div id="m-summary" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;width:100%;min-width:0;"></div>

      <div style="display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));min-width:0;">
        <div style="${cardStyle}">
          <strong style="font-size:0.86rem;">Term comparison at <span id="m-compare-rate">6.5%</span></strong>
          <div style="overflow-x:auto;">
            <table id="m-compare" style="width:100%;border-collapse:collapse;font-size:0.8rem;min-width:320px;">
              <thead>
                <tr style="text-align:left;border-bottom:1px solid var(--border-outer);">
                  <th style="padding:7px 6px;">Term</th>
                  <th style="padding:7px 6px;text-align:right;">P&amp;I</th>
                  <th style="padding:7px 6px;text-align:right;">Total interest</th>
                </tr>
              </thead>
              <tbody></tbody>
            </table>
          </div>
        </div>

        <div style="${cardStyle}">
          <strong style="font-size:0.86rem;">Affordability check</strong>
          <div id="m-afford" style="font-size:0.82rem;display:grid;gap:6px;"></div>
        </div>
      </div>

      <!-- Refinance break-even + DTI ratio -->
      <div style="display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));min-width:0;">
        <div style="${cardStyle}">
          <strong style="font-size:0.86rem;">Refinance Break-Even</strong>
          <div style="display:grid;gap:8px;">
            <label style="font-size:0.8rem;">New rate (%/yr)
              <input id="refi-rate" type="number" value="5.5" min="0" max="20" step="0.05" style="${inputStyle}" />
            </label>
            <label style="font-size:0.8rem;">New term (years)
              <select id="refi-term" style="${inputStyle}">
                <option value="360">30 years</option>
                <option value="240">20 years</option>
                <option value="180">15 years</option>
              </select>
            </label>
            <label style="font-size:0.8rem;">Closing costs ($)
              <input id="refi-costs" type="number" value="5000" min="0" step="500" style="${inputStyle}" />
            </label>
            <div style="margin-top:6px;font-size:0.8rem;color:var(--muted);">
              Breaks even in <strong id="refi-break-even">—</strong> months.
              <span id="refi-note" style="font-size:0.74rem;color:var(--muted);"></span>
            </div>
          </div>
        </div>

        <div style="${cardStyle}">
          <strong style="font-size:0.86rem;">Debt-to-Income (DTI) Ratio</strong>
          <div style="display:grid;gap:8px;">
            <label style="font-size:0.8rem;">Gross monthly income ($)
              <input id="dti-income" type="number" value="0" min="0" step="1000" placeholder="e.g. 10000" style="${inputStyle}" />
            </label>
            <label style="font-size:0.8rem;">Other monthly debts ($) — car, student loans, cards
              <input id="dti-debts" type="number" value="0" min="0" step="100" style="${inputStyle}" />
            </label>
            <div style="margin-top:6px;">
              <div style="display:flex;justify-content:space-between;font-size:0.8rem;color:var(--muted);">
                <span>Front-end (housing): <strong id="dti-front">—</strong></span>
                <span id="dti-front-badge" style="color:#b45309;">—</span>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:0.8rem;color:var(--muted);">
                <span>Back-end (total DTI): <strong id="dti-back">—</strong></span>
                <span id="dti-back-badge" style="color:#b45309;">—</span>
              </div>
            </div>
            <div id="dti-verdict" style="margin-top:6px;font-size:0.78rem;color:var(--muted);"></div>
          </div>
        </div>
      </div>

      <!-- Interest vs Principal chart -->
      <div style="${cardStyle}padding:12px;">
        <strong style="font-size:0.86rem;display:block;margin-bottom:8px;">Interest vs Principal Over Time</strong>
        <canvas id="m-chart" style="width:100%;height:260px;background:var(--bg);border-radius:8px;border:1px solid var(--border-outer);"></canvas>
        <div style="margin-top:8px;display:flex;gap:16px;justify-content:center;font-size:0.75rem;color:var(--muted);flex-wrap:wrap;">
          <span><span style="color:#ef4444;">&#9632;</span> Cumulative interest</span>
          <span><span style="color:#2563eb;">&#9632;</span> Cumulative principal</span>
          <span><span style="color:#10b981;">&#9632;</span> Remaining balance</span>
        </div>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;min-width:0;">
        <button id="m-view-monthly" class="btn-ghost btn-sm" type="button">Monthly schedule</button>
        <button id="m-view-yearly" class="btn-ghost btn-sm" type="button">Yearly summary</button>
        <button id="m-csv" class="btn-primary" type="button">Export CSV</button>
        <span id="m-note" role="status" aria-live="polite" style="font-size:0.78rem;color:var(--muted);"></span>
      </div>

      <div id="m-table-wrap" style="width:100%;min-width:0;overflow:auto;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);max-height:540px;">
        <table id="m-sched" style="width:100%;border-collapse:collapse;min-width:660px;">
          <thead></thead>
          <tbody></tbody>
        </table>
      </div>

      <p style="font-size:0.74rem;color:var(--muted);margin:0;">
        Estimates only. Lenders round differently, tax and insurance change yearly, and PMI rules vary — confirm closing costs and escrow with your loan officer.
      </p>
    </div>
  `;

  const q = (id) => container.querySelector(`#${id}`);
  let view = 'monthly';
  let model = null;

  const breakdownSegments = (m) => {
    const parts = [
      { key: 'pi', label: 'Principal & interest', value: m.pi, color: COLORS.pi },
      { key: 'tax', label: 'Property tax', value: m.taxMo, color: COLORS.tax },
      { key: 'ins', label: 'Home insurance', value: m.insMo, color: COLORS.ins },
      { key: 'hoa', label: 'HOA', value: m.hoaMo, color: COLORS.hoa },
      { key: 'pmi', label: 'PMI', value: m.firstPmi, color: COLORS.pmi }
    ].filter((p) => p.value > 0);
    const total = parts.reduce((sum, p) => sum + p.value, 0);
    return { parts, total };
  };

  const renderHero = (m) => {
    const { parts, total } = breakdownSegments(m);
    const bar = parts
      .map(
        (p) =>
          `<div title="${p.label}: ${money(p.value)}" style="width:${total > 0 ? (p.value / total) * 100 : 0}%;background:${p.color};"></div>`
      )
      .join('');

    const legend = parts
      .map(
        (p) => `
        <div style="display:flex;align-items:center;gap:8px;font-size:0.8rem;min-width:0;">
          <span style="width:10px;height:10px;border-radius:3px;background:${p.color};flex:none;"></span>
          <span style="color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${p.label}</span>
          <strong style="margin-left:auto;font-variant-numeric:tabular-nums;">${money(p.value)}</strong>
        </div>`
      )
      .join('');

    q('m-hero').innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:baseline;">
        <span style="font-size:0.78rem;color:var(--muted);">Estimated monthly payment</span>
        <strong style="font-size:1.9rem;line-height:1.1;font-variant-numeric:tabular-nums;">${money2(m.monthlyOutflow)}</strong>
        ${m.extraMo > 0 ? `<span style="font-size:0.76rem;color:var(--muted);">includes ${money(m.extraMo)} extra</span>` : ''}
      </div>
      <div style="display:flex;height:14px;border-radius:999px;overflow:hidden;background:var(--surface);" role="img" aria-label="Monthly payment breakdown">${bar}</div>
      <div style="display:grid;gap:6px;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));">${legend}</div>
      <div style="font-size:0.78rem;color:var(--muted);">
        Lifetime cost: ${money(m.totalCost)} (loan + interest + PMI + escrow), before closing costs.
      </div>
    `;
  };

  const renderSummary = (m) => {
    const pmiTone = m.pmiApplies ? '' : 'color:var(--badge-text, #065f46);';
    const savedTone = m.interestSaved > 0 ? 'color:var(--badge-text, #065f46);' : '';
    q('m-summary').innerHTML = [
      statCard('Loan amount', money(m.principal), `${money(m.down)} down · ${m.downPct.toFixed(1)}%`),
      statCard('Principal & interest', money(m.pi) + '/mo', `${m.term / 12}-year fixed`),
      statCard('Total interest', money(m.totalInterest), `${((m.totalInterest / Math.max(1, m.principal)) * 100).toFixed(0)}% of loan`),
      statCard('Total cost', money(m.totalCost), 'loan + interest + PMI + escrow'),
      statCard('Payoff date', fullDate(m.payoffDate), duration(m.months)),
      statCard(
        'PMI drops off',
        m.pmiApplies ? (m.pmiDropMonth ? monthYear(m.rows[m.pmiDropMonth - 1].date) : 'Not within term') : 'Not required',
        m.pmiApplies
          ? `${money(m.firstPmi)}/mo · ${money(m.totalPmi)} total`
          : m.price > 0 && m.down >= m.price * 0.2
            ? '20%+ down payment'
            : 'PMI rate set to 0%',
        pmiTone
      ),
      statCard('Interest saved', money(m.interestSaved), m.monthsSaved > 0 ? `${duration(m.monthsSaved)} earlier` : 'add an extra payment', savedTone),
      statCard(
        'Housing ratio',
        m.housingPct === null ? '—' : `${m.housingPct.toFixed(0)}%`,
        m.housingPct === null ? 'enter gross income' : 'of gross annual income'
      )
    ].join('');
  };

  const renderCompare = (m) => {
    q('m-compare-rate').textContent = `${m.annualRate}%`;
    q('m-compare').querySelector('tbody').innerHTML = m.comparison
      .map(
        (c) => `
        <tr style="border-bottom:1px solid var(--border-outer);${c.selected ? 'background:var(--surface);' : ''}">
          <td style="padding:7px 6px;font-weight:${c.selected ? '700' : '400'};">${c.term / 12} years${c.selected ? ' · selected' : ''}</td>
          <td style="padding:7px 6px;text-align:right;font-variant-numeric:tabular-nums;">${money(c.payment)}</td>
          <td style="padding:7px 6px;text-align:right;font-variant-numeric:tabular-nums;">${money(c.interest)}</td>
        </tr>`
      )
      .join('');
  };

  const renderAfford = (m) => {
    const el = q('m-afford');
    if (m.housingPct === null) {
      el.innerHTML = `<p style="margin:0;color:var(--muted);">Add your gross annual income to see what share of it this home takes. Lenders usually prefer housing at or below 28% of gross monthly income.</p>`;
      return;
    }
    const pct = m.housingPct;
    const tone = pct <= 28 ? '#065f46' : pct <= 36 ? '#b45309' : '#b91c1c';
    const verdict =
      pct <= 28
        ? 'Comfortable for most conventional lenders.'
        : pct <= 36
          ? 'Workable, but other debts will decide approval.'
          : 'High for most budgets — consider a cheaper home or a bigger down payment.';
    el.innerHTML = `
      <div style="display:flex;align-items:baseline;gap:8px;">
        <strong style="font-size:1.5rem;color:${tone};font-variant-numeric:tabular-nums;">${pct.toFixed(1)}%</strong>
        <span style="color:var(--muted);">of gross income</span>
      </div>
      <div style="height:9px;border-radius:999px;background:var(--surface);overflow:hidden;">
        <div style="height:100%;width:${Math.min(100, pct)}%;background:${tone};"></div>
      </div>
      <div style="font-size:0.78rem;color:var(--muted);">${money(m.monthlyOutflow)}/mo out of ${money(m.income / 12)}/mo gross. ${verdict}</div>
      <div style="font-size:0.74rem;color:var(--muted);">Guideline: 28% housing ratio, 36% total debt-to-income.</div>
    `;
  };

  // ----- refinance break-even -----
  const renderRefi = (m) => {
    const rate = Math.max(0, Number(q('refi-rate').value || 0));
    const term = Math.max(12, Math.round(Number(q('refi-term').value || 360)));
    const costs = Math.max(0, Number(q('refi-costs').value || 0));
    const newPi = monthlyPayment(m.principal, rate, term);
    const savings = m.pi - newPi;
    const beEl = q('refi-break-even');
    const noteEl = q('refi-note');
    if (savings <= 0) {
      beEl.textContent = 'Never';
      noteEl.textContent = 'New payment is not lower — no break-even.';
      noteEl.style.color = 'var(--muted)';
    } else {
      const months = costs / savings;
      beEl.textContent = months.toFixed(0);
      noteEl.textContent = `New P&I ${money2(newPi)}/mo, saving ${money2(savings)}/mo. ${costs > 0 ? `Recovers $${Math.round(costs)} closing costs.` : 'No closing costs — immediate.'}`;
      noteEl.style.color = months <= 60 ? '#065f46' : '#b45309';
    }
  };

  // ----- debt-to-income ratio -----
  const renderDti = (m) => {
    const incomeMo = Math.max(0, Number(q('dti-income').value || 0));
    const debts = Math.max(0, Number(q('dti-debts').value || 0));
    const housing = m.monthlyOutflow; // P&I + tax + ins + HOA + PMI (+ extra)
    const front = incomeMo > 0 ? (housing / incomeMo) * 100 : null;
    const back = incomeMo > 0 ? ((housing + debts) / incomeMo) * 100 : null;
    const frontEl = q('dti-front');
    const backEl = q('dti-back');
    const frontBadge = q('dti-front-badge');
    const backBadge = q('dti-back-badge');
    const verdict = q('dti-verdict');
    if (front === null) {
      frontEl.textContent = '—'; backEl.textContent = '—';
      frontBadge.textContent = '—'; backBadge.textContent = '—';
      verdict.textContent = 'Enter gross monthly income to see DTI.';
      verdict.style.color = 'var(--muted)';
      return;
    }
    frontEl.textContent = `${front.toFixed(1)}%`;
    backEl.textContent = `${back.toFixed(1)}%`;
    const fBadge = front <= 28 ? 'Within 28% guideline' : front <= 36 ? 'Elevated' : 'Above 36%';
    const bBadge = back <= 36 ? 'Within 36% guideline' : back <= 43 ? 'High but possible' : 'Above 43% — hard to qualify';
    frontBadge.textContent = fBadge; backBadge.textContent = bBadge;
    frontBadge.style.color = front <= 28 ? '#065f46' : front <= 36 ? '#b45309' : '#b91c1c';
    backBadge.style.color = back <= 36 ? '#065f46' : back <= 43 ? '#b45309' : '#b91c1c';
    const msg = back <= 36
      ? 'DTI looks healthy for most lenders.'
      : back <= 43
        ? 'DTI is elevated — pay down debt or raise income to improve approval odds.'
        : 'DTI is too high for most conventional loans — consider a cheaper home, bigger down payment, or pay off debts.';
    verdict.textContent = msg;
    verdict.style.color = back <= 36 ? '#065f46' : back <= 43 ? '#b45309' : '#b91c1c';
  };

  // ----- interest vs principal chart -----
  const drawChart = (m) => {
    const canvas = q('m-chart');
    if (!canvas || !m.rows.length) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    const W = Math.max(rect.width, 300);
    const H = Math.max(rect.height, 260);
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, W, H);

    const rows = m.rows;
    const n = rows.length;
    const step = Math.ceil(n / 400); // cap points for performance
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
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.lineTo(x0 + plotW, y);
      ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = color; ctx.font = '10px system-ui';
      ctx.fillText(label, x0 - 4, y + 4);
      ctx.textAlign = 'right';
    };
    grid(pad + plotH, '$0', '#e2e8f0');
    grid(pad + plotH * 0.5, '$' + Math.round(maxVal / 2).toLocaleString(), '#e2e8f0');
    grid(pad, '$' + Math.round(maxVal).toLocaleString(), '#e2e8f0');

    const drawLine = (getY, color) => {
      ctx.beginPath();
      ctx.strokeStyle = color; ctx.lineWidth = 2;
      let first = true;
      pts.forEach((row, i) => {
        const x = x0 + (i / (pts.length - 1)) * plotW;
        const y = yBase - (getY(row) / maxVal) * plotH;
        if (first) { ctx.moveTo(x, y); first = false; }
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    };

    drawLine((row) => row.cumInterest, COLORS.pmi); // red = cumulative interest
    drawLine((row) => row.principal, COLORS.pi);   // blue = cumulative principal
    drawLine((row) => row.balance, COLORS.ins);    // green = remaining balance

    ctx.fillStyle = '#64748b'; ctx.font = '10px system-ui'; ctx.textAlign = 'left';
    ctx.fillText('Months →', x0 + plotW - 40, yBase + 18);
    ctx.textAlign = 'right';
    ctx.fillText('Amount →', x0, pad - 6);
  };

  const renderTable = (m) => {
    const head = q('m-sched').querySelector('thead');
    const body = q('m-sched').querySelector('tbody');
    if (view === 'monthly') {
      head.innerHTML = `<tr style="position:sticky;top:0;background:var(--surface);z-index:2;">
        ${['Month', 'Date', 'Payment', 'Extra', 'Principal', 'Interest', 'PMI', 'Balance']
          .map(
            (h, i) =>
              `<th style="padding:9px 7px;text-align:${i < 2 ? 'left' : 'right'};font-size:0.75rem;color:var(--muted);border-bottom:1px solid var(--border-outer);">${h}</th>`
          )
          .join('')}
      </tr>`;
      body.innerHTML = m.rows
        .map(
          (row) => `<tr style="border-bottom:1px solid var(--border-outer);">
          <td style="padding:6px 7px;font-size:0.75rem;color:var(--muted);">${row.m}</td>
          <td style="padding:6px 7px;font-size:0.75rem;">${monthYear(row.date)}</td>
          ${[row.payment, row.extra, row.principal, row.interest, row.pmi, row.balance]
            .map(
              (v, i) =>
                `<td style="padding:6px 7px;text-align:right;font-size:0.75rem;font-variant-numeric:tabular-nums;${i === 5 ? 'font-weight:600;' : ''}">${money(v)}</td>`
            )
            .join('')}
        </tr>`
        )
        .join('');
    } else {
      head.innerHTML = `<tr style="position:sticky;top:0;background:var(--surface);z-index:2;">
        ${['Year', 'Payments', 'Principal', 'Interest', 'PMI', 'Ending balance']
          .map(
            (h, i) =>
              `<th style="padding:9px 7px;text-align:${i === 0 ? 'left' : 'right'};font-size:0.75rem;color:var(--muted);border-bottom:1px solid var(--border-outer);">${h}</th>`
          )
          .join('')}
      </tr>`;
      body.innerHTML = m.years
        .map(
          (y, i) => `<tr style="border-bottom:1px solid var(--border-outer);">
          <td style="padding:6px 7px;font-size:0.75rem;">Year ${i + 1}</td>
          <td style="padding:6px 7px;text-align:right;font-size:0.75rem;color:var(--muted);">${Math.min(12, m.months - i * 12)}</td>
          ${[y.principal, y.interest, y.pmi, y.balance]
            .map(
              (v, idx) =>
                `<td style="padding:6px 7px;text-align:right;font-size:0.75rem;font-variant-numeric:tabular-nums;${idx === 3 ? 'font-weight:600;' : ''}">${money(v)}</td>`
            )
            .join('')}
        </tr>`
        )
        .join('');
    }
  };

  const render = () => {
    model = buildModel(readInputs(q));
    q('m-down-pct').textContent = `${model.downPct.toFixed(1)}%`;
    renderHero(model);
    renderSummary(model);
    renderCompare(model);
    renderAfford(model);
    renderRefi(model);
    renderDti(model);
    drawChart(model);
    renderTable(model);
    const pmiNote = model.pmiApplies
      ? model.pmiDropMonth
        ? `PMI ends ${monthYear(model.rows[model.pmiDropMonth - 1].date)}.`
        : 'PMI lasts the whole term.'
      : model.price > 0 && model.down >= model.price * 0.2
        ? 'No PMI with 20%+ down.'
        : 'PMI rate is 0% — add a rate to include it.';
    q('m-note').textContent = `${model.months} payments · ${money(model.totalInterest)} interest · ${pmiNote}`;
  };

  const setView = (next) => {
    view = next;
    q('m-view-monthly').classList.toggle('active', next === 'monthly');
    q('m-view-yearly').classList.toggle('active', next === 'yearly');
    if (model) renderTable(model);
  };

  const exportCsv = () => {
    if (!model) return;
    const lines = ['Month,Date,Payment,Extra,Principal,Interest,PMI,Balance,Cumulative Interest'];
    model.rows.forEach((row) => {
      lines.push(
        [
          row.m,
          `${row.date.getFullYear()}-${String(row.date.getMonth() + 1).padStart(2, '0')}-${String(row.date.getDate()).padStart(2, '0')}`,
          row.payment.toFixed(2),
          row.extra.toFixed(2),
          row.principal.toFixed(2),
          row.interest.toFixed(2),
          row.pmi.toFixed(2),
          row.balance.toFixed(2),
          row.cumInterest.toFixed(2)
        ].join(',')
      );
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mortgage-amortization-schedule.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    q('m-note').textContent = `CSV exported with ${model.rows.length} monthly rows.`;
  };

  const applyPreset = (btn) => {
    const term = Number(btn.dataset.term);
    const downPct = Number(btn.dataset.down);
    const price = Math.max(0, Number(q('m-price').value) || 0);
    q('m-term').value = String(term);
    q('m-down').value = String(Math.round((price * downPct) / 100));
    render();
  };

  container.addEventListener('input', (event) => {
    if (event.target && event.target.id && (event.target.id.startsWith('m-') || event.target.id.startsWith('refi-') || event.target.id.startsWith('dti-'))) render();
  });
  container.addEventListener('change', (event) => {
    if (event.target && event.target.id && (event.target.id.startsWith('m-') || event.target.id.startsWith('refi-') || event.target.id.startsWith('dti-'))) render();
  });

  container.querySelectorAll('button[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => applyPreset(btn));
  });

  q('m-reset').addEventListener('click', () => {
    const defaults = {
      'm-price': 400000,
      'm-down': 80000,
      'm-rate': 6.5,
      'm-term': 360,
      'm-tax': 4800,
      'm-ins': 1500,
      'm-hoa': 150,
      'm-extra': 0,
      'm-extra-yr': 0,
      'm-pmi': 0.5,
      'm-income': 0
    };
    Object.keys(defaults).forEach((id) => {
      q(id).value = String(defaults[id]);
    });
    render();
  });

  q('m-view-monthly').addEventListener('click', () => setView('monthly'));
  q('m-view-yearly').addEventListener('click', () => setView('yearly'));
  q('m-csv').addEventListener('click', exportCsv);

  setView('monthly');
  render();
}
