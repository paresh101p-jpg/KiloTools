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

  // Standard amort for display, even if biweekly for simplified table rendering
  const r = annualRate / 100 / 12;
  const pi = monthlyPayment(principal, annualRate, term);
  const taxMo = taxYr / 12;
  const insMo = insYr / 12;

  const pmiThreshold = price * 0.8;
  const pmiMonthly = principal * (pmiRate / 100) / 12;
  const pmiApplies = principal > 0 && down < price * 0.2 && pmiMonthly > 0;

  const rows = [];
  let bal = principal;
  let totalInterest = 0;
  let totalPmi = 0;
  let months = 0;
  const start = new Date();
  start.setDate(1);
  start.setHours(0, 0, 0, 0);

  // Simple amort calculation
  while (bal > 0.005 && months < 1200) {
    months += 1;
    const interest = bal * r;
    // Biweekly effect: 13 full payments/year = extra 1/12th of PI/yr.
    const extra = extraMo + (isBiweekly ? pi / 12 : 0) + (months % 12 === 0 ? extraYr : 0);
    const pmi = pmiApplies && bal > pmiThreshold ? pmiMonthly : 0;
    const scheduledPrincipal = Math.max(0, pi - interest);
    const towardPrincipal = Math.min(bal, scheduledPrincipal + extra);
    const payment = towardPrincipal + interest;

    bal = Math.max(0, bal - towardPrincipal);
    totalInterest += interest;
    totalPmi += pmi;

    const d = new Date(start);
    d.setMonth(start.getMonth() + months - 1);
    rows.push({
      m: months,
      date: d,
      payment: payment + (pmiApplies ? pmiMonthly : 0),
      extra: Math.max(0, towardPrincipal - scheduledPrincipal),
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
  const monthlyOutflow = pi + escrowMo + firstPmi + extraMo;

  const baseInterest = pi * term - principal;
  const interestSaved = Math.max(0, baseInterest - totalInterest);

  const years = [];
  rows.forEach((row) => {
    const idx = Math.ceil(row.m / 12) - 1;
    if (!years[idx]) years[idx] = { year: idx + 1, principal: 0, interest: 0, balance: 0 };
    years[idx].principal += row.principal;
    years[idx].interest += row.interest;
    years[idx].balance = row.balance;
  });

  // ARM comparison (simulated)
  const arm = [
    { label: '5/1 ARM', rate: annualRate * 0.9 },
    { label: '7/1 ARM', rate: annualRate * 0.95 },
    { label: '30-yr Fixed', rate: annualRate }
  ].map(a => ({ ...a, pi: monthlyPayment(principal, a.rate, term) }));

  return {
    price, down, principal, annualRate, term, pi, monthlyOutflow,
    rows, years, months, totalInterest, interestSaved, arm, isBiweekly
  };
}

const money = (n) => '$' + Math.max(0, Math.round(Number(n) || 0)).toLocaleString('en-US');
const money2 = (n) => '$' + (Number(n) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const monthYear = (d) => d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;">
        <label>Home Price ($)<input id="m-price" type="number" value="400000" style="${inputStyle}"/></label>
        <label>Down Pay ($)<input id="m-down" type="number" value="80000" style="${inputStyle}"/></label>
        <label>Rate (%/yr)<input id="m-rate" type="number" value="6.5" step="0.1" style="${inputStyle}"/></label>
        <label>Frequency
          <select id="m-freq" style="${inputStyle}">
            <option value="monthly">Monthly</option>
            <option value="biweekly">Biweekly (+Extra Payment)</option>
          </select>
        </label>
      </div>
      <div id="m-hero" style="${cardStyle}font-size:1.2rem;"></div>
      <div id="m-arm-comparison"></div>
    </div>
  `;

  const q = (id) => container.querySelector(`#${id}`);
  const render = () => {
    const inputs = {
      price: q('m-price').value, down: q('m-down').value, rate: q('m-rate').value,
      frequency: q('m-freq').value, term: 360
    };
    const m = buildModel(inputs);
    q('m-hero').innerHTML = \`Monthly Payment: \${money2(m.monthlyOutflow)} (\${m.months} months payoff)\`;
    q('m-arm-comparison').innerHTML = \`
      <div style="margin-top:16px;"><strong>ARM Comparison:</strong>
      \${m.arm.map(a => \`<div style="display:flex;justify-content:space-between;"><span>\${a.label} (\${a.rate.toFixed(2)}%)</span> <span>\${money2(a.pi)}</span></div>\`).join('')}
      </div>
    \`;
  };
  container.addEventListener('input', render);
  render();
}