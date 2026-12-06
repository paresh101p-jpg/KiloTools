
/*
 * GTA 6 Wanted Decay Timer — 100% client-side.
 */const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Wanted Decay Timer</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Start a hide timer when you break line of sight. Know when your wanted level should clear.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Wanted stars</label><select id="wdt-stars" style="${inputStyle}">${[1,2,3,4,5,6].map(n=>`<option value="${n}" ${n===3?'selected':''}>${'★'.repeat(n)} (${n})</option>`).join('')}</select></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Hiding spot quality</label><select id="wdt-hide" style="${inputStyle}"><option value="1">Good (alley/tunnel)</option><option value="1.3">Average</option><option value="1.7">Poor (open area)</option></select></div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;"><button id="wdt-start" class="btn-outline btn-sm" type="button">Start Hide Timer</button><button id="wdt-stop" class="btn-ghost btn-sm" type="button">Stop</button><button id="wdt-reset" class="btn-ghost btn-sm" type="button">Reset</button></div>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Timer</h3>
      <div id="wdt-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;"></div>
      <p id="wdt-msg" style="font-size:0.85rem;color:var(--muted);margin:12px 0 0;"></p>
    </section>
  </div>`;
  const stars=container.querySelector('#wdt-stars'); const hide=container.querySelector('#wdt-hide'); const cards=container.querySelector('#wdt-cards'); const msg=container.querySelector('#wdt-msg');
  const base=[45,75,120,180,260,360];
  let remaining=0,total=0,timer=null,running=false;
  function fmt(s){s=Math.max(0,Math.round(s)); const m=Math.floor(s/60),ss=s%60; return String(m).padStart(2,'0')+':'+String(ss).padStart(2,'0');}
  function render(){
    cards.innerHTML=[['Time left',fmt(remaining)],['Total hide time',fmt(total)],['Stars','★'.repeat(+stars.value)],['Status', remaining<=0&&!running&&total>0?'✅ Clear (est.)': running?'Hiding...':'Ready']].map(([l,v])=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;min-width:0;"><div style="font-size:0.78rem;color:var(--muted);">${l}</div><div style="font-size:1.1rem;font-weight:700;margin-top:4px;">${v}</div></div>`).join('');
  }
  function tick(){ remaining--; render(); if(remaining<=0){ clearInterval(timer); running=false; msg.textContent='✅ Wanted level should be clear. Move carefully.'; try{navigator.vibrate&&navigator.vibrate([200,100,200]);}catch(e){} } }
  container.querySelector('#wdt-start').addEventListener('click',()=>{ if(running) return; total=Math.round(base[(+stars.value)-1]*(+hide.value)); remaining=total; running=true; msg.textContent='Stay hidden. Do not get spotted.'; render(); timer=setInterval(tick,1000); });
  container.querySelector('#wdt-stop').addEventListener('click',()=>{ clearInterval(timer); running=false; msg.textContent='Paused/stopped.'; render(); });
  container.querySelector('#wdt-reset').addEventListener('click',()=>{ clearInterval(timer); running=false; remaining=0; total=0; msg.textContent='Reset.'; render(); });
  [stars,hide].forEach(el=>el.addEventListener('change',()=>{ if(!running){ total=Math.round(base[(+stars.value)-1]*(+hide.value)); remaining=total; render(); } }));
  total=Math.round(base[(+stars.value)-1]*(+hide.value)); remaining=total; render();
}
