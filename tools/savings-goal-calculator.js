/*
 * Savings Goal Calculator — 100% client-side.
 * Set a target amount and date, enter current savings and monthly contribution,
 * and see projected balance, months needed, real purchasing power (inflation
 * adjusted), a year-by-year breakdown, a growth chart and reverse-calc mode.
 * No data ever leaves the browser.
 */

const inputStyle =
  'width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing:border-box;';

const cardStyle =
  'display:grid;gap:8px;padding:12px;border:1px solid var(--border-outer);border-radius:10px;min-width:0;background:var(--bg);';

const CURRENCIES = [
  { code: 'USD', label: 'US Dollar ($)' },
  { code: 'INR', label: 'Indian Rupee (₹)' },
  { code: 'EUR', label: 'Euro (€)' },
  { code: 'GBP', label: 'British Pound (£)' },
  { code: 'CAD', label: 'Canadian Dollar ($)' },
  { code: 'AUD', label: 'Australian Dollar ($)' }
];

function money(n, currency) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD',
    maximumFractionDigits: 0
  }).format(Number.isFinite(n) ? n : 0);
}

function monthYear(d) {
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

function fieldRow(label, id, value, extra) {
  return `
    <div>
      <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">${label}</label>
      <input id="${id}" type="number" min="0" step="100" value="${value}" style="${inputStyle}" ${extra || ''} />
    </div>
  `;
}

// localStorage may be unavailable in some test/sandbox environments; degrade gracefully.
function storage() {
  try { return localStorage; } catch (e) { return null; }
}

export function mount(container) {
  const savedCurrency = (storage()?.getItem('sg-currency')) || 'USD';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const nextYear = new Date(today);
  nextYear.setFullYear(today.getFullYear() + 1);
  const isoDate = nextYear.toISOString().slice(0, 10);

  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- Goal inputs -->
      <section style="${cardStyle}">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
          Savings Goal
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;min-width:0;">
          ${fieldRow('Target amount', 'sg-target', '50000')}
          ${fieldRow('Current savings', 'sg-current', '10000')}
          ${fieldRow('Monthly contribution', 'sg-contribution', '1200')}
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Target date</label>
            <input id="sg-date" type="date" value="${isoDate}" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Expected annual return (%)</label>
            <input id="sg-return" type="number" min="0" max="20" step="0.1" value="4" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Inflation rate (%)</label>
            <input id="sg-inflation" type="number" min="0" max="20" step="0.1" value="3" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Currency</label>
            <select id="sg-currency" style="${inputStyle}">
              ${CURRENCIES.map((c) => `<option value="${c.code}" ${c.code === savedCurrency ? 'selected' : ''}>${c.label}</option>`).join('')}
            </select>
          </div>
          <div style="display:flex;flex-direction:column;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Calculation mode</label>
            <select id="sg-mode" style="${inputStyle}">
              <option value="forward">I know my monthly contribution → months to goal</option>
              <option value="reverse">I know my target date → required monthly contribution</option>
            </select>
          </div>
        </div>
      </section>

      <!-- Results -->
      <section style="${cardStyle}">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2z"/></svg>
          Result
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;margin-bottom:14px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;min-width:0;">
            <div style="font-size:0.8rem;color:var(--muted);">Projected Balance</div>
            <div style="font-size:1.55rem;font-weight:700;color:#10b981;" id="res-balance">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;min-width:0;">
            <div style="font-size:0.8rem;color:var(--muted);">Real Value (inflation adj.)</div>
            <div style="font-size:1.55rem;font-weight:700;color:#64748b;" id="res-real">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;min-width:0;">
            <div style="font-size:0.8rem;color:var(--muted);">Months to Goal</div>
            <div style="font-size:1.55rem;font-weight:700;" id="res-months">0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;min-width:0;">
            <div style="font-size:0.8rem;color:var(--muted);">Goal Reached</div>
            <div style="font-size:1.25rem;font-weight:700;" id="res-hit">—</div>
          </div>
        </div>
        <div style="height:10px;border-radius:999px;background:var(--bg);border:1px solid var(--border-outer);overflow:hidden;min-width:0;margin-bottom:14px;">
          <div id="res-bar" style="height:100%;width:0%;background:#2563eb;transition:width .2s ease;"></div>
        </div>
        <p id="sg-status" style="font-size:0.8rem;color:var(--muted);margin:0 0 12px;min-height:1.2em;"></p>

        <!-- Growth chart -->
        <div style="min-width:0;">
          <canvas id="sg-chart" style="width:100%;height:260px;background:var(--bg);border-radius:8px;border:1px solid var(--border-outer);display:block;"></canvas>
        </div>

        <!-- Year-by-year breakdown -->
        <div style="margin-top:14px;min-width:0;">
          <div style="display:flex;gap:8px;align-items:center;margin-bottom:8px;flex-wrap:wrap;">
            <span style="font-weight:700;font-size:0.9rem;color:var(--text);">Year-by-Year Breakdown</span>
            <span id="sg-table-note" style="font-size:0.8rem;color:var(--muted);"></span>
          </div>
          <div style="overflow-x:auto;border:1px solid var(--border-outer);border-radius:8px;min-width:0;">
            <table id="sg-table" style="width:100%;border-collapse:collapse;font-size:0.75rem;min-width:600px;">
              <thead>
                <tr style="position:sticky;top:0;background:var(--surface);z-index:2;">
                  ${['Year', 'Your Contributions', 'Interest Earned', 'Balance', 'Real Value']
                    .map(
                      (h, i) =>
                        `<th style="padding:8px 7px;text-align:${i === 0 ? 'left' : 'right'};font-size:0.7rem;color:var(--muted);border-bottom:1px solid var(--border-outer);">${h}</th>`
                    )
                    .join('')}
                </tr>
              </thead>
              <tbody id="sg-table-body"></tbody>
            </table>
          </div>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:12px;min-width:0;">
          <button id="btn-copy" class="btn-ghost btn-sm" type="button">Copy Result Link</button>
          <button id="btn-print" class="btn-ghost btn-sm" type="button">Print</button>
          <button id="btn-csv" class="btn-ghost btn-sm" type="button">Export CSV</button>
          <button id="btn-reset" class="btn-ghost btn-sm" type="button">Clear</button>
        </div>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const currencySel = q('#sg-currency');
  const modeSel = q('#sg-mode');
  const status = q('#sg-status');
  let chartRAF = 0;

  function monthDiff(a, b) {
    return (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
  }

  // ----- calculation model -----
  function compute() {
    const target = Number(q('#sg-target').value) || 0;
    const current = Number(q('#sg-current').value) || 0;
    const contribution = Number(q('#sg-contribution').value) || 0;
    const annualReturn = (Number(q('#sg-return').value) || 0) / 100;
    const inflation = (Number(q('#sg-inflation').value) || 0) / 100;
    const monthlyReturn = annualReturn / 12;
    const mode = modeSel.value;
    const dateStr = q('#sg-date').value;
    const targetDate = dateStr ? new Date(dateStr + 'T00:00:00') : null;

    const now = new Date();
    now.setHours(0, 0, 0, 0);

    let months = 0;
    let balance = current;
    let hit = false;
    let hitDate = null;
    let requiredContribution = 0;

    if (target <= 0) {
      months = 0;
      hit = true;
      hitDate = now;
    } else if (current >= target) {
      months = 0;
      hit = true;
      hitDate = now;
      balance = current;
    } else if (mode === 'reverse') {
      if (!targetDate || targetDate <= now) {
        months = 0;
        hit = false;
        requiredContribution = 0;
      } else {
        months = Math.max(1, monthDiff(now, targetDate));
        const growth = Math.pow(1 + monthlyReturn, months);
        const annFactor = monthlyReturn > 0 ? (growth - 1) / monthlyReturn : months;
        requiredContribution = monthlyReturn > 0
          ? Math.max(0, (target - current * growth) / annFactor)
          : Math.max(0, (target - current) / months);
        balance = current * growth + requiredContribution * annFactor;
        hit = balance >= target - 0.01;
        hitDate = targetDate;
      }
    } else {
      if (contribution <= 0 && monthlyReturn <= 0) {
        months = Infinity;
      } else {
        let bal = current;
        let m = 0;
        while (bal < target && m < 1200) {
          m += 1;
          bal = bal * (1 + monthlyReturn) + contribution;
          if (bal >= target) {
            hit = true;
            hitDate = new Date(now);
            hitDate.setMonth(now.getMonth() + m);
            break;
          }
        }
        months = m;
        balance = bal;
      }
      requiredContribution = contribution;
    }

    // Year-by-year snapshots (max 60 rows) for chart and table.
    const rows = [];
    let bal = current;
    let yearContrib = 0;
    let yearInterest = 0;
    let m = 0;
    while (m < months && rows.length < 60) {
      const chunkEnd = Math.min(m + 12, months);
      for (let i = m; i < chunkEnd; i += 1) {
        const interest = bal * monthlyReturn;
        bal = bal * (1 + monthlyReturn) + requiredContribution;
        yearContrib += requiredContribution;
        yearInterest += interest;
      }
      m = chunkEnd;
      const years = Math.floor(m / 12) || 1;
      const d = new Date(now);
      d.setMonth(now.getMonth() + m);
      rows.push({
        year: years,
        date: monthYear(d),
        contributions: yearContrib,
        interest: Math.max(0, yearInterest),
        balance: bal,
        real: bal / Math.pow(1 + inflation, years)
      });
      yearContrib = 0;
      yearInterest = 0;
    }

    const projected = rows.length ? rows[rows.length - 1].balance : balance;
    const progress = target > 0 ? Math.min(1, projected / target) : (hit ? 1 : 0);
    const realValue = projected / Math.pow(1 + inflation, months / 12);

    return {
      target, current, contribution: requiredContribution, annualReturn, inflation,
      months, balance: projected, hit, hitDate, requiredContribution,
      progress, realValue, rows, currency: currencySel.value, mode
    };
  }

  function drawChart(model) {
    const canvas = q('#sg-chart');
    if (!canvas) return;
    let ctx;
    try { ctx = canvas.getContext('2d'); } catch (e) { return; }
    if (!ctx) return;
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    const W = Math.max(rect.width, 300);
    const H = Math.max(rect.height, 260);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, W, H);

    const rows = model.rows;
    if (!rows.length) return;
    const n = rows.length;
    const step = Math.ceil(n / 400);
    const pts = [];
    for (let i = 0; i < n; i += step) pts.push(rows[i]);
    if (pts[pts.length - 1] !== rows[n - 1]) pts.push(rows[n - 1]);

    const maxVal = Math.max(model.balance, 1);
    const pad = 34;
    const plotW = W - pad * 2;
    const plotH = H - pad * 2 - 24;
    const x0 = pad;
    const yBase = pad + plotH;

    const grid = (y, label, color) => {
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.lineTo(x0 + plotW, y);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.font = '10px system-ui';
      ctx.fillText(label, x0 - 6, y + 4);
      ctx.textAlign = 'right';
    };
    grid(pad + plotH, '$0', '#e2e8f0');
    grid(pad + plotH * 0.5, money(Math.round(maxVal / 2), model.currency).replace(/\u202f/g, ''), '#e2e8f0');
    grid(pad, money(Math.round(maxVal), model.currency).replace(/\u202f/g, ''), '#e2e8f0');

    const drawLine = (getY, color) => {
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      let first = true;
      pts.forEach((row, i) => {
        const x = x0 + (i / (pts.length - 1)) * plotW;
        const y = yBase - (getY(row) / maxVal) * plotH;
        if (first) { ctx.moveTo(x, y); first = false; }
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    };

    drawLine((row) => row.contributions, '#64748b'); // contributions
    drawLine((row) => row.interest, '#10b981');      // interest earned
    drawLine((row) => row.balance, '#2563eb');       // total balance

    ctx.fillStyle = '#64748b';
    ctx.font = '10px system-ui';
    ctx.textAlign = 'left';
    ctx.fillText('Years →', x0 + plotW - 40, yBase + 18);
    ctx.textAlign = 'right';
    ctx.fillText('Amount →', x0, pad - 6);

    const legend = ['Contributions', 'Interest', 'Balance'];
    const colors = ['#64748b', '#10b981', '#2563eb'];
    legend.forEach((name, i) => {
      ctx.fillStyle = colors[i];
      ctx.fillRect(W - 120 + i * 40, 10, 10, 10);
      ctx.fillStyle = '#64748b';
      ctx.font = '10px system-ui';
      ctx.textAlign = 'left';
      ctx.fillText(name, W - 108 + i * 40, 18);
    });
  }

  function renderTable(model) {
    const body = q('#sg-table-body');
    const note = q('#sg-table-note');
    const rows = model.rows;
    note.textContent = rows.length ? `${rows.length} year${rows.length > 1 ? 's' : ''} shown · ${money(model.balance, model.currency)} projected` : '';
    body.innerHTML = rows
      .map(
        (row) =>
          `<tr style="border-bottom:1px solid var(--border-outer);">
          <td style="padding:6px 7px;font-size:0.75rem;color:var(--muted);">${row.year}</td>
          <td style="padding:6px 7px;text-align:right;font-size:0.75rem;font-variant-numeric:tabular-nums;">${money(row.contributions, model.currency).replace(/\u202f/g, '')}</td>
          <td style="padding:6px 7px;text-align:right;font-size:0.75rem;font-variant-numeric:tabular-nums;color:#10b981;">${money(row.interest, model.currency).replace(/\u202f/g, '')}</td>
          <td style="padding:6px 7px;text-align:right;font-size:0.75rem;font-variant-numeric:tabular-nums;font-weight:600;">${money(row.balance, model.currency).replace(/\u202f/g, '')}</td>
          <td style="padding:6px 7px;text-align:right;font-size:0.75rem;font-variant-numeric:tabular-nums;color:#64748b;">${money(row.real, model.currency).replace(/\u202f/g, '')}</td>
        </tr>`
      )
      .join('');
  }

  function render(model) {
    q('#res-balance').textContent = money(model.balance, model.currency).replace(/\u202f/g, '');
    q('#res-real').textContent = money(model.realValue, model.currency).replace(/\u202f/g, '');
    q('#res-months').textContent = Number.isFinite(model.months) ? String(model.months) : '—';
    q('#res-hit').textContent = model.hit ? (model.hitDate ? monthYear(model.hitDate) : 'Now') : '—';
    q('#res-hit').style.color = model.hit ? 'var(--badge-text, #065f46)' : '#ef4444';
    q('#res-bar').style.width = (model.progress * 100).toFixed(1) + '%';

    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const targetDate = q('#sg-date').value ? new Date(q('#sg-date').value + 'T00:00:00') : null;
    status.style.color = 'var(--badge-text, #065f46)';
    let msg = '';
    if (model.months === Infinity || (model.mode === 'reverse' && !targetDate)) {
      msg = 'Add a monthly contribution or pick a future target date to reach ' + money(model.target, model.currency).replace(/\u202f/g, '') + '.';
    } else if (model.mode === 'reverse' && targetDate && targetDate <= now) {
      msg = 'Pick a future target date.';
    } else if (model.hit) {
      if (model.mode === 'reverse') {
        msg = 'Save ' + money(model.requiredContribution, model.currency).replace(/\u202f/g, '') + ' per month to reach ' + money(model.target, model.currency).replace(/\u202f/g, '') + ' by ' + monthYear(model.hitDate) + '.';
      } else {
        msg = 'Goal of ' + money(model.target, model.currency).replace(/\u202f/g, '') + ' reachable in ' + model.months + ' months (' + (model.hitDate ? monthYear(model.hitDate) : 'now') + ').';
      }
    } else {
      msg = 'Target ' + money(model.target, model.currency).replace(/\u202f/g, '') + ' not reached within 100 years at current rate.';
    }
    status.textContent = msg;

    q('#sg-contribution').value = String(Math.round(model.contribution * 100) / 100);
    drawChart(model);
    renderTable(model);
  }

  function runAll() {
    render(compute());
  }

  container.querySelectorAll('input, select').forEach((inp) => {
    inp.addEventListener('input', runAll);
    inp.addEventListener('change', runAll);
  });

  window.addEventListener('resize', () => {
    if (chartRAF) cancelAnimationFrame(chartRAF);
    chartRAF = requestAnimationFrame(() => { drawChart(compute()); });
  });

  q('#btn-copy').addEventListener('click', () => {
    const m = compute();
    const txt = 'Savings goal: ' + q('#res-balance').textContent + ' | Real value: ' + q('#res-real').textContent + ' | Months: ' + q('#res-months').textContent + ' | Reached: ' + q('#res-hit').textContent;
    navigator.clipboard.writeText(txt).then(() => {
      status.textContent = 'Result copied to clipboard.';
      setTimeout(runAll, 1500);
    });
  });

  q('#btn-print').addEventListener('click', () => {
    window.print();
  });

  q('#btn-csv').addEventListener('click', () => {
    const m = compute();
    if (!m.rows.length) return;
    const lines = ['Year,Date,Contributions,Interest Earned,Balance,Real Value'];
    m.rows.forEach((row) => {
      lines.push([row.year, row.date, row.contributions.toFixed(2), row.interest.toFixed(2), row.balance.toFixed(2), row.real.toFixed(2)].join(','));
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'savings-goal-breakdown.csv';
    a.click();
    URL.revokeObjectURL(url);
  });

  q('#btn-reset').addEventListener('click', () => {
    q('#sg-target').value = '50000';
    q('#sg-current').value = '10000';
    q('#sg-contribution').value = '1200';
    q('#sg-date').value = isoDate;
    q('#sg-return').value = '4';
    q('#sg-inflation').value = '3';
    q('#sg-currency').value = 'USD';
    q('#sg-mode').value = 'forward';
    storage()?.setItem('sg-currency', 'USD');
    runAll();
    status.textContent = '';
  });

  currencySel.addEventListener('change', () => {
    storage()?.setItem('sg-currency', currencySel.value);
    runAll();
  });

  runAll();
}
