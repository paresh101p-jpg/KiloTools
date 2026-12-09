/*
 * GTA 6 Character Stat Planner — 100% client-side.
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

const STATS=['Stamina','Shooting','Strength','Stealth','Driving','Flying','Lung Capacity'];
const PRESETS={Balanced:[70,70,70,70,70,70,70],Tank:[90,60,100,40,60,40,70],Racer:[80,50,50,40,100,60,60],Stealth:[80,80,50,100,60,40,70]};
export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Character Stat Planner</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Plan your character build. Adjust stats (0-100) or load a preset.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
        ${Object.keys(PRESETS).map(p=>`<button type="button" class="sb-preset btn-ghost btn-sm" data-p="${p}">${p}</button>`).join('')}
      </div>
      <div id="sb-sliders" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;min-width:0;"></div>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Build Summary</h3>
      <div id="sb-bars" style="display:grid;gap:8px;min-width:0;"></div>
      <div id="sb-total" style="margin-top:12px;font-size:0.9rem;color:var(--muted);"></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;"><button id="sb-copy" class="btn-ghost btn-sm" type="button">Copy Build</button><button id="sb-share" class="btn-ghost btn-sm" type="button">Copy Result Link</button></div>
      <p id="sb-msg" style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;"></p>
      <div style="margin-top:14px;padding:12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);">
        <div style="font-size:0.85rem;font-weight:700;margin-bottom:6px;">Recommended Activities</div>
        <div id="sb-plan" style="font-size:0.85rem;color:var(--muted);display:grid;gap:6px;"></div>
      </div>
    </section>
  </div>`;
  const sliders=container.querySelector('#sb-sliders'); const bars=container.querySelector('#sb-bars'); const totalEl=container.querySelector('#sb-total'); const msg=container.querySelector('#sb-msg');
  sliders.innerHTML=STATS.map((s,i)=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:10px;min-width:0;"><div style="display:flex;justify-content:space-between;font-size:0.82rem;margin-bottom:6px;"><span>${s}</span><strong id="sb-v-${i}">70</strong></div><input id="sb-i-${i}" type="range" min="0" max="100" value="70" style="width:100%;"/></div>`).join('');
  function vals(){return STATS.map((_,i)=>+container.querySelector('#sb-i-'+i).value);}
  function render(){
    const v=vals();
    bars.innerHTML=STATS.map((s,i)=>`<div style="min-width:0;"><div style="display:flex;justify-content:space-between;font-size:0.8rem;margin-bottom:4px;"><span>${s}</span><span>${v[i]}</span></div><div style="height:10px;background:var(--bg);border:1px solid var(--border-outer);border-radius:99px;overflow:hidden;"><div style="height:100%;width:${v[i]}%;background:#10b981;"></div></div></div>`).join('');
    const sum=v.reduce((a,b)=>a+b,0); totalEl.textContent=`Total points: ${sum} / 700 · Avg: ${(sum/7).toFixed(1)}`;
    v.forEach((x,i)=>{container.querySelector('#sb-v-'+i).textContent=x;});
    const acts=[];
    if(v[1]>=70) acts.push('Shooting high: take gunfights/range missions first.');
    if(v[4]>=70) acts.push('Driving high: good for getaways/races.');
    if(v[3]>=70) acts.push('Stealth high: pick stealth heist approach.');
    if(v[2]>=70) acts.push('Strength high: useful in melee/close missions.');
    if(v[5]>=70) acts.push('Flying high: handle air missions/drops.');
    if(v[0]<50) acts.push('Low stamina: train stamina before long chase missions.');
    if(acts.length===0) acts.push('Balanced/low build: do mixed side activities to level weak stats.');
    container.querySelector('#sb-plan').innerHTML = acts.map(a=>`<div>• ${a}</div>`).join('');
  }
  sliders.addEventListener('input',render);
  container.querySelectorAll('.sb-preset').forEach(btn=>btn.addEventListener('click',()=>{const p=PRESETS[btn.dataset.p]; p.forEach((x,i)=>{container.querySelector('#sb-i-'+i).value=x;}); render();}));
  container.querySelector('#sb-copy').addEventListener('click',async()=>{const v=vals(); const t=STATS.map((s,i)=>`${s}: ${v[i]}`).join(', '); await copyText(`GTA 6 build — ${t}. https://toolsmaya.com/?tool=gta-6-stat-build-planner`,msg,'Build copied.');});
  container.querySelector('#sb-share').addEventListener('click',async()=>{await copyText('https://toolsmaya.com/?tool=gta-6-stat-build-planner',msg,'Link copied.');});
  render();
}
