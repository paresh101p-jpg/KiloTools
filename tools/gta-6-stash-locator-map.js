
/*
 * GTA 6 Stash Locator Map — 100% client-side.
 */const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Stash Locator Tracker</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Mark stash locations you found and track which ones are still left to collect. Gameplay helper.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Stash name/area</label><input id="sl-name" type="text" value="Beach stash #1" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Region</label><select id="sl-region" style="${inputStyle}"><option>Vice City</option><option>Leonida Keys</option><option>Grassrivers</option><option>Port Gellhorn</option><option>Mount Kalaga</option></select></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Reward (est.)</label><input id="sl-reward" type="number" min="0" value="10000" style="${inputStyle}"/></div>
      </div>
      <button id="sl-add" class="btn-outline btn-sm" type="button" style="margin-top:14px;">Add Stash</button>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Your Stash Checklist</h3>
      <div id="sl-stats" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:12px;min-width:0;"></div>
      <div id="sl-list" style="display:grid;gap:8px;min-width:0;"></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;"><button id="sl-copy" class="btn-ghost btn-sm" type="button">Copy Progress</button><button id="sl-share" class="btn-ghost btn-sm" type="button">Copy Link</button></div>
      <p id="sl-msg" style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;"></p>
    </section>
  </div>`;
  const name=container.querySelector('#sl-name'); const region=container.querySelector('#sl-region'); const reward=container.querySelector('#sl-reward');
  const stats=container.querySelector('#sl-stats'); const list=container.querySelector('#sl-list'); const msg=container.querySelector('#sl-msg');
  let items=[{name:'Beach stash #1',region:'Vice City',reward:10000,found:false},{name:'Swamp stash',region:'Grassrivers',reward:15000,found:false}];
  function render(){
    const found=items.filter(x=>x.found).length; const total=items.length; const money=items.filter(x=>x.found).reduce((a,b)=>a+b.reward,0);
    stats.innerHTML=[['Found',found+' / '+total],['Collected','$'+money.toLocaleString()],['Remaining',total-found]].map(([l,v])=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:10px;text-align:center;min-width:0;"><div style="font-size:0.75rem;color:var(--muted);">${l}</div><div style="font-size:1.05rem;font-weight:700;margin-top:4px;">${v}</div></div>`).join('');
    list.innerHTML=items.map((it,i)=>`<label style="display:flex;justify-content:space-between;gap:8px;align-items:center;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);min-width:0;cursor:pointer;"><span style="display:flex;align-items:center;gap:8px;min-width:0;"><input type="checkbox" class="sl-found" data-i="${i}" ${it.found?'checked':''}/> <span style="min-width:0;"><strong style="${it.found?'text-decoration:line-through;opacity:.7;':''}">${it.name}</strong><div style="font-size:0.75rem;color:var(--muted);">${it.region} · $${(+it.reward).toLocaleString()}</div></span></span><button class="sl-del btn-ghost btn-sm" data-i="${i}" type="button">✕</button></label>`).join('')||'<p style="color:var(--muted);font-size:0.85rem;">No stashes tracked yet.</p>';
  }
  container.querySelector('#sl-add').addEventListener('click',()=>{items.push({name:(name.value||'Stash').slice(0,40),region:region.value,reward:+reward.value||0,found:false}); name.value=''; render();});
  list.addEventListener('change',(e)=>{const c=e.target.closest('.sl-found'); if(c){items[+c.dataset.i].found=c.checked; render();}});
  list.addEventListener('click',(e)=>{const d=e.target.closest('.sl-del'); if(d){items.splice(+d.dataset.i,1); render();}});
  container.querySelector('#sl-copy').addEventListener('click',async()=>{const found=items.filter(x=>x.found).length; await copyText(`GTA 6 stash progress: ${found}/${items.length} found, $${items.filter(x=>x.found).reduce((a,b)=>a+b.reward,0).toLocaleString()} collected. https://toolsmaya.com/?tool=gta-6-stash-locator-map`,msg,'Copied.');});
  container.querySelector('#sl-share').addEventListener('click',async()=>{await copyText('https://toolsmaya.com/?tool=gta-6-stash-locator-map',msg,'Link copied.');});
  render();
}
