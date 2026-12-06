
/*
 * GTA 6 Car Export Calculator — 100% client-side.
 */const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Car Export Calculator</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Calculate export profit after mods/repairs and decide which car to sell now.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Vehicle sell price</label><input id="ce-sell" type="number" min="0" value="120000" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Repair/mod cost</label><input id="ce-cost" type="number" min="0" value="15000" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Delivery time (min)</label><input id="ce-time" type="number" min="1" value="12" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Bonus % (high demand)</label><input id="ce-bonus" type="number" min="0" max="200" value="10" style="${inputStyle}"/></div>
      </div>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Export Profit</h3>
      <div id="ce-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;"></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;"><button id="ce-copy" class="btn-ghost btn-sm" type="button">Copy</button><button id="ce-share" class="btn-ghost btn-sm" type="button">Copy Link</button></div>
      <p id="ce-msg" style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;"></p>
    </section>
  </div>`;
  const sell=container.querySelector('#ce-sell'); const cost=container.querySelector('#ce-cost'); const time=container.querySelector('#ce-time'); const bonus=container.querySelector('#ce-bonus');
  const cards=container.querySelector('#ce-cards'); const msg=container.querySelector('#ce-msg');
  function render(){
    const s=+sell.value||0, c=+cost.value||0, t=Math.max(1,+time.value||1), b=+bonus.value||0;
    const gross=s*(1+b/100); const net=gross-c; const perHr=net/(t/60);
    cards.innerHTML=[['Net profit','$'+Math.round(net).toLocaleString()],['Per hour','$'+Math.round(perHr).toLocaleString()+'/hr'],['Verdict', net>0?'✅ Export it':'❌ Skip']].map(([l,v])=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;min-width:0;"><div style="font-size:0.78rem;color:var(--muted);">${l}</div><div style="font-size:1.1rem;font-weight:700;margin-top:4px;">${v}</div></div>`).join('');
    return {net,perHr};
  }
  [sell,cost,time,bonus].forEach(el=>el.addEventListener('input',render));
  container.querySelector('#ce-copy').addEventListener('click',async()=>{const r=render(); await copyText(`GTA 6 car export: net $${Math.round(r.net).toLocaleString()} ($${Math.round(r.perHr).toLocaleString()}/hr). https://kilotools.com/?tool=gta-6-car-export-calculator`,msg,'Copied.');});
  container.querySelector('#ce-share').addEventListener('click',async()=>{await copyText('https://kilotools.com/?tool=gta-6-car-export-calculator',msg,'Link copied.');});
  render();
}
