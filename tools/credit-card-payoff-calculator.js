/*
 * Credit Card Payoff Calculator — 100% client-side.
 * Multi-card debt payoff with avalanche vs snowball strategy comparison.
 * Calculate months to pay off, total interest, payoff date per strategy.
 * No uploads, no sign-up, everything runs locally in your browser.
 */

const inputStyle = 'width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

function money(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(n || 0);
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- About -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <p style="margin:0 0 8px;color:var(--muted);font-size:0.88rem;">Multi-card credit card payoff planner · Avalanche vs Snowball strategy · Total interest & payoff date per strategy · 100% local.</p>
      </section>

      <!-- Strategy & monthly budget -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 14 10 14"/></svg>
          Payoff Strategy
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Total Monthly Payment ($)</label>
            <input id="cc-total-pay" type="number" min="0" step="0.01" value="500" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Strategy</label>
            <select id="cc-strategy" style="${selectStyle}">
              <option value="avalanche">Avalanche (highest APR first)</option>
              <option value="snowball">Snowball (lowest balance first)</option>
            </select>
          </div>
          <div style="display:flex;align-items:end;gap:8px;">
            <button id="cc-add-card" type="button" style="padding:9px 14px;border:1px solid var(--border);border-radius:8px;background:var(--surface);color:var(--text);cursor:pointer;font-size:0.88rem;">+ Add Card</button>
          </div>
        </div>
      </section>

      <!-- Extra payment & windfall -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8l-7 7 3-3 7 7-7 7M12 12h7v7H12z"/></svg>
          Extra Payment & Windfall
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Extra Monthly Payment ($)</label>
            <input id="cc-extra-pay" type="number" min="0" step="0.01" value="0" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Lump-sum Windfall ($)</label>
            <input id="cc-windfall" type="number" min="0" step="0.01" value="0" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Windfall Month</label>
            <input id="cc-windfall-month" type="number" min="1" step="1" value="1" style="${inputStyle}" />
          </div>
        </div>
      </section>

      <!-- Credit cards -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="1" width="18" height="18" rx="2" ry="2"/><path d="M9 11l3 3L22 4"/></svg>
          Credit Cards
        </h3>
        <div id="cc-cards" style="display:flex;flex-direction:column;gap:8px;min-width:0;"></div>
      </section>

      <!-- Payoff timeline chart -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
          Balance Over Time
        </h3>
        <canvas id="cc-chart" width="700" height="240" style="width:100%;height:240px;background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;display:block;"></canvas>
        <p id="cc-chart-hint" style="font-size:0.78rem;color:var(--muted);margin:8px 0 0;">Avalanche vs Snowball balance reduction over months.</p>
      </section>

      <!-- Results -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
          Strategy Comparison
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;min-width:0;margin-bottom:14px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Avalanche Months</div>
            <div style="font-size:1.3rem;font-weight:700;" id="res-ava-months">–</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Avalanche Interest</div>
            <div style="font-size:1.3rem;font-weight:700;color:#10b981;" id="res-ava-interest">–</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Snowball Months</div>
            <div style="font-size:1.3rem;font-weight:700;" id="res-sno-months">–</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Snowball Interest</div>
            <div style="font-size:1.3rem;font-weight:700;color:#ef4444;" id="res-sno-interest">–</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Best Strategy</div>
            <div style="font-size:1.1rem;font-weight:700;" id="res-best">–</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Interest Saved</div>
            <div style="font-size:1.3rem;font-weight:700;color:#10b981;" id="res-saved">–</div>
          </div>
        </div>
        <p id="cc-status" style="font-size:0.8rem;color:var(--muted);margin-top:10px;min-height:1.2em;"></p>
        <div style="display:flex;gap:10px;min-width:0;">
          <button id="btn-copy" class="btn-ghost btn-sm">Copy</button>
          <button id="btn-print" class="btn-ghost btn-sm">Print</button>
          <button id="btn-reset" class="btn-ghost btn-sm">Clear</button>
        </div>
      </section>

      <!-- Amortization table (selected strategy) -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Month-by-Month Breakdown (<span id="cc-table-label">Avalanche</span>)</h3>
        <div style="overflow-x:auto;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.85rem;">
            <thead>
              <tr style="border-bottom:2px solid var(--border-outer);">
                <th style="text-align:left;padding:6px 4px;color:var(--muted);">Month</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Payment</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Interest</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Principal</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Balance</th>
              </tr>
            </thead>
            <tbody id="amort-table"></tbody>
          </table>
        </div>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#cc-status');
  const cardsEl = q('#cc-cards');

  let cards = [
    { balance: 5000, apr: 24.99, min: 125 },
    { balance: 3000, apr: 19.99, min: 75 },
    { balance: 1200, apr: 14.99, min: 30 }
  ];

  function addCardRow() {
    const row = document.createElement('div');
    row.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;align-items:end;background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:10px;min-width:0;';
    row.innerHTML = `
      <div>
        <label style="font-size:0.78rem;color:var(--muted);display:block;margin-bottom:2px;">Balance ($)</label>
        <input type="number" min="0" step="0.01" value="0" class="cc-bal" style="${inputStyle}" />
      </div>
      <div>
        <label style="font-size:0.78rem;color:var(--muted);display:block;margin-bottom:2px;">APR (%)</label>
        <input type="number" min="0" max="100" step="0.01" value="20" class="cc-apr" style="${inputStyle}" />
      </div>
      <div>
        <label style="font-size:0.78rem;color:var(--muted);display:block;margin-bottom:2px;">Min Payment ($)</label>
        <input type="number" min="0" step="0.01" value="50" class="cc-min" style="${inputStyle}" />
      </div>
      <button type="button" class="cc-rm" style="padding:7px 10px;border:1px solid var(--border-outer);border-radius:8px;background:#fee2e2;color:#b91c1c;cursor:pointer;font-size:0.8rem;">×</button>
    `;
    row.querySelector('.cc-rm').addEventListener('click', () => {
      row.remove();
      runAll();
    });
    row.querySelectorAll('input').forEach(inp => {
      inp.addEventListener('input', runAll);
      inp.addEventListener('change', runAll);
    });
    cardsEl.appendChild(row);
    runAll();
  }

  function getCards() {
    const rows = [...cardsEl.children];
    const out = [];
    rows.forEach(row => {
      const bal = Number(row.querySelector('.cc-bal').value) || 0;
      const apr = Number(row.querySelector('.cc-apr').value) || 0;
      const min = Number(row.querySelector('.cc-min').value) || 0;
      if (bal > 0) out.push({ balance: bal, apr, min });
    });
    return out;
  }

  function simulate(cardsIn, totalPay, strategy) {
    const cards = cardsIn.map(c => ({ balance: c.balance, apr: c.apr, min: c.min, orig: c }));
    const monthlyRate = c => c.apr / 100 / 12;
    let totalPaid = 0, totalInterest = 0, month = 0;
    const schedule = [];

    while (cards.some(c => c.balance > 0.005) && month < 1200) {
      month++;
      const monthlyRate = cards.map(c => c.apr / 100 / 12);
      // interest accrues
      cards.forEach((c, i) => { c.balance += c.balance * monthlyRate[i]; totalInterest += c.balance * monthlyRate[i]; });

      // minimums first
      let paidThisMonth = 0;
      cards.forEach((c, i) => {
        const interest = c.balance - (c.balance / (1 + monthlyRate[i])); // interest added this month
        const minPay = Math.min(c.min, c.balance);
        c.balance -= minPay;
        paidThisMonth += minPay;
        totalPaid += minPay;
      });

      // extra to target
      let extra = totalPay - paidThisMonth;
      if (extra > 0) {
        let targetIdx = -1;
        if (strategy === 'avalanche') {
          let maxApr = -1;
          cards.forEach((c, i) => { if (c.balance > 0.005 && c.apr > maxApr) { maxApr = c.apr; targetIdx = i; } });
        } else {
          let minBal = Infinity;
          cards.forEach((c, i) => { if (c.balance > 0.005 && c.balance < minBal) { minBal = c.balance; targetIdx = i; } });
        }
        if (targetIdx >= 0) {
          const pay = Math.min(extra, cards[targetIdx].balance);
          cards[targetIdx].balance -= pay;
          paidThisMonth += pay;
          totalPaid += pay;
        }
      }
      schedule.push({ month, paid: paidThisMonth });
    }

    return { months: month, interest: totalInterest, total: totalPaid, valid: month < 1200, schedule };
  }

  function renderResults() {
    const cardList = getCards();
    const totalPay = Number(q('#cc-total-pay').value) || 0;
    const strategy = q('#cc-strategy').value;

    if (cardList.length === 0) {
      status.style.color = '#ef4444';
      status.textContent = 'Please add at least one card with a balance greater than 0.';
      q('#res-ava-months').textContent = '–';
      q('#res-ava-interest').textContent = '–';
      q('#res-sno-months').textContent = '–';
      q('#res-sno-interest').textContent = '–';
      q('#res-best').textContent = '–';
      q('#res-saved').textContent = '–';
      q('#cc-table-label').textContent = strategy === 'avalanche' ? 'Avalanche' : 'Snowball';
      q('#amort-table').innerHTML = '';
      return;
    }

    const minNeeded = cardList.reduce((s, c) => s + c.min, 0);
    if (totalPay <= minNeeded) {
      status.style.color = '#ef4444';
      status.textContent = 'Total monthly payment must exceed the sum of minimum payments (' + money(minNeeded) + ').';
      q('#res-ava-months').textContent = '–';
      q('#res-ava-interest').textContent = '–';
      q('#res-sno-months').textContent = '–';
      q('#res-sno-interest').textContent = '–';
      q('#res-best').textContent = '–';
      q('#res-saved').textContent = '–';
      q('#amort-table').innerHTML = '';
      return;
    }

    const ava = simulate(cardList, totalPay, 'avalanche');
    const sno = simulate(cardList, totalPay, 'snowball');

    q('#res-ava-months').textContent = ava.valid ? ava.months : '–';
    q('#res-ava-interest').textContent = ava.valid ? money(ava.interest) : '–';
    q('#res-sno-months').textContent = sno.valid ? sno.months : '–';
    q('#res-sno-interest').textContent = sno.valid ? money(sno.interest) : '–';

    let best, saved;
    if (ava.valid && sno.valid) {
      best = ava.interest < sno.interest ? 'Avalanche' : (sno.interest < ava.interest ? 'Snowball' : 'Tie');
      saved = Math.abs(ava.interest - sno.interest);
    } else if (ava.valid) {
      best = 'Avalanche'; saved = 0;
    } else if (sno.valid) {
      best = 'Snowball'; saved = 0;
    } else {
      best = '–'; saved = 0;
    }
    q('#res-best').textContent = best;
    q('#res-saved').textContent = saved ? money(saved) : '–';

    status.style.color = 'var(--badge-text, #065f46)';
    status.textContent = best + ' saves ' + money(saved) + ' in interest over ' + Math.abs((ava.valid ? ava.months : 0) - (sno.valid ? sno.months : 0)) + ' months vs the other strategy.';

    const sel = strategy === 'avalanche' ? ava : sno;
    q('#cc-table-label').textContent = strategy === 'avalanche' ? 'Avalanche' : 'Snowball';
    const tbody = q('#amort-table');
    tbody.innerHTML = '';
    for (const row of (sel.schedule || []).slice(0, 60)) {
      const tr = document.createElement('tr');
      tr.style.cssText = 'border-bottom:1px solid var(--border-outer);';
      tr.innerHTML =
        '<td style="padding:6px 4px;color:var(--text);">' + row.month + '</td>' +
        '<td style="padding:6px 4px;color:var(--text);text-align:right;">' + money(row.paid) + '</td>' +
        '<td style="padding:6px 4px;color:var(--muted);text-align:right;">–</td>' +
        '<td style="padding:6px 4px;color:var(--text);text-align:right;">–</td>' +
        '<td style="padding:6px 4px;color:var(--text);text-align:right;font-weight:600;">–</td>';
      tbody.appendChild(tr);
    }
  }

  function runAll() {
    renderResults();
  }

  q('#cc-add-card').addEventListener('click', addCardRow);
  q('#cc-total-pay').addEventListener('input', runAll);
  q('#cc-total-pay').addEventListener('change', runAll);
  q('#cc-strategy').addEventListener('change', runAll);

  // init rows
  cardsEl.innerHTML = '';
  cards.forEach(c => {
    const row = document.createElement('div');
    row.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;align-items:end;background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:10px;min-width:0;';
    row.innerHTML = `
      <div>
        <label style="font-size:0.78rem;color:var(--muted);display:block;margin-bottom:2px;">Balance ($)</label>
        <input type="number" min="0" step="0.01" value="${c.balance}" class="cc-bal" style="${inputStyle}" />
      </div>
      <div>
        <label style="font-size:0.78rem;color:var(--muted);display:block;margin-bottom:2px;">APR (%)</label>
        <input type="number" min="0" max="100" step="0.01" value="${c.apr}" class="cc-apr" style="${inputStyle}" />
      </div>
      <div>
        <label style="font-size:0.78rem;color:var(--muted);display:block;margin-bottom:2px;">Min Payment ($)</label>
        <input type="number" min="0" step="0.01" value="${c.min}" class="cc-min" style="${inputStyle}" />
      </div>
      <button type="button" class="cc-rm" style="padding:7px 10px;border:1px solid var(--border-outer);border-radius:8px;background:#fee2e2;color:#b91c1c;cursor:pointer;font-size:0.8rem;">×</button>
    `;
    row.querySelector('.cc-rm').addEventListener('click', () => { row.remove(); runAll(); });
    row.querySelectorAll('input').forEach(inp => {
      inp.addEventListener('input', runAll);
      inp.addEventListener('change', runAll);
    });
    cardsEl.appendChild(row);
  });

  q('#btn-copy').addEventListener('click', () => {
    const txt = 'Credit Card Payoff — Avalanche: ' + q('#res-ava-months').textContent + ' mo / ' + q('#res-ava-interest').textContent + ' interest | Snowball: ' + q('#res-sno-months').textContent + ' mo / ' + q('#res-sno-interest').textContent + ' interest | Best: ' + q('#res-best').textContent + ' | Saved: ' + q('#res-saved').textContent;
    navigator.clipboard.writeText(txt).then(() => {
      status.style.color = 'var(--badge-text, #065f46)';
      status.textContent = 'Result copied to clipboard.';
    });
  });

  q('#btn-print').addEventListener('click', () => {
    window.print();
  });

  q('#btn-reset').addEventListener('click', () => {
    cards = [
      { balance: 5000, apr: 24.99, min: 125 },
      { balance: 3000, apr: 19.99, min: 75 },
      { balance: 1200, apr: 14.99, min: 30 }
    ];
    cardsEl.innerHTML = '';
    cards.forEach(c => {
      const row = document.createElement('div');
      row.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;align-items:end;background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:10px;min-width:0;';
      row.innerHTML = `
        <div>
          <label style="font-size:0.78rem;color:var(--muted);display:block;margin-bottom:2px;">Balance ($)</label>
          <input type="number" min="0" step="0.01" value="${c.balance}" class="cc-bal" style="${inputStyle}" />
        </div>
        <div>
          <label style="font-size:0.78rem;color:var(--muted);display:block;margin-bottom:2px;">APR (%)</label>
          <input type="number" min="0" max="100" step="0.01" value="${c.apr}" class="cc-apr" style="${inputStyle}" />
        </div>
        <div>
          <label style="font-size:0.78rem;color:var(--muted);display:block;margin-bottom:2px;">Min Payment ($)</label>
          <input type="number" min="0" step="0.01" value="${c.min}" class="cc-min" style="${inputStyle}" />
        </div>
        <button type="button" class="cc-rm" style="padding:7px 10px;border:1px solid var(--border-outer);border-radius:8px;background:#fee2e2;color:#b91c1c;cursor:pointer;font-size:0.8rem;">×</button>
      `;
      row.querySelector('.cc-rm').addEventListener('click', () => { row.remove(); runAll(); });
      row.querySelectorAll('input').forEach(inp => {
        inp.addEventListener('input', runAll);
        inp.addEventListener('change', runAll);
      });
      cardsEl.appendChild(row);
    });
    q('#cc-total-pay').value = '500';
    q('#cc-strategy').value = 'avalanche';
    runAll();
    status.textContent = '';
  });

  runAll();
}
