/*
 * Late Payment Interest & Invoice Late Fee Calculator — 100% client-side.
 * Works out statutory or contractual interest on an overdue invoice, applies
 * grace days, compounding, flat fees and fixed compensation, then writes the
 * dunning email for you. No uploads, no sign-up, everything runs locally.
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
  ['NGN', 'Nigerian Naira (NGN)'], ['KES', 'Kenyan Shilling (KES)'], ['PKR', 'Pakistani Rupee (PKR)'],
  ['BDT', 'Bangladeshi Taka (BDT)'], ['PHP', 'Philippine Peso (PHP)'], ['MYR', 'Malaysian Ringgit (MYR)'],
  ['IDR', 'Indonesian Rupiah (IDR)'], ['TRY', 'Turkish Lira (TRY)'], ['PLN', 'Polish Zloty (PLN)'],
  ['SEK', 'Swedish Krona (SEK)'], ['NOK', 'Norwegian Krone (NOK)'], ['DKK', 'Danish Krone (DKK)'],
  ['NZD', 'New Zealand Dollar (NZD)'], ['HKD', 'Hong Kong Dollar (HKD)'], ['EGP', 'Egyptian Pound (EGP)']
];

const CURRENCY_CODES = new Set(CURRENCIES.map((c) => c[0]));

// Indicative annual rates for late commercial payments. The rate is only a
// starting point: the exact figure depends on the current reference rate,
// the contract and the tax year, and the field stays editable.
const PRESETS = [
  ['', 'Custom / contract rate'],
  ['GB', 'United Kingdom — 8% + base rate (about 12%)', 12],
  ['EU', 'Eurozone — ECB + 8 points (about 11%)', 11],
  ['IE', 'Ireland — ECB + 8 points (about 11%)', 11],
  ['DE', 'Germany — base + 9 points (about 11%)', 11],
  ['FR', 'France — ECB + 10 points (about 12%)', 12],
  ['NL', 'Netherlands — ECB + 8 points (about 11%)', 11],
  ['ES', 'Spain — ECB + 8 points (about 11%)', 11],
  ['IT', 'Italy — ECB + 8 points (about 11%)', 11],
  ['US', 'United States — contract / state rate (about 10%)', 10],
  ['CA', 'Canada — contract / court rate (about 10%)', 10],
  ['AU', 'Australia — contract / court rate (about 10.5%)', 10.5],
  ['NZ', 'New Zealand — contract / court rate (about 10%)', 10],
  ['IN', 'India — contract / MSMED (about 18%)', 18],
  ['AE', 'United Arab Emirates (about 12%)', 12],
  ['SA', 'Saudi Arabia (about 12%)', 12],
  ['SG', 'Singapore — contract rate (about 10%)', 10],
  ['ZA', 'South Africa — prescribed rate (about 15.5%)', 15.5],
  ['BR', 'Brazil (about 15%)', 15],
  ['MX', 'Mexico (about 12%)', 12],
  ['NG', 'Nigeria (about 22%)', 22],
  ['KE', 'Kenya (about 14%)', 14],
  ['PK', 'Pakistan (about 18%)', 18],
  ['BD', 'Bangladesh (about 12%)', 12],
  ['PH', 'Philippines (about 12%)', 12],
  ['MY', 'Malaysia (about 10%)', 10],
  ['ID', 'Indonesia (about 12%)', 12],
  ['TR', 'Turkey (about 20%)', 20],
  ['CH', 'Switzerland (about 5%)', 5],
  ['NO', 'Norway (about 12%)', 12],
  ['SE', 'Sweden (about 8%)', 8],
  ['JP', 'Japan (about 5%)', 5],
  ['KR', 'South Korea (about 12%)', 12],
  ['CN', 'China (about 8%)', 8]
];

const PRESET_RATE = {};
PRESETS.forEach(([code, , rate]) => {
  if (code) PRESET_RATE[code] = rate;
});

export function mount(container) {
  const currencyOptions = CURRENCIES.map(([code, label]) => `<option value="${code}">${label}</option>`).join('');
  const presetOptions = PRESETS.map(([code, label]) => `<option value="${code}">${label}</option>`).join('');

  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- Invoice -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 4px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>
          The overdue invoice
        </h3>
        <p style="margin:0 0 14px;font-size:0.83rem;color:var(--muted);">Days overdue means today minus the due date. Grace days are ignored before interest starts.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label for="lp-currency" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Currency (display only)</label>
            <select id="lp-currency" style="${inputStyle}">${currencyOptions}</select>
          </div>
          <div>
            <label for="lp-principal" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Invoice amount</label>
            <input id="lp-principal" type="number" min="0" step="100" value="1000" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label for="lp-days" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Days overdue</label>
            <input id="lp-days" type="number" min="0" max="3650" step="1" value="90" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label for="lp-grace" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Grace period (days)</label>
            <input id="lp-grace" type="number" min="0" max="365" step="1" value="0" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label for="lp-preset" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Country / statutory preset</label>
            <select id="lp-preset" style="${inputStyle}">${presetOptions}</select>
          </div>
          <div>
            <label for="lp-rate" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Annual interest rate (%)</label>
            <input id="lp-rate" type="number" min="0" max="100" step="0.1" value="12" style="${inputStyle}" inputmode="decimal" />
            <small style="color:var(--muted);font-size:0.75rem;" id="lp-rate-hint">Check the current reference rate</small>
          </div>
          <div>
            <label for="lp-compound" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Interest method</label>
            <select id="lp-compound" style="${inputStyle}">
              <option value="simple">Simple (daily, 365-day year)</option>
              <option value="monthly">Compound (monthly, 30-day months)</option>
              <option value="none">No interest — flat fee only</option>
            </select>
          </div>
          <div>
            <label for="lp-fee" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Flat late fee (% of invoice)</label>
            <input id="lp-fee" type="number" min="0" max="100" step="0.5" value="0" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label for="lp-compensation" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Fixed compensation (amount)</label>
            <input id="lp-compensation" type="number" min="0" step="10" value="0" style="${inputStyle}" inputmode="decimal" />
            <small style="color:var(--muted);font-size:0.75rem;">UK-style debt recovery charge</small>
          </div>
        </div>
      </section>

      <!-- Charges -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1v22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          What is now due
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;">
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Interest accrued</div>
            <div id="lp-out-interest" style="font-size:1.4rem;font-weight:800;color:#10b981;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Interest per day</div>
            <div id="lp-out-daily" style="font-size:1.2rem;font-weight:700;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Flat late fee</div>
            <div id="lp-out-fee" style="font-size:1.2rem;font-weight:700;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Fixed compensation</div>
            <div id="lp-out-comp" style="font-size:1.2rem;font-weight:700;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Total now due</div>
            <div id="lp-out-total" style="font-size:1.4rem;font-weight:800;color:#3b82f6;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Charges as % of invoice</div>
            <div id="lp-out-charges" style="font-size:1.2rem;font-weight:700;" data-num="0">—</div>
          </div>
        </div>
        <div style="margin-top:14px;min-width:0;">
          <div style="display:flex;justify-content:space-between;font-size:0.8rem;color:var(--muted);margin-bottom:6px;gap:8px;">
            <span>Extra charges against the invoice amount</span>
            <span id="lp-bar-label" style="font-weight:700;color:var(--text);">—</span>
          </div>
          <div style="height:12px;background:var(--bg);border:1px solid var(--border-outer);border-radius:999px;overflow:hidden;" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="lp-bar">
            <div id="lp-bar-fill" style="height:100%;width:0%;background:#10b981;transition:width .25s ease;"></div>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:14px;min-width:0;">
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">If paid in 30 more days</div>
            <div id="lp-proj-30" style="font-size:1.1rem;font-weight:700;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">If paid in 60 more days</div>
            <div id="lp-proj-60" style="font-size:1.1rem;font-weight:700;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">If paid in 90 more days</div>
            <div id="lp-proj-90" style="font-size:1.1rem;font-weight:700;" data-num="0">—</div>
          </div>
        </div>
        <p id="lp-status" role="status" aria-live="polite" style="font-size:0.82rem;color:var(--muted);margin:12px 0 0;min-height:1.2em;"></p>
      </section>

      <!-- Accrual table -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">How the charges build up</h3>
        <div style="overflow-x:auto;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.85rem;min-width:460px;">
            <thead>
              <tr style="border-bottom:2px solid var(--border-outer);">
                <th style="text-align:left;padding:8px 6px;color:var(--muted);">Period</th>
                <th style="text-align:right;padding:8px 6px;color:var(--muted);">Interest to date</th>
                <th style="text-align:right;padding:8px 6px;color:var(--muted);">Total due then</th>
              </tr>
            </thead>
            <tbody id="lp-schedule"></tbody>
          </table>
        </div>
      </section>

      <!-- Dunning email -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16v16H4z"/><polyline points="4 6 12 13 20 6"/></svg>
          Payment reminder email
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-bottom:12px;min-width:0;">
          <div>
            <label for="lp-client" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Client name (optional)</label>
            <input id="lp-client" type="text" value="" placeholder="e.g. Ravi Shah" style="${inputStyle}" />
          </div>
          <div>
            <label for="lp-invoice" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Invoice number (optional)</label>
            <input id="lp-invoice" type="text" value="" placeholder="e.g. INV-1042" style="${inputStyle}" />
          </div>
        </div>
        <pre id="lp-email" style="white-space:pre-wrap;word-break:break-word;background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;font-size:0.84rem;line-height:1.55;color:var(--text);margin:0;max-height:340px;overflow:auto;"></pre>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;min-width:0;">
          <button id="lp-copy-email" type="button" class="btn-ghost btn-sm">Copy email</button>
          <button id="lp-copy" type="button" class="btn-ghost btn-sm">Copy summary</button>
          <button id="lp-reset" type="button" class="btn-ghost btn-sm">Clear</button>
        </div>
        <p id="lp-action-status" aria-live="polite" style="font-size:0.8rem;color:var(--muted);margin:8px 0 0;min-height:1.2em;"></p>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#lp-status');
  const actionStatus = q('#lp-action-status');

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
    const el = q('#lp-currency');
    const code = el ? String(el.value).trim() : 'USD';
    return CURRENCY_CODES.has(code) ? code : 'USD';
  }

  function money(value, decimals = 2) {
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

  function interestFor(principal, annualRate, days, method) {
    if (!(principal > 0) || !(annualRate > 0) || !(days > 0)) return 0;
    if (method === 'none') return 0;
    if (method === 'monthly') {
      const monthlyRate = annualRate / 100 / 12;
      const months = days / 30;
      return principal * (Math.pow(1 + monthlyRate, months) - 1);
    }
    return principal * (annualRate / 100) * (days / 365);
  }

  function compute() {
    const principal = Math.max(0, num('#lp-principal', 0));
    const days = Math.max(0, num('#lp-days', 0));
    const grace = clamp(num('#lp-grace', 0), 0, 365);
    const rate = clamp(num('#lp-rate', 0), 0, 100);
    const method = q('#lp-compound').value;
    const feePct = clamp(num('#lp-fee', 0), 0, 100);
    const compensation = Math.max(0, num('#lp-compensation', 0));

    const effectiveDays = Math.max(0, days - grace);
    const interest = interestFor(principal, rate, effectiveDays, method);
    const daily = method === 'monthly'
      ? (effectiveDays > 0 ? interest / effectiveDays : principal * (rate / 100) / 365)
      : principal * (rate / 100) / 365;
    const fee = principal * (feePct / 100);
    const extras = interest + fee + compensation;
    const total = principal + extras;
    const chargesPct = principal > 0 ? (extras / principal) * 100 : 0;

    const projection = (extraDays) => {
      const d = Math.max(0, days + extraDays - grace);
      return principal + interestFor(principal, rate, d, method) + fee + compensation;
    };

    return {
      principal, days, grace, rate, method, feePct, compensation, effectiveDays,
      interest, daily, fee, extras, total, chargesPct,
      proj30: projection(30), proj60: projection(60), proj90: projection(90)
    };
  }

  function renderSchedule(r) {
    const tbody = q('#lp-schedule');
    if (!tbody) return;
    tbody.textContent = '';
    const months = Math.min(24, Math.max(1, Math.ceil(r.days / 30)));
    for (let m = 1; m <= months; m++) {
      const dayNow = Math.min(r.days, m * 30);
      const effDay = Math.max(0, dayNow - r.grace);
      const interest = interestFor(r.principal, r.rate, effDay, r.method);
      const totalThen = r.principal + interest + r.fee + r.compensation;
      const tr = document.createElement('tr');
      const cells = [
        'Day ' + dayNow + ' (month ' + m + ')',
        money(interest, 2),
        money(totalThen, 2)
      ];
      cells.forEach((text, idx) => {
        const td = document.createElement('td');
        td.textContent = text;
        td.style.cssText = cellStyle + (idx === 0 ? 'text-align:left;color:var(--text);font-weight:600;' : 'text-align:right;color:var(--muted);');
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    }
  }

  function emailText(r) {
    const client = (q('#lp-client').value || '').trim() || 'there';
    const invoice = (q('#lp-invoice').value || '').trim();
    const invoiceLabel = invoice ? 'Invoice ' + invoice : 'Invoice';
    const charges = [];
    if (r.interest > 0) charges.push('late payment interest of ' + money(r.interest, 2) + ' at ' + r.rate.toFixed(1) + '% per year');
    if (r.fee > 0) charges.push('a late fee of ' + money(r.fee, 2));
    if (r.compensation > 0) charges.push('a fixed compensation charge of ' + money(r.compensation, 2));
    const chargeLine = charges.length
      ? 'As of today, ' + charges.join(', ') + ' has been added, so the total now due is ' + money(r.total, 2) + '.'
      : 'The total now due remains ' + money(r.total, 2) + '.';

    return [
      'Subject: ' + invoiceLabel + ' — payment ' + Math.round(r.days) + ' days overdue',
      '',
      'Hi ' + client + ',',
      '',
      invoiceLabel + ' for ' + money(r.principal, 2) + ' is now ' + Math.round(r.days) + ' days overdue.',
      chargeLine,
      '',
      'If the payment has already been sent, please ignore this note and share the payment date so I can update the record.',
      'If something is holding it up, reply and let me know — I am happy to agree a short payment plan rather than add further charges.',
      '',
      'Payment details are on the original invoice. Thank you for sorting this out.',
      '',
      'Kind regards,',
      '[Your name]'
    ].join('\n');
  }

  function render(r) {
    const setOut = (sel, value, display, decimals = 2) => {
      const el = q(sel);
      if (!el) return;
      el.dataset.num = String(round2(value));
      el.textContent = display !== undefined ? display : money(value, decimals);
    };

    setOut('#lp-out-interest', r.interest);
    setOut('#lp-out-daily', r.daily);
    setOut('#lp-out-fee', r.fee);
    setOut('#lp-out-comp', r.compensation);
    setOut('#lp-out-total', r.total);
    setOut('#lp-out-charges', r.chargesPct, r.chargesPct.toFixed(2) + '%');
    setOut('#lp-proj-30', r.proj30);
    setOut('#lp-proj-60', r.proj60);
    setOut('#lp-proj-90', r.proj90);

    const shown = clamp(r.chargesPct, 0, 100);
    const fill = q('#lp-bar-fill');
    const bar = q('#lp-bar');
    if (fill) {
      fill.style.width = (r.extras > 0 ? Math.max(2, shown) : 0) + '%';
      fill.style.background = r.chargesPct >= 15 ? '#ef4444' : r.chargesPct >= 5 ? '#f59e0b' : '#10b981';
    }
    if (bar) bar.setAttribute('aria-valuenow', String(Math.round(shown)));
    const barLabel = q('#lp-bar-label');
    if (barLabel) barLabel.textContent = '+' + money(r.extras, 2) + ' (' + r.chargesPct.toFixed(2) + '%)';

    if (r.principal <= 0) {
      status.style.color = '#ef4444';
      status.textContent = 'Enter the invoice amount to calculate interest and the amount now due.';
    } else if (r.effectiveDays <= 0) {
      status.style.color = 'var(--muted)';
      status.textContent = 'The invoice is still inside the grace period, so no interest has accrued yet. Flat fees and compensation, if any, are still added.';
    } else {
      status.style.color = 'var(--muted)';
      const methodText = r.method === 'monthly' ? 'compound interest, monthly' : r.method === 'none' ? 'no interest' : 'simple daily interest';
      status.textContent = Math.round(r.effectiveDays) + ' chargeable days at ' + r.rate.toFixed(1) + '% per year (' + methodText +
        ') on ' + money(r.principal, 2) + '. Interest alone is ' + money(r.interest, 2) + '.';
    }

    renderSchedule(r);
    const email = q('#lp-email');
    if (email) email.textContent = emailText(r);
  }

  function runAll() {
    render(compute());
  }

  const inputs = container.querySelectorAll('input, select');
  inputs.forEach((inp) => {
    inp.addEventListener('input', runAll);
    inp.addEventListener('change', runAll);
  });

  q('#lp-preset').addEventListener('change', () => {
    const code = q('#lp-preset').value;
    if (code && Object.prototype.hasOwnProperty.call(PRESET_RATE, code)) {
      q('#lp-rate').value = String(PRESET_RATE[code]);
    }
    runAll();
  });

  function copyText(text, okMessage) {
    const fail = () => { actionStatus.textContent = 'Copy is blocked here — select the text and copy it manually.'; };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => { actionStatus.textContent = okMessage; }).catch(fail);
      } else {
        fail();
      }
    } catch (err) {
      fail();
    }
  }

  q('#lp-copy-email').addEventListener('click', () => {
    copyText(q('#lp-email').textContent || '', 'Reminder email copied to your clipboard.');
  });

  q('#lp-copy').addEventListener('click', () => {
    const r = compute();
    const text = [
      'Overdue invoice summary (' + currencyCode() + ')',
      'Invoice: ' + money(r.principal, 2) + ' | ' + Math.round(r.days) + ' days overdue | grace ' + Math.round(r.grace) + ' days',
      'Rate: ' + r.rate.toFixed(1) + '% per year | method: ' + r.method,
      'Interest: ' + money(r.interest, 2) + ' | flat fee: ' + money(r.fee, 2) + ' | compensation: ' + money(r.compensation, 2),
      'Total now due: ' + money(r.total, 2),
      'In 30 more days: ' + money(r.proj30, 2) + ' | 60: ' + money(r.proj60, 2) + ' | 90: ' + money(r.proj90, 2)
    ].join('\n');
    copyText(text, 'Summary copied to your clipboard.');
  });

  q('#lp-reset').addEventListener('click', () => {
    q('#lp-currency').value = 'USD';
    q('#lp-principal').value = '1000';
    q('#lp-days').value = '90';
    q('#lp-grace').value = '0';
    q('#lp-preset').value = '';
    q('#lp-rate').value = '12';
    q('#lp-compound').value = 'simple';
    q('#lp-fee').value = '0';
    q('#lp-compensation').value = '0';
    q('#lp-client').value = '';
    q('#lp-invoice').value = '';
    actionStatus.textContent = '';
    runAll();
  });

  runAll();
}
