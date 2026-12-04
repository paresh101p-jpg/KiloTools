/*
 * US Student Loan Payoff Calculator — 100% client-side.
 * Calculates standard vs extra-payment payoff timeline, total interest saved,
 * months shaved off, and optional refinance rate comparison.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

function money(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n || 0);
}

function simulateLoan(balance, annualRate, termYears, extraMo) {
  const r = (annualRate / 100) / 12;
  const n = termYears * 12;
  const basePay = r > 0 ? (balance * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : (balance / n);
  let bal = balance;
  let months = 0;
  let totalInterest = 0;
  while (bal > 0.01 && months < 600) {
    const interest = bal * r;
    const pay = Math.min(bal + interest, basePay + extraMo);
    if (pay <= interest && r > 0) break;
    totalInterest += interest;
    bal = bal + interest - pay;
    months++;
  }
  return { basePay, months, totalInterest };
}

export function mount(root) {
  root.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:18px;width:100%;max-width:100%;box-sizing:border-box;">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;width:100%;box-sizing:border-box;">
        <div style="background:var(--surface);border:1px solid var(--border-outer);border-radius:12px;padding:16px;min-width:0;box-sizing:border-box;">
          <h3 style="margin:0 0 12px 0;font-size:1.05rem;">1. Student Loan Details</h3>
          <label style="display:block;font-size:0.85rem;font-weight:600;margin-bottom:10px;">
            Total Loan Balance ($)
            <input id="sl-bal" type="number" min="500" step="500" value="38000" style="${inputStyle}" />
          </label>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">
            <label style="display:block;font-size:0.85rem;font-weight:600;">
              Interest Rate (%)
              <input id="sl-rate" type="number" min="0" max="20" step="0.1" value="6.5" style="${inputStyle}" />
            </label>
            <label style="display:block;font-size:0.85rem;font-weight:600;">
              Loan Term (Years)
              <input id="sl-term" type="number" min="1" max="30" step="1" value="10" style="${inputStyle}" />
            </label>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;">
            <label style="display:block;font-size:0.85rem;font-weight:600;">
              Extra Monthly ($)
              <input id="sl-extra" type="number" min="0" step="25" value="150" style="${inputStyle}" />
            </label>
            <label style="display:block;font-size:0.85rem;font-weight:600;">
              Refinance Rate (%)
              <input id="sl-refi" type="number" min="0" max="20" step="0.1" value="4.9" style="${inputStyle}" />
            </label>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button id="sl-copy" type="button" style="flex:1;min-width:120px;padding:10px 14px;border:none;border-radius:8px;background:var(--accent);color:#fff;font-weight:600;cursor:pointer;">Copy Summary</button>
            <button id="sl-reset" type="button" style="padding:10px 14px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;">Reset</button>
          </div>
          <div id="sl-msg" style="font-size:0.8rem;color:var(--accent);margin-top:8px;min-height:18px;"></div>
        </div>

        <div style="background:var(--surface);border:1px solid var(--border-outer);border-radius:12px;padding:16px;min-width:0;box-sizing:border-box;display:flex;flex-direction:column;gap:12px;">
          <h3 style="margin:0;font-size:1.05rem;">2. Payoff &amp; Savings Summary</h3>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
              <div style="font-size:0.78rem;opacity:0.75;">Interest Saved (Extra Pay)</div>
              <div id="sl-saved" style="font-size:1.35rem;font-weight:800;color:var(--accent);margin-top:4px;">$0</div>
              <div id="sl-time-saved" style="font-size:0.78rem;opacity:0.8;margin-top:2px;">0 mos faster</div>
            </div>
            <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
              <div style="font-size:0.78rem;opacity:0.75;">New Payoff Time</div>
              <div id="sl-new-time" style="font-size:1.35rem;font-weight:800;margin-top:4px;">0 yrs</div>
              <div id="sl-monthly" style="font-size:0.78rem;opacity:0.8;margin-top:2px;">$0/mo total</div>
            </div>
          </div>
          <div id="sl-breakdown" style="display:flex;flex-direction:column;gap:8px;font-size:0.88rem;border-top:1px solid var(--border-outer);padding-top:10px;"></div>
        </div>
      </div>
    </div>
  `;

  const balEl = root.querySelector('#sl-bal');
  const rateEl = root.querySelector('#sl-rate');
  const termEl = root.querySelector('#sl-term');
  const extraEl = root.querySelector('#sl-extra');
  const refiEl = root.querySelector('#sl-refi');
  const msgEl = root.querySelector('#sl-msg');
  let lastSummary = '';

  function fmtMonths(m) {
    const yrs = Math.floor(m / 12);
    const mos = m % 12;
    return yrs > 0 ? `${yrs}y ${mos}m` : `${mos}m`;
  }

  function update() {
    const bal = Math.max(500, Number(balEl.value) || 0);
    const rate = Math.max(0, Number(rateEl.value) || 0);
    const term = Math.max(1, Math.min(30, Number(termEl.value) || 10));
    const extra = Math.max(0, Number(extraEl.value) || 0);
    const refiRate = Math.max(0, Number(refiEl.value) || 0);

    const std = simulateLoan(bal, rate, term, 0);
    const accel = simulateLoan(bal, rate, term, extra);
    const refi = simulateLoan(bal, refiRate, term, extra);

    const intSaved = Math.max(0, std.totalInterest - accel.totalInterest);
    const mosSaved = Math.max(0, std.months - accel.months);
    const refiSaved = Math.max(0, accel.totalInterest - refi.totalInterest);

    root.querySelector('#sl-saved').textContent = money(intSaved);
    root.querySelector('#sl-time-saved').textContent = `${mosSaved} months faster`;
    root.querySelector('#sl-new-time').textContent = fmtMonths(accel.months);
    root.querySelector('#sl-monthly').textContent = `${money(accel.basePay + extra)}/mo total`;

    const rows = [
      ['Required Monthly Payment', money(std.basePay)],
      ['Standard Payoff Time', fmtMonths(std.months)],
      ['Standard Total Interest', money(std.totalInterest)],
      ['Accelerated Total Interest', money(accel.totalInterest)],
      [`Refinance @ ${refiRate}% Interest`, money(refi.totalInterest)],
      ['Extra Savings from Refinance', money(refiSaved)]
    ];

    root.querySelector('#sl-breakdown').innerHTML = rows.map(([l, v]) => `
      <div style="display:flex;justify-content:space-between;gap:8px;">
        <span style="opacity:0.85;">${l}</span>
        <strong style="white-space:nowrap;">${v}</strong>
      </div>
    `).join('');

    lastSummary = `US Student Loan Payoff\nBalance: ${money(bal)} @ ${rate}%\nStandard: ${fmtMonths(std.months)} (${money(std.totalInterest)} interest)\nWith +${money(extra)}/mo: ${fmtMonths(accel.months)} (${money(intSaved)} saved)`;
  }

  [balEl, rateEl, termEl, extraEl, refiEl].forEach((el) => {
    el.addEventListener('input', update);
    el.addEventListener('change', update);
  });

  root.querySelector('#sl-copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(lastSummary);
      msgEl.textContent = 'Summary copied to clipboard!';
      setTimeout(() => { msgEl.textContent = ''; }, 2500);
    } catch {
      msgEl.textContent = 'Copy failed — please copy manually.';
    }
  });

  root.querySelector('#sl-reset').addEventListener('click', () => {
    balEl.value = '38000';
    rateEl.value = '6.5';
    termEl.value = '10';
    extraEl.value = '150';
    refiEl.value = '4.9';
    msgEl.textContent = '';
    update();
  });

  update();
}
