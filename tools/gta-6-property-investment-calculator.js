
/*
 * GTA 6 Property Investment Calculator — 100% client-side.
 */const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Property Investment Calculator</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Compare safehouses and businesses by ROI. Find best investment for your playstyle.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Property price</label><input id="pi-price" type="number" min="0" value="1500000" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Daily income (passive)</label><input id="pi-daily" type="number" min="0" value="45000" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Daily upkeep/cost</label><input id="pi-cost" type="number" min="0" value="8000" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Currency</label><select id="pi-cur" style="${inputStyle}"><option value="USD">GTA $ (USD)</option><option value="INR">INR (₹)</option><option value="EUR">EUR (€)</option></select></div>
      </div>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">ROI Result</h3>
      <div id="pi-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;"></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;"><button id="pi-copy" class="btn-ghost btn-sm" type="button">Copy Result</button><button id="pi-share" class="btn-ghost btn-sm" type="button">Copy Link</button></div>
      <p id="pi-msg" style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;"></p>
    </section>
  </div>`;
  const price=container.querySelector('#pi-price'); const daily=container.querySelector('#pi-daily'); const cost=container.querySelector('#pi-cost'); const cur=container.querySelector('#pi-cur');
  const cards=container.querySelector('#pi-cards'); const msg=container.querySelector('#pi-msg');
  function render(){
    const p=+price.value||0, d=+daily.value||0, c=+cost.value||0; const net=Math.max(0,d-c);
    const roiDays=net>0?p/net:0; const monthly=net*30; const yearly=net*365;
    cards.innerHTML=[['Net / day',money(net,cur.value)],['Monthly net',money(monthly,cur.value)],['Yearly net',money(yearly,cur.value)],['ROI time',roiDays>0?roiDays.toFixed(1)+' days':'—']].map(([l,v])=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;min-width:0;"><div style="font-size:0.78rem;color:var(--muted);">${l}</div><div style="font-size:1.1rem;font-weight:700;margin-top:4px;">${v}</div></div>`).join('');
    return {net,roiDays};
  }
  [price,daily,cost,cur].forEach(el=>el.addEventListener('input',render));
  container.querySelector('#pi-copy').addEventListener('click',async()=>{const r=render(); await copyText(`GTA 6 property ROI: ${money(r.net,cur.value)}/day net, ROI ~${r.roiDays.toFixed(1)} days. https://toolsmaya.com/?tool=gta-6-property-investment-calculator`,msg,'Copied.');});
  container.querySelector('#pi-share').addEventListener('click',async()=>{await copyText('https://toolsmaya.com/?tool=gta-6-property-investment-calculator',msg,'Link copied.');});
  render();
}
