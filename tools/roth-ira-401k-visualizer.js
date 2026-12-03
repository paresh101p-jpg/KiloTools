/*
 * 401(k) & Roth IRA Retirement Visualizer — 100% client-side.
 * Projects US retirement savings with employer match, inflation, and compound growth.
 * No uploads, no sign-up, everything runs locally in your browser.
 */

const CURRENT_YEAR = new Date().getFullYear();

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const rangeStyle = 'width:100%;margin-top:6px;accent-color:var(--accent, #0f172a);';

function money(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n || 0);
}

function pct(n) {
  return (n || 0).toFixed(1) + '%';
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- Inputs -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          Your Details
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Current Age</label>
            <input id="cur-age" type="number" min="18" max="70" value="30" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Retirement Age</label>
            <input id="ret-age" type="number" min="55" max="75" value="65" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Current Savings</label>
            <input id="cur-bal" type="number" min="0" step="1000" value="25000" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Monthly Contribution</label>
            <input id="mon-contrib" type="number" min="0" step="50" value="500" style="${inputStyle}" />
          </div>
        </div>
      </section>

      <!-- Employer Match -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/></svg>
          Employer Match (401k)
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Employer Match %</label>
            <input id="emp-match" type="number" min="0" max="100" step="5" value="50" style="${inputStyle}" /><small style="color:var(--muted);">of your contribution</small>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Max Match % of Salary</label>
            <input id="emp-max" type="number" min="0" max="100" step="1" value="6" style="${inputStyle}" /><small style="color:var(--muted);">of annual salary</small>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Annual Salary</label>
            <input id="ann-salary" type="number" min="0" step="5000" value="75000" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Contribution Frequency</label>
            <select id="contrib-freq" style="${inputStyle}">
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>
        </div>
      </section>

      <!-- Assumptions -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
          Growth Assumptions
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Expected Annual Return</label>
            <input id="ret-return" type="number" min="0" max="20" step="0.5" value="7" style="${inputStyle}" /><small style="color:var(--muted);">%</small>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Inflation Rate</label>
            <input id="inf-rate" type="number" min="0" max="10" step="0.5" value="2.5" style="${inputStyle}" /><small style="color:var(--muted);">%</small>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Account Type</label>
            <select id="acct-type" style="${inputStyle}">
              <option value="traditional">Traditional 401(k) / IRA (pre-tax)</option>
              <option value="roth">Roth 401(k) / IRA (after-tax)</option>
            </select>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Marginal Tax Rate (now)</label>
            <input id="tax-now" type="number" min="0" max="50" step="1" value="22" style="${inputStyle}" /><small style="color:var(--muted);">%</small>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Marginal Tax Rate (retirement)</label>
            <input id="tax-ret" type="number" min="0" max="50" step="1" value="12" style="${inputStyle}" /><small style="color:var(--muted);">%</small>
          </div>
        </div>
      </section>

      <!-- Results -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l3 3 9-9"/></svg>
          Projection at Retirement
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;margin-bottom:14px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Nominal Balance</div>
            <div style="font-size:1.4rem;font-weight:700;" id="res-nominal">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Inflation-Adjusted (Today's $)</div>
            <div style="font-size:1.4rem;font-weight:700;color:#10b981;" id="res-real">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Total Contributions</div>
            <div style="font-size:1.4rem;font-weight:700;" id="res-contrib">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Employer Match Total</div>
            <div style="font-size:1.4rem;font-weight:700;" id="res-match">$0</div>
          </div>
        </div>
        <div style="display:flex;gap:10px;min-width:0;">
          <button id="btn-copy" class="btn-ghost btn-sm">Copy Results</button>
          <button id="btn-reset" class="btn-ghost btn-sm">Clear</button>
        </div>
        <p id="inv-status" style="font-size:0.8rem;color:var(--muted);margin-top:10px;min-height:1.2em;"></p>
      </section>

      <!-- Year-by-Year Table -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Year-by-Year Growth</h3>
        <div style="overflow-x:auto;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.85rem;">
            <thead>
              <tr style="border-bottom:2px solid var(--border-outer);">
                <th style="text-align:left;padding:8px 4px;color:var(--muted);">Age</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">Year</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">Start Balance</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">Contribution</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">Employer Match</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">Growth</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">End Balance</th>
              </tr>
            </thead>
            <tbody id="yr-table"></tbody>
          </table>
        </div>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#inv-status');

  let chart = null;

  function compute() {
    const curAge = Number(q('#cur-age').value) || 30;
    const retAge = Number(q('#ret-age').value) || 65;
    const curBal = Number(q('#cur-bal').value) || 0;
    const monContrib = Number(q('#mon-contrib').value) || 0;
    const empMatchPct = Number(q('#emp-match').value) || 0;
    const empMaxPct = Number(q('#emp-max').value) || 0;
    const annualSalary = Number(q('#ann-salary').value) || 0;
    const annualReturn = Number(q('#ret-return').value) || 7;
    const infRate = Number(q('#inf-rate').value) || 2.5;
    const acctType = q('#acct-type').value;
    const taxNow = Number(q('#tax-now').value) || 22;
    const taxRet = Number(q('#tax-ret').value) || 12;

    if (retAge <= curAge) {
      status.style.color = '#ef4444';
      status.textContent = 'Retirement age must be greater than current age.';
      return null;
    }

    const years = retAge - curAge;
    const monthlyReturn = annualReturn / 100 / 12;
    const monthlyInf = infRate / 100 / 12;

    let balance = curBal;
    let totalContrib = 0;
    let totalMatch = 0;
    const rows = [];

    const yearlyContrib = monContrib * 12;
    const maxMatchAmount = annualSalary * (empMaxPct / 100);

    for (let y = 1; y <= years; y++) {
      const age = curAge + y;
      const startBal = balance;

      // Monthly contributions
      let yearlyMatch = 0;
      let yearlyGrowth = 0;

      for (let m = 0; m < 12; m++) {
        const monthlyContribAmt = monContrib;
        // Employer match: match % of contribution, capped at max % of salary / 12
        const matchForMonth = Math.min(monthlyContribAmt * (empMatchPct / 100), maxMatchAmount / 12);
        yearlyMatch += matchForMonth;
        balance += monthlyContribAmt + matchForMonth;
        totalContrib += monthlyContribAmt;
        totalMatch += matchForMonth;
        const growth = balance * monthlyReturn;
        yearlyGrowth += growth;
        balance += growth;
      }

      const endBal = balance;
      const infFactor = Math.pow(1 + infRate / 100, y);
      const realValue = endBal / infFactor;

      rows.push({
        age,
        year: CURRENT_YEAR + y,
        startBal,
        yearlyContrib,
        yearlyMatch,
        yearlyGrowth,
        endBal,
        realValue
      });
    }

    const nominal = rows[rows.length - 1]?.endBal || curBal;
    const real = rows[rows.length - 1]?.realValue || curBal;

    return {
      nominal,
      real,
      totalContrib,
      totalMatch,
      rows,
      years,
      curAge,
      retAge,
      annualReturn,
      infRate,
      acctType,
      taxNow,
      taxRet
    };
  }

  function render(results) {
    if (!results) return;

    q('#res-nominal').textContent = money(results.nominal);
    q('#res-real').textContent = money(results.real);
    q('#res-contrib').textContent = money(results.totalContrib);
    q('#res-match').textContent = money(results.totalMatch);

    const tbody = q('#yr-table');
    tbody.innerHTML = '';
    results.rows.forEach(r => {
      const tr = document.createElement('tr');
      tr.style.cssText = 'border-bottom:1px solid var(--border-outer);';
      tr.innerHTML = `
        <td style="padding:6px 4px;color:var(--text);">${r.age}</td>
        <td style="padding:6px 4px;color:var(--muted);text-align:right;">${r.year}</td>
        <td style="padding:6px 4px;color:var(--muted);text-align:right;">${money(r.startBal)}</td>
        <td style="padding:6px 4px;color:var(--muted);text-align:right;">${money(r.yearlyContrib)}</td>
        <td style="padding:6px 4px;color:var(--muted);text-align:right;">${money(r.yearlyMatch)}</td>
        <td style="padding:6px 4px;color:var(--muted);text-align:right;">${money(r.yearlyGrowth)}</td>
        <td style="padding:6px 4px;font-weight:600;color:var(--text);text-align:right;">${money(r.endBal)}</td>
      `;
      tbody.appendChild(tr);
    });

    status.style.color = 'var(--badge-text, #065f46)';
    status.textContent = `Projection complete: ${results.years} years to retirement at age ${results.retAge}.`;
  }

  function runAll() {
    const results = compute();
    render(results);
  }

  // Wire up all inputs
  const inputs = container.querySelectorAll('input, select');
  inputs.forEach(inp => {
    inp.addEventListener('input', runAll);
    inp.addEventListener('change', runAll);
  });

  q('#btn-copy').addEventListener('click', () => {
    const r = q('#res-nominal').textContent + ' | ' + q('#res-real').textContent;
    navigator.clipboard.writeText(r).then(() => {
      status.style.color = 'var(--badge-text, #065f46)';
      status.textContent = 'Results copied to clipboard.';
    });
  });

  q('#btn-reset').addEventListener('click', () => {
    q('#cur-age').value = '30';
    q('#ret-age').value = '65';
    q('#cur-bal').value = '25000';
    q('#mon-contrib').value = '500';
    q('#emp-match').value = '50';
    q('#emp-max').value = '6';
    q('#ann-salary').value = '75000';
    q('#contrib-freq').value = 'monthly';
    q('#ret-return').value = '7';
    q('#inf-rate').value = '2.5';
    q('#acct-type').value = 'traditional';
    q('#tax-now').value = '22';
    q('#tax-ret').value = '12';
    runAll();
    status.textContent = '';
  });

  runAll();
}
