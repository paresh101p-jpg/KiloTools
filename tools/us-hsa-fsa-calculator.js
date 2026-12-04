/*
 * US HSA & FSA Tax-Advantaged Savings Calculator — 100% client-side.
 * Compute HSA contribution limits (2026 IRS: self-only $4,300 / family $8,550 /
 * $1,000 catch-up age 55+), employer match, tax savings from your marginal rate,
 * and multi-year projected balance growth. FSA mode shows the use-it-or-lose-it
 * limit ($3,300 / $660 carryover for 2026). No uploads, no sign-up, everything
 * runs locally in your browser.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

// 2026 IRS HSA contribution limits.
const HSA_LIMIT_SELF = 4300;
const HSA_LIMIT_FAMILY = 8550;
const HSA_CATCHUP = 1000; // age 55+
// 2026 IRS FSA limits.
const FSA_LIMIT = 3300;
const FSA_CARRYOVER = 660;

function money(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);
}

function pct(n) {
  return new Intl.NumberFormat('en-US', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(Number.isFinite(n) ? n : 0);
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- Account type + inputs -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          Account Details
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Account Type</label>
            <select id="hsa-type" style="${selectStyle}">
              <option value="hsa-self">HSA — Self-only</option>
              <option value="hsa-family">HSA — Family</option>
              <option value="fsa">FSA — Flexible Spending Account</option>
            </select>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Your Age</label>
            <input id="hsa-age" type="number" min="0" max="100" value="35" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Your Annual Contribution ($)</label>
            <input id="hsa-contrib" type="number" min="0" step="100" value="3000" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Employer Match / Year ($)</label>
            <input id="hsa-employer" type="number" min="0" step="100" value="500" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Marginal Tax Rate (%)</label>
            <input id="hsa-taxrate" type="number" min="0" max="50" step="0.5" value="22" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Projection Years</label>
            <select id="hsa-years" style="${selectStyle}">
              <option value="1">1 year</option>
              <option value="5" selected>5 years</option>
              <option value="10">10 years</option>
              <option value="20">20 years</option>
            </select>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Expected Annual Return (%)</label>
            <input id="hsa-return" type="number" min="0" max="20" step="0.5" value="5" style="${inputStyle}" />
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
            <div style="font-size:0.8rem;color:var(--muted);">Annual Limit</div>
            <div style="font-size:1.55rem;font-weight:700;color:#ef4444;" id="res-limit">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Tax Savings / Year</div>
            <div style="font-size:1.55rem;font-weight:700;color:#10b981;" id="res-taxsave">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Projected Balance</div>
            <div style="font-size:1.25rem;font-weight:700;" id="res-balance">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Remaining Room</div>
            <div style="font-size:1.55rem;font-weight:700;color:#64748b;" id="res-room">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Catch-up Eligible?</div>
            <div style="font-size:1.25rem;font-weight:700;" id="res-catchup">—</div>
          </div>
        </div>
        <p id="hsa-status" style="font-size:0.8rem;color:var(--muted);margin-top:10px;min-height:1.2em;"></p>
        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:10px;min-width:0;">
          <button id="btn-copy" class="btn-ghost btn-sm">Copy</button>
          <button id="btn-print" class="btn-ghost btn-sm">Print</button>
          <button id="btn-reset" class="btn-ghost btn-sm">Clear</button>
        </div>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#hsa-status');

  function compute() {
    const type = q('#hsa-type').value;
    const age = Number(q('#hsa-age').value) || 0;
    const contrib = Number(q('#hsa-contrib').value) || 0;
    const employer = Number(q('#hsa-employer').value) || 0;
    const taxRate = (Number(q('#hsa-taxrate').value) || 0) / 100;
    const years = Number(q('#hsa-years').value) || 1;
    const ret = (Number(q('#hsa-return').value) || 0) / 100;

    let limit = 0;
    let catchup = false;
    let fsa = false;

    if (type === 'fsa') {
      limit = FSA_LIMIT;
      fsa = true;
    } else {
      limit = type === 'hsa-family' ? HSA_LIMIT_FAMILY : HSA_LIMIT_SELF;
      catchup = age >= 55;
      if (catchup) limit += HSA_CATCHUP;
    }

    const totalContrib = contrib + employer;
    const room = Math.max(0, limit - totalContrib);
    const overLimit = totalContrib > limit;
    const taxSave = Math.min(totalContrib, limit) * taxRate;

    // Projected balance: annual contribution grows at expected return.
    let balance = 0;
    for (let i = 0; i < years; i++) {
      balance = (balance + Math.min(totalContrib, limit)) * (1 + ret);
    }

    return { type, age, contrib, employer, taxRate, years, ret, limit, catchup, fsa, totalContrib, room, overLimit, taxSave, balance };
  }

  function runAll() {
    const r = compute();
    q('#res-limit').textContent = money(r.limit);
    q('#res-taxsave').textContent = money(r.taxSave);
    q('#res-balance').textContent = money(r.balance);
    q('#res-room').textContent = money(r.room);
    q('#res-catchup').textContent = r.catchup ? 'Yes (+$1,000)' : (r.fsa ? 'N/A' : 'No');

    let msg = '';
    if (r.fsa) {
      msg = 'FSA 2026 limit: $3,300 with up to $660 carryover — funds are use-it-or-lose-it.';
    } else if (r.overLimit) {
      msg = 'Over the annual HSA limit — excess contributions may incur penalties.';
    } else if (r.room <= 0) {
      msg = 'At the annual HSA limit — no more tax-advantaged room this year.';
    } else {
      msg = 'HSA limit ' + money(r.limit) + ' (' + (r.type === 'hsa-family' ? 'family' : 'self-only') + (r.catchup ? ' + $1,000 catch-up' : '') + '). You have ' + money(r.room) + ' room left.';
    }
    status.textContent = msg;
  }

  q('#hsa-type').addEventListener('change', runAll);
  container.querySelectorAll('input, select').forEach((inp) => {
    inp.addEventListener('input', runAll);
    inp.addEventListener('change', runAll);
  });

  q('#btn-copy').addEventListener('click', () => {
    const txt = 'HSA/FSA — Limit: ' + q('#res-limit').textContent + ' | Tax Savings: ' + q('#res-taxsave').textContent + ' | Projected Balance: ' + q('#res-balance').textContent;
    navigator.clipboard.writeText(txt).then(() => {
      status.style.color = 'var(--badge-text, #065f46)';
      status.textContent = 'Result copied to clipboard.';
    });
  });

  q('#btn-print').addEventListener('click', () => {
    window.print();
  });

  q('#btn-reset').addEventListener('click', () => {
    q('#hsa-type').value = 'hsa-self';
    q('#hsa-age').value = '35';
    q('#hsa-contrib').value = '3000';
    q('#hsa-employer').value = '500';
    q('#hsa-taxrate').value = '22';
    q('#hsa-years').value = '5';
    q('#hsa-return').value = '5';
    runAll();
    status.textContent = '';
  });

  runAll();
}
