/*
 * Depreciation Calculator — 100% client-side.
 * Straight-line, double-declining, 150% declining, sum-of-years-digits,
 * units-of-production and US MACRS (GDS half-year) with book value,
 * a full year-by-year schedule and CSV export. No uploads, no sign-up.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;min-width:0;';
const cellStyle = 'padding:7px 6px;border-bottom:1px solid var(--border-outer);';

const CURRENCIES = [
  ['USD', 'US Dollar (USD)'], ['EUR', 'Euro (EUR)'], ['GBP', 'British Pound (GBP)'],
  ['INR', 'Indian Rupee (INR)'], ['CAD', 'Canadian Dollar (CAD)'], ['AUD', 'Australian Dollar (AUD)'],
  ['AED', 'UAE Dirham (AED)'], ['SAR', 'Saudi Riyal (SAR)'], ['SGD', 'Singapore Dollar (SGD)'],
  ['CHF', 'Swiss Franc (CHF)'], ['JPY', 'Japanese Yen (JPY)'], ['CNY', 'Chinese Yuan (CNY)'],
  ['BRL', 'Brazilian Real (BRL)'], ['MXN', 'Mexican Peso (MXN)'], ['ZAR', 'South African Rand (ZAR)'],
  ['NGN', 'Nigerian Naira (NGN)'], ['PKR', 'Pakistani Rupee (PKR)'], ['BDT', 'Bangladeshi Taka (BDT)'],
  ['IDR', 'Indonesian Rupiah (IDR)'], ['PHP', 'Philippine Peso (PHP)'], ['MYR', 'Malaysian Ringgit (MYR)'],
  ['THB', 'Thai Baht (THB)'], ['VND', 'Vietnamese Dong (VND)'], ['TRY', 'Turkish Lira (TRY)'],
  ['PLN', 'Polish Zloty (PLN)'], ['SEK', 'Swedish Krona (SEK)'], ['NOK', 'Norwegian Krone (NOK)'],
  ['NZD', 'New Zealand Dollar (NZD)'], ['KRW', 'South Korean Won (KRW)'], ['EGP', 'Egyptian Pound (EGP)']
];

const CURRENCY_CODES = new Set(CURRENCIES.map((c) => c[0]));

// IRS MACRS GDS rate tables (half-year convention, no mid-quarter).
// Rates are percentages of the depreciable basis, straight from Pub 946.
const MACRS = {
  3: [33.33, 44.45, 14.81, 7.41],
  5: [20.0, 32.0, 19.2, 11.52, 11.52, 5.76],
  7: [14.29, 24.49, 17.49, 12.49, 8.93, 8.92, 8.93, 4.46],
  10: [10.0, 18.0, 14.4, 11.52, 9.22, 7.37, 6.55, 6.55, 6.56, 6.55, 3.28],
  15: [5.0, 9.5, 8.55, 7.7, 6.93, 6.23, 5.9, 5.9, 5.91, 5.9, 5.91, 5.9, 5.91, 5.9, 5.91, 2.95],
  20: [3.75, 7.219, 6.677, 6.177, 5.713, 5.285, 4.888, 4.522, 4.462, 4.461, 4.462, 4.461, 4.462, 4.461, 4.462, 4.461, 4.462, 4.461, 4.462, 4.461, 2.231]
};

export function mount(container) {
  const currencyOptions = CURRENCIES
    .map(([code, label]) => `<option value="${code}">${label}</option>`)
    .join('');

  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- Asset -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 4px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h18v12H3z"/><path d="M3 7l9-4 9 4"/><path d="M9 19v-6h6v6"/></svg>
          The asset
        </h3>
        <p style="margin:0 0 14px;font-size:0.83rem;color:var(--muted);">Enter the purchase price and what the asset will still be worth at the end of its life.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label for="dp-currency" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Currency (display only)</label>
            <select id="dp-currency" style="${inputStyle}">${currencyOptions}</select>
          </div>
          <div>
            <label for="dp-cost" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Asset cost</label>
            <input id="dp-cost" type="number" min="0" step="100" value="10000" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label for="dp-salvage" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Salvage / residual value</label>
            <input id="dp-salvage" type="number" min="0" step="50" value="1000" style="${inputStyle}" inputmode="decimal" />
            <small style="color:var(--muted);font-size:0.75rem;">MACRS ignores salvage value</small>
          </div>
          <div>
            <label for="dp-method" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Depreciation method</label>
            <select id="dp-method" style="${inputStyle}">
              <option value="sl">Straight-line</option>
              <option value="ddb">Double-declining balance (200%)</option>
              <option value="db150">Declining balance (150%)</option>
              <option value="syd">Sum-of-years-digits</option>
              <option value="units">Units of production</option>
              <option value="macrs">US MACRS (tax)</option>
            </select>
          </div>
        </div>
      </section>

      <!-- Method settings -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>
          Method settings
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div id="dp-group-life">
            <label for="dp-life" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Useful life (years)</label>
            <input id="dp-life" type="number" min="1" max="40" step="1" value="5" style="${inputStyle}" inputmode="decimal" />
            <small style="color:var(--muted);font-size:0.75rem;">Straight-line, declining and SYD use this</small>
          </div>
          <div id="dp-group-convention">
            <label for="dp-convention" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">First-year convention</label>
            <select id="dp-convention" style="${inputStyle}">
              <option value="full">Full year</option>
              <option value="half">Half-year (half in year 1 and last year)</option>
              <option value="midmonth">Mid-month (partial first year)</option>
            </select>
          </div>
          <div id="dp-group-month">
            <label for="dp-month" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Month placed in service</label>
            <select id="dp-month" style="${inputStyle}">
              <option value="1">January</option><option value="2">February</option>
              <option value="3">March</option><option value="4">April</option>
              <option value="5">May</option><option value="6">June</option>
              <option value="7">July</option><option value="8">August</option>
              <option value="9">September</option><option value="10">October</option>
              <option value="11">November</option><option value="12">December</option>
            </select>
          </div>
          <div id="dp-group-switch">
            <label for="dp-switch" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Declining balance</label>
            <label style="display:flex;align-items:center;gap:8px;font-size:0.86rem;padding:10px 0;">
              <input id="dp-switch" type="checkbox" checked />
              Switch to straight-line when that is higher
            </label>
          </div>
          <div id="dp-group-units">
            <label for="dp-units-total" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Total lifetime units</label>
            <input id="dp-units-total" type="number" min="1" step="100" value="9000" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div id="dp-group-units2">
            <label for="dp-units-year" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Units used per year</label>
            <input id="dp-units-year" type="number" min="1" step="100" value="2000" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div id="dp-group-macrs">
            <label for="dp-macrs-class" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">MACRS property class</label>
            <select id="dp-macrs-class" style="${inputStyle}">
              <option value="3">3-year (tools, tractors)</option>
              <option value="5" selected>5-year (computers, cars, office equipment)</option>
              <option value="7">7-year (furniture, machinery)</option>
              <option value="10">10-year (vessels, farm structures)</option>
              <option value="15">15-year (land improvements)</option>
              <option value="20">20-year (farm buildings)</option>
            </select>
          </div>
          <div id="dp-group-bonus">
            <label for="dp-bonus" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Bonus depreciation (year 1 %)</label>
            <input id="dp-bonus" type="number" min="0" max="100" step="5" value="0" style="${inputStyle}" inputmode="decimal" />
            <small style="color:var(--muted);font-size:0.75rem;">Check the rate for your tax year</small>
          </div>
        </div>
      </section>

      <!-- Results -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 17 9 11 13 15 21 7"/><polyline points="15 7 21 7 21 13"/></svg>
          Depreciation summary
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;">
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Year 1 depreciation</div>
            <div id="dp-out-year1" style="font-size:1.4rem;font-weight:800;color:#10b981;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Year 1 per month</div>
            <div id="dp-out-monthly" style="font-size:1.2rem;font-weight:700;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Total depreciable base</div>
            <div id="dp-out-total" style="font-size:1.2rem;font-weight:700;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Schedule length</div>
            <div id="dp-out-years" style="font-size:1.2rem;font-weight:700;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Accumulated to selected year</div>
            <div id="dp-out-accum" style="font-size:1.2rem;font-weight:700;color:#3b82f6;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Book value then</div>
            <div id="dp-out-book" style="font-size:1.2rem;font-weight:700;" data-num="0">—</div>
          </div>
        </div>

        <div style="margin-top:14px;min-width:0;">
          <div style="display:flex;justify-content:space-between;font-size:0.8rem;color:var(--muted);margin-bottom:6px;gap:8px;flex-wrap:wrap;">
            <span>Cost recovered after year <strong id="dp-year-label" style="color:var(--text);">1</strong></span>
            <span id="dp-bar-label" style="font-weight:700;color:var(--text);">0%</span>
          </div>
          <input id="dp-year" type="range" min="1" max="5" step="1" value="1" style="width:100%;accent-color:#10b981;" aria-label="Year to inspect" />
          <div style="height:12px;background:var(--bg);border:1px solid var(--border-outer);border-radius:999px;overflow:hidden;margin-top:8px;" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="dp-bar">
            <div id="dp-bar-fill" style="height:100%;width:0%;background:#10b981;transition:width .25s ease;"></div>
          </div>
        </div>
        <p id="dp-status" role="status" aria-live="polite" style="font-size:0.82rem;color:var(--muted);margin:12px 0 0;min-height:1.2em;"></p>
      </section>

      <!-- Schedule -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Year-by-year schedule</h3>
        <div style="overflow-x:auto;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.85rem;min-width:520px;">
            <thead>
              <tr style="border-bottom:2px solid var(--border-outer);">
                <th style="text-align:left;padding:8px 6px;color:var(--muted);">Year</th>
                <th style="text-align:right;padding:8px 6px;color:var(--muted);">Depreciation</th>
                <th style="text-align:right;padding:8px 6px;color:var(--muted);">Accumulated</th>
                <th style="text-align:right;padding:8px 6px;color:var(--muted);">Book value</th>
                <th style="text-align:right;padding:8px 6px;color:var(--muted);">% of cost</th>
              </tr>
            </thead>
            <tbody id="dp-schedule"></tbody>
          </table>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;min-width:0;">
          <button id="dp-csv" type="button" class="btn-ghost btn-sm">Download CSV</button>
          <button id="dp-copy" type="button" class="btn-ghost btn-sm">Copy summary</button>
          <button id="dp-reset" type="button" class="btn-ghost btn-sm">Clear</button>
        </div>
        <p id="dp-action-status" aria-live="polite" style="font-size:0.8rem;color:var(--muted);margin:8px 0 0;min-height:1.2em;"></p>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#dp-status');
  const actionStatus = q('#dp-action-status');
  let lastRows = [];

  function num(sel, fallback = 0) {
    const el = q(sel);
    if (!el) return fallback;
    const v = parseFloat(String(el.value).replace(/,/g, ''));
    return Number.isFinite(v) ? v : fallback;
  }

  function clamp(v, lo, hi) {
    return Math.min(hi, Math.max(lo, v));
  }

  function currencyCode() {
    const el = q('#dp-currency');
    const code = el ? String(el.value).trim() : 'USD';
    return CURRENCY_CODES.has(code) ? code : 'USD';
  }

  function money(value, decimals = 0) {
    const safe = Number.isFinite(value) ? value : 0;
    try {
      return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency: currencyCode(),
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      }).format(safe);
    } catch (err) {
      return currencyCode() + ' ' + safe.toFixed(decimals);
    }
  }

  function round2(v) {
    return Math.round((Number.isFinite(v) ? v : 0) * 100) / 100;
  }

  function updateGroups() {
    const method = q('#dp-method').value;
    const show = (id, on) => {
      const el = q(id);
      if (el) el.style.display = on ? '' : 'none';
    };
    show('#dp-group-life', method === 'sl' || method === 'ddb' || method === 'db150' || method === 'syd');
    show('#dp-group-convention', method === 'sl');
    show('#dp-group-month', method === 'sl' && q('#dp-convention').value === 'midmonth');
    show('#dp-group-switch', method === 'ddb' || method === 'db150');
    show('#dp-group-units', method === 'units');
    show('#dp-group-units2', method === 'units');
    show('#dp-group-macrs', method === 'macrs');
    show('#dp-group-bonus', method === 'macrs');
  }

  function buildSchedule(cost, salvage, method) {
    const rows = [];
    if (!(cost > 0)) return rows;

    if (method === 'macrs') {
      const cls = String(num('#dp-macrs-class', 5));
      const rates = MACRS[cls] || MACRS[5];
      const bonusPct = clamp(num('#dp-bonus', 0), 0, 100);
      const bonus = cost * (bonusPct / 100);
      const basis = cost - bonus;
      const bookStart = cost;
      let accum = 0;
      rates.forEach((rate, i) => {
        const dep = (i === 0 ? bonus : 0) + basis * (rate / 100);
        accum += dep;
        rows.push({ year: i + 1, dep, accum, book: Math.max(0, bookStart - accum), rate });
      });
      return rows;
    }

    const life = clamp(Math.round(num('#dp-life', 5)), 1, 40);
    const base = Math.max(0, cost - salvage);

    if (method === 'units') {
      const totalUnits = Math.max(1, num('#dp-units-total', 1));
      const perYear = Math.max(1, num('#dp-units-year', 1));
      const perUnit = base / totalUnits;
      let used = 0;
      let accum = 0;
      let year = 1;
      while (used < totalUnits && year <= 60) {
        const unitsThisYear = Math.min(perYear, totalUnits - used);
        const dep = unitsThisYear * perUnit;
        used += unitsThisYear;
        accum += dep;
        rows.push({ year, dep, accum, book: Math.max(0, cost - accum), units: unitsThisYear });
        year++;
      }
      return rows;
    }

    if (method === 'syd') {
      const sum = (life * (life + 1)) / 2;
      let accum = 0;
      for (let y = 1; y <= life; y++) {
        const dep = (base * (life - y + 1)) / sum;
        accum += dep;
        rows.push({ year: y, dep, accum, book: Math.max(0, cost - accum) });
      }
      return rows;
    }

    if (method === 'ddb' || method === 'db150') {
      const factor = method === 'db150' ? 1.5 : 2;
      const rate = factor / life;
      const switchToSl = !!(q('#dp-switch') && q('#dp-switch').checked);
      let book = cost;
      let accum = 0;
      for (let y = 1; y <= life; y++) {
        const remaining = Math.max(0, book - salvage);
        if (remaining <= 0.005) break;
        const ddb = book * rate;
        const sl = remaining / (life - y + 1);
        const dep = Math.min(remaining, switchToSl ? Math.max(ddb, sl) : ddb);
        book -= dep;
        accum += dep;
        rows.push({ year: y, dep, accum, book: Math.max(0, book) });
      }
      // If the declining schedule stopped above salvage, close the gap.
      const gap = cost - salvage - accum;
      if (gap > 0.005 && rows.length) {
        const last = rows[rows.length - 1];
        last.dep += gap;
        last.accum += gap;
        last.book = Math.max(0, last.book - gap);
      }
      return rows;
    }

    // Straight-line with convention handling.
    const annual = base / life;
    const convention = q('#dp-convention').value;
    let accum = 0;
    if (convention === 'half') {
      rows.push({ year: 1, dep: annual / 2, accum: 0, book: 0 });
      for (let y = 2; y <= life; y++) {
        rows.push({ year: y, dep: annual, accum: 0, book: 0 });
      }
      rows.push({ year: life + 1, dep: annual / 2, accum: 0, book: 0 });
    } else if (convention === 'midmonth') {
      const months = clamp(Math.round(num('#dp-month', 1)), 1, 12);
      const firstMonths = 12 - months + 1;
      const firstShare = firstMonths / 12;
      const lastShare = 1 - firstShare;
      rows.push({ year: 1, dep: annual * firstShare, accum: 0, book: 0 });
      for (let y = 2; y <= life; y++) {
        rows.push({ year: y, dep: annual, accum: 0, book: 0 });
      }
      rows.push({ year: life + 1, dep: annual * lastShare, accum: 0, book: 0 });
    } else {
      for (let y = 1; y <= life; y++) {
        rows.push({ year: y, dep: annual, accum: 0, book: 0 });
      }
    }

    rows.forEach((row) => {
      accum += row.dep;
      row.accum = accum;
      row.book = Math.max(0, cost - accum);
    });
    return rows.filter((row) => row.dep > 0.004);
  }

  function compute() {
    const cost = Math.max(0, num('#dp-cost', 0));
    const salvageInput = Math.max(0, num('#dp-salvage', 0));
    const method = q('#dp-method').value;
    // MACRS ignores salvage value by design.
    const salvage = method === 'macrs' ? 0 : Math.min(salvageInput, cost);
    const rows = buildSchedule(cost, salvage, method);
    const total = rows.reduce((sum, r) => sum + r.dep, 0);
    return { cost, salvage, method, rows, total };
  }

  function renderSchedule(rows, cost) {
    const tbody = q('#dp-schedule');
    if (!tbody) return;
    tbody.textContent = '';
    if (!rows.length) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 5;
      td.textContent = 'Enter an asset cost to see the schedule.';
      td.style.cssText = cellStyle + 'color:var(--muted);text-align:center;';
      tr.appendChild(td);
      tbody.appendChild(tr);
      return;
    }
    rows.forEach((r) => {
      const tr = document.createElement('tr');
      const cells = [
        ['Year ' + r.year, 'bold'],
        [money(r.dep, 2), ''],
        [money(r.accum, 2), ''],
        [money(r.book, 2), ''],
        [(cost > 0 ? ((r.accum / cost) * 100).toFixed(1) + '%' : '0%'), 'muted']
      ];
      cells.forEach(([text, kind], idx) => {
        const td = document.createElement('td');
        td.textContent = text;
        const align = idx === 0 ? 'left' : 'right';
        const color = idx === 0 ? 'color:var(--text);font-weight:600;' : 'color:' + (kind === 'muted' ? 'var(--muted)' : 'var(--text)') + ';';
        td.style.cssText = cellStyle + 'text-align:' + align + ';' + color;
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
  }

  function render(r) {
    updateGroups();
    lastRows = r.rows;

    const yearInput = q('#dp-year');
    const maxYear = Math.max(1, r.rows.length);
    if (yearInput) {
      yearInput.max = String(maxYear);
      const chosen = clamp(Math.round(num('#dp-year', 1)), 1, maxYear);
      yearInput.value = String(chosen);
    }
    const selected = clamp(Math.round(num('#dp-year', 1)), 1, maxYear);

    const yearOne = r.rows[0] ? r.rows[0].dep : 0;
    const atYear = r.rows[selected - 1] || null;
    const accum = atYear ? atYear.accum : 0;
    const book = atYear ? atYear.book : r.cost;
    const pct = r.cost > 0 ? clamp((accum / r.cost) * 100, 0, 100) : 0;

    const setOut = (sel, value, display) => {
      const el = q(sel);
      if (!el) return;
      el.dataset.num = String(round2(value));
      el.textContent = display !== undefined ? display : money(value, 0);
    };

    setOut('#dp-out-year1', yearOne, r.rows.length ? money(yearOne, 2) : '—');
    setOut('#dp-out-monthly', yearOne / 12, r.rows.length ? money(yearOne / 12, 2) : '—');
    setOut('#dp-out-total', r.total, r.rows.length ? money(r.total, 2) : '—');
    setOut('#dp-out-years', r.rows.length, r.rows.length ? String(r.rows.length) + (r.rows.length === 1 ? ' year' : ' years') : '—');
    setOut('#dp-out-accum', accum, r.rows.length ? money(accum, 2) : '—');
    setOut('#dp-out-book', book, r.rows.length ? money(book, 2) : '—');

    const barFill = q('#dp-bar-fill');
    const bar = q('#dp-bar');
    if (barFill) barFill.style.width = pct + '%';
    if (bar) bar.setAttribute('aria-valuenow', String(Math.round(pct)));
    const barLabel = q('#dp-bar-label');
    if (barLabel) barLabel.textContent = pct.toFixed(1) + '%';
    const yearLabel = q('#dp-year-label');
    if (yearLabel) yearLabel.textContent = String(selected);

    if (!r.rows.length || r.cost <= 0) {
      status.style.color = '#ef4444';
      status.textContent = 'Enter an asset cost above zero to build a depreciation schedule.';
    } else {
      status.style.color = 'var(--muted)';
      const methodName = {
        sl: 'straight-line', ddb: 'double-declining balance', db150: '150% declining balance',
        syd: 'sum-of-years-digits', units: 'units of production', macrs: 'US MACRS'
      }[r.method] || 'depreciation';
      status.textContent = 'Method: ' + methodName + '. Total written off over ' + r.rows.length +
        ' years: ' + money(r.total, 2) + ' of a ' + money(r.cost, 2) + ' asset' +
        (r.method === 'macrs' ? ' (salvage ignored for tax).' : ', leaving ' + money(r.rows[r.rows.length - 1].book, 2) + ' book value.');
    }

    renderSchedule(r.rows, r.cost);
  }

  function runAll() {
    render(compute());
  }

  const inputs = container.querySelectorAll('input, select');
  inputs.forEach((inp) => {
    inp.addEventListener('input', runAll);
    inp.addEventListener('change', runAll);
  });

  q('#dp-method').addEventListener('change', () => {
    updateGroups();
    runAll();
  });
  q('#dp-convention').addEventListener('change', () => {
    updateGroups();
    runAll();
  });

  q('#dp-copy').addEventListener('click', () => {
    const r = compute();
    if (!r.rows.length) {
      actionStatus.textContent = 'Nothing to copy yet — add an asset cost first.';
      return;
    }
    const lines = [
      'Depreciation summary (' + currencyCode() + ')',
      'Cost: ' + money(r.cost, 2) + ' | Salvage: ' + money(r.salvage, 2),
      'Year 1: ' + money(r.rows[0].dep, 2) + ' | Total: ' + money(r.total, 2) + ' | Years: ' + r.rows.length,
      '',
      ...r.rows.map((row) => 'Year ' + row.year + ': ' + money(row.dep, 2) + ' | accumulated ' + money(row.accum, 2) + ' | book ' + money(row.book, 2))
    ].join('\n');

    const done = () => { actionStatus.textContent = 'Summary copied to your clipboard.'; };
    const fail = () => { actionStatus.textContent = 'Copy is blocked in this browser — download the CSV instead.'; };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lines).then(done).catch(fail);
      } else {
        fail();
      }
    } catch (err) {
      fail();
    }
  });

  q('#dp-csv').addEventListener('click', () => {
    const r = compute();
    if (!r.rows.length) {
      actionStatus.textContent = 'Nothing to export yet — add an asset cost first.';
      return;
    }
    const header = 'Year,Depreciation,Accumulated,Book value,% of cost';
    const body = r.rows.map((row) => [
      row.year,
      row.dep.toFixed(2),
      row.accum.toFixed(2),
      row.book.toFixed(2),
      r.cost > 0 ? ((row.accum / r.cost) * 100).toFixed(2) : '0.00'
    ].join(',')).join('\n');
    const csv = header + '\n' + body;
    try {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'depreciation-schedule.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      actionStatus.textContent = 'CSV downloaded (' + r.rows.length + ' rows).';
    } catch (err) {
      actionStatus.textContent = 'Download is blocked in this browser. Open the page in a normal tab and try again.';
    }
  });

  q('#dp-reset').addEventListener('click', () => {
    q('#dp-currency').value = 'USD';
    q('#dp-cost').value = '10000';
    q('#dp-salvage').value = '1000';
    q('#dp-method').value = 'sl';
    q('#dp-life').value = '5';
    q('#dp-convention').value = 'full';
    q('#dp-month').value = '1';
    q('#dp-macrs-class').value = '5';
    q('#dp-bonus').value = '0';
    q('#dp-units-total').value = '9000';
    q('#dp-units-year').value = '2000';
    q('#dp-switch').checked = true;
    q('#dp-year').value = '1';
    actionStatus.textContent = '';
    updateGroups();
    runAll();
  });

  updateGroups();
  runAll();
}
