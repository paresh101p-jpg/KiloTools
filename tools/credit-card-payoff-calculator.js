/*
 * Credit Card Payoff Calculator — 100% client-side.
 * Calculate months to pay off, total interest, and payoff date.
 * No uploads, no sign-up, everything runs locally in your browser.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

function money(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(n || 0);
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- Card details -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="1" width="18" height="18" rx="2" ry="2"/><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
          Card Details
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Current Balance ($)</label>
            <input id="cc-balance" type="number" min="0" step="0.01" value="5000" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Annual Interest Rate (APR %)</label>
            <input id="cc-apr" type="number" min="0" max="100" step="0.01" value="24.99" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Monthly Payment ($)</label>
            <input id="cc-payment" type="number" min="0" step="0.01" value="200" style="${inputStyle}" />
          </div>
        </div>
      </section>

      <!-- Results -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l3 3 9-9"/></svg>
          Payoff Results
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;min-width:0;margin-bottom:14px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Months to Pay Off</div>
            <div style="font-size:1.3rem;font-weight:700;" id="res-months">0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Total Interest Paid</div>
            <div style="font-size:1.3rem;font-weight:700;color:#ef4444;" id="res-interest">$0.00</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Total Amount Paid</div>
            <div style="font-size:1.3rem;font-weight:700;" id="res-total">$0.00</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Payoff Date</div>
            <div style="font-size:1.1rem;font-weight:700;" id="res-date">--</div>
          </div>
        </div>
        <p id="cc-status" style="font-size:0.8rem;color:var(--muted);margin-top:10px;min-height:1.2em;"></p>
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
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Payment</th>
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
  const status = q('#cc-status');

  function compute() {
    const balance = Number(q('#cc-balance').value) || 0;
    const apr = Number(q('#cc-apr').value) || 0;
    const payment = Number(q('#cc-payment').value) || 0;

    if (balance <= 0) {
      return { months: 0, interest: 0, total: 0, date: '--', valid: false, message: 'Please enter a balance greater than 0.' };
    }

    const monthlyRate = apr / 100 / 12;
    const monthlyInterest = balance * monthlyRate;

    if (payment <= monthlyInterest) {
      return { months: 0, interest: 0, total: 0, date: '--', valid: false, message: 'Monthly payment is too low — it only covers interest or less. Increase your payment.' };
    }

    // months = -log(1 - (balance * r) / payment) / log(1 + r)
    const ratio = (balance * monthlyRate) / payment;
    const months = Math.ceil(-Math.log(1 - ratio) / Math.log(1 + monthlyRate));

    // Simulate amortization
    let remaining = balance;
    let totalInterest = 0;
    let totalPaid = 0;
    const schedule = [];
    for (let m = 1; m <= months; m++) {
      const interest = remaining * monthlyRate;
      const principal = Math.min(payment - interest, remaining);
      const endBalance = Math.max(remaining - principal, 0);
      totalInterest += interest;
      totalPaid += payment;
      schedule.push({ month: m, payment, interest, principal, balance: endBalance });
      remaining = endBalance;
      if (remaining <= 0) break;
    }

    const actualMonths = schedule.length;
    const actualTotalPaid = schedule.reduce((s, row) => s + row.payment, 0);
    const actualTotalInterest = schedule.reduce((s, row) => s + row.interest, 0);

    const today = new Date();
    const payoffDate = new Date(today);
    payoffDate.setMonth(today.getMonth() + actualMonths);
    const dateStr = payoffDate.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });

    return {
      months: actualMonths,
      interest: actualTotalInterest,
      total: actualTotalPaid,
      date: dateStr,
      valid: true,
      schedule,
      message: ''
    };
  }

  function render(r) {
    if (!r.valid) {
      q('#res-months').textContent = '--';
      q('#res-interest').textContent = '--';
      q('#res-total').textContent = '--';
      q('#res-date').textContent = '--';
      status.style.color = '#ef4444';
      status.textContent = r.message;
      q('#amort-table').innerHTML = '';
      return;
    }

    q('#res-months').textContent = r.months;
    q('#res-interest').textContent = money(r.interest);
    q('#res-total').textContent = money(r.total);
    q('#res-date').textContent = r.date;
    status.style.color = 'var(--badge-text, #065f46)';
    status.textContent = r.months + ' months to be debt-free. Total interest: ' + money(r.interest) + '.';

    const tbody = q('#amort-table');
    tbody.innerHTML = '';
    for (const row of r.schedule) {
      const tr = document.createElement('tr');
      tr.style.cssText = 'border-bottom:1px solid var(--border-outer);';
      tr.innerHTML =
        '<td style="padding:6px 4px;color:var(--text);">' + row.month + '</td>' +
        '<td style="padding:6px 4px;color:var(--text);text-align:right;">' + money(row.payment) + '</td>' +
        '<td style="padding:6px 4px;color:var(--muted);text-align:right;">' + money(row.interest) + '</td>' +
        '<td style="padding:6px 4px;color:var(--text);text-align:right;">' + money(row.principal) + '</td>' +
        '<td style="padding:6px 4px;color:var(--text);text-align:right; font-weight:600;">' + money(row.balance) + '</td>';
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
    const txt = 'Months: ' + q('#res-months').textContent + ' | Interest: ' + q('#res-interest').textContent + ' | Total: ' + q('#res-total').textContent + ' | Payoff: ' + q('#res-date').textContent;
    navigator.clipboard.writeText(txt).then(() => {
      status.style.color = 'var(--badge-text, #065f46)';
      status.textContent = 'Result copied to clipboard.';
    });
  });

  q('#btn-print').addEventListener('click', () => {
    window.print();
  });

  q('#btn-reset').addEventListener('click', () => {
    q('#cc-balance').value = '5000';
    q('#cc-apr').value = '24.99';
    q('#cc-payment').value = '200';
    runAll();
    status.textContent = '';
  });

  runAll();
}
