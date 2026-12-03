/*
 * US Sales Tax Calculator — 100% client-side.
 * Calculate state sales tax for any US state, tax-inclusive or tax-exclusive pricing.
 * No uploads, no sign-up, everything runs locally in your browser.
 */

const STATE_TAX = {
  AL: 4.00, AK: 0.00, AZ: 5.60, AR: 6.50, CA: 7.25, CO: 2.90, CT: 6.35, DE: 0.00,
  FL: 6.00, GA: 4.00, HI: 4.00, ID: 6.00, IL: 6.25, IN: 7.00, IA: 6.00, KS: 6.50,
  KY: 6.00, LA: 4.45, ME: 5.50, MD: 6.00, MA: 6.25, MI: 6.00, MN: 6.875, MS: 7.00,
  MO: 4.225, MT: 0.00, NE: 5.50, NV: 6.85, NH: 0.00, NJ: 6.625, NM: 5.125, NY: 4.00,
  NC: 4.75, ND: 5.00, OH: 5.75, OK: 4.50, OR: 0.00, PA: 6.00, RI: 7.00, SC: 6.00,
  SD: 4.50, TN: 7.00, TX: 6.25, UT: 4.85, VT: 6.00, VA: 4.30, WA: 0.00, WV: 6.00,
  WI: 5.00, WY: 4.00, DC: 6.00
};

const STATE_NAMES = {
  AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California',
  CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', FL: 'Florida', GA: 'Georgia',
  HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas',
  KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts',
  MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana',
  NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico',
  NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma',
  OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota',
  TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia',
  WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming', DC: 'District of Columbia'
};

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

function money(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(n || 0);
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- Price input -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          Price
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Price ($)</label>
            <input id="st-price" type="number" min="0" step="0.01" value="100" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Calculation Mode</label>
            <select id="st-mode" style="${selectStyle}">
              <option value="exclusive">Price + Tax (tax is added on top)</option>
              <option value="inclusive">Price Includes Tax (tax is inside the price)</option>
            </select>
          </div>
        </div>
      </section>

      <!-- State selection -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0"/><circle cx="12" cy="10" r="3"/></svg>
          US State
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;min-width:0;">
          <div style="grid-column:1 / -1;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Select State</label>
            <select id="st-state" style="${selectStyle}">
              <option value="">None — No Sales Tax</option>
              ${Object.entries(STATE_TAX).map(([code, rate]) => `<option value="${code}">${STATE_NAMES[code]} (${rate}%)</option>`).join('')}
            </select>
          </div>
        </div>
      </section>

      <!-- Results -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l3 3 9-9"/></svg>
          Result
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;margin-bottom:14px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Net Price</div>
            <div style="font-size:1.3rem;font-weight:700;" id="res-net">$0.00</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Sales Tax</div>
            <div style="font-size:1.3rem;font-weight:700;color:#10b981;" id="res-tax">$0.00</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Gross Total</div>
            <div style="font-size:1.3rem;font-weight:700;" id="res-gross">$0.00</div>
          </div>
        </div>
        <div style="display:flex;gap:10px;min-width:0;">
          <button id="btn-copy" class="btn-ghost btn-sm">Copy</button>
          <button id="btn-print" class="btn-ghost btn-sm">Print</button>
          <button id="btn-reset" class="btn-ghost btn-sm">Clear</button>
        </div>
        <p id="inv-status" style="font-size:0.8rem;color:var(--muted);margin-top:10px;min-height:1.2em;"></p>
      </section>

      <!-- Rate table -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">State Sales Tax Rates</h3>
        <div style="overflow-x:auto;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.85rem;">
            <thead>
              <tr style="border-bottom:2px solid var(--border-outer);">
                <th style="text-align:left;padding:6px 4px;color:var(--muted);">State</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Rate</th>
                <th style="text-align:left;padding:6px 4px;color:var(--muted);">State</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Rate</th>
                <th style="text-align:left;padding:6px 4px;color:var(--muted);">State</th>
                <th style="text-align:right;padding:6px 4px;color:var(--muted);">Rate</th>
              </tr>
            </thead>
            <tbody id="rate-table"></tbody>
          </table>
        </div>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#inv-status');

  function compute() {
    const price = Number(q('#st-price').value) || 0;
    const mode = q('#st-mode').value;
    const state = q('#st-state').value;
    const rate = STATE_TAX[state] || 0;

    let net, tax, gross;

    if (mode === 'exclusive') {
      net = price;
      tax = price * (rate / 100);
      gross = price + tax;
    } else {
      gross = price;
      net = price / (1 + rate / 100);
      tax = price - net;
    }

    return { net, tax, gross, rate, state, mode, price };
  }

  function render(r) {
    if (!r) return;

    q('#res-net').textContent = money(r.net);
    q('#res-tax').textContent = money(r.tax);
    q('#res-gross').textContent = money(r.gross);

    const stateName = r.state ? STATE_NAMES[r.state] : 'None';
    status.style.color = 'var(--badge-text, #065f46)';
    status.textContent = stateName + ' — ' + r.rate + '% sales tax. Mode: ' + (r.mode === 'exclusive' ? 'Tax added on top' : 'Price includes tax') + '.';
  }

  function renderRates() {
    const entries = Object.entries(STATE_TAX);
    const third = Math.ceil(entries.length / 3);
    const col1 = entries.slice(0, third);
    const col2 = entries.slice(third, third * 2);
    const col3 = entries.slice(third * 2);
    const rows = Math.max(col1.length, col2.length, col3.length);

    const tbody = q('#rate-table');
    tbody.innerHTML = '';
    for (let i = 0; i < rows; i++) {
      const tr = document.createElement('tr');
      tr.style.cssText = 'border-bottom:1px solid var(--border-outer);';
      const cells = [col1[i], col2[i], col3[i]].map(entry => {
        if (!entry) return '<td style="padding:6px 4px;color:var(--muted);"></td><td style="padding:6px 4px;color:var(--muted);text-align:right;"></td>';
        const [code, rate] = entry;
        return '<td style="padding:6px 4px;color:var(--text);">' + STATE_NAMES[code] + '</td><td style="padding:6px 4px;color:var(--muted);text-align:right;">' + rate + '%</td>';
      }).join('');
      tr.innerHTML = cells;
      tbody.appendChild(tr);
    }
  }

  function runAll() {
    const r = compute();
    render(r);
  }

  const inputs = container.querySelectorAll('input, select');
  inputs.forEach(inp => {
    inp.addEventListener('input', runAll);
    inp.addEventListener('change', runAll);
  });

  q('#btn-copy').addEventListener('click', () => {
    const txt = 'Net: ' + q('#res-net').textContent + ' | Tax: ' + q('#res-tax').textContent + ' | Total: ' + q('#res-gross').textContent;
    navigator.clipboard.writeText(txt).then(() => {
      status.style.color = 'var(--badge-text, #065f46)';
      status.textContent = 'Result copied to clipboard.';
    });
  });

  q('#btn-print').addEventListener('click', () => {
    window.print();
  });

  q('#btn-reset').addEventListener('click', () => {
    q('#st-price').value = '100';
    q('#st-mode').value = 'exclusive';
    q('#st-state').value = '';
    runAll();
    status.textContent = '';
  });

  renderRates();
  runAll();
}
