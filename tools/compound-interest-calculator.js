/*
 * Compound Interest Calculator — 100% client-side.
 * Calculates compound growth with regular contributions, inflation adjustment,
 * visual breakdown, year-by-year schedule, and CSV export.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const btnStyle = 'padding:8px 14px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.84rem;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;';

function money(n) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(Number.isFinite(n) ? n : 0);
}

function pct(n) {
  return `${(Number.isFinite(n) ? n : 0).toFixed(1)}%`;
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;">Compound interest calculator with monthly contributions, compounding frequency, inflation-adjusted real value, year-by-year breakdown, and CSV export — 100% local, no uploads.</p>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            Investment Parameters
          </h3>
          <button id="ci-reset" type="button" style="${btnStyle}">Reset</button>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;min-width:0;">
          <div>
            <label for="ci-principal" style="font-size:0.82rem;color:var(--muted);display:block;">Initial Principal ($)</label>
            <input id="ci-principal" type="number" min="0" step="500" value="10000" style="${inputStyle}" />
          </div>
          <div>
            <label for="ci-monthly" style="font-size:0.82rem;color:var(--muted);display:block;">Monthly Contribution ($)</label>
            <input id="ci-monthly" type="number" min="0" step="50" value="500" style="${inputStyle}" />
          </div>
          <div>
            <label for="ci-rate" style="font-size:0.82rem;color:var(--muted);display:block;">Annual Interest Rate (%)</label>
            <input id="ci-rate" type="number" min="0" max="50" step="0.1" value="7.5" style="${inputStyle}" />
          </div>
          <div>
            <label for="ci-years" style="font-size:0.82rem;color:var(--muted);display:block;">Time Horizon (Years)</label>
            <input id="ci-years" type="number" min="1" max="60" step="1" value="20" style="${inputStyle}" />
          </div>
          <div>
            <label for="ci-freq" style="font-size:0.82rem;color:var(--muted);display:block;">Compounding Frequency</label>
            <select id="ci-freq" style="${inputStyle}">
              <option value="365">Daily (365/yr)</option>
              <option value="12" selected>Monthly (12/yr)</option>
              <option value="4">Quarterly (4/yr)</option>
              <option value="2">Semi-Annually (2/yr)</option>
              <option value="1">Annually (1/yr)</option>
            </select>
          </div>
          <div>
            <label for="ci-inflation" style="font-size:0.82rem;color:var(--muted);display:block;">Est. Inflation Rate (%)</label>
            <input id="ci-inflation" type="number" min="0" max="20" step="0.1" value="2.5" style="${inputStyle}" />
          </div>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;">Projected Growth</h3>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button id="ci-copy" type="button" style="${btnStyle}">Copy Summary</button>
            <button id="ci-csv" type="button" style="${btnStyle}">Export CSV</button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;min-width:0;margin-bottom:14px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;color:var(--muted);">Future Value</div>
            <div id="ci-res-total" style="font-size:1.35rem;font-weight:700;color:#10b981;">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;color:var(--muted);">Total Contributions</div>
            <div id="ci-res-contrib" style="font-size:1.2rem;font-weight:700;">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;color:var(--muted);">Total Interest Earned</div>
            <div id="ci-res-interest" style="font-size:1.2rem;font-weight:700;color:#3b82f6;">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;color:var(--muted);">Inflation-Adjusted Value</div>
            <div id="ci-res-real" style="font-size:1.2rem;font-weight:700;color:#f59e0b;">$0</div>
          </div>
        </div>

        <div style="margin-bottom:14px;">
          <div style="display:flex;height:12px;border-radius:999px;overflow:hidden;background:var(--bg);border:1px solid var(--border-outer);">
            <div id="ci-bar-principal" style="background:#64748b;width:0%;transition:width 0.2s;"></div>
            <div id="ci-bar-contrib" style="background:#10b981;width:0%;transition:width 0.2s;"></div>
            <div id="ci-bar-interest" style="background:#3b82f6;width:0%;transition:width 0.2s;"></div>
          </div>
          <div id="ci-legend" style="display:flex;gap:14px;flex-wrap:wrap;margin-top:8px;font-size:0.78rem;color:var(--muted);"></div>
        </div>

        <div style="overflow-x:auto;max-width:100%;">
          <table style="width:100%;border-collapse:collapse;font-size:0.84rem;min-width:460px;">
            <thead>
              <tr style="border-bottom:1px solid var(--border);text-align:left;color:var(--muted);">
                <th style="padding:8px 6px;">Year</th>
                <th style="padding:8px 6px;">Total Deposited</th>
                <th style="padding:8px 6px;">Interest Earned</th>
                <th style="padding:8px 6px;">Ending Balance</th>
                <th style="padding:8px 6px;">Real Value</th>
              </tr>
            </thead>
            <tbody id="ci-tbody"></tbody>
          </table>
        </div>
      </section>
    </div>
  `;

  const elPrincipal = container.querySelector('#ci-principal');
  const elMonthly = container.querySelector('#ci-monthly');
  const elRate = container.querySelector('#ci-rate');
  const elYears = container.querySelector('#ci-years');
  const elFreq = container.querySelector('#ci-freq');
  const elInflation = container.querySelector('#ci-inflation');
  const elTotal = container.querySelector('#ci-res-total');
  const elContrib = container.querySelector('#ci-res-contrib');
  const elInterest = container.querySelector('#ci-res-interest');
  const elReal = container.querySelector('#ci-res-real');
  const elBarP = container.querySelector('#ci-bar-principal');
  const elBarC = container.querySelector('#ci-bar-contrib');
  const elBarI = container.querySelector('#ci-bar-interest');
  const elLegend = container.querySelector('#ci-legend');
  const elTbody = container.querySelector('#ci-tbody');
  const btnCopy = container.querySelector('#ci-copy');
  const btnCsv = container.querySelector('#ci-csv');
  const btnReset = container.querySelector('#ci-reset');

  let lastRows = [];
  let lastSummary = '';

  function calculate() {
    const P = Math.max(0, Number(elPrincipal.value) || 0);
    const M = Math.max(0, Number(elMonthly.value) || 0);
    const r = Math.max(0, Number(elRate.value) || 0) / 100;
    const years = Math.min(60, Math.max(1, Math.round(Number(elYears.value) || 1)));
    const n = Math.max(1, Number(elFreq.value) || 12);
    const inf = Math.max(0, Number(elInflation.value) || 0) / 100;

    let balance = P;
    let totalDeposited = P;
    const rows = [];

    for (let y = 1; y <= years; y++) {
      for (let m = 0; m < 12; m++) {
        balance += M;
        totalDeposited += M;
        const monthlyEffective = Math.pow(1 + r / n, n / 12) - 1;
        balance *= (1 + monthlyEffective);
      }
      const interest = Math.max(0, balance - totalDeposited);
      const realValue = balance / Math.pow(1 + inf, y);
      rows.push({
        year: y,
        deposited: totalDeposited,
        interest,
        balance,
        realValue,
      });
    }

    const finalRow = rows[rows.length - 1];
    const totalBal = finalRow.balance;
    const totalDep = finalRow.deposited;
    const totalInt = finalRow.interest;
    const realVal = finalRow.realValue;
    const pureContrib = Math.max(0, totalDep - P);

    elTotal.textContent = money(totalBal);
    elContrib.textContent = money(totalDep);
    elInterest.textContent = money(totalInt);
    elReal.textContent = money(realVal);

    const denom = totalBal > 0 ? totalBal : 1;
    const pPct = (P / denom) * 100;
    const cPct = (pureContrib / denom) * 100;
    const iPct = (totalInt / denom) * 100;
    elBarP.style.width = `${pPct.toFixed(2)}%`;
    elBarC.style.width = `${cPct.toFixed(2)}%`;
    elBarI.style.width = `${iPct.toFixed(2)}%`;

    elLegend.innerHTML = `
      <span>● Initial: ${pct(pPct)}</span>
      <span>● Contributions: ${pct(cPct)}</span>
      <span>● Interest: ${pct(iPct)}</span>
    `;

    elTbody.innerHTML = rows.map((row) => `
      <tr style="border-bottom:1px solid var(--border-outer);">
        <td style="padding:7px 6px;font-weight:600;">Year ${row.year}</td>
        <td style="padding:7px 6px;">${money(row.deposited)}</td>
        <td style="padding:7px 6px;color:#3b82f6;">${money(row.interest)}</td>
        <td style="padding:7px 6px;font-weight:600;color:#10b981;">${money(row.balance)}</td>
        <td style="padding:7px 6px;color:#f59e0b;">${money(row.realValue)}</td>
      </tr>
    `).join('');

    lastRows = rows;
    lastSummary = `Compound Interest Summary (${years} yrs @ ${(r * 100).toFixed(1)}%): Future Value ${money(totalBal)} | Total Deposited ${money(totalDep)} | Interest Earned ${money(totalInt)} | Inflation-Adjusted ${money(realVal)}`;
  }

  [elPrincipal, elMonthly, elRate, elYears, elFreq, elInflation].forEach((el) => {
    el.addEventListener('input', calculate);
    el.addEventListener('change', calculate);
  });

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
      const header = 'Year,Total Deposited,Interest Earned,Ending Balance,Inflation-Adjusted Value\n';
      const body = lastRows.map((r) => `${r.year},${r.deposited.toFixed(2)},${r.interest.toFixed(2)},${r.balance.toFixed(2)},${r.realValue.toFixed(2)}`).join('\n');
      const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
      if (typeof URL.createObjectURL !== 'function') return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'compound-interest-schedule.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // Ignore in non-browser test environments
    }
  });

  btnReset.addEventListener('click', () => {
    elPrincipal.value = '10000';
    elMonthly.value = '500';
    elRate.value = '7.5';
    elYears.value = '20';
    elFreq.value = '12';
    elInflation.value = '2.5';
    calculate();
  });

  calculate();
}
