/*
 * Gratuity & Leave Encashment Calculator (India) — 100% client-side.
 * Works out gratuity under the Payment of Gratuity Act (15/26) or a
 * non-covered contract (15/30), adds leave encashment, and separates the
 * income-tax exempt portion from the taxable portion. Nothing leaves the page.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;min-width:0;';
const cellStyle = 'padding:7px 6px;border-bottom:1px solid var(--border-outer);';
const GRATUITY_LIMIT = 2000000; // Rs 20 lakh, lifetime gratuity exemption
const LEAVE_LIMIT = 2500000; // Rs 25 lakh, notified lifetime leave-encashment exemption

function inr(value, decimals = 2) {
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

function plainInr(value) {
  const safe = Number.isFinite(value) ? value : 0;
  try {
    return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(safe);
  } catch (err) {
    return String(Math.round(safe));
  }
}

function round2(v) {
  return Math.round((Number.isFinite(v) ? v : 0) * 100) / 100;
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- Service details -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 4px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          Your service
        </h3>
        <p style="margin:0 0 14px;font-size:0.83rem;color:var(--muted);">Use your last drawn Basic + Dearness Allowance (not the full CTC). Gratuity needs 5 years of continuous service; leave encashment has no minimum.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label for="gl-salary" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Last drawn Basic + DA (per month)</label>
            <input id="gl-salary" type="number" min="0" step="1000" value="50000" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label for="gl-years" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Completed years of service</label>
            <input id="gl-years" type="number" min="0" max="60" step="1" value="10" style="${inputStyle}" inputmode="numeric" />
          </div>
          <div>
            <label for="gl-months" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Extra months in the last year</label>
            <input id="gl-months" type="number" min="0" max="11" step="1" value="0" style="${inputStyle}" inputmode="numeric" />
            <small style="color:var(--muted);font-size:0.75rem;">More than 6 months rounds up to a full year</small>
          </div>
          <div>
            <label for="gl-covered" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Gratuity law that applies</label>
            <select id="gl-covered" style="${inputStyle}">
              <option value="covered">Covered by the Payment of Gratuity Act (15/26)</option>
              <option value="uncovered">Not covered — contract / company policy (15/30)</option>
            </select>
          </div>
        </div>
      </section>

      <!-- Leave -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 4px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          Leave encashment
        </h3>
        <p style="margin:0 0 14px;font-size:0.83rem;color:var(--muted);">Unused leave paid out when you leave. The per-day rate is usually monthly salary divided by 26 or 30, depending on company policy.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label for="gl-days" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Unused leave days</label>
            <input id="gl-days" type="number" min="0" max="3650" step="1" value="30" style="${inputStyle}" inputmode="numeric" />
          </div>
          <div>
            <label for="gl-basis" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Per-day salary basis</label>
            <select id="gl-basis" style="${inputStyle}">
              <option value="26">Monthly salary ÷ 26 (working days)</option>
              <option value="30">Monthly salary ÷ 30 (calendar days)</option>
            </select>
          </div>
          <div>
            <label for="gl-accrual" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Leave days allowed per year</label>
            <input id="gl-accrual" type="number" min="0" max="60" step="1" value="30" style="${inputStyle}" inputmode="numeric" />
            <small style="color:var(--muted);font-size:0.75rem;">Used for the tax exemption cap</small>
          </div>
        </div>
      </section>

      <!-- Results -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1v22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          What you receive
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;">
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Gratuity</div>
            <div id="gl-out-gratuity" style="font-size:1.4rem;font-weight:800;color:#10b981;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Leave encashment</div>
            <div id="gl-out-leave" style="font-size:1.4rem;font-weight:800;color:#10b981;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Total settlement</div>
            <div id="gl-out-total" style="font-size:1.4rem;font-weight:800;color:#3b82f6;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Service counted</div>
            <div id="gl-out-years" style="font-size:1.2rem;font-weight:700;" data-num="0">—</div>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:10px;min-width:0;">
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Tax-exempt total</div>
            <div id="gl-out-exempt" style="font-size:1.2rem;font-weight:700;color:#10b981;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Taxable total</div>
            <div id="gl-out-taxable" style="font-size:1.2rem;font-weight:700;color:#ef4444;" data-num="0">—</div>
          </div>
        </div>

        <div style="margin-top:14px;min-width:0;">
          <div style="display:flex;justify-content:space-between;font-size:0.8rem;color:var(--muted);margin-bottom:6px;gap:8px;">
            <span>Exempt vs taxable share</span>
            <span id="gl-bar-label" style="font-weight:700;color:var(--text);">—</span>
          </div>
          <div style="height:12px;background:var(--bg);border:1px solid var(--border-outer);border-radius:999px;overflow:hidden;" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="gl-bar">
            <div id="gl-bar-fill" style="height:100%;width:0%;background:#10b981;transition:width .25s ease;"></div>
          </div>
        </div>

        <p id="gl-status" role="status" aria-live="polite" style="font-size:0.82rem;color:var(--muted);margin:12px 0 0;min-height:1.2em;"></p>
      </section>

      <!-- Breakdown table -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Settlement and tax breakdown</h3>
        <div style="overflow-x:auto;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.85rem;min-width:520px;">
            <thead>
              <tr style="border-bottom:2px solid var(--border-outer);">
                <th style="text-align:left;padding:8px 6px;color:var(--muted);">Component</th>
                <th style="text-align:right;padding:8px 6px;color:var(--muted);">Amount</th>
                <th style="text-align:right;padding:8px 6px;color:var(--muted);">Exempt</th>
                <th style="text-align:right;padding:8px 6px;color:var(--muted);">Taxable</th>
              </tr>
            </thead>
            <tbody id="gl-table"></tbody>
            <tfoot>
              <tr style="border-top:2px solid var(--border-outer);font-weight:800;">
                <td style="text-align:left;padding:9px 6px;">Total</td>
                <td id="gl-foot-total" style="text-align:right;padding:9px 6px;">—</td>
                <td id="gl-foot-exempt" style="text-align:right;padding:9px 6px;color:#10b981;">—</td>
                <td id="gl-foot-taxable" style="text-align:right;padding:9px 6px;color:#ef4444;">—</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;min-width:0;">
          <button id="gl-csv" type="button" class="btn-ghost btn-sm">Download CSV</button>
          <button id="gl-copy" type="button" class="btn-ghost btn-sm">Copy summary</button>
          <button id="gl-reset" type="button" class="btn-ghost btn-sm">Clear</button>
        </div>
        <p id="gl-action-status" aria-live="polite" style="font-size:0.8rem;color:var(--muted);margin:8px 0 0;min-height:1.2em;"></p>
      </section>

      <!-- Rules -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">The rules behind the numbers</h3>
        <ul style="margin:0;padding-left:18px;font-size:0.85rem;line-height:1.65;color:var(--muted);">
          <li><strong style="color:var(--text);">Gratuity (covered):</strong> 15 days' wages for every completed year, using monthly salary ÷ 26. Service over 6 months in the last year counts as a full year.</li>
          <li><strong style="color:var(--text);">Gratuity (not covered):</strong> typically 15 days' wages using ÷ 30 for each completed year; part years are ignored and the contract governs.</li>
          <li><strong style="color:var(--text);">5-year rule:</strong> the Act requires five years of continuous service, with exceptions on death or disablement. Leave encashment has no such minimum.</li>
          <li><strong style="color:var(--text);">Tax on gratuity:</strong> up to ₹20,00,000 over your lifetime is exempt for non-government employees. Anything above is taxable as salary income.</li>
          <li><strong style="color:var(--text);">Tax on leave encashment:</strong> at retirement, the exempt amount is the least of 30 days' leave per completed year (using your leave days per year), 10 months' average salary, ₹25,00,000, or the actual amount.</li>
          <li><strong style="color:var(--text);">Resignation vs retirement:</strong> leave encashment on resignation is taxable for most private employees; the ₹25 lakh retirement relief generally applies on retirement, superannuation or termination. Confirm with a tax professional.</li>
        </ul>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#gl-status');
  const actionStatus = q('#gl-action-status');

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
    const salary = Math.max(0, num('#gl-salary', 0));
    const years = clamp(Math.floor(num('#gl-years', 0)), 0, 60);
    const months = clamp(Math.floor(num('#gl-months', 0)), 0, 11);
    const covered = q('#gl-covered').value === 'covered';
    const days = Math.max(0, num('#gl-days', 0));
    const basis = q('#gl-basis').value === '30' ? 30 : 26;
    const accrual = clamp(num('#gl-accrual', 30), 0, 60);

    // Service counted: covered rounds a part-year over 6 months up; contract
    // (uncovered) uses completed years only.
    const countedYears = covered
      ? years + (months > 6 ? 1 : 0)
      : years;
    const monthFraction = covered ? 0 : 0; // part years ignored when not covered

    const gratuityYears = covered ? countedYears : years + monthFraction;
    const gratuity = gratuityYears > 0 && salary > 0
      ? (salary / (covered ? 26 : 30)) * 15 * gratuityYears
      : 0;

    const perDay = basis > 0 ? salary / basis : 0;
    const leave = perDay * days;

    // Gratuity exemption. Covered employees: actual up to the Rs 20 lakh
    // lifetime cap. Not covered: least of actual, the cap, or half a month's
    // salary for each completed year.
    const gratuityExempt = covered
      ? Math.min(gratuity, GRATUITY_LIMIT)
      : Math.min(gratuity, GRATUITY_LIMIT, salary * 0.5 * years);

    // Leave encashment exemption at retirement: least of 30 days per completed
    // year (capped by the yearly accrual), 10 months' salary, Rs 25 lakh, actual.
    const accrualCap = perDay * Math.min(30, accrual) * years;
    const monthsCap = salary * 10;
    const leaveCap = Math.min(accrualCap, monthsCap, LEAVE_LIMIT, leave);
    const leaveExempt = Math.max(0, leaveCap);

    const total = gratuity + leave;
    const exempt = Math.min(gratuity, gratuityExempt) + Math.min(leave, leaveExempt);
    const taxable = Math.max(0, total - exempt);

    return {
      salary, years, months, covered, days, basis, accrual,
      countedYears, gratuity, leave, perDay,
      gratuityExempt, leaveExempt, leaveCap, accrualCap, monthsCap,
      total, exempt, taxable,
      qualifies: countedYears >= 5
    };
  }

  function renderTable(r) {
    const tbody = q('#gl-table');
    if (!tbody) return;
    tbody.textContent = '';
    const rows = [
      ['Gratuity (' + (r.covered ? '15/26' : '15/30') + ', ' + r.countedYears + ' yr)', r.gratuity, Math.min(r.gratuity, r.gratuityExempt)],
      ['Leave encashment (' + r.days + ' days ÷ ' + r.basis + ')', r.leave, Math.min(r.leave, r.leaveExempt)]
    ];
    rows.forEach(([label, amount, exempt]) => {
      const tr = document.createElement('tr');
      const vals = [label, inr(amount), inr(exempt), inr(Math.max(0, amount - exempt))];
      vals.forEach((text, idx) => {
        const td = document.createElement('td');
        td.textContent = text;
        td.style.cssText = cellStyle + (idx === 0
          ? 'text-align:left;color:var(--text);font-weight:600;'
          : 'text-align:right;color:' + (idx === 3 ? '#ef4444' : 'var(--muted)') + ';');
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });

    q('#gl-foot-total').textContent = inr(r.total);
    q('#gl-foot-exempt').textContent = inr(r.exempt);
    q('#gl-foot-taxable').textContent = inr(r.taxable);
  }

  function render(r) {
    const set = (sel, value, text) => {
      const el = q(sel);
      if (!el) return;
      el.dataset.num = String(round2(value));
      el.textContent = text !== undefined ? text : inr(value);
    };

    set('#gl-out-gratuity', r.gratuity);
    set('#gl-out-leave', r.leave);
    set('#gl-out-total', r.total);
    set('#gl-out-years', r.countedYears, r.countedYears + (r.countedYears === 1 ? ' year' : ' years'));
    set('#gl-out-exempt', r.exempt);
    set('#gl-out-taxable', r.taxable);

    const shown = r.total > 0 ? (r.exempt / r.total) * 100 : 0;
    const fill = q('#gl-bar-fill');
    const bar = q('#gl-bar');
    if (fill) {
      fill.style.width = (r.total > 0 ? Math.max(2, shown) : 0) + '%';
      fill.style.background = r.taxable > 0 ? '#f59e0b' : '#10b981';
    }
    if (bar) bar.setAttribute('aria-valuenow', String(Math.round(shown)));
    const barLabel = q('#gl-bar-label');
    if (barLabel) barLabel.textContent = shown.toFixed(1) + '% exempt · ' + inr(r.taxable) + ' taxable';

    if (r.salary <= 0) {
      status.style.color = '#ef4444';
      status.textContent = 'Enter your monthly Basic + DA to see gratuity and leave encashment.';
    } else if (!r.qualifies) {
      status.style.color = '#f59e0b';
      status.textContent = 'Service is ' + r.countedYears + ' year' + (r.countedYears === 1 ? '' : 's') + ', below the 5-year threshold — gratuity is normally payable only after five years of continuous service. Leave encashment is still added.';
    } else {
      status.style.color = 'var(--muted)';
      status.textContent = 'Gratuity uses ' + r.countedYears + ' counted year' + (r.countedYears === 1 ? '' : 's') + ' at 15 days per year (' +
        (r.covered ? 'divided by 26' : 'divided by 30') + '). Leave encashment pays ' + r.days + ' day' + (r.days === 1 ? '' : 's') + ' at ' + inr(r.perDay) + ' per day.';
    }

    renderTable(r);
  }

  function summaryText(r) {
    return [
      'Gratuity and leave encashment — India',
      'Basic + DA: ' + inr(r.salary) + ' per month',
      'Service: ' + r.years + ' years ' + r.months + ' months (counted: ' + r.countedYears + ' years, ' + (r.covered ? '15/26 covered' : '15/30 not covered') + ')',
      'Gratuity: ' + inr(r.gratuity) + ' (exempt ' + inr(Math.min(r.gratuity, r.gratuityExempt)) + ')',
      'Leave encashment: ' + r.days + ' days at ' + inr(r.perDay) + ' = ' + inr(r.leave) + ' (exempt ' + inr(Math.min(r.leave, r.leaveExempt)) + ')',
      'Total settlement: ' + inr(r.total),
      'Tax-exempt: ' + inr(r.exempt) + ' | Taxable: ' + inr(r.taxable)
    ].join('\n');
  }

  function runAll() {
    render(compute());
  }

  container.querySelectorAll('input, select').forEach((inp) => {
    inp.addEventListener('input', runAll);
    inp.addEventListener('change', runAll);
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

  q('#gl-copy').addEventListener('click', () => {
    copyText(summaryText(compute()), 'Summary copied to your clipboard.');
  });

  q('#gl-csv').addEventListener('click', () => {
    const r = compute();
    const lines = [
      'Component,Amount,Exempt,Taxable',
      'Gratuity,' + round2(r.gratuity) + ',' + round2(Math.min(r.gratuity, r.gratuityExempt)) + ',' + round2(Math.max(0, r.gratuity - r.gratuityExempt)),
      'Leave encashment,' + round2(r.leave) + ',' + round2(Math.min(r.leave, r.leaveExempt)) + ',' + round2(Math.max(0, r.leave - r.leaveExempt)),
      'Total,' + round2(r.total) + ',' + round2(r.exempt) + ',' + round2(r.taxable)
    ];
    try {
      const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'gratuity-leave-encashment.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      actionStatus.textContent = 'CSV downloaded.';
    } catch (err) {
      actionStatus.textContent = 'Download failed — copy the summary instead.';
    }
  });

  q('#gl-reset').addEventListener('click', () => {
    q('#gl-salary').value = '50000';
    q('#gl-years').value = '10';
    q('#gl-months').value = '0';
    q('#gl-covered').value = 'covered';
    q('#gl-days').value = '30';
    q('#gl-basis').value = '26';
    q('#gl-accrual').value = '30';
    actionStatus.textContent = '';
    runAll();
  });

  runAll();
}
