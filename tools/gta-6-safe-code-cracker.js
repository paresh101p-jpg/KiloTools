
/*
 * GTA 6 Safe Code Cracker Helper — 100% client-side.
 */const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Safe Code Cracker Helper</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Narrow down safe codes while playing. Enter clues (digits you know) and get possible combos to try.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Code length</label><select id="sc-len" style="${inputStyle}"><option value="3">3 digits</option><option value="4" selected>4 digits</option><option value="5">5 digits</option></select></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Known digits (positions, e.g. 1?3?)</label><input id="sc-pat" type="text" value="1?3?" maxlength="6" style="${inputStyle};font-family:monospace;"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Digits to exclude</label><input id="sc-ex" type="text" value="" placeholder="e.g. 0,9" style="${inputStyle}"/></div>
      </div>
      <button id="sc-go" class="btn-outline btn-sm" type="button" style="margin-top:14px;">Generate Possibilities</button>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Possible Codes</h3>
      <div id="sc-out" style="display:flex;flex-wrap:wrap;gap:8px;min-width:0;"></div>
      <p id="sc-msg" style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;"></p>
    </section>
  </div>`;
  const len=container.querySelector('#sc-len'); const pat=container.querySelector('#sc-pat'); const ex=container.querySelector('#sc-ex');
  const out=container.querySelector('#sc-out'); const msg=container.querySelector('#sc-msg');
  function gen(){
    const L=+len.value; const pattern=(pat.value||'?'.repeat(L)).padEnd(L,'?').slice(0,L).split('');
    const exclude=new Set((ex.value||'').replace(/[^0-9]/g,'').split(''));
    const pool=['0','1','2','3','4','5','6','7','8','9'].filter(d=>!exclude.has(d));
    let res=[''];
    for(let i=0;i<L;i++){
      const next=[]; const ch=pattern[i];
      for(const r of res){
        if(ch && ch!=='?' && /\d/.test(ch)) next.push(r+ch);
        else { for(const d of pool){ next.push(r+d); if(next.length>200) break; } }
        if(next.length>200) break;
      }
      res=next;
      if(res.length>200) break;
    }
    res=res.slice(0,60);
    out.innerHTML=res.map(c=>`<button type="button" class="sc-code" data-c="${c}" style="padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-family:monospace;font-size:1rem;cursor:pointer;">${c}</button>`).join('') || '<span style="color:var(--muted);">No matches. Adjust clues.</span>';
    msg.textContent=`Showing ${res.length} possible code(s). Tap a code to copy.`;
  }
  container.querySelector('#sc-go').addEventListener('click',gen);
  out.addEventListener('click',async(e)=>{const b=e.target.closest('.sc-code'); if(!b) return; await copyText(b.dataset.c,msg,'Copied code: '+b.dataset.c); b.style.borderColor='#22c55e';});
  gen();
}
