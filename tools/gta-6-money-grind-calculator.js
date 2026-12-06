/*
 * GTA 6 Money Grind Calculator — 100% client-side.
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Money Grind Calculator</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">See how long it takes to hit your GTA 6 money goal based on your grind rate.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Money goal</label><input id="mg-goal" type="number" min="0" value="5000000" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Current money</label><input id="mg-now" type="number" min="0" value="250000" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Earn per hour</label><input id="mg-rate" type="number" min="1" value="300000" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Hours you play per day</label><input id="mg-hpd" type="number" min="0.5" max="24" step="0.5" value="2" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Currency label</label><select id="mg-cur" style="${inputStyle}"><option value="USD">GTA $ (USD)</option><option value="INR">INR (₹)</option><option value="EUR">EUR (€)</option><option value="GBP">GBP (£)</option></select></div>
      </div>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Grind Plan</h3>
      <div id="mg-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;"></div>
      <div style="margin-top:14px;background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:10px;">
        <div style="display:flex;justify-content:space-between;font-size:0.78rem;color:var(--muted);margin-bottom:6px;"><span>Progress to goal</span><span id="mg-pct">0%</span></div>
        <div style="height:10px;background:var(--surface);border-radius:99px;overflow:hidden;border:1px solid var(--border-outer);"><div id="mg-bar" style="height:100%;width:0%;background:linear-gradient(90deg,#22c55e,#3b82f6);"></div></div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;"><button id="mg-copy" class="btn-ghost btn-sm" type="button">Copy Plan</button><button id="mg-share" class="btn-ghost btn-sm" type="button">Copy Result Link</button></div>
      <p id="mg-msg" style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;"></p>
      <div style="margin-top:14px;padding:12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);">
        <div style="font-size:0.85rem;font-weight:700;margin-bottom:6px;">Action Plan</div>
        <div id="mg-plan" style="font-size:0.85rem;color:var(--muted);"></div>
      </div>
    </section>
  </div>`;
  const goal=container.querySelector('#mg-goal'); const now=container.querySelector('#mg-now'); const rate=container.querySelector('#mg-rate'); const hpd=container.querySelector('#mg-hpd'); const cur=container.querySelector('#mg-cur');
  const cards=container.querySelector('#mg-cards'); const pct=container.querySelector('#mg-pct'); const bar=container.querySelector('#mg-bar'); const msg=container.querySelector('#mg-msg');
  function render(){
    const g=+goal.value||0, n=+now.value||0, r=Math.max(1,+rate.value||1), h=Math.max(0.1,+hpd.value||1);
    const need=Math.max(0,g-n); const hours=need/r; const days=hours/h; const p=g>0?Math.min(100,n/g*100):0;
    pct.textContent=p.toFixed(1)+'%'; bar.style.width=p+'%';
    cards.innerHTML=[['Money needed',money(need,cur.value)],['Hours of grind',hours.toFixed(1)+' h'],['Days to goal',days.toFixed(1)+' days'],['Sessions (per day)',Math.ceil(days)+' sessions']].map(([l,v])=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;min-width:0;"><div style="font-size:0.78rem;color:var(--muted);">${l}</div><div style="font-size:1.1rem;font-weight:700;margin-top:4px;">${v}</div></div>`).join('');
    const perSession=r*2; const sessions=Math.ceil(need/Math.max(1,perSession));
    container.querySelector('#mg-plan').innerHTML = need===0 ? '✅ Goal already reached. Go spend it on upgrades.' : `Do <strong>${sessions}</strong> x 2-hour sessions (≈ ${money(perSession,cur.value)}/session). Today target: <strong>${money(r*h,cur.value)}</strong>.`;
    return {need,hours,days};
  }
  [goal,now,rate,hpd,cur].forEach(el=>el.addEventListener('input',render));
  container.querySelector('#mg-copy').addEventListener('click',async()=>{const r=render(); await copyText(`GTA 6 grind: need ${money(+goal.value-(+now.value||0),cur.value)}, ~${r.hours.toFixed(1)} hours (~${r.days.toFixed(1)} days). https://kilotools.com/?tool=gta-6-money-grind-calculator`,msg,'Copied.');});
  container.querySelector('#mg-share').addEventListener('click',async()=>{await copyText('https://kilotools.com/?tool=gta-6-money-grind-calculator',msg,'Link copied.');});
  render();
}
