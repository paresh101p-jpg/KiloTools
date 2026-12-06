/*
 * GTA 6 Wanted Level Calculator — 100% client-side (fun simulator).
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

const CRIMES=[
  {name:'Punch pedestrian',stars:0.5},{name:'Steal a car',stars:1},{name:'Rob a store',stars:2},
  {name:'Shoot weapon in public',stars:2},{name:'Attack cop',stars:3},{name:'Blow up vehicle',stars:3},
  {name:'Bank heist',stars:4},{name:'Destroy police helicopter',stars:5},{name:'Military base chaos',stars:6}
];
export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Wanted Level Calculator</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Pick crimes to simulate your wanted level. Fun fan tool — not official game data.</p>
      <div id="wl-list" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;min-width:0;"></div>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Your Wanted Level</h3>
      <div id="wl-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;"></div>
      <p id="wl-tip" style="font-size:0.85rem;color:var(--muted);margin:12px 0 0;"></p>
      <div style="margin-top:14px;padding:12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);">
        <div style="font-size:0.85rem;font-weight:700;margin-bottom:8px;">Escape Action Plan</div>
        <div id="wl-plan" style="font-size:0.85rem;color:var(--muted);display:grid;gap:6px;"></div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;"><button id="wl-reset" class="btn-ghost btn-sm" type="button">Reset</button><button id="wl-copy" class="btn-ghost btn-sm" type="button">Copy Result</button><button id="wl-share" class="btn-ghost btn-sm" type="button">Copy Result Link</button></div>
      <p id="wl-msg" style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;"></p>
    </section>
  </div>`;
  const list=container.querySelector('#wl-list'); const cards=container.querySelector('#wl-cards'); const tip=container.querySelector('#wl-tip'); const msg=container.querySelector('#wl-msg');
  list.innerHTML=CRIMES.map((c,i)=>`<label style="display:flex;align-items:center;gap:8px;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);font-size:0.88rem;cursor:pointer;"><input type="checkbox" class="wl-cb" data-i="${i}" style="width:16px;height:16px;"/> <span style="min-width:0;">${c.name}</span></label>`).join('');
  function render(){
    let stars=0; container.querySelectorAll('.wl-cb:checked').forEach(cb=>{stars+=CRIMES[+cb.dataset.i].stars;});
    stars=Math.min(6,Math.round(stars));
    const responses=['All clear','Local patrol','Police chase','Aggressive pursuit + helicopters','NOOSE/SWAT teams','Military response','Full military lockdown'];
    const cooldown=[0,1,2,3,5,8,12];
    const tips=['Stay chill.','Hide in an alley.','Ditch the car and change clothes.','Get off-road and lose line of sight.','Use tunnels or train tracks.','Fly high or go underground.','Good luck. You need a miracle.'];
    const starStr='★'.repeat(stars)+'☆'.repeat(6-stars);
    cards.innerHTML=[['Wanted level',starStr||'☆☆☆☆☆☆'],['Stars',stars+' / 6'],['Response',responses[stars]],['Cooldown (est.)',cooldown[stars]+' min']].map(([l,v])=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;min-width:0;"><div style="font-size:0.78rem;color:var(--muted);">${l}</div><div style="font-size:1.0rem;font-weight:700;margin-top:4px;word-break:break-word;">${v}</div></div>`).join('');
    tip.textContent='Tip: '+tips[stars];
    const plan = [];
    if(stars===0){ plan.push('✅ No heat. Safe to start a mission or shop.'); }
    else {
      plan.push('1) Break line of sight (alley/tunnel/underpass).');
      if(stars>=2) plan.push('2) Switch vehicle or change outfit/color.');
      if(stars>=3) plan.push('3) Avoid open roads; use off-road or underground routes.');
      if(stars>=4) plan.push('4) Stay hidden for ~'+cooldown[stars]+' min cooldown (est.).');
      if(stars>=5) plan.push('5) Do NOT re-engage; one shot restarts chase.');
    }
    container.querySelector('#wl-plan').innerHTML = plan.map(p=>`<div>${p}</div>`).join('');
    return {stars};
  }
  container.addEventListener('change',(e)=>{if(e.target.classList.contains('wl-cb')) render();});
  container.querySelector('#wl-reset').addEventListener('click',()=>{container.querySelectorAll('.wl-cb').forEach(cb=>cb.checked=false); render();});
  container.querySelector('#wl-copy').addEventListener('click',async()=>{const r=render(); await copyText(`My GTA 6 wanted level: ${r.stars}/6 stars. https://kilotools.com/?tool=gta-6-wanted-level-calculator`,msg,'Copied.');});
  container.querySelector('#wl-share').addEventListener('click',async()=>{await copyText('https://kilotools.com/?tool=gta-6-wanted-level-calculator',msg,'Link copied.');});
  render();
}
