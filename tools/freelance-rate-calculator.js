/*
 * Freelance Rate & Profit Calculator — 100% client-side.
 * Turns a target take-home income into a defensible hourly, day, retainer and
 * project quote using real billable hours, taxes, overhead and profit buffer.
 * No uploads, no sign-up, everything runs locally in your browser.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;min-width:0;';
const cell = 'padding:7px 6px;border-bottom:1px solid var(--border-outer);';

const CURRENCIES = [
  ['USD', 'US Dollar (USD)'], ['EUR', 'Euro (EUR)'], ['GBP', 'British Pound (GBP)'],
  ['INR', 'Indian Rupee (INR)'], ['CAD', 'Canadian Dollar (CAD)'], ['AUD', 'Australian Dollar (AUD)'],
  ['AED', 'UAE Dirham (AED)'], ['SAR', 'Saudi Riyal (SAR)'], ['SGD', 'Singapore Dollar (SGD)'],
  ['CHF', 'Swiss Franc (CHF)'], ['JPY', 'Japanese Yen (JPY)'], ['CNY', 'Chinese Yuan (CNY)'],
  ['HKD', 'Hong Kong Dollar (HKD)'], ['NZD', 'New Zealand Dollar (NZD)'], ['SEK', 'Swedish Krona (SEK)'],
  ['NOK', 'Norwegian Krone (NOK)'], ['DKK', 'Danish Krone (DKK)'], ['PLN', 'Polish Zloty (PLN)'],
  ['CZK', 'Czech Koruna (CZK)'], ['HUF', 'Hungarian Forint (HUF)'], ['RON', 'Romanian Leu (RON)'],
  ['TRY', 'Turkish Lira (TRY)'], ['BRL', 'Brazilian Real (BRL)'], ['MXN', 'Mexican Peso (MXN)'],
  ['ARS', 'Argentine Peso (ARS)'], ['CLP', 'Chilean Peso (CLP)'], ['COP', 'Colombian Peso (COP)'],
  ['PEN', 'Peruvian Sol (PEN)'], ['ZAR', 'South African Rand (ZAR)'], ['NGN', 'Nigerian Naira (NGN)'],
  ['KES', 'Kenyan Shilling (KES)'], ['GHS', 'Ghanaian Cedi (GHS)'], ['EGP', 'Egyptian Pound (EGP)'],
  ['ILS', 'Israeli Shekel (ILS)'], ['PKR', 'Pakistani Rupee (PKR)'], ['BDT', 'Bangladeshi Taka (BDT)'],
  ['IDR', 'Indonesian Rupiah (IDR)'], ['PHP', 'Philippine Peso (PHP)'], ['MYR', 'Malaysian Ringgit (MYR)'],
  ['THB', 'Thai Baht (THB)'], ['VND', 'Vietnamese Dong (VND)'], ['KRW', 'South Korean Won (KRW)'],
  ['TWD', 'New Taiwan Dollar (TWD)'], ['UAH', 'Ukrainian Hryvnia (UAH)'], ['QAR', 'Qatari Riyal (QAR)']
];

// Approximate combined income tax + self-employment / social contributions on
// freelance profit. Used only to pre-fill the editable tax field.
const TAX_PRESETS = [
  ['', 'Custom / set it yourself'],
  ['US', 'United States ~30%'],
  ['GB', 'United Kingdom ~32%'],
  ['CA', 'Canada ~33%'],
  ['AU', 'Australia ~32%'],
  ['NZ', 'New Zealand ~33%'],
  ['IN', 'India ~25%'],
  ['PK', 'Pakistan ~20%'],
  ['BD', 'Bangladesh ~20%'],
  ['AE', 'United Arab Emirates 0%'],
  ['SA', 'Saudi Arabia 0%'],
  ['SG', 'Singapore ~17%'],
  ['JP', 'Japan ~33%'],
  ['KR', 'South Korea ~30%'],
  ['DE', 'Germany ~42%'],
  ['FR', 'France ~45%'],
  ['NL', 'Netherlands ~42%'],
  ['ES', 'Spain ~35%'],
  ['IT', 'Italy ~40%'],
  ['SE', 'Sweden ~45%'],
  ['PL', 'Poland ~32%'],
  ['CH', 'Switzerland ~22%'],
  ['BR', 'Brazil ~27%'],
  ['MX', 'Mexico ~30%'],
  ['ZA', 'South Africa ~30%'],
  ['NG', 'Nigeria ~22%'],
  ['KE', 'Kenya ~25%'],
  ['EG', 'Egypt ~22%'],
  ['TR', 'Turkey ~35%'],
  ['PH', 'Philippines ~25%'],
  ['ID', 'Indonesia ~20%'],
  ['MY', 'Malaysia ~20%'],
  ['VN', 'Vietnam ~20%']
];

const TAX_RATE_BY_PRESET = {
  US: 30, GB: 32, CA: 33, AU: 32, NZ: 33, IN: 25, PK: 20, BD: 20, AE: 0, SA: 0,
  SG: 17, JP: 33, KR: 30, DE: 42, FR: 45, NL: 42, ES: 35, IT: 40, SE: 45, PL: 32,
  CH: 22, BR: 27, MX: 30, ZA: 30, NG: 22, KE: 25, EG: 22, TR: 35, PH: 25, ID: 20,
  MY: 20, VN: 20
};

const CURRENCY_CODES = new Set(CURRENCIES.map((c) => c[0].trim()));

export function mount(container) {
  const currencyOptions = CURRENCIES
    .map(([code, label]) => `<option value="${code.trim()}">${label}</option>`)
    .join('');
  const presetOptions = TAX_PRESETS
    .map(([code, label]) => `<option value="${code}">${label}</option>`)
    .join('');

  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- Income target -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 4px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5h3.5a1.8 1.8 0 0 1 0 3.6H9.5"/></svg>
          What you want to take home
        </h3>
        <p style="margin:0 0 14px;font-size:0.83rem;color:var(--muted);">Enter the money that should reach your pocket after tax, not the invoice total.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label for="fr-currency" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Currency (display only)</label>
            <select id="fr-currency" style="${inputStyle}">${currencyOptions}</select>
          </div>
          <div>
            <label for="fr-target" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Target take-home / year</label>
            <input id="fr-target" type="number" min="0" step="500" value="60000" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label for="fr-expenses" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Business expenses / year</label>
            <input id="fr-expenses" type="number" min="0" step="100" value="7200" style="${inputStyle}" inputmode="decimal" />
            <small style="color:var(--muted);font-size:0.75rem;" id="fr-expenses-hint">$600 per month</small>
          </div>
          <div>
            <label for="fr-tax-preset" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Country tax preset</label>
            <select id="fr-tax-preset" style="${inputStyle}">${presetOptions}</select>
          </div>
          <div>
            <label for="fr-tax" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Tax + contributions (%)</label>
            <input id="fr-tax" type="number" min="0" max="70" step="0.5" value="30" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label for="fr-profit" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Profit & buffer (%)</label>
            <input id="fr-profit" type="number" min="0" max="60" step="1" value="10" style="${inputStyle}" inputmode="decimal" />
            <small style="color:var(--muted);font-size:0.75rem;">Retirement, slow months, reinvestment</small>
          </div>
        </div>
      </section>

      <!-- Time -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 4px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 16 14"/></svg>
          Hours you can actually bill
        </h3>
        <p style="margin:0 0 14px;font-size:0.83rem;color:var(--muted);">Nobody bills 40 hours a week. Admin, sales calls, proposals and learning are unbillable.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label for="fr-weeks" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Working weeks / year</label>
            <input id="fr-weeks" type="number" min="1" max="52" step="1" value="46" style="${inputStyle}" inputmode="decimal" />
            <small style="color:var(--muted);font-size:0.75rem;">52 minus holidays and unpaid leave</small>
          </div>
          <div>
            <label for="fr-hours" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Work hours / week</label>
            <input id="fr-hours" type="number" min="1" max="100" step="1" value="40" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label for="fr-util" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Billable utilization (%)</label>
            <input id="fr-util" type="number" min="1" max="100" step="1" value="65" style="${inputStyle}" inputmode="decimal" />
            <small style="color:var(--muted);font-size:0.75rem;" id="fr-util-hint">26 billable hrs of 40</small>
          </div>
          <div>
            <label for="fr-day" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Billable hours / day</label>
            <input id="fr-day" type="number" min="0.5" max="24" step="0.5" value="6" style="${inputStyle}" inputmode="decimal" />
          </div>
        </div>
        <div style="margin-top:14px;background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;">
          <div><div style="font-size:0.75rem;color:var(--muted);">Paid work hours / year</div><div id="fr-out-total-hours" style="font-size:1.1rem;font-weight:700;" data-num="0">0</div></div>
          <div><div style="font-size:0.75rem;color:var(--muted);">Billable hours / year</div><div id="fr-out-billable-hours" style="font-size:1.1rem;font-weight:700;color:#10b981;" data-num="0">0</div></div>
          <div><div style="font-size:0.75rem;color:var(--muted);">Unbillable hours / year</div><div id="fr-out-unbillable-hours" style="font-size:1.1rem;font-weight:700;color:#ef4444;" data-num="0">0</div></div>
        </div>
      </section>

      <!-- Result -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 17 9 11 13 15 21 7"/><polyline points="15 7 21 7 21 13"/></svg>
          Your sustainable rate
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;min-width:0;">
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Hourly rate (minimum)</div>
            <div id="fr-out-hourly" style="font-size:1.5rem;font-weight:800;color:#10b981;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Day rate</div>
            <div id="fr-out-day" style="font-size:1.5rem;font-weight:800;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Weekly revenue needed</div>
            <div id="fr-out-weekly" style="font-size:1.2rem;font-weight:700;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Monthly retainer (full time)</div>
            <div id="fr-out-monthly" style="font-size:1.2rem;font-weight:700;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Annual revenue needed</div>
            <div id="fr-out-revenue" style="font-size:1.2rem;font-weight:700;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">True value of every worked hour</div>
            <div id="fr-out-effective" style="font-size:1.2rem;font-weight:700;color:#3b82f6;" data-num="0">—</div>
          </div>
        </div>
        <p id="fr-status" role="status" aria-live="polite" style="font-size:0.82rem;color:var(--muted);margin:12px 0 0;min-height:1.2em;"></p>

        <!-- Current rate comparison -->
        <div style="margin-top:14px;display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;align-items:end;min-width:0;">
          <div>
            <label for="fr-current" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">What you charge today (hourly)</label>
            <input id="fr-current" type="number" min="0" step="1" value="0" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div style="min-width:0;">
            <div style="display:flex;justify-content:space-between;font-size:0.78rem;color:var(--muted);margin-bottom:6px;">
              <span>Coverage of your target</span>
              <span id="fr-gap-label" style="font-weight:700;color:var(--text);">—</span>
            </div>
            <div style="height:12px;background:var(--bg);border:1px solid var(--border-outer);border-radius:999px;overflow:hidden;" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="fr-bar" aria-label="Current rate coverage of the required rate">
              <div id="fr-bar-fill" style="height:100%;width:0%;background:#ef4444;transition:width .25s ease;"></div>
            </div>
            <div id="fr-gap-text" style="font-size:0.78rem;color:var(--muted);margin-top:6px;">Enter your current rate to see the gap.</div>
          </div>
        </div>
      </section>

      <!-- Project quote -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="15" x2="15" y2="15"/></svg>
          Quote a project
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label for="fr-proj-hours" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Estimated billable hours</label>
            <input id="fr-proj-hours" type="number" min="0" step="1" value="24" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label for="fr-proj-risk" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Scope risk buffer (%)</label>
            <input id="fr-proj-risk" type="number" min="0" max="100" step="5" value="15" style="${inputStyle}" inputmode="decimal" />
            <small style="color:var(--muted);font-size:0.75rem;">Revisions, calls, handover</small>
          </div>
          <div>
            <label for="fr-proj-rush" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Rush / priority uplift (%)</label>
            <input id="fr-proj-rush" type="number" min="0" max="100" step="5" value="0" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label for="fr-proj-deposit" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Upfront deposit (%)</label>
            <input id="fr-proj-deposit" type="number" min="0" max="100" step="5" value="50" style="${inputStyle}" inputmode="decimal" />
          </div>
        </div>
        <div style="margin-top:14px;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;">
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Quote this project at</div>
            <div id="fr-out-quote" style="font-size:1.5rem;font-weight:800;color:#10b981;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Deposit to request</div>
            <div id="fr-out-deposit" style="font-size:1.2rem;font-weight:700;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Balance on delivery</div>
            <div id="fr-out-balance" style="font-size:1.2rem;font-weight:700;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Time to deliver</div>
            <div id="fr-out-days" style="font-size:1.2rem;font-weight:700;" data-num="0">—</div>
          </div>
        </div>
      </section>

      <!-- Breakdown table -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Where the money goes</h3>
        <div style="overflow-x:auto;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.85rem;min-width:430px;">
            <thead>
              <tr style="border-bottom:2px solid var(--border-outer);">
                <th style="text-align:left;padding:8px 6px;color:var(--muted);">Item</th>
                <th style="text-align:right;padding:8px 6px;color:var(--muted);">Per billable hour</th>
                <th style="text-align:right;padding:8px 6px;color:var(--muted);">Per year</th>
              </tr>
            </thead>
            <tbody id="fr-breakdown"></tbody>
          </table>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;min-width:0;">
          <button id="fr-copy" type="button" class="btn-ghost btn-sm">Copy my rate plan</button>
          <button id="fr-reset" type="button" class="btn-ghost btn-sm">Clear</button>
        </div>
        <p id="fr-copy-status" aria-live="polite" style="font-size:0.8rem;color:var(--muted);margin:8px 0 0;min-height:1.2em;"></p>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#fr-status');
  const copyStatus = q('#fr-copy-status');
  const bar = q('#fr-bar');
  const barFill = q('#fr-bar-fill');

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
    const el = q('#fr-currency');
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

  function setOut(sel, value, display, decimals = 0) {
    const el = q(sel);
    if (!el) return;
    el.dataset.num = String(Math.round((Number.isFinite(value) ? value : 0) * 100) / 100);
    el.textContent = display !== undefined ? display : money(value, decimals);
  }

  function compute() {
    const target = Math.max(0, num('#fr-target', 60000));
    const expenses = Math.max(0, num('#fr-expenses', 0));
    const taxPct = clamp(num('#fr-tax', 30), 0, 70);
    const profitPct = clamp(num('#fr-profit', 10), 0, 60);
    const weeks = clamp(num('#fr-weeks', 46), 1, 52);
    const hoursWeek = clamp(num('#fr-hours', 40), 1, 100);
    const utilPct = clamp(num('#fr-util', 65), 1, 100);
    const dayHours = clamp(num('#fr-day', 6), 0.5, 24);

    const totalHours = weeks * hoursWeek;
    const billableHours = totalHours * (utilPct / 100);
    const unbillableHours = Math.max(0, totalHours - billableHours);

    // gross = (take-home + overhead) / (1 - tax share - profit share)
    const retention = 1 - taxPct / 100 - profitPct / 100;
    const revenue = retention > 0.05 ? (target + expenses) / retention : NaN;
    const taxAmount = Number.isFinite(revenue) ? revenue * (taxPct / 100) : 0;
    const profitAmount = Number.isFinite(revenue) ? revenue * (profitPct / 100) : 0;

    const hourly = billableHours > 0 && Number.isFinite(revenue) ? revenue / billableHours : NaN;
    const dayRate = Number.isFinite(hourly) ? hourly * dayHours : NaN;
    const weekly = revenue / weeks;
    const monthly = revenue / 12;
    const effective = totalHours > 0 ? revenue / totalHours : NaN;
    const floorRate = billableHours > 0 ? (target + expenses) / billableHours : NaN;

    const projHours = Math.max(0, num('#fr-proj-hours', 24));
    const riskPct = clamp(num('#fr-proj-risk', 15), 0, 100);
    const rushPct = clamp(num('#fr-proj-rush', 0), 0, 100);
    const depositPct = clamp(num('#fr-proj-deposit', 50), 0, 100);
    const quote = Number.isFinite(hourly) ? hourly * projHours * (1 + riskPct / 100) * (1 + rushPct / 100) : NaN;
    const deposit = Number.isFinite(quote) ? quote * (depositPct / 100) : NaN;
    const balance = Number.isFinite(quote) ? quote - deposit : NaN;
    const projectDays = dayHours > 0 && Number.isFinite(quote) ? (projHours * (1 + riskPct / 100)) / dayHours : NaN;

    const current = Math.max(0, num('#fr-current', 0));

    return {
      target, expenses, taxPct, profitPct, weeks, hoursWeek, utilPct, dayHours,
      totalHours, billableHours, unbillableHours,
      revenue, taxAmount, profitAmount, hourly, dayRate, weekly, monthly,
      effective, floorRate, quote, deposit, balance, projectDays, current,
      retention
    };
  }

  function renderBreakdown(r) {
    const tbody = q('#fr-breakdown');
    if (!tbody) return;
    tbody.textContent = '';

    const perHour = (annual) => (r.billableHours > 0 && Number.isFinite(annual) ? annual / r.billableHours : 0);
    const rows = [
      ['Take-home income (your target)', r.target, '#10b981'],
      ['Business expenses', r.expenses, 'var(--text)'],
      ['Tax + contributions', r.taxAmount, '#ef4444'],
      ['Profit & buffer', r.profitAmount, '#3b82f6'],
      ['Invoice revenue needed', r.revenue, 'var(--text)']
    ];

    rows.forEach(([label, annual, color], idx) => {
      const tr = document.createElement('tr');
      const td1 = document.createElement('td');
      td1.textContent = label;
      td1.style.cssText = cell + 'color:' + color + ';' + (idx === 4 ? 'font-weight:700;border-bottom:none;' : '');
      const td2 = document.createElement('td');
      td2.textContent = Number.isFinite(annual) ? money(perHour(annual), 2) : '—';
      td2.style.cssText = cell + 'text-align:right;color:var(--muted);' + (idx === 4 ? 'border-bottom:none;' : '');
      const td3 = document.createElement('td');
      td3.textContent = Number.isFinite(annual) ? money(annual, 0) : '—';
      td3.style.cssText = cell + 'text-align:right;font-weight:' + (idx === 4 ? '700' : '600') + ';color:' + color + ';' + (idx === 4 ? 'border-bottom:none;' : '');
      tr.append(td1, td2, td3);
      tbody.appendChild(tr);
    });
  }

  function render(r) {
    const expensesMonthly = r.expenses / 12;
    const hint = q('#fr-expenses-hint');
    if (hint) hint.textContent = money(expensesMonthly, 0) + ' per month';
    const utilHint = q('#fr-util-hint');
    if (utilHint) utilHint.textContent = (Math.round(r.hoursWeek) + ' hrs x ' + Math.round(r.utilPct) + '% = ' + (r.hoursWeek * r.utilPct / 100).toFixed(1) + ' billable hrs / week');

    setOut('#fr-out-total-hours', r.totalHours, Math.round(r.totalHours).toLocaleString() + ' hrs');
    setOut('#fr-out-billable-hours', r.billableHours, Math.round(r.billableHours).toLocaleString() + ' hrs');
    setOut('#fr-out-unbillable-hours', r.unbillableHours, Math.round(r.unbillableHours).toLocaleString() + ' hrs');

    if (!Number.isFinite(r.hourly) || r.billableHours < 1) {
      ['#fr-out-hourly', '#fr-out-day', '#fr-out-weekly', '#fr-out-monthly', '#fr-out-revenue',
        '#fr-out-effective', '#fr-out-quote', '#fr-out-deposit', '#fr-out-balance'].forEach((sel) => setOut(sel, 0, '—'));
      setOut('#fr-out-days', 0, '—');
      status.style.color = '#ef4444';
      status.textContent = 'Tax plus profit is too high, or billable hours are too low, for a workable rate. Lower one of them and try again.';
      renderBreakdown({ billableHours: 0, target: 0, expenses: 0, taxAmount: 0, profitAmount: 0, revenue: NaN });
      return;
    }

    setOut('#fr-out-hourly', r.hourly, money(r.hourly, 2));
    setOut('#fr-out-day', r.dayRate, money(r.dayRate, 0));
    setOut('#fr-out-weekly', r.weekly, money(r.weekly, 0));
    setOut('#fr-out-monthly', r.monthly, money(r.monthly, 0));
    setOut('#fr-out-revenue', r.revenue, money(r.revenue, 0));
    setOut('#fr-out-effective', r.effective, money(r.effective, 2));
    setOut('#fr-out-quote', r.quote, money(r.quote, 0));
    setOut('#fr-out-deposit', r.deposit, money(r.deposit, 0));
    setOut('#fr-out-balance', r.balance, money(r.balance, 0));
    setOut('#fr-out-days', r.projectDays, (Math.ceil(r.projectDays * 10) / 10).toFixed(1) + ' working days');

    status.style.color = 'var(--muted)';
    status.textContent = 'Floor without profit buffer: ' + money(r.floorRate, 2) + '/hr. ' +
      'You need ' + money(r.revenue, 0) + ' of invoice revenue to keep ' + money(r.target, 0) +
      ' after ' + money(r.taxAmount, 0) + ' tax and ' + money(r.expenses, 0) + ' of expenses.';

    // Coverage bar
    const coverage = r.current > 0 && r.hourly > 0 ? (r.current / r.hourly) * 100 : 0;
    const shown = Math.min(100, coverage);
    barFill.style.width = (r.current > 0 ? Math.max(2, shown) : 0) + '%';
    barFill.style.background = coverage >= 100 ? '#10b981' : coverage >= 75 ? '#f59e0b' : '#ef4444';
    if (bar) bar.setAttribute('aria-valuenow', String(Math.round(shown)));
    const label = q('#fr-gap-label');
    const gapText = q('#fr-gap-text');
    if (r.current > 0) {
      label.textContent = Math.round(coverage) + '%';
      label.style.color = coverage >= 100 ? '#10b981' : coverage >= 75 ? '#f59e0b' : '#ef4444';
      if (coverage >= 100) {
        gapText.textContent = 'Healthy: your rate covers the target with ' + money(r.current - r.hourly, 2) + '/hr to spare.';
      } else {
        gapText.textContent = 'Gap of ' + money(r.hourly - r.current, 2) + '/hr — a ' +
          (Math.round((r.hourly / r.current - 1) * 100)) + '% raise, or bill ' +
          ((r.hourly * r.billableHours) / Math.max(r.current, 0.01)).toFixed(0) + ' hours instead of ' + Math.round(r.billableHours) + '.';
      }
    } else {
      label.textContent = '—';
      label.style.color = 'var(--text)';
      gapText.textContent = 'Enter your current rate to see the gap.';
    }

    renderBreakdown(r);
  }

  function runAll() {
    render(compute());
  }

  function applyTaxPreset() {
    const preset = q('#fr-tax-preset');
    if (!preset) return;
    const code = preset.value;
    if (code && Object.prototype.hasOwnProperty.call(TAX_RATE_BY_PRESET, code)) {
      q('#fr-tax').value = String(TAX_RATE_BY_PRESET[code]);
    }
    runAll();
  }

  const inputs = container.querySelectorAll('input, select');
  inputs.forEach((inp) => {
    inp.addEventListener('input', runAll);
    inp.addEventListener('change', runAll);
  });

  const preset = q('#fr-tax-preset');
  if (preset) preset.addEventListener('change', applyTaxPreset);

  q('#fr-copy').addEventListener('click', () => {
    const r = compute();
    const lines = [
      'Freelance rate plan (' + currencyCode() + ')',
      'Target take-home: ' + money(r.target, 0) + ' / year',
      'Business expenses: ' + money(r.expenses, 0) + ' / year',
      'Tax + contributions: ' + r.taxPct + '%  |  Profit buffer: ' + r.profitPct + '%',
      'Billable hours: ' + Math.round(r.billableHours) + ' of ' + Math.round(r.totalHours) + ' worked',
      'Minimum hourly rate: ' + (Number.isFinite(r.hourly) ? money(r.hourly, 2) : '—'),
      'Day rate: ' + (Number.isFinite(r.dayRate) ? money(r.dayRate, 0) : '—'),
      'Revenue needed: ' + (Number.isFinite(r.revenue) ? money(r.revenue, 0) : '—') + ' / year',
      'Monthly retainer: ' + (Number.isFinite(r.monthly) ? money(r.monthly, 0) : '—'),
      'Sample quote (' + num('#fr-proj-hours', 0) + ' hrs): ' + (Number.isFinite(r.quote) ? money(r.quote, 0) : '—')
    ].join('\n');

    const done = () => {
      copyStatus.textContent = 'Rate plan copied to your clipboard.';
    };
    const fail = () => {
      copyStatus.textContent = 'Copy is blocked in this browser — select the figures above and copy manually.';
    };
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

  q('#fr-reset').addEventListener('click', () => {
    q('#fr-currency').value = 'USD';
    q('#fr-target').value = '60000';
    q('#fr-expenses').value = '7200';
    q('#fr-tax-preset').value = '';
    q('#fr-tax').value = '30';
    q('#fr-profit').value = '10';
    q('#fr-weeks').value = '46';
    q('#fr-hours').value = '40';
    q('#fr-util').value = '65';
    q('#fr-day').value = '6';
    q('#fr-current').value = '0';
    q('#fr-proj-hours').value = '24';
    q('#fr-proj-risk').value = '15';
    q('#fr-proj-rush').value = '0';
    q('#fr-proj-deposit').value = '50';
    copyStatus.textContent = '';
    runAll();
  });

  runAll();
}
