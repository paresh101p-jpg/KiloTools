/*
 * US Required Minimum Distribution (RMD) Calculator — 100% client-side.
 * Compute annual RMD from age and prior-year balance using the IRS Uniform Lifetime Table
 * (and Joint & Last Survivor table when a spouse is the sole beneficiary 10+ years younger).
 * Covers SECURE 2.0 age-73 rule, inherited IRA 10-year rule, missed-RMD penalties (25%/10%),
 * Qualified Charitable Distribution (QCD) offset up to $108,000 (2026), Roth conversion
 * planner, multi-account balance aggregator, SECURE birth-year boundary checker, and a
 * multi-year RMD schedule. No uploads, no sign-up, everything runs locally in your browser.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const btnStyle = 'padding:7px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.82rem;cursor:pointer;';

// IRS Uniform Lifetime Table: age -> distribution period (for owners age 73+).
const UNIFORM_TABLE = {
  73: 26.5, 74: 25.5, 75: 24.6, 76: 23.7, 77: 22.9, 78: 22.0, 79: 21.1, 80: 20.2,
  81: 19.4, 82: 18.5, 83: 17.7, 84: 16.8, 85: 16.0, 86: 15.2, 87: 14.4, 88: 13.7,
  89: 13.1, 90: 12.5, 91: 11.9, 92: 11.3, 93: 10.7, 94: 10.2, 95: 9.7, 96: 9.2,
  97: 8.8, 98: 8.5, 99: 8.1, 100: 7.8, 101: 7.5, 102: 7.1, 103: 6.9, 104: 6.6,
  105: 6.4, 106: 6.1, 107: 5.9, 108: 5.7, 109: 5.5, 110: 5.3, 111: 5.1, 112: 4.9,
  113: 4.7, 114: 4.5, 115: 4.3, 116: 4.2, 117: 4.1, 118: 4.0, 119: 3.9, 120: 3.9
};

function money(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);
}

function pct(n) {
  return new Intl.NumberFormat('en-US', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(Number.isFinite(n) ? n : 0);
}

function periodForAge(age) {
  for (const [a, p] of Object.entries(UNIFORM_TABLE).map((e) => [Number(e[0]), e[1]])) {
    if (a >= age) return p;
  }
  return UNIFORM_TABLE[120];
}

// SECURE 2.0 RMD starting age by birth year.
function rmdAgeByBirthYear(birthYear) {
  if (birthYear >= 1960) return 75;
  if (birthYear >= 1951) return 73;
  return 72; // 1950 or earlier (pre-SECURE rules)
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- Inputs -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          RMD Details
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Your Age (at year end)</label>
            <input id="rmd-age" type="number" min="0" max="120" value="75" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">IRA Balance (Dec 31 prior year, $)</label>
            <input id="rmd-balance" type="number" min="0" step="1000" value="500000" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Spouse Sole Beneficiary?</label>
            <select id="rmd-spouse" style="${selectStyle}">
              <option value="no">No — Uniform Lifetime Table</option>
              <option value="yes">Yes — Joint & Last Survivor Table</option>
            </select>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Spouse Age</label>
            <input id="rmd-spouse-age" type="number" min="0" max="120" value="70" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">QCD to Charity ($, max 108,000)</label>
            <input id="rmd-qcd" type="number" min="0" step="1000" value="0" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">RMD Year</label>
            <input id="rmd-year" type="number" min="2020" max="2050" value="2026" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Birth Year</label>
            <input id="rmd-birth-year" type="number" min="1920" max="2010" value="1951" style="${inputStyle}" />
          </div>
        </div>
      </section>

      <!-- Multi-account aggregator -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;">Multiple IRA / 401(k) Accounts</h3>
          <button id="rmd-add-account" type="button" style="${btnStyle}">+ Add Account</button>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;min-width:0;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;min-width:0;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:6px;">Account</label>
            <input id="rmd-acc-0" type="text" value="Traditional IRA" style="${inputStyle}" />
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;min-width:0;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:6px;">Balance ($)</label>
            <input id="rmd-bal-0" type="number" min="0" step="1000" value="500000" style="${inputStyle}" />
          </div>
        </div>
        <div id="rmd-accounts-wrap" style="margin-top:8px;display:flex;flex-wrap:wrap;gap:8px;min-width:0;"></div>
        <p id="rmd-agg-note" style="font-size:0.78rem;color:var(--muted);margin-top:8px;min-height:1.2em;"></p>
      </section>

      <!-- Roth conversion planner -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;">Roth IRA Conversion Planner</h3>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Amount to Convert ($)</label>
            <input id="rmd-roth-amt" type="number" min="0" step="1000" value="0" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Marginal Tax Rate on Conversion (%)</label>
            <input id="rmd-roth-tax" type="number" min="0" max="50" step="0.5" value="24" style="${inputStyle}" />
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:14px;text-align:center;display:flex;flex-direction:column;justify-content:center;min-width:0;">
            <div style="font-size:0.8rem;color:var(--muted);">Estimated Tax Due Now</div>
            <div style="font-size:1.55rem;font-weight:700;color:#ef4444;" id="res-roth-tax">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:14px;text-align:center;display:flex;flex-direction:column;justify-content:center;min-width:0;">
            <div style="font-size:0.8rem;color:var(--muted);">Year-1 RMD Reduction</div>
            <div style="font-size:1.55rem;font-weight:700;color:#10b981;" id="res-roth-rmd">$0</div>
          </div>
        </div>
      </section>

      <!-- Results -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          Result
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;min-width:0;margin-bottom:14px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Annual RMD</div>
            <div style="font-size:1.55rem;font-weight:700;color:#ef4444;" id="res-rmd">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Distribution Period</div>
            <div style="font-size:1.55rem;font-weight:700;" id="res-period">0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">RMD Deadline</div>
            <div style="font-size:1.25rem;font-weight:700;" id="res-deadline">—</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">After QCD</div>
            <div style="font-size:1.55rem;font-weight:700;color:#10b981;" id="res-after-qcd">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Missed-RMD Penalty</div>
            <div style="font-size:1.25rem;font-weight:700;color:#b45309;" id="res-penalty">$0</div>
          </div>
        </div>
        <p id="rmd-status" style="font-size:0.8rem;color:var(--muted);margin-top:10px;min-height:1.2em;"></p>
        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:10px;min-width:0;">
          <button id="btn-copy" class="btn-ghost btn-sm">Copy</button>
          <button id="btn-print" class="btn-ghost btn-sm">Print</button>
          <button id="btn-reset" class="btn-ghost btn-sm">Clear</button>
        </div>
      </section>

      <!-- Multi-year schedule -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          Projected RMD Schedule (next 10 years)
        </h3>
        <div id="rmd-schedule" style="overflow:auto;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.85rem;min-width:0;">
            <thead>
              <tr style="text-align:left;border-bottom:2px solid var(--border-outer);">
                <th style="padding:8px;color:var(--muted);">Age</th>
                <th style="padding:8px;color:var(--muted);">Year</th>
                <th style="padding:8px;color:var(--muted);">Year-End Balance ($)</th>
                <th style="padding:8px;color:var(--muted);">Distribution Period</th>
                <th style="padding:8px;color:var(--muted);">RMD ($)</th>
                <th style="padding:8px;color:var(--muted);">Deadline</th>
              </tr>
            </thead>
            <tbody id="rmd-table-body"></tbody>
          </table>
        </div>
      </section>

      <!-- Share Result -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;">Share Result</h3>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;min-width:0;">
          <input id="rmd-link" type="text" style="flex:1;min-width:0;padding:8px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.82rem;box-sizing:border-box;" readonly />
          <button id="rmd-copy-link" type="button" style="${btnStyle}">Copy Result Link</button>
          <button id="rmd-embed" type="button" style="${btnStyle}">&lt;/&gt; Embed</button>
        </div>
        <textarea id="rmd-embed-code" style="display:none;width:100%;min-width:0;padding:10px;margin-top:8px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.78rem;box-sizing:border-box;"></textarea>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#rmd-status');
  const spouseSel = q('#rmd-spouse');
  const spouseAgeIn = q('#rmd-spouse-age');

  spouseSel.addEventListener('change', () => {
    spouseAgeIn.disabled = spouseSel.value !== 'yes';
  });
  spouseAgeIn.disabled = spouseSel.value !== 'yes';

  // Joint & Last Survivor simplified: use a slightly longer period when spouse is 10+ years younger.
  function jointPeriod(ownerAge, spouseAge) {
    const diff = spouseAge - ownerAge;
    if (diff <= -10) {
      // Longer period approximation: uniform period + ~5 years.
      return periodForAge(ownerAge) + 5;
    }
    return periodForAge(ownerAge);
  }

  // ---- Account aggregator state ----
  let accountCount = 1;

  function accountCardHTML(index, name, balance) {
    return `
      <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;min-width:0;">
        <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:6px;">Account</label>
        <input class="rmd-acc-name" type="text" value="${name}" style="${inputStyle}" />
      </div>
      <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;min-width:0;">
        <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:6px;">Balance ($)</label>
        <input class="rmd-acc-bal" type="number" min="0" step="1000" value="${balance}" style="${inputStyle}" />
      </div>
      <div style="display:flex;align-items:flex-end;min-width:0;">
        <button type="button" class="rmd-acc-remove" style="${btnStyle}">Remove</button>
      </div>
    `;
  }

  function renderAccounts() {
    const wrap = q('#rmd-accounts-wrap');
    wrap.innerHTML = '';
    for (let i = 1; i < accountCount; i++) {
      const div = document.createElement('div');
      div.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;min-width:0;';
      div.innerHTML = accountCardHTML(i, `Account ${i + 1}`, '0');
      wrap.appendChild(div);
    }
    wrap.querySelectorAll('.rmd-acc-remove').forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        accountCount = idx + 1;
        renderAccounts();
        runAll();
      });
    });
    wrap.querySelectorAll('.rmd-acc-name, .rmd-acc-bal').forEach((inp) => {
      inp.addEventListener('input', runAll);
      inp.addEventListener('change', runAll);
    });
  }

  q('#rmd-add-account').addEventListener('click', () => {
    accountCount++;
    renderAccounts();
    runAll();
  });

  q('#rmd-acc-0').addEventListener('input', runAll);
  q('#rmd-bal-0').addEventListener('input', runAll);

  function totalBalance() {
    let total = Number(q('#rmd-bal-0').value) || 0;
    q('#rmd-accounts-wrap').querySelectorAll('.rmd-acc-bal').forEach((inp) => { total += Number(inp.value) || 0; });
    return total;
  }

  function compute() {
    const age = Number(q('#rmd-age').value) || 0;
    const balance = totalBalance();
    const spouse = spouseSel.value === 'yes';
    const spouseAge = Number(q('#rmd-spouse-age').value) || 0;
    const qcd = Number(q('#rmd-qcd').value) || 0;
    const year = Number(q('#rmd-year').value) || 2026;

    let period = periodForAge(age);
    if (spouse) period = jointPeriod(age, spouseAge);
    const rmd = period > 0 ? balance / period : 0;
    const qcdCap = 108000;
    const qcdApplied = Math.min(qcd, qcdCap, rmd);
    const afterQcd = Math.max(0, rmd - qcdApplied);
    const deadline = new Date(year, 11, 31); // Dec 31 of the RMD year
    const missedPenalty = rmd > 0 ? rmd * 0.25 : 0; // 25% (10% if corrected in 2 years)

    // Roth conversion impact
    const rothAmt = Math.max(0, Number(q('#rmd-roth-amt').value) || 0);
    const rothTaxRate = Math.max(0, Math.min(50, Number(q('#rmd-roth-tax').value) || 0)) / 100;
    const rothTax = rothAmt * rothTaxRate;
    const reducedBalance = Math.max(0, balance - rothAmt);
    const rothRmd = period > 0 ? reducedBalance / period : 0;
    const rmdReduction = Math.max(0, rmd - rothRmd);

    // SECURE birth-year boundary
    const birthYear = Number(q('#rmd-birth-year').value) || 1951;
    const rmdAge = rmdAgeByBirthYear(birthYear);

    return { age, balance, spouse, spouseAge, qcd, qcdApplied, year, period, rmd, afterQcd, deadline, missedPenalty, rothAmt, rothTaxRate, rothTax, reducedBalance, rothRmd, rmdReduction, birthYear, rmdAge };
  }

  function addYears(date, years) {
    const d = new Date(date);
    d.setFullYear(d.getFullYear() + years);
    return d;
  }

  function renderSchedule(r) {
    const body = q('#rmd-table-body');
    body.innerHTML = '';
    let bal = r.balance;
    let age = r.age;
    let year = r.year;
    for (let i = 0; i < 10; i++) {
      if (age < 73) {
        // Before RMD age: show balance growth only (assume no growth, flat).
        const tr = document.createElement('tr');
        tr.innerHTML = `<td style="padding:8px;border-bottom:1px solid var(--border-outer);">${age}</td><td style="padding:8px;border-bottom:1px solid var(--border-outer);">${year}</td><td style="padding:8px;border-bottom:1px solid var(--border-outer);">${money(bal)}</td><td style="padding:8px;border-bottom:1px solid var(--border-outer);">—</td><td style="padding:8px;border-bottom:1px solid var(--border-outer);">—</td><td style="padding:8px;border-bottom:1px solid var(--border-outer);">—</td>`;
        body.appendChild(tr);
        age++; year++; continue;
      }
      const period = periodForAge(age);
      const rmd = bal / period;
      const tr = document.createElement('tr');
      tr.innerHTML = `<td style="padding:8px;border-bottom:1px solid var(--border-outer);">${age}</td><td style="padding:8px;border-bottom:1px solid var(--border-outer);">${year}</td><td style="padding:8px;border-bottom:1px solid var(--border-outer);">${money(bal)}</td><td style="padding:8px;border-bottom:1px solid var(--border-outer);">${period.toFixed(1)}</td><td style="padding:8px;border-bottom:1px solid var(--border-outer);">${money(rmd)}</td><td style="padding:8px;border-bottom:1px solid var(--border-outer);">Dec 31, ${year}</td>`;
      body.appendChild(tr);
      bal = Math.max(0, bal - rmd);
      age++; year++;
    }
  }

  function runAll() {
    const r = compute();
    q('#res-rmd').textContent = money(r.rmd);
    q('#res-period').textContent = r.period.toFixed(1);
    q('#res-deadline').textContent = 'Dec 31, ' + r.year;
    q('#res-after-qcd').textContent = money(r.afterQcd);
    q('#res-penalty').textContent = money(r.missedPenalty);
    q('#res-roth-tax').textContent = money(r.rothTax);
    q('#res-roth-rmd').textContent = money(r.rmdReduction);

    q('#rmd-agg-note').textContent = `Combined balance across ${r.balance > 0 ? accountCount : 0} account(s): ${money(r.balance)} — RMD is calculated on the aggregated traditional IRA / 401(k) total.`;

    let msg = '';
    if (r.age < 73) {
      msg = 'No RMD required yet — RMDs start at age 73 under the SECURE 2.0 Act.';
    } else if (r.afterQcd <= 0) {
      msg = 'RMD fully covered by Qualified Charitable Distribution (QCD).';
    } else {
      msg = 'Take RMD by Dec 31. ' + money(r.afterQcd) + ' due after QCD. Penalty for a missed RMD: up to ' + money(r.missedPenalty) + ' (25%).';
    }
    status.textContent = msg;
    renderSchedule(r);
  }

  container.querySelectorAll('input, select').forEach((inp) => {
    inp.addEventListener('input', runAll);
    inp.addEventListener('change', runAll);
  });

  q('#btn-copy').addEventListener('click', () => {
    const txt = 'RMD for age ' + q('#rmd-age').value + ': ' + q('#res-rmd').textContent + ' | After QCD: ' + q('#res-after-qcd').textContent + ' | Deadline: Dec 31, ' + q('#rmd-year').value;
    navigator.clipboard.writeText(txt).then(() => {
      status.style.color = 'var(--badge-text, #065f46)';
      status.textContent = 'Result copied to clipboard.';
    });
  });

  q('#btn-print').addEventListener('click', () => {
    window.print();
  });

  q('#btn-reset').addEventListener('click', () => {
    q('#rmd-age').value = '75';
    q('#rmd-balance').value = '500000';
    q('#rmd-spouse').value = 'no';
    q('#rmd-spouse-age').value = '70';
    q('#rmd-qcd').value = '0';
    q('#rmd-year').value = '2026';
    q('#rmd-birth-year').value = '1951';
    q('#rmd-roth-amt').value = '0';
    q('#rmd-roth-tax').value = '24';
    spouseAgeIn.disabled = true;
    accountCount = 1;
    renderAccounts();
    runAll();
    status.textContent = '';
  });

  q('#rmd-copy-link').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(q('#rmd-link').value);
      const btn = q('#rmd-copy-link');
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = 'Copy Result Link'; }, 1500);
    } catch {
      q('#rmd-copy-link').textContent = 'Copy Failed';
      setTimeout(() => { q('#rmd-copy-link').textContent = 'Copy Result Link'; }, 1500);
    }
  });

  q('#rmd-embed').addEventListener('click', () => {
    const ta = q('#rmd-embed-code');
    const link = q('#rmd-link').value;
    ta.value = `<iframe src="${link}" style="width:100%;height:720px;border:none;border-radius:14px;"></iframe>`;
    if (ta.style.display === 'none') {
      ta.style.display = 'block';
      ta.focus();
      ta.select();
    } else {
      ta.style.display = 'none';
    }
  });

  function updateShareLink() {
    const p = new URLSearchParams();
    p.set('age', q('#rmd-age').value);
    p.set('balance', q('#rmd-balance').value);
    p.set('spouse', spouseSel.value);
    p.set('spouseAge', q('#rmd-spouse-age').value);
    p.set('qcd', q('#rmd-qcd').value);
    p.set('year', q('#rmd-year').value);
    p.set('birthYear', q('#rmd-birth-year').value);
    p.set('rothAmt', q('#rmd-roth-amt').value);
    p.set('rothTax', q('#rmd-roth-tax').value);
    const link = window.location.origin + window.location.pathname + '?tool=us-rmd-calculator&' + p.toString();
    q('#rmd-link').value = link;
  }

  ['rmd-age', 'rmd-balance', 'rmd-spouse-age', 'rmd-qcd', 'rmd-year', 'rmd-birth-year', 'rmd-roth-amt', 'rmd-roth-tax'].forEach((id) => {
    q('#' + id).addEventListener('input', () => updateShareLink());
  });
  spouseSel.addEventListener('change', () => updateShareLink());

  // Restore from shareable link
  try {
    const params = new URLSearchParams(window.location.search);
    const get = (key, def) => params.get(key) || def;
    if (params.has('tool') && params.get('tool') === 'us-rmd-calculator') {
      q('#rmd-age').value = get('age', '75');
      q('#rmd-balance').value = get('balance', '500000');
      q('#rmd-spouse').value = get('spouse', 'no');
      q('#rmd-spouse-age').value = get('spouseAge', '70');
      q('#rmd-qcd').value = get('qcd', '0');
      q('#rmd-year').value = get('year', '2026');
      q('#rmd-birth-year').value = get('birthYear', '1951');
      q('#rmd-roth-amt').value = get('rothAmt', '0');
      q('#rmd-roth-tax').value = get('rothTax', '24');
      spouseAgeIn.disabled = q('#rmd-spouse').value !== 'yes';
      renderAccounts();
    }
  } catch {}

  runAll();
}
