export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <div class="m-inputs" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;width:100%;min-width:0;">
        <label style="font-size:0.84rem;display:flex;flex-direction:column;gap:4px;">
          Home Price ($)
          <input id="m-price" type="number" value="400000" min="10000" step="5000" style="width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);" />
        </label>
        <label style="font-size:0.84rem;display:flex;flex-direction:column;gap:4px;">
          Down Payment ($)
          <input id="m-down" type="number" value="80000" min="0" step="1000" style="width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);" />
        </label>
        <label style="font-size:0.84rem;display:flex;flex-direction:column;gap:4px;">
          Interest Rate (%)
          <input id="m-rate" type="number" value="6.5" min="0.1" max="20" step="0.1" style="width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);" />
        </label>
        <label style="font-size:0.84rem;display:flex;flex-direction:column;gap:4px;">
          Loan Term
          <select id="m-term" style="width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);">
            <option value="360">30 Years</option>
            <option value="240">20 Years</option>
            <option value="180">15 Years</option>
            <option value="120">10 Years</option>
          </select>
        </label>
        <label style="font-size:0.84rem;display:flex;flex-direction:column;gap:4px;">
          Property Tax ($/yr)
          <input id="m-tax" type="number" value="4800" min="0" step="100" style="width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);" />
        </label>
        <label style="font-size:0.84rem;display:flex;flex-direction:column;gap:4px;">
          Home Insurance ($/yr)
          <input id="m-ins" type="number" value="1500" min="0" step="100" style="width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);" />
        </label>
        <label style="font-size:0.84rem;display:flex;flex-direction:column;gap:4px;">
          HOA Fee ($/mo)
          <input id="m-hoa" type="number" value="150" min="0" step="25" style="width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);" />
        </label>
        <label style="font-size:0.84rem;display:flex;flex-direction:column;gap:4px;">
          Extra Monthly ($/mo)
          <input id="m-extra" type="number" value="0" min="0" step="50" style="width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);" />
        </label>
        <label style="font-size:0.84rem;display:flex;flex-direction:column;gap:4px;">
          PMI Rate (%/yr, if <20% down)
          <input id="m-pmi" type="number" value="0.5" min="0" max="5" step="0.1" style="width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);" />
        </label>
      </div>

      <div id="m-summary" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;width:100%;min-width:0;"></div>

      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;width:100%;min-width:0;">
        <button id="m-csv" class="btn-primary" style="min-width:0;">Export Schedule CSV</button>
        <span id="m-note" style="font-size:0.8rem;color:var(--muted);white-space:pre-wrap;"></span>
      </div>

      <div id="m-table-wrap" style="width:100%;min-width:0;overflow:auto;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);max-height:520px;">
        <table id="m-sched" style="width:100%;border-collapse:collapse;min-width:620px;">
          <thead>
            <tr style="position:sticky;top:0;background:var(--surface);z-index:2;">
              <th style="padding:10px 8px;text-align:left;font-size:0.8rem;color:var(--muted);border-bottom:1px solid var(--border-outer);">Month</th>
              <th style="padding:10px 8px;text-align:left;font-size:0.8rem;color:var(--muted);border-bottom:1px solid var(--border-outer);">Date</th>
              <th style="padding:10px 8px;text-align:right;font-size:0.8rem;color:var(--muted);border-bottom:1px solid var(--border-outer);">Payment</th>
              <th style="padding:10px 8px;text-align:right;font-size:0.8rem;color:var(--muted);border-bottom:1px solid var(--border-outer);">Principal</th>
              <th style="padding:10px 8px;text-align:right;font-size:0.8rem;color:var(--muted);border-bottom:1px solid var(--border-outer);">Interest</th>
              <th style="padding:10px 8px;text-align:right;font-size:0.8rem;color:var(--muted);border-bottom:1px solid var(--border-outer);">PMI</th>
              <th style="padding:10px 8px;text-align:right;font-size:0.8rem;color:var(--muted);border-bottom:1px solid var(--border-outer);">Balance</th>
              <th style="padding:10px 8px;text-align:right;font-size:0.8rem;color:var(--muted);border-bottom:1px solid var(--border-outer);">Cum. Interest</th>
            </tr>
          </thead>
          <tbody></tbody>
        </table>
      </div>
    </div>
  `;

  const q = (id) => container.querySelector(`#${id}`);
  const fmt = (n) => '$' + Math.max(0, Math.round(n)).toLocaleString('en-US');
  const fmtDate = (d) => d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

  const calc = () => {
    const price = Math.max(0, Number(q('m-price').value) || 0);
    const down = Math.max(0, Number(q('m-down').value) || 0);
    const principal = Math.max(0, price - down);
    const r = Math.max(0.0001, Number(q('m-rate').value) || 0) / 100 / 12;
    const n = Number(q('m-term').value) || 360;
    const taxMo = Math.max(0, Number(q('m-tax').value) || 0) / 12;
    const insMo = Math.max(0, Number(q('m-ins').value) || 0) / 12;
    const hoaMo = Math.max(0, Number(q('m-hoa').value) || 0);
    const extra = Math.max(0, Number(q('m-extra').value) || 0);
    const pmiRate = Math.max(0, Number(q('m-pmi').value) || 0);
    const pmiEnabled = down < price * 0.2 && principal > 0;
    const pmiThreshold = price * 0.8;

    const pi = principal > 0 ? (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : 0;

    const rows = [];
    let bal = principal;
    let totalInterest = 0, totalPmi = 0, totalPaid = 0;
    let pmiUntilMonth = null;
    let months = 0;
    const start = new Date();
    start.setDate(1);
    while (bal > 0.005 && months < n * 2) {
      months++;
      const interest = bal * r;
      const towardPrincipal = Math.min(bal, pi + extra - interest);
      const pmi = pmiEnabled && bal > pmiThreshold ? principal * pmiRate / 100 / 12 : 0;
      bal -= towardPrincipal;
      if (bal < 0) bal = 0;
      totalInterest += interest;
      totalPmi += pmi;
      totalPaid += pi + taxMo + insMo + hoaMo + pmi;
      if (pmiEnabled && pmiUntilMonth === null && bal <= pmiThreshold) pmiUntilMonth = months;
      const d = new Date(start);
      d.setMonth(start.getMonth() + months - 1);
      rows.push({ m: months, date: fmtDate(d), pay: pi, prin: towardPrincipal, intr: interest, pmi, bal, cumInt: totalInterest });
      if (bal <= 0.005) break;
    }

    const baseTotalInt = pi * n - principal;
    const intSaved = Math.max(0, baseTotalInt - totalInterest);
    const monthsSaved = Math.max(0, n - months);
    const totalMonthsPaid = months;
    const payoffDate = new Date(start);
    payoffDate.setMonth(start.getMonth() + totalMonthsPaid - 1);

    q('m-summary').innerHTML = `
      <div style="padding:12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);"><div style="font-size:0.78rem;color:var(--muted);">Principal &amp; Interest</div><div style="font-size:1.1rem;font-weight:700;">${fmt(pi)}/mo</div></div>
      <div style="padding:12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);"><div style="font-size:0.78rem;color:var(--muted);">Total Monthly Outflow</div><div style="font-size:1.1rem;font-weight:700;">${fmt(pi + taxMo + insMo + hoaMo + (pmiEnabled ? principal * pmiRate / 100 / 12 : 0))}/mo</div></div>
      <div style="padding:12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);"><div style="font-size:0.78rem;color:var(--muted);">Total Interest</div><div style="font-size:1.1rem;font-weight:700;">${fmt(totalInterest)}</div></div>
      <div style="padding:12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);"><div style="font-size:0.78rem;color:var(--muted);">Total Paid (P&amp;I + tax + ins + HOA + PMI)</div><div style="font-size:1rem;font-weight:700;">${fmt(totalPaid)}</div></div>
      <div style="padding:12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);"><div style="font-size:0.78rem;color:var(--muted);">Payoff Date</div><div style="font-size:1.1rem;font-weight:700;">${fmtDate(payoffDate)}</div></div>
      <div style="padding:12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);"><div style="font-size:0.78rem;color:var(--muted);">PMI Total / Drops Off</div><div style="font-size:1rem;font-weight:700;">${fmt(totalPmi)} <span style="font-size:0.78rem;font-weight:400;color:var(--muted);">• ${pmiEnabled ? (pmiUntilMonth ? `mo ${pmiUntilMonth}` : `all ${months} mo`) : 'not required'}</span></div></div>
      <div style="padding:12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);"><div style="font-size:0.78rem;color:var(--muted);">Interest Saved (Extra)</div><div style="font-size:1.1rem;font-weight:700;">${fmt(intSaved)}</div></div>
      <div style="padding:12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);"><div style="font-size:0.78rem;color:var(--muted);">Time Saved</div><div style="font-size:1.1rem;font-weight:700;">${monthsSaved} mo faster</div></div>
    `;

    const tbody = q('m-sched').querySelector('tbody');
    tbody.innerHTML = rows.map((row) => `
      <tr style="border-bottom:1px solid var(--border-outer);">
        <td style="padding:7px 8px;font-size:0.78rem;color:var(--muted);">${row.m}</td>
        <td style="padding:7px 8px;font-size:0.78rem;color:var(--text);">${row.date}</td>
        <td style="padding:7px 8px;text-align:right;font-size:0.78rem;font-variant-numeric:tabular-nums;">${fmt(row.pay)}</td>
        <td style="padding:7px 8px;text-align:right;font-size:0.78rem;font-variant-numeric:tabular-nums;">${fmt(row.prin)}</td>
        <td style="padding:7px 8px;text-align:right;font-size:0.78rem;font-variant-numeric:tabular-nums;">${fmt(row.intr)}</td>
        <td style="padding:7px 8px;text-align:right;font-size:0.78rem;font-variant-numeric:tabular-nums;">${fmt(row.pmi)}</td>
        <td style="padding:7px 8px;text-align:right;font-size:0.78rem;font-weight:600;font-variant-numeric:tabular-nums;">${fmt(row.bal)}</td>
        <td style="padding:7px 8px;text-align:right;font-size:0.78rem;font-variant-numeric:tabular-nums;">${fmt(row.cumInt)}</td>
      </tr>
    `).join('');

    q('m-note').textContent = `Loan: ${fmt(principal)} • ${months} payments • PMI ${pmiEnabled ? 'applies until balance ≤ 80% of home price' : 'not required (20%+ down)'}.`;
  };

  const exportCsv = () => {
    const price = Math.max(0, Number(q('m-price').value) || 0);
    const down = Math.max(0, Number(q('m-down').value) || 0);
    const principal = Math.max(0, price - down);
    const r = Math.max(0.0001, Number(q('m-rate').value) || 0) / 100 / 12;
    const n = Number(q('m-term').value) || 360;
    const extra = Math.max(0, Number(q('m-extra').value) || 0);
    const pmiRate = Math.max(0, Number(q('m-pmi').value) || 0);
    const pmiEnabled = down < price * 0.2 && principal > 0;
    const pmiThreshold = price * 0.8;
    const pi = principal > 0 ? (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : 0;
    let bal = principal;
    let cumInt = 0;
    let lines = ['Month,Date,Payment,Principal,Interest,PMI,Balance,Cumulative Interest'];
    const start = new Date(); start.setDate(1);
    let months = 0;
    while (bal > 0.005 && months < n * 2) {
      months++;
      const interest = bal * r;
      const towardPrincipal = Math.min(bal, pi + extra - interest);
      const pmi = pmiEnabled && bal > pmiThreshold ? principal * pmiRate / 100 / 12 : 0;
      bal = Math.max(0, bal - towardPrincipal);
      cumInt += interest;
      const d = new Date(start); d.setMonth(start.getMonth() + months - 1);
      lines.push(`${months},${d.toISOString().slice(0,10)},${pi.toFixed(2)},${towardPrincipal.toFixed(2)},${interest.toFixed(2)},${pmi.toFixed(2)},${bal.toFixed(2)},${cumInt.toFixed(2)}`);
      if (bal <= 0.005) break;
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'mortgage-amortization-schedule.csv';
    a.click();
  };

  q('m-csv').addEventListener('click', exportCsv);
  container.querySelectorAll('input, select').forEach((el) => el.addEventListener('input', calc));
  calc();
}
