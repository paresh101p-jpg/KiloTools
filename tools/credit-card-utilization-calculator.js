/*
 * Credit Card Utilization Calculator — 100% client-side.
 * Enter each card's balance and limit to compute per-card and overall credit
 * utilization (balance / limit). Shows a gauge, color-coded status and
 * paydown guidance to stay under the recommended 30%. No uploads, no sign-up.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

const esc = (t) => { const d = document.createElement('div'); d.textContent = t; return d.innerHTML; };

function money(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(Number.isFinite(n) ? n : 0);
}

function pct(n, d) {
  if (!d) return '0%';
  return new Intl.NumberFormat('en-US', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format((Number.isFinite(n) ? n : 0) / d);
}

function cardRow(name, balance, limit) {
  return `
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;align-items:end;background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:10px;min-width:0;">
      <div>
        <label style="font-size:0.78rem;color:var(--muted);display:block;margin-bottom:2px;">Card name</label>
        <input type="text" value="${esc(name)}" class="ccu-name" style="${inputStyle}" />
      </div>
      <div>
        <label style="font-size:0.78rem;color:var(--muted);display:block;margin-bottom:2px;">Balance ($)</label>
        <input type="number" min="0" step="0.01" value="${balance}" class="ccu-bal" style="${inputStyle}" />
      </div>
      <div>
        <label style="font-size:0.78rem;color:var(--muted);display:block;margin-bottom:2px;">Credit limit ($)</label>
        <input type="number" min="0" step="0.01" value="${limit}" class="ccu-lim" style="${inputStyle}" />
      </div>
      <button type="button" class="ccu-rm" style="padding:2px 10px;border:none;border-radius:6px;background:rgba(239,68,68,0.15);color:#ef4444;font-size:1.1rem;cursor:pointer;line-height:1;">×</button>
    </div>
  `;
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:14px;width:100%;min-width:0;">

      <!-- About -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;line-height:1.5;">
          Credit card utilization = balance ÷ credit limit. Lower is better for your
          credit score. Keep overall utilization under 30%. All calculations run locally.
        </p>
      </section>

      <!-- Cards -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;min-width:0;">
          <h3 style="margin:0;font-size:1rem;display:flex;align-items:center;gap:8px;">
            <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="1" width="18" height="18" rx="2" ry="2"/><path d="M9 11l3 3L22 4"/></svg>
            Your credit cards
          </h3>
          <button id="ccu-add" style="padding:6px 10px;font-size:0.8rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;">+ Add card</button>
        </div>
        <div id="ccu-cards" style="display:flex;flex-direction:column;gap:8px;min-width:0;"></div>
      </section>

      <!-- Overall result -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          Overall utilization
        </h3>
        <div style="display:flex;align-items:center;gap:16px;min-width:0;flex-wrap:wrap;">
          <div style="min-width:150px;">
            <div style="font-size:0.8rem;color:var(--muted);">Overall utilization</div>
            <div style="font-size:2.2rem;font-weight:800;" id="ccu-overall">0%</div>
          </div>
          <div style="flex:1;min-width:200px;">
            <div style="height:10px;border-radius:999px;background:var(--bg);border:1px solid var(--border-outer);overflow:hidden;min-width:0;">
              <div id="ccu-gauge" style="height:100%;width:0%;background:#2563eb;transition:width .3s ease;"></div>
            </div>
            <div id="ccu-gauge-label" style="font-size:0.8rem;color:var(--muted);margin-top:6px;min-height:1.2em;"></div>
          </div>
        </div>
        <div style="margin-top:14px;min-width:0;">
          <div id="ccu-status" style="font-size:0.85rem;color:var(--muted);min-height:1.4em;"></div>
          <div id="ccu-advice" style="font-size:0.85rem;color:var(--muted);margin-top:6px;min-height:1.4em;"></div>
        </div>
        <div style="display:flex;gap:10px;min-width:0;margin-top:12px;">
          <button id="btn-copy" class="btn-ghost btn-sm">Copy result</button>
        </div>
      </section>

      <!-- Per-card breakdown -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1rem;display:flex;align-items:center;gap:8px;">
          <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
          Per-card breakdown
        </h3>
        <div id="ccu-breakdown" style="display:flex;flex-direction:column;gap:8px;min-width:0;"></div>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const cardsEl = q('#ccu-cards');
  const breakdown = q('#ccu-breakdown');

  let cards = [
    { name: 'Chase Sapphire', balance: 4200, limit: 10000 },
    { name: 'Amex Gold', balance: 1800, limit: 5000 },
    { name: 'Citi Double Cash', balance: 600, limit: 3000 }
  ];

  const addCard = (c) => {
    const wrap = document.createElement('div');
    wrap.innerHTML = cardRow(c.name, c.balance, c.limit);
    const row = wrap.firstElementChild;
    row.querySelector('.ccu-rm').addEventListener('click', () => { row.remove(); runAll(); });
    row.querySelectorAll('input').forEach(inp => {
      inp.addEventListener('input', runAll);
      inp.addEventListener('change', runAll);
    });
    cardsEl.appendChild(row);
  };

  const getCards = () => {
    const out = [];
    cardsEl.querySelectorAll(':scope > div').forEach((row) => {
      const nameIn = row.querySelector('.ccu-name');
      const bal = Number(row.querySelector('.ccu-bal').value) || 0;
      const lim = Number(row.querySelector('.ccu-lim').value) || 0;
      if (bal > 0 || lim > 0) out.push({ name: esc(nameIn.value.trim()) || 'Card', balance: bal, limit: lim });
    });
    return out;
  };

  const statusColor = (u) => u < 30 ? '#10b981' : (u < 50 ? '#f59e0b' : '#ef4444');

  const runAll = () => {
    const list = getCards();
    const totalBal = list.reduce((s, c) => s + c.balance, 0);
    const totalLim = list.reduce((s, c) => s + c.limit, 0);
    const overall = totalLim > 0 ? (totalBal / totalLim) * 100 : 0;

    q('#ccu-overall').textContent = pct(totalBal, totalLim);
    const gauge = q('#ccu-gauge');
    gauge.style.width = Math.min(100, Math.max(0, overall)).toFixed(1) + '%';
    gauge.style.background = statusColor(overall);

    const gl = q('#ccu-gauge-label');
    gl.textContent = overall < 30 ? 'Good — under 30%'
      : overall < 50 ? 'Caution — try to reduce'
      : 'High — pay down balances';

    const status = q('#ccu-status');
    if (totalLim === 0) {
      status.textContent = 'Add at least one card with a balance or limit.';
      status.style.color = 'var(--muted)';
      q('#ccu-advice').textContent = '';
      breakdown.innerHTML = '';
      return;
    }

    const targetBal = 0.30 * totalLim;
    const paydown = Math.max(0, totalBal - targetBal);
    status.style.color = statusColor(overall);
    status.textContent = overall < 30
      ? 'Great — your overall utilization is under the recommended 30%.'
      : 'Your overall utilization is above 30%. Paying down about ' + money(paydown) + ' in total could bring it to ~30%.';
    q('#ccu-advice').textContent = 'Tip: utilization is reported per card and overall. Pay down high-utilization cards first for the biggest score impact.';

    // breakdown
    breakdown.innerHTML = '';
    list.forEach((c) => {
      const u = c.limit > 0 ? (c.balance / c.limit) * 100 : 0;
      const item = document.createElement('div');
      item.style.cssText = 'display:flex;justify-content:space-between;gap:10px;padding:8px;border-radius:6px;background:var(--bg);border:1px solid var(--border-outer);min-width:0;';
      const left = document.createElement('div');
      left.style.minWidth = '0';
      const nm = document.createElement('div');
      nm.textContent = c.name;
      nm.style.fontWeight = '600';
      nm.style.color = 'var(--text)';
      const val = document.createElement('div');
      val.textContent = money(c.balance) + ' / ' + money(c.limit);
      val.style.fontSize = '0.8rem';
      val.style.color = 'var(--muted)';
      left.appendChild(nm);
      left.appendChild(val);
      const right = document.createElement('div');
      right.style.textAlign = 'right';
      right.style.minWidth = '90px';
      const up = document.createElement('div');
      up.textContent = pct(c.balance, c.limit);
      up.style.fontWeight = '700';
      up.style.fontSize = '1.1rem';
      up.style.color = statusColor(u);
      const ub = document.createElement('div');
      ub.textContent = u < 30 ? 'Good' : (u < 50 ? 'Caution' : 'High');
      ub.style.fontSize = '0.72rem';
      ub.style.color = statusColor(u);
      right.appendChild(up);
      right.appendChild(ub);
      item.appendChild(left);
      item.appendChild(right);
      breakdown.appendChild(item);
    });
  };

  q('#ccu-add').addEventListener('click', () => { addCard({ name: 'New card', balance: 0, limit: 0 }); runAll(); });

  cards.forEach(addCard);
  runAll();

  q('#btn-copy').addEventListener('click', () => {
    const overall = q('#ccu-overall').textContent;
    const advice = q('#ccu-advice').textContent;
    navigator.clipboard.writeText('Credit Card Utilization — Overall: ' + overall + '. ' + advice).then(() => {
      q('#ccu-status').textContent = 'Result copied to clipboard.';
    });
  });
}
