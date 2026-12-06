/*
 * GTA 6 Map Size Comparison — 100% client-side.
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const MAPS=[
  {name:'GTA 6 (Leonida) - est.',km2:200, color:'#22c55e'},
  {name:'GTA 5 (Los Santos + Blaine)',km2:75.8, color:'#3b82f6'},
  {name:'Red Dead Redemption 2',km2:75, color:'#f59e0b'},
  {name:'GTA San Andreas',km2:36, color:'#a855f7'},
  {name:'GTA 4 (Liberty City)',km2:16, color:'#ef4444'},
  {name:'The Witcher 3 (+DLC)',km2:142, color:'#06b6d4'},
];
function fmt(n,u){ if(u==='mi2') return (n*0.386102).toFixed(1)+' sq mi'; return n.toFixed(1)+' sq km'; }
export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Map Size Comparison</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Compare Leonida (GTA 6, estimated) with other open worlds. Fan estimates based on trailer/community analysis.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Unit</label>
          <select id="gm-unit" style="${inputStyle}"><option value="km2">Square km (km²)</option><option value="mi2">Square miles (mi²)</option></select></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Custom GTA 6 estimate (km²)</label>
          <input id="gm-custom" type="number" min="50" max="500" value="200" style="${inputStyle}" /></div>
      </div>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Visual Comparison</h3>
      <div id="gm-bars" style="display:grid;gap:10px;min-width:0;"></div>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Quick Facts</h3>
      <div id="gm-facts" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;min-width:0;"></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;">
        <button id="gm-copy" class="btn-ghost btn-sm" type="button">Copy Comparison</button>
        <button id="gm-share" class="btn-ghost btn-sm" type="button">Copy Result Link</button>
      </div>
      <p id="gm-msg" style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;"></p>
    </section>

    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Trip Planner (Gameplay Use)</h3>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Trip distance (km)</label><input id="gm-dist" type="number" min="1" value="25" style="${inputStyle}" /></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Avg speed (km/h)</label><input id="gm-speed" type="number" min="10" value="90" style="${inputStyle}" /></div>
      </div>
      <div id="gm-trip" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:12px;min-width:0;"></div>
      <p style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;">Use this before long missions/chases to estimate travel time on Leonida.</p>
    </section>
    <p style="font-size:0.75rem;color:var(--muted);margin:0;">Map sizes are community estimates for comparison/entertainment. GTA 6 size not officially confirmed by Rockstar.</p>
  </div>`;
  const unitSel=container.querySelector('#gm-unit');
  const custom=container.querySelector('#gm-custom');
  const bars=container.querySelector('#gm-bars');
  const facts=container.querySelector('#gm-facts');
  const msg=container.querySelector('#gm-msg');
  function render(){
    const unit=unitSel.value;
    const g6=Math.max(10,Number(custom.value)||200);
    const data=MAPS.map(m=>({...m,km2:m.name.startsWith('GTA 6')?g6:m.km2}));
    const max=Math.max(...data.map(d=>d.km2));
    bars.innerHTML=data.map(d=>`
      <div style="min-width:0;">
        <div style="display:flex;justify-content:space-between;font-size:0.82rem;margin-bottom:4px;gap:8px;"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${d.name}</span><strong style="flex-shrink:0;">${fmt(d.km2,unit)}</strong></div>
        <div style="height:12px;background:var(--bg);border:1px solid var(--border-outer);border-radius:99px;overflow:hidden;"><div style="height:100%;width:${(d.km2/max*100).toFixed(1)}%;background:${d.color};"></div></div>
      </div>`).join('');
    const gta5=data.find(d=>d.name.includes('GTA 5')).km2;
    const ratio=(g6/gta5).toFixed(2);
    facts.innerHTML=[
      ['GTA 6 est. size', fmt(g6,unit)],
      ['vs GTA 5', ratio+'x bigger'],
      ['Extra area vs GTA 5', fmt(g6-gta5,unit)],
      ['Est. cross-map drive', Math.round(Math.sqrt(g6)*2.2)+' min (game scale)']
    ].map(([l,v])=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;min-width:0;"><div style="font-size:0.78rem;color:var(--muted);">${l}</div><div style="font-size:1.1rem;font-weight:700;margin-top:4px;">${v}</div></div>`).join('');

    const dist = Math.max(1, Number(container.querySelector('#gm-dist').value)||25);
    const speed = Math.max(10, Number(container.querySelector('#gm-speed').value)||90);
    const mins = (dist/speed)*60;
    const cross = Math.sqrt(g6)*2.2; // rough game-scale minutes
    const trips = Math.max(1, Math.ceil((dist/Math.max(1,Math.sqrt(g6)*6))*1));
    container.querySelector('#gm-trip').innerHTML = [
      ['Trip time', mins.toFixed(1)+' min'],
      ['Cross-map (est.)', cross.toFixed(1)+' min'],
      ['Fuel/plan note', trips>2?'Long route — plan stops':'Short route']
    ].map(([l,v])=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;min-width:0;"><div style="font-size:0.78rem;color:var(--muted);">${l}</div><div style="font-size:1.05rem;font-weight:700;margin-top:4px;">${v}</div></div>`).join('');
  }
  unitSel.addEventListener('change',render); custom.addEventListener('input',render);
  container.querySelector('#gm-dist').addEventListener('input',render); container.querySelector('#gm-speed').addEventListener('input',render);
  container.querySelector('#gm-copy').addEventListener('click', async ()=>{
    const g6=Number(custom.value)||200; const gta5=75.8;
    const text=`GTA 6 map is estimated ~${g6} km² (${(g6/gta5).toFixed(2)}x GTA 5). Compare: https://kilotools.com/?tool=gta-6-map-size-comparison`;
    try{await navigator.clipboard.writeText(text); msg.textContent='Copied.';}catch(e){msg.textContent='Copy failed.';}
  });
  container.querySelector('#gm-share').addEventListener('click', async ()=>{
    try{await navigator.clipboard.writeText('https://kilotools.com/?tool=gta-6-map-size-comparison'); msg.textContent='Link copied.';}catch(e){msg.textContent='Copy failed.';}
  });
  render();
}
