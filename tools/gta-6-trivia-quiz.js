/*
 * GTA 6 Trivia Quiz — 100% client-side.
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

const Q=[
 {q:'What is the official GTA 6 release date (Rockstar announcement)?',a:['November 19, 2026','September 17, 2025','December 1, 2027','May 26, 2026'],c:0},
 {q:'Which fictional state is GTA 6 primarily set in?',a:['Leonida','San Andreas','Liberty State','North Yankton'],c:0},
 {q:'Which iconic city returns in GTA 6?',a:['Vice City','Liberty City','Los Santos','Las Venturas'],c:0},
 {q:'Who are the two main protagonists of GTA 6?',a:['Lucia and Jason','Michael and Franklin','Tommy and Lance','Niko and Roman'],c:0},
 {q:'Which studio develops GTA 6?',a:['Rockstar Games','Ubisoft','EA Sports','Epic Games'],c:0},
 {q:'What is Lucia notable for in the GTA series?',a:['First female protagonist in the HD era','First silent protagonist','First alien protagonist','First online-only protagonist'],c:0},
 {q:'GTA 6 is the first mainline GTA after which title?',a:['GTA V (2013)','GTA IV (2008)','GTA San Andreas','GTA Vice City'],c:0},
 {q:'Which platforms are confirmed for GTA 6 at launch?',a:['PS5 and Xbox Series X|S','PS4 and Xbox One','Nintendo Switch only','PC only'],c:0},
 {q:'Vice City is inspired by which real city?',a:['Miami','New York','Los Angeles','Las Vegas'],c:0},
 {q:'What kind of game is GTA 6?',a:['Open-world action-adventure','Turn-based RPG','Puzzle platformer','Sports simulator'],c:0},
 {q:'Which year did Rockstar release the first GTA 6 trailer?',a:['2023','2020','2024','2022'],c:0},
 {q:'GTA 6 is published by which company?',a:['Rockstar Games / Take-Two','Sony','Microsoft','Valve'],c:0},
 {q:'The GTA series is known for what style of world?',a:['Satirical open world','Linear corridor levels','Text-only adventure','Tile-based strategy'],c:0},
 {q:'Which GTA game was set in Vice City before GTA 6?',a:['GTA: Vice City (2002)','GTA III','GTA IV','GTA Chinatown Wars'],c:0},
 {q:'GTA 6 hype countdowns usually count down to which month in 2026?',a:['November','January','March','July'],c:0},
];
function shuffle(a){return a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);}
export function mount(container){
  let qs=[], idx=0, score=0, picked=false;
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Trivia Quiz</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 10px;">Test your GTA 6 knowledge. 15 questions. Can you hit Legend rank?</p>
      <div style="display:flex;justify-content:space-between;font-size:0.82rem;color:var(--muted);margin-bottom:6px;"><span id="qz-prog">Question 1/15</span><span id="qz-score">Score: 0</span></div>
      <div style="height:8px;background:var(--bg);border:1px solid var(--border-outer);border-radius:99px;overflow:hidden;margin-bottom:14px;"><div id="qz-bar" style="height:100%;width:0%;background:#fbbf24;"></div></div>
      <div id="qz-q" style="font-size:1.0rem;font-weight:700;margin-bottom:12px;min-width:0;"></div>
      <div id="qz-opts" style="display:grid;gap:8px;min-width:0;"></div>
      <p id="qz-feedback" style="font-size:0.85rem;margin:12px 0 0;min-height:1.2em;"></p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;"><button id="qz-next" class="btn-outline btn-sm" type="button">Next</button><button id="qz-restart" class="btn-ghost btn-sm" type="button">Restart</button><button id="qz-share" class="btn-ghost btn-sm" type="button">Copy Result Link</button></div>
      <p id="qz-msg" style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;"></p>
      <div style="margin-top:14px;padding:12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);">
        <div style="font-size:0.85rem;font-weight:700;margin-bottom:6px;">Training Plan</div>
        <div id="qz-plan" style="font-size:0.85rem;color:var(--muted);">Finish the quiz to get a mission-readiness tip.</div>
      </div>
    </section>
  </div>`;
  const prog=container.querySelector('#qz-prog'); const scoreEl=container.querySelector('#qz-score'); const bar=container.querySelector('#qz-bar'); const qEl=container.querySelector('#qz-q'); const opts=container.querySelector('#qz-opts'); const fb=container.querySelector('#qz-feedback'); const msg=container.querySelector('#qz-msg');
  function rank(s){ if(s>=13) return 'Legend'; if(s>=10) return 'Pro'; if(s>=7) return 'Street Smart'; if(s>=4) return 'Rookie'; return 'Tourist'; }
  function start(){ qs=shuffle(Q).slice(0,15); idx=0; score=0; picked=false; render(); }
  function render(){
    if(idx>=qs.length){
      const r=rank(score);
      qEl.textContent=`Quiz complete! Your rank: ${r}`;
      opts.innerHTML=`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:16px;text-align:center;"><div style="font-size:2rem;font-weight:800;color:#fbbf24;">${score} / ${qs.length}</div><div style="color:var(--muted);margin-top:6px;">Rank: ${r}</div></div>`;
      fb.textContent='Share your score and challenge a friend.'; prog.textContent='Done'; bar.style.width='100%';
      const plan = score>=12 ? '✅ Mission-ready: you know GTA 6 basics. Focus on heist planning tools next.'
        : score>=8 ? '⚠️ Solid, but review map/release/business details before launch day.'
        : '🎯 Rookie: replay quiz and use the comparison + countdown tools to learn the key facts.';
      container.querySelector('#qz-plan').innerHTML = plan + ` <br><span style="color:var(--muted)">Action: ${score<12?'hit Restart and aim for 12+':'jump into Mission Payout Planner to plan your grind.'}</span>`;
      return;
    }
    const item=qs[idx]; picked=false; fb.textContent=''; fb.style.color='var(--muted)';
    prog.textContent=`Question ${idx+1}/${qs.length}`; scoreEl.textContent=`Score: ${score}`; bar.style.width=((idx)/qs.length*100)+'%';
    qEl.textContent=item.q;
    const answers=item.a.map((t,i)=>({t,i})); const shuffled=shuffle(answers);
    opts.innerHTML=shuffled.map(o=>`<button type="button" class="qz-opt" data-i="${o.i}" style="text-align:left;padding:10px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);cursor:pointer;font-size:0.9rem;min-width:0;">${o.t}</button>`).join('');
  }
  opts.addEventListener('click',(e)=>{
    const b=e.target.closest('.qz-opt'); if(!b||picked||idx>=qs.length) return; picked=true;
    const correct=qs[idx].c; const chosen=+b.dataset.i;
    container.querySelectorAll('.qz-opt').forEach(btn=>{ const bi=+btn.dataset.i; if(bi===correct){btn.style.borderColor='#16a34a'; btn.style.background='rgba(34,197,94,.12)';} if(bi===chosen&&chosen!==correct){btn.style.borderColor='#ef4444'; btn.style.background='rgba(239,68,68,.12)';} btn.style.cursor='default'; });
    if(chosen===correct){ score++; fb.textContent='Correct!'; fb.style.color='#16a34a'; } else { fb.textContent='Not quite. Correct answer highlighted.'; fb.style.color='#ef4444'; }
    scoreEl.textContent=`Score: ${score}`;
  });
  container.querySelector('#qz-next').addEventListener('click',()=>{ if(idx<qs.length){ idx++; render(); } });
  container.querySelector('#qz-restart').addEventListener('click',start);
  container.querySelector('#qz-share').addEventListener('click',async()=>{ await copyText(`I scored ${score}/${qs.length} (${rank(score)}) on the GTA 6 Trivia Quiz! Try it: https://toolsmaya.com/?tool=gta-6-trivia-quiz`,msg,'Result link/text copied.'); });
  start();
}
