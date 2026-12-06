
/*
 * GTA 6 Fuel Range Planner — 100% client-side.
 */const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Fuel Range Planner</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Plan long drives and escapes. Know if your fuel can cover the trip distance.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Trip distance (km)</label><input id="fr-dist" type="number" min="0" value="45" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Fuel in tank (%)</label><input id="fr-fuel" type="number" min="0" max="100" value="60" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Vehicle range on full tank (km)</label><input id="fr-range" type="number" min="1" value="80" style="${inputStyle}"/></div>
      </div>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Range Check</h3>
      <div id="fr-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;"></div>
      <p id="fr-note" style="font-size:0.85rem;color:var(--muted);margin:12px 0 0;"></p>
    </section>
  </div>`;
  const dist=container.querySelector('#fr-dist'); const fuel=container.querySelector('#fr-fuel'); const range=container.querySelector('#fr-range');
  const cards=container.querySelector('#fr-cards'); const note=container.querySelector('#fr-note');
  function render(){
    const d=+dist.value||0, f=Math.min(100,Math.max(0,+fuel.value||0))/100, r=+range.value||1;
    const canGo=r*f; const ok=canGo>=d; const spare=canGo-d;
    cards.innerHTML=[['Range left',canGo.toFixed(1)+' km'],['Trip',d.toFixed(1)+' km'],['Status',ok?'✅ Enough fuel':'⛽ Refuel needed']].map(([l,v])=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;min-width:0;"><div style="font-size:0.78rem;color:var(--muted);">${l}</div><div style="font-size:1.1rem;font-weight:700;margin-top:4px;">${v}</div></div>`).join('');
    note.textContent = ok ? `You have ${spare.toFixed(1)} km spare. Safe to go.` : `Short by ${Math.abs(spare).toFixed(1)} km. Refuel before the mission.`;
  }
  [dist,fuel,range].forEach(el=>el.addEventListener('input',render)); render();
}
