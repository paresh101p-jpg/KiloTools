
/*
 * GTA 6 Inventory Organizer — 100% client-side.
 */const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Inventory Organizer</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Organize your stash by category and mark what to carry for the next mission.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Item name</label><input id="inv-name" type="text" value="Medkit" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Category</label><select id="inv-cat" style="${inputStyle}"><option>Weapons</option><option>Ammo</option><option>Armor</option><option>Health</option><option>Tools</option><option>Loot</option></select></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Qty</label><input id="inv-qty" type="number" min="1" value="3" style="${inputStyle}"/></div>
      </div>
      <button id="inv-add" class="btn-outline btn-sm" type="button" style="margin-top:14px;">Add Item</button>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Stash</h3>
      <div id="inv-list" style="display:grid;gap:8px;min-width:0;"></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;"><button id="inv-clear" class="btn-ghost btn-sm" type="button">Clear All</button></div>
    </section>
  </div>`;
  const name=container.querySelector('#inv-name'); const cat=container.querySelector('#inv-cat'); const qty=container.querySelector('#inv-qty'); const list=container.querySelector('#inv-list');
  let items=[{name:'Medkit',cat:'Health',qty:3,carry:true},{name:'Armor Plate',cat:'Armor',qty:2,carry:true}];
  function render(){ list.innerHTML=items.map((it,i)=>`<label style="display:flex;justify-content:space-between;gap:8px;align-items:center;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);min-width:0;cursor:pointer;"><span style="display:flex;align-items:center;gap:8px;min-width:0;"><input type="checkbox" class="inv-carry" data-i="${i}" ${it.carry?'checked':''}/> <span><strong>${it.name}</strong> <span style="font-size:0.78rem;color:var(--muted);">(${it.cat}) x${it.qty}</span></span></span><button class="inv-del btn-ghost btn-sm" data-i="${i}" type="button">✕</button></label>`).join('')||'<p style="color:var(--muted);font-size:0.85rem;">Empty stash.</p>'; }
  container.querySelector('#inv-add').addEventListener('click',()=>{items.push({name:(name.value||'Item').slice(0,30),cat:cat.value,qty:Math.max(1,+qty.value||1),carry:false}); name.value=''; render();});
  list.addEventListener('click',(e)=>{const d=e.target.closest('.inv-del'); if(d){items.splice(+d.dataset.i,1); render();}}); 
  list.addEventListener('change',(e)=>{const c=e.target.closest('.inv-carry'); if(c){items[+c.dataset.i].carry=c.checked;}});
  container.querySelector('#inv-clear').addEventListener('click',()=>{items=[]; render();}); render();
}
