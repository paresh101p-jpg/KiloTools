/*
 * Stamp Duty & Property Registration Cost Calculator (India) — client-side.
 * Adds up stamp duty, metro cess, registration, GST and legal charges on the
 * higher of the agreement value and the circle rate, then shows the home loan,
 * down payment and the real cash you need on registration day.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;min-width:0;';
const cellStyle = 'padding:7px 6px;border-bottom:1px solid var(--border-outer);';

// Indicative combined rates. They change with notifications, municipal limits
// and buyer category, so every value stays editable and the page says so.
const PRESETS = [
  ['', 'Custom — keep my rates'],
  ['MH', 'Maharashtra — 6% + 1% metro cess + 1% registration', 6, 1, 1],
  ['DL', 'Delhi — 6% + 1% registration', 6, 1, 0],
  ['KA', 'Karnataka — 5% + 1% registration', 5, 1, 0],
  ['TN', 'Tamil Nadu — 7% + 4% registration', 7, 4, 0],
  ['TS', 'Telangana — 6% + 0.5% registration', 6, 0.5, 0],
  ['UP', 'Uttar Pradesh — 7% + 1% registration', 7, 1, 0],
  ['GJ', 'Gujarat — 4.9% + 1% registration', 4.9, 1, 0],
  ['RJ', 'Rajasthan — 6% + 1% registration', 6, 1, 0],
  ['WB', 'West Bengal — 5% + 1% registration', 5, 1, 0],
  ['HR', 'Haryana — 7% + 1% registration', 7, 1, 0],
  ['PB', 'Punjab — 6% + 1% registration', 6, 1, 0],
  ['KL', 'Kerala — 8% + 2% registration', 8, 2, 0]
];

const PRESET_MAP = {};
PRESETS.forEach(([code, , stamp, reg, cess]) => {
  if (code) PRESET_MAP[code] = { stamp, reg, cess };
});

function inr(value, decimals = 0) {
  const safe = Number.isFinite(value) ? value : 0;
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(safe);
  } catch (err) {
    return 'Rs ' + safe.toFixed(decimals);
  }
}

function round2(v) {
  return Math.round((Number.isFinite(v) ? v : 0) * 100) / 100;
}

export function mount(container) {
  const presetOptions = PRESETS.map(([code, label]) => `<option value="${code}">${label}</option>`).join('');

  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- Property value -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 4px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
          The property
        </h3>
        <p style="margin:0 0 14px;font-size:0.83rem;color:var(--muted);">Stamp duty is charged on the higher of the agreement value and the circle (ready reckoner) rate. Leave the circle rate at zero if you only know the agreement value.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;min-width:0;">
          <div>
            <label for="sd-agreement" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Agreement value (₹)</label>
            <input id="sd-agreement" type="number" min="0" step="100000" value="5000000" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label for="sd-circle" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Circle / ready reckoner value (₹)</label>
            <input id="sd-circle" type="number" min="0" step="100000" value="0" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label for="sd-state" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">State preset (indicative)</label>
            <select id="sd-state" style="${inputStyle}">${presetOptions}</select>
            <small style="color:var(--muted);font-size:0.75rem;">Confirm current rates with the sub-registrar</small>
          </div>
        </div>
      </section>

      <!-- Charges -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 4px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          Rates and charges
        </h3>
        <p style="margin:0 0 14px;font-size:0.83rem;color:var(--muted);">Rates are indicative starting points only — change any figure to match your state, municipal area and buyer category (many states give a concession to women buyers).</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label for="sd-stamp" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Stamp duty (%)</label>
            <input id="sd-stamp" type="number" min="0" max="30" step="0.1" value="6" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label for="sd-reg" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Registration charge (%)</label>
            <input id="sd-reg" type="number" min="0" max="30" step="0.1" value="1" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label for="sd-cess" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Metro cess (%)</label>
            <input id="sd-cess" type="number" min="0" max="10" step="0.1" value="1" style="${inputStyle}" inputmode="decimal" />
            <small style="color:var(--muted);font-size:0.75rem;">Mumbai, Pune, Nagpur and similar</small>
          </div>
          <div>
            <label for="sd-gst" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">GST on under-construction (%)</label>
            <input id="sd-gst" type="number" min="0" max="28" step="0.1" value="0" style="${inputStyle}" inputmode="decimal" />
            <small style="color:var(--muted);font-size:0.75rem;">5% standard, 1% affordable; 0% for resale</small>
          </div>
          <div>
            <label for="sd-other" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Legal, franking and misc. (₹)</label>
            <input id="sd-other" type="number" min="0" step="1000" value="25000" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label for="sd-loan" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Home loan (% of agreement value)</label>
            <input id="sd-loan" type="number" min="0" max="100" step="1" value="80" style="${inputStyle}" inputmode="decimal" />
            <small style="color:var(--muted);font-size:0.75rem;">Banks usually lend 75–90%</small>
          </div>
        </div>
      </section>

      <!-- Results -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
          What you pay
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;">
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Stamp duty</div>
            <div id="sd-out-stamp" style="font-size:1.35rem;font-weight:800;color:#10b981;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Registration</div>
            <div id="sd-out-reg" style="font-size:1.35rem;font-weight:800;color:#10b981;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Metro cess + GST</div>
            <div id="sd-out-extra" style="font-size:1.35rem;font-weight:800;color:#10b981;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Total duties & charges</div>
            <div id="sd-out-duties" style="font-size:1.35rem;font-weight:800;color:#f59e0b;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Total acquisition cost</div>
            <div id="sd-out-total" style="font-size:1.35rem;font-weight:800;color:#3b82f6;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Home loan amount</div>
            <div id="sd-out-loan" style="font-size:1.35rem;font-weight:800;" data-num="0">—</div>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:10px;min-width:0;">
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Down payment</div>
            <div id="sd-out-down" style="font-size:1.15rem;font-weight:700;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Cash needed on registration day</div>
            <div id="sd-out-cash" style="font-size:1.15rem;font-weight:800;color:#ef4444;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Duties as % of agreement value</div>
            <div id="sd-out-pct" style="font-size:1.15rem;font-weight:700;" data-num="0">—</div>
          </div>
        </div>

        <div style="margin-top:14px;min-width:0;">
          <div style="display:flex;justify-content:space-between;font-size:0.8rem;color:var(--muted);margin-bottom:6px;gap:8px;">
            <span>Government charges against the property price</span>
            <span id="sd-bar-label" style="font-weight:700;color:var(--text);">—</span>
          </div>
          <div style="height:12px;background:var(--bg);border:1px solid var(--border-outer);border-radius:999px;overflow:hidden;" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="sd-bar">
            <div id="sd-bar-fill" style="height:100%;width:0%;background:#10b981;transition:width .25s ease;"></div>
          </div>
        </div>

        <p id="sd-status" role="status" aria-live="polite" style="font-size:0.82rem;color:var(--muted);margin:12px 0 0;min-height:1.2em;"></p>
      </section>

      <!-- Breakdown -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Cost breakdown</h3>
        <div style="overflow-x:auto;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.85rem;min-width:470px;">
            <thead>
              <tr style="border-bottom:2px solid var(--border-outer);">
                <th style="text-align:left;padding:8px 6px;color:var(--muted);">Head</th>
                <th style="text-align:right;padding:8px 6px;color:var(--muted);">Base</th>
                <th style="text-align:right;padding:8px 6px;color:var(--muted);">Rate</th>
                <th style="text-align:right;padding:8px 6px;color:var(--muted);">Amount</th>
              </tr>
            </thead>
            <tbody id="sd-table"></tbody>
            <tfoot>
              <tr style="border-top:2px solid var(--border-outer);font-weight:800;">
                <td style="text-align:left;padding:9px 6px;" colspan="3">Total duties &amp; charges</td>
                <td id="sd-foot" style="text-align:right;padding:9px 6px;color:#f59e0b;">—</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;min-width:0;">
          <button id="sd-csv" type="button" class="btn-ghost btn-sm">Download CSV</button>
          <button id="sd-copy" type="button" class="btn-ghost btn-sm">Copy summary</button>
          <button id="sd-reset" type="button" class="btn-ghost btn-sm">Clear</button>
        </div>
        <p id="sd-action-status" aria-live="polite" style="font-size:0.8rem;color:var(--muted);margin:8px 0 0;min-height:1.2em;"></p>
      </section>

      <!-- Notes -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">Before you budget</h3>
        <ul style="margin:0;padding-left:18px;font-size:0.85rem;line-height:1.65;color:var(--muted);">
          <li><strong style="color:var(--text);">Stamp duty base:</strong> states charge on the higher of the agreement value and the circle / ready reckoner rate, so an undervalued agreement does not reduce the bill.</li>
          <li><strong style="color:var(--text);">Women buyers:</strong> Delhi (4%), Maharashtra (5%), Punjab, Haryana and others offer a 1–2 point concession. Enter the discounted rate in the stamp duty field.</li>
          <li><strong style="color:var(--text);">Registration:</strong> usually 0.5–4% of the property value, often with a minimum fee; some states cap it.</li>
          <li><strong style="color:var(--text);">GST:</strong> only on under-construction property from a developer — 5% standard, 1% affordable, 0% on resale and ready-to-move with completion certificate.</li>
          <li><strong style="color:var(--text);">Loan reality:</strong> banks fund a share of the property value, not the stamp duty. That is why the cash needed is the down payment plus every government charge.</li>
        </ul>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#sd-status');
  const actionStatus = q('#sd-action-status');

  function num(sel, fallback = 0) {
    const el = q(sel);
    if (!el) return fallback;
    const v = parseFloat(String(el.value).replace(/,/g, ''));
    return Number.isFinite(v) ? v : fallback;
  }

  function clamp(v, lo, hi) {
    return Math.min(hi, Math.max(lo, v));
  }

  function compute() {
    const agreement = Math.max(0, num('#sd-agreement', 0));
    const circle = Math.max(0, num('#sd-circle', 0));
    const stampRate = clamp(num('#sd-stamp', 0), 0, 30);
    const regRate = clamp(num('#sd-reg', 0), 0, 30);
    const cessRate = clamp(num('#sd-cess', 0), 0, 10);
    const gstRate = clamp(num('#sd-gst', 0), 0, 28);
    const other = Math.max(0, num('#sd-other', 0));
    const loanPct = clamp(num('#sd-loan', 0), 0, 100);

    const taxable = Math.max(agreement, circle);
    const stamp = taxable * (stampRate / 100);
    const cess = taxable * (cessRate / 100);
    const registration = taxable * (regRate / 100);
    const gst = agreement * (gstRate / 100);
    const duties = stamp + cess + registration + gst + other;
    const totalCost = agreement + duties;
    const loan = Math.min(agreement, agreement * (loanPct / 100));
    const down = Math.max(0, agreement - loan);
    const cash = down + duties;
    const pct = agreement > 0 ? (duties / agreement) * 100 : 0;

    return {
      agreement, circle, taxable, stampRate, regRate, cessRate, gstRate,
      other, loanPct, stamp, cess, registration, gst, duties, totalCost,
      loan, down, cash, pct,
      usesCircle: circle > agreement
    };
  }

  function renderTable(r) {
    const tbody = q('#sd-table');
    if (!tbody) return;
    tbody.textContent = '';
    const rows = [
      ['Stamp duty', r.taxable, r.stampRate + '%', r.stamp],
      ['Metro cess', r.taxable, r.cessRate + '%', r.cess],
      ['Registration', r.taxable, r.regRate + '%', r.registration],
      ['GST', r.agreement, r.gstRate + '%', r.gst],
      ['Legal and misc.', 0, '—', r.other]
    ];
    rows.forEach(([label, base, rate, amount]) => {
      const tr = document.createElement('tr');
      const vals = [label, base > 0 ? inr(base) : '—', rate, inr(amount)];
      vals.forEach((text, idx) => {
        const td = document.createElement('td');
        td.textContent = text;
        td.style.cssText = cellStyle + (idx === 0
          ? 'text-align:left;color:var(--text);font-weight:600;'
          : 'text-align:right;color:var(--muted);');
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    q('#sd-foot').textContent = inr(r.duties);
  }

  function render(r) {
    const set = (sel, value, text) => {
      const el = q(sel);
      if (!el) return;
      el.dataset.num = String(round2(value));
      el.textContent = text !== undefined ? text : inr(value);
    };

    set('#sd-out-stamp', r.stamp);
    set('#sd-out-reg', r.registration);
    set('#sd-out-extra', r.cess + r.gst);
    set('#sd-out-duties', r.duties);
    set('#sd-out-total', r.totalCost);
    set('#sd-out-loan', r.loan);
    set('#sd-out-down', r.down);
    set('#sd-out-cash', r.cash);
    set('#sd-out-pct', r.pct, r.pct.toFixed(2) + '%');

    const shown = clamp(r.pct, 0, 100);
    const fill = q('#sd-bar-fill');
    const bar = q('#sd-bar');
    if (fill) {
      fill.style.width = (r.duties > 0 ? Math.max(2, shown) : 0) + '%';
      fill.style.background = r.pct >= 12 ? '#ef4444' : r.pct >= 7 ? '#f59e0b' : '#10b981';
    }
    if (bar) bar.setAttribute('aria-valuenow', String(Math.round(shown)));
    const barLabel = q('#sd-bar-label');
    if (barLabel) barLabel.textContent = inr(r.duties) + ' (' + r.pct.toFixed(2) + '%)';

    if (r.agreement <= 0) {
      status.style.color = '#ef4444';
      status.textContent = 'Enter the property agreement value to see stamp duty, registration and the cash you need.';
    } else if (r.usesCircle) {
      status.style.color = 'var(--muted)';
      status.textContent = 'The circle rate (' + inr(r.circle) + ') is higher than the agreement value, so stamp duty and registration are charged on ' + inr(r.taxable) + '.';
    } else {
      status.style.color = 'var(--muted)';
      status.textContent = 'Stamp duty and registration are charged on the agreement value of ' + inr(r.taxable) + '. Government charges come to ' + inr(r.duties) + ', which is ' + r.pct.toFixed(2) + '% of the price.';
    }

    renderTable(r);
  }

  function summaryText(r) {
    return [
      'Property purchase cost — India',
      'Agreement value: ' + inr(r.agreement) + ' | Circle rate: ' + inr(r.circle),
      'Stamp duty base: ' + inr(r.taxable) + (r.usesCircle ? ' (circle rate)' : ' (agreement value)'),
      'Stamp duty: ' + inr(r.stamp) + ' at ' + r.stampRate + '%',
      'Metro cess: ' + inr(r.cess) + ' at ' + r.cessRate + '%',
      'Registration: ' + inr(r.registration) + ' at ' + r.regRate + '%',
      'GST: ' + inr(r.gst) + ' at ' + r.gstRate + '%',
      'Legal and misc.: ' + inr(r.other),
      'Total duties and charges: ' + inr(r.duties),
      'Total acquisition cost: ' + inr(r.totalCost),
      'Home loan: ' + inr(r.loan) + ' | Down payment: ' + inr(r.down),
      'Cash needed on registration day: ' + inr(r.cash)
    ].join('\n');
  }

  function runAll() {
    render(compute());
  }

  container.querySelectorAll('input, select').forEach((inp) => {
    inp.addEventListener('input', runAll);
    inp.addEventListener('change', runAll);
  });

  q('#sd-state').addEventListener('change', () => {
    const code = q('#sd-state').value;
    const preset = PRESET_MAP[code];
    if (preset) {
      q('#sd-stamp').value = String(preset.stamp);
      q('#sd-reg').value = String(preset.reg);
      q('#sd-cess').value = String(preset.cess);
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

  q('#sd-copy').addEventListener('click', () => {
    copyText(summaryText(compute()), 'Summary copied to your clipboard.');
  });

  q('#sd-csv').addEventListener('click', () => {
    const r = compute();
    const lines = [
      'Head,Base,Rate,Amount',
      'Stamp duty,' + round2(r.taxable) + ',' + r.stampRate + '%,' + round2(r.stamp),
      'Metro cess,' + round2(r.taxable) + ',' + r.cessRate + '%,' + round2(r.cess),
      'Registration,' + round2(r.taxable) + ',' + r.regRate + '%,' + round2(r.registration),
      'GST,' + round2(r.agreement) + ',' + r.gstRate + '%,' + round2(r.gst),
      'Legal and misc.,,,' + round2(r.other),
      'Total duties and charges,,,' + round2(r.duties),
      'Total acquisition cost,,,' + round2(r.totalCost),
      'Home loan,,,' + round2(r.loan),
      'Down payment,,,' + round2(r.down),
      'Cash needed,,,' + round2(r.cash)
    ];
    try {
      const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'stamp-duty-registration-cost.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      actionStatus.textContent = 'CSV downloaded.';
    } catch (err) {
      actionStatus.textContent = 'Download failed — copy the summary instead.';
    }
  });

  q('#sd-reset').addEventListener('click', () => {
    q('#sd-agreement').value = '5000000';
    q('#sd-circle').value = '0';
    q('#sd-state').value = '';
    q('#sd-stamp').value = '6';
    q('#sd-reg').value = '1';
    q('#sd-cess').value = '1';
    q('#sd-gst').value = '0';
    q('#sd-other').value = '25000';
    q('#sd-loan').value = '80';
    actionStatus.textContent = '';
    runAll();
  });

  runAll();
}
