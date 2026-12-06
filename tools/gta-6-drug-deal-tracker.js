
/*
 * GTA 6 Drug Deal Tracker — 100% client-side.
 */const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Drug Deal Tracker</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Track buy/sell prices and profit per run to pick the best deal.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Product</label><input id="dd-name" type="text" value="Product A" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Buy price / unit</label><input id="dd-buy" type="number" min="0" value="2000" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Sell price / unit</label><input id="dd-sell" type="number" min="0" value="3500" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Units</label><input id="dd-units" type="number" min="1" value="20" style="${inputStyle}"/></div>
      </div>
      <button id="dd-add" class="btn-outline btn-sm" type="button" style="margin-top:14px;">Add Deal</button>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Deals (best profit first)</h3>
      <div id="dd-list" style="display:grid;gap:8px;min-width:0;"></div>
    </section>
  </div>`;
  const name=container.querySelector('#dd-name'); const buy=container.querySelector('#dd-buy'); const sell=container.querySelector('#dd-sell'); const units=container.querySelector('#dd-units'); const list=container.querySelector('#dd-list');
  let items=[];
  function render(){ const sorted=[...items].sort((a,b)=>((b.sell-b.buy)*b.units)-((a.sell-a.buy)*a.units)); list.innerHTML=sorted.map((it,i)=>{const profit=(it.sell-it.buy)*it.units; return `<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);min-width:0;"><div><strong>${it.name}</strong><div style="font-size:0.78rem;color:var(--muted);">Buy $${it.buy} / Sell $${it.sell} x ${it.units}</div></div><strong style="color:#22c55e;">+$${profit.toLocaleString()}</strong></div>`;}).join('')||'<p style="color:var(--muted);font-size:0.85rem;">No deals yet. Add one.</p>'; }
  container.querySelector('#dd-add').addEventListener('click',()=>{items.push({name:(name.value||'Deal').slice(0,24),buy:+buy.value||0,sell:+sell.value||0,units:+units.value||1}); render();}); render();
}
