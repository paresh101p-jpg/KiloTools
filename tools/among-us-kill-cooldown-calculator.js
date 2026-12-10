/*
 * Among Us Kill Cooldown Calculator — 100% client-side.
 * Calculate effective kill cooldown with player count and plan kills.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .auk{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .auk *{box-sizing:border-box}
      .auk h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .auk .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .auk .pill{display:inline-block;background:#fee2e2;color:#991b1b;border:1px solid #fecaca;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .auk .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .auk .row{display:flex;flex-wrap:wrap;gap:12px}
      .auk .field{flex:1 1 180px;min-width:0}
      .auk label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .auk input[type="number"]{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .auk input:focus{outline:2px solid #dc2626;outline-offset:1px;border-color:#dc2626}
      .auk .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .auk button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .auk .primary{background:#dc2626;color:#fff}.auk .primary:hover{background:#b91c1c}
      .auk .ghost{background:#fff;color:#b91c1c;border:1px solid #fecaca}
      .auk .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .auk .status.show{display:block}.auk .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .auk .status.err{background:#fef2f2;color:#991b1b;border:1px solid #fecaca}
      .auk .grid2{display:grid;grid-template-columns:1fr 1fr;gap:14px}
      .auk .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px}
      .auk .result h3{margin:0 0 10px;font-size:1rem;color:#111827}
      .auk .stat{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0;font-size:.95rem;gap:10px}
      .auk .stat:last-child{border-bottom:none}
      .auk .k{color:#6b7280;font-weight:600}
      .auk .v{font-weight:800;color:#111827;font-variant-numeric:tabular-nums;text-align:right}
      .auk .big{font-size:1.25rem;color:#dc2626}
      .auk .note{font-size:.84rem;color:#4b5563;line-height:1.6;margin-top:10px;background:#fff1f2;border:1px solid #fecdd3;padding:10px 12px;border-radius:10px}
      .auk .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      @media (max-width:800px){.auk .grid2{grid-template-columns:1fr}}
      @media (max-width:640px){.auk h2{font-size:1.35rem}.auk .card{padding:12px}}
    </style>
    <div class="auk">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Among Us Kill Cooldown Calculator</h2>
      <p class="sub">Plan Among Us imposter kills with a cooldown timer. Calculate how many kills are possible in a time window and when your next kill is ready.</p>

      <div class="card">
        <div class="row">
          <div class="field"><label for="aukCooldown">Kill cooldown (seconds)</label><input id="aukCooldown" type="number" min="10" max="60" value="25" step="0.5" /></div>
          <div class="field"><label for="aukPlayers">Players left (total)</label><input id="aukPlayers" type="number" min="2" max="15" value="8" step="1" /></div>
          <div class="field"><label for="aukImpostors">Impostors alive</label><input id="aukImpostors" type="number" min="1" max="3" value="1" step="1" /></div>
          <div class="field"><label for="aukWindow">Time window (seconds)</label><input id="aukWindow" type="number" min="1" max="600" value="60" step="1" /></div>
        </div>
        <div class="btns">
          <button id="aukCalc" class="primary">Calculate</button>
          <button id="aukReset" class="ghost" type="button">Reset</button>
        </div>
        <div id="aukStatus" class="status" role="status" aria-live="polite"></div>
      </div>

      <div class="grid2">
        <div class="result">
          <h3>⏱️ Cooldown plan</h3>
          <div class="stat"><span class="k">Kill cooldown</span><span class="v big" id="aukOutCd">25s</span></div>
          <div class="stat"><span class="k">Kills possible in window (1 imposter)</span><span class="v big" id="aukOutKills">3</span></div>
          <div class="stat"><span class="k">Time for 2 kills</span><span class="v" id="aukOut2">25s</span></div>
          <div class="stat"><span class="k">Time for 3 kills</span><span class="v" id="aukOut3">50s</span></div>
        </div>
        <div class="result">
          <h3>🎯 Win math</h3>
          <div class="stat"><span class="k">Crewmates left</span><span class="v" id="aukOutCrew">7</span></div>
          <div class="stat"><span class="k">Kills needed for imposter win</span><span class="v big" id="aukOutNeed">6</span></div>
          <div class="stat"><span class="k">Minimum time (solo, ideal)</span><span class="v" id="aukOutMin">125s</span></div>
          <div class="note" id="aukNote">With 25s cooldown, a solo imposter can get 3 kills in 60s (at 0s, 25s, 50s) if opportunities line up.</div>
        </div>
      </div>
      <div class="small">Among Us kill cooldown is set by the lobby host (commonly 10–60 seconds). This calculator assumes the first kill is available at time 0 and each next kill needs the full cooldown. Real games depend on meetings, sabotages, and positioning.</div>
    </div>
  `;

  const cdIn = container.querySelector('#aukCooldown');
  const playersIn = container.querySelector('#aukPlayers');
  const impsIn = container.querySelector('#aukImpostors');
  const windowIn = container.querySelector('#aukWindow');
  const status = container.querySelector('#aukStatus');
  const outCd = container.querySelector('#aukOutCd');
  const outKills = container.querySelector('#aukOutKills');
  const out2 = container.querySelector('#aukOut2');
  const out3 = container.querySelector('#aukOut3');
  const outCrew = container.querySelector('#aukOutCrew');
  const outNeed = container.querySelector('#aukOutNeed');
  const outMin = container.querySelector('#aukOutMin');
  const note = container.querySelector('#aukNote');

  function showStatus(msg, kind){ status.textContent=msg; status.className='status show '+(kind||'ok'); }
  function clearStatus(){ status.textContent=''; status.className='status'; }
  function r(n,d){ const p=Math.pow(10,d); return Math.round(n*p)/p; }

  function calc(){
    clearStatus();
    const cd = parseFloat(cdIn.value);
    const players = parseInt(playersIn.value,10);
    const imps = parseInt(impsIn.value,10);
    const win = parseFloat(windowIn.value);
    if(!Number.isFinite(cd) || cd < 5 || cd > 120){ showStatus('Enter a valid cooldown (5-120 seconds).','err'); return; }
    if(!Number.isFinite(players) || players < 2 || players > 30){ showStatus('Enter valid players left (2-30).','err'); return; }
    if(!Number.isFinite(imps) || imps < 1 || imps >= players){ showStatus('Impostors must be at least 1 and less than total players.','err'); return; }
    if(!Number.isFinite(win) || win < 1){ showStatus('Enter a valid time window.','err'); return; }
    const crew = players - imps;
    // kills possible in window: kill at 0, cd, 2cd... <= win
    const kills = Math.floor(win / cd) + 1;
    const timeForN = (n) => n <= 0 ? 0 : (n-1) * cd; // first at 0
    // kills needed for win: impostors >= crewmates => need crew - imps kills (to make equal)
    const need = Math.max(0, crew - imps);
    // minimum time solo ideal: need kills, first at 0
    const minTime = need <= 0 ? 0 : (need - 1) * cd;
    // with multiple impostors, rough ideal parallel (not counting double-kill sync perfectly)
    const minTimeTeam = need <= 0 ? 0 : (Math.ceil(need / imps) - 1) * cd;

    outCd.textContent = r(cd,2) + 's';
    outKills.textContent = String(kills);
    out2.textContent = r(timeForN(2),2) + 's';
    out3.textContent = r(timeForN(3),2) + 's';
    outCrew.textContent = String(crew);
    outNeed.textContent = String(need);
    outMin.textContent = (imps === 1 ? r(minTime,2) : r(minTimeTeam,2)) + 's' + (imps > 1 ? ' (team ideal)' : ' (solo ideal)');

    const killTimes = [];
    for(let t=0, i=0; t<=win && i<6; t+=cd, i++){ killTimes.push(r(t,2)+'s'); }
    note.textContent = `With ${r(cd,2)}s cooldown, a solo imposter can get ${kills} kill(s) in ${r(win,2)}s (at ${killTimes.join(', ')}${kills>6?'...':''}) if opportunities line up. ` +
      (need===0 ? 'Impostors already have parity/win condition.' : `Need ${need} kill(s) for parity. ${imps===1?`Solo ideal minimum: ${r(minTime,2)}s.`:`Team ideal minimum (${imps} impostors): ${r(minTimeTeam,2)}s.`}`);
    showStatus(`Calculated: ${kills} possible kill(s) in ${r(win,2)}s.`, 'ok');
  }

  container.querySelector('#aukCalc').addEventListener('click', calc);
  container.querySelector('#aukReset').addEventListener('click', ()=>{ cdIn.value=25; playersIn.value=8; impsIn.value=1; windowIn.value=60; clearStatus(); calc(); });
  [cdIn,playersIn,impsIn,windowIn].forEach(el=>el.addEventListener('input', calc));
  calc();
}
