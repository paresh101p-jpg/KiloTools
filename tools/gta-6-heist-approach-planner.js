
/*
 * GTA 6 Heist Approach Planner — 100% client-side.
 */const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Heist Approach Planner</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Choose Stealth or Loud approach and plan crew, entry, and getaway.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Approach</label><select id="ha-app" style="${inputStyle}"><option value="stealth">Stealth</option><option value="loud">Loud</option><option value="smart">Smart (mixed)</option></select></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Crew size</label><input id="ha-crew" type="number" min="2" max="6" value="4" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Entry</label><select id="ha-entry" style="${inputStyle}"><option>Main door</option><option>Roof</option><option>Tunnel</option><option>Disguise</option></select></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Getaway</label><select id="ha-get" style="${inputStyle}"><option>Fast sports car</option><option>Motorcycles</option><option>Boat</option><option>Helicopter</option></select></div>
      </div>
      <button id="ha-go" class="btn-outline btn-sm" type="button" style="margin-top:14px;">Build Plan</button>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Plan</h3>
      <div id="ha-out" style="font-size:0.9rem;color:var(--muted);display:grid;gap:8px;"></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;"><button id="ha-copy" class="btn-ghost btn-sm" type="button">Copy Plan</button><button id="ha-share" class="btn-ghost btn-sm" type="button">Copy Link</button></div>
      <p id="ha-msg" style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;"></p>
    </section>
  </div>`;
  const app=container.querySelector('#ha-app'); const crew=container.querySelector('#ha-crew'); const entry=container.querySelector('#ha-entry'); const get=container.querySelector('#ha-get'); const out=container.querySelector('#ha-out'); const msg=container.querySelector('#ha-msg');
  function render(){
    const a=app.value,c=+crew.value,e=entry.value,g=get.value; const risk=a==='loud'? 'High':a==='stealth'?'Low':'Medium';
    const tips={stealth:['Use suppressed weapons.','Hack cameras before entry.','Assign one lookout.'],loud:['Bring heavy armor and ammo.','Control exits.','Use explosives for vault.'],smart:['Stealth in, loud out if needed.','Keep a fast exit ready.','Split crew roles clearly.']};
    out.innerHTML=`<div><strong>Approach:</strong> ${a.toUpperCase()} · <strong>Risk:</strong> ${risk}</div><div><strong>Crew:</strong> ${c} · <strong>Entry:</strong> ${e} · <strong>Getaway:</strong> ${g}</div><ul style="margin:0 0 0 18px;display:grid;gap:6px;">${tips[a].map(t=>`<li>${t}</li>`).join('')}</ul>`;
    return `GTA 6 heist plan: ${a}, crew ${c}, entry ${e}, getaway ${g}, risk ${risk}.`;
  }
  container.querySelector('#ha-go').addEventListener('click',render);
  container.querySelector('#ha-copy').addEventListener('click',async()=>{await copyText(render()+' https://kilotools.com/?tool=gta-6-heist-approach-planner',msg,'Copied.');});
  container.querySelector('#ha-share').addEventListener('click',async()=>{await copyText('https://kilotools.com/?tool=gta-6-heist-approach-planner',msg,'Link copied.');});
  render();
}
