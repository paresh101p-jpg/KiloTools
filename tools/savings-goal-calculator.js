/*
 * Savings Goal Calculator — 100% client-side.
 * Set a target amount and date, enter current savings and monthly contribution,
 * and see projected balance, months needed, and whether you will hit the goal.
 * No uploads, no sign-up.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

function money(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(Number.isFinite(n) ? n : 0);
}

function pct(n, total) {
  if (!total) return '0%';
  return new Intl.NumberFormat('en-US', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format((Number.isFinite(n) ? n : 0) / total);
}

function fieldRow(label, id, value) {
  return `
    <div>
      <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">${label}</label>
      <input id="${id}" type="number" min="0" step="100" value="${value}" style="${inputStyle}" />
    </div>
  `;
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- Goal inputs -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
          Savings Goal
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          ${fieldRow('Target amount ($)', 'sg-target', '50000')}
          ${fieldRow('Current savings ($)', 'sg-current', '10000')}
          ${fieldRow('Monthly contribution ($)', 'sg-contribution', '1200')}
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Target date</label>
            <input id="sg-date" type="date" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Expected annual return (%)</label>
            <input id="sg-return" type="number" min="0" max="20" step="0.1" value="4" style="${inputStyle}" />
          </div>
        </div>
      </section>

      <!-- Results -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2z"/></svg>
          Result
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;min-width:0;margin-bottom:14px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Projected Balance</div>
            <div style="font-size:1.55rem;font-weight:700;color:#10b981;" id="res-balance">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Months to Goal</div>
            <div style="font-size:1.55rem;font-weight:700;" id="res-months">0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Goal Reached</div>
            <div style="font-size:1.25rem;font-weight:700;" id="res-hit">—</div>
          </div>
        </div>
        <div style="height:10px;border-radius:999px;background:var(--bg);border:1px solid var(--border-outer);overflow:hidden;min-width:0;">
          <div id="res-bar" style="height:100%;width:0%;background:#2563eb;transition:width .2s ease;"></div>
        </div>
        <p id="sg-status" style="font-size:0.8rem;color:var(--muted);margin-top:10px;min-height:1.2em;"></p>
        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:10px;min-width:0;">
          <button id="btn-copy" class="btn-ghost btn-sm">Copy</button>
          <button id="btn-print" class="btn-ghost btn-sm">Print</button>
          <button id="btn-reset" class="btn-ghost btn-sm">Clear</button>
        </div>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#sg-status');

  function compute() {
    const target = Number(q('#sg-target').value) || 0;
    const current = Number(q('#sg-current').value) || 0;
    const contribution = Number(q('#sg-contribution').value) || 0;
    const annualReturn = (Number(q('#sg-return').value) || 0) / 100;
    const monthlyReturn = annualReturn / 12;

    let months = 0;
    let balance = current;
    let hit = false;
    let hitDate = null;

    if (target <= 0) {
      months = 0;
      hit = true;
      hitDate = new Date();
    } else if (current >= target) {
      months = 0;
      hit = true;
      hitDate = new Date();
    } else if (contribution <= 0 && monthlyReturn <= 0) {
      months = Infinity;
    } else {
      while (balance < target && months < 1200) {
        months++;
        balance = balance * (1 + monthlyReturn) + contribution;
        if (balance >= target) {
          hit = true;
          hitDate = new Date();
          hitDate.setMonth(hitDate.getMonth() + months);
          break;
        }
      }
    }

    const projected = balance;
    const progress = target > 0 ? Math.min(1, projected / target) : 0;
    return { target, current, contribution, annualReturn, months, balance: projected, hit, hitDate, progress };
  }

  function render(r) {
    q('#res-balance').textContent = money(r.balance);
    q('#res-months').textContent = Number.isFinite(r.months) ? String(r.months) : '—';
    q('#res-hit').textContent = r.hit ? (r.hitDate ? r.hitDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'Now') : '—';
    q('#res-hit').style.color = r.hit ? 'var(--badge-text, #065f46)' : '#ef4444';
    q('#res-bar').style.width = (r.progress * 100).toFixed(1) + '%';

    status.style.color = 'var(--badge-text, #065f46)';
    if (r.hit) {
      status.textContent = 'Goal of ' + money(r.target) + ' reachable in ' + r.months + ' months (' + (r.hitDate ? r.hitDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'now') + ').';
    } else if (!Number.isFinite(r.months)) {
      status.textContent = 'Add a monthly contribution to reach ' + money(r.target) + '.';
    } else {
      status.textContent = 'Target ' + money(r.target) + ' not reached within 100 years at current rate.';
    }
  }

  function runAll() {
    render(compute());
  }

  container.querySelectorAll('input').forEach((inp) => {
    inp.addEventListener('input', runAll);
    inp.addEventListener('change', runAll);
  });

  q('#btn-copy').addEventListener('click', () => {
    const txt = 'Savings goal: ' + q('#res-balance').textContent + ' | Months: ' + q('#res-months').textContent + ' | Reached: ' + q('#res-hit').textContent;
    navigator.clipboard.writeText(txt).then(() => {
      status.textContent = 'Result copied to clipboard.';
    });
  });

  q('#btn-print').addEventListener('click', () => {
    window.print();
  });

  q('#btn-reset').addEventListener('click', () => {
    q('#sg-target').value = '50000';
    q('#sg-current').value = '10000';
    q('#sg-contribution').value = '1200';
    q('#sg-date').value = '';
    q('#sg-return').value = '4';
    runAll();
    status.textContent = '';
  });

  runAll();
}
