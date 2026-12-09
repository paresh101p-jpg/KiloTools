/*
 * GTA 6 Drug Deal Tracker — 100% client-side.
 * Track street-level deals, supply costs, profit margins, and heat risk.
 */
export function mount(container) {
  container.innerHTML = '';

  const wrap = document.createElement('div');
  wrap.style.cssText = 'width:100%;max-width:720px;margin:0 auto;display:flex;flex-direction:column;gap:14px;';

  const form = document.createElement('div');
  form.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;background:var(--surface,rgba(255,255,255,0.04));padding:14px;border-radius:12px;border:1px solid var(--border,rgba(255,255,255,0.1));';

  const makeInput = (label, type, val, min) => {
    const box = document.createElement('label');
    box.style.cssText = 'display:flex;flex-direction:column;gap:4px;flex:1 1 140px;min-width:0;font-size:13px;';
    box.textContent = label;
    const inp = document.createElement('input');
    inp.type = type;
    inp.value = val;
    if (min !== undefined) inp.min = min;
    inp.style.cssText = 'width:100%;padding:8px 10px;border-radius:8px;border:1px solid var(--border,rgba(255,255,255,0.15));background:var(--bg,#111);color:inherit;box-sizing:border-box;';
    box.appendChild(inp);
    return { box, inp };
  };

  const product = makeInput('Product', 'text', 'Vice Dust');
  const qty = makeInput('Units', 'number', '25', '1');
  const buy = makeInput('Buy $/unit', 'number', '120', '0');
  const sell = makeInput('Sell $/unit', 'number', '260', '0');

  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.textContent = 'Log Deal';
  addBtn.style.cssText = 'padding:9px 16px;border-radius:8px;border:none;background:#10b981;color:#fff;font-weight:600;cursor:pointer;';

  form.append(product.box, qty.box, buy.box, sell.box, addBtn);

  const summary = document.createElement('div');
  summary.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;';

  const list = document.createElement('div');
  list.style.cssText = 'display:flex;flex-direction:column;gap:8px;';

  const deals = [];

  const render = () => {
    summary.innerHTML = '';
    list.innerHTML = '';
    const totalProfit = deals.reduce((s, d) => s + (d.sell - d.buy) * d.qty, 0);
    const totalRev = deals.reduce((s, d) => s + d.sell * d.qty, 0);

    const card = (title, val) => {
      const c = document.createElement('div');
      c.style.cssText = 'flex:1 1 160px;min-width:0;padding:12px;border-radius:10px;background:var(--surface,rgba(255,255,255,0.04));border:1px solid var(--border,rgba(255,255,255,0.1));';
      const t = document.createElement('div');
      t.style.cssText = 'font-size:12px;opacity:0.7;';
      t.textContent = title;
      const v = document.createElement('div');
      v.style.cssText = 'font-size:20px;font-weight:700;margin-top:4px;';
      v.textContent = val;
      c.append(t, v);
      return c;
    };

    summary.append(
      card('Deals Logged', String(deals.length)),
      card('Total Revenue', '$' + totalRev.toLocaleString()),
      card('Net Profit', '$' + totalProfit.toLocaleString())
    );

    deals.forEach((d, idx) => {
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;border-radius:8px;background:var(--surface,rgba(255,255,255,0.03));border:1px solid var(--border,rgba(255,255,255,0.08));';
      const info = document.createElement('span');
      const profit = (d.sell - d.buy) * d.qty;
      info.textContent = `${d.name} (${d.qty}x) — Profit: $${profit.toLocaleString()}`;
      const del = document.createElement('button');
      del.type = 'button';
      del.textContent = 'Remove';
      del.style.cssText = 'padding:4px 10px;border-radius:6px;border:1px solid rgba(255,255,255,0.2);background:transparent;color:inherit;cursor:pointer;';
      del.addEventListener('click', () => { deals.splice(idx, 1); render(); });
      row.append(info, del);
      list.appendChild(row);
    });
  };

  addBtn.addEventListener('click', () => {
    deals.unshift({
      name: (product.inp.value || 'Package').trim(),
      qty: Math.max(1, Number(qty.inp.value) || 1),
      buy: Math.max(0, Number(buy.inp.value) || 0),
      sell: Math.max(0, Number(sell.inp.value) || 0)
    });
    render();
  });

  wrap.append(form, summary, list);
  container.appendChild(wrap);
  render();
}
