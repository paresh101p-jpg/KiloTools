
/*
 * GTA 6 Police Evade Planner — 100% client-side.
 */const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Police Evade Planner</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Plan your escape based on wanted level, vehicle, and hiding spot.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Wanted stars</label><select id="pe-stars" style="${inputStyle}">${[1,2,3,4,5,6].map(n=>`<option value="${n}" ${n===3?'selected':''}>${n} star${n>1?'s':''}</option>`).join('')}</select></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Vehicle type</label><select id="pe-veh" style="${inputStyle}"><option value="fast">Fast car/bike</option><option value="offroad">Off-road</option><option value="boat">Boat</option><option value="air">Helicopter/plane</option><option value="slow">Slow/none</option></select></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Area</label><select id="pe-area" style="${inputStyle}"><option value="city">City streets</option><option value="highway">Highway</option><option value="desert">Desert/countryside</option><option value="water">Near water</option></select></div>
      </div>
      <button id="pe-go" class="btn-outline btn-sm" type="button" style="margin-top:14px;">Plan Escape</button>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Escape Plan</h3>
      <div id="pe-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;"></div>
      <ul id="pe-steps" style="margin:12px 0 0 18px;color:var(--muted);font-size:0.85rem;display:grid;gap:6px;"></ul>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;"><button id="pe-copy" class="btn-ghost btn-sm" type="button">Copy Plan</button><button id="pe-share" class="btn-ghost btn-sm" type="button">Copy Link</button></div>
      <p id="pe-msg" style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;"></p>
    </section>
  </div>`;
  const stars=container.querySelector('#pe-stars'); const veh=container.querySelector('#pe-veh'); const area=container.querySelector('#pe-area');
  const cards=container.querySelector('#pe-cards'); const steps=container.querySelector('#pe-steps'); const msg=container.querySelector('#pe-msg');
  function render(){
    const s=+stars.value; const v=veh.value; const a=area.value;
    const base=[60,90,150,240,360,600][s-1]; let mult=1;
    if(v==='fast') mult-=0.25; if(v==='offroad') mult-=0.15; if(v==='air') mult-=0.35; if(v==='slow') mult+=0.35;
    if(a==='desert'||a==='water') mult-=0.1; if(a==='city') mult+=0.1;
    const sec=Math.max(30,Math.round(base*mult)); const mins=Math.floor(sec/60), rem=sec%60;
    cards.innerHTML=[['Wanted level',s+'★'],['Est. evade time',mins+'m '+rem+'s'],['Difficulty',['Easy','Easy','Medium','Hard','Very hard','Extreme'][s-1]]].map(([l,vv])=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;min-width:0;"><div style="font-size:0.78rem;color:var(--muted);">${l}</div><div style="font-size:1.1rem;font-weight:700;margin-top:4px;">${vv}</div></div>`).join('');
    const st=[]; st.push('Break line of sight immediately (turn corners, tunnels).');
    if(v==='fast') st.push('Use high-speed vehicle and take highway exits.'); if(v==='offroad') st.push('Go off-road where police cars struggle.'); if(v==='boat') st.push('Head to water and switch to boat.'); if(v==='air') st.push('Fly low between buildings or mountains.');
    if(s>=4) st.push('Avoid open roads; helicopters need cover.'); if(s>=5) st.push('Find underground/tunnel hiding spot and wait.');
    st.push('Stay hidden until stars stop flashing.');
    steps.innerHTML=st.map(x=>`<li>${x}</li>`).join(''); return {s,sec,st};
  }
  container.querySelector('#pe-go').addEventListener('click',render);
  container.querySelector('#pe-copy').addEventListener('click',async()=>{const r=render(); await copyText(`GTA 6 evade plan: ${r.s} stars, ~${r.sec}s. Tips: ${r.st.join(' ')} https://toolsmaya.com/?tool=gta-6-police-evade-planner`,msg,'Copied.');});
  container.querySelector('#pe-share').addEventListener('click',async()=>{await copyText('https://toolsmaya.com/?tool=gta-6-police-evade-planner',msg,'Link copied.');});
  render();
}
