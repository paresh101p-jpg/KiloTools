/*
 * SIP (Systematic Investment Plan) Calculator — 100% client-side.
 * Mutual fund SIP maturity with monthly contributions, optional lump sum,
 * annual step-up top-up, expected return %, inflation adjustment,
 * reverse goal mode (monthly SIP needed for a target), milestone timeline,
 * year-by-year schedule, CSV export and currency selector (INR/USD/EUR/GBP).
 * No uploads, no sign-up, everything runs locally in your browser.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const btnStyle = 'padding:8px 14px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.84rem;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;';

const CURRENCIES = [
  { code: 'INR', symbol: '₹', fraction: 0 },
  { code: 'USD', symbol: '$', fraction: 2 },
  { code: 'EUR', symbol: '€', fraction: 2 },
  { code: 'GBP', symbol: '£', fraction: 2 },
];

function loadCurrency() {
  try {
    const saved = localStorage.getItem('toolsmaya_sip_currency');
    if (saved) return saved;
  } catch {}
  return 'INR';
}

export function mount(container) {
  const currencyCode = loadCurrency();
  const currency = CURRENCIES.find((c) => c.code === currencyCode) || CURRENCIES[0];

  function money(n) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency.code,
      maximumFractionDigits: 0,
    }).format(Number.isFinite(n) ? n : 0);
  }

  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;">SIP calculator with monthly investments, optional lump sum, annual step-up top-up, expected return %, investment horizon, reverse goal mode (monthly amount needed for a target), inflation-adjusted value, milestone timeline, year-by-year schedule and CSV export — 100% local, no uploads.</p>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            SIP Parameters
          </h3>
          <button id="sip-reset" type="button" style="${btnStyle}">Reset</button>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;min-width:0;">
          <div>
            <label for="sip-monthly" style="font-size:0.82rem;color:var(--muted);display:block;">Monthly SIP (${currency.symbol})</label>
            <input id="sip-monthly" type="number" min="0" step="100" value="5000" style="${inputStyle}" />
          </div>
          <div>
            <label for="sip-lumpsum" style="font-size:0.82rem;color:var(--muted);display:block;">Lump Sum (${currency.symbol})</label>
            <input id="sip-lumpsum" type="number" min="0" step="1000" value="0" style="${inputStyle}" />
          </div>
          <div>
            <label for="sip-return" style="font-size:0.82rem;color:var(--muted);display:block;">Expected Return (%)</label>
            <input id="sip-return" type="number" min="0" max="50" step="0.1" value="12" style="${inputStyle}" />
          </div>
          <div>
            <label for="sip-years" style="font-size:0.82rem;color:var(--muted);display:block;">Investment Horizon (Years)</label>
            <input id="sip-years" type="number" min="1" max="50" step="1" value="20" style="${inputStyle}" />
          </div>
          <div>
            <label for="sip-stepup" style="font-size:0.82rem;color:var(--muted);display:block;">Annual Step-Up (%)</label>
            <input id="sip-stepup" type="number" min="0" max="100" step="1" value="0" style="${inputStyle}" />
          </div>
          <div>
            <label for="sip-inflation" style="font-size:0.82rem;color:var(--muted);display:block;">Inflation Rate (%)</label>
            <input id="sip-inflation" type="number" min="0" max="20" step="0.1" value="6" style="${inputStyle}" />
          </div>
          <div>
            <label for="sip-currency" style="font-size:0.82rem;color:var(--muted);display:block;">Currency</label>
            <select id="sip-currency" style="${selectStyle}">
              ${CURRENCIES.map((c) => `<option value="${c.code}"${c.code === currency.code ? ' selected' : ''}>${c.code}</option>`).join('')}
            </select>
          </div>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;">Projected Maturity</h3>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button id="sip-copy" type="button" style="${btnStyle}">Copy Summary</button>
            <button id="sip-csv" type="button" style="${btnStyle}">Export CSV</button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;min-width:0;margin-bottom:14px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;color:var(--muted);">Maturity Value</div>
            <div id="sip-res-maturity" style="font-size:1.3rem;font-weight:700;color:#10b981;">₹0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;color:var(--muted);">Total Invested</div>
            <div id="sip-res-invested" style="font-size:1.3rem;font-weight:700;color:#3b82f6;">₹0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;color:var(--muted);">Wealth Gained</div>
            <div id="sip-res-gain" style="font-size:1.3rem;font-weight:700;color:#10b981;">₹0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;color:var(--muted);">Inflation-Adjusted</div>
            <div id="sip-res-real" style="font-size:1.2rem;font-weight:700;color:#f59e0b;">₹0</div>
          </div>
        </div>

        <div id="sip-milestones" style="margin-bottom:14px;min-width:0;"></div>

        <div style="margin-bottom:14px;">
          <div style="display:flex;height:12px;border-radius:999px;overflow:hidden;background:var(--bg);border:1px solid var(--border-outer);">
            <div id="sip-bar-invested" style="background:#64748b;width:0%;transition:width 0.2s;"></div>
            <div id="sip-bar-gain" style="background:#10b981;width:0%;transition:width 0.2s;"></div>
          </div>
          <div id="sip-legend" style="display:flex;gap:14px;flex-wrap:wrap;margin-top:8px;font-size:0.78rem;color:var(--muted);"></div>
        </div>

        <div style="overflow-x:auto;max-width:100%;">
          <table style="width:100%;border-collapse:collapse;font-size:0.84rem;min-width:560px;">
            <thead>
              <tr style="border-bottom:1px solid var(--border);text-align:left;color:var(--muted);">
                <th style="padding:8px 6px;">Year</th>
                <th style="padding:8px 6px;">Invested</th>
                <th style="padding:8px 6px;">Value</th>
                <th style="padding:8px 6px;">Gain</th>
                <th style="padding:8px 6px;">Real Value</th>
              </tr>
            </thead>
            <tbody id="sip-tbody"></tbody>
          </table>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;">Reverse Goal Mode</h3>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;">Target Amount (${currency.symbol})</label>
            <input id="sip-target" type="number" min="0" step="10000" value="1000000" style="${inputStyle}" />
          </div>
          <div style="display:flex;align-items:flex-end;min-width:0;">
            <div id="sip-reverse-result" style="font-size:0.9rem;color:var(--muted);min-width:0;"></div>
          </div>
        </div>
      </section>
    </div>
  `;

  const elMonthly = container.querySelector('#sip-monthly');
  const elLumpsum = container.querySelector('#sip-lumpsum');
  const elReturn = container.querySelector('#sip-return');
  const elYears = container.querySelector('#sip-years');
  const elStepup = container.querySelector('#sip-stepup');
  const elInflation = container.querySelector('#sip-inflation');
  const elCurrency = container.querySelector('#sip-currency');
  const elMaturity = container.querySelector('#sip-res-maturity');
  const elInvested = container.querySelector('#sip-res-invested');
  const elGain = container.querySelector('#sip-res-gain');
  const elReal = container.querySelector('#sip-res-real');
  const elMile = container.querySelector('#sip-milestones');
  const elBarI = container.querySelector('#sip-bar-invested');
  const elBarG = container.querySelector('#sip-bar-gain');
  const elLegend = container.querySelector('#sip-legend');
  const elTbody = container.querySelector('#sip-tbody');
  const btnCopy = container.querySelector('#sip-copy');
  const btnCsv = container.querySelector('#sip-csv');
  const btnReset = container.querySelector('#sip-reset');
  const elTarget = container.querySelector('#sip-target');
  const elReverseResult = container.querySelector('#sip-reverse-result');

  let lastRows = [];
  let lastSummary = '';
  let currencySel = currency;

  elCurrency.addEventListener('change', () => {
    currencySel = CURRENCIES.find((c) => c.code === elCurrency.value) || CURRENCIES[0];
    try { localStorage.setItem('toolsmaya_sip_currency', currencySel.code); } catch {}
    calculate();
  });

  function fmtMoney(n) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currencySel.code,
      maximumFractionDigits: 0,
    }).format(Number.isFinite(n) ? n : 0);
  }

  function projectSIP(monthly, lumpsum, annualRate, years, stepupPct) {
    const monthlyRate = annualRate / 100 / 12;
    const totalMonths = years * 12;
    let balance = lumpsum;
    let invested = lumpsum;
    for (let year = 1; year <= years; year++) {
      const monthlySIP = monthly * Math.pow(1 + stepupPct / 100, year - 1);
      for (let m = 1; m <= 12; m++) {
        balance += monthlySIP;
        invested += monthlySIP;
        balance *= (1 + monthlyRate);
      }
    }
    return { final: balance, invested };
  }

  function calculate() {
    const M = Math.max(0, Number(elMonthly.value) || 0);
    const lumpsum = Math.max(0, Number(elLumpsum.value) || 0);
    const r = Math.max(0, Math.min(50, Number(elReturn.value) || 0));
    const years = Math.min(50, Math.max(1, Math.round(Number(elYears.value) || 1)));
    const stepup = Math.max(0, Math.min(100, Number(elStepup.value) || 0));
    const inf = Math.max(0, Math.min(20, Number(elInflation.value) || 0)) / 100;

    const monthlyRate = r / 100 / 12;

    let balance = lumpsum;
    let invested = lumpsum;
    const rows = [];

    for (let year = 1; year <= years; year++) {
      const monthlySIP = M * Math.pow(1 + stepup / 100, year - 1);
      for (let m = 1; m <= 12; m++) {
        balance += monthlySIP;
        invested += monthlySIP;
        balance *= (1 + monthlyRate);
      }
      const realValue = balance / Math.pow(1 + inf, year);
      rows.push({
        year,
        invested,
        balance,
        gain: balance - invested,
        realValue,
      });
    }

    const finalRow = rows[rows.length - 1];
    const maturity = finalRow.balance;
    const totalInvested = finalRow.invested;
    const gain = finalRow.gain;
    const realVal = finalRow.realValue;

    elMaturity.textContent = fmtMoney(maturity);
    elInvested.textContent = fmtMoney(totalInvested);
    elGain.textContent = fmtMoney(gain);
    elReal.textContent = fmtMoney(realVal);

    const denom = maturity > 0 ? maturity : 1;
    elBarI.style.width = `${((totalInvested / denom) * 100).toFixed(2)}%`;
    elBarG.style.width = `${((Math.max(0, gain) / denom) * 100).toFixed(2)}%`;

    elLegend.innerHTML = `
      <span>● Invested: ${((totalInvested / denom) * 100).toFixed(1)}%</span>
      <span>● Wealth gained: ${((Math.max(0, gain) / denom) * 100).toFixed(1)}%</span>
    `;

    // Milestones (month-by-month simulation to find crossing year)
    const milestones = [100000, 500000, 1000000, 2500000, 5000000, 10000000];
    const hitYears = {};
    let mb = lumpsum;
    for (let year = 1; year <= years; year++) {
      const monthlySIP = M * Math.pow(1 + stepup / 100, year - 1);
      for (let m = 1; m <= 12; m++) {
        mb += monthlySIP;
        mb *= (1 + monthlyRate);
        for (const ms of milestones) {
          if (!hitYears[ms] && mb >= ms) hitYears[ms] = year;
        }
      }
    }
    const hitLabels = [];
    for (const ms of milestones) {
      if (hitYears[ms]) hitLabels.push(`${fmtMoney(ms)} reached in Year ${hitYears[ms]}`);
    }
    elMile.innerHTML = hitLabels.length
      ? `<strong style="font-size:0.82rem;color:var(--muted);">Milestones:</strong> ` + hitLabels.join('  ·  ')
      : `<strong style="font-size:0.82rem;color:var(--muted);">Milestones:</strong> No milestone reached in this horizon.`;

    elTbody.innerHTML = rows.map((row) => `
      <tr style="border-bottom:1px solid var(--border-outer);">
        <td style="padding:7px 6px;font-weight:600;">Year ${row.year}</td>
        <td style="padding:7px 6px;">${fmtMoney(row.invested)}</td>
        <td style="padding:7px 6px;font-weight:600;color:#10b981;">${fmtMoney(row.balance)}</td>
        <td style="padding:7px 6px;color:#3b82f6;">${fmtMoney(row.gain)}</td>
        <td style="padding:7px 6px;color:#f59e0b;">${fmtMoney(row.realValue)}</td>
      </tr>
    `).join('');

    lastRows = rows;
    lastSummary = `SIP Summary (${years} yrs @ ${r}% return, monthly ${fmtMoney(M)}${lumpsum > 0 ? ` + lump sum ${fmtMoney(lumpsum)}` : ''}): Maturity ${fmtMoney(maturity)} | Total Invested ${fmtMoney(totalInvested)} | Wealth Gained ${fmtMoney(gain)} | Inflation-Adjusted ${fmtMoney(realVal)}`;

    // Reverse goal mode via binary search
    const target = Math.max(0, Number(elTarget.value) || 0);
    if (target > 0) {
      let low = 0;
      let high = Math.max(target, 1);
      let best = 0;
      for (let iter = 0; iter < 60; iter++) {
        const mid = (low + high) / 2;
        const res = projectSIP(mid, lumpsum, r, years, stepup);
        if (res.final >= target) { best = mid; high = mid; } else { low = mid; }
      }
      elReverseResult.innerHTML = `To reach ${fmtMoney(target)} in ${years} years: invest <strong style="color:var(--accent,#6366f1);">${fmtMoney(best)}/month</strong>${lumpsum > 0 ? ` (plus ${fmtMoney(lumpsum)} lump sum)` : ''}.`;
    } else {
      elReverseResult.innerHTML = '';
    }
  }

  [elMonthly, elLumpsum, elReturn, elYears, elStepup, elInflation, elCurrency].forEach((el) => {
    el.addEventListener('input', calculate);
    el.addEventListener('change', calculate);
  });
  elTarget.addEventListener('input', calculate);
  elTarget.addEventListener('change', calculate);

  btnCopy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(lastSummary);
      btnCopy.textContent = 'Copied!';
      setTimeout(() => { btnCopy.textContent = 'Copy Summary'; }, 1500);
    } catch {
      btnCopy.textContent = 'Copy Failed';
      setTimeout(() => { btnCopy.textContent = 'Copy Summary'; }, 1500);
    }
  });

  btnCsv.addEventListener('click', () => {
    try {
      const header = 'Year,Invested,Maturity Value,Wealth Gained,Inflation-Adjusted Value\n';
      const body = lastRows.map((r) => `${r.year},${r.invested.toFixed(2)},${r.balance.toFixed(2)},${r.gain.toFixed(2)},${r.realValue.toFixed(2)}`).join('\n');
      const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
      if (typeof URL.createObjectURL !== 'function') return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'sip-calculator-schedule.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch {}
  });

  btnReset.addEventListener('click', () => {
    elMonthly.value = '5000';
    elLumpsum.value = '0';
    elReturn.value = '12';
    elYears.value = '20';
    elStepup.value = '0';
    elInflation.value = '6';
    elTarget.value = '1000000';
    calculate();
  });

  calculate();
}
