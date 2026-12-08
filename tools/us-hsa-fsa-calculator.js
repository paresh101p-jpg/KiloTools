/*
 * US HSA & FSA Savings Calculator — 100% client-side.
 * Compute HSA contribution limits (2026 IRS: self-only $4,300 / family $8,550 /
 * $1,000 catch-up age 55+), employer match, triple-tax savings (federal + FICA +
 * state), FSA grace period vs run-out rules, QME category spend checklist,
 * HDHP deductible/OOP comparison, couples catch-up split, and multi-year
 * projected balance growth. FSA mode shows the use-it-or-lose-it limit
 * ($3,300 / $660 carryover for 2026). No uploads, no sign-up, everything
 * runs locally in your browser.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const btnStyle = 'padding:7px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.82rem;cursor:pointer;';
const chipStyle = 'padding:5px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.78rem;cursor:pointer;white-space:nowrap;';

// 2026 IRS HSA contribution limits.
const HSA_LIMIT_SELF = 4300;
const HSA_LIMIT_FAMILY = 8550;
const HSA_CATCHUP = 1000; // age 55+
// 2026 IRS FSA limits.
const FSA_LIMIT = 3300;
const FSA_CARRYOVER = 660;
// Payroll (FICA) tax on HSA contributions avoided via pre-roll payroll deduction.
const FICA_RATE = 0.0765;

const QME_CATEGORIES = [
  { id: 'dental', label: 'Dental (cleanings, fillings, braces)', est: 400 },
  { id: 'vision', label: 'Vision (exams, glasses, contacts)', est: 250 },
  { id: 'otc', label: 'Over-the-counter drugs & medicines', est: 150 },
  { id: 'copays', label: 'Doctor & specialist copays', est: 300 },
  { id: 'prescriptions', label: 'Prescription medications', est: 250 },
];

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
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Spouse also 55+? (couples catch-up)</label>
            <select id="hsa-spouse-catchup" style="${selectStyle}">
              <option value="no">No</option>
              <option value="yes">Yes — +$1,000 catch-up</option>
            </select>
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
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Marginal Federal Tax Rate (%)</label>
            <input id="hsa-fedtax" type="number" min="0" max="50" step="0.5" value="22" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">State Tax Rate (%)</label>
            <input id="hsa-statetax" type="number" min="0" max="15" step="0.5" value="5" style="${inputStyle}" />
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
          <div id="hsa-fsa-row" style="display:none;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">FSA Policy</label>
            <select id="hsa-fsa-policy" style="${selectStyle}">
              <option value="carryover">Carryover (up to $660 into next year)</option>
              <option value="grace">Grace Period (2.5 extra months to spend)</option>
              <option value="use-it">Use-It-Or-Lose-It</option>
            </select>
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

        <h4 style="margin:16px 0 8px;font-size:0.95rem;">Triple-Tax Advantage Breakdown (per year)</h4>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;margin-bottom:14px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;">
            <div style="font-size:0.78rem;color:var(--muted);">Federal Income Tax</div>
            <div style="font-size:1.3rem;font-weight:700;color:#ef4444;" id="res-fed">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;">
            <div style="font-size:0.78rem;color:var(--muted);">FICA Payroll Tax (7.65%)</div>
            <div style="font-size:1.3rem;font-weight:700;color:#ef4444;" id="res-fica">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;">
            <div style="font-size:0.78rem;color:var(--muted);">State Income Tax</div>
            <div style="font-size:1.3rem;font-weight:700;color:#b45309;" id="res-state">$0</div>
          </div>
        </div>

        <p id="hsa-status" style="font-size:0.8rem;color:var(--muted);margin-top:10px;min-height:1.2em;"></p>
        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:10px;min-width:0;">
          <button id="btn-copy" class="btn-ghost btn-sm">Copy</button>
          <button id="btn-print" class="btn-ghost btn-sm">Print</button>
          <button id="btn-reset" class="btn-ghost btn-sm">Clear</button>
        </div>
      </section>

      <!-- HDHP vs traditional plan comparison -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;">HDHP Deductible & OOP Comparison</h3>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Monthly Premium ($)</label>
            <input id="hsa-premium" type="number" min="0" step="10" value="250" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Annual Deductible ($)</label>
            <input id="hsa-deductible" type="number" min="0" step="100" value="1600" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Max Out-of-Pocket ($)</label>
            <input id="hsa-oopmax" type="number" min="0" step="100" value="8050" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Expected Annual Medical Spend ($)</label>
            <input id="hsa-medspend" type="number" min="0" step="100" value="1000" style="${inputStyle}" />
          </div>
        </div>
        <div style="margin-top:10px;background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;min-width:0;">
          <div style="font-size:0.78rem;color:var(--muted);margin-bottom:6px;">Estimated Net Annual Cost</div>
          <div id="res-hdhp-net" style="font-size:1.3rem;font-weight:700;color:#ef4444;">$0</div>
        </div>
      </section>

      <!-- Qualified medical expenses checklist -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;">Qualified Medical Expenses (QME) Estimate</h3>
        </div>
        <div id="hsa-qme-wrap" style="display:flex;flex-wrap:wrap;gap:8px;min-width:0;"></div>
        <div style="margin-top:10px;background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;min-width:0;">
          <div style="font-size:0.78rem;color:var(--muted);margin-bottom:6px;">Estimated Eligible Annual Spend</div>
          <div id="res-qme-total" style="font-size:1.3rem;font-weight:700;color:#10b981;">$0</div>
        </div>
      </section>

      <!-- Share Result -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;">Share Result</h3>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;min-width:0;">
          <input id="hsa-link" type="text" style="flex:1;min-width:0;padding:8px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.82rem;box-sizing:border-box;" readonly />
          <button id="hsa-copy-link" type="button" style="${btnStyle}">Copy Result Link</button>
          <button id="hsa-embed" type="button" style="${btnStyle}">&lt;/&gt; Embed</button>
        </div>
        <textarea id="hsa-embed-code" style="display:none;width:100%;min-width:0;padding:10px;margin-top:8px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.78rem;box-sizing:border-box;"></textarea>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#hsa-status');

  const fsaRow = q('#hsa-fsa-row');
  q('#hsa-type').addEventListener('change', () => {
    const isFSA = q('#hsa-type').value === 'fsa';
    fsaRow.style.display = isFSA ? 'block' : 'none';
    runAll();
  });

  function compute() {
    const type = q('#hsa-type').value;
    const age = Number(q('#hsa-age').value) || 0;
    const spouseCatchup = q('#hsa-spouse-catchup').value === 'yes';
    const contrib = Number(q('#hsa-contrib').value) || 0;
    const employer = Number(q('#hsa-employer').value) || 0;
    const fedRate = (Number(q('#hsa-fedtax').value) || 0) / 100;
    const stateRate = (Number(q('#hsa-statetax').value) || 0) / 100;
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
      if (spouseCatchup) limit += HSA_CATCHUP;
    }

    const totalContrib = contrib + employer;
    const room = Math.max(0, limit - totalContrib);
    const overLimit = totalContrib > limit;
    const deductible = Math.min(totalContrib, limit);
    const fedSave = deductible * fedRate;
    const ficaSave = deductible * FICA_RATE;
    const stateSave = deductible * stateRate;
    const taxSave = fedSave + ficaSave + stateSave;

    // Projected balance: annual contribution grows at expected return.
    let balance = 0;
    for (let i = 0; i < years; i++) {
      balance = (balance + deductible) * (1 + ret);
    }

    // HDHP net annual cost: premiums + expected out-of-pocket, capped at OOP max.
    const premium = Number(q('#hsa-premium').value) || 0;
    const deductiblePlan = Number(q('#hsa-deductible').value) || 0;
    const oopMax = Number(q('#hsa-oopmax').value) || 0;
    const medSpend = Number(q('#hsa-medspend').value) || 0;
    const outOfPocket = Math.min(medSpend, oopMax);
    const hdhpNet = premium * 12 + outOfPocket;

    // QME checklist total
    let qmeTotal = 0;
    q('#hsa-qme-wrap').querySelectorAll('.hsa-qme-chip.active').forEach((chip) => {
      qmeTotal += Number(chip.dataset.est) || 0;
    });

    return { type, age, spouseCatchup, contrib, employer, fedRate, stateRate, years, ret, limit, catchup, fsa, totalContrib, room, overLimit, deductible, fedSave, ficaSave, stateSave, taxSave, balance, premium, deductiblePlan, oopMax, medSpend, outOfPocket, hdhpNet, qmeTotal };
  }

  function renderQME() {
    const wrap = q('#hsa-qme-wrap');
    wrap.innerHTML = '';
    QME_CATEGORIES.forEach((cat) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'hsa-qme-chip active';
      chip.dataset.est = cat.est;
      chip.textContent = `${cat.label} ~${money(cat.est)}/yr`;
      chip.style.cssText = chipStyle;
      chip.addEventListener('click', () => {
        chip.classList.toggle('active');
        runAll();
      });
      wrap.appendChild(chip);
    });
  }

  function runAll() {
    const r = compute();
    q('#res-limit').textContent = money(r.limit);
    q('#res-taxsave').textContent = money(r.taxSave);
    q('#res-balance').textContent = money(r.balance);
    q('#res-room').textContent = money(r.room);
    q('#res-catchup').textContent = r.fsa ? 'N/A' : (r.catchup || r.spouseCatchup ? 'Yes (+$1,000 each 55+)' : 'No');
    q('#res-fed').textContent = money(r.fedSave);
    q('#res-fica').textContent = money(r.ficaSave);
    q('#res-state').textContent = money(r.stateSave);
    q('#res-hdhp-net').textContent = money(r.hdhpNet);
    q('#res-qme-total').textContent = money(r.qmeTotal);

    let msg = '';
    if (r.fsa) {
      const policy = q('#hsa-fsa-policy').value;
      const policyText = policy === 'carryover' ? 'with up to $660 carryover' : policy === 'grace' ? 'with a 2.5-month grace period' : 'use-it-or-lose-it';
      msg = 'FSA 2026 limit: $3,300 ' + policyText + '.';
    } else if (r.overLimit) {
      msg = 'Over the annual HSA limit — excess contributions may incur penalties.';
    } else if (r.room <= 0) {
      msg = 'At the annual HSA limit — no more tax-advantaged room this year.';
    } else {
      const who = r.type === 'hsa-family' ? 'family' : 'self-only';
      msg = 'HSA limit ' + money(r.limit) + ' (' + who + (r.catchup ? ' + $1,000 catch-up' : '') + (r.spouseCatchup ? ' + spouse $1,000 catch-up' : '') + '). You have ' + money(r.room) + ' room left.';
    }
    status.textContent = msg;
  }

  q('#hsa-type').addEventListener('change', () => { renderQME(); runAll(); });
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
    q('#hsa-spouse-catchup').value = 'no';
    q('#hsa-contrib').value = '3000';
    q('#hsa-employer').value = '500';
    q('#hsa-fedtax').value = '22';
    q('#hsa-statetax').value = '5';
    q('#hsa-years').value = '5';
    q('#hsa-return').value = '5';
    q('#hsa-premium').value = '250';
    q('#hsa-deductible').value = '1600';
    q('#hsa-oopmax').value = '8050';
    q('#hsa-medspend').value = '1000';
    renderQME();
    runAll();
    status.textContent = '';
  });

  // Share Result
  q('#hsa-copy-link').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(q('#hsa-link').value);
      const btn = q('#hsa-copy-link');
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = 'Copy Result Link'; }, 1500);
    } catch {
      q('#hsa-copy-link').textContent = 'Copy Failed';
      setTimeout(() => { q('#hsa-copy-link').textContent = 'Copy Result Link'; }, 1500);
    }
  });

  q('#hsa-embed').addEventListener('click', () => {
    const ta = q('#hsa-embed-code');
    const link = q('#hsa-link').value;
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
    p.set('type', q('#hsa-type').value);
    p.set('age', q('#hsa-age').value);
    p.set('spouseCatchup', q('#hsa-spouse-catchup').value);
    p.set('contrib', q('#hsa-contrib').value);
    p.set('employer', q('#hsa-employer').value);
    p.set('fedtax', q('#hsa-fedtax').value);
    p.set('statetax', q('#hsa-statetax').value);
    p.set('years', q('#hsa-years').value);
    p.set('return', q('#hsa-return').value);
    p.set('premium', q('#hsa-premium').value);
    p.set('deductible', q('#hsa-deductible').value);
    p.set('oopmax', q('#hsa-oopmax').value);
    p.set('medspend', q('#hsa-medspend').value);
    p.set('fsaPolicy', q('#hsa-fsa-policy').value);
    const link = window.location.origin + window.location.pathname + '?tool=us-hsa-fsa-calculator&' + p.toString();
    q('#hsa-link').value = link;
  }

  container.querySelectorAll('input, select').forEach((inp) => {
    inp.addEventListener('input', () => updateShareLink());
    inp.addEventListener('change', () => updateShareLink());
  });

  // Restore from shareable link
  try {
    const params = new URLSearchParams(window.location.search);
    const get = (key, def) => params.get(key) || def;
    if (params.has('tool') && params.get('tool') === 'us-hsa-fsa-calculator') {
      q('#hsa-type').value = get('type', 'hsa-self');
      q('#hsa-age').value = get('age', '35');
      q('#hsa-spouse-catchup').value = get('spouseCatchup', 'no');
      q('#hsa-contrib').value = get('contrib', '3000');
      q('#hsa-employer').value = get('employer', '500');
      q('#hsa-fedtax').value = get('fedtax', '22');
      q('#hsa-statetax').value = get('statetax', '5');
      q('#hsa-years').value = get('years', '5');
      q('#hsa-return').value = get('return', '5');
      q('#hsa-premium').value = get('premium', '250');
      q('#hsa-deductible').value = get('deductible', '1600');
      q('#hsa-oopmax').value = get('oopmax', '8050');
      q('#hsa-medspend').value = get('medspend', '1000');
      q('#hsa-fsa-policy').value = get('fsaPolicy', 'carryover');
      const isFSA = q('#hsa-type').value === 'fsa';
      fsaRow.style.display = isFSA ? 'block' : 'none';
      renderQME();
    }
  } catch {}

  renderQME();
  runAll();
  updateShareLink();
}
