/*
 * GTA 6 Pre-Order Price Calculator — 100% client-side.
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

const EDITIONS=[{id:'standard',name:'Standard Edition',usd:69.99,items:['Base game','GTA Online access']},{id:'deluxe',name:'Deluxe Edition (est.)',usd:99.99,items:['Base game','Bonus cash','Extra vehicles/cosmetics']},{id:'collectors',name:"Collector's Edition (est.)",usd:249.99,items:['Deluxe content','Physical collectibles','Steelbook/map (rumored)']}];
const RATES={USD:1,EUR:0.92,GBP:0.79,INR:83.5,CAD:1.36,AUD:1.52};
const TAX={US:0.07,UK:0.2,EU:0.21,IN:0.18,CA:0.13,AU:0.1,NONE:0};
export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Pre-Order Price Calculator</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Estimate your GTA 6 pre-order total by edition, country currency, and tax. Prices are estimates until Rockstar confirms.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Edition</label><select id="po-ed" style="${inputStyle}">${EDITIONS.map(e=>`<option value="${e.id}">${e.name}</option>`).join('')}</select></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Currency</label><select id="po-cur" style="${inputStyle}">${Object.keys(RATES).map(c=>`<option value="${c}" ${c==='USD'?'selected':''}>${c}</option>`).join('')}</select></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Tax region</label><select id="po-tax" style="${inputStyle}"><option value="US">US (7% est.)</option><option value="UK">UK VAT (20%)</option><option value="EU">EU VAT (21%)</option><option value="IN">India GST (18%)</option><option value="CA">Canada (13%)</option><option value="AU">Australia (10%)</option><option value="NONE">No tax / included</option></select></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Quantity</label><input id="po-qty" type="number" min="1" max="10" value="1" style="${inputStyle}"/></div>
      </div>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Price Breakdown</h3>
      <div id="po-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;"></div>
      <div id="po-includes" style="margin-top:14px;font-size:0.85rem;color:var(--muted);"></div>
      <div style="margin-top:14px;padding:12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);">
        <div style="font-size:0.85rem;font-weight:700;margin-bottom:8px;">Budget Plan (gameplay prep)</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;">
          <div><label style="font-size:0.78rem;color:var(--muted);">Can save per week</label><input id="po-save" type="number" min="1" value="20" style="${inputStyle}"/></div>
          <div><label style="font-size:0.78rem;color:var(--muted);">Weeks until you buy</label><input id="po-weeks" type="number" min="1" value="8" style="${inputStyle}"/></div>
        </div>
        <div id="po-plan" style="margin-top:10px;font-size:0.85rem;color:var(--muted);"></div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;"><button id="po-copy" class="btn-ghost btn-sm" type="button">Copy Result</button><button id="po-share" class="btn-ghost btn-sm" type="button">Copy Result Link</button></div>
      <p id="po-msg" style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;"></p>
    </section>
    <p style="font-size:0.75rem;color:var(--muted);margin:0;">Fan estimate only. Official GTA 6 pricing will be confirmed by Rockstar/retailers.</p>
  </div>`;
  const ed=container.querySelector('#po-ed'); const cur=container.querySelector('#po-cur'); const tax=container.querySelector('#po-tax'); const qty=container.querySelector('#po-qty');
  const cards=container.querySelector('#po-cards'); const inc=container.querySelector('#po-includes'); const msg=container.querySelector('#po-msg');
  function render(){
    const e=EDITIONS.find(x=>x.id===ed.value); const c=cur.value; const t=TAX[tax.value]; const q=Math.max(1,Math.min(10,+qty.value||1));
    const base=e.usd*RATES[c]*q; const taxAmt=base*t; const total=base+taxAmt;
    cards.innerHTML=[['Base price',money(base,c)],['Tax',money(taxAmt,c)],['Total',money(total,c)],['Per copy',money(total/q,c)]].map(([l,v])=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;min-width:0;"><div style="font-size:0.78rem;color:var(--muted);">${l}</div><div style="font-size:1.1rem;font-weight:700;margin-top:4px;">${v}</div></div>`).join('');
    inc.innerHTML='<strong style="color:var(--text);">Includes (est.):</strong> '+e.items.join(' · ');
    const save=Math.max(1,+container.querySelector('#po-save').value||20);
    const weeks=Math.max(1,+container.querySelector('#po-weeks').value||8);
    const saved=save*weeks; const gap=total-saved;
    container.querySelector('#po-plan').innerHTML = gap<=0
      ? `✅ You can afford it. You'll save ${money(saved,c)} in ${weeks} weeks (extra ${money(saved-total,c)}).`
      : `⚠️ Short by ${money(gap,c)}. Save ${money(Math.ceil(gap/weeks),c)}/week more, or extend by ${Math.ceil(gap/save)} weeks.`;
    return {e,c,total,q};
  }
  [ed,cur,tax,qty].forEach(el=>el.addEventListener('input',render));
  container.querySelector('#po-save').addEventListener('input',render);
  container.querySelector('#po-weeks').addEventListener('input',render);
  container.querySelector('#po-copy').addEventListener('click',async()=>{const r=render(); await copyText(`GTA 6 ${r.e.name} x${r.q} estimated total: ${money(r.total,r.c)}. https://toolsmaya.com/?tool=gta-6-preorder-price-calculator`,msg,'Copied.');});
  container.querySelector('#po-share').addEventListener('click',async()=>{await copyText('https://toolsmaya.com/?tool=gta-6-preorder-price-calculator',msg,'Link copied.');});
  render();
}
