/*
 * Marketplace Fee & Net Payout Comparison Calculator
 * Compare what a seller actually keeps on Amazon, Etsy, eBay, Walmart,
 * TikTok Shop and a Shopify store after commission, payment fees, fixed
 * costs, fulfilment, refunds and ad spend. 100% client-side.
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

  const PLATFORMS = [
    { key: 'amazon', name: 'Amazon (FBA)', comm: 15, pay: 0, fixed: 0, fulfil: 5 },
    { key: 'etsy', name: 'Etsy', comm: 6.5, pay: 3, fixed: 0.45, fulfil: 0 },
    { key: 'ebay', name: 'eBay', comm: 13.25, pay: 0, fixed: 0.3, fulfil: 0 },
    { key: 'walmart', name: 'Walmart', comm: 15, pay: 0, fixed: 0, fulfil: 5 },
    { key: 'tiktok', name: 'TikTok Shop', comm: 8, pay: 2.9, fixed: 0.3, fulfil: 0 },
    { key: 'shopify', name: 'Shopify store', comm: 0, pay: 2.9, fixed: 0.3, fulfil: 0 }
  ];

  const rowsHtml = PLATFORMS.map((p, i) => `
    <tr data-key="${p.key}">
      <td><b>${p.name}</b></td>
      <td class="num"><input type="number" id="mfComm${i}" value="${p.comm}" min="0" max="100" step="0.05" inputmode="decimal" aria-label="${p.name} commission %" /></td>
      <td class="num"><input type="number" id="mfPay${i}" value="${p.pay}" min="0" max="100" step="0.1" inputmode="decimal" aria-label="${p.name} payment %" /></td>
      <td class="num"><input type="number" id="mfFixed${i}" value="${p.fixed}" min="0" step="0.01" inputmode="decimal" aria-label="${p.name} fixed fee" /></td>
      <td class="num"><input type="number" id="mfFulfil${i}" value="${p.fulfil}" min="0" step="0.01" inputmode="decimal" aria-label="${p.name} fulfilment fee" /></td>
      <td class="num mf-fees" id="mfFees${i}">—</td>
      <td class="num mf-profit" id="mfProfit${i}">—</td>
      <td class="num mf-margin" id="mfMargin${i}">—</td>
      <td class="num mf-monthly" id="mfMonthly${i}">—</td>
    </tr>
  `).join('');

  container.innerHTML = `
    <style>
      .mf-wrap { display: grid; gap: 14px; }
      .mf-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 14px; display: flex; flex-direction: column; gap: 12px; }
      .mf-card h3 { margin: 0; font-size: .95rem; color: #0f172a; }
      .mf-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
      @media (max-width: 860px) { .mf-grid { grid-template-columns: 1fr 1fr; } }
      @media (max-width: 520px) { .mf-grid { grid-template-columns: 1fr; } }
      .mf-field { display: flex; flex-direction: column; gap: 4px; }
      .mf-field label { font-size: .78rem; font-weight: 700; color: #334155; }
      .mf-field input, .mf-field select { padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 10px; font: inherit; font-size: .88rem; background: #fff; color: #0f172a; }
      .mf-field small { font-size: .7rem; color: #64748b; }
      .mf-hero { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; justify-content: space-between; background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 14px; padding: 14px; }
      .mf-hero b { display: block; font-size: 1.5rem; color: #047857; line-height: 1.2; }
      .mf-hero span { font-size: .78rem; color: #166534; font-weight: 700; }
      .mf-hero em { display: block; font-size: .74rem; color: #166534; font-style: normal; margin-top: 3px; }
      .mf-tablewrap { overflow-x: auto; -webkit-overflow-scrolling: touch; border: 1px solid #e2e8f0; border-radius: 12px; }
      .mf-table { width: 100%; border-collapse: collapse; font-size: .8rem; min-width: 860px; }
      .mf-table th, .mf-table td { padding: 8px; border-bottom: 1px solid #e2e8f0; text-align: left; white-space: nowrap; }
      .mf-table th { background: #f8fafc; color: #334155; font-size: .72rem; text-transform: uppercase; letter-spacing: .03em; }
      .mf-table td.num, .mf-table th.num { text-align: right; }
      .mf-table input { width: 82px; padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 8px; font: inherit; font-size: .82rem; text-align: right; background: #fff; color: #0f172a; }
      .mf-table td input:focus { outline: 2px solid #93c5fd; border-color: #60a5fa; }
      .mf-table .mf-profit { font-weight: 700; color: #047857; }
      .mf-table .mf-profit.loss { color: #b91c1c; }
      .mf-table tr.best-row { background: #f0fdf4; }
      .mf-table .badge { display: inline-block; margin-left: 6px; font-size: .62rem; font-weight: 800; letter-spacing: .04em; color: #047857; background: #d1fae5; border-radius: 999px; padding: 2px 6px; vertical-align: middle; }
      .mf-btns { display: flex; gap: 8px; flex-wrap: wrap; }
      .mf-btn { padding: 8px 14px; border-radius: 10px; border: 1px solid #cbd5e1; background: #f8fafc; font: inherit; font-size: .84rem; font-weight: 700; cursor: pointer; color: #0f172a; }
      .mf-btn.primary { background: #0f172a; color: #fff; border-color: #0f172a; }
      .mf-prog { display: none; width: 100%; background: #e2e8f0; border-radius: 999px; height: 7px; overflow: hidden; }
      .mf-prog.show { display: block; }
      .mf-prog i { display: block; height: 100%; width: 0%; background: #10b981; transition: width .15s; }
      .mf-status { font-size: .8rem; color: #475569; min-height: 18px; }
      .mf-note { font-size: .72rem; color: #64748b; line-height: 1.5; }
      .mf-legend { display: flex; gap: 12px; flex-wrap: wrap; font-size: .72rem; color: #475569; }
      .mf-legend span b { color: #0f172a; }
    </style>
    <div class="mf-wrap">
      <div class="mf-card">
        <h3>Your product</h3>
        <div class="mf-grid">
          <div class="mf-field">
            <label for="mfCurrency">Currency</label>
            <select id="mfCurrency">${CURRENCY_OPTIONS}</select>
          </div>
          <div class="mf-field">
            <label for="mfPrice">Selling price</label>
            <input type="number" id="mfPrice" value="39.99" min="0" step="0.01" inputmode="decimal" />
          </div>
          <div class="mf-field">
            <label for="mfCogs">Product cost</label>
            <input type="number" id="mfCogs" value="12" min="0" step="0.01" inputmode="decimal" />
          </div>
          <div class="mf-field">
            <label for="mfShip">Shipping you pay</label>
            <input type="number" id="mfShip" value="4.5" min="0" step="0.01" inputmode="decimal" />
          </div>
          <div class="mf-field">
            <label for="mfOther">Packaging / other</label>
            <input type="number" id="mfOther" value="0" min="0" step="0.01" inputmode="decimal" />
          </div>
          <div class="mf-field">
            <label for="mfRefundPct">Refund / return rate (%)</label>
            <input type="number" id="mfRefundPct" value="3" min="0" max="100" step="0.1" inputmode="decimal" />
          </div>
          <div class="mf-field">
            <label for="mfAdCost">Ad cost per order</label>
            <input type="number" id="mfAdCost" value="5" min="0" step="0.01" inputmode="decimal" />
            <small>Blended CPA from your ads</small>
          </div>
          <div class="mf-field">
            <label for="mfUnits">Orders per month</label>
            <input type="number" id="mfUnits" value="100" min="1" step="1" inputmode="decimal" />
          </div>
        </div>
      </div>

      <div class="mf-hero">
        <div>
          <span>Highest net payout per order</span>
          <b id="mfBestName">—</b>
          <em id="mfBestDetail">—</em>
        </div>
        <div>
          <span>Monthly profit at that platform</span>
          <b id="mfBestMonthly">—</b>
          <em id="mfBestMeta">—</em>
        </div>
      </div>

      <div class="mf-card">
        <h3>Fees per platform (edit any value to match your account)</h3>
        <div class="mf-tablewrap">
          <table class="mf-table">
            <thead>
              <tr>
                <th>Platform</th>
                <th class="num">Commission %</th>
                <th class="num">Payment %</th>
                <th class="num">Fixed fee</th>
                <th class="num">Fulfilment</th>
                <th class="num">Total fees</th>
                <th class="num">Profit / order</th>
                <th class="num">Margin</th>
                <th class="num">Monthly</th>
              </tr>
            </thead>
            <tbody id="mfRows">${rowsHtml}</tbody>
          </table>
        </div>
        <div class="mf-btns">
          <button type="button" class="mf-btn" id="mfReset">Reset sample</button>
          <button type="button" class="mf-btn" id="mfCopy">Copy comparison</button>
          <button type="button" class="mf-btn primary" id="mfCsv">Download CSV</button>
        </div>
        <div class="mf-prog" id="mfProg"><i id="mfBar"></i></div>
        <div class="mf-status" id="mfStatus">Results recalculate as you type.</div>
        <div class="mf-legend">
          <span><b>Commission</b> referral / transaction fee</span>
          <span><b>Payment</b> processor fee</span>
          <span><b>Fixed</b> listing + per-transaction fixed fee</span>
          <span><b>Fulfilment</b> FBA / WFS pick-pack fee</span>
        </div>
        <div class="mf-note">
          Amazon, Etsy, eBay, Walmart and TikTok Shop fees change by category and account level, so every rate above is editable.
          A Shopify subscription, marketplace ads, storage fees and income tax are not included. Enter all values in the same currency.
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

  function money(v) {
    const code = $('mfCurrency').value || 'USD';
    try {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: code, maximumFractionDigits: 2 }).format(v);
    } catch (_) {
      return code + ' ' + v.toFixed(2);
    }
  }
  const pct = (v) => (Number.isFinite(v) ? v.toFixed(1) + '%' : '—');

  let last = [];

  function compute() {
    const price = Math.max(0, num('mfPrice', 39.99));
    const cogs = Math.max(0, num('mfCogs', 12));
    const ship = Math.max(0, num('mfShip', 4.5));
    const other = Math.max(0, num('mfOther', 0));
    const refundPct = clamp(num('mfRefundPct', 3), 0, 100) / 100;
    const adCost = Math.max(0, num('mfAdCost', 5));
    let units = Math.max(1, num('mfUnits', 100));

    const netRevenue = price * (1 - refundPct);
    const baseCost = cogs + ship + other;

    const results = PLATFORMS.map((p, i) => {
      const comm = clamp(num('mfComm' + i, p.comm), 0, 100) / 100;
      const pay = clamp(num('mfPay' + i, p.pay), 0, 100) / 100;
      const fixed = Math.max(0, num('mfFixed' + i, p.fixed));
      const fulfil = Math.max(0, num('mfFulfil' + i, p.fulfil));
      const fees = price * (comm + pay) + fixed + fulfil;
      const profit = netRevenue - baseCost - fees - adCost;
      const margin = netRevenue > 0 ? profit / netRevenue : 0;
      return {
        key: p.key, name: p.name, comm, pay, fixed, fulfil, fees, profit, margin,
        monthly: profit * units
      };
    });
    return { netRevenue, baseCost, adCost, units, results };
  }

  function render() {
    const data = compute();
    last = data.results;
    const best = data.results.reduce((a, b) => (b.profit > a.profit ? b : a), data.results[0]);

    data.results.forEach((r, i) => {
      const row = $('mfRows').children[i];
      const fees = $('mfFees' + i);
      const profit = $('mfProfit' + i);
      const margin = $('mfMargin' + i);
      const monthly = $('mfMonthly' + i);
      if (fees) fees.textContent = money(r.fees);
      if (profit) {
        profit.textContent = money(r.profit);
        profit.classList.toggle('loss', r.profit < 0);
      }
      if (margin) margin.textContent = pct(r.margin * 100);
      if (monthly) monthly.textContent = money(r.monthly);
      if (row) {
        row.classList.toggle('best-row', r.key === best.key);
        const nameCell = row.children[0];
        if (nameCell) {
          nameCell.textContent = '';
          const b = document.createElement('b');
          b.textContent = r.name;
          nameCell.appendChild(b);
          if (r.key === best.key) {
            const badge = document.createElement('span');
            badge.className = 'badge';
            badge.textContent = 'BEST';
            nameCell.appendChild(badge);
          }
        }
      }
    });

    if ($('mfBestName')) $('mfBestName').textContent = best.name;
    if ($('mfBestDetail')) $('mfBestDetail').textContent = money(best.profit) + ' profit per order · ' + pct(best.margin * 100) + ' margin';
    if ($('mfBestMonthly')) $('mfBestMonthly').textContent = money(best.monthly);
    if ($('mfBestMeta')) $('mfBestMeta').textContent = data.units + ' orders/month · ' + $('mfCurrency').value;
  }

  function summaryText() {
    const data = compute();
    const lines = [
      'Marketplace Fee & Net Payout Comparison',
      'Currency: ' + $('mfCurrency').value + ' | Price: ' + money(num('mfPrice', 39.99)) + ' | Refund rate: ' + pct(num('mfRefundPct', 3)) + ' | Ad cost/order: ' + money(num('mfAdCost', 5)),
      ''
    ];
    data.results.forEach((r) => {
      lines.push(r.name + ': fees ' + money(r.fees) + ', profit/order ' + money(r.profit) + ', margin ' + pct(r.margin * 100) + ', monthly ' + money(r.monthly));
    });
    return lines.join('\n');
  }

  function runProgress(label, done) {
    const prog = $('mfProg');
    const bar = $('mfBar');
    const status = $('mfStatus');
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

  const controls = ['mfPrice', 'mfCogs', 'mfShip', 'mfOther', 'mfRefundPct', 'mfAdCost', 'mfUnits'];
  PLATFORMS.forEach((_, i) => controls.push('mfComm' + i, 'mfPay' + i, 'mfFixed' + i, 'mfFulfil' + i));
  controls.forEach((id) => {
    const el = $(id);
    if (!el) return;
    el.addEventListener('input', render);
    el.addEventListener('change', render);
  });
  ['input', 'change'].forEach((ev) => $('mfCurrency').addEventListener(ev, render));

  $('mfReset').onclick = () => {
    const base = { mfPrice: '39.99', mfCogs: '12', mfShip: '4.5', mfOther: '0', mfRefundPct: '3', mfAdCost: '5', mfUnits: '100' };
    Object.keys(base).forEach((id) => { if ($(id)) $(id).value = base[id]; });
    PLATFORMS.forEach((p, i) => {
      if ($('mfComm' + i)) $('mfComm' + i).value = p.comm;
      if ($('mfPay' + i)) $('mfPay' + i).value = p.pay;
      if ($('mfFixed' + i)) $('mfFixed' + i).value = p.fixed;
      if ($('mfFulfil' + i)) $('mfFulfil' + i).value = p.fulfil;
    });
    if ($('mfCurrency')) $('mfCurrency').value = 'USD';
    render();
    $('mfStatus').textContent = 'Sample fee tables restored.';
  };

  $('mfCopy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(summaryText());
      $('mfStatus').textContent = 'Comparison copied to clipboard.';
    } catch (_) {
      $('mfStatus').textContent = 'Copy not allowed — select the table and copy manually.';
    }
  };

  $('mfCsv').onclick = () => {
    runProgress('Preparing CSV…', () => {
      const data = compute();
      const head = ['Platform', 'Commission %', 'Payment %', 'Fixed fee', 'Fulfilment', 'Total fees', 'Profit per order', 'Margin %', 'Monthly profit'];
      const rows = data.results.map((r) => [
        r.name,
        (r.comm * 100).toFixed(2),
        (r.pay * 100).toFixed(2),
        r.fixed.toFixed(2),
        r.fulfil.toFixed(2),
        r.fees.toFixed(2),
        r.profit.toFixed(2),
        (r.margin * 100).toFixed(1),
        r.monthly.toFixed(2)
      ]);
      const csv = [head].concat(rows)
        .map((row) => row.map((cell) => '"' + String(cell).replace(/"/g, '""') + '"').join(','))
        .join('\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
      a.download = 'marketplace-fee-comparison.csv';
      a.click();
      $('mfStatus').textContent = 'CSV downloaded — 100%';
    });
  };

  render();
}
