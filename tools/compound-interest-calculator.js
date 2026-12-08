/*
 * Compound Interest Calculator — 100% client-side.
 * Compound growth with recurring contributions (monthly / annual / one-time),
 * tax on gains, inflation adjustment, withdrawal (decumulation) phase,
 * milestone timeline (fixed + custom targets), side-by-side scenario comparison,
 * year-by-year schedule, CSV export, currency preference, and shareable result link.
 * No uploads, no sign-up, everything runs locally.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const btnStyle = 'padding:8px 14px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.84rem;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;';

const CURRENCIES = [
  { code: 'USD', symbol: '$', fraction: 2 },
  { code: 'EUR', symbol: '€', fraction: 2 },
  { code: 'GBP', symbol: '£', fraction: 2 },
  { code: 'INR', symbol: '₹', fraction: 2 },
  { code: 'CAD', symbol: 'C$', fraction: 2 },
  { code: 'AUD', symbol: 'A$', fraction: 2 },
];

function loadCurrency() {
  try {
    const saved = localStorage.getItem('kilotools_ci_currency');
    if (saved) return saved;
  } catch {}
  return 'USD';
}

export function mount(container) {
  const currencyCode = loadCurrency();
  const currency = CURRENCIES.find((c) => c.code === currencyCode) || CURRENCIES[0];

  function money(n) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.code,
      maximumFractionDigits: 0,
    }).format(Number.isFinite(n) ? n : 0);
  }

  function pct(n) {
    return `${(Number.isFinite(n) ? n : 0).toFixed(1)}%`;
  }

  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;">Compound interest calculator with recurring contributions (monthly, annual or one-time), compounding frequency, tax on gains, inflation-adjusted real value, withdrawal phase, milestone timeline, scenario comparison, year-by-year breakdown and CSV export — 100% local, no uploads.</p>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            Investment Parameters
          </h3>
          <button id="ci-reset" type="button" style="${btnStyle}">Reset</button>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;min-width:0;">
          <div>
            <label for="ci-principal" style="font-size:0.82rem;color:var(--muted);display:block;">Initial Principal (${currency.symbol})</label>
            <input id="ci-principal" type="number" min="0" step="500" value="10000" style="${inputStyle}" />
          </div>
          <div>
            <label for="ci-monthly" style="font-size:0.82rem;color:var(--muted);display:block;">Regular Contribution (${currency.symbol})</label>
            <input id="ci-monthly" type="number" min="0" step="50" value="500" style="${inputStyle}" />
          </div>
          <div>
            <label for="ci-contrib-freq" style="font-size:0.82rem;color:var(--muted);display:block;">Contribution Frequency</label>
            <select id="ci-contrib-freq" style="${selectStyle}">
              <option value="monthly" selected>Monthly</option>
              <option value="annually">Annually</option>
              <option value="none">One-time only</option>
            </select>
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
            <select id="ci-freq" style="${selectStyle}">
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
          <div>
            <label for="ci-tax" style="font-size:0.82rem;color:var(--muted);display:block;">Tax on Gains (%)</label>
            <input id="ci-tax" type="number" min="0" max="100" step="0.1" value="0" style="${inputStyle}" />
          </div>
          <div>
            <label for="ci-currency" style="font-size:0.82rem;color:var(--muted);display:block;">Currency</label>
            <select id="ci-currency" style="${selectStyle}">
              ${CURRENCIES.map((c) => `<option value="${c.code}"${c.code === currency.code ? ' selected' : ''}>${c.code}</option>`).join('')}
            </select>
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
            <div style="font-size:0.78rem;color:var(--muted);">Future Value (gross)</div>
            <div id="ci-res-total" style="font-size:1.3rem;font-weight:700;color:#10b981;">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;color:var(--muted);">Taxes on Gains</div>
            <div id="ci-res-tax" style="font-size:1.3rem;font-weight:700;color:#ef4444;">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;color:var(--muted);">After-Tax Value</div>
            <div id="ci-res-net" style="font-size:1.3rem;font-weight:700;color:#10b981;">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;color:var(--muted);">Inflation-Adjusted (real)</div>
            <div id="ci-res-real" style="font-size:1.2rem;font-weight:700;color:#f59e0b;">$0</div>
          </div>
        </div>

        <div style="margin-bottom:14px;">
          <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:6px;">Custom Milestone Target (${currency.symbol})</label>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;min-width:0;">
            <input id="ci-milestone-custom" type="number" min="0" step="10000" value="1000000" style="${inputStyle}" />
            <button id="ci-milestone-add" type="button" style="${btnStyle}">Add Milestone</button>
          </div>
          <div id="ci-milestones" style="margin-top:8px;min-width:0;"></div>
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
          <table style="width:100%;border-collapse:collapse;font-size:0.84rem;min-width:560px;">
            <thead>
              <tr style="border-bottom:1px solid var(--border);text-align:left;color:var(--muted);">
                <th style="padding:8px 6px;">Year</th>
                <th style="padding:8px 6px;">Total Deposited</th>
                <th style="padding:8px 6px;">Interest Earned</th>
                <th style="padding:8px 6px;">Tax Paid</th>
                <th style="padding:8px 6px;">Ending Balance</th>
                <th style="padding:8px 6px;">Real Value</th>
              </tr>
            </thead>
            <tbody id="ci-tbody"></tbody>
          </table>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;">Compare Two Scenarios</h3>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;min-width:0;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <label style="font-size:0.8rem;color:var(--muted);display:block;margin-bottom:6px;">Scenario A — Rate (%)</label>
            <input id="ci-rate-a" type="number" min="0" max="50" step="0.1" value="7.5" style="${inputStyle}" />
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <label style="font-size:0.8rem;color:var(--muted);display:block;margin-bottom:6px;">Scenario B — Rate (%)</label>
            <input id="ci-rate-b" type="number" min="0" max="50" step="0.1" value="5.0" style="${inputStyle}" />
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <label style="font-size:0.8rem;color:var(--muted);display:block;margin-bottom:6px;">Scenario B — Contribution (${currency.symbol}/mo)</label>
            <input id="ci-monthly-b" type="number" min="0" step="50" value="500" style="${inputStyle}" />
          </div>
          <div style="display:flex;align-items:flex-end;min-width:0;">
            <div id="ci-compare" style="font-size:0.9rem;color:var(--muted);min-width:0;"></div>
          </div>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;">Withdrawal Phase (Decumulation)</h3>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;">Monthly Withdrawal (${currency.symbol})</label>
            <input id="ci-withdraw" type="number" min="0" step="50" value="500" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;">Withdrawal Years</label>
            <input id="ci-withdraw-years" type="number" min="1" max="40" step="1" value="20" style="${inputStyle}" />
          </div>
          <div style="display:flex;align-items:flex-end;min-width:0;">
            <div id="ci-withdraw-result" style="font-size:0.9rem;color:var(--muted);min-width:0;"></div>
          </div>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;">Share Result</h3>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;min-width:0;">
          <input id="ci-link" type="text" style="flex:1;min-width:0;padding:8px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.82rem;box-sizing:border-box;" readonly />
          <button id="ci-copy-link" type="button" style="${btnStyle}">Copy Result Link</button>
          <button id="ci-embed" type="button" style="${btnStyle}">&lt;/&gt; Embed</button>
        </div>
        <textarea id="ci-embed-code" style="display:none;width:100%;min-width:0;padding:10px;margin-top:8px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.78rem;box-sizing:border-box;"></textarea>
      </section>
    </div>
  `;

  const elPrincipal = container.querySelector('#ci-principal');
  const elMonthly = container.querySelector('#ci-monthly');
  const elContribFreq = container.querySelector('#ci-contrib-freq');
  const elRate = container.querySelector('#ci-rate');
  const elYears = container.querySelector('#ci-years');
  const elFreq = container.querySelector('#ci-freq');
  const elInflation = container.querySelector('#ci-inflation');
  const elTax = container.querySelector('#ci-tax');
  const elCurrency = container.querySelector('#ci-currency');
  const elTotal = container.querySelector('#ci-res-total');
  const elTaxOut = container.querySelector('#ci-res-tax');
  const elNet = container.querySelector('#ci-res-net');
  const elReal = container.querySelector('#ci-res-real');
  const elMile = container.querySelector('#ci-milestones');
  const elBarP = container.querySelector('#ci-bar-principal');
  const elBarC = container.querySelector('#ci-bar-contrib');
  const elBarI = container.querySelector('#ci-bar-interest');
  const elLegend = container.querySelector('#ci-legend');
  const elTbody = container.querySelector('#ci-tbody');
  const btnCopy = container.querySelector('#ci-copy');
  const btnCsv = container.querySelector('#ci-csv');
  const btnReset = container.querySelector('#ci-reset');
  const elRateA = container.querySelector('#ci-rate-a');
  const elRateB = container.querySelector('#ci-rate-b');
  const elMonthlyB = container.querySelector('#ci-monthly-b');
  const elCompare = container.querySelector('#ci-compare');
  const elWithdraw = container.querySelector('#ci-withdraw');
  const elWithdrawYears = container.querySelector('#ci-withdraw-years');
  const elWithdrawResult = container.querySelector('#ci-withdraw-result');
  const elMilestoneCustom = container.querySelector('#ci-milestone-custom');
  const btnMilestoneAdd = container.querySelector('#ci-milestone-add');

  let lastRows = [];
  let lastSummary = '';
  let currencySel = currency;
  let customMilestones = [];

  elCurrency.addEventListener('change', () => {
    currencySel = CURRENCIES.find((c) => c.code === elCurrency.value) || CURRENCIES[0];
    try { localStorage.setItem('kilotools_ci_currency', currencySel.code); } catch {}
    calculate();
  });

  function fmtMoney(n) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencySel.code,
      maximumFractionDigits: 0,
    }).format(Number.isFinite(n) ? n : 0);
  }

  function contributionPerPeriod(P, M, freq, n) {
    if (freq === 'none') return 0;
    const perYear = freq === 'monthly' ? 12 : 1;
    const perPeriod = perYear / n;
    if (freq === 'monthly') return M / perPeriod;
    if (freq === 'annually') return M / perPeriod;
    return 0;
  }

  function calculate() {
    const P = Math.max(0, Number(elPrincipal.value) || 0);
    const M = Math.max(0, Number(elMonthly.value) || 0);
    const r = Math.max(0, Number(elRate.value) || 0) / 100;
    const years = Math.min(60, Math.max(1, Math.round(Number(elYears.value) || 1)));
    const n = Math.max(1, Number(elFreq.value) || 12);
    const inf = Math.max(0, Number(elInflation.value) || 0) / 100;
    const tax = Math.max(0, Math.min(100, Number(elTax.value) || 0)) / 100;
    const contribFreq = elContribFreq.value;

    const monthlyEffective = Math.pow(1 + r / n, n / 12) - 1;
    const periodsPerYear = n;
    const totalPeriods = years * n;

    let balance = P;
    let totalDeposited = P;
    let totalTaxPaid = 0;
    const rows = [];

    for (let y = 1; y <= years; y++) {
      const yearStart = balance;
      const yearDepositsStart = totalDeposited;
      const periodsThisYear = Math.min(n, totalPeriods - (y - 1) * n);
      for (let p = 0; p < periodsThisYear; p++) {
        const periodIndex = (y - 1) * n + p;
        let contribution = 0;
        if (contribFreq === 'monthly') contribution = M / n;
        else if (contribFreq === 'annually' && p === 0) contribution = M;
        balance += contribution;
        totalDeposited += contribution;
        const interestThisPeriod = balance * (r / n);
        const taxThisPeriod = interestThisPeriod * tax;
        balance += interestThisPeriod - taxThisPeriod;
        totalTaxPaid += taxThisPeriod;
      }
      const interestThisYear = Math.max(0, balance - yearStart - (totalDeposited - yearDepositsStart));
      const realValue = balance / Math.pow(1 + inf, y);
      rows.push({
        year: y,
        deposited: totalDeposited,
        interest: interestThisYear,
        tax: totalTaxPaid,
        balance,
        realValue,
      });
    }

    const finalRow = rows[rows.length - 1];
    const totalBal = finalRow.balance;
    const totalDep = finalRow.deposited;
    const totalInt = Math.max(0, finalRow.interest);
    const realVal = finalRow.realValue;
    const pureContrib = Math.max(0, totalDep - P);

    elTotal.textContent = fmtMoney(totalBal);
    elTaxOut.textContent = fmtMoney(totalTaxPaid);
    elNet.textContent = fmtMoney(totalBal - totalTaxPaid);
    elReal.textContent = fmtMoney(realVal);

    const denom = totalBal > 0 ? totalBal : 1;
    elBarP.style.width = `${((P / denom) * 100).toFixed(2)}%`;
    elBarC.style.width = `${((pureContrib / denom) * 100).toFixed(2)}%`;
    elBarI.style.width = `${((Math.max(0, totalInt - totalTaxPaid) / denom) * 100).toFixed(2)}%`;
    elLegend.innerHTML = `
      <span>● Initial: ${pct((P / denom) * 100)}</span>
      <span>● Contributions: ${pct((pureContrib / denom) * 100)}</span>
      <span>● Interest (after tax): ${pct((Math.max(0, totalInt - totalTaxPaid) / denom) * 100)}</span>
    `;

    const milestones = [100000, 250000, 500000, 1000000, ...customMilestones.filter((m) => Number.isFinite(m) && m > 0)];
    const hitLabels = [];
    for (const m of milestones) {
      const row = rows.find((row) => row.balance >= m);
      if (row) hitLabels.push(`${fmtMoney(m)} reached in Year ${row.year}`);
    }
    elMile.innerHTML = hitLabels.length
      ? `<strong style="font-size:0.82rem;color:var(--muted);">Milestones:</strong> ` + hitLabels.join('  ·  ')
      : `<strong style="font-size:0.82rem;color:var(--muted);">Milestones:</strong> No milestone reached in this horizon.`;

    elTbody.innerHTML = rows.map((row) => `
      <tr style="border-bottom:1px solid var(--border-outer);">
        <td style="padding:7px 6px;font-weight:600;">Year ${row.year}</td>
        <td style="padding:7px 6px;">${fmtMoney(row.deposited)}</td>
        <td style="padding:7px 6px;color:#3b82f6;">${fmtMoney(row.interest)}</td>
        <td style="padding:7px 6px;color:#ef4444;">${fmtMoney(row.tax)}</td>
        <td style="padding:7px 6px;font-weight:600;color:#10b981;">${fmtMoney(row.balance)}</td>
        <td style="padding:7px 6px;color:#f59e0b;">${fmtMoney(row.realValue)}</td>
      </tr>
    `).join('');

    lastRows = rows;
    lastSummary = `Compound Interest Summary (${years} yrs @ ${(r * 100).toFixed(1)}%, ${contribFreq} contributions of ${fmtMoney(M)}): Future Value ${fmtMoney(totalBal)} | Total Deposited ${fmtMoney(totalDep)} | Interest ${fmtMoney(totalInt)} | Tax on Gains ${fmtMoney(totalTaxPaid)} | After-Tax ${fmtMoney(totalBal - totalTaxPaid)} | Inflation-Adjusted ${fmtMoney(realVal)}`;

    // Comparison
    const ra = Math.max(0, Number(elRateA.value) || 0) / 100;
    const rb = Math.max(0, Number(elRateB.value) || 0) / 100;
    const mb = Math.max(0, Number(elMonthlyB.value) || 0);
    const projA = project(P, M, ra, years, n, inf, tax, contribFreq);
    const projB = project(P, mb, rb, years, n, inf, tax, contribFreq);
    const diff = projB.final - projA.final;
    elCompare.innerHTML = `
      <span style="font-weight:600;">Scenario A:</span> ${fmtMoney(projA.final)} &nbsp;|&nbsp;
      <span style="font-weight:600;">Scenario B:</span> ${fmtMoney(projB.final)} &nbsp;|&nbsp;
      <span style="color:${diff >= 0 ? '#10b981' : '#ef4444'};font-weight:600;">Difference: ${diff >= 0 ? '+' : ''}${fmtMoney(diff)}</span>`;

    // Withdrawal phase
    const wd = Math.max(0, Number(elWithdraw.value) || 0);
    const wdYears = Math.min(40, Math.max(1, Math.round(Number(elWithdrawYears.value) || 20)));
    let wb = totalBal;
    let wdMonths = 0;
    let wdTotalOut = 0;
    const wdMonthlyRate = r / 12;
    let depleted = false;
    for (let mth = 1; mth <= wdYears * 12; mth++) {
      if (wb <= 0) { depleted = true; break; }
      wb = wb * (1 + wdMonthlyRate) - wd;
      wdTotalOut += wd;
      wdMonths = mth;
    }
    const remaining = Math.max(0, wb);
    elWithdrawResult.innerHTML = depleted
      ? `Withdrawals last <strong>${wdMonths} months</strong>, then funds run out. Total withdrawn: ${fmtMoney(wdTotalOut)}.`
      : `After <strong>${wdYears} years</strong>, remaining balance: ${fmtMoney(remaining)} (total withdrawn ${fmtMoney(wdTotalOut)}).`;

    updateShareLink();
  }

  function project(P, M, r, years, n, inf, tax, contribFreq) {
    const monthlyEffective = Math.pow(1 + r / n, n / 12) - 1;
    let balance = P;
    let deposited = P;
    const totalPeriods = years * n;
    for (let p = 0; p < totalPeriods; p++) {
      let contribution = 0;
      if (contribFreq === 'monthly') contribution = M / n;
      else if (contribFreq === 'annually' && p % n === 0) contribution = M;
      balance += contribution;
      deposited += contribution;
      const interest = balance * (r / n);
      balance += interest * (1 - tax);
    }
    return { final: balance, deposited };
  }

  btnMilestoneAdd.addEventListener('click', () => {
    const m = Math.max(0, Number(elMilestoneCustom.value) || 0);
    if (!m) return;
    if (!customMilestones.includes(m)) customMilestones.push(m);
    customMilestones.sort((a, b) => a - b);
    elMilestoneCustom.value = '';
    calculate();
  });

  [elPrincipal, elMonthly, elContribFreq, elRate, elYears, elFreq, elInflation, elTax, elCurrency].forEach((el) => {
    el.addEventListener('input', calculate);
    el.addEventListener('change', calculate);
  });
  [elRateA, elRateB, elMonthlyB, elWithdraw, elWithdrawYears].forEach((el) => {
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
      const header = 'Year,Total Deposited,Interest Earned,Tax on Gains,Ending Balance,Inflation-Adjusted Value\n';
      const body = lastRows.map((r) => `${r.year},${r.deposited.toFixed(2)},${r.interest.toFixed(2)},${r.tax.toFixed(2)},${r.balance.toFixed(2)},${r.realValue.toFixed(2)}`).join('\n');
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
    elContribFreq.value = 'monthly';
    elRate.value = '7.5';
    elYears.value = '20';
    elFreq.value = '12';
    elInflation.value = '2.5';
    elTax.value = '0';
    elRateA.value = '7.5';
    elRateB.value = '5.0';
    elMonthlyB.value = '500';
    elWithdraw.value = '500';
    elWithdrawYears.value = '20';
    elMilestoneCustom.value = '1000000';
    customMilestones = [];
    calculate();
  });

  function updateShareLink() {
    const p = new URLSearchParams();
    p.set('principal', elPrincipal.value);
    p.set('monthly', elMonthly.value);
    p.set('contribFreq', elContribFreq.value);
    p.set('rate', elRate.value);
    p.set('years', elYears.value);
    p.set('freq', elFreq.value);
    p.set('inflation', elInflation.value);
    p.set('tax', elTax.value);
    p.set('currency', currencySel.code);
    p.set('withdraw', elWithdraw.value);
    p.set('withdrawYears', elWithdrawYears.value);
    p.set('milestones', customMilestones.join(','));
    const link = window.location.origin + window.location.pathname + '?tool=compound-interest-calculator&' + p.toString();
    container.querySelector('#ci-link').value = link;
  }

  container.querySelector('#ci-copy-link').addEventListener('click', async () => {
    const link = container.querySelector('#ci-link').value;
    try {
      await navigator.clipboard.writeText(link);
      const btn = container.querySelector('#ci-copy-link');
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = 'Copy Result Link'; }, 1500);
    } catch {
      container.querySelector('#ci-copy-link').textContent = 'Copy Failed';
      setTimeout(() => { container.querySelector('#ci-copy-link').textContent = 'Copy Result Link'; }, 1500);
    }
  });

  container.querySelector('#ci-embed').addEventListener('click', () => {
    const ta = container.querySelector('#ci-embed-code');
    const link = container.querySelector('#ci-link').value;
    ta.value = `<iframe src="${link}" style="width:100%;height:720px;border:none;border-radius:14px;"></iframe>`;
    if (ta.style.display === 'none') {
      ta.style.display = 'block';
      ta.focus();
      ta.select();
    } else {
      ta.style.display = 'none';
    }
  });

  // Restore from shareable link
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.has('tool') && params.get('tool') === 'compound-interest-calculator') {
      const get = (key, def) => params.get(key) || def;
      elPrincipal.value = get('principal', '10000');
      elMonthly.value = get('monthly', '500');
      elContribFreq.value = get('contribFreq', 'monthly');
      elRate.value = get('rate', '7.5');
      elYears.value = get('years', '20');
      elFreq.value = get('freq', '12');
      elInflation.value = get('inflation', '2.5');
      elTax.value = get('tax', '0');
      elCurrency.value = get('currency', 'USD');
      currencySel = CURRENCIES.find((c) => c.code === elCurrency.value) || CURRENCIES[0];
      elWithdraw.value = get('withdraw', '500');
      elWithdrawYears.value = get('withdrawYears', '20');
      const ms = get('milestones', '');
      if (ms) customMilestones = ms.split(',').map(Number).filter(Number.isFinite);
      calculate();
    }
  } catch {}

  calculate();
}
