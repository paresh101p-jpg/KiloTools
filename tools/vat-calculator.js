/*
 * VAT Calculator (UK & EU) — 100% client-side.
 * Calculate VAT-inclusive and VAT-exclusive prices for UK and EU countries.
 * Currency selector with Intl.NumberFormat, remembered in localStorage.
 * No uploads, no sign-up, everything runs locally in your browser.
 */

const VAT_RATES = {
  UK:  { name: 'United Kingdom',   standard: 20, reduced: 5,  zero: 0 },
  DE:  { name: 'Germany',          standard: 19, reduced: 7,  zero: 0 },
  FR:  { name: 'France',           standard: 20, reduced: 5.5, zero: 0 },
  IT:  { name: 'Italy',            standard: 22, reduced: 10, zero: 0 },
  ES:  { name: 'Spain',            standard: 21, reduced: 10, zero: 0 },
  NL:  { name: 'Netherlands',      standard: 21, reduced: 9,  zero: 0 },
  BE:  { name: 'Belgium',          standard: 21, reduced: 6,  zero: 0 },
  AT:  { name: 'Austria',          standard: 20, reduced: 10, zero: 0 },
  SE:  { name: 'Sweden',           standard: 25, reduced: 12, zero: 0 },
  DK:  { name: 'Denmark',          standard: 25, reduced: 0,  zero: 0 },
  PL:  { name: 'Poland',           standard: 23, reduced: 8,  zero: 0 },
  CUSTOM: { name: 'Custom Rate',   standard: 20, reduced: 0,  zero: 0 }
};

const CURRENCIES = {
  GBP: { code: 'GBP', symbol: '£', locale: 'en-GB' },
  EUR: { code: 'EUR', symbol: '€', locale: 'de-DE' },
  USD: { code: 'USD', symbol: '$', locale: 'en-US' },
  CAD: { code: 'CAD', symbol: '$', locale: 'en-CA' },
  AUD: { code: 'AUD', symbol: '$', locale: 'en-AU' }
};

const CURRENCY_KEY = 'toolsmaya_vat_currency';

function inputStyle() {
  return 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
}
function selectStyle() {
  return 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
}

function formatMoney(amount, currency) {
  const c = CURRENCIES[currency] || CURRENCIES.GBP;
  return new Intl.NumberFormat(c.locale, { style: 'currency', currency: c.code, maximumFractionDigits: 2 }).format(amount || 0);
}

export function mount(container) {
  // Load saved currency preference from localStorage (privacy-first, client-side only).
  let currency = localStorage.getItem(CURRENCY_KEY);
  if (!currency || !CURRENCIES[currency]) currency = 'GBP';

  const defaultRate = VAT_RATES.UK.standard;

  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- Price input -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          Amount
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Amount (<span id="vat-cur-label">${CURRENCIES[currency].symbol}</span>)</label>
            <input id="vat-amount" type="number" min="0" step="0.01" value="100" style="${inputStyle()}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Currency</label>
            <select id="vat-currency" style="${selectStyle()}">
              ${Object.entries(CURRENCIES).map(([code, c]) => `<option value="${code}" ${code===currency?'selected':''}>${c.code} ${c.symbol}</option>`).join('')}
            </select>
          </div>
        </div>
      </section>

      <!-- Country / VAT rate selection -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0"/><circle cx="12" cy="10" r="3"/></svg>
          Country &amp; VAT Rate
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;min-width:0;">
          <div style="grid-column:1 / -1;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Select Country</label>
            <select id="vat-country" style="${selectStyle()}">
              ${Object.entries(VAT_RATES).map(([code, r]) => `<option value="${code}" ${code==='UK'?'selected':''}>${r.name} — ${r.standard}% standard</option>`).join('')}
            </select>
            <p style="font-size:0.78rem;color:var(--muted);margin:6px 0 0;">Standard rate shown. You can override with a custom rate below.</p>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;margin-top:12px;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Custom VAT Rate (%)</label>
            <input id="vat-custom-rate" type="number" min="0" step="0.01" value="20" style="${inputStyle()}" />
          </div>
          <div style="display:flex;align-items:end;gap:8px;">
            <input id="vat-use-custom" type="checkbox" style="width:16px;height:16px;cursor:pointer;" />
            <span style="font-size:0.82rem;color:var(--muted);">Use custom rate instead of country default</span>
          </div>
        </div>
      </section>

      <!-- Calculation mode -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14l-4-4m4 4l-4 4"/></svg>
          Calculation Mode
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;min-width:0;">
          <div style="grid-column:1 / -1;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Mode</label>
            <select id="vat-mode" style="${selectStyle()}">
              <option value="exclusive">Amount + VAT (VAT added on top)</option>
              <option value="inclusive">Amount Includes VAT (find pre-VAT price)</option>
            </select>
          </div>
        </div>
        <p style="font-size:0.78rem;color:var(--muted);margin:8px 0 0;">Exclusive: VAT is added to your amount. Inclusive: your amount already contains VAT and the tool works backward to show the VAT portion.</p>
      </section>

      <!-- Results -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l3 3 9-9"/></svg>
          Result
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;margin-bottom:14px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Pre-VAT Amount</div>
            <div style="font-size:1.3rem;font-weight:700;" id="res-net">${formatMoney(100, currency)}</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">VAT Amount</div>
            <div style="font-size:1.3rem;font-weight:700;color:#10b981;" id="res-vat">£0.00</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Gross Total</div>
            <div style="font-size:1.3rem;font-weight:700;" id="res-gross">${formatMoney(100, currency)}</div>
          </div>
        </div>
        <div style="display:flex;gap:10px;min-width:0;">
          <button id="btn-copy" class="btn-ghost btn-sm" type="button">Copy</button>
          <button id="btn-csv" class="btn-ghost btn-sm" type="button">Export CSV</button>
          <button id="btn-print" class="btn-ghost btn-sm" type="button">Print</button>
          <button id="btn-reset" class="btn-ghost btn-sm" type="button">Clear</button>
        </div>
        <p id="vat-status" style="font-size:0.8rem;color:var(--muted);margin-top:10px;min-height:1.2em;"></p>
      </section>

      <!-- VAT rate table -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Standard VAT Rates by Country</h3>
        <div style="overflow-x:auto;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.85rem;">
            <thead>
              <tr style="border-bottom:2px solid var(--border-outer);">
                <th style="text-align:left;padding:6px 4px;color:var(--muted);">Country</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Standard Rate</th>
                <th style="text-align:left;padding:6px 4px;color:var(--muted);">Country</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Standard Rate</th>
                <th style="text-align:left;padding:6px 4px;color:var(--muted);">Country</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Standard Rate</th>
              </tr>
            </thead>
            <tbody id="vat-rate-table"></tbody>
          </table>
        </div>
        <p style="font-size:0.78rem;color:var(--muted);margin:10px 0 0;">Rates shown are standard VAT rates. Reduced and zero rates may apply to specific goods and services — check your local tax authority for exact rules.</p>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const curLabel = q('#vat-cur-label');
  const status = q('#vat-status');

  function getRate() {
    const useCustom = q('#vat-use-custom').checked;
    if (useCustom) return Number(q('#vat-custom-rate').value) || 0;
    const country = q('#vat-country').value;
    return VAT_RATES[country] ? VAT_RATES[country].standard : defaultRate;
  }

  function compute() {
    const amount = Number(q('#vat-amount').value) || 0;
    const mode = q('#vat-mode').value;
    const rate = getRate();

    let net, vat, gross;
    if (mode === 'exclusive') {
      net = amount;
      vat = amount * (rate / 100);
      gross = amount + vat;
    } else {
      gross = amount;
      net = amount / (1 + rate / 100);
      vat = amount - net;
    }
    return { net, vat, gross, rate, mode, amount };
  }

  function render(r) {
    if (!r) return;
    const c = CURRENCIES[currency] || CURRENCIES.GBP;
    curLabel.textContent = c.symbol;
    q('#res-net').textContent = formatMoney(r.net, currency);
    q('#res-vat').textContent = formatMoney(r.vat, currency);
    q('#res-gross').textContent = formatMoney(r.gross, currency);

    const country = q('#vat-country').value;
    const countryName = VAT_RATES[country] ? VAT_RATES[country].name : 'Custom';
    const useCustom = q('#vat-use-custom').checked;
    const effectiveRate = useCustom ? Number(q('#vat-custom-rate').value) || 0 : r.rate;
    status.style.color = 'var(--badge-text, #065f46)';
    status.textContent = countryName + ' — ' + effectiveRate + '% VAT. Mode: ' + (r.mode === 'exclusive' ? 'VAT added on top' : 'Amount includes VAT') + '.';
  }

  function renderRates() {
    const entries = Object.entries(VAT_RATES).filter(([code]) => code !== 'CUSTOM');
    const third = Math.ceil(entries.length / 3);
    const col1 = entries.slice(0, third);
    const col2 = entries.slice(third, third * 2);
    const col3 = entries.slice(third * 2);
    const rows = Math.max(col1.length, col2.length, col3.length);

    const tbody = q('#vat-rate-table');
    tbody.innerHTML = '';
    for (let i = 0; i < rows; i++) {
      const tr = document.createElement('tr');
      tr.style.cssText = 'border-bottom:1px solid var(--border-outer);';
      const cells = [col1[i], col2[i], col3[i]].map(entry => {
        if (!entry) return '<td style="padding:6px 4px;color:var(--muted);"></td><td style="padding:6px 4px;color:var(--muted);text-align:right;"></td>';
        const [code, r] = entry;
        return '<td style="padding:6px 4px;color:var(--text);">' + r.name + '</td><td style="padding:6px 4px;color:var(--muted);text-align:right;">' + r.standard + '%</td>';
      }).join('');
      tr.innerHTML = cells;
      tbody.appendChild(tr);
    }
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

  // Remember currency preference.
  q('#vat-currency').addEventListener('change', () => {
    currency = q('#vat-currency').value;
    try { localStorage.setItem(CURRENCY_KEY, currency); } catch {}
    curLabel.textContent = CURRENCIES[currency].symbol;
    runAll();
  });

  q('#btn-copy').addEventListener('click', () => {
    const txt = 'Pre-VAT: ' + q('#res-net').textContent + ' | VAT: ' + q('#res-vat').textContent + ' | Total: ' + q('#res-gross').textContent;
    navigator.clipboard.writeText(txt).then(() => {
      status.style.color = 'var(--badge-text, #065f46)';
      status.textContent = 'Result copied to clipboard.';
    });
  });

  q('#btn-csv').addEventListener('click', () => {
    const r = compute();
    const country = q('#vat-country').value;
    const countryName = VAT_RATES[country] ? VAT_RATES[country].name : 'Custom';
    const rows = [
      ['Item', 'Value'],
      ['Country', countryName],
      ['VAT Rate (%)', r.rate],
      ['Mode', r.mode === 'exclusive' ? 'VAT added on top' : 'Amount includes VAT'],
      ['Amount (' + CURRENCIES[currency].code + ')', r.amount],
      ['Pre-VAT Amount (' + CURRENCIES[currency].code + ')', r.net],
      ['VAT Amount (' + CURRENCIES[currency].code + ')', r.vat],
      ['Gross Total (' + CURRENCIES[currency].code + ')', r.gross]
    ];
    let csv = rows.map(row => row.map(cell => '"' + String(cell).replace(/"/g, '""') + '"').join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vat-calculation.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    if (typeof URL.revokeObjectURL === 'function') URL.revokeObjectURL(url);
    status.style.color = 'var(--badge-text, #065f46)';
    status.textContent = 'Calculation exported as CSV.';
  });

  q('#btn-print').addEventListener('click', () => {
    window.print();
  });

  q('#btn-reset').addEventListener('click', () => {
    q('#vat-amount').value = '100';
    q('#vat-mode').value = 'exclusive';
    q('#vat-country').value = 'UK';
    q('#vat-use-custom').checked = false;
    q('#vat-custom-rate').value = '20';
    runAll();
    status.textContent = '';
  });

  renderRates();
  runAll();
}
