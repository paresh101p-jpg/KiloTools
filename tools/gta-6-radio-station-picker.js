/*
 * GTA 6 Radio Station Picker — 100% client-side fun tool.
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

const STATIONS=[
  {name:'Vice FM',genre:'pop',era:'80s',vibe:'Neon nostalgia and synth-pop cruise.'},
  {name:'Flash FM',genre:'pop',era:'80s',vibe:'Classic pop hits for a sunny Vice City drive.'},
  {name:'V-Rock',genre:'rock',era:'80s',vibe:'Loud guitars and highway chaos.'},
  {name:'Emotion 98.3',genre:'pop',era:'80s',vibe:'Smooth power ballads at sunset.'},
  {name:'Wildstyle',genre:'hip-hop',era:'80s',vibe:'Old-school beats and breakdance energy.'},
  {name:'Fever 105',genre:'pop',era:'70s',vibe:'Disco funk for late-night cruising.'},
  {name:'Wave 103',genre:'electronic',era:'80s',vibe:'New wave and synth for neon nights.'},
  {name:'Espantoso',genre:'latin',era:'modern',vibe:'Latin heat for Leonida streets.'},
  {name:'KCHAT',genre:'pop',era:'modern',vibe:'Talk radio chaos and celebrity gossip.'},
  {name:'Radio Los Santos',genre:'hip-hop',era:'modern',vibe:'Modern hip-hop bangers.'},
  {name:'Non Stop Pop',genre:'pop',era:'modern',vibe:'Pure pop, zero brakes.'},
  {name:'Los Santos Rock Radio',genre:'rock',era:'90s',vibe:'Classic rock road-trip fuel.'},
];
function pick(a){return a[Math.floor(Math.random()*a.length)];}
export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Radio Station Picker</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Spin a random Vice City radio vibe for your GTA 6 cruise. Fun fan picker.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Genre</label><select id="rd-genre" style="${inputStyle}"><option value="any">Any</option><option value="pop">Pop</option><option value="hip-hop">Hip-Hop</option><option value="rock">Rock</option><option value="latin">Latin</option><option value="electronic">Electronic</option></select></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Era</label><select id="rd-era" style="${inputStyle}"><option value="any">Any</option><option value="70s">70s</option><option value="80s">80s</option><option value="90s">90s</option><option value="modern">Modern</option></select></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Activity</label><select id="rd-act" style="${inputStyle}"><option value="cruise">Cruising</option><option value="heist">Heist/Mission</option><option value="chase">Getaway Chase</option><option value="freeroam">Free Roam</option></select></div>
      </div>
      <button id="rd-spin" class="btn-outline btn-sm" type="button" style="margin-top:14px;">Spin Station</button>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Your Station</h3>
      <div id="rd-card" style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:18px;text-align:center;min-width:0;"></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;"><button id="rd-copy" class="btn-ghost btn-sm" type="button">Copy Vibe</button><button id="rd-share" class="btn-ghost btn-sm" type="button">Copy Result Link</button></div>
      <p id="rd-msg" style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;"></p>
    </section>
  </div>`;
  const genre=container.querySelector('#rd-genre'); const era=container.querySelector('#rd-era'); const card=container.querySelector('#rd-card'); const msg=container.querySelector('#rd-msg');
  let current=null;
  function spin(){
    let pool=STATIONS.filter(s=>(genre.value==='any'||s.genre===genre.value)&&(era.value==='any'||s.era===era.value));
    const act=container.querySelector('#rd-act').value;
    const prefer={cruise:['pop','latin','electronic'],heist:['electronic','hip-hop','rock'],chase:['rock','electronic','hip-hop'],freeroam:['pop','hip-hop','latin']}[act]||[];
    let pool2=pool.filter(s=>prefer.includes(s.genre));
    if(pool2.length) pool=pool2;
    if(pool.length===0) pool=STATIONS;
    current=pick(pool);
    const tip={cruise:'Perfect for relaxed driving.',heist:'Keeps focus up during missions.',chase:'High-energy for escapes.',freeroam:'Easy vibe for exploring.'}[act];
    card.innerHTML=`<div style="font-size:0.78rem;color:var(--muted);text-transform:uppercase;letter-spacing:.08em;">Now tuning</div><div style="font-size:1.8rem;font-weight:800;margin:8px 0;color:#c084fc;">${current.name}</div><div style="font-size:0.9rem;color:var(--muted);">${current.genre.toUpperCase()} · ${current.era.toUpperCase()}</div><p style="margin:12px 0 0;font-size:0.95rem;">${current.vibe}</p><p style="margin:8px 0 0;font-size:0.82rem;color:#22c55e;">Use for: ${act.toUpperCase()} — ${tip}</p>`;
  }
  container.querySelector('#rd-spin').addEventListener('click',spin);
  container.querySelector('#rd-copy').addEventListener('click',async()=>{ if(!current) spin(); await copyText(`GTA 6 radio vibe: ${current.name} (${current.genre}, ${current.era}) — ${current.vibe} https://toolsmaya.com/?tool=gta-6-radio-station-picker`,msg,'Copied.');});
  container.querySelector('#rd-share').addEventListener('click',async()=>{await copyText('https://toolsmaya.com/?tool=gta-6-radio-station-picker',msg,'Link copied.');});
  spin();
}
