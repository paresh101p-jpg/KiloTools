/*
 * US 1099 Freelance Invoice PDF Maker — 100% client-side.
 * Creates clean, print-ready US invoices with state sales tax and instant PDF download.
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

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

function money(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n || 0);
}

// Escape user-controlled text before inserting into the print invoice HTML (XSS prevention).
function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmtDate(d) {
  if (!d) return '';
  const date = new Date(d);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export function mount(container) {
  const today = new Date().toISOString().split('T')[0];
  const due = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];
  const invNo = 'INV-' + Math.floor(100000 + Math.random() * 900000);

  let items = [
    { desc: 'Freelance Consulting Services', qty: 1, rate: 0 }
  ];

  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- Header / Business Info -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/></svg>
          Business Details
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Business Name</label>
            <input id="biz-name" type="text" placeholder="Your business name" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Email</label>
            <input id="biz-email" type="email" placeholder="you@business.com" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Phone</label>
            <input id="biz-phone" type="tel" placeholder="+1 (555) 000-0000" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">EIN / Tax ID</label>
            <input id="biz-ein" type="text" placeholder="XX-XXXXXXX" style="${inputStyle}" />
          </div>
          <div style="grid-column:1 / -1;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Address</label>
            <input id="biz-addr" type="text" placeholder="Street, City, State ZIP" style="${inputStyle}" />
          </div>
        </div>
      </section>

      <!-- Client Info -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><polyline points="17 17 13 13 7 17"/></svg>
          Client Details
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Client Name</label>
            <input id="client-name" type="text" placeholder="Client or company name" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Client Email</label>
            <input id="client-email" type="email" placeholder="client@company.com" style="${inputStyle}" />
          </div>
          <div style="grid-column:1 / -1;">
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Client Address</label>
            <input id="client-addr" type="text" placeholder="Street, City, State ZIP" style="${inputStyle}" />
          </div>
        </div>
      </section>

      <!-- Invoice Meta -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="18" height="15" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
          Invoice Details
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Invoice Number</label>
            <input id="inv-number" type="text" value="${invNo}" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Invoice Date</label>
            <input id="inv-date" type="date" value="${today}" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Due Date</label>
            <input id="inv-due" type="date" value="${due}" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">State (for Sales Tax)</label>
            <select id="inv-state" style="${selectStyle}">
              <option value="">None — No Sales Tax</option>
              ${Object.entries(STATE_TAX).map(([code, rate]) => `<option value="${code}">${STATE_NAMES[code]} (${rate}%)</option>`).join('')}
            </select>
          </div>
        </div>
      </section>

      <!-- Line Items -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="margin:0;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
            <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="3" x2="21" y2="21"/><line x1="17" y1="3" x2="17" y2="21"/></svg>
            Line Items
          </h3>
          <button id="add-item" class="btn-ghost btn-sm" style="padding:6px 10px;font-size:0.82rem;">+ Add Item</button>
        </div>
        <div id="items-list" style="display:grid;gap:10px;min-width:0;"></div>
      </section>

      <!-- Totals -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;justify-content:space-between;gap:16px;min-width:0;">
          <div style="flex:1;">
            <div style="display:flex;justify-content:space-between;font-size:0.9rem;color:var(--muted);padding:6px 0;border-bottom:1px solid var(--border-outer);">
              <span>Subtotal</span><span id="tot-subtotal">${money(0)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:0.9rem;color:var(--muted);padding:6px 0;border-bottom:1px solid var(--border-outer);">
              <span>Sales Tax</span><span id="tot-tax">${money(0)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:1.1rem;font-weight:700;color:var(--text);padding:8px 0;">
              <span>Total</span><span id="tot-total">${money(0)}</span>
            </div>
          </div>
        </div>
        <div style="margin-top:14px;display:flex;gap:8px;min-width:0;">
          <button id="btn-print" class="btn-primary" style="flex:1;padding:12px;font-size:0.95rem;">Print / Save PDF</button>
          <button id="btn-reset" class="btn-ghost" style="flex:0 0 auto;padding:12px 18px;font-size:0.9rem;">Clear All</button>
        </div>
        <p id="inv-status" style="font-size:0.8rem;color:var(--muted);margin-top:10px;min-height:1.2em;"></p>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#inv-status');

  // ----- items list -----
  const itemsList = q('#items-list');

  function renderItems() {
    itemsList.innerHTML = '';
    items.forEach((it, i) => {
      const row = document.createElement('div');
      row.style.cssText = 'display:grid;grid-template-columns:2fr 1fr 1fr 1fr auto;gap:10px;align-items:center;background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:10px;min-width:0;';
      row.innerHTML = `
        <input type="text" value="${esc(it.desc)}" placeholder="Item description" style="${inputStyle}font-size:0.88rem;" data-i="${i}" data-field="desc" />
        <input type="number" value="${it.qty}" min="1" step="1" placeholder="Qty" style="width:70px;padding:8px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.88rem;" data-i="${i}" data-field="qty" />
        <input type="number" value="${it.rate}" min="0" step="0.01" placeholder="Rate" style="width:90px;padding:8px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.88rem;" data-i="${i}" data-field="rate" />
        <span style="font-family:ui-monospace,monospace;text-align:right;color:var(--muted);font-size:0.88rem;" data-i="${i}" class="line-amt">${money(it.qty * it.rate)}</span>
        <button type="button" class="btn-ghost btn-sm" style="padding:4px 8px;font-size:0.8rem;color:#ef4444;" data-i="${i}" data-action="remove">×</button>
      `;
      itemsList.appendChild(row);
    });
    bindItemEvents();
    calcTotals();
  }

  function bindItemEvents() {
    itemsList.querySelectorAll('input[data-field]').forEach(inp => {
      inp.addEventListener('input', (e) => {
        const i = Number(e.target.dataset.i);
        const field = e.target.dataset.field;
        const val = e.target.value;
        if (field === 'desc') items[i].desc = val;
        else if (field === 'qty') items[i].qty = Math.max(1, Number(val) || 1);
        else if (field === 'rate') items[i].rate = Math.max(0, Number(val) || 0);
        renderItems();
      });
    });
    itemsList.querySelectorAll('button[data-action="remove"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const i = Number(e.target.dataset.i);
        items.splice(i, 1);
        if (items.length === 0) items.push({ desc: '', qty: 1, rate: 0 });
        renderItems();
      });
    });
  }

  q('#add-item').addEventListener('click', () => {
    items.push({ desc: '', qty: 1, rate: 0 });
    renderItems();
  });

  // ----- totals -----
  function calcTotals() {
    const subtotal = items.reduce((s, it) => s + (it.qty * it.rate), 0);
    const state = q('#inv-state').value;
    const rate = STATE_TAX[state] || 0;
    const tax = subtotal * (rate / 100);
    const total = subtotal + tax;

    q('#tot-subtotal').textContent = money(subtotal);
    q('#tot-tax').textContent = money(tax);
    q('#tot-total').textContent = money(total);
  }

  [q('#inv-state')].forEach(el => el.addEventListener('change', calcTotals));

  // ----- print / PDF -----
  q('#btn-print').addEventListener('click', () => {
    const biz = {
      name: q('#biz-name').value || 'Your Business',
      email: q('#biz-email').value || '',
      phone: q('#biz-phone').value || '',
      ein: q('#biz-ein').value || '',
      addr: q('#biz-addr').value || ''
    };
    const client = {
      name: q('#client-name').value || 'Client',
      email: q('#client-email').value || '',
      addr: q('#client-addr').value || ''
    };
    const meta = {
      number: q('#inv-number').value || 'INV-000',
      date: q('#inv-date').value || '',
      due: q('#inv-due').value || '',
      state: q('#inv-state').value || ''
    };

    if (!biz.name || !client.name) {
      status.style.color = '#ef4444';
      status.textContent = 'Please enter at least Business Name and Client Name.';
      return;
    }

    const printHtml = `
<html><head><meta charset="UTF-8"><title>Invoice ${esc(meta.number)}</title>
<style>
@page { size: Letter; margin: 12mm; }
body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 11px; color: #0f172a; margin: 0; }
.invoice { max-width: 720px; margin: 0 auto; padding: 20px; }
.header { display: flex; justify-content: space-between; border-bottom: 2px solid #0f172a; padding-bottom: 16px; margin-bottom: 24px; }
.biz h1 { margin: 0; font-size: 20px; letter-spacing: -0.5px; }
.biz p { margin: 2px 0; font-size: 11px; color: #475569; }
.meta { text-align: right; }
.meta div { margin: 2px 0; font-size: 11px; color: #475569; }
.clients { display: flex; justify-content: space-between; margin-bottom: 24px; }
.client-box, .biz-box { font-size: 11px; color: #475569; }
.client-box strong, .biz-box strong { color: #0f172a; }
table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
th { text-align: left; font-size: 10px; color: #64748b; border-bottom: 2px solid #0f172a; padding: 8px 4px; }
td { padding: 10px 4px; border-bottom: 1px solid #e2e8f0; font-size: 11px; }
td.amt { text-align: right; }
.totals { text-align: right; }
.totals table { width: auto; margin: 0; }
.totals td { border: none; padding: 6px 4px; font-size: 11px; }
.totals .total-row { font-weight: 700; font-size: 13px; color: #0f172a; border-top: 2px solid #0f172a; }
.footer { margin-top: 30px; font-size: 9px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 10px; }
@media print { body { background: #fff; } .no-print { display: none !important; } }
</style></head>
<body>
<div class="invoice">
  <div class="header">
    <div class="biz">
      <h1>${esc(biz.name)}</h1>
      ${biz.ein ? `<p>EIN: ${esc(biz.ein)}</p>` : ''}
      <p>${esc(biz.addr)}</p>
      <p>${esc(biz.email)} · ${esc(biz.phone)}</p>
    </div>
    <div class="meta">
      <div><strong>INVOICE</strong></div>
      <div><strong>No:</strong> ${esc(meta.number)}</div>
      <div><strong>Date:</strong> ${esc(meta.date)}</div>
      <div><strong>Due:</strong> ${esc(meta.due)}</div>
    </div>
  </div>
  <div class="clients">
    <div class="biz-box">
      <strong>From:</strong><br>${esc(biz.name)}<br>${esc(biz.addr)}<br>${esc(biz.email)}<br>${esc(biz.phone)}
    </div>
    <div class="client-box">
      <strong>To:</strong><br>${esc(client.name)}<br>${esc(client.addr)}<br>${esc(client.email)}
    </div>
  </div>
  <table>
    <thead><tr>
      <th style="width:45%">Description</th>
      <th style="width:12%">Qty</th>
      <th style="width:18%" class="amt">Rate</th>
      <th style="width:18%" class="amt">Amount</th>
    </tr></thead>
    <tbody>
      ${items.map(it => `
        <tr>
          <td>${esc(it.desc || '—')}</td>
          <td>${it.qty}</td>
          <td class="amt">${money(it.rate)}</td>
          <td class="amt">${money(it.qty * it.rate)}</td>
        </tr>
      `).join('')}
    </tbody>
  </table>
  <div class="totals">
    <table>
      <tr><td style="text-align:right">Subtotal</td><td style="text-align:right">${money(items.reduce((s,it)=>s+(it.qty*it.rate),0))}</td></tr>
      <tr>
        <td style="text-align:right">Sales Tax (${meta.state ? STATE_NAMES[meta.state] : 'None'})</td>
        <td style="text-align:right">${money(items.reduce((s,it)=>s+(it.qty*it.rate),0) * ((STATE_TAX[meta.state]||0)/100))}</td>
      </tr>
      <tr class="total-row"><td style="text-align:right">Total</td><td style="text-align:right">${money(items.reduce((s,it)=>s+(it.qty*it.rate),0) * (1 + ((STATE_TAX[meta.state]||0)/100)))}</td></tr>
    </table>
  </div>
  <div class="footer">Generated by KiloTools — 100% local, no uploads. This invoice is for your records.</div>
</div>
<script>window.print();</script>
</body></html>
    `;

    const win = window.open('', '_blank');
    win.document.documentElement.innerHTML = printHtml;
    status.style.color = 'var(--badge-text, #065f46)';
    status.textContent = 'Invoice ready — print or save as PDF from your browser.';
  });

  q('#btn-reset').addEventListener('click', () => {
    if (!confirm('Clear all invoice data?')) return;
    q('#biz-name').value = '';
    q('#biz-email').value = '';
    q('#biz-phone').value = '';
    q('#biz-ein').value = '';
    q('#biz-addr').value = '';
    q('#client-name').value = '';
    q('#client-email').value = '';
    q('#client-addr').value = '';
    q('#inv-number').value = invNo;
    q('#inv-date').value = today;
    q('#inv-due').value = due;
    q('#inv-state').value = '';
    items = [{ desc: '', qty: 1, rate: 0 }];
    renderItems();
    status.textContent = '';
  });

  renderItems();
}
