/*
 * Loan EMI Calculator — 100% client-side.
 * Calculates Equated Monthly Installment, total interest, total payable, and amortization schedule.
 * No uploads, no sign-up, everything runs locally in your browser.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

function money(n) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- About -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <p style="margin:0 0 8px;color:var(--muted);font-size:0.88rem;">Loan EMI calculator · Monthly installment, total interest, total payable, amortization schedule · 100% local, no uploads.</p>
      </section>

      <!-- Inputs -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12h4m16 0l-4 4m0 0l-4-4m4 4V3"/></svg>
          Loan Details
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Loan Amount (\u20b9)</label>
            <input id="emi-principal" type="number" min="1000" step="1000" value="500000" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Annual Interest Rate (%)</label>
            <input id="emi-rate" type="number" min="0" max="100" step="0.01" value="8.5" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Loan Tenure (Years)</label>
            <input id="emi-years" type="number" min="1" max="40" step="1" value="5" style="${inputStyle}" />
          </div>
        </div>
      </section>

      <!-- Results -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
          Results
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;min-width:0;margin-bottom:14px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Monthly EMI</div>
            <div style="font-size:1.5rem;font-weight:700;color:#10b981;" id="res-emi">\u20b90</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Total Interest</div>
            <div style="font-size:1.3rem;font-weight:700;color:#ef4444;" id="res-interest">\u20b90</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Total Payable</div>
            <div style="font-size:1.3rem;font-weight:700;" id="res-total">\u20b90</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Total Months</div>
            <div style="font-size:1.3rem;font-weight:700;" id="res-months">0</div>
          </div>
        </div>
        <p id="emi-status" style="font-size:0.8rem;color:var(--muted);margin-top:10px;min-height:1.2em;"></p>
        <div style="display:flex;gap:10px;min-width:0;">
          <button id="btn-copy" class="btn-ghost btn-sm">Copy</button>
          <button id="btn-print" class="btn-ghost btn-sm">Print</button>
          <button id="btn-reset" class="btn-ghost btn-sm">Clear</button>
        </div>
      </section>

      <!-- Amortization table -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Month-by-Month Breakdown</h3>
        <div style="overflow-x:auto;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.85rem;">
            <thead>
              <tr style="border-bottom:2px solid var(--border-outer);">
                <th style="text-align:left;padding:6px 4px;color:var(--muted);">Month</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">EMI</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Interest</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Principal</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Balance</th>
              </tr>
            </thead>
            <tbody id="amort-table"></tbody>
          </table>
        </div>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#emi-status');

  function compute() {
    const principal = Number(q('#emi-principal').value) || 0;
    const annualRate = Number(q('#emi-rate').value) || 0;
    const years = Number(q('#emi-years').value) || 0;

    if (principal <= 0) {
      return { valid: false, message: 'Please enter a loan amount greater than 0.' };
    }
    if (years <= 0) {
      return { valid: false, message: 'Please enter a tenure greater than 0.' };
    }

    const monthlyRate = annualRate / 100 / 12;
    const months = years * 12;
    let emi;
    if (monthlyRate === 0) {
      emi = principal / months;
    } else {
      const onePlusRn = Math.pow(1 + monthlyRate, months);
      emi = principal * monthlyRate * onePlusRn / (onePlusRn - 1);
    }

    // Amortization
    let remaining = principal;
    let totalInterest = 0;
    let totalPaid = 0;
    const schedule = [];
    for (let m = 1; m <= months; m++) {
      const interest = remaining * monthlyRate;
      const principalPart = emi - interest;
      const endBalance = Math.max(remaining - principalPart, 0);
      totalInterest += interest;
      totalPaid += emi;
      schedule.push({ month: m, emi, interest, principal: principalPart, balance: endBalance });
      remaining = endBalance;
      if (remaining <= 0) break;
    }

    const actualMonths = schedule.length;
    const actualTotalPaid = schedule.reduce((s, r) => s + r.emi, 0);
    const actualTotalInterest = schedule.reduce((s, r) => s + r.interest, 0);

    return {
      valid: true, emi, interest: actualTotalInterest, total: actualTotalPaid,
      months: actualMonths, schedule, message: ''
    };
  }

  function render(r) {
    if (!r.valid) {
      q('#res-emi').textContent = '\u20b9--';
      q('#res-interest').textContent = '\u20b9--';
      q('#res-total').textContent = '\u20b9--';
      q('#res-months').textContent = '--';
      status.style.color = '#ef4444';
      status.textContent = r.message;
      q('#amort-table').innerHTML = '';
      return;
    }

    q('#res-emi').textContent = money(r.emi);
    q('#res-interest').textContent = money(r.interest);
    q('#res-total').textContent = money(r.total);
    q('#res-months').textContent = r.months;
    status.style.color = 'var(--badge-text, #065f46)';
    status.textContent = 'Monthly EMI: ' + money(r.emi) + ' \u00b7 Total interest: ' + money(r.interest) + ' \u00b7 Payable over ' + r.months + ' months.';

    const tbody = q('#amort-table');
    tbody.innerHTML = '';
    for (const row of r.schedule.slice(0, 60)) {
      const tr = document.createElement('tr');
      tr.style.cssText = 'border-bottom:1px solid var(--border-outer);';
      tr.innerHTML =
        '<td style="padding:6px 4px;color:var(--text);">' + row.month + '</td>' +
        '<td style="padding:6px 4px;color:var(--text);text-align:right;">' + money(row.emi) + '</td>' +
        '<td style="padding:6px 4px;color:var(--muted);text-align:right;">' + money(row.interest) + '</td>' +
        '<td style="padding:6px 4px;color:var(--text);text-align:right;">' + money(row.principal) + '</td>' +
        '<td style="padding:6px 4px;color:var(--text);text-align:right;font-weight:600;">' + money(row.balance) + '</td>';
      tbody.appendChild(tr);
    }
  }

  function runAll() {
    render(compute());
  }

  const inputs = container.querySelectorAll('input');
  inputs.forEach(inp => {
    inp.addEventListener('input', runAll);
    inp.addEventListener('change', runAll);
  });

  q('#btn-copy').addEventListener('click', () => {
    const txt = 'Loan EMI: ' + q('#res-emi').textContent + ' | Total Interest: ' + q('#res-interest').textContent + ' | Total Payable: ' + q('#res-total').textContent + ' | Months: ' + q('#res-months').textContent;
    navigator.clipboard.writeText(txt).then(() => {
      status.style.color = 'var(--badge-text, #065f46)';
      status.textContent = 'Result copied to clipboard.';
    });
  });

  q('#btn-print').addEventListener('click', () => {
    window.print();
  });

  q('#btn-reset').addEventListener('click', () => {
    q('#emi-principal').value = '500000';
    q('#emi-rate').value = '8.5';
    q('#emi-years').value = '5';
    runAll();
    status.textContent = '';
  });

  runAll();
}
