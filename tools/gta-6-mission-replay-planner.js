
/*
 * GTA 6 Mission Replay Planner — 100% client-side gameplay helper.
 */const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Mission Replay Planner</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Plan which missions to replay for maximum cash and RP. Fan planning tool.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Target money goal</label><input id="mr-goal" type="number" min="0" value="5000000" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Current money</label><input id="mr-now" type="number" min="0" value="250000" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Replay payout per run</label><input id="mr-pay" type="number" min="1" value="350000" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Time per replay (minutes)</label><input id="mr-min" type="number" min="1" value="25" style="${inputStyle}"/></div>
      </div>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Replay Plan</h3>
      <div id="mr-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;"></div>
      <div style="margin-top:14px;background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:10px;"><div style="display:flex;justify-content:space-between;font-size:0.78rem;color:var(--muted);margin-bottom:6px;"><span>Progress</span><span id="mr-pct">0%</span></div><div style="height:10px;background:var(--surface);border-radius:99px;overflow:hidden;border:1px solid var(--border-outer);"><div id="mr-bar" style="height:100%;width:0%;background:#22c55e;"></div></div></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;"><button id="mr-copy" class="btn-ghost btn-sm" type="button">Copy Plan</button><button id="mr-share" class="btn-ghost btn-sm" type="button">Copy Link</button></div>
      <p id="mr-msg" style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;"></p>
    </section>
  </div>`;
  const goal=container.querySelector('#mr-goal'); const now=container.querySelector('#mr-now'); const pay=container.querySelector('#mr-pay'); const mins=container.querySelector('#mr-min');
  const cards=container.querySelector('#mr-cards'); const pct=container.querySelector('#mr-pct'); const bar=container.querySelector('#mr-bar'); const msg=container.querySelector('#mr-msg');
  function render(){
    const g=+goal.value||0,n=+now.value||0,p=+pay.value||1,m=Math.max(1,+mins.value||1);
    const need=Math.max(0,g-n); const runs=Math.ceil(need/p); const hrs=runs*m/60; const p2=g>0?Math.min(100,n/g*100):0;
    pct.textContent=p2.toFixed(1)+'%'; bar.style.width=p2+'%';
    cards.innerHTML=[['Money needed',Math.round(need).toLocaleString()],['Replays needed',runs+' runs'],['Time needed',hrs.toFixed(1)+' hrs'],['Per replay',p.toLocaleString()]].map(([l,v])=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;min-width:0;"><div style="font-size:0.78rem;color:var(--muted);">${l}</div><div style="font-size:1.1rem;font-weight:700;margin-top:4px;">${v}</div></div>`).join('');
  }
  [goal,now,pay,mins].forEach(el=>el.addEventListener('input',render));
  container.querySelector('#mr-copy').addEventListener('click',async()=>{const g=+goal.value||0,n=+now.value||0,p=+pay.value||1,m=Math.max(1,+mins.value||1);const need=Math.max(0,g-n);const runs=Math.ceil(need/p);await copyText(`GTA 6 mission replay: need ${Math.round(need).toLocaleString()}, ${runs} runs (~${(runs*m/60).toFixed(1)} hrs). https://toolsmaya.com/?tool=gta-6-mission-replay-planner`,msg,'Copied.');});
  container.querySelector('#mr-share').addEventListener('click',async()=>{await copyText('https://toolsmaya.com/?tool=gta-6-mission-replay-planner',msg,'Link copied.');});
  render();
}
