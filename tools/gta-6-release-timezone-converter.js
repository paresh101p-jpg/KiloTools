/*
 * GTA 6 Release Time Zone Converter — 100% client-side.
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

const RELEASE_UTC=new Date('2026-11-19T05:00:00Z');
const ZONES=[['America/New_York','US Eastern (ET)'],['America/Chicago','US Central (CT)'],['America/Denver','US Mountain (MT)'],['America/Los_Angeles','US Pacific (PT)'],['Europe/London','UK (London)'],['Europe/Paris','Europe (Paris)'],['Europe/Berlin','Europe (Berlin)'],['Asia/Dubai','UAE (Dubai)'],['Asia/Kolkata','India (IST)'],['Asia/Singapore','Singapore'],['Asia/Tokyo','Japan (Tokyo)'],['Australia/Sydney','Australia (Sydney)'],['Pacific/Auckland','New Zealand'],['America/Sao_Paulo','Brazil (Sao Paulo)'],['Africa/Johannesburg','South Africa']];
export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Release Time Zone Converter</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">See the exact GTA 6 unlock time in your local timezone (launch: Nov 19, 2026 00:00 ET).</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Your timezone</label><select id="tz-sel" style="${inputStyle}"><option value="local">Auto-detect (my device)</option>${ZONES.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select></div>
        <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;min-width:0;"><div style="font-size:0.78rem;color:var(--muted);">Unlocks in your timezone</div><div id="tz-local" style="font-size:1.05rem;font-weight:700;margin-top:4px;word-break:break-word;">—</div></div>
      </div>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Global Unlock Times</h3>
      <div id="tz-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;min-width:0;"></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;"><button id="tz-copy" class="btn-ghost btn-sm" type="button">Copy My Time</button><button id="tz-share" class="btn-ghost btn-sm" type="button">Copy Result Link</button></div>
      <p id="tz-msg" style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;"></p>
    </section>

    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 10px;font-size:1.0rem;">Launch Session Planner</h3>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">How many hours will you play at launch?</label><input id="tz-hours" type="number" min="1" max="24" value="4" style="${inputStyle}"/></div>
      </div>
      <div id="tz-plan" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:12px;min-width:0;"></div>
    </section>
  </div>`;
  const sel=container.querySelector('#tz-sel'); const local=container.querySelector('#tz-local'); const grid=container.querySelector('#tz-grid'); const msg=container.querySelector('#tz-msg');
  function fmtTZ(tz){try{return new Intl.DateTimeFormat('en-US',{dateStyle:'medium',timeStyle:'short',timeZone:tz}).format(RELEASE_UTC);}catch(e){return RELEASE_UTC.toUTCString();}}
  function render(){
    const tz=sel.value==='local'?Intl.DateTimeFormat().resolvedOptions().timeZone:sel.value;
    local.textContent=fmtTZ(tz);
    grid.innerHTML=ZONES.map(([v,l])=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:10px;min-width:0;"><div style="font-size:0.75rem;color:var(--muted);">${l}</div><div style="font-size:0.9rem;font-weight:600;margin-top:4px;">${fmtTZ(v)}</div></div>`).join('');
    const hrs = Math.max(1, Math.min(24, Number(container.querySelector('#tz-hours').value)||4));
    const endStr = new Intl.DateTimeFormat('en-US',{timeZone:tz, weekday:'short', hour:'2-digit', minute:'2-digit', timeZoneName:'short'}).format(new Date(RELEASE_UTC.getTime()+hrs*3600000));
    const hourStr = new Intl.DateTimeFormat('en-US',{timeZone:tz,hour:'2-digit',hour12:false}).format(RELEASE_UTC);
    const h = parseInt(hourStr,10);
    const tip = (h>=0 && h<6)?'Nap before launch':(h>=22)?'Sleep early, wake for launch':'Good launch-hour slot';
    container.querySelector('#tz-plan').innerHTML = [
      ['Session end', endStr],
      ['Session length', hrs+' hrs'],
      ['Plan tip', tip]
    ].map(([l,v])=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;min-width:0;"><div style="font-size:0.78rem;color:var(--muted);">${l}</div><div style="font-size:1.05rem;font-weight:700;margin-top:4px;">${v}</div></div>`).join('');
  }
  sel.addEventListener('change',render);
  container.querySelector('#tz-hours').addEventListener('input',render);
  container.querySelector('#tz-copy').addEventListener('click',async()=>{const tz=sel.value==='local'?Intl.DateTimeFormat().resolvedOptions().timeZone:sel.value; await copyText(`GTA 6 unlocks at ${fmtTZ(tz)} (${tz}). https://kilotools.com/?tool=gta-6-release-timezone-converter`,msg,'Copied.');});
  container.querySelector('#tz-share').addEventListener('click',async()=>{await copyText('https://kilotools.com/?tool=gta-6-release-timezone-converter',msg,'Link copied.');});
  render();
}
