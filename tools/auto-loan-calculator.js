/*
 * Auto Loan Calculator — 100% client-side.
 * Monthly car payment with down payment, trade-in, sales tax, fees,
 * APR, loan term and optional extra payment. Full amortization schedule
 * plus interest saved by paying extra. No uploads, no sign-up — everything
 * runs locally in your browser.
 */

const inputStyle =
  'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

const selectStyle =
  'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

function money(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n || 0);
}

function fmtRate(n) {
  return Number(n || 0).toFixed(2) + '%';
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- About -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <p style="margin:0 0 8px;color:var(--muted);font-size:0.88rem;">
          Auto loan calculator · monthly payment, down payment & trade-in credit, sales tax & fees, APR & term, extra-payment savings, amortization schedule · 100% local, no uploads.
        </p>
      </section>

      <!-- Inputs -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="1" width="18" height="18" rx="2" ry="2"/><circle cx="5.5" cy="5.5" r="1.5"/><path d="M19 10l-2 1 2 1"/><path d="M14 3h4l2 5"/></svg>
          Car & Loan Details
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Car Price (\$)</label>
            <input id="alt-price" type="number" min="1000" step="1000" value="30000" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Down Payment (\$)</label>
            <input id="alt-down" type="number" min="0" step="1000" value="6000" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Trade-In Value (\$)</label>
            <input id="alt-trade" type="number" min="0" step="1000" value="4000" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Sales Tax (%)</label>
            <input id="alt-tax" type="number" min="0" max="20" step="0.1" value="7" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Fees & Docs (\$)</label>
            <input id="alt-fees" type="number" min="0" step="100" value="400" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">APR (%)</label>
            <input id="alt-apr" type="number" min="0" max="30" step="0.1" value="6.5" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Loan Term (Months)</label>
            <input id="alt-term" type="number" min="6" max="96" step="6" value="60" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Extra /mo (\$)</label>
            <input id="alt-extra" type="number" min="0" step="50" value="0" style="${inputStyle}" />
          </div>
        </div>
      </section>

      <!-- Results -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
          Monthly Payment
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;min-width:0;margin-bottom:14px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;">
            <div style="font-size:0.8rem;color:var(--muted);">Monthly Payment</div>
            <div style="font-size:1.7rem;font-weight:800;color:#10b981;" id="res-payment">\$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;">
            <div style="font-size:0.8rem;color:var(--muted);">Loan Amount</div>
            <div style="font-size:1.3rem;font-weight:700;" id="res-loan">\$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;">
            <div style="font-size:0.8rem;color:var(--muted);">Total Interest</div>
            <div style="font-size:1.3rem;font-weight:700;color:#ef4444;" id="res-interest">\$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;">
            <div style="font-size:0.8rem;color:var(--muted);">Total Payable</div>
            <div style="font-size:1.3rem;font-weight:700;" id="res-total">\$0</div>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;min-width:0;margin-bottom:14px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;">
            <div style="font-size:0.8rem;color:var(--muted);">Interest Saved (extra)</div>
            <div style="font-size:1.3rem;font-weight:700;color:#0ea5e9;" id="res-saved">\$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;">
            <div style="font-size:0.8rem;color:var(--muted);">Months Saved</div>
            <div style="font-size:1.3rem;font-weight:700;" id="res-months-saved">0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;">
            <div style="font-size:0.8rem;color:var(--muted);">Payoff Date</div>
            <div style="font-size:1.3rem;font-weight:700;" id="res-payoff">—</div>
          </div>
        </div>
        <p id="alt-status" style="font-size:0.8rem;color:var(--muted);margin-top:10px;min-height:1.2em;"></p>
        <div style="display:flex;gap:10px;min-width:0;">
          <button id="btn-copy" class="btn-ghost btn-sm">Copy Result</button>
          <button id="btn-print" class="btn-ghost btn-sm">Print</button>
          <button id="btn-reset" class="btn-ghost btn-sm">Reset</button>
        </div>
      </section>

      <!-- Amortization table -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Month-by-Month Breakdown</h3>
        <div style="overflow-x:auto;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.82rem;">
            <thead>
              <tr style="border-bottom:2px solid var(--border-outer);">
                <th style="text-align:left;padding:6px 4px;color:var(--muted);">Month</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Payment</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Interest</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Principal</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Extra</th>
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
  const status = q('#alt-status');

  function compute() {
    const price = Number(q('#alt-price').value) || 0;
    const down = Number(q('#alt-down').value) || 0;
    const trade = Number(q('#alt-trade').value) || 0;
    const taxPct = Number(q('#alt-tax').value) || 0;
    const fees = Number(q('#alt-fees').value) || 0;
    const apr = Number(q('#alt-apr').value) || 0;
    const term = Number(q('#alt-term').value) || 0;
    const extra = Number(q('#alt-extra').value) || 0;

    if (price <= 0) {
      return { valid: false, message: 'Please enter a car price greater than 0.' };
    }
    if (term <= 0) {
      return { valid: false, message: 'Please enter a loan term greater than 0.' };
    }

    // Taxable amount = price - trade-in (trade-in credit reduces taxable base in most US states)
    const taxableBase = Math.max(price - trade, 0);
    const tax = taxableBase * (taxPct / 100);

    // Amount financed = price - down - trade + tax + fees
    const loanAmount = price - down - trade + tax + fees;
    if (loanAmount <= 0) {
      return { valid: false, message: 'Loan amount after down payment / trade-in must be greater than 0.' };
    }

    const monthlyRate = apr / 100 / 12;
    const months = term;
    let basePayment;
    if (monthlyRate === 0) {
      basePayment = loanAmount / months;
    } else {
      const onePlusRn = Math.pow(1 + monthlyRate, months);
      basePayment = loanAmount * monthlyRate * onePlusRn / (onePlusRn - 1);
    }

    // Amortization with optional extra payment
    let remaining = loanAmount;
    let totalInterest = 0;
    let totalPaid = 0;
    let totalExtra = 0;
    let payoffMonth = months;
    const schedule = [];
    const startDate = new Date();
    startDate.setDate(1);
    for (let m = 1; m <= months; m++) {
      if (remaining <= 0) break;
      const interest = remaining * monthlyRate;
      const principalPart = basePayment - interest;
      const endBalance = Math.max(remaining - principalPart, 0);
      let extraThisMonth = 0;
      if (extra > 0 && endBalance > 0) {
        extraThisMonth = Math.min(extra, endBalance);
      }
      const finalBalance = Math.max(endBalance - extraThisMonth, 0);
      totalInterest += interest;
      totalPaid += basePayment + extraThisMonth;
      totalExtra += extraThisMonth;
      schedule.push({
        month: m,
        payment: basePayment,
        interest,
        principal: principalPart,
        extra: extraThisMonth,
        balance: finalBalance,
        date: new Date(startDate.getFullYear(), startDate.getMonth() + m, 1)
      });
      remaining = finalBalance;
      if (remaining <= 0) {
        payoffMonth = m;
        break;
      }
    }

    const actualMonths = schedule.length;
    const actualTotalPaid = schedule.reduce((s, r) => s + r.payment + r.extra, 0);
    const actualTotalInterest = schedule.reduce((s, r) => s + r.interest, 0);

    // Baseline (no extra) for comparison
    let baseRemaining = loanAmount;
    let baseTotalInterest = 0;
    let baseMonths = months;
    if (monthlyRate === 0) {
      baseTotalInterest = 0;
      baseMonths = months;
    } else {
      const onePlusRn = Math.pow(1 + monthlyRate, months);
      basePayment = loanAmount * monthlyRate * onePlusRn / (onePlusRn - 1);
      for (let m = 1; m <= months; m++) {
        if (baseRemaining <= 0) break;
        const interest = baseRemaining * monthlyRate;
        const principalPart = basePayment - interest;
        const endBalance = Math.max(baseRemaining - principalPart, 0);
        baseTotalInterest += interest;
        baseRemaining = endBalance;
        if (endBalance <= 0) {
          baseMonths = m;
          break;
        }
      }
    }

    const interestSaved = baseTotalInterest - actualTotalInterest;
    const monthsSaved = baseMonths - actualMonths;

    const payoffDate = actualMonths > 0 ? schedule[actualMonths - 1].date : null;

    return {
      valid: true,
      payment: basePayment,
      loan: loanAmount,
      interest: actualTotalInterest,
      total: actualTotalPaid,
      months: actualMonths,
      saved: interestSaved > 0 ? interestSaved : 0,
      monthsSaved: monthsSaved > 0 ? monthsSaved : 0,
      payoff: payoffDate,
      tax,
      loanAfterTrade: price - down - trade,
      schedule,
      message: ''
    };
  }

  function fmtDate(d) {
    if (!d) return '—';
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
  }

  function render(r) {
    if (!r.valid) {
      q('#res-payment').textContent = '$--';
      q('#res-loan').textContent = '$--';
      q('#res-interest').textContent = '$--';
      q('#res-total').textContent = '$--';
      q('#res-saved').textContent = '$--';
      q('#res-months-saved').textContent = '--';
      q('#res-payoff').textContent = '--';
      status.style.color = '#ef4444';
      status.textContent = r.message;
      q('#amort-table').innerHTML = '';
      return;
    }

    q('#res-payment').textContent = money(r.payment);
    q('#res-loan').textContent = money(r.loan);
    q('#res-interest').textContent = money(r.interest);
    q('#res-total').textContent = money(r.total);
    q('#res-saved').textContent = money(r.saved);
    q('#res-months-saved').textContent = r.monthsSaved;
    q('#res-payoff').textContent = fmtDate(r.payoff);

    const taxLine = r.tax > 0 ? ' + sales tax ' + money(r.tax) : '';
    status.style.color = 'var(--badge-text, #065f46)';
    status.textContent =
      'Loan ' + money(r.loanAfterTrade) + taxLine + ' · ' + money(r.payment) + '/mo · total interest ' +
      money(r.interest) + ' · payoff ' + fmtDate(r.payoff) + '.';

    const tbody = q('#amort-table');
    tbody.innerHTML = '';
    for (const row of r.schedule.slice(0, 120)) {
      const tr = document.createElement('tr');
      tr.style.cssText = 'border-bottom:1px solid var(--border-outer);';
      tr.innerHTML =
        '<td style="padding:6px 4px;color:var(--text);">' + row.month + '</td>' +
        '<td style="padding:6px 4px;color:var(--text);text-align:right;">' + money(row.payment) + '</td>' +
        '<td style="padding:6px 4px;color:var(--muted);text-align:right;">' + money(row.interest) + '</td>' +
        '<td style="padding:6px 4px;color:var(--text);text-align:right;">' + money(row.principal) + '</td>' +
        '<td style="padding:6px 4px;color:var(--text);text-align:right;">' + money(row.extra) + '</td>' +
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
    const txt =
      'Auto Loan · Payment: ' + q('#res-payment').textContent +
      ' | Loan: ' + q('#res-loan').textContent +
      ' | Total Interest: ' + q('#res-interest').textContent +
      ' | Total Payable: ' + q('#res-total').textContent;
    navigator.clipboard.writeText(txt).then(() => {
      status.style.color = 'var(--badge-text, #065f46)';
      status.textContent = 'Result copied to clipboard.';
    });
  });

  q('#btn-print').addEventListener('click', () => {
    window.print();
  });

  q('#btn-reset').addEventListener('click', () => {
    q('#alt-price').value = '30000';
    q('#alt-down').value = '6000';
    q('#alt-trade').value = '4000';
    q('#alt-tax').value = '7';
    q('#alt-fees').value = '400';
    q('#alt-apr').value = '6.5';
    q('#alt-term').value = '60';
    q('#alt-extra').value = '0';
    runAll();
    status.textContent = '';
  });

  runAll();
}
