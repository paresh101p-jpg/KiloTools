/*
 * US Rent vs Buy Calculator — 100% client-side.
 * Compares net wealth of renting vs buying a home over 1-30 years,
 * factoring in mortgage principal/interest, property tax, insurance, HOA,
 * maintenance, home appreciation, rent growth, and investment opportunity cost.
 *
 * Features:
 *  1. Location-based defaults (state property tax, insurance, rent growth)
 *  2. Home appreciation vs investment return sensitivity grid
 *  3. Alternative investment benchmarks (S&P 500, REITs, bonds, HYSA, custom)
 *  4. Year-by-year amortization + cash-flow schedule with CSV download
 *  5. Selling-timeline sensitivity (sell at year 3 vs 7 vs 15 ...)
 */

const inputStyle =
  'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);' +
  'border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = inputStyle;
const cardStyle =
  'background:var(--surface);border:1px solid var(--border-outer);border-radius:12px;' +
  'padding:16px;min-width:0;box-sizing:border-box;';
const thStyle =
  'text-align:left;padding:8px 10px;font-size:0.74rem;letter-spacing:.03em;' +
  'text-transform:uppercase;opacity:0.7;white-space:nowrap;border-bottom:1px solid var(--border-outer);';
const tdStyle =
  'padding:7px 10px;font-size:0.82rem;white-space:nowrap;border-bottom:1px solid var(--border-outer);';

const GREEN = '#10b981';
const RED = '#ef4444';

/* Approximate 2025 statewide averages: effective property tax rate (%),
 * average annual homeowners insurance ($), average rent growth (%/yr). */
const STATE_DATA = {
  AL: ['Alabama', 0.39, 2000, 3.0],
  AK: ['Alaska', 0.94, 1300, 2.5],
  AZ: ['Arizona', 0.60, 1500, 4.0],
  AR: ['Arkansas', 0.62, 2300, 3.0],
  CA: ['California', 0.71, 1300, 3.0],
  CO: ['Colorado', 0.51, 2600, 3.5],
  CT: ['Connecticut', 1.81, 1800, 2.5],
  DE: ['Delaware', 0.53, 1100, 3.0],
  DC: ['District of Columbia', 0.55, 1500, 2.5],
  FL: ['Florida', 0.82, 4600, 3.5],
  GA: ['Georgia', 0.81, 2000, 3.5],
  HI: ['Hawaii', 0.28, 1200, 3.0],
  ID: ['Idaho', 0.63, 1400, 4.0],
  IL: ['Illinois', 1.95, 1900, 2.5],
  IN: ['Indiana', 0.80, 1700, 3.0],
  IA: ['Iowa', 1.43, 2000, 2.5],
  KS: ['Kansas', 1.32, 2500, 2.5],
  KY: ['Kentucky', 0.81, 2000, 3.0],
  LA: ['Louisiana', 0.51, 3200, 2.5],
  ME: ['Maine', 1.09, 1300, 2.5],
  MD: ['Maryland', 0.99, 1500, 2.5],
  MA: ['Massachusetts', 1.05, 1800, 2.5],
  MI: ['Michigan', 1.33, 1600, 3.0],
  MN: ['Minnesota', 1.05, 2300, 3.0],
  MS: ['Mississippi', 0.72, 2300, 2.5],
  MO: ['Missouri', 0.93, 2000, 2.5],
  MT: ['Montana', 0.70, 2000, 3.0],
  NE: ['Nebraska', 1.46, 2300, 2.5],
  NV: ['Nevada', 0.53, 1300, 3.5],
  NH: ['New Hampshire', 1.86, 1200, 2.5],
  NJ: ['New Jersey', 2.20, 1500, 2.0],
  NM: ['New Mexico', 0.67, 2000, 3.0],
  NY: ['New York', 1.40, 1700, 2.5],
  NC: ['North Carolina', 0.75, 2000, 3.5],
  ND: ['North Dakota', 0.98, 2000, 2.5],
  OH: ['Ohio', 1.36, 1400, 2.5],
  OK: ['Oklahoma', 0.85, 3400, 2.5],
  OR: ['Oregon', 0.93, 1000, 3.0],
  PA: ['Pennsylvania', 1.34, 1200, 2.5],
  RI: ['Rhode Island', 1.40, 1600, 2.5],
  SC: ['South Carolina', 0.55, 2100, 3.5],
  SD: ['South Dakota', 1.17, 2200, 2.5],
  TN: ['Tennessee', 0.63, 2000, 3.0],
  TX: ['Texas', 1.68, 4000, 3.0],
  UT: ['Utah', 0.53, 1200, 3.5],
  VT: ['Vermont', 1.83, 1200, 2.5],
  VA: ['Virginia', 0.80, 1600, 3.0],
  WA: ['Washington', 0.87, 1300, 3.5],
  WV: ['West Virginia', 0.55, 1600, 2.5],
  WI: ['Wisconsin', 1.53, 1400, 2.5],
  WY: ['Wyoming', 0.55, 1700, 2.5]
};

/* Long-run nominal return assumptions, editable after selection. */
const BENCHMARKS = {
  sp500: { label: 'S&P 500 index fund (~10.0%)', rate: 10.0 },
  total: { label: 'Total US stock market (~9.5%)', rate: 9.5 },
  balanced: { label: '60/40 stocks & bonds (~6.5%)', rate: 6.5 },
  reits: { label: 'REITs / real estate fund (~7.0%)', rate: 7.0 },
  bonds: { label: 'Investment-grade bonds (~5.0%)', rate: 5.0 },
  hysa: { label: 'High-yield savings / T-bills (~4.0%)', rate: 4.0 },
  custom: { label: 'Custom rate (use the field)', rate: null }
};

function money(n) {
  const v = Number.isFinite(n) ? n : 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(v);
}

function compact(n) {
  const v = Number.isFinite(n) ? n : 0;
  const sign = v < 0 ? '-' : '';
  const a = Math.abs(v);
  if (a >= 1000000) return `${sign}$${(a / 1000000).toFixed(1)}M`;
  if (a >= 1000) return `${sign}$${Math.round(a / 1000)}k`;
  return `${sign}$${Math.round(a)}`;
}

export function mount(root) {
  const stateOptions = Object.keys(STATE_DATA)
    .map((code) => `<option value="${code}">${STATE_DATA[code][0]}</option>`)
    .join('');
  const benchOptions = Object.keys(BENCHMARKS)
    .map((k) => `<option value="${k}">${BENCHMARKS[k].label}</option>`)
    .join('');

  root.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:18px;width:100%;max-width:100%;box-sizing:border-box;">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;width:100%;box-sizing:border-box;">

        <section style="${cardStyle}">
          <h3 style="margin:0 0 12px 0;font-size:1.05rem;">1. Your Scenario</h3>

          <label style="display:block;font-size:0.83rem;font-weight:600;margin-bottom:2px;">
            State (auto-fills local tax &amp; insurance)
            <select id="rb-state" style="${selectStyle}">${stateOptions}</select>
          </label>
          <div id="rb-state-note" style="font-size:0.74rem;opacity:0.75;margin:6px 0 12px;line-height:1.4;"></div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">
            <label style="display:block;font-size:0.83rem;font-weight:600;">
              Home Price ($)
              <input id="rb-price" type="number" min="50000" step="5000" value="420000" style="${inputStyle}" />
            </label>
            <label style="display:block;font-size:0.83rem;font-weight:600;">
              Down Payment (%)
              <input id="rb-down" type="number" min="0" max="100" step="1" value="20" style="${inputStyle}" />
            </label>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">
            <label style="display:block;font-size:0.83rem;font-weight:600;">
              Mortgage Rate (%)
              <input id="rb-rate" type="number" min="0" max="15" step="0.125" value="6.5" style="${inputStyle}" />
            </label>
            <label style="display:block;font-size:0.83rem;font-weight:600;">
              Loan Term
              <select id="rb-term" style="${selectStyle}">
                <option value="30">30 Years</option>
                <option value="20">20 Years</option>
                <option value="15">15 Years</option>
                <option value="10">10 Years</option>
              </select>
            </label>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">
            <label style="display:block;font-size:0.83rem;font-weight:600;">
              Property Tax (%/yr)
              <input id="rb-ptax" type="number" min="0" max="5" step="0.05" value="1.2" style="${inputStyle}" />
            </label>
            <label style="display:block;font-size:0.83rem;font-weight:600;">
              Home Insurance (%/yr)
              <input id="rb-ins" type="number" min="0" max="5" step="0.05" value="0.6" style="${inputStyle}" />
            </label>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">
            <label style="display:block;font-size:0.83rem;font-weight:600;">
              HOA + Maintenance ($/mo)
              <input id="rb-hoa" type="number" min="0" step="25" value="350" style="${inputStyle}" />
            </label>
            <label style="display:block;font-size:0.83rem;font-weight:600;">
              Monthly Rent ($)
              <input id="rb-rent" type="number" min="200" step="50" value="2400" style="${inputStyle}" />
            </label>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">
            <label style="display:block;font-size:0.83rem;font-weight:600;">
              Rent Growth (%/yr)
              <input id="rb-rgrowth" type="number" min="0" max="15" step="0.25" value="3.5" style="${inputStyle}" />
            </label>
            <label style="display:block;font-size:0.83rem;font-weight:600;">
              Home Appreciation (%/yr)
              <input id="rb-hgrowth" type="number" min="-10" max="20" step="0.25" value="4.0" style="${inputStyle}" />
            </label>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">
            <label style="display:block;font-size:0.83rem;font-weight:600;">
              Rent Savings Invested In
              <select id="rb-bench" style="${selectStyle}">${benchOptions}</select>
            </label>
            <label style="display:block;font-size:0.83rem;font-weight:600;">
              Investment Return (%/yr)
              <input id="rb-inv" type="number" min="0" max="20" step="0.25" value="7.5" style="${inputStyle}" />
            </label>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;">
            <label style="display:block;font-size:0.83rem;font-weight:600;">
              Planning Horizon (Years)
              <input id="rb-years" type="number" min="1" max="30" step="1" value="7" style="${inputStyle}" />
            </label>
            <label style="display:block;font-size:0.83rem;font-weight:600;">
              Sell / Move Out In Year
              <select id="rb-sell" style="${selectStyle}"></select>
            </label>
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button id="rb-copy" type="button" style="flex:1;min-width:130px;padding:10px 14px;border:none;border-radius:8px;background:var(--accent);color:#fff;font-weight:600;cursor:pointer;">Copy Summary</button>
            <button id="rb-print" type="button" style="padding:10px 14px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;">Print / PDF</button>
            <button id="rb-reset" type="button" style="padding:10px 14px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;">Reset</button>
          </div>
          <div id="rb-msg" style="font-size:0.8rem;color:var(--accent);margin-top:8px;min-height:18px;"></div>
        </section>

        <section style="${cardStyle}display:flex;flex-direction:column;gap:12px;">
          <h3 style="margin:0;font-size:1.05rem;">2. Financial Verdict</h3>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:14px;">
            <div style="font-size:0.8rem;opacity:0.75;">Better Option After <span id="rb-yr-lbl">7</span> Years</div>
            <div id="rb-verdict" style="font-size:1.4rem;font-weight:800;color:var(--accent);margin-top:4px;">Buying Wins</div>
            <div id="rb-diff" style="font-size:0.85rem;opacity:0.85;margin-top:4px;"></div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
              <div style="font-size:0.78rem;opacity:0.75;">Buy Net Wealth</div>
              <div id="rb-buy-net" style="font-size:1.2rem;font-weight:800;margin-top:4px;">$0</div>
            </div>
            <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
              <div style="font-size:0.78rem;opacity:0.75;">Rent + Invest Wealth</div>
              <div id="rb-rent-net" style="font-size:1.2rem;font-weight:800;margin-top:4px;">$0</div>
            </div>
          </div>
          <div id="rb-breakdown" style="display:flex;flex-direction:column;gap:8px;font-size:0.88rem;border-top:1px solid var(--border-outer);padding-top:10px;"></div>
        </section>
      </div>

      <section style="${cardStyle}">
        <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:baseline;">
          <h3 style="margin:0;font-size:1.05rem;">3. Selling Timeline Sensitivity</h3>
          <span style="font-size:0.76rem;opacity:0.7;">What if you sell earlier than planned?</span>
        </div>
        <div style="overflow-x:auto;margin-top:10px;-webkit-overflow-scrolling:touch;">
          <table id="rb-sell-table" style="width:100%;border-collapse:collapse;min-width:520px;"></table>
        </div>
      </section>

      <section style="${cardStyle}">
        <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:flex-end;">
          <h3 style="margin:0;font-size:1.05rem;">4. Appreciation vs Return Sensitivity</h3>
          <label style="font-size:0.8rem;font-weight:600;">
            Swing
            <select id="rb-step" style="${selectStyle}max-width:110px;">
              <option value="1">±1%</option>
              <option value="2" selected>±2%</option>
              <option value="3">±3%</option>
            </select>
          </label>
        </div>
        <p style="margin:8px 0 0;font-size:0.78rem;opacity:0.72;line-height:1.45;">
          Green means buying leaves you ahead; red means renting plus investing wins. Columns move home appreciation, rows move the investment return.
        </p>
        <div style="overflow-x:auto;margin-top:10px;-webkit-overflow-scrolling:touch;">
          <table id="rb-sens-table" style="width:100%;border-collapse:collapse;min-width:520px;"></table>
        </div>
      </section>

      <section style="${cardStyle}">
        <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:baseline;">
          <h3 style="margin:0;font-size:1.05rem;">5. Year-by-Year Amortization &amp; Cash Flow</h3>
          <button id="rb-csv" type="button" style="padding:8px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.82rem;font-weight:600;cursor:pointer;">⬇ Download CSV</button>
        </div>
        <div style="overflow-x:auto;margin-top:10px;-webkit-overflow-scrolling:touch;">
          <table id="rb-sched-table" style="width:100%;border-collapse:collapse;min-width:720px;"></table>
        </div>
      </section>
    </div>
  `;

  const ids = [
    'rb-state', 'rb-price', 'rb-down', 'rb-rate', 'rb-term', 'rb-ptax', 'rb-ins',
    'rb-hoa', 'rb-rent', 'rb-rgrowth', 'rb-hgrowth', 'rb-bench', 'rb-inv', 'rb-years', 'rb-sell', 'rb-step'
  ];
  const els = Object.fromEntries(ids.map((id) => [id, root.querySelector(`#${id}`)]));
  const msgEl = root.querySelector('#rb-msg');
  const stateNote = root.querySelector('#rb-state-note');
  const sellSel = els['rb-sell'];
  let lastSummary = '';
  let lastSchedule = [];
  let lastParams = null;

  /* Populate the "sell in year" selector 1..30 */
  for (let y = 1; y <= 30; y++) {
    const opt = document.createElement('option');
    opt.value = String(y);
    opt.textContent = `Year ${y}`;
    if (y === 7) opt.selected = true;
    sellSel.appendChild(opt);
  }

  function simulate(p, horizon) {
    const price = p.price;
    const down = price * (p.downPct / 100);
    const closingBuy = price * 0.03;
    const loan = Math.max(0, price - down);
    const rMo = p.rate / 100 / 12;
    const nMo = Math.max(1, p.termYears * 12);
    const piMo = rMo > 0
      ? (loan * rMo * Math.pow(1 + rMo, nMo)) / (Math.pow(1 + rMo, nMo) - 1)
      : loan / nMo;

    let balance = loan;
    let homeVal = price;
    let curRent = p.rentMo;
    /* A renter invests the down payment + closing costs they did not spend. */
    let portfolio = down + closingBuy;
    const rInvMo = Math.pow(1 + p.invReturn / 100, 1 / 12) - 1;
    const ptaxMo0 = (homeVal * (p.ptaxRate / 100)) / 12;
    const insMo0 = (homeVal * (p.insPct / 100)) / 12;

    const rows = [];
    for (let y = 1; y <= horizon; y++) {
      const propTaxMo = (homeVal * (p.ptaxRate / 100)) / 12;
      const insMo = (homeVal * (p.insPct / 100)) / 12;
      const piThisYr = y <= p.termYears ? piMo : 0;
      const buyMo = piThisYr + propTaxMo + insMo + p.hoaMo;

      let interestYr = 0;
      let principalYr = 0;
      let rentPaidYr = 0;
      let cashDiffYr = 0;

      for (let m = 0; m < 12; m++) {
        if (balance > 0 && y <= p.termYears) {
          const interest = balance * rMo;
          const principal = Math.min(balance, piMo - interest);
          balance -= principal;
          interestYr += interest;
          principalYr += principal;
        }
        const diff = buyMo - curRent;
        portfolio = portfolio * (1 + rInvMo) + diff;
        cashDiffYr += diff;
        rentPaidYr += curRent;
      }

      const rentThisYr = curRent;
      homeVal *= 1 + p.homeGrowth / 100;
      curRent *= 1 + p.rentGrowth / 100;

      const sellingCost = homeVal * 0.06;
      const buyNet = homeVal - sellingCost - balance;
      const equity = homeVal - balance;

      rows.push({
        year: y,
        homeVal,
        balance,
        equity,
        sellCost: sellingCost,
        buyNet,
        rentNet: portfolio,
        diff: buyNet - portfolio,
        rentMo: rentThisYr,
        buyMo,
        piMo: piThisYr,
        interestYr,
        principalYr,
        rentPaidYr,
        cashDiffYr
      });
    }

    return {
      rows,
      piMo,
      down,
      closingBuy,
      loan,
      buyOutflowYr1: piMo + ptaxMo0 + insMo0 + p.hoaMo
    };
  }

  function readParams() {
    return {
      price: Math.max(50000, Number(els['rb-price'].value) || 0),
      downPct: Math.max(0, Math.min(100, Number(els['rb-down'].value) || 0)),
      rate: Math.max(0, Number(els['rb-rate'].value) || 0),
      termYears: Number(els['rb-term'].value) || 30,
      ptaxRate: Math.max(0, Number(els['rb-ptax'].value) || 0),
      insPct: Math.max(0, Number(els['rb-ins'].value) || 0),
      hoaMo: Math.max(0, Number(els['rb-hoa'].value) || 0),
      rentMo: Math.max(0, Number(els['rb-rent'].value) || 0),
      rentGrowth: Math.max(0, Math.min(15, Number(els['rb-rgrowth'].value) || 0)),
      homeGrowth: Math.max(-10, Math.min(20, Number(els['rb-hgrowth'].value) || 0)),
      invReturn: Math.max(0, Number(els['rb-inv'].value) || 0)
    };
  }

  function applyState(code, keepOverrides) {
    const s = STATE_DATA[code];
    if (!s) return;
    stateNote.textContent =
      `${s[0]} averages: ${s[1].toFixed(2)}% effective property tax, ` +
      `about ${money(s[2])}/yr insurance, ${s[3].toFixed(1)}% rent growth.`;
    if (!keepOverrides) {
      els['rb-ptax'].value = String(s[1]);
      els['rb-rgrowth'].value = String(s[3]);
      const price = Math.max(50000, Number(els['rb-price'].value) || 0);
      els['rb-ins'].value = String(Math.round((s[2] / price) * 100 * 100) / 100);
    }
    try { localStorage.setItem('kilotools_rb_state', code); } catch {}
  }

  function fmtPct(n) {
    return `${n > 0 ? '+' : ''}${n.toFixed(1)}%`;
  }

  function renderSellTable(allRows, selectedYear) {
    const table = root.querySelector('#rb-sell-table');
    const miles = [1, 3, 5, 7, 10, 15, 20, 25, 30].filter((y) => y <= 30);
    if (!miles.includes(selectedYear)) miles.push(selectedYear);
    miles.sort((a, b) => a - b);

    let html = `<thead><tr>
      <th style="${thStyle}">Sell in Year</th>
      <th style="${thStyle}text-align:right;">Buy Net</th>
      <th style="${thStyle}text-align:right;">Rent + Invest</th>
      <th style="${thStyle}text-align:right;">Advantage</th>
      <th style="${thStyle}">Winner</th>
    </tr></thead><tbody>`;

    miles.forEach((y) => {
      const r = allRows[y - 1];
      if (!r) return;
      const buyAhead = r.diff >= 0;
      const isSel = y === selectedYear;
      html += `<tr style="${isSel ? 'background:color-mix(in srgb, var(--accent) 10%, transparent);font-weight:600;' : ''}">
        <td style="${tdStyle}">Year ${y}${isSel ? ' (planned)' : ''}</td>
        <td style="${tdStyle}text-align:right;">${money(r.buyNet)}</td>
        <td style="${tdStyle}text-align:right;">${money(r.rentNet)}</td>
        <td style="${tdStyle}text-align:right;color:${buyAhead ? GREEN : RED};font-weight:700;">${buyAhead ? '+' : '−'}${money(Math.abs(r.diff))}</td>
        <td style="${tdStyle}color:${buyAhead ? GREEN : RED};font-weight:600;">${buyAhead ? 'Buy' : 'Rent'}</td>
      </tr>`;
    });

    html += '</tbody>';
    table.innerHTML = html;
  }

  function renderSensitivity(p, horizon) {
    const step = Number(els['rb-step'].value) || 2;
    const table = root.querySelector('#rb-sens-table');
    const deltas = [-step, 0, step];
    const base = p;

    let html = `<thead><tr>
      <th style="${thStyle}">Return ↓ / Appreciation →</th>
      ${deltas.map((d) => `<th style="${thStyle}text-align:right;">${fmtPct(base.homeGrowth + d)}</th>`).join('')}
    </tr></thead><tbody>`;

    deltas.forEach((rd) => {
      const inv = Math.max(0, base.invReturn + rd);
      html += `<tr>
        <td style="${tdStyle}font-weight:600;">${fmtPct(inv)} return</td>`;
      deltas.forEach((hd) => {
        const variant = Object.assign({}, base, {
          homeGrowth: base.homeGrowth + hd,
          invReturn: inv
        });
        const res = simulate(variant, horizon);
        const row = res.rows[horizon - 1];
        const diff = row ? row.diff : 0;
        const buyAhead = diff >= 0;
        const bg = buyAhead ? 'rgba(16,185,129,0.13)' : 'rgba(239,68,68,0.13)';
        const isBase = rd === 0 && hd === 0;
        html += `<td style="${tdStyle}text-align:right;background:${bg};color:${buyAhead ? GREEN : RED};font-weight:700;${isBase ? 'box-shadow:inset 0 0 0 2px var(--accent);' : ''}">
          ${buyAhead ? '+' : '−'}${compact(Math.abs(diff))}
        </td>`;
      });
      html += '</tr>';
    });

    html += '</tbody>';
    table.innerHTML = html;
  }

  function renderSchedule(rows, years, p, piMo) {
    const table = root.querySelector('#rb-sched-table');
    let html = `<thead><tr>
      <th style="${thStyle}">Yr</th>
      <th style="${thStyle}text-align:right;">Home Value</th>
      <th style="${thStyle}text-align:right;">Loan Balance</th>
      <th style="${thStyle}text-align:right;">Equity</th>
      <th style="${thStyle}text-align:right;">Buy Net (after fees)</th>
      <th style="${thStyle}text-align:right;">Rent + Invest</th>
      <th style="${thStyle}text-align:right;">Monthly Buy</th>
      <th style="${thStyle}text-align:right;">Monthly Rent</th>
      <th style="${thStyle}text-align:right;">Annual Diff</th>
    </tr></thead><tbody>`;

    rows.slice(0, years).forEach((r) => {
      const buyAhead = r.diff >= 0;
      html += `<tr>
        <td style="${tdStyle}font-weight:600;">${r.year}</td>
        <td style="${tdStyle}text-align:right;">${compact(r.homeVal)}</td>
        <td style="${tdStyle}text-align:right;">${compact(r.balance)}</td>
        <td style="${tdStyle}text-align:right;">${compact(r.equity)}</td>
        <td style="${tdStyle}text-align:right;">${compact(r.buyNet)}</td>
        <td style="${tdStyle}text-align:right;">${compact(r.rentNet)}</td>
        <td style="${tdStyle}text-align:right;">${money(r.buyMo)}</td>
        <td style="${tdStyle}text-align:right;">${money(r.rentMo)}</td>
        <td style="${tdStyle}text-align:right;color:${buyAhead ? GREEN : RED};font-weight:600;">${buyAhead ? '+' : '−'}${compact(Math.abs(r.diff))}</td>
      </tr>`;
    });

    html += '</tbody>';
    table.innerHTML = html;
    lastSchedule = rows.slice(0, years);
    lastParams = p;
    return piMo;
  }

  function update() {
    const p = readParams();
    const years = Math.max(1, Math.min(30, Math.round(Number(els['rb-years'].value) || 7)));
    const sellYear = Math.max(1, Math.min(30, Math.round(Number(els['rb-sell'].value) || years)));

    const res = simulate(p, 30);
    const row = res.rows[years - 1] || res.rows[res.rows.length - 1];
    const diff = row.diff;
    const buyWins = diff >= 0;

    let breakEven = null;
    for (let i = 0; i < res.rows.length; i++) {
      if (res.rows[i].diff >= 0) { breakEven = res.rows[i].year; break; }
    }

    root.querySelector('#rb-yr-lbl').textContent = String(years);
    root.querySelector('#rb-verdict').textContent = buyWins ? 'Buying Wins' : 'Renting Wins';
    root.querySelector('#rb-verdict').style.color = buyWins ? GREEN : RED;
    root.querySelector('#rb-diff').textContent =
      `${buyWins ? 'Buying' : 'Renting'} leaves you ${money(Math.abs(diff))} ahead after ${years} year${years === 1 ? '' : 's'}`;
    root.querySelector('#rb-buy-net').textContent = money(row.buyNet);
    root.querySelector('#rb-rent-net').textContent = money(row.rentNet);

    const sellRow = res.rows[sellYear - 1];
    const rows = [
      ['Monthly Mortgage (P&I)', money(res.piMo)],
      ['Total Monthly Buy Cost (Yr 1)', money(res.buyOutflowYr1)],
      ['Starting Monthly Rent', money(p.rentMo)],
      [`Home Value in ${years} Yrs`, money(row.homeVal)],
      [`Remaining Loan in ${years} Yrs`, money(row.balance)],
      [`Equity If Sold in Yr ${years}`, money(row.equity)],
      ['Buy Break-Even Year', breakEven ? `Year ${breakEven}` : '30+ Years'],
      [`Net If Sold in Year ${sellYear}`, `${money(sellRow.buyNet)} ${sellRow.diff >= 0 ? '(buying ahead)' : '(renting ahead)'}`]
    ];

    root.querySelector('#rb-breakdown').innerHTML = rows
      .map(
        ([l, v]) => `<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <span style="opacity:0.85;">${l}</span>
          <strong style="white-space:nowrap;">${v}</strong>
        </div>`
      )
      .join('');

    renderSellTable(res.rows, sellYear);
    renderSensitivity(p, years);
    renderSchedule(res.rows, years, p, res.piMo);

    lastSummary =
      `US Rent vs Buy (${years} Yrs, ${STATE_DATA[els['rb-state'].value][0]})\n` +
      `Verdict: ${buyWins ? 'Buying Wins' : 'Renting Wins'} by ${money(Math.abs(diff))}\n` +
      `Buy Net Wealth: ${money(row.buyNet)}\n` +
      `Rent + Invest Wealth: ${money(row.rentNet)}\n` +
      `Break-Even: ${breakEven ? `Year ${breakEven}` : '30+ Years'}\n` +
      `Assumptions: ${p.homeGrowth}% appreciation, ${p.invReturn}% investment return, ` +
      `${p.ptaxRate}% property tax, ${p.rentGrowth}% rent growth`;
  }

  function downloadCsv() {
    if (!lastSchedule.length) return;
    const head = [
      'Year', 'Home Value', 'Loan Balance', 'Equity', 'Selling Costs',
      'Buy Net Wealth', 'Rent+Invest Wealth', 'Buy Advantage',
      'Monthly Buy Cost', 'Monthly Rent', 'Interest Paid', 'Principal Paid', 'Rent Paid'
    ];
    const lines = [head.join(',')];
    lastSchedule.forEach((r) => {
      lines.push([
        r.year,
        Math.round(r.homeVal), Math.round(r.balance), Math.round(r.equity), Math.round(r.sellCost),
        Math.round(r.buyNet), Math.round(r.rentNet), Math.round(r.diff),
        Math.round(r.buyMo), Math.round(r.rentMo), Math.round(r.interestYr),
        Math.round(r.principalYr), Math.round(r.rentPaidYr)
      ].join(','));
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kilo-rent-vs-buy-schedule.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    msgEl.textContent = 'CSV downloaded — year-by-year schedule saved.';
    setTimeout(() => { msgEl.textContent = ''; }, 3000);
  }

  /* --- Events --------------------------------------------------------- */

  els['rb-state'].addEventListener('change', () => {
    applyState(els['rb-state'].value, false);
    update();
  });

  els['rb-bench'].addEventListener('change', () => {
    const b = BENCHMARKS[els['rb-bench'].value];
    if (b && b.rate !== null) {
      els['rb-inv'].value = String(b.rate);
      try { localStorage.setItem('kilotools_rb_bench', els['rb-bench'].value); } catch {}
    }
    update();
  });

  els['rb-inv'].addEventListener('input', () => {
    const cur = Number(els['rb-inv'].value);
    const match = Object.keys(BENCHMARKS).find(
      (k) => BENCHMARKS[k].rate !== null && Math.abs(BENCHMARKS[k].rate - cur) < 0.001
    );
    els['rb-bench'].value = match || 'custom';
    update();
  });

  els['rb-sell'].addEventListener('change', update);

  ids.forEach((id) => {
    if (['rb-state', 'rb-bench', 'rb-sell', 'rb-inv'].includes(id)) return;
    els[id].addEventListener('input', update);
    els[id].addEventListener('change', update);
  });

  root.querySelector('#rb-csv').addEventListener('click', downloadCsv);

  root.querySelector('#rb-print').addEventListener('click', () => {
    const w = window.open('', '_blank');
    if (!w) {
      msgEl.textContent = 'Allow pop-ups to print this schedule.';
      return;
    }
    const rowsHtml = lastSchedule.map((r) => `<tr>
      <td>${r.year}</td><td>${money(r.homeVal)}</td><td>${money(r.balance)}</td>
      <td>${money(r.equity)}</td><td>${money(r.buyNet)}</td><td>${money(r.rentNet)}</td>
      <td>${money(r.diff)}</td></tr>`).join('');
    const doc = w.document;
    if (!doc || !doc.body) {
      msgEl.textContent = 'Print preview is blocked in this browser.';
      return;
    }
    doc.title = 'Tools Maya — Rent vs Buy Schedule';
    doc.body.style.cssText = 'font-family:system-ui,sans-serif;padding:24px;color:#111;';
    doc.body.innerHTML = `<h1 style="font-size:18px;margin:0 0 6px;">US Rent vs Buy — Year-by-Year Schedule</h1>
      <p style="font-size:12px;color:#444;margin:0 0 14px;">${lastSummary.replace(/\n/g, ' · ')}</p>
      <table style="width:100%;border-collapse:collapse;font-size:12px;">
        <thead><tr>
          <th style="text-align:left;border-bottom:1px solid #999;padding:6px;">Year</th>
          <th style="text-align:right;border-bottom:1px solid #999;padding:6px;">Home Value</th>
          <th style="text-align:right;border-bottom:1px solid #999;padding:6px;">Loan Balance</th>
          <th style="text-align:right;border-bottom:1px solid #999;padding:6px;">Equity</th>
          <th style="text-align:right;border-bottom:1px solid #999;padding:6px;">Buy Net</th>
          <th style="text-align:right;border-bottom:1px solid #999;padding:6px;">Rent + Invest</th>
          <th style="text-align:right;border-bottom:1px solid #999;padding:6px;">Advantage</th>
        </tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <p style="font-size:11px;color:#666;margin-top:14px;">Generated locally in your browser by Tools Maya. Estimates only — not financial advice.</p>`;
    w.focus();
    w.print();
  });

  root.querySelector('#rb-copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(lastSummary);
      msgEl.textContent = 'Summary copied to clipboard!';
      setTimeout(() => { msgEl.textContent = ''; }, 2500);
    } catch {
      msgEl.textContent = 'Copy failed — please copy manually.';
    }
  });

  root.querySelector('#rb-reset').addEventListener('click', () => {
    els['rb-state'].value = 'CA';
    els['rb-price'].value = '420000';
    els['rb-down'].value = '20';
    els['rb-rate'].value = '6.5';
    els['rb-term'].value = '30';
    els['rb-hoa'].value = '350';
    els['rb-rent'].value = '2400';
    els['rb-hgrowth'].value = '4.0';
    els['rb-bench'].value = 'total';
    els['rb-inv'].value = '9.5';
    els['rb-years'].value = '7';
    els['rb-sell'].value = '7';
    els['rb-step'].value = '2';
    applyState('CA', false);
    msgEl.textContent = '';
    update();
  });

  /* --- Boot ----------------------------------------------------------- */

  let savedState = 'CA';
  let savedBench = 'total';
  try {
    savedState = localStorage.getItem('kilotools_rb_state') || 'CA';
    savedBench = localStorage.getItem('kilotools_rb_bench') || 'total';
  } catch {}
  if (!STATE_DATA[savedState]) savedState = 'CA';
  if (!BENCHMARKS[savedBench]) savedBench = 'total';

  els['rb-state'].value = savedState;
  els['rb-bench'].value = savedBench;
  els['rb-inv'].value = String(BENCHMARKS[savedBench].rate === null ? 9.5 : BENCHMARKS[savedBench].rate);
  applyState(savedState, false);

  update();
}
