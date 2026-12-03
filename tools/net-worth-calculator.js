/*
 * Net Worth Calculator — 100% client-side.
 * Add assets (cash, investments, property, vehicles, other) and liabilities
 * (credit card, loan, mortgage, other) to compute total assets, total debt and
 * net worth with a simple breakdown. No uploads, no sign-up.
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

      <!-- Assets -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
          Assets — what you own
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          ${fieldRow('Cash & bank ($)', 'nw-cash', '15000')}
          ${fieldRow('Investments ($)', 'nw-invest', '45000')}
          ${fieldRow('Property value ($)', 'nw-property', '0')}
          ${fieldRow('Vehicles ($)', 'nw-vehicles', '12000')}
          ${fieldRow('Other assets ($)', 'nw-other', '0')}
        </div>
      </section>

      <!-- Liabilities -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 2h2v2h-2zm4 0h2v2h-2zm-4 2v2h2V7zm0 4h2v2h-2zm0 4v2h2v-2z"/></svg>
          Liabilities — what you owe
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          ${fieldRow('Credit card ($)', 'nw-cc', '3000')}
          ${fieldRow('Personal / car loan ($)', 'nw-loan', '8000')}
          ${fieldRow('Mortgage ($)', 'nw-mortgage', '0')}
          ${fieldRow('Student loan ($)', 'nw-student', '0')}
          ${fieldRow('Other debt ($)', 'nw-debt', '0')}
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
            <div style="font-size:0.8rem;color:var(--muted);">Total Assets</div>
            <div style="font-size:1.55rem;font-weight:700;color:#10b981;" id="res-assets">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Total Liabilities</div>
            <div style="font-size:1.55rem;font-weight:700;color:#ef4444;" id="res-liab">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Net Worth</div>
            <div style="font-size:1.75rem;font-weight:700;" id="res-net">$0</div>
          </div>
        </div>
        <div style="height:10px;border-radius:999px;background:var(--bg);border:1px solid var(--border-outer);overflow:hidden;min-width:0;">
          <div id="res-bar" style="height:100%;width:0%;background:#2563eb;transition:width .2s ease;"></div>
        </div>
        <p id="nw-status" style="font-size:0.8rem;color:var(--muted);margin-top:10px;min-height:1.2em;"></p>
        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:10px;min-width:0;">
          <button id="btn-copy" class="btn-ghost btn-sm">Copy</button>
          <button id="btn-print" class="btn-ghost btn-sm">Print</button>
          <button id="btn-reset" class="btn-ghost btn-sm">Clear</button>
        </div>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#nw-status');

  function sum(ids) {
    let s = 0;
    ids.forEach((id) => { s += Number(q(id).value) || 0; });
    return s;
  }

  function compute() {
    const assets = sum(['#nw-cash','#nw-invest','#nw-property','#nw-vehicles','#nw-other']);
    const liab = sum(['#nw-cc','#nw-loan','#nw-mortgage','#nw-student','#nw-debt']);
    const net = assets - liab;
    return { assets, liab, net };
  }

  function render(r) {
    q('#res-assets').textContent = money(r.assets);
    q('#res-liab').textContent = money(r.liab);
    q('#res-net').textContent = money(r.net);
    q('#res-net').style.color = r.net >= 0 ? 'var(--badge-text, #065f46)' : '#ef4444';
    const denom = r.assets > 0 ? r.assets : 1;
    q('#res-bar').style.width = Math.min(100, Math.max(0, (r.liab / denom) * 100)).toFixed(1) + '%';

    status.style.color = 'var(--badge-text, #065f46)';
    if (r.net >= 0) {
      status.textContent = 'Positive net worth of ' + money(r.net) + '. Assets: ' + money(r.assets) + ', Debt: ' + money(r.liab) + '.';
    } else {
      status.textContent = 'Negative net worth of ' + money(r.net) + ' — debt exceeds assets by ' + money(-r.net) + '.';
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
    const txt = 'Net worth: ' + q('#res-net').textContent + ' | Assets: ' + q('#res-assets').textContent + ' | Liabilities: ' + q('#res-liab').textContent;
    navigator.clipboard.writeText(txt).then(() => {
      status.textContent = 'Result copied to clipboard.';
    });
  });

  q('#btn-print').addEventListener('click', () => {
    window.print();
  });

  q('#btn-reset').addEventListener('click', () => {
    q('#nw-cash').value = '15000';
    q('#nw-invest').value = '45000';
    q('#nw-property').value = '0';
    q('#nw-vehicles').value = '12000';
    q('#nw-other').value = '0';
    q('#nw-cc').value = '3000';
    q('#nw-loan').value = '8000';
    q('#nw-mortgage').value = '0';
    q('#nw-student').value = '0';
    q('#nw-debt').value = '0';
    runAll();
    status.textContent = '';
  });

  runAll();
}
