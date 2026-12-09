/*
 * GTA 6 Heist Payout Splitter — 100% client-side.
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Heist Payout Splitter</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Split a heist take fairly among your crew. Adjust cuts and expenses in real time.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Total heist take</label><input id="hs-total" type="number" min="0" value="2500000" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Setup/expenses</label><input id="hs-exp" type="number" min="0" value="250000" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Crew members</label><input id="hs-n" type="number" min="2" max="8" value="4" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Leader bonus %</label><input id="hs-lead" type="number" min="0" max="80" value="10" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Currency</label><select id="hs-cur" style="${inputStyle}"><option value="USD">USD ($)</option><option value="INR">INR (₹)</option><option value="EUR">EUR (€)</option><option value="GBP">GBP (£)</option></select></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Crew member target earnings</label><input id="hs-target" type="number" min="0" value="1000000" style="${inputStyle}"/></div>
      </div>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Payout per Player</h3>
      <div id="hs-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;"></div>
      <div id="hs-list" style="margin-top:12px;display:grid;gap:8px;"></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;"><button id="hs-copy" class="btn-ghost btn-sm" type="button">Copy Split</button><button id="hs-share" class="btn-ghost btn-sm" type="button">Copy Result Link</button></div>
      <p id="hs-msg" style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;"></p>
      <div style="margin-top:14px;padding:12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);">
        <div style="font-size:0.85rem;font-weight:700;margin-bottom:6px;">Crew Action Plan</div>
        <div id="hs-plan" style="font-size:0.85rem;color:var(--muted);display:grid;gap:6px;"></div>
      </div>
    </section>
  </div>`;
  const total=container.querySelector('#hs-total'); const exp=container.querySelector('#hs-exp'); const n=container.querySelector('#hs-n'); const lead=container.querySelector('#hs-lead'); const cur=container.querySelector('#hs-cur');
  const cards=container.querySelector('#hs-cards'); const list=container.querySelector('#hs-list'); const msg=container.querySelector('#hs-msg');
  function render(){
    const t=+total.value||0; const e=Math.min(t,+exp.value||0); const net=Math.max(0,t-e); const N=Math.max(2,Math.min(8,Math.round(+n.value||4))); const lb=Math.max(0,Math.min(80,+lead.value||0))/100;
    const leaderBonus=net*lb; const remaining=net-leaderBonus; const per=remaining/N; const leaderTotal=per+leaderBonus;
    cards.innerHTML=[['Net take',money(net,cur.value)],['Leader gets',money(leaderTotal,cur.value)],['Each crew gets',money(per,cur.value)],['Members',N]].map(([l,v])=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;min-width:0;"><div style="font-size:0.78rem;color:var(--muted);">${l}</div><div style="font-size:1.1rem;font-weight:700;margin-top:4px;">${v}</div></div>`).join('');
    let rows=''; for(let i=0;i<N;i++){ const amt=i===0?leaderTotal:per; rows+=`<div style="display:flex;justify-content:space-between;gap:8px;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);"><span>${i===0?'Leader (You)':'Crew '+i}</span><strong>${money(amt,cur.value)}</strong></div>`; }
    list.innerHTML=rows;
    const target = Math.max(0,+container.querySelector('#hs-target')?.value||0);
    const plan=[];
    plan.push(`✅ Pay leader ${money(leaderTotal,cur.value)} first (bonus ${Math.round(lb*100)}%).`);
    plan.push(`✅ Pay each of ${N-1} crew ${money(per,cur.value)}.`);
    if(target>0){ const runs=Math.ceil(target/Math.max(1,per)); plan.push(`🎯 For a crew member to earn ${money(target,cur.value)}: run this heist ~${runs} time(s).`); }
    container.querySelector('#hs-plan').innerHTML=plan.map(p=>`<div>${p}</div>`).join('');
    return {net,leaderTotal,per,N};
  }
  [total,exp,n,lead,cur].forEach(el=>el.addEventListener('input',render));
  container.querySelector('#hs-copy').addEventListener('click',async()=>{const r=render(); await copyText(`GTA 6 heist split (${r.N} players): leader ${money(r.leaderTotal,cur.value)}, crew ${money(r.per,cur.value)} each. https://toolsmaya.com/?tool=gta-6-heist-payout-splitter`,msg,'Copied.');});
  container.querySelector('#hs-share').addEventListener('click',async()=>{await copyText('https://toolsmaya.com/?tool=gta-6-heist-payout-splitter',msg,'Link copied.');});
  render();
}
