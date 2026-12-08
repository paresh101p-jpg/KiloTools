/*
 * PPF Calculator (India) — 100% client-side.
 * Public Provident Fund maturity value with yearly contributions, 7.1% annual
 * compound interest, 15-year lock-in, loan / partial withdrawal eligibility,
 * tax benefits (80C, EEE) and year-by-year schedule.
 * No uploads, no sign-up, everything runs locally in your browser.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const btnStyle = 'padding:8px 14px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.84rem;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;';

const PPF_INTEREST_RATE = 0.071; // 7.1% per annum, compounded annually
const LOCKIN_YEARS = 15;
const MIN_CONTRIBUTION = 500;
const MAX_CONTRIBUTION = 150000;
const SECTION_80C_LIMIT = 150000;

function fmtINR(n) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number.isFinite(n) ? n : 0);
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;">PPF (Public Provident Fund) Calculator — yearly contributions, 7.1% annual compound interest, 15-year lock-in, loan / partial withdrawal eligibility, tax benefits (80C, EEE) and year-by-year schedule — 100% local, no uploads.</p>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><path d="M12 7v10M7 12h10"/></svg>
            PPF Parameters
          </h3>
          <button id="ppf-reset" type="button" style="${btnStyle}">Reset</button>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label for="ppf-yearly" style="font-size:0.82rem;color:var(--muted);display:block;">Yearly Contribution (₹)</label>
            <input id="ppf-yearly" type="number" min="${MIN_CONTRIBUTION}" max="${MAX_CONTRIBUTION}" step="100" value="50000" style="${inputStyle}" />
          </div>
          <div>
            <label for="ppf-rate" style="font-size:0.82rem;color:var(--muted);display-block;">Interest Rate (%)</label>
            <input id="ppf-rate" type="number" min="0" max="20" step="0.1" value="7.1" style="${inputStyle}" />
          </div>
          <div>
            <label for="ppf-years" style="font-size:0.82rem;color:var(--muted);display:block;">Contribution Years</label>
            <input id="ppf-years" type="number" min="1" max="${LOCKIN_YEARS}" step="1" value="15" style="${inputStyle}" />
          </div>
          <div>
            <label for="ppf-start-age" style="font-size:0.82rem;color:var(--muted);display-block;">Your Age (Years)</label>
            <input id="ppf-start-age" type="number" min="18" max="100" step="1" value="30" style="${inputStyle}" />
          </div>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;">PPF Result</h3>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button id="ppf-copy" type="button" style="${btnStyle}">Copy Summary</button>
            <button id="ppf-csv" type="button" style="${btnStyle}">Export CSV</button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;margin-bottom:14px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;color:var(--muted);">Total Contributed</div>
            <div id="ppf-res-contributed" style="font-size:1.25rem;font-weight:700;color:#3b82f6;">₹0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;color:var(--muted);">Interest Earned</div>
            <div id="ppf-res-interest" style="font-size:1.25rem;font-weight:700;color:#10b981;">₹0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;color:var(--muted);">Maturity Value</div>
            <div id="ppf-res-maturity" style="font-size:1.25rem;font-weight:700;color:#10b981;">₹0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;color:var(--muted);">Tax Saved (80C)</div>
            <div id="ppf-res-taxsaved" style="font-size:1.15rem;font-weight:700;color:#f59e0b;">₹0</div>
          </div>
        </div>

        <div id="ppf-breakdown" style="margin-top:12px;min-width:0;"></div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;">Year-by-Year Schedule</h3>
        </div>
        <div style="overflow-x:auto;max-width:100%;">
          <table style="width:100%;border-collapse:collapse;font-size:0.84rem;min-width:560px;">
            <thead>
              <tr style="border-bottom:1px solid var(--border);text-align:left;color:var(--muted);">
                <th style="padding:7px 6px;">Year</th>
                <th style="padding:7px 6px;">Opening Balance</th>
                <th style="padding:7px 6px;">Contribution</th>
                <th style="padding:7px 6px;">Interest</th>
                <th style="padding:7px 6px;">Closing Balance</th>
              </tr>
            </thead>
            <tbody id="ppf-tbody"></tbody>
          </table>
        </div>
      </section>
    </div>
  `;

  const elYearly = container.querySelector('#ppf-yearly');
  const elRate = container.querySelector('#ppf-rate');
  const elYears = container.querySelector('#ppf-years');
  const elStartAge = container.querySelector('#ppf-start-age');
  const elContributed = container.querySelector('#ppf-res-contributed');
  const elInterest = container.querySelector('#ppf-res-interest');
  const elMaturity = container.querySelector('#ppf-res-maturity');
  const elTaxSaved = container.querySelector('#ppf-res-taxsaved');
  const elBreakdown = container.querySelector('#ppf-breakdown');
  const elTbody = container.querySelector('#ppf-tbody');
  const btnCopy = container.querySelector('#ppf-copy');
  const btnCsv = container.querySelector('#ppf-csv');
  const btnReset = container.querySelector('#ppf-reset');

  let lastSummary = '';
  let rows = [];

  function compute() {
    const yearly = Math.max(MIN_CONTRIBUTION, Math.min(MAX_CONTRIBUTION, Number(elYearly.value) || MIN_CONTRIBUTION));
    const rate = Math.max(0, Math.min(20, Number(elRate.value) || PPF_INTEREST_RATE * 100)) / 100;
    const years = Math.min(LOCKIN_YEARS, Math.max(1, Math.round(Number(elYears.value) || LOCKIN_YEARS)));
    const startAge = Math.max(18, Math.min(100, Math.round(Number(elStartAge.value) || 30)));

    let balance = 0;
    let totalContributed = 0;
    let totalInterest = 0;
    const schedule = [];

    for (let year = 1; year <= years; year++) {
      const opening = balance;
      balance += yearly;
      totalContributed += yearly;
      const interest = balance * rate;
      balance += interest;
      totalInterest += interest;
      schedule.push({ year, opening, contribution: yearly, interest, closing: balance });
    }

    const maturity = balance;
    const ageAtMaturity = startAge + years;

    // Tax benefit: Section 80C deduction on contribution (capped at 1.5L)
    const deductiblePerYear = Math.min(yearly, SECTION_80C_LIMIT);
    const totalTaxSaved = deductiblePerYear * years; // simplified: total deduction claimed

    elContributed.textContent = fmtINR(totalContributed);
    elInterest.textContent = fmtINR(totalInterest);
    elMaturity.textContent = fmtINR(maturity);
    elTaxSaved.textContent = fmtINR(totalTaxSaved);

    const interestRatePct = (rate * 100).toFixed(1);
    const lockinStatus = years >= LOCKIN_YEARS ? 'Completed (15 years)' : 'In progress';
    const maturityAge = startAge + years;

    // Loan eligibility: 3rd to 6th year, max 25% of balance at end of 2nd preceding year
    let loanInfo = 'Not available yet';
    if (years >= 3) {
      const loanYear = Math.min(years, 6);
      const balanceAtEndOfYear2 = schedule[1] ? schedule[1].closing : 0;
      const maxLoan = balanceAtEndOfYear2 * 0.25;
      loanInfo = `Available (Year ${loanYear}): up to ${fmtINR(maxLoan)}`;
    }

    // Partial withdrawal: from 7th year, max 50% of balance at end of 4th preceding year or preceding year
    let withdrawalInfo = 'Not available yet';
    if (years >= 7) {
      const idx = Math.max(0, years - 5);
      const prevBalance = schedule[idx] ? schedule[idx].closing : 0;
      const maxWithdrawal = prevBalance * 0.5;
      withdrawalInfo = `Available (Year ${years}): up to ${fmtINR(maxWithdrawal)}`;
    }

    elBreakdown.innerHTML = `
      <div style="font-size:0.82rem;color:var(--muted);margin-bottom:8px;">
        <strong>Rate ${interestRatePct}% p.a.</strong> · ${years} years · Lock-in: ${lockinStatus} · Maturity age: ${maturityAge}
      </div>
      <div style="font-size:0.84rem;color:var(--text);line-height:1.6;">
        <strong>Total Contributed:</strong> ${fmtINR(totalContributed)}<br>
        <strong>Total Interest:</strong> ${fmtINR(totalInterest)}<br>
        <strong>Maturity Value:</strong> ${fmtINR(maturity)}<br>
        <strong>Section 80C Deduction:</strong> up to ${fmtINR(deductiblePerYear)}/year<br>
        <strong>Tax Status:</strong> EEE (investment, interest and maturity all tax-free)<br>
        <strong>Loan against PPF:</strong> ${loanInfo}<br>
        <strong>Partial Withdrawal:</strong> ${withdrawalInfo}<br>
        <strong>Min / Max yearly deposit:</strong> ${fmtINR(MIN_CONTRIBUTION)} / ${fmtINR(MAX_CONTRIBUTION)}
      </div>
    `;

    rows = schedule;
    elTbody.innerHTML = schedule.map((r) => `
      <tr style="border-bottom:1px solid var(--border-outer);">
        <td style="padding:7px 6px;font-weight:600;">Year ${r.year}</td>
        <td style="padding:7px 6px;">${fmtINR(r.opening)}</td>
        <td style="padding:7px 6px;">${fmtINR(r.contribution)}</td>
        <td style="padding:7px 6px;color:#10b981;">${fmtINR(r.interest)}</td>
        <td style="padding:7px 6px;font-weight:600;color:#3b82f6;">${fmtINR(r.closing)}</td>
      </tr>
    `).join('');

    lastSummary = `PPF India (${years} yrs, ₹${yearly.toLocaleString('en-IN')}/yr, ${interestRatePct}%): Contributed ${fmtINR(totalContributed)} | Interest ${fmtINR(totalInterest)} | Maturity ${fmtINR(maturity)} | Maturity age ${maturityAge}`;
    historyPush({ yearly, rate: interestRatePct, years, startAge, totalContributed, totalInterest, maturity });
  }

  let history = [];
  function historyPush(h) {
    history.push({ ...h, ts: Date.now() });
    if (history.length > 50) history.shift();
  }

  [elYearly, elRate, elYears, elStartAge].forEach((el) => {
    el.addEventListener('input', compute);
    el.addEventListener('change', compute);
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
      const header = 'Year,Opening Balance,Contribution,Interest,Closing Balance\n';
      const body = rows.map((r) => `${r.year},${r.opening.toFixed(2)},${r.contribution.toFixed(2)},${r.interest.toFixed(2)},${r.closing.toFixed(2)}`).join('\n');
      const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
      if (typeof URL.createObjectURL !== 'function') return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'ppf-calculator-india-schedule.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch {}
  });

  btnReset.addEventListener('click', () => {
    elYearly.value = '50000';
    elRate.value = '7.1';
    elYears.value = '15';
    elStartAge.value = '30';
    compute();
  });

  compute();
}
