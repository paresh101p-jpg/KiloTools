/*
 * Emergency Fund Calculator — 100% client-side.
 * Calculate the 3/6/9/12-month emergency fund target from monthly expenses,
 * track progress from current savings and monthly contributions, adjust for
 * inflation, estimate goal date, plus income replacement, risk modifier,
 * scenario modeling and milestone breakdown. No uploads, no sign-up.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

const esc = (t) => { const d = document.createElement('div'); d.textContent = t; return d.innerHTML; };

function money(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);
}

function pct(n) {
  return new Intl.NumberFormat('en-US', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(Number.isFinite(n) ? n : 0);
}

function monthName(date) {
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:14px;width:100%;min-width:0;">

      <!-- Header -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;min-width:0;">
          <div style="min-width:0;">
            <h2 style="margin:0 0 4px;font-size:1.15rem;display:flex;align-items:center;gap:8px;">
              <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
              Emergency Fund Calculator
            </h2>
            <p style="margin:0;color:var(--muted);font-size:0.88rem;line-height:1.5;">
              Calculate your 3/6/9/12-month target from monthly expenses, track progress,
              adjust for inflation and risk, model scenarios and see milestones — 100% local.
            </p>
          </div>
          <button id="ef-theme" style="padding:7px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.85rem;cursor:pointer;">🌙</button>
        </div>
      </section>

      <!-- Core inputs -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1rem;display:flex;align-items:center;gap:8px;">Core inputs</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Monthly Expenses ($)</label>
            <input id="ef-expenses" type="number" min="0" step="50" value="4500" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Months of Coverage</label>
            <select id="ef-months" style="${selectStyle}">
              <option value="3">3 months (lean)</option>
              <option value="6" selected>6 months (standard)</option>
              <option value="9">9 months (safe)</option>
              <option value="12">12 months (maximum)</option>
            </select>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Current Savings ($)</label>
            <input id="ef-current" type="number" min="0" step="100" value="8000" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Monthly Contribution ($)</label>
            <input id="ef-contribution" type="number" min="0" step="50" value="750" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Annual Expense Inflation (%)</label>
            <input id="ef-inflation" type="number" min="0" max="20" step="0.1" value="3" style="${inputStyle}" />
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;min-width:0;">
          <button class="btn-ghost btn-sm quick-months" data-val="3">3 mo</button>
          <button class="btn-ghost btn-sm quick-months" data-val="6">6 mo</button>
          <button class="btn-ghost btn-sm quick-months" data-val="9">9 mo</button>
          <button class="btn-ghost btn-sm quick-months" data-val="12">12 mo</button>
        </div>
      </section>

      <!-- Income replacement -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1rem;display:flex;align-items:center;gap:8px;">Income replacement breakdown</h3>
        <p style="margin:0 0 10px;color:var(--muted);font-size:0.85rem;">Target based on gross vs. net income percentage instead of fixed expenses.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Gross Monthly Income ($)</label>
            <input id="ef-gross" type="number" min="0" step="500" value="6500" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Net Income % of Gross</label>
            <input id="ef-net-pct" type="number" min="0" max="100" step="5" value="75" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Replace % of Net Income</label>
            <input id="ef-replace-pct" type="number" min="0" max="100" step="5" value="50" style="${inputStyle}" />
          </div>
          <div style="display:flex;align-items:end;">
            <label style="font-size:0.82rem;color:var(--muted);margin-bottom:8px;cursor:pointer;display:flex;align-items:center;gap:6px;">
              <input id="ef-use-income" type="checkbox" /> Use income-based target
            </label>
          </div>
        </div>
        <div id="ef-income-target-card" style="margin-top:10px;padding:10px;border-radius:8px;background:var(--bg);border:1px solid var(--border-outer);font-size:0.88rem;color:var(--text);display:none;">
          <div style="font-weight:bold;">Income-based target:</div>
          <div id="ef-income-target" style="font-size:1.2rem;font-weight:700;color:#10b981;">$0</div>
        </div>
      </section>

      <!-- Risk modifier -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1rem;display:flex;align-items:center;gap:8px;">Debt-to-income &amp; risk modifier</h3>
        <p style="margin:0 0 10px;color:var(--muted);font-size:0.85rem;">Adjust months multiplier based on job stability, industry risk and fixed debt obligations.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Monthly Debt Payments ($)</label>
            <input id="ef-debt" type="number" min="0" step="50" value="0" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Job Stability</label>
            <select id="ef-stability" style="${selectStyle}">
              <option value="stable">Stable (salaried)</option>
              <option value="moderate">Moderate (contract/freelance)</option>
              <option value="volatile">Volatile (gig/commission)</option>
            </select>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Industry Risk</label>
            <select id="ef-industry" style="${selectStyle}">
              <option value="low">Low risk</option>
              <option value="medium">Medium risk</option>
              <option value="high">High risk</option>
            </select>
          </div>
          <div style="display:flex;align-items:end;">
            <label style="font-size:0.82rem;color:var(--muted);margin-bottom:8px;cursor:pointer;display:flex;align-items:center;gap:6px;">
              <input id="ef-use-risk" type="checkbox" checked /> Apply risk modifier
            </label>
          </div>
        </div>
        <div id="ef-risk-card" style="margin-top:10px;padding:10px;border-radius:8px;background:var(--bg);border:1px solid var(--border-outer);font-size:0.88rem;color:var(--text);display:none;">
          <div style="font-weight:bold;">Risk-adjusted months:</div>
          <div id="ef-risk-months" style="font-size:1.2rem;font-weight:700;color:#10b981;">6</div>
        </div>
      </section>

      <!-- Scenario modeling -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1rem;display:flex;align-items:center;gap:8px;">Scenario modeling (what-if)</h3>
        <p style="margin:0 0 10px;color:var(--muted);font-size:0.85rem;">Simulate a large expense or income drop and see the timeline impact.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">One-time Expense ($)</label>
            <input id="ef-shock-expense" type="number" min="0" step="100" value="0" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Income Drop %</label>
            <input id="ef-shock-income" type="number" min="0" max="100" step="5" value="0" style="${inputStyle}" />
          </div>
          <div style="display:flex;align-items:end;">
            <button id="ef-apply-shock" style="padding:9px 14px;font-size:0.88rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">Apply scenario</button>
            <button id="ef-clear-shock" style="padding:9px 14px;font-size:0.88rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">Clear</button>
          </div>
        </div>
        <div id="ef-shock-card" style="margin-top:10px;padding:10px;border-radius:8px;background:#fef3c7;border:1px solid #f59e0b;font-size:0.85rem;color:#92400e;display:none;">
          <div style="font-weight:bold;">Scenario impact:</div>
          <div id="ef-shock-text"></div>
        </div>
      </section>

      <!-- Milestones -->
      <section id="ef-milestones-card" style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;display:none;">
        <h3 style="margin:0 0 10px;font-size:1rem;display:flex;align-items:center;gap:8px;">Milestone breakdown</h3>
        <div id="ef-milestones-list" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;min-width:0;"></div>
      </section>

      <!-- Main result -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="M22 4L12 14l-3-3"/></svg>
          Result
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;min-width:0;margin-bottom:14px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Target Fund</div>
            <div style="font-size:1.55rem;font-weight:700;color:#10b981;" id="res-target">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Amount Still Needed</div>
            <div style="font-size:1.55rem;font-weight:700;color:#ef4444;" id="res-gap">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Months to Goal</div>
            <div style="font-size:1.55rem;font-weight:700;" id="res-months">0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Goal Date</div>
            <div style="font-size:1.25rem;font-weight:700;" id="res-date">—</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Progress</div>
            <div style="font-size:1.55rem;font-weight:700;color:#2563eb;" id="res-progress">0%</div>
          </div>
        </div>
        <div style="height:10px;border-radius:999px;background:var(--bg);border:1px solid var(--border-outer);overflow:hidden;min-width:0;">
          <div id="res-bar" style="height:100%;width:0%;background:#10b981;transition:width .2s ease;"></div>
        </div>
        <p id="ef-status" style="font-size:0.8rem;color:var(--muted);margin-top:10px;min-height:1.2em;"></p>
        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:10px;min-width:0;">
          <button id="btn-copy" class="btn-ghost btn-sm">Copy</button>
          <button id="btn-print" class="btn-ghost btn-sm">Print</button>
          <button id="btn-reset" class="btn-ghost btn-sm">Clear</button>
        </div>
      </section>

      <!-- Privacy -->
      <section style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.82rem;line-height:1.5;">
          <strong>Privacy:</strong> This tool is 100% client-side. All calculations run in your browser — nothing is sent to any server.
        </p>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#ef-status');

  // ---------- Theme ----------
  const themeBtn = q('#ef-theme');
  const applyTheme = (dark) => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    themeBtn.textContent = dark ? '☀️' : '🌙';
    try { localStorage.setItem('kilotools:ef-theme', dark ? 'dark' : 'light'); } catch {}
  };
  try {
    const saved = localStorage.getItem('kilotools:ef-theme');
    if (saved) applyTheme(saved === 'dark');
    else if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) applyTheme(true);
  } catch {}
  themeBtn.onclick = () => { const dark = document.documentElement.getAttribute('data-theme') !== 'dark'; applyTheme(dark); };

  // ---------- Calculation ----------
  const compute = () => {
    const expenses = Number(q('#ef-expenses').value) || 0;
    const monthsSel = Number(q('#ef-months').value) || 0;
    const current = Number(q('#ef-current').value) || 0;
    const contribution = Number(q('#ef-contribution').value) || 0;
    const inflation = (Number(q('#ef-inflation').value) || 0) / 100;
    const gross = Number(q('#ef-gross').value) || 0;
    const netPct = (Number(q('#ef-net-pct').value) || 75) / 100;
    const replacePct = (Number(q('#ef-replace-pct').value) || 50) / 100;
    const useIncome = q('#ef-use-income').checked;
    const debt = Number(q('#ef-debt').value) || 0;
    const stability = q('#ef-stability').value;
    const industry = q('#ef-industry').value;
    const useRisk = q('#ef-use-risk').checked;
    const shockExpense = Number(q('#ef-shock-expense').value) || 0;
    const shockIncomePct = (Number(q('#ef-shock-income').value) || 0) / 100;

    // Base months from selector
    let baseMonths = monthsSel;

    // Risk modifier
    let riskMonths = baseMonths;
    if (useRisk) {
      let stabilityAdd = 0;
      if (stability === 'moderate') stabilityAdd = 1;
      else if (stability === 'volatile') stabilityAdd = 2;
      let industryAdd = 0;
      if (industry === 'medium') industryAdd = 1;
      else if (industry === 'high') industryAdd = 2;
      let debtAdd = 0;
      const dti = gross > 0 ? debt / gross : 0;
      if (dti > 0.4) debtAdd = 2;
      else if (dti > 0.25) debtAdd = 1;
      riskMonths = baseMonths + stabilityAdd + industryAdd + debtAdd;
      if (riskMonths > 24) riskMonths = 24;
    }

    // Income-based target override
    let target;
    if (useIncome && gross > 0) {
      const netMonthly = gross * netPct;
      target = netMonthly * replacePct * riskMonths;
    } else {
      target = expenses * riskMonths;
    }

    // Apply shock expense to current savings
    const effectiveCurrent = Math.max(0, current - shockExpense);

    // Apply income drop to contribution
    const effectiveContribution = Math.max(0, contribution * (1 - shockIncomePct));

    const gap = Math.max(0, target - effectiveCurrent);
    const progress = target > 0 ? Math.min(1, effectiveCurrent / target) : 0;

    let monthsToGoal = Infinity;
    let goalDate = null;
    if (gap <= 0) {
      monthsToGoal = 0;
      goalDate = new Date();
    } else if (effectiveContribution > 0) {
      let balance = effectiveCurrent;
      let m = 0;
      let monthlyExpenses = expenses;
      while (balance < monthlyExpenses * riskMonths && m < 1200) {
        m++;
        monthlyExpenses *= 1 + inflation / 12;
        balance += effectiveContribution;
      }
      monthsToGoal = m;
      goalDate = new Date();
      goalDate.setMonth(goalDate.getMonth() + m);
    }

    return {
      expenses, monthsSel, current, contribution, inflation, gross, netPct, replacePct,
      useIncome, debt, stability, industry, useRisk, shockExpense, shockIncomePct,
      baseMonths, riskMonths, target, effectiveCurrent, gap, progress,
      monthsToGoal, goalDate, effectiveContribution,
    };
  };

  const renderMilestones = (r) => {
    const list = q('#ef-milestones-list');
    list.innerHTML = '';
    const monthsArr = [1, 3, 6, 9, 12];
    const base = r.useIncome && r.gross > 0 ? (r.gross * r.netPct * r.replacePct) : r.expenses;
    monthsArr.forEach((m) => {
      const targetM = base * m;
      const neededM = Math.max(0, targetM - r.effectiveCurrent);
      let monthsM = Infinity;
      let dateM = null;
      if (neededM <= 0) {
        monthsM = 0;
        dateM = new Date();
      } else if (r.effectiveContribution > 0) {
        let bal = r.effectiveCurrent;
        let mm = 0;
        let me = r.expenses;
        while (bal < me * m && mm < 1200) {
          mm++;
          me *= 1 + r.inflation / 12;
          bal += r.effectiveContribution;
        }
        monthsM = mm;
        dateM = new Date();
        dateM.setMonth(dateM.getMonth() + mm);
      }
      const card = document.createElement('div');
      card.style.background = 'var(--bg)';
      card.style.border = '1px solid var(--border-outer)';
      card.style.borderRadius = '8px';
      card.style.padding = '10px';
      card.style.minWidth = '0';
      card.style.display = 'flex';
      card.style.flexDirection = 'column';
      card.style.gap = '6px';
      const title = document.createElement('div');
      title.textContent = m + ' month' + (m > 1 ? 's' : '') + ' starter';
      title.style.fontWeight = '700';
      title.style.color = 'var(--text)';
      const amt = document.createElement('div');
      amt.textContent = 'Target: ' + money(targetM);
      amt.style.fontSize = '0.85rem';
      amt.style.color = 'var(--muted)';
      const need = document.createElement('div');
      need.textContent = 'Still needed: ' + money(neededM);
      need.style.fontSize = '0.85rem';
      need.style.color = neededM <= 0 ? '#16a34a' : '#ef4444';
      const time = document.createElement('div');
      time.textContent = monthsM === 0 ? 'Reached' : (monthsM === Infinity ? '—' : monthsM + ' mo · ' + (dateM ? monthName(dateM) : '—'));
      time.style.fontSize = '0.8rem';
      time.style.color = 'var(--muted)';
      card.appendChild(title);
      card.appendChild(amt);
      card.appendChild(need);
      card.appendChild(time);
      list.appendChild(card);
    });
  };

  const render = (r) => {
    q('#res-target').textContent = money(r.target);
    q('#res-gap').textContent = money(r.gap);
    q('#res-months').textContent = Number.isFinite(r.monthsToGoal) ? String(r.monthsToGoal) : '—';
    q('#res-date').textContent = r.goalDate ? monthName(r.goalDate) : '—';
    q('#res-progress').textContent = pct(r.progress);
    q('#res-bar').style.width = (r.progress * 100).toFixed(1) + '%';

    const incomeCard = q('#ef-income-target-card');
    const riskCard = q('#ef-risk-card');
    const shockCard = q('#ef-shock-card');
    const milesCard = q('#ef-milestones-card');

    if (r.useIncome && r.gross > 0) {
      incomeCard.style.display = '';
      q('#ef-income-target').textContent = money(r.target);
    } else {
      incomeCard.style.display = 'none';
    }

    if (r.useRisk) {
      riskCard.style.display = '';
      q('#ef-risk-months').textContent = String(r.riskMonths);
    } else {
      riskCard.style.display = 'none';
    }

    if (r.shockExpense > 0 || r.shockIncomePct > 0) {
      shockCard.style.display = '';
      let parts = [];
      if (r.shockExpense > 0) parts.push('One-time expense ' + money(r.shockExpense) + ' reduces current savings.');
      if (r.shockIncomePct > 0) parts.push('Income drop ' + pct(r.shockIncomePct) + ' slows contributions.');
      q('#ef-shock-text').textContent = parts.join(' ') + ' New gap: ' + money(r.gap) + ', months to goal: ' + (Number.isFinite(r.monthsToGoal) ? r.monthsToGoal : '—');
    } else {
      shockCard.style.display = 'none';
    }

    milesCard.style.display = '';
    renderMilestones(r);

    status.style.color = 'var(--badge-text, #065f46)';
    if (r.gap <= 0) {
      status.textContent = 'Goal reached — your emergency fund covers ' + r.riskMonths + ' months.';
    } else if (!Number.isFinite(r.monthsToGoal)) {
      status.textContent = 'Add a monthly contribution to see when you will reach ' + money(r.target) + '.';
    } else {
      status.textContent = money(r.target) + ' target for ' + r.riskMonths + ' months. Save ' + money(r.effectiveContribution) + '/mo to finish in ' + r.monthsToGoal + ' months (' + monthName(r.goalDate) + ').';
    }
  };

  const runAll = () => { render(compute()); };

  container.querySelectorAll('input, select').forEach((inp) => {
    inp.addEventListener('input', runAll);
    inp.addEventListener('change', runAll);
  });

  container.querySelectorAll('.quick-months').forEach((btn) => {
    btn.addEventListener('click', () => {
      q('#ef-months').value = btn.dataset.val;
      runAll();
    });
  });

  q('#ef-apply-shock').onclick = runAll;
  q('#ef-clear-shock').onclick = () => {
    q('#ef-shock-expense').value = '0';
    q('#ef-shock-income').value = '0';
    runAll();
  };

  q('#btn-copy').addEventListener('click', () => {
    const txt = 'Emergency fund target: ' + q('#res-target').textContent + ' | Needed: ' + q('#res-gap').textContent + ' | Months to goal: ' + q('#res-months').textContent + ' | Progress: ' + q('#res-progress').textContent;
    navigator.clipboard.writeText(txt).then(() => {
      status.style.color = 'var(--badge-text, #065f46)';
      status.textContent = 'Result copied to clipboard.';
    });
  });

  q('#btn-print').addEventListener('click', () => { window.print(); });

  q('#btn-reset').addEventListener('click', () => {
    q('#ef-expenses').value = '4500';
    q('#ef-months').value = '6';
    q('#ef-current').value = '8000';
    q('#ef-contribution').value = '750';
    q('#ef-inflation').value = '3';
    q('#ef-gross').value = '6500';
    q('#ef-net-pct').value = '75';
    q('#ef-replace-pct').value = '50';
    q('#ef-use-income').checked = false;
    q('#ef-debt').value = '0';
    q('#ef-stability').value = 'stable';
    q('#ef-industry').value = 'low';
    q('#ef-use-risk').checked = true;
    q('#ef-shock-expense').value = '0';
    q('#ef-shock-income').value = '0';
    runAll();
    status.textContent = '';
  });

  runAll();
}
