
/*
 * GTA 6 Weapon DPS vs Armor — 100% client-side.
 */const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Weapon DPS vs Armor</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Compare your weapon against enemy armor to plan time-to-kill before a fight.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Weapon damage per shot</label><input id="wd-dmg" type="number" min="1" value="45" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Fire rate (shots/sec)</label><input id="wd-rate" type="number" min="0.1" step="0.1" value="8" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Enemy health</label><input id="wd-hp" type="number" min="1" value="100" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Enemy armor (%)</label><input id="wd-arm" type="number" min="0" max="95" value="50" style="${inputStyle}"/></div>
      </div>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Combat Result</h3>
      <div id="wd-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;"></div>
      <p id="wd-note" style="font-size:0.85rem;color:var(--muted);margin:12px 0 0;"></p>
    </section>
  </div>`;
  const dmg=container.querySelector('#wd-dmg'); const rate=container.querySelector('#wd-rate'); const hp=container.querySelector('#wd-hp'); const arm=container.querySelector('#wd-arm');
  const cards=container.querySelector('#wd-cards'); const note=container.querySelector('#wd-note');
  function render(){
    const d=+dmg.value||1, r=+rate.value||1, h=+hp.value||100, a=Math.min(95,+arm.value||0)/100;
    const eff=d*(1-a); const dps=eff*r; const ttk=dps>0?(h/dps):0; const shots=Math.ceil(h/Math.max(0.1,eff));
    cards.innerHTML=[['Effective DPS',dps.toFixed(1)],['Shots to kill',shots],['Time to kill',ttk.toFixed(2)+' s'],['Verdict',ttk<1.5?'✅ Strong':'⚠️ Consider heavier weapon']].map(([l,v])=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;min-width:0;"><div style="font-size:0.78rem;color:var(--muted);">${l}</div><div style="font-size:1.1rem;font-weight:700;margin-top:4px;">${v}</div></div>`).join('');
    note.textContent = ttk<1.5 ? 'Good pick for this enemy armor.' : 'Against this armor, use higher damage or aim for headshots.';
  }
  [dmg,rate,hp,arm].forEach(el=>el.addEventListener('input',render)); render();
}
