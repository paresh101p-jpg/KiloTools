
/*
 * GTA 6 Contact Favor Tracker — 100% client-side.
 */const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Contact Favor Tracker</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Track NPC contacts, favors owed, and cooldowns so you don't miss rewards.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Contact name</label><input id="cf-name" type="text" value="Lester" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Favor type</label><select id="cf-type" style="${inputStyle}"><option>Heist tip</option><option>Vehicle drop</option><option>Bribe cops</option><option>Cash loan</option><option>Intel</option></select></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Cooldown (hours)</label><input id="cf-cd" type="number" min="0" value="24" style="${inputStyle}"/></div>
      </div>
      <button id="cf-add" class="btn-outline btn-sm" type="button" style="margin-top:14px;">Add Contact</button>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Your Contacts</h3>
      <div id="cf-list" style="display:grid;gap:8px;min-width:0;"></div>
    </section>
  </div>`;
  const name=container.querySelector('#cf-name'); const type=container.querySelector('#cf-type'); const cd=container.querySelector('#cf-cd'); const list=container.querySelector('#cf-list');
  let items=[{name:'Lester',type:'Heist tip',cd:24,used:false}];
  function render(){ list.innerHTML=items.map((it,i)=>`<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);min-width:0;"><div style="min-width:0;"><strong>${it.name}</strong><div style="font-size:0.78rem;color:var(--muted);">${it.type} · ${it.cd}h cooldown · ${it.used?'Used':'Ready'}</div></div><div style="display:flex;gap:6px;"><button class="cf-use btn-ghost btn-sm" data-i="${i}" type="button">${it.used?'Reset':'Use'}</button><button class="cf-del btn-ghost btn-sm" data-i="${i}" type="button">✕</button></div></div>`).join('')||'<p style="color:var(--muted);font-size:0.85rem;">No contacts yet.</p>'; }
  container.querySelector('#cf-add').addEventListener('click',()=>{items.push({name:(name.value||'Contact').slice(0,30),type:type.value,cd:+cd.value||0,used:false}); name.value=''; render();});
  list.addEventListener('click',(e)=>{const u=e.target.closest('.cf-use'); const d=e.target.closest('.cf-del'); if(u){items[+u.dataset.i].used=!items[+u.dataset.i].used; render();} if(d){items.splice(+d.dataset.i,1); render();}});
  render();
}
