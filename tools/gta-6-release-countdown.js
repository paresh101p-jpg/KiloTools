/*
 * GTA 6 Release Countdown — 100% client-side.
 * Live countdown to GTA 6 launch (Nov 19, 2026 00:00 ET). No uploads.
 */
const RELEASE_UTC = new Date('2026-11-19T05:00:00Z'); // 00:00 ET = 05:00 UTC (EST)
const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

function pad(n){return String(Math.max(0,Math.floor(n))).padStart(2,'0');}
function fmt(n){return Number(n).toLocaleString('en-US');}

export function mount(container){
  container.innerHTML = `
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
        <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="9" r="8"/><path d="M9 5v4l2.5 2.5"/></svg>
        GTA 6 Launch Countdown
      </h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Official release: <strong>November 19, 2026</strong> (Rockstar Games). Counting down to 12:00 AM Eastern Time.</p>
      <div id="g6c-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(90px,1fr));gap:10px;min-width:0;">
        ${[['Days','g6c-d'],['Hours','g6c-h'],['Minutes','g6c-m'],['Seconds','g6c-s']].map(([l,id])=>`
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:14px;text-align:center;min-width:0;">
            <div id="${id}" style="font-size:2rem;font-weight:800;line-height:1;color:var(--primary,#22c55e);">00</div>
            <div style="font-size:0.78rem;color:var(--muted);margin-top:6px;text-transform:uppercase;letter-spacing:.05em;">${l}</div>
          </div>`).join('')}
      </div>
      <div style="margin-top:14px;background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:10px;">
        <div style="display:flex;justify-content:space-between;font-size:0.78rem;color:var(--muted);margin-bottom:6px;"><span>Hype progress (since announce Jun 2022)</span><span id="g6c-pct">0%</span></div>
        <div style="height:10px;background:var(--surface);border-radius:99px;overflow:hidden;border:1px solid var(--border-outer);"><div id="g6c-bar" style="height:100%;width:0%;background:linear-gradient(90deg,#22c55e,#3b82f6);transition:width .4s;"></div></div>
      </div>
      <p id="g6c-status" style="font-size:0.85rem;color:var(--muted);margin:12px 0 0;min-height:1.2em;"></p>
    </section>

    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 10px;font-size:1.0rem;">Your Local Unlock Time</h3>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;min-width:0;">
        <div>
          <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Your Time Zone</label>
          <select id="g6c-tz" style="${inputStyle}">
            <option value="local">My local time (auto)</option>
            <option value="America/New_York">US Eastern (ET)</option>
            <option value="America/Chicago">US Central (CT)</option>
            <option value="America/Denver">US Mountain (MT)</option>
            <option value="America/Los_Angeles">US Pacific (PT)</option>
            <option value="Europe/London">UK (London)</option>
            <option value="Europe/Berlin">Europe (Berlin)</option>
            <option value="Asia/Kolkata">India (IST)</option>
            <option value="Asia/Tokyo">Japan (Tokyo)</option>
            <option value="Australia/Sydney">Australia (Sydney)</option>
          </select>
        </div>
        <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;min-width:0;">
          <div style="font-size:0.78rem;color:var(--muted);">GTA 6 unlocks at</div>
          <div id="g6c-local" style="font-size:1.05rem;font-weight:700;margin-top:4px;word-break:break-word;">—</div>
        </div>
      </div>
    </section>

    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 10px;font-size:1.0rem;">Launch Prep Planner</h3>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Things to finish before launch</label><input id="g6c-tasks" type="number" min="1" value="10" style="${inputStyle}" /></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Hours you can play per day</label><input id="g6c-hpd" type="number" min="0.5" step="0.5" value="2" style="${inputStyle}" /></div>
      </div>
      <div id="g6c-plan" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:12px;min-width:0;"></div>
    </section>

    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <button id="g6c-copy" class="btn-ghost btn-sm" type="button">Copy Countdown</button>
        <button id="g6c-share" class="btn-ghost btn-sm" type="button">Copy Result Link</button>
        <button id="g6c-cal" class="btn-ghost btn-sm" type="button">Copy Calendar Reminder</button>
      </div>
      <p id="g6c-msg" style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;"></p>
    </section>

    <p style="font-size:0.75rem;color:var(--muted);margin:0;">Fan-made countdown. Release date based on Rockstar Games announcement (Nov 19, 2026). Always confirm on rockstargames.com. 100% client-side.</p>
  </div>`;

  const dEl=container.querySelector('#g6c-d');
  const hEl=container.querySelector('#g6c-h');
  const mEl=container.querySelector('#g6c-m');
  const sEl=container.querySelector('#g6c-s');
  const status=container.querySelector('#g6c-status');
  const bar=container.querySelector('#g6c-bar');
  const pct=container.querySelector('#g6c-pct');
  const tzSel=container.querySelector('#g6c-tz');
  const localEl=container.querySelector('#g6c-local');
  const msg=container.querySelector('#g6c-msg');
  const announce = new Date('2022-06-01T00:00:00Z').getTime();
  const release = RELEASE_UTC.getTime();

  function renderLocal(){
    const tz = tzSel.value==='local' ? Intl.DateTimeFormat().resolvedOptions().timeZone : tzSel.value;
    try{
      localEl.textContent = new Intl.DateTimeFormat('en-US',{dateStyle:'full',timeStyle:'long',timeZone:tz}).format(RELEASE_UTC);
    }catch(e){ localEl.textContent = RELEASE_UTC.toUTCString(); }
  }

  function tick(){
    const now = Date.now();
    let diff = release - now;
    const tasks = Math.max(1, Number(container.querySelector('#g6c-tasks').value)||10);
    const hpd = Math.max(0.5, Number(container.querySelector('#g6c-hpd').value)||2);
    const daysLeft = Math.max(0, Math.ceil((release-now)/86400000));
    const perDay = (tasks/Math.max(1,daysLeft)).toFixed(2);
    const canFinish = (daysLeft*hpd) >= tasks; // rough 1 task ~ 1 hour
    container.querySelector('#g6c-plan').innerHTML = [
      ['Days left', fmt(daysLeft)],
      ['Tasks/day needed', perDay],
      ['Plan', canFinish ? '✅ On track' : '⚠️ Tight schedule']
    ].map(([l,v])=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;min-width:0;"><div style="font-size:0.78rem;color:var(--muted);">${l}</div><div style="font-size:1.05rem;font-weight:700;margin-top:4px;">${v}</div></div>`).join('');
    if(diff <= 0){
      dEl.textContent=hEl.textContent=mEl.textContent=sEl.textContent='00';
      status.textContent='GTA 6 is out! Welcome to Leonida.';
      bar.style.width='100%'; pct.textContent='100%';
      return;
    }
    const days=Math.floor(diff/86400000); diff%=86400000;
    const hrs=Math.floor(diff/3600000); diff%=3600000;
    const mins=Math.floor(diff/60000); diff%=60000;
    const secs=Math.floor(diff/1000);
    dEl.textContent=fmt(days); hEl.textContent=pad(hrs); mEl.textContent=pad(mins); sEl.textContent=pad(secs);
    const total=release-announce; const done=Math.min(total,Math.max(0,now-announce));
    const p=(done/total*100);
    bar.style.width=p.toFixed(2)+'%'; pct.textContent=p.toFixed(2)+'%';
    status.textContent=`${fmt(days)} days to go until GTA 6. Stay hyped!`;
  }

  tzSel.addEventListener('change', renderLocal);
  container.querySelector('#g6c-copy').addEventListener('click', async ()=>{
    const text = `GTA 6 releases in ${dEl.textContent}d ${hEl.textContent}h ${mEl.textContent}m ${sEl.textContent}s (Nov 19, 2026). Track it: https://kilotools.com/?tool=gta-6-release-countdown`;
    try{ await navigator.clipboard.writeText(text); msg.textContent='Countdown copied.'; }catch(e){ msg.textContent='Copy failed.'; }
  });
  container.querySelector('#g6c-share').addEventListener('click', async ()=>{
    const url='https://kilotools.com/?tool=gta-6-release-countdown';
    try{ await navigator.clipboard.writeText(url); msg.textContent='Share link copied.'; }catch(e){ msg.textContent='Copy failed.'; }
  });
  container.querySelector('#g6c-cal').addEventListener('click', async ()=>{
    const text='GTA 6 Release - Nov 19, 2026 00:00 ET (05:00 UTC). https://www.rockstargames.com/VI';
    try{ await navigator.clipboard.writeText(text); msg.textContent='Calendar reminder text copied.'; }catch(e){ msg.textContent='Copy failed.'; }
  });

  renderLocal();
  tick();
  const timer=setInterval(tick,1000);
  // cleanup if remounted
  container._cleanup = ()=>clearInterval(timer);
}
