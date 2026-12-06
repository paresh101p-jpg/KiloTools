/*
 * GTA 6 RP Level Calculator — 100% client-side.
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

function rpForLevel(lvl){ // simple escalating curve (fan estimate model)
  return Math.floor(100*lvl*lvl + 400*lvl);
}
function totalRpToLevel(target){
  let t=0; for(let i=1;i<target;i++) t+=rpForLevel(i); return t;
}
export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 RP Level Calculator</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Estimate RP needed to reach your target level and plan your grind sessions.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Current level</label><input id="rp-cur" type="number" min="1" max="500" value="20" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Target level</label><input id="rp-tgt" type="number" min="2" max="500" value="100" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">RP you earn per hour</label><input id="rp-rate" type="number" min="100" value="5000" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Hours per day you can grind</label><input id="rp-hpd" type="number" min="0.5" step="0.5" value="2" style="${inputStyle}"/></div>
      </div>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Result</h3>
      <div id="rp-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;"></div>
      <div style="margin-top:14px;background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:10px;"><div style="display:flex;justify-content:space-between;font-size:0.78rem;color:var(--muted);margin-bottom:6px;"><span>Level progress</span><span id="rp-pct">0%</span></div><div style="height:10px;background:var(--surface);border-radius:99px;overflow:hidden;border:1px solid var(--border-outer);"><div id="rp-bar" style="height:100%;width:0%;background:linear-gradient(90deg,#8b5cf6,#3b82f6);"></div></div></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;"><button id="rp-copy" class="btn-ghost btn-sm" type="button">Copy Result</button><button id="rp-share" class="btn-ghost btn-sm" type="button">Copy Result Link</button></div>
      <p id="rp-msg" style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;"></p>
      <div style="margin-top:14px;padding:12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);">
        <div style="font-size:0.85rem;font-weight:700;margin-bottom:6px;">Session Plan</div>
        <div id="rp-plan" style="font-size:0.85rem;color:var(--muted);"></div>
      </div>
    </section>
    <p style="font-size:0.75rem;color:var(--muted);margin:0;">Uses a fan-estimated RP curve for planning. Actual GTA 6 RP values may differ.</p>
  </div>`;
  const cur=container.querySelector('#rp-cur'); const tgt=container.querySelector('#rp-tgt'); const rate=container.querySelector('#rp-rate'); const hpd=container.querySelector('#rp-hpd');
  const cards=container.querySelector('#rp-cards'); const pct=container.querySelector('#rp-pct'); const bar=container.querySelector('#rp-bar'); const msg=container.querySelector('#rp-msg');
  function render(){
    const c=Math.max(1,Math.min(500,+cur.value||1)); const t=Math.max(c+1,Math.min(500,+tgt.value||c+1)); const r=Math.max(1,+rate.value||1);
    const need=totalRpToLevel(t)-totalRpToLevel(c); const hours=need/r; const sessions=Math.ceil(hours/2);
    const p=(c/t*100); pct.textContent=p.toFixed(1)+'%'; bar.style.width=p+'%';
    cards.innerHTML=[['RP needed',need.toLocaleString()],['Hours to target',hours.toFixed(1)+' h'],['2-hr sessions',sessions.toString()],['Target level','Lv '+t]].map(([l,v])=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;min-width:0;"><div style="font-size:0.78rem;color:var(--muted);">${l}</div><div style="font-size:1.1rem;font-weight:700;margin-top:4px;">${v}</div></div>`).join('');
    const perDay=Math.max(0.5,+hpd.value||2);
    const days=Math.ceil(hours/perDay);
    container.querySelector('#rp-plan').innerHTML = `Play <strong>${perDay}h/day</strong> → reach Lv ${t} in ~<strong>${days} day(s)</strong>. Daily RP target: <strong>${Math.ceil(r*perDay).toLocaleString()} RP</strong>.`;
    return {c,t,need,hours};
  }
  [cur,tgt,rate,hpd].forEach(el=>el.addEventListener('input',render));
  container.querySelector('#rp-copy').addEventListener('click',async()=>{const r=render(); await copyText(`GTA 6 RP plan: Lv ${r.c} -> ${r.t} needs ${r.need.toLocaleString()} RP (~${r.hours.toFixed(1)} hrs). https://kilotools.com/?tool=gta-6-rp-level-calculator`,msg,'Copied.');});
  container.querySelector('#rp-share').addEventListener('click',async()=>{await copyText('https://kilotools.com/?tool=gta-6-rp-level-calculator',msg,'Link copied.');});
  render();
}
