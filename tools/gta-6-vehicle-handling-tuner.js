
/*
 * GTA 6 Vehicle Handling Tuner — 100% client-side.
 */const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Vehicle Handling Tuner</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Tune handling sliders for races and get a balance score. Planning helper.</p>
      <div id="vt-sliders" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;min-width:0;"></div>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Tuning Score</h3>
      <div id="vt-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;"></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;"><button id="vt-copy" class="btn-ghost btn-sm" type="button">Copy Setup</button><button id="vt-share" class="btn-ghost btn-sm" type="button">Copy Link</button></div>
      <p id="vt-msg" style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;"></p>
    </section>
  </div>`;
  const stats=['Top Speed','Acceleration','Braking','Traction','Suspension'];
  const sliders=container.querySelector('#vt-sliders'); const cards=container.querySelector('#vt-cards'); const msg=container.querySelector('#vt-msg');
  sliders.innerHTML=stats.map((s,i)=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:10px;min-width:0;"><div style="display:flex;justify-content:space-between;font-size:0.82rem;margin-bottom:6px;"><span>${s}</span><strong id="vt-v-${i}">70</strong></div><input id="vt-i-${i}" type="range" min="0" max="100" value="70" style="width:100%;"/></div>`).join('');
  function vals(){return stats.map((_,i)=>+container.querySelector('#vt-i-'+i).value);} 
  function render(){ const v=vals(); v.forEach((x,i)=>container.querySelector('#vt-v-'+i).textContent=x);
    const avg=(v.reduce((a,b)=>a+b,0)/v.length).toFixed(1); const race=(v[0]*0.3+v[1]*0.25+v[3]*0.25+v[2]*0.2).toFixed(0);
    cards.innerHTML=[['Balance score',avg],['Race score',race+'/100'],['Best for', +race>75?'Street races':'Cruising']].map(([l,vv])=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;min-width:0;"><div style="font-size:0.78rem;color:var(--muted);">${l}</div><div style="font-size:1.1rem;font-weight:700;margin-top:4px;">${vv}</div></div>`).join(''); return {v,avg,race}; }
  sliders.addEventListener('input',render);
  container.querySelector('#vt-copy').addEventListener('click',async()=>{const r=render(); await copyText(`GTA 6 tune: Speed ${r.v[0]} Acc ${r.v[1]} Brake ${r.v[2]} Grip ${r.v[3]} Susp ${r.v[4]} | Race ${r.race}/100. https://kilotools.com/?tool=gta-6-vehicle-handling-tuner`,msg,'Copied.');});
  container.querySelector('#vt-share').addEventListener('click',async()=>{await copyText('https://kilotools.com/?tool=gta-6-vehicle-handling-tuner',msg,'Link copied.');});
  render();
}
