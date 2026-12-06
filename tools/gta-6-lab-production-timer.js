
/*
 * GTA 6 Lab Production Timer — 100% client-side.
 */const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Lab Production Timer</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Track production cycles so you know when to sell. Start a timer and get alerts.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Product</label><select id="lp-prod" style="${inputStyle}"><option value="120">Weed Lab (2 hrs)</option><option value="180">Coke Lab (3 hrs)</option><option value="300">Cash/Counterfeit (5 hrs)</option><option value="240">Meth Lab (4 hrs)</option><option value="60">Quick Run (1 hr)</option></select></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Units per cycle</label><input id="lp-units" type="number" min="1" value="10" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Value per unit</label><input id="lp-val" type="number" min="0" value="25000" style="${inputStyle}"/></div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;"><button id="lp-start" class="btn-outline btn-sm" type="button">Start Timer</button><button id="lp-reset" class="btn-ghost btn-sm" type="button">Reset</button></div>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Status</h3>
      <div id="lp-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;"></div>
      <p id="lp-msg" style="font-size:0.85rem;color:var(--muted);margin:12px 0 0;"></p>
    </section>
  </div>`;
  const prod=container.querySelector('#lp-prod'); const units=container.querySelector('#lp-units'); const val=container.querySelector('#lp-val');
  const cards=container.querySelector('#lp-cards'); const msg=container.querySelector('#lp-msg');
  let remaining=0,timer=null,running=false;
  function fmt(s){s=Math.max(0,Math.round(s)); const h=Math.floor(s/3600),m=Math.floor((s%3600)/60),ss=s%60; return (h>0?h+':':'')+String(m).padStart(2,'0')+':'+String(ss).padStart(2,'0');}
  function render(){
    const total=(+units.value||0)*(+val.value||0);
    cards.innerHTML=[['Time left',fmt(remaining)],['Cycle',(+prod.value/60).toFixed(1)+' hrs'],['Stock value','$'+total.toLocaleString()],['Status',remaining<=0&&!running?'Ready to sell':'Producing...']].map(([l,v])=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;min-width:0;"><div style="font-size:0.78rem;color:var(--muted);">${l}</div><div style="font-size:1.1rem;font-weight:700;margin-top:4px;">${v}</div></div>`).join('');
  }
  function tick(){ remaining--; render(); if(remaining<=0){ clearInterval(timer); running=false; msg.textContent='✅ Production complete. Sell now!'; } }
  container.querySelector('#lp-start').addEventListener('click',()=>{ if(running) return; remaining=(+prod.value||60)*60; running=true; msg.textContent='Timer started.'; render(); timer=setInterval(tick,1000); });
  container.querySelector('#lp-reset').addEventListener('click',()=>{ clearInterval(timer); running=false; remaining=0; msg.textContent='Reset.'; render(); });
  [prod,units,val].forEach(el=>el.addEventListener('input',render));
  render();
}
