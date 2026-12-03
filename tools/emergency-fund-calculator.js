/*
 * Emergency Fund Calculator — 100% client-side.
 * Calculate the 3/6/9-month emergency fund target from monthly expenses,
 * track progress from current savings and monthly contributions, adjust for
 * inflation, and estimate the date the goal will be reached.
 * No uploads, no sign-up, everything runs locally in your browser.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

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
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- Inputs -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          Emergency Fund Goal
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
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
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;min-width:0;">
          <button class="btn-ghost btn-sm quick-months" data-val="3">3 mo</button>
          <button class="btn-ghost btn-sm quick-months" data-val="6">6 mo</button>
          <button class="btn-ghost btn-sm quick-months" data-val="9">9 mo</button>
          <button class="btn-ghost btn-sm quick-months" data-val="12">12 mo</button>
        </div>
      </section>

      <!-- Results -->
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

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#ef-status');

  function compute() {
    const expenses = Number(q('#ef-expenses').value) || 0;
    const months = Number(q('#ef-months').value) || 0;
    const current = Number(q('#ef-current').value) || 0;
    const contribution = Number(q('#ef-contribution').value) || 0;
    const inflation = (Number(q('#ef-inflation').value) || 0) / 100;

    const target = expenses * months;
    const gap = Math.max(0, target - current);
    const progress = target > 0 ? Math.min(1, current / target) : 0;

    let monthsToGoal = Infinity;
    let goalDate = null;
    if (gap <= 0) {
      monthsToGoal = 0;
      goalDate = new Date();
    } else if (contribution > 0) {
      // Expenses grow with inflation, so solve month-by-month for the real goal date.
      let balance = current;
      let m = 0;
      let monthlyExpenses = expenses;
      while (balance < monthlyExpenses * months && m < 1200) {
        m++;
        monthlyExpenses *= 1 + inflation / 12;
        balance += contribution;
      }
      monthsToGoal = m;
      goalDate = new Date();
      goalDate.setMonth(goalDate.getMonth() + m);
    }

    return { expenses, months, current, contribution, inflation, target, gap, progress, monthsToGoal, goalDate };
  }

  function render(r) {
    q('#res-target').textContent = money(r.target);
    q('#res-gap').textContent = money(r.gap);
    q('#res-months').textContent = Number.isFinite(r.monthsToGoal) ? String(r.monthsToGoal) : '—';
    q('#res-date').textContent = r.goalDate ? monthName(r.goalDate) : '—';
    q('#res-progress').textContent = pct(r.progress);
    q('#res-bar').style.width = (r.progress * 100).toFixed(1) + '%';

    status.style.color = 'var(--badge-text, #065f46)';
    if (r.gap <= 0) {
      status.textContent = 'Goal reached — your emergency fund covers ' + r.months + ' months of expenses.';
    } else if (!Number.isFinite(r.monthsToGoal)) {
      status.textContent = 'Add a monthly contribution to see when you will reach ' + money(r.target) + '.';
    } else {
      status.textContent = money(r.target) + ' target for ' + r.months + ' months. Save ' + money(r.contribution) + '/mo to finish in ' + r.monthsToGoal + ' months (' + monthName(r.goalDate) + ').';
    }
  }

  function runAll() {
    render(compute());
  }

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

  q('#btn-copy').addEventListener('click', () => {
    const txt = 'Emergency fund target: ' + q('#res-target').textContent + ' | Needed: ' + q('#res-gap').textContent + ' | Months to goal: ' + q('#res-months').textContent + ' | Progress: ' + q('#res-progress').textContent;
    navigator.clipboard.writeText(txt).then(() => {
      status.style.color = 'var(--badge-text, #065f46)';
      status.textContent = 'Result copied to clipboard.';
    });
  });

  q('#btn-print').addEventListener('click', () => {
    window.print();
  });

  q('#btn-reset').addEventListener('click', () => {
    q('#ef-expenses').value = '4500';
    q('#ef-months').value = '6';
    q('#ef-current').value = '8000';
    q('#ef-contribution').value = '750';
    q('#ef-inflation').value = '3';
    runAll();
    status.textContent = '';
  });

  runAll();
}
