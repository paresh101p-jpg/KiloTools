
/*
 * GTA 6 Safe Cracking Timer — 100% client-side helper.
 */const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Safe Cracking Timer</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Practice timing for safe cracking mini-games. Set a target window and hit stop in the green zone.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Target time (seconds)</label><input id="sc-target" type="number" min="1" max="60" value="5" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Green window (± ms)</label><input id="sc-win" type="number" min="50" max="2000" value="300" style="${inputStyle}"/></div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;"><button id="sc-start" class="btn-outline btn-sm" type="button">Start</button><button id="sc-stop" class="btn-ghost btn-sm" type="button">Stop</button><button id="sc-reset" class="btn-ghost btn-sm" type="button">Reset</button></div>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Result</h3>
      <div id="sc-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;"></div>
      <p id="sc-msg" style="font-size:0.85rem;color:var(--muted);margin:12px 0 0;"></p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;"><button id="sc-share" class="btn-ghost btn-sm" type="button">Copy Link</button></div>
    </section>
  </div>`;
  const target=container.querySelector('#sc-target'); const win=container.querySelector('#sc-win');
  const cards=container.querySelector('#sc-cards'); const msg=container.querySelector('#sc-msg');
  let start=0, timer=null, elapsed=0, running=false;
  function render(done){
    const t=(+target.value||5)*1000; const w=+win.value||300; const diff=elapsed-t; const hit=Math.abs(diff)<=w;
    cards.innerHTML=[['Elapsed',(elapsed/1000).toFixed(3)+' s'],['Target',(t/1000).toFixed(2)+' s'],['Difference',(diff>0?'+':'')+(diff/1000).toFixed(3)+' s'],['Result', done?(hit?'✅ Perfect crack':'❌ Missed'):'—']].map(([l,v])=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;min-width:0;"><div style="font-size:0.78rem;color:var(--muted);">${l}</div><div style="font-size:1.1rem;font-weight:700;margin-top:4px;">${v}</div></div>`).join('');
    if(done) msg.textContent=hit?'Great timing! You would crack the safe.':'Off timing. Try again.';
  }
  function tick(){ elapsed=Date.now()-start; render(false); }
  container.querySelector('#sc-start').addEventListener('click',()=>{ if(running) return; running=true; start=Date.now()-elapsed; timer=setInterval(tick,30); msg.textContent='Running... hit Stop in the green window.'; });
  container.querySelector('#sc-stop').addEventListener('click',()=>{ if(!running) return; running=false; clearInterval(timer); elapsed=Date.now()-start; render(true); });
  container.querySelector('#sc-reset').addEventListener('click',()=>{ running=false; clearInterval(timer); elapsed=0; render(false); msg.textContent='Reset.'; });
  container.querySelector('#sc-share').addEventListener('click',async()=>{await copyText('https://kilotools.com/?tool=gta-6-safe-cracking-timer',msg,'Link copied.');});
  render(false);
}
