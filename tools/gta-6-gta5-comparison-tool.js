/*
 * GTA 6 vs GTA 5 Comparison Tool — 100% client-side.
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

const ROWS=[
  ['Setting','Leonida (Vice City & beyond), modern day','Los Santos & Blaine County, 2013 era'],
  ['Main characters','Lucia & Jason (dual protagonists)','Michael, Franklin, Trevor'],
  ['Map size (est.)','~2x GTA 5 (fan estimate)','~75.8 sq km'],
  ['Platforms (launch)','PS5, Xbox Series X|S (PC later est.)','PS3/Xbox 360, later PS4/Xbox/PC'],
  ['Release date','Nov 19, 2026','Sep 17, 2013'],
  ['Price (est.)','$69.99 Standard (est.)','$59.99 at launch'],
  ['Online mode','New GTA Online evolution (expected)','GTA Online (long-running)'],
  ['Graphics/physics','Next-gen RAGE engine, advanced AI','RAGE engine (last-gen roots)'],
];
export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 vs GTA 5 Comparison</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Side-by-side comparison of GTA 6 and GTA 5. Fan-compiled; confirm details on Rockstar Newswire.</p>
      <div style="overflow:auto;min-width:0;">
        <table style="width:100%;border-collapse:collapse;min-width:520px;font-size:0.9rem;">
          <thead><tr>
            <th style="text-align:left;padding:10px;border-bottom:1px solid var(--border-outer);color:var(--muted);">Feature</th>
            <th style="text-align:left;padding:10px;border-bottom:1px solid var(--border-outer);color:#22c55e;">GTA 6</th>
            <th style="text-align:left;padding:10px;border-bottom:1px solid var(--border-outer);color:#3b82f6;">GTA 5</th>
          </tr></thead>
          <tbody id="cmp-body"></tbody>
        </table>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;"><button id="cmp-copy" class="btn-ghost btn-sm" type="button">Copy Comparison</button><button id="cmp-share" class="btn-ghost btn-sm" type="button">Copy Result Link</button></div>
      <p id="cmp-msg" style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;"></p>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Quick Scores (Fan Hype)</h3>
      <div id="cmp-bars" style="display:grid;gap:10px;min-width:0;"></div>
    </section>

    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 10px;font-size:1.0rem;">Upgrade Decision Helper</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 12px;">Answer 3 quick questions to decide if you should pre-order/upgrade for GTA 6.</p>
      <div style="display:grid;gap:8px;">
        <label style="display:flex;gap:8px;align-items:center;"><input type="checkbox" class="cmp-q"/> I care about new story & map more than replaying GTA 5</label>
        <label style="display:flex;gap:8px;align-items:center;"><input type="checkbox" class="cmp-q"/> I have PS5/Xbox Series (or plan PC later)</label>
        <label style="display:flex;gap:8px;align-items:center;"><input type="checkbox" class="cmp-q"/> I play online/heists with friends often</label>
      </div>
      <div id="cmp-decision" style="margin-top:12px;padding:12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);font-weight:700;">Pick options to get a recommendation.</div>
    </section>
  </div>`;
  const body=container.querySelector('#cmp-body'); const bars=container.querySelector('#cmp-bars'); const msg=container.querySelector('#cmp-msg');
  body.innerHTML=ROWS.map(r=>`<tr><td style="padding:10px;border-bottom:1px solid var(--border-outer);font-weight:600;">${r[0]}</td><td style="padding:10px;border-bottom:1px solid var(--border-outer);">${r[1]}</td><td style="padding:10px;border-bottom:1px solid var(--border-outer);color:var(--muted);">${r[2]}</td></tr>`).join('');
  const scores=[['Map scale',95,55],['Graphics (expected)',98,60],['Story hype',96,90],['Online potential',95,92]];
  bars.innerHTML=scores.map(([l,a,b])=>`<div style="min-width:0;"><div style="display:flex;justify-content:space-between;font-size:0.82rem;margin-bottom:4px;"><span>${l}</span><span><span style="color:#22c55e;">GTA6 ${a}</span> · <span style="color:#3b82f6;">GTA5 ${b}</span></span></div><div style="height:10px;background:var(--bg);border:1px solid var(--border-outer);border-radius:99px;overflow:hidden;position:relative;"><div style="position:absolute;left:0;top:0;bottom:0;width:${a}%;background:#22c55e;opacity:.8;"></div><div style="position:absolute;left:0;top:0;bottom:0;width:${b}%;background:#3b82f6;opacity:.45;"></div></div></div>`).join('');
  container.querySelector('#cmp-copy').addEventListener('click',async()=>{await copyText(`GTA 6 vs GTA 5: GTA 6 is set in Leonida with Lucia & Jason, ~2x map (est.), launches Nov 19 2026. Compare: https://toolsmaya.com/?tool=gta-6-gta5-comparison-tool`,msg,'Copied.');});
  container.querySelector('#cmp-share').addEventListener('click',async()=>{await copyText('https://toolsmaya.com/?tool=gta-6-gta5-comparison-tool',msg,'Link copied.');});
  const decision=container.querySelector('#cmp-decision');
  container.addEventListener('change',(e)=>{ if(!e.target.classList.contains('cmp-q')) return; const n=container.querySelectorAll('.cmp-q:checked').length; decision.textContent = n>=2 ? '✅ GTA 6 is a strong upgrade for you.' : n===1 ? '⚠️ Maybe wait for reviews/PC port.' : '❌ Stick with GTA 5 for now.'; });
}
