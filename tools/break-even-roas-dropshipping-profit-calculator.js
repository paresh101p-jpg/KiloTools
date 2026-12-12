/*
 * Break-Even ROAS & Dropshipping Profit Calculator
 * Work out the advertising return you need to break even, your real profit per
 * order after fees, refunds and shipping, and the ROAS required for a target
 * margin. 100% client-side: no uploads, no signup, no ads.
 */
export function mount(container) {
  const CURRENCIES = [
    ['USD', 'US Dollar'], ['EUR', 'Euro'], ['GBP', 'British Pound'], ['INR', 'Indian Rupee'],
    ['CAD', 'Canadian Dollar'], ['AUD', 'Australian Dollar'], ['JPY', 'Japanese Yen'],
    ['AED', 'UAE Dirham'], ['SGD', 'Singapore Dollar'], ['CHF', 'Swiss Franc'],
    ['CNY', 'Chinese Yuan'], ['SAR', 'Saudi Riyal'], ['BRL', 'Brazilian Real'],
    ['MXN', 'Mexican Peso'], ['ZAR', 'South African Rand'], ['NGN', 'Nigerian Naira'],
    ['PKR', 'Pakistani Rupee'], ['BDT', 'Bangladeshi Taka'], ['IDR', 'Indonesian Rupiah'],
    ['MYR', 'Malaysian Ringgit'], ['PHP', 'Philippine Peso'], ['TRY', 'Turkish Lira'],
    ['RUB', 'Russian Ruble'], ['KRW', 'South Korean Won'], ['NZD', 'New Zealand Dollar'],
    ['SEK', 'Swedish Krona'], ['NOK', 'Norwegian Krone'], ['DKK', 'Danish Krone'],
    ['PLN', 'Polish Zloty'], ['ILS', 'Israeli Shekel'], ['EGP', 'Egyptian Pound'],
    ['VND', 'Vietnamese Dong'], ['THB', 'Thai Baht'], ['HKD', 'Hong Kong Dollar'],
    ['TWD', 'New Taiwan Dollar'], ['ARS', 'Argentine Peso'], ['CLP', 'Chilean Peso'],
    ['COP', 'Colombian Peso'], ['UAH', 'Ukrainian Hryvnia'], ['KES', 'Kenyan Shilling'],
    ['GHS', 'Ghanaian Cedi'], ['QAR', 'Qatari Riyal'], ['KWD', 'Kuwaiti Dinar'],
    ['BHD', 'Bahraini Dinar'], ['OMR', 'Omani Rial'], ['JOD', 'Jordanian Dinar'],
    ['LKR', 'Sri Lankan Rupee'], ['NPR', 'Nepalese Rupee'], ['MMK', 'Myanmar Kyat'],
    ['CZK', 'Czech Koruna'], ['HUF', 'Hungarian Forint'], ['RON', 'Romanian Leu'],
    ['BGN', 'Bulgarian Lev'], ['HRK', 'Croatian Kuna'], ['ISK', 'Icelandic Krona'],
    ['MAD', 'Moroccan Dirham'], ['DZD', 'Algerian Dinar'], ['TND', 'Tunisian Dinar'],
    ['ETB', 'Ethiopian Birr'], ['TZS', 'Tanzanian Shilling'], ['UGX', 'Ugandan Shilling']
  ];
  const CURRENCY_OPTIONS = CURRENCIES
    .map(([code, label]) => `<option value="${code}">${code} — ${label}</option>`)
    .join('');
  const RESULT_IDS = ['beRevenue', 'beContribution', 'beRoas', 'beCpa', 'beProfit', 'beMargin', 'beMonthlyRevenue', 'beMonthlyAd', 'beMonthlyProfit', 'beActualRoas', 'beTargetRoas', 'beMaxAd', 'beHealth'];

  container.innerHTML = `
    <style>
      .be-wrap { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; align-items: start; }
      @media (max-width: 860px) { .be-wrap { grid-template-columns: 1fr; } }
      .be-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 14px; display: flex; flex-direction: column; gap: 12px; }
      .be-card h3 { margin: 0; font-size: .95rem; color: #0f172a; }
      .be-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
      @media (max-width: 520px) { .be-grid { grid-template-columns: 1fr; } }
      .be-field { display: flex; flex-direction: column; gap: 4px; }
      .be-field label { font-size: .78rem; font-weight: 700; color: #334155; }
      .be-field input, .be-field select { padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 10px; font: inherit; font-size: .88rem; background: #fff; color: #0f172a; }
      .be-field small { font-size: .7rem; color: #64748b; }
      .be-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
      @media (max-width: 420px) { .be-stats { grid-template-columns: 1fr; } }
      .be-stat { background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 12px; padding: 10px 12px; }
      .be-stat.hero { grid-column: 1 / -1; background: #eff6ff; border-color: #bfdbfe; }
      .be-stat b { display: block; font-size: 1.3rem; color: #0369a1; line-height: 1.2; }
      .be-stat.hero b { font-size: 1.75rem; color: #1d4ed8; }
      .be-stat span { font-size: .74rem; color: #475569; font-weight: 600; }
      .be-stat em { display: block; font-size: .7rem; color: #64748b; font-style: normal; margin-top: 2px; }
      .be-health { font-weight: 700; }
      .be-btns { display: flex; gap: 8px; flex-wrap: wrap; }
      .be-btn { padding: 8px 14px; border-radius: 10px; border: 1px solid #cbd5e1; background: #f8fafc; font: inherit; font-size: .84rem; font-weight: 700; cursor: pointer; color: #0f172a; }
      .be-btn.primary { background: #0f172a; color: #fff; border-color: #0f172a; }
      .be-prog { display: none; width: 100%; background: #e2e8f0; border-radius: 999px; height: 7px; overflow: hidden; }
      .be-prog.show { display: block; }
      .be-prog i { display: block; height: 100%; width: 0%; background: #10b981; transition: width .15s; }
      .be-status { font-size: .8rem; color: #475569; min-height: 18px; }
      .be-tablewrap { overflow-x: auto; -webkit-overflow-scrolling: touch; }
      .be-table { width: 100%; border-collapse: collapse; font-size: .8rem; min-width: 320px; }
      .be-table th, .be-table td { padding: 7px 8px; border-bottom: 1px solid #e2e8f0; text-align: left; white-space: nowrap; }
      .be-table th { color: #334155; font-size: .74rem; text-transform: uppercase; letter-spacing: .03em; background: #f8fafc; }
      .be-table td.num { text-align: right; font-variant-numeric: tabular-nums; }
      .be-note { font-size: .72rem; color: #64748b; line-height: 1.5; }
    </style>
    <div class="be-wrap">
      <div class="be-card">
        <h3>Order economics</h3>
        <div class="be-field">
          <label for="beCurrency">Currency</label>
          <select id="beCurrency">${CURRENCY_OPTIONS}</select>
        </div>
        <div class="be-grid">
          <div class="be-field">
            <label for="bePrice">Selling price / AOV</label>
            <input type="number" id="bePrice" value="39.99" min="0" step="0.01" inputmode="decimal" />
          </div>
          <div class="be-field">
            <label for="beCogs">Product cost (COGS)</label>
            <input type="number" id="beCogs" value="12" min="0" step="0.01" inputmode="decimal" />
          </div>
          <div class="be-field">
            <label for="beShip">Shipping per order</label>
            <input type="number" id="beShip" value="4.5" min="0" step="0.01" inputmode="decimal" />
          </div>
          <div class="be-field">
            <label for="beOther">Packaging / other cost</label>
            <input type="number" id="beOther" value="0.75" min="0" step="0.01" inputmode="decimal" />
          </div>
          <div class="be-field">
            <label for="bePayPct">Payment fee (%)</label>
            <input type="number" id="bePayPct" value="2.9" min="0" step="0.1" inputmode="decimal" />
            <small>Card or wallet fee on the sale</small>
          </div>
          <div class="be-field">
            <label for="bePayFixed">Payment fixed fee</label>
            <input type="number" id="bePayFixed" value="0.3" min="0" step="0.01" inputmode="decimal" />
          </div>
          <div class="be-field">
            <label for="bePlatformPct">Marketplace fee (%)</label>
            <input type="number" id="bePlatformPct" value="0" min="0" step="0.1" inputmode="decimal" />
            <small>Etsy/Amazon/app-store commission, 0 for own store</small>
          </div>
          <div class="be-field">
            <label for="beRefundPct">Refund / return rate (%)</label>
            <input type="number" id="beRefundPct" value="3" min="0" max="100" step="0.1" inputmode="decimal" />
          </div>
        </div>
        <h3>Advertising &amp; volume</h3>
        <div class="be-grid">
          <div class="be-field">
            <label for="beAdSpend">Ad spend per month</label>
            <input type="number" id="beAdSpend" value="1500" min="0" step="1" inputmode="decimal" />
          </div>
          <div class="be-field">
            <label for="beOrders">Orders per month</label>
            <input type="number" id="beOrders" value="100" min="1" step="1" inputmode="decimal" />
          </div>
          <div class="be-field">
            <label for="beTargetMargin">Target net margin (%)</label>
            <input type="number" id="beTargetMargin" value="20" min="0" max="95" step="1" inputmode="decimal" />
          </div>
        </div>
        <div class="be-btns">
          <button type="button" class="be-btn primary" id="beCalc">Recalculate</button>
          <button type="button" class="be-btn" id="beSample">Reset sample</button>
          <button type="button" class="be-btn" id="beCopy">Copy summary</button>
          <button type="button" class="be-btn" id="beCsv">Download CSV</button>
        </div>
        <div class="be-prog" id="beProg"><i id="beBar"></i></div>
        <div class="be-status" id="beStatus">Results update as you type.</div>
      </div>
      <div class="be-card">
        <h3>Results</h3>
        <div class="be-stats">
          <div class="be-stat hero"><b id="beRoas">0x</b><span>Break-even ROAS</span><em>Every campaign below this loses money</em></div>
          <div class="be-stat"><b id="beRevenue">—</b><span>Net revenue / order</span><em>After refunds</em></div>
          <div class="be-stat"><b id="beContribution">—</b><span>Contribution before ads</span><em>Cash left to buy traffic</em></div>
          <div class="be-stat"><b id="beCpa">—</b><span>Break-even CPA</span><em>Max cost per order</em></div>
          <div class="be-stat"><b id="beProfit">—</b><span>Profit / order</span><em>At your ad spend</em></div>
          <div class="be-stat"><b id="beMargin">—</b><span>Net margin</span><em>Profit ÷ net revenue</em></div>
          <div class="be-stat"><b id="beActualRoas">—</b><span>Your actual ROAS</span><em>Net revenue ÷ ad spend</em></div>
          <div class="be-stat"><b id="beMaxAd">—</b><span>Max ad spend / order</span><em>To hit your target margin</em></div>
          <div class="be-stat"><b id="beTargetRoas">—</b><span>ROAS for target margin</span><em>Target set above</em></div>
          <div class="be-stat"><b id="beMonthlyRevenue">—</b><span>Monthly revenue</span><em>Net of refunds</em></div>
          <div class="be-stat"><b id="beMonthlyAd">—</b><span>Monthly ad spend</span><em>From your input</em></div>
          <div class="be-stat"><b id="beMonthlyProfit">—</b><span>Monthly net profit</span><em>Revenue − all costs</em></div>
        </div>
        <div class="be-health" id="beHealth">—</div>
        <h3>Break-even ROAS by refund rate</h3>
        <div class="be-tablewrap">
          <table class="be-table">
            <thead><tr><th>Refund rate</th><th class="num">Break-even ROAS</th><th class="num">Break-even CPA</th></tr></thead>
            <tbody id="beSensitivity"></tbody>
          </table>
        </div>
        <div class="be-note">
          Assumes one order per customer, ad spend charged per acquired order, and fees charged on the full selling price.
          Break-even ROAS = net revenue ÷ contribution before ads. Download the CSV to keep a record of each scenario.
        </div>
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  const num = (id, fallback) => {
    const v = parseFloat($(id).value);
    return Number.isFinite(v) ? v : fallback;
  };
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  let last = null;

  function money(v) {
    const code = $('beCurrency').value || 'USD';
    try {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: code, maximumFractionDigits: 2 }).format(v);
    } catch (_) {
      return code + ' ' + v.toFixed(2);
    }
  }
  const x = (v) => (Number.isFinite(v) ? v.toFixed(2) + 'x' : '—');
  const pct = (v) => (Number.isFinite(v) ? v.toFixed(1) + '%' : '—');

  function compute(refundOverride) {
    const price = Math.max(0, num('bePrice', 39.99));
    const cogs = Math.max(0, num('beCogs', 12));
    const ship = Math.max(0, num('beShip', 4.5));
    const other = Math.max(0, num('beOther', 0.75));
    const payPct = clamp(num('bePayPct', 2.9), 0, 100) / 100;
    const payFixed = Math.max(0, num('bePayFixed', 0.3));
    const platformPct = clamp(num('bePlatformPct', 0), 0, 100) / 100;
    const refundPct = clamp(typeof refundOverride === 'number' ? refundOverride : num('beRefundPct', 3), 0, 100) / 100;
    const adSpend = Math.max(0, num('beAdSpend', 1500));
    let orders = Math.max(0, num('beOrders', 100));
    if (orders <= 0) orders = 1;
    const targetMargin = clamp(num('beTargetMargin', 20), 0, 95) / 100;

    const netRevenue = price * (1 - refundPct);
    const fees = price * (payPct + platformPct) + payFixed;
    const variable = cogs + ship + other + fees;
    const contribution = netRevenue - variable;
    const adPerOrder = adSpend / orders;
    const profitPerOrder = contribution - adPerOrder;
    const margin = netRevenue > 0 ? profitPerOrder / netRevenue : 0;
    const breakEvenRoas = contribution > 0 ? netRevenue / contribution : Infinity;
    const actualRoas = adSpend > 0 ? netRevenue / adPerOrder : Infinity;
    const targetContribution = netRevenue * targetMargin;
    const maxAdPerOrder = contribution - targetContribution;
    const targetRoas = maxAdPerOrder > 0 ? netRevenue / maxAdPerOrder : Infinity;

    const monthlyRevenue = netRevenue * orders;
    const monthlyProfit = profitPerOrder * orders;

    return {
      price, cogs, ship, other, fees, variable, netRevenue, contribution,
      adPerOrder, profitPerOrder, margin, breakEvenRoas, actualRoas,
      maxAdPerOrder, targetRoas, monthlyRevenue, monthlyProfit,
      adSpend, orders, targetMargin, refundPct
    };
  }

  function renderSensitivity() {
    const body = $('beSensitivity');
    if (!body) return;
    body.textContent = '';
    [0, 2, 5, 10, 15].forEach((r) => {
      const row = compute(r);
      const tr = document.createElement('tr');
      const c1 = document.createElement('td');
      const c2 = document.createElement('td');
      const c3 = document.createElement('td');
      c1.textContent = r + '%';
      c2.textContent = x(row.breakEvenRoas);
      c3.textContent = money(row.contribution);
      c2.className = 'num';
      c3.className = 'num';
      tr.appendChild(c1);
      tr.appendChild(c2);
      tr.appendChild(c3);
      body.appendChild(tr);
    });
  }

  function render() {
    const r = compute();
    last = r;
    const set = (id, text) => {
      const el = $(id);
      if (el) el.textContent = text;
    };
    set('beRevenue', money(r.netRevenue));
    set('beContribution', money(r.contribution));
    set('beRoas', x(r.breakEvenRoas));
    set('beCpa', money(r.contribution));
    set('beProfit', money(r.profitPerOrder));
    set('beMargin', pct(r.margin * 100));
    set('beMonthlyRevenue', money(r.monthlyRevenue));
    set('beMonthlyAd', money(r.adSpend));
    set('beMonthlyProfit', money(r.monthlyProfit));
    set('beActualRoas', x(r.actualRoas));
    set('beMaxAd', r.maxAdPerOrder > 0 ? money(r.maxAdPerOrder) : '—');
    set('beTargetRoas', r.targetRoas > 0 ? x(r.targetRoas) : '—');

    const health = $('beHealth');
    if (health) {
      let label;
      let color;
      let tip;
      if (r.contribution <= 0) {
        label = 'Losing money on every order';
        color = '#b91c1c';
        tip = 'Your product, shipping and fees already eat the whole price. Raise the price or cut costs before buying ads.';
      } else if (r.profitPerOrder > 0 && r.margin >= r.targetMargin) {
        label = 'Winning — above target margin';
        color = '#047857';
        tip = 'This unit is profitable at your current ad spend. Scale carefully and watch the break-even ROAS.';
      } else if (r.profitPerOrder > 0) {
        label = 'Profitable but below target';
        color = '#b45309';
        tip = 'You are making money, but not at your target margin. Lower CPA or raise the price.';
      } else {
        label = 'Ad spend is above break-even';
        color = '#b91c1c';
        tip = 'Each order loses money. Your break-even ROAS is ' + x(r.breakEvenRoas) + ', so ads must get cheaper or convert better.';
      }
      health.textContent = label + ' — ' + tip;
      health.style.color = color;
    }
    renderSensitivity();
  }

  function summaryText(r) {
    return [
      'Break-Even ROAS & Dropshipping Profit Calculator',
      'Currency: ' + $('beCurrency').value,
      'Break-even ROAS: ' + x(r.breakEvenRoas),
      'Break-even CPA: ' + money(r.contribution),
      'Net revenue per order: ' + money(r.netRevenue),
      'Profit per order: ' + money(r.profitPerOrder),
      'Net margin: ' + pct(r.margin * 100),
      'Actual ROAS: ' + x(r.actualRoas),
      'ROAS for ' + pct(r.targetMargin * 100) + ' margin: ' + (r.targetRoas > 0 ? x(r.targetRoas) : '—'),
      'Monthly revenue: ' + money(r.monthlyRevenue),
      'Monthly ad spend: ' + money(r.adSpend),
      'Monthly net profit: ' + money(r.monthlyProfit)
    ].join('\n');
  }

  function runProgress(label, done) {
    const prog = $('beProg');
    const bar = $('beBar');
    const status = $('beStatus');
    prog.classList.add('show');
    bar.style.width = '0%';
    status.textContent = label + ' 0%';
    let step = 0;
    const timer = setInterval(() => {
      step += 20;
      bar.style.width = Math.min(step, 100) + '%';
      status.textContent = label + ' ' + Math.min(step, 100) + '%';
      if (step >= 100) {
        clearInterval(timer);
        done();
      }
    }, 45);
  }

  $('beCalc').onclick = () => {
    render();
    $('beStatus').textContent = 'Recalculated — results are live.';
  };

  $('beSample').onclick = () => {
    const defaults = { bePrice: '39.99', beCogs: '12', beShip: '4.5', beOther: '0.75', bePayPct: '2.9', bePayFixed: '0.3', bePlatformPct: '0', beRefundPct: '3', beAdSpend: '1500', beOrders: '100', beTargetMargin: '20' };
    Object.keys(defaults).forEach((id) => { if ($(id)) $(id).value = defaults[id]; });
    if ($('beCurrency')) $('beCurrency').value = 'USD';
    render();
    $('beStatus').textContent = 'Sample numbers restored.';
  };

  $('beCopy').onclick = async () => {
    const r = last || compute();
    try {
      await navigator.clipboard.writeText(summaryText(r));
      $('beStatus').textContent = 'Summary copied to clipboard.';
    } catch (_) {
      $('beStatus').textContent = 'Copy not allowed — select the results and copy manually.';
    }
  };

  $('beCsv').onclick = () => {
    const r = compute();
    runProgress('Preparing CSV…', () => {
      const rows = [
        ['Metric', 'Value'],
        ['Currency', $('beCurrency').value],
        ['Selling price', r.price.toFixed(2)],
        ['Product cost', r.cogs.toFixed(2)],
        ['Shipping', r.ship.toFixed(2)],
        ['Other cost', r.other.toFixed(2)],
        ['Fees per order', r.fees.toFixed(2)],
        ['Net revenue per order', r.netRevenue.toFixed(2)],
        ['Contribution before ads', r.contribution.toFixed(2)],
        ['Break-even ROAS', Number.isFinite(r.breakEvenRoas) ? r.breakEvenRoas.toFixed(2) : 'n/a'],
        ['Break-even CPA', r.contribution.toFixed(2)],
        ['Ad spend per month', r.adSpend.toFixed(2)],
        ['Orders per month', String(r.orders)],
        ['Ad cost per order', r.adPerOrder.toFixed(2)],
        ['Profit per order', r.profitPerOrder.toFixed(2)],
        ['Net margin %', (r.margin * 100).toFixed(1)],
        ['Actual ROAS', Number.isFinite(r.actualRoas) ? r.actualRoas.toFixed(2) : 'n/a'],
        ['ROAS for target margin', r.targetRoas > 0 ? r.targetRoas.toFixed(2) : 'n/a'],
        ['Monthly revenue', r.monthlyRevenue.toFixed(2)],
        ['Monthly net profit', r.monthlyProfit.toFixed(2)]
      ];
      const csv = rows.map((row) => row.map((cell) => '"' + String(cell).replace(/"/g, '""') + '"').join(',')).join('\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
      a.download = 'break-even-roas-profit.csv';
      a.click();
      $('beStatus').textContent = 'CSV downloaded — 100%';
    });
  };

  const inputs = ['bePrice', 'beCogs', 'beShip', 'beOther', 'bePayPct', 'bePayFixed', 'bePlatformPct', 'beRefundPct', 'beAdSpend', 'beOrders', 'beTargetMargin'];
  inputs.forEach((id) => {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', render);
    el.addEventListener('change', render);
  });
  $('beCurrency').addEventListener('input', render);
  $('beCurrency').addEventListener('change', render);

  RESULT_IDS.forEach((id) => { if ($(id)) $(id).textContent = '—'; });
  render();
}
