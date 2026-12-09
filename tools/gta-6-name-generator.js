/*
 * GTA 6 Character Name Generator — 100% client-side.
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

const FIRST={vice:['Luca','Mia','Rico','Sofia','Dante','Isabella','Marco','Valentina','Jax','Lola','Cruz','Nina','Tony','Carmen','Enzo'],gangster:['Vito','Sal','Rocco','Nicky','Gio','Frankie','Dom','Lex','Blade','Kane'],funny:['Biscuit','Clutch','Waffles','Turbo','Slim','Fizz','Goose','Nacho','Panda','Ziggy']};
const LAST=['Delgado','Moretti','Vega','Cortez','Santoro','Marino','Russo','Blanco','Ferro','Knox','Reyes','Drake','Voss','Raines','Mercer'];
const CREW=['Vice Kings','Neon Serpents','Palmetto Cartel','Bayfront Bandits','Sunset Syndicate','Gator Crew','Ocean Drive Outlaws','Cayo Hustlers'];
function pick(a){return a[Math.floor(Math.random()*a.length)];}
export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Character Name Generator</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Generate Vice City-ready character, crew, and street names for GTA 6 roleplay.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Mode</label><select id="ng-mode" style="${inputStyle}"><option value="character">Character name</option><option value="crew">Crew name</option></select></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Style</label><select id="ng-style" style="${inputStyle}"><option value="vice">Vice City</option><option value="gangster">Gangster</option><option value="funny">Funny</option></select></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">How many</label><input id="ng-n" type="number" min="1" max="20" value="10" style="${inputStyle}"/></div>
      </div>
      <button id="ng-go" class="btn-outline btn-sm" type="button" style="margin-top:14px;">Generate Names</button>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Your Names</h3>
      <div id="ng-out" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px;min-width:0;"></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;"><button id="ng-copy" class="btn-ghost btn-sm" type="button">Copy All</button><button id="ng-share" class="btn-ghost btn-sm" type="button">Copy Result Link</button></div>
      <p id="ng-msg" style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;"></p>
      <div style="margin-top:14px;padding:12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);">
        <div style="font-size:0.85rem;font-weight:700;margin-bottom:6px;">Roleplay Loadout Suggestion</div>
        <div id="ng-plan" style="font-size:0.85rem;color:var(--muted);"></div>
      </div>
    </section>
  </div>`;
  const mode=container.querySelector('#ng-mode'); const style=container.querySelector('#ng-style'); const n=container.querySelector('#ng-n'); const out=container.querySelector('#ng-out'); const msg=container.querySelector('#ng-msg');
  let last=[];
  function gen(){
    const count=Math.max(1,Math.min(20,+n.value||10)); const s=style.value; last=[];
    for(let i=0;i<count;i++){ if(mode.value==='crew') last.push(pick(CREW)+' '+pick(['MC','Unit','Syndicate','Cartel','Crew'])); else last.push(pick(FIRST[s]||FIRST.vice)+' '+pick(LAST)); }
    last=[...new Set(last)];
    out.innerHTML=last.map(name=>`<button type="button" class="ng-item" data-name="${name.replace(/"/g,'&quot;')}" style="text-align:left;padding:10px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);cursor:pointer;font-size:0.9rem;min-width:0;">${name}</button>`).join('');
    const plan = mode.value==='crew'
      ? 'Crew picked. Next: assign roles (Leader/Driver/Hacker/Muscle) in Role Assigner tool and pick a matching plate.'
      : ({vice:'Roleplay tip: flashy Vice City hustler — favor fast cars + SMG loadout.', gangster:'Roleplay tip: silent enforcer — favor armor + rifle + stealth approach.', funny:'Roleplay tip: chaos runner — light build, fast bike, distractions.'}[s] || '');
    container.querySelector('#ng-plan').innerHTML = plan + (last[0]?`<br><span style="color:var(--muted)">Suggested starter: <strong>${last[0]}</strong> (click to copy)</span>`:'');
  }
  container.querySelector('#ng-go').addEventListener('click',gen);
  out.addEventListener('click',async(e)=>{const b=e.target.closest('.ng-item'); if(!b) return; await copyText(b.dataset.name,msg,'Copied: '+b.dataset.name);});
  container.querySelector('#ng-copy').addEventListener('click',async()=>{await copyText(last.join('\n')||'Generate names first',msg,'All names copied.');});
  container.querySelector('#ng-share').addEventListener('click',async()=>{await copyText('https://toolsmaya.com/?tool=gta-6-name-generator',msg,'Link copied.');});
  gen();
}
