/*
 * US Federal Income Tax Calculator 2026-27 — 100% client-side.
 * Estimates federal tax liability, refund or amount owed using 2026 tax brackets,
 * standard deduction (incl. 65+/blind), Child Tax Credit and other-dependent credit.
 * No uploads, no sign-up, everything runs locally in your browser.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

function money(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n || 0);
}

function pc(n) {
  return new Intl.NumberFormat('en-US', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(n || 0);
}

// Tax Year 2026 federal brackets (filed in 2027). Source: IRS Rev. Proc. 2025-32.
const BRACKETS = {
  single: [
    { max: 11925, rate: 0.10 },
    { max: 48475, rate: 0.12 },
    { max: 103350, rate: 0.22 },
    { max: 197300, rate: 0.24 },
    { max: 250525, rate: 0.32 },
    { max: 626350, rate: 0.35 },
    { max: Infinity, rate: 0.37 }
  ],
  married: [
    { max: 23850, rate: 0.10 },
    { max: 96950, rate: 0.12 },
    { max: 206700, rate: 0.22 },
    { max: 394600, rate: 0.24 },
    { max: 501050, rate: 0.32 },
    { max: 751600, rate: 0.35 },
    { max: Infinity, rate: 0.37 }
  ],
  hoh: [
    { max: 17000, rate: 0.10 },
    { max: 64850, rate: 0.12 },
    { max: 103350, rate: 0.22 },
    { max: 197300, rate: 0.24 },
    { max: 250500, rate: 0.32 },
    { max: 626350, rate: 0.35 },
    { max: Infinity, rate: 0.37 }
  ]
};

const STATUS_LABEL = { single: 'Single', married: 'Married Filing Jointly', hoh: 'Head of Household' };

// 2026 standard deduction.
const STD_DED = { single: 15000, married: 30000, hoh: 22500 };
const AGE_ADD = { single: 2000, married: 1600, hoh: 2000 }; // per 65+ / blind person

function fedTax(taxable, status) {
  let tax = 0;
  let prev = 0;
  const brackets = BRACKETS[status] || BRACKETS.single;
  const breakdown = [];
  for (const b of brackets) {
    if (taxable <= prev) break;
    const amt = Math.min(taxable, b.max) - prev;
    if (amt > 0) {
      tax += amt * b.rate;
      breakdown.push({ bracket: b, amount: amt, tax: amt * b.rate });
    }
    prev = b.max;
  }
  return { tax, breakdown };
}

function marginalBracket(taxable, status) {
  const brackets = BRACKETS[status] || BRACKETS.single;
  let prev = 0;
  for (const b of brackets) {
    if (taxable <= b.max) return b;
    prev = b.max;
  }
  return brackets[brackets.length - 1];
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- About -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <p style="margin:0 0 8px;color:var(--muted);font-size:0.88rem;">Tax Year 2026 (file in 2027) · Federal only · All figures are estimates; consult a tax professional for filing.</p>
      </section>

      <!-- Inputs -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          Your Income &amp; Profile
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Gross Annual Income ($)</label>
            <input id="it-income" type="number" min="0" step="1000" value="75000" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Pay Frequency</label>
            <select id="it-frequency" style="${selectStyle}">
              <option value="year">Annual</option>
              <option value="month">Monthly</option>
              <option value="biweekly">Bi-weekly</option>
              <option value="weekly">Weekly</option>
            </select>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Filing Status</label>
            <select id="it-status" style="${selectStyle}">
              <option value="single">Single</option>
              <option value="married">Married Filing Jointly</option>
              <option value="hoh">Head of Household</option>
            </select>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Pre-tax 401(k) / Trad. IRA ($/yr)</label>
            <input id="it-contrib" type="number" min="0" step="500" value="0" style="${inputStyle}" />
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-top:10px;min-width:0;">
          <div style="display:flex;align-items:center;gap:8px;">
            <input id="it-age65" type="checkbox" style="width:16px;height:16px;cursor:pointer;" />
            <span style="font-size:0.82rem;color:var(--muted);">You are 65+ or blind</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <input id="it-spouse65" type="checkbox" style="width:16px;height:16px;cursor:pointer;" />
            <span style="font-size:0.82rem;color:var(--muted);">Spouse 65+ or blind (MFJ)</span>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Dependent Children (&lt;17)</label>
            <input id="it-kids" type="number" min="0" step="1" value="0" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Other Dependents</label>
            <input id="it-otherdep" type="number" min="0" step="1" value="0" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Federal Tax Already Withheld ($/yr)</label>
            <input id="it-withheld" type="number" min="0" step="500" value="0" style="${inputStyle}" />
          </div>
        </div>
      </section>

      <!-- Results -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l3 3 9-9"/></svg>
          Federal Tax Estimate
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:14px;min-width:0;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Taxable Income</div>
            <div style="font-size:1.35rem;font-weight:700;" id="res-taxable">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Federal Tax Before Credits</div>
            <div style="font-size:1.35rem;font-weight:700;color:#ef4444;" id="res-tax">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Credits (CTC + Other)</div>
            <div style="font-size:1.35rem;font-weight:700;color:#10b981;" id="res-credits">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Net Federal Tax</div>
            <div style="font-size:1.35rem;font-weight:700;" id="res-net-tax">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Effective Tax Rate</div>
            <div style="font-size:1.35rem;font-weight:700;" id="res-effective">0%</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Marginal Bracket</div>
            <div style="font-size:1.15rem;font-weight:700;" id="res-marginal">—</div>
          </div>
        </div>
        <div style="display:flex;gap:10px;margin-bottom:14px;min-width:0;">
          <div style="flex:1;background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Refund or Amount Owed</div>
            <div style="font-size:1.6rem;font-weight:700;" id="res-refund">$0</div>
          </div>
        </div>
        <div style="display:flex;gap:10px;min-width:0;">
          <button id="btn-copy" class="btn-ghost btn-sm">Copy Results</button>
          <button id="btn-reset" class="btn-ghost btn-sm">Clear</button>
        </div>
        <p id="it-status" style="font-size:0.8rem;color:var(--muted);margin-top:10px;min-height:1.2em;"></p>
      </section>

      <!-- Bracket breakdown -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Tax Bracket Breakdown</h3>
        <div style="overflow-x:auto;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.85rem;">
            <thead>
              <tr style="border-bottom:2px solid var(--border-outer);">
                <th style="text-align:left;padding:8px 4px;color:var(--muted);">Bracket</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">Rate</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">Amount in Bracket</th>
                <th style="text-align:right;padding:8px 4px;color:var(--muted);">Tax</th>
              </tr>
            </thead>
            <tbody id="brk-table"></tbody>
          </table>
        </div>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#it-status');

  const freqMultiplier = { year: 1, month: 12, biweekly: 26, weekly: 52 };

  function compute() {
    const statusV = q('#it-status').value;
    const income = (Number(q('#it-income').value) || 0) * freqMultiplier[q('#it-frequency').value];
    const contrib = Number(q('#it-contrib').value) || 0;
    const age65 = q('#it-age65').checked ? 1 : 0;
    const spouse65 = q('#it-spouse65').checked && statusV === 'married' ? 1 : 0;
    const kids = Number(q('#it-kids').value) || 0;
    const otherDep = Number(q('#it-otherdep').value) || 0;
    const withheld = Number(q('#it-withheld').value) || 0;

    const ageBlindCount = age65 + spouse65;
    const stdDeduction = STD_DED[statusV] + AGE_ADD[statusV] * ageBlindCount;

    const agi = Math.max(0, income - contrib);
    const taxable = Math.max(0, agi - stdDeduction);

    const { tax: taxBeforeCredits, breakdown } = fedTax(taxable, statusV);

    // Credits: Child Tax Credit up to $2,000/child (phases out $200k single / $400k MFJ)
    let ctcPhaseoutThreshold = statusV === 'married' ? 400000 : 200000;
    let ctc = kids * 2000;
    if (agi > ctcPhaseoutThreshold) {
      ctc = Math.max(0, ctc - Math.floor((agi - ctcPhaseoutThreshold) / 1000) * 50);
    }
    const odc = otherDep * 500;
    const totalCredits = ctc + odc;
    const creditsApplied = Math.min(totalCredits, taxBeforeCredits);
    const netTax = Math.max(0, taxBeforeCredits - creditsApplied);

    const effectiveRate = agi > 0 ? netTax / agi : 0;
    const marginal = marginalBracket(taxable, statusV);

    const refund = withheld - netTax;

    return {
      statusV, income, contrib, agi, stdDeduction, ageBlindCount,
      taxable, taxBeforeCredits, ctc, odc, totalCredits, creditsApplied,
      netTax, effectiveRate, marginal, withheld, refund, breakdown
    };
  }

  function render(r) {
    q('#res-taxable').textContent = money(r.taxable);
    q('#res-tax').textContent = money(r.taxBeforeCredits);
    q('#res-credits').textContent = money(r.creditsApplied);
    q('#res-net-tax').textContent = money(r.netTax);
    q('#res-effective').textContent = pc(r.effectiveRate);
    q('#res-marginal').textContent = `${marginal.rate * 100}%`;

    const refundEl = q('#res-refund');
    const isRefund = r.refund >= 0;
    refundEl.textContent = (isRefund ? '+' : '−') + money(Math.abs(r.refund));
    refundEl.style.color = isRefund ? '#059669' : '#ef4444';

    // Bracket table
    const tbody = q('#brk-table');
    let running = 0;
    const rows = r.breakdown.map((b) => {
      running += b.tax;
      return `<tr style="border-bottom:1px solid var(--border-outer);">
        <td style="padding:6px 4px;color:var(--text);">${b.bracket.max === Infinity ? 'Over ' + money(Number(String(b.bracket.max).replace(/,/g,'')) - 1) : money(b.bracket.max)} up to ${b.bracket.max === Infinity ? '∞' : money(b.bracket.max)}</td>
        <td style="padding:6px 4px;color:var(--muted);text-align:right;">${(b.bracket.rate * 100).toFixed(0)}%</td>
        <td style="padding:6px 4px;color:var(--muted);text-align:right;">${money(b.amount)}</td>
        <td style="padding:6px 4px;color:var(--muted);text-align:right;">${money(b.tax)}</td>
      </tr>`;
    }).join('');
    tbody.innerHTML = rows;

    const perPeriod = r.income / freqMultiplier[q('#it-frequency').value];
    status.style.color = 'var(--badge-text, #065f46)';
    status.textContent =
      'Est. federal tax: ' + money(r.netTax) + ' · Effective rate: ' + pc(r.effectiveRate) +
      ' · ' + (isRefund ? 'Refund' : 'Amount owed') + ': ' + money(Math.abs(r.refund)) +
      ' · (' + money(perPeriod) + ' per ' + q('#it-frequency').options[q('#it-frequency').selectedIndex].text.toLowerCase() + ' gross).';
  }

  function runAll() {
    render(compute());
  }

  const inputs = container.querySelectorAll('input, select');
  inputs.forEach((inp) => {
    inp.addEventListener('input', runAll);
    inp.addEventListener('change', runAll);
  });

  q('#btn-copy').addEventListener('click', () => {
    const txt = `US Federal Tax 2026: Gross ${money(compute().income)} | Taxable ${money(compute().taxable)} | Tax ${money(compute().netTax)} | Refund/Owed ${money(Math.abs(compute().refund))}`;
    navigator.clipboard.writeText(txt).then(() => {
      status.style.color = 'var(--badge-text, #065f46)';
      status.textContent = 'Results copied to clipboard.';
    });
  });

  q('#btn-reset').addEventListener('click', () => {
    q('#it-income').value = '75000';
    q('#it-frequency').value = 'year';
    q('#it-status').value = 'single';
    q('#it-contrib').value = '0';
    q('#it-age65').checked = false;
    q('#it-spouse65').checked = false;
    q('#it-kids').value = '0';
    q('#it-otherdep').value = '0';
    q('#it-withheld').value = '0';
    runAll();
    status.textContent = '';
  });

  runAll();
}
