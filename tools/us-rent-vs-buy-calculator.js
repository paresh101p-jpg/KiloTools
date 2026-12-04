/*
 * US Rent vs Buy Calculator — 100% client-side.
 * Compares net wealth of renting vs buying a home over 1-30 years,
 * factoring in mortgage principal/interest, property tax, HOA, maintenance,
 * home appreciation, rent growth, and investment opportunity cost.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

function money(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n || 0);
}

export function mount(root) {
  root.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:18px;width:100%;max-width:100%;box-sizing:border-box;">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;width:100%;box-sizing:border-box;">
        <div style="background:var(--surface);border:1px solid var(--border-outer);border-radius:12px;padding:16px;min-width:0;box-sizing:border-box;">
          <h3 style="margin:0 0 12px 0;font-size:1.05rem;">1. Home Purchase vs Rent Inputs</h3>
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
                <option value="15">15 Years</option>
              </select>
            </label>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">
            <label style="display:block;font-size:0.83rem;font-weight:600;">
              Property Tax (%/yr)
              <input id="rb-ptax" type="number" min="0" max="5" step="0.1" value="1.2" style="${inputStyle}" />
            </label>
            <label style="display:block;font-size:0.83rem;font-weight:600;">
              HOA &amp; Maint. ($/mo)
              <input id="rb-hoa" type="number" min="0" step="25" value="350" style="${inputStyle}" />
            </label>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">
            <label style="display:block;font-size:0.83rem;font-weight:600;">
              Monthly Rent ($)
              <input id="rb-rent" type="number" min="200" step="50" value="2400" style="${inputStyle}" />
            </label>
            <label style="display:block;font-size:0.83rem;font-weight:600;">
              Rent Growth (%/yr)
              <input id="rb-rgrowth" type="number" min="0" max="15" step="0.5" value="3.5" style="${inputStyle}" />
            </label>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:12px;">
            <label style="display:block;font-size:0.8rem;font-weight:600;">
              Home Growth (%)
              <input id="rb-hgrowth" type="number" min="-5" max="15" step="0.5" value="4.0" style="${inputStyle}" />
            </label>
            <label style="display:block;font-size:0.8rem;font-weight:600;">
              Invest Return (%)
              <input id="rb-inv" type="number" min="0" max="15" step="0.5" value="7.5" style="${inputStyle}" />
            </label>
            <label style="display:block;font-size:0.8rem;font-weight:600;">
              Stay (Years)
              <input id="rb-years" type="number" min="1" max="30" step="1" value="7" style="${inputStyle}" />
            </label>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button id="rb-copy" type="button" style="flex:1;min-width:120px;padding:10px 14px;border:none;border-radius:8px;background:var(--accent);color:#fff;font-weight:600;cursor:pointer;">Copy Summary</button>
            <button id="rb-reset" type="button" style="padding:10px 14px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;">Reset</button>
          </div>
          <div id="rb-msg" style="font-size:0.8rem;color:var(--accent);margin-top:8px;min-height:18px;"></div>
        </div>

        <div style="background:var(--surface);border:1px solid var(--border-outer);border-radius:12px;padding:16px;min-width:0;box-sizing:border-box;display:flex;flex-direction:column;gap:12px;">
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
        </div>
      </div>
    </div>
  `;

  const ids = ['rb-price', 'rb-down', 'rb-rate', 'rb-term', 'rb-ptax', 'rb-hoa', 'rb-rent', 'rb-rgrowth', 'rb-hgrowth', 'rb-inv', 'rb-years'];
  const els = Object.fromEntries(ids.map((id) => [id, root.querySelector(`#${id}`)]));
  const msgEl = root.querySelector('#rb-msg');
  let lastSummary = '';

  function simulate(years, params) {
    const { price, downPct, rate, termYears, ptaxRate, hoaMo, rentMo, rentGrowth, homeGrowth, invReturn } = params;
    const down = price * (downPct / 100);
    const closingBuy = price * 0.03;
    const loan = Math.max(0, price - down);
    const rMo = (rate / 100) / 12;
    const nMo = termYears * 12;
    const piMo = rMo > 0 ? (loan * rMo * Math.pow(1 + rMo, nMo)) / (Math.pow(1 + rMo, nMo) - 1) : (loan / nMo);

    let balance = loan;
    let homeVal = price;
    let curRent = rentMo;
    let renterPortfolio = down + closingBuy;
    const rInvMo = Math.pow(1 + invReturn / 100, 1 / 12) - 1;

    for (let y = 1; y <= years; y++) {
      const propTaxMo = (homeVal * (ptaxRate / 100)) / 12;
      const buyOutflowMo = (y <= termYears ? piMo : 0) + propTaxMo + hoaMo;
      for (let m = 0; m < 12; m++) {
        if (balance > 0 && y <= termYears) {
          const interest = balance * rMo;
          const principal = Math.min(balance, piMo - interest);
          balance -= principal;
        }
        const diff = buyOutflowMo - curRent;
        renterPortfolio = renterPortfolio * (1 + rInvMo) + diff;
      }
      homeVal *= (1 + homeGrowth / 100);
      curRent *= (1 + rentGrowth / 100);
    }

    const sellingCost = homeVal * 0.06;
    const buyNet = homeVal - sellingCost - balance;
    return { buyNet, rentNet: renterPortfolio, piMo, buyOutflowYr1: piMo + (price * (ptaxRate / 100)) / 12 + hoaMo, homeVal, balance };
  }

  function update() {
    const params = {
      price: Math.max(50000, Number(els['rb-price'].value) || 0),
      downPct: Math.max(0, Math.min(100, Number(els['rb-down'].value) || 0)),
      rate: Math.max(0, Number(els['rb-rate'].value) || 0),
      termYears: Number(els['rb-term'].value) || 30,
      ptaxRate: Math.max(0, Number(els['rb-ptax'].value) || 0),
      hoaMo: Math.max(0, Number(els['rb-hoa'].value) || 0),
      rentMo: Math.max(0, Number(els['rb-rent'].value) || 0),
      rentGrowth: Math.max(0, Number(els['rb-rgrowth'].value) || 0),
      homeGrowth: Number(els['rb-hgrowth'].value) || 0,
      invReturn: Math.max(0, Number(els['rb-inv'].value) || 0)
    };
    const years = Math.max(1, Math.min(30, Math.round(Number(els['rb-years'].value) || 7)));

    const res = simulate(years, params);
    let breakEven = null;
    for (let y = 1; y <= 30; y++) {
      const s = simulate(y, params);
      if (s.buyNet >= s.rentNet) {
        breakEven = y;
        break;
      }
    }

    const diff = res.buyNet - res.rentNet;
    const buyWins = diff >= 0;

    root.querySelector('#rb-yr-lbl').textContent = String(years);
    root.querySelector('#rb-verdict').textContent = buyWins ? 'Buying Wins' : 'Renting Wins';
    root.querySelector('#rb-diff').textContent = `${buyWins ? 'Buying' : 'Renting'} leaves you ${money(Math.abs(diff))} ahead`;
    root.querySelector('#rb-buy-net').textContent = money(res.buyNet);
    root.querySelector('#rb-rent-net').textContent = money(res.rentNet);

    const rows = [
      ['Monthly Mortgage (P&I)', money(res.piMo)],
      ['Total Monthly Buy Cost (Yr 1)', money(res.buyOutflowYr1)],
      ['Starting Monthly Rent', money(params.rentMo)],
      [`Home Value in ${years} Yrs`, money(res.homeVal)],
      [`Remaining Loan in ${years} Yrs`, money(res.balance)],
      ['Buy Break-Even Year', breakEven ? `Year ${breakEven}` : '30+ Years']
    ];

    root.querySelector('#rb-breakdown').innerHTML = rows.map(([l, v]) => `
      <div style="display:flex;justify-content:space-between;gap:8px;">
        <span style="opacity:0.85;">${l}</span>
        <strong style="white-space:nowrap;">${v}</strong>
      </div>
    `).join('');

    lastSummary = `US Rent vs Buy (${years} Yrs)\nVerdict: ${buyWins ? 'Buying Wins' : 'Renting Wins'} by ${money(Math.abs(diff))}\nBuy Net Wealth: ${money(res.buyNet)}\nRent + Invest Wealth: ${money(res.rentNet)}\nBreak-Even: ${breakEven ? `Year ${breakEven}` : '30+ Years'}`;
  }

  ids.forEach((id) => {
    els[id].addEventListener('input', update);
    els[id].addEventListener('change', update);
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
    els['rb-price'].value = '420000';
    els['rb-down'].value = '20';
    els['rb-rate'].value = '6.5';
    els['rb-term'].value = '30';
    els['rb-ptax'].value = '1.2';
    els['rb-hoa'].value = '350';
    els['rb-rent'].value = '2400';
    els['rb-rgrowth'].value = '3.5';
    els['rb-hgrowth'].value = '4.0';
    els['rb-inv'].value = '7.5';
    els['rb-years'].value = '7';
    msgEl.textContent = '';
    update();
  });

  update();
}
