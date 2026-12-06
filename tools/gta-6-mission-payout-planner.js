/*
 * GTA 6 Mission Payout Planner — 100% client-side.
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Mission Payout Planner</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Plan your missions, estimate earnings per hour, and track progress toward your money goal.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Mission name</label><input id="mp-name" type="text" value="Heist Finale" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Payout</label><input id="mp-pay" type="number" min="0" value="500000" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Time (minutes)</label><input id="mp-min" type="number" min="1" value="30" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Currency</label><select id="mp-cur" style="${inputStyle}"><option value="USD">GTA $ (USD)</option><option value="INR">INR (₹)</option><option value="EUR">EUR (€)</option></select></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Money goal</label><input id="mp-goal" type="number" min="0" value="2000000" style="${inputStyle}"/></div>
      </div>
      <button id="mp-add" class="btn-outline btn-sm" type="button" style="margin-top:14px;">Add Mission</button>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Your Mission Plan</h3>
      <div id="mp-list" style="display:grid;gap:8px;min-width:0;"></div>
      <div id="mp-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:12px;min-width:0;"></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;"><button id="mp-clear" class="btn-ghost btn-sm" type="button">Clear All</button><button id="mp-copy" class="btn-ghost btn-sm" type="button">Copy Plan</button><button id="mp-share" class="btn-ghost btn-sm" type="button">Copy Result Link</button></div>
      <p id="mp-msg" style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;"></p>
      <div style="margin-top:14px;padding:12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);">
        <div style="font-size:0.85rem;font-weight:700;margin-bottom:6px;">Next Best Action</div>
        <div id="mp-plan" style="font-size:0.85rem;color:var(--muted);display:grid;gap:6px;"></div>
      </div>
    </section>
  </div>`;
  const name=container.querySelector('#mp-name'); const pay=container.querySelector('#mp-pay'); const min=container.querySelector('#mp-min'); const cur=container.querySelector('#mp-cur');
  const list=container.querySelector('#mp-list'); const cards=container.querySelector('#mp-cards'); const msg=container.querySelector('#mp-msg');
  let items=[{name:'Heist Finale',pay:500000,min:30},{name:'Story Mission',pay:120000,min:20}];
  function render(){
    list.innerHTML=items.map((it,i)=>`<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);min-width:0;"><div style="min-width:0;"><strong style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${it.name}</strong><span style="font-size:0.78rem;color:var(--muted);">${money(it.pay,cur.value)} · ${it.min} min · ${money(it.pay/(it.min/60),cur.value)}/hr</span></div><button type="button" class="mp-del btn-ghost btn-sm" data-i="${i}">✕</button></div>`).join('') || '<p style="color:var(--muted);font-size:0.85rem;">No missions yet. Add one above.</p>';
    const total=items.reduce((a,b)=>a+b.pay,0); const mins=items.reduce((a,b)=>a+b.min,0); const perHr=mins>0?total/(mins/60):0;
    cards.innerHTML=[['Total payout',money(total,cur.value)],['Total time',(mins/60).toFixed(1)+' hrs'],['Avg $/hr',money(perHr,cur.value)],['Missions',items.length]].map(([l,v])=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;min-width:0;"><div style="font-size:0.78rem;color:var(--muted);">${l}</div><div style="font-size:1.1rem;font-weight:700;margin-top:4px;">${v}</div></div>`).join('');
    const goal=Math.max(0,+container.querySelector('#mp-goal').value||0);
    const best = items.slice().sort((a,b)=>(b.pay/(b.min/60))-(a.pay/(a.min/60)))[0];
    const plan=[];
    if(best) plan.push(`Best mission now: <strong>${best.name}</strong> (${money(best.pay/(best.min/60),cur.value)}/hr).`);
    if(goal>0 && best){ const runs=Math.ceil(goal/Math.max(1,best.pay)); plan.push(`To hit ${money(goal,cur.value)}: run "${best.name}" ~${runs} time(s) (${((runs*best.min)/60).toFixed(1)} hrs).`); }
    if(!best) plan.push('Add missions to get a recommended grind order.');
    container.querySelector('#mp-plan').innerHTML = plan.map(p=>`<div>• ${p}</div>`).join('');
  }
  container.querySelector('#mp-add').addEventListener('click',()=>{ const n=(name.value||'Mission').trim().slice(0,40); const p=+pay.value||0; const m=Math.max(1,+min.value||1); items.push({name:n,pay:p,min:m}); name.value=''; render(); });
  list.addEventListener('click',(e)=>{ const b=e.target.closest('.mp-del'); if(!b) return; items.splice(+b.dataset.i,1); render(); });
  cur.addEventListener('change',render);
  container.querySelector('#mp-goal').addEventListener('input',render);
  container.querySelector('#mp-clear').addEventListener('click',()=>{items=[]; render();});
  container.querySelector('#mp-copy').addEventListener('click',async()=>{ const total=items.reduce((a,b)=>a+b.pay,0); const mins=items.reduce((a,b)=>a+b.min,0); const perHr=mins>0?total/(mins/60):0; await copyText(`GTA 6 mission plan: ${items.length} missions, ${money(total,cur.value)} total, ${money(perHr,cur.value)}/hr. https://kilotools.com/?tool=gta-6-mission-payout-planner`,msg,'Copied.');});
  container.querySelector('#mp-share').addEventListener('click',async()=>{await copyText('https://kilotools.com/?tool=gta-6-mission-payout-planner',msg,'Link copied.');});
  render();
}
