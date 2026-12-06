
/*
 * GTA 6 Nightclub Tracker — 100% client-side.
 */const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Nightclub Tracker</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Track nightclub popularity and estimate safe income. Keep popularity up for max earnings.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Popularity (%)</label><input id="nc-pop" type="range" min="0" max="100" value="80" style="width:100%;"/><div id="nc-popv" style="font-size:0.85rem;color:var(--muted);">80%</div></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Safe capacity</label><input id="nc-safe" type="number" min="0" value="250000" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Current safe amount</label><input id="nc-cur" type="number" min="0" value="50000" style="${inputStyle}"/></div>
      </div>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Income Estimate</h3>
      <div id="nc-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;"></div>
      <p id="nc-tip" style="font-size:0.85rem;color:var(--muted);margin:12px 0 0;"></p>
    </section>
  </div>`;
  const pop=container.querySelector('#nc-pop'); const popv=container.querySelector('#nc-popv'); const safe=container.querySelector('#nc-safe'); const cur=container.querySelector('#nc-cur');
  const cards=container.querySelector('#nc-cards'); const tip=container.querySelector('#nc-tip');
  function render(){
    const p=+pop.value; popv.textContent=p+'%'; const perHr=Math.round(50000*(p/100)); const cap=+safe.value||0; const c=+cur.value||0; const left=Math.max(0,cap-c); const hrs=perHr>0?(left/perHr):0;
    cards.innerHTML=[['Income / hour','$'+perHr.toLocaleString()],['Safe fill time',hrs.toFixed(1)+' hrs'],['Safe full in', left<=0?'FULL':'$'+left.toLocaleString()+' left']].map(([l,v])=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;min-width:0;"><div style="font-size:0.78rem;color:var(--muted);">${l}</div><div style="font-size:1.1rem;font-weight:700;margin-top:4px;">${v}</div></div>`).join('');
    tip.textContent=p<40?'Popularity low. Do a promotion mission.':p<80?'Good. Keep it above 80% for best income.':'Max income range. Collect safe regularly.';
  }
  [pop,safe,cur].forEach(el=>el.addEventListener('input',render)); render();
}
