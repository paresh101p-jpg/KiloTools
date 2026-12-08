/*
 * US Student Loan Payoff Calculator — 100% client-side.
 * Standard vs extra/bi-weekly payoff, refinance comparison, IDR (SAVE/PAYE/IBR) estimate,
 * multi-loan consolidation weighted average, and student loan interest tax deduction estimator.
 */

const STYLE_IN = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
const STYLE_BTN = 'padding:10px 14px;border:none;border-radius:8px;background:var(--accent);color:#fff;font-weight:600;cursor:pointer;font-size:0.88rem;';
const STYLE_BTN2 = 'padding:10px 14px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.88rem;';

function money(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(Number(n) || 0);
}
function money2(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(Number(n) || 0);
}
function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }

function simulateLoan(balance, annualRate, termYears, extraMo, biweekly) {
  const r = (annualRate / 100) / 12;
  const n = Math.max(1, Math.round(termYears * 12));
  const basePay = r > 0 ? (balance * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : (balance / n);
  let bal = balance;
  let months = 0;
  let totalInterest = 0;
  // biweekly: 26 half-payments = 13 full payments/year (1 extra per year)
  const monthlyExtra = extraMo + (biweekly ? (basePay / 12) : 0);
  const payment = basePay + monthlyExtra;
  while (bal > 0.01 && months < 1200) {
    const interest = bal * r;
    let pay = payment;
    if (pay <= interest && r > 0) { return { basePay, months: 1200, totalInterest: totalInterest + interest * 1200, payoffCapped: true }; }
    if (pay > bal + interest) pay = bal + interest;
    totalInterest += interest;
    bal = bal + interest - pay;
    months++;
  }
  return { basePay, months, totalInterest, payoffCapped: false };
}

function calcIDR(plan, agi, familySize, balance, rate) {
  // 2024/2025 federal poverty guideline (48 states/DC) approx: 15060 + 5380*(n-1)
  const poverty = 15060 + 5380 * Math.max(1, familySize - 1);
  let discretionary = 0;
  let pct = 0.10;
  if (plan === 'SAVE') { discretionary = Math.max(0, agi - 2.25 * poverty); pct = 0.10; } // simplified undergrad
  if (plan === 'PAYE') { discretionary = Math.max(0, agi - 1.5 * poverty); pct = 0.10; }
  if (plan === 'IBR')  { discretionary = Math.max(0, agi - 1.5 * poverty); pct = 0.10; } // new borrower
  const monthly = (discretionary * pct) / 12;
  // estimate forgiveness horizon (simplified): SAVE 20/25, PAYE/IBR 20
  const forgiveYears = plan === 'SAVE' ? 20 : 20;
  const r = (rate / 100) / 12;
  let bal = balance;
  let totalPaid = 0;
  let months = 0;
  const maxMonths = forgiveYears * 12;
  // if payment doesn't cover interest, SAVE subsidizes unpaid interest
  while (bal > 0.01 && months < maxMonths) {
    const interest = bal * r;
    let pay = monthly;
    if (plan === 'SAVE') {
      const unpaidInterest = Math.max(0, interest - pay);
      // subsidy covers all unpaid interest on subsidized/unsubsidized under SAVE
      bal = Math.max(0, bal + (interest - unpaidInterest) - pay);
      totalPaid += Math.min(pay, bal + pay);
    } else {
      if (pay < interest) { bal = bal + (interest - pay); } // interest accrues (simplified, no IBR capitalization model)
      else { bal = Math.max(0, bal + interest - pay); }
      totalPaid += pay;
    }
    months++;
    if (pay <= 0 && plan !== 'SAVE') { months = maxMonths; break; }
  }
  const forgiven = Math.max(0, bal);
  return { monthly, totalPaid: totalPaid + 0, forgiven, months, discretionary, poverty };
}

function calcTaxDeduction(balance, rate, agi, filingStatus) {
  // estimate first-year interest paid (roughly balance*rate, capped by actual)
  const annualInterest = balance * (rate / 100);
  const maxDeduction = 2500;
  // phaseout 2024-ish (approx, user-adjustable reality) — use common 2024 numbers
  let start = 80000, end = 95000;
  if (filingStatus === 'married') { start = 165000; end = 195000; }
  else { start = 80000; end = 95000; } // single/hoh/mfs (mfs generally not eligible but we show 0)
  if (filingStatus === 'mfs') return { eligibleInterest: Math.min(annualInterest, maxDeduction), deduction: 0, phaseout: 1, note: 'Married Filing Separately is generally not eligible.' };
  let phaseout = 0;
  if (agi <= start) phaseout = 0;
  else if (agi >= end) phaseout = 1;
  else phaseout = (agi - start) / (end - start);
  const eligibleInterest = Math.min(annualInterest, maxDeduction);
  const deduction = Math.max(0, eligibleInterest * (1 - phaseout));
  return { eligibleInterest, deduction, phaseout, note: '' };
}

function fmtMonths(m) {
  if (!isFinite(m) || m >= 1200) return '30+ yrs';
  const yrs = Math.floor(m / 12);
  const mos = Math.round(m % 12);
  if (yrs <= 0) return `${mos} mo`;
  if (mos === 0) return `${yrs} yr`;
  return `${yrs} yr ${mos} mo`;
}

export function mount(root) {
  root.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:18px;width:100%;max-width:100%;box-sizing:border-box;">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;width:100%;box-sizing:border-box;">
        <div style="background:var(--surface);border:1px solid var(--border-outer);border-radius:12px;padding:16px;min-width:0;box-sizing:border-box;">
          <h3 style="margin:0 0 12px 0;font-size:1.05rem;">1. Loan & Payoff Inputs</h3>
          <label style="display:block;font-size:0.85rem;font-weight:600;margin-bottom:10px;">Total Loan Balance ($)
            <input id="sl-bal" type="number" min="500" step="500" value="38000" style="${STYLE_IN}" />
          </label>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">
            <label style="display:block;font-size:0.85rem;font-weight:600;">Interest Rate (%)
              <input id="sl-rate" type="number" min="0" max="20" step="0.1" value="6.5" style="${STYLE_IN}" />
            </label>
            <label style="display:block;font-size:0.85rem;font-weight:600;">Loan Term (Years)
              <input id="sl-term" type="number" min="1" max="30" step="1" value="10" style="${STYLE_IN}" />
            </label>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">
            <label style="display:block;font-size:0.85rem;font-weight:600;">Extra Monthly ($)
              <input id="sl-extra" type="number" min="0" step="25" value="150" style="${STYLE_IN}" />
            </label>
            <label style="display:block;font-size:0.85rem;font-weight:600;">Refinance Rate (%)
              <input id="sl-refi" type="number" min="0" max="20" step="0.1" value="4.9" style="${STYLE_IN}" />
            </label>
          </div>
          <label style="display:flex;align-items:center;gap:10px;font-size:0.88rem;font-weight:600;margin-bottom:12px;cursor:pointer;">
            <input id="sl-biweekly" type="checkbox" style="width:18px;height:18px;accent-color:var(--accent);" />
            Bi-weekly payments (1 extra payment/year)
          </label>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button id="sl-copy" type="button" style="${STYLE_BTN};flex:1;min-width:120px;">Copy Summary</button>
            <button id="sl-copy-link" type="button" style="${STYLE_BTN2};">Copy Link</button>
            <button id="sl-reset" type="button" style="${STYLE_BTN2};">Reset</button>
          </div>
          <div id="sl-msg" style="font-size:0.8rem;color:var(--accent);margin-top:8px;min-height:18px;"></div>
        </div>

        <div style="background:var(--surface);border:1px solid var(--border-outer);border-radius:12px;padding:16px;min-width:0;box-sizing:border-box;display:flex;flex-direction:column;gap:12px;">
          <h3 style="margin:0;font-size:1.05rem;">2. Payoff &amp; Savings Summary</h3>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
              <div style="font-size:0.78rem;opacity:0.75;">Interest Saved</div>
              <div id="sl-saved" style="font-size:1.35rem;font-weight:800;color:var(--accent);margin-top:4px;">$0</div>
              <div id="sl-time-saved" style="font-size:0.78rem;opacity:0.8;margin-top:2px;">0 months faster</div>
            </div>
            <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
              <div style="font-size:0.78rem;opacity:0.75;">New Payoff Time</div>
              <div id="sl-new-time" style="font-size:1.35rem;font-weight:800;margin-top:4px;">0 yr</div>
              <div id="sl-monthly" style="font-size:0.78rem;opacity:0.8;margin-top:2px;">$0/mo total</div>
            </div>
          </div>
          <div id="sl-breakdown" style="display:flex;flex-direction:column;gap:8px;font-size:0.88rem;border-top:1px solid var(--border-outer);padding-top:10px;"></div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;width:100%;box-sizing:border-box;">
        <div style="background:var(--surface);border:1px solid var(--border-outer);border-radius:12px;padding:16px;min-width:0;box-sizing:border-box;">
          <h3 style="margin:0 0 10px 0;font-size:1.05rem;">3. IDR Plan Comparison (SAVE / PAYE / IBR)</h3>
          <p style="margin:0 0 10px 0;font-size:0.8rem;opacity:0.8;">Estimate federal Income-Driven Repayment plans. Simplified for planning only (not official servicer results).</p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">
            <label style="display:block;font-size:0.85rem;font-weight:600;">Annual Income (AGI $)
              <input id="sl-agi" type="number" min="0" step="1000" value="65000" style="${STYLE_IN}" />
            </label>
            <label style="display:block;font-size:0.85rem;font-weight:600;">Family Size
              <input id="sl-family" type="number" min="1" max="12" step="1" value="1" style="${STYLE_IN}" />
            </label>
          </div>
          <div style="overflow:auto;">
            <table style="width:100%;border-collapse:collapse;font-size:0.82rem;min-width:260px;">
              <thead><tr style="text-align:left;border-bottom:1px solid var(--border-outer);">
                <th style="padding:8px 4px;">Plan</th><th style="padding:8px 4px;">Est. Monthly</th><th style="padding:8px 4px;">Forgiven (est.)</th>
              </tr></thead>
              <tbody id="sl-idr-body"></tbody>
            </table>
          </div>
          <div id="sl-idr-note" style="font-size:0.75rem;opacity:0.75;margin-top:8px;"></div>
        </div>

        <div style="background:var(--surface);border:1px solid var(--border-outer);border-radius:12px;padding:16px;min-width:0;box-sizing:border-box;">
          <h3 style="margin:0 0 10px 0;font-size:1.05rem;">4. Tax Deduction Estimator</h3>
          <p style="margin:0 0 10px 0;font-size:0.8rem;opacity:0.8;">Estimates student loan interest deduction (max $2,500/year) with income phaseout.</p>
          <label style="display:block;font-size:0.85rem;font-weight:600;margin-bottom:10px;">Filing Status
            <select id="sl-filing" style="${STYLE_IN}">
              <option value="single">Single / Head of Household</option>
              <option value="married">Married Filing Jointly</option>
              <option value="mfs">Married Filing Separately</option>
            </select>
          </label>
          <div id="sl-tax" style="display:flex;flex-direction:column;gap:8px;font-size:0.88rem;"></div>
        </div>
      </div>

      <div style="background:var(--surface);border:1px solid var(--border-outer);border-radius:12px;padding:16px;min-width:0;box-sizing:border-box;">
        <div style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:10px;">
          <div>
            <h3 style="margin:0;font-size:1.05rem;">5. Loan Consolidation (Weighted Average Rate)</h3>
            <p style="margin:4px 0 0 0;font-size:0.8rem;opacity:0.8;">Combine multiple loans to see one weighted-average rate and total balance.</p>
          </div>
          <button id="sl-add-loan" type="button" style="${STYLE_BTN2};">+ Add Loan</button>
        </div>
        <div style="overflow:auto;">
          <table style="width:100%;border-collapse:collapse;font-size:0.82rem;min-width:320px;">
            <thead><tr style="text-align:left;border-bottom:1px solid var(--border-outer);">
              <th style="padding:8px 4px;">Loan</th><th style="padding:8px 4px;">Balance ($)</th><th style="padding:8px 4px;">Rate (%)</th><th style="padding:8px 4px;">Action</th>
            </tr></thead>
            <tbody id="sl-cons-body"></tbody>
          </table>
        </div>
        <div id="sl-cons-result" style="margin-top:12px;display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;"></div>
      </div>

      <div style="font-size:0.78rem;opacity:0.72;line-height:1.5;">
        Estimates only. IDR rules, poverty guidelines, and tax phaseouts change; confirm with your loan servicer or a tax professional. All calculations run locally in your browser.
      </div>
    </div>
  `;

  const $ = (id) => root.querySelector('#' + id);
  const balEl = $('sl-bal');
  const rateEl = $('sl-rate');
  const termEl = $('sl-term');
  const extraEl = $('sl-extra');
  const refiEl = $('sl-refi');
  const biweeklyEl = $('sl-biweekly');
  const agiEl = $('sl-agi');
  const familyEl = $('sl-family');
  const filingEl = $('sl-filing');
  const msgEl = $('sl-msg');

  let loans = [
    { name: 'Loan A', balance: 20000, rate: 6.5 },
    { name: 'Loan B', balance: 18000, rate: 5.0 }
  ];
  let lastSummary = '';

  function loadFromUrl() {
    try {
      const h = new URLSearchParams(location.hash.replace(/^#/, ''));
      if (h.get('tool') !== 'us-student-loan-payoff-calculator') return;
      if (h.has('bal')) balEl.value = h.get('bal');
      if (h.has('rate')) rateEl.value = h.get('rate');
      if (h.has('term')) termEl.value = h.get('term');
      if (h.has('extra')) extraEl.value = h.get('extra');
      if (h.has('refi')) refiEl.value = h.get('refi');
      if (h.has('bi')) biweeklyEl.checked = h.get('bi') === '1';
      if (h.has('agi')) agiEl.value = h.get('agi');
      if (h.has('fam')) familyEl.value = h.get('fam');
      if (h.has('filing')) filingEl.value = h.get('filing');
    } catch {}
  }

  function shareUrl() {
    const p = new URLSearchParams();
    p.set('tool', 'us-student-loan-payoff-calculator');
    p.set('bal', String(balEl.value || ''));
    p.set('rate', String(rateEl.value || ''));
    p.set('term', String(termEl.value || ''));
    p.set('extra', String(extraEl.value || ''));
    p.set('refi', String(refiEl.value || ''));
    p.set('bi', biweeklyEl.checked ? '1' : '0');
    p.set('agi', String(agiEl.value || ''));
    p.set('fam', String(familyEl.value || ''));
    p.set('filing', String(filingEl.value || 'single'));
    return location.origin + location.pathname + '#' + p.toString();
  }

  function renderConsolidation() {
    const body = $('sl-cons-body');
    body.innerHTML = '';
    loans.forEach((loan, idx) => {
      const tr = document.createElement('tr');
      tr.style.borderBottom = '1px solid var(--border-outer)';
      const tdName = document.createElement('td'); tdName.style.padding = '6px 4px';
      const nameIn = document.createElement('input'); nameIn.value = loan.name; nameIn.style.cssText = STYLE_IN + 'margin-top:0;min-width:90px;';
      nameIn.addEventListener('input', () => { loans[idx].name = nameIn.value; update(); });
      tdName.appendChild(nameIn);
      const tdBal = document.createElement('td'); tdBal.style.padding = '6px 4px';
      const balIn = document.createElement('input'); balIn.type='number'; balIn.min='0'; balIn.step='500'; balIn.value=String(loan.balance); balIn.style.cssText = STYLE_IN + 'margin-top:0;min-width:90px;';
      balIn.addEventListener('input', () => { loans[idx].balance = Number(balIn.value)||0; update(); });
      tdBal.appendChild(balIn);
      const tdRate = document.createElement('td'); tdRate.style.padding='6px 4px';
      const rateIn = document.createElement('input'); rateIn.type='number'; rateIn.min='0'; rateIn.max='30'; rateIn.step='0.1'; rateIn.value=String(loan.rate); rateIn.style.cssText = STYLE_IN + 'margin-top:0;min-width:80px;';
      rateIn.addEventListener('input', () => { loans[idx].rate = Number(rateIn.value)||0; update(); });
      tdRate.appendChild(rateIn);
      const tdAct = document.createElement('td'); tdAct.style.padding='6px 4px';
      const del = document.createElement('button'); del.type='button'; del.textContent='Remove'; del.style.cssText = STYLE_BTN2 + 'padding:8px 10px;font-size:0.78rem;';
      del.addEventListener('click', () => { loans = loans.filter((_,i)=>i!==idx); if(!loans.length) loans=[{name:'Loan A',balance:0,rate:0}]; renderConsolidation(); update(); });
      tdAct.appendChild(del);
      tr.append(tdName, tdBal, tdRate, tdAct);
      body.appendChild(tr);
    });
  }

  function update() {
    const bal = clamp(Number(balEl.value) || 0, 0, 10000000);
    const rate = clamp(Number(rateEl.value) || 0, 0, 30);
    const term = clamp(Number(termEl.value) || 10, 1, 40);
    const extra = clamp(Number(extraEl.value) || 0, 0, 100000);
    const refiRate = clamp(Number(refiEl.value) || 0, 0, 30);
    const biweekly = biweeklyEl.checked;
    const agi = clamp(Number(agiEl.value) || 0, 0, 10000000);
    const family = clamp(Math.round(Number(familyEl.value) || 1), 1, 12);
    const filing = filingEl.value || 'single';

    const std = simulateLoan(bal, rate, term, 0, false);
    const accel = simulateLoan(bal, rate, term, extra, biweekly);
    const refi = simulateLoan(bal, refiRate, term, extra, biweekly);

    const intSaved = Math.max(0, std.totalInterest - accel.totalInterest);
    const mosSaved = Math.max(0, std.months - accel.months);
    const refiSaved = Math.max(0, accel.totalInterest - refi.totalInterest);

    $('sl-saved').textContent = money(intSaved);
    $('sl-time-saved').textContent = `${mosSaved} months faster`;
    $('sl-new-time').textContent = fmtMonths(accel.months);
    $('sl-monthly').textContent = `${money2(accel.basePay + extra + (biweekly ? accel.basePay/12 : 0))}/mo equivalent`;

    const rows = [
      ['Standard Monthly Payment', money2(std.basePay)],
      ['Standard Payoff Time', fmtMonths(std.months)],
      ['Standard Total Interest', money(std.totalInterest)],
      ['Accelerated Total Interest', money(accel.totalInterest)],
      ['Bi-weekly Mode', biweekly ? 'On (≈13 payments/year)' : 'Off'],
      [`Refinance @ ${refiRate}% Total Interest`, money(refi.totalInterest)],
      ['Extra Savings from Refinance', money(refiSaved)]
    ];
    $('sl-breakdown').innerHTML = rows.map(([l,v]) => `<div style="display:flex;justify-content:space-between;gap:8px;"><span style="opacity:0.85;">${l}</span><strong style="white-space:nowrap;text-align:right;">${v}</strong></div>`).join('');

    // IDR
    const plans = ['SAVE','PAYE','IBR'];
    const idrBody = $('sl-idr-body');
    idrBody.innerHTML = '';
    const idrResults = {};
    plans.forEach(plan => {
      const r = calcIDR(plan, agi, family, bal, rate);
      idrResults[plan]=r;
      const tr = document.createElement('tr');
      tr.style.borderBottom = '1px solid var(--border-outer)';
      [plan, money2(r.monthly) + '/mo', r.forgiven > 0 ? money(r.forgiven) : '$0'].forEach((txt) => {
        const td=document.createElement('td'); td.style.padding='8px 4px'; td.textContent=txt; tr.appendChild(td);
      });
      idrBody.appendChild(tr);
    });
    const pov = 15060 + 5380 * Math.max(1, family - 1);
    $('sl-idr-note').textContent = `Estimated using 2024 poverty guideline (48 states/DC): ${money(pov)} for family size ${family}. SAVE uses 225% poverty line; PAYE/IBR use 150%. Actual servicer results vary.`;

    // tax deduction
    const tax = calcTaxDeduction(bal, rate, agi, filing);
    const taxEl = $('sl-tax');
    const taxRows = [
      ['Estimated 1st-year interest', money2(Math.min(bal*(rate/100), bal*(rate/100)))],
      ['Eligible interest (max $2,500)', money2(tax.eligibleInterest)],
      ['Income phaseout applied', (tax.phaseout*100).toFixed(0) + '%'],
      ['Estimated deduction', money2(tax.deduction)]
    ];
    taxEl.innerHTML = taxRows.map(([l,v]) => `<div style="display:flex;justify-content:space-between;gap:8px;"><span style="opacity:0.85;">${l}</span><strong style="text-align:right;">${v}</strong></div>`).join('') + (tax.note ? `<div style="font-size:0.78rem;opacity:0.75;">${tax.note}</div>` : `<div style="font-size:0.75rem;opacity:0.72;">Phaseout (approx.): Single/HOH $80k–$95k AGI, MFJ $165k–$195k. MFS generally ineligible.</div>`);

    // consolidation
    const totalBal = loans.reduce((s,l)=>s + (Number(l.balance)||0), 0);
    const weighted = totalBal > 0 ? loans.reduce((s,l)=>s + (Number(l.balance)||0)*(Number(l.rate)||0), 0) / totalBal : 0;
    const rounded = Math.min(30, Math.ceil(weighted * 8) / 8); // federal rounds up to 1/8%
    const cons = $('sl-cons-result');
    const cards = [
      ['Combined Balance', money(totalBal)],
      ['Weighted Avg Rate', weighted.toFixed(3) + '%'],
      ['Federal Consolidation Rate (rounded up 1/8%)', rounded.toFixed(3) + '%']
    ];
    cons.innerHTML = cards.map(([l,v]) => `<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:10px;"><div style="font-size:0.75rem;opacity:0.75;">${l}</div><div style="font-size:1.05rem;font-weight:800;margin-top:4px;">${v}</div></div>`).join('');

    lastSummary = `US Student Loan Payoff\nBalance: ${money(bal)} @ ${rate}% | Term: ${term}y | Extra: ${money(extra)}/mo | Bi-weekly: ${biweekly?'On':'Off'}\nStandard: ${fmtMonths(std.months)} (${money(std.totalInterest)} interest)\nAccelerated: ${fmtMonths(accel.months)} (${money(accel.totalInterest)} interest, ${money(intSaved)} saved)\nRefinance @ ${refiRate}%: ${money(refi.totalInterest)} interest (extra ${money(refiSaved)} saved)\nIDR (AGI ${money(agi)}, family ${family}): SAVE ${money2(idrResults.SAVE.monthly)}/mo, PAYE ${money2(idrResults.PAYE.monthly)}/mo, IBR ${money2(idrResults.IBR.monthly)}/mo\nTax deduction est.: ${money2(tax.deduction)} (phaseout ${(tax.phaseout*100).toFixed(0)}%)\nConsolidation: ${money(totalBal)} @ weighted ${weighted.toFixed(3)}% (federal rounded ${rounded.toFixed(3)}%)`;
  }

  [balEl, rateEl, termEl, extraEl, refiEl, biweeklyEl, agiEl, familyEl, filingEl].forEach(el => {
    el.addEventListener('input', update);
    el.addEventListener('change', update);
  });

  $('sl-copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(lastSummary); msgEl.textContent = 'Summary copied!'; }
    catch { msgEl.textContent = 'Copy failed — please copy manually.'; }
    setTimeout(() => { msgEl.textContent = ''; }, 2500);
  });
  $('sl-copy-link').addEventListener('click', async () => {
    const url = shareUrl();
    try { await navigator.clipboard.writeText(url); msgEl.textContent = 'Shareable link copied!'; }
    catch { msgEl.textContent = url; }
    setTimeout(() => { if (msgEl.textContent === 'Shareable link copied!') msgEl.textContent = ''; }, 2500);
  });
  $('sl-reset').addEventListener('click', () => {
    balEl.value='38000'; rateEl.value='6.5'; termEl.value='10'; extraEl.value='150'; refiEl.value='4.9'; biweeklyEl.checked=false;
    agiEl.value='65000'; familyEl.value='1'; filingEl.value='single';
    loans = [{name:'Loan A',balance:20000,rate:6.5},{name:'Loan B',balance:18000,rate:5.0}];
    renderConsolidation(); msgEl.textContent=''; update();
  });
  $('sl-add-loan').addEventListener('click', () => { loans.push({name:`Loan ${String.fromCharCode(65+loans.length)}`, balance:10000, rate:5.5}); renderConsolidation(); update(); });

  loadFromUrl();
  renderConsolidation();
  update();
}
