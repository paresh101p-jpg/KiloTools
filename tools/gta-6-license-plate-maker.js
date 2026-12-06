/*
 * GTA 6 License Plate Maker — 100% client-side.
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

const STYLES={
  leonida:{label:'Leonida (Florida style)',bg:'#f6f1d1',fg:'#1e3a5f',tag:'LEONIDA',sub:'SUNSHINE STATE'},
  liberty:{label:'Liberty City',bg:'#e8eef7',fg:'#1a2b4c',tag:'LIBERTY CITY',sub:'EMPIRE STATE'},
  sanandreas:{label:'San Andreas',bg:'#f2e6b8',fg:'#1d4d2b',tag:'SAN ANDREAS',sub:'THE GOLDEN STATE'},
  vice:{label:'Vice City Neon',bg:'#1a1033',fg:'#ff4fd8',tag:'VICE CITY',sub:'PARTY ALL NIGHT'}
};
export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 License Plate Maker</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Create a custom GTA-style license plate. Download as PNG or copy the look for your crew.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Style</label><select id="lp-style" style="${inputStyle}">${Object.entries(STYLES).map(([k,v])=>`<option value="${k}">${v.label}</option>`).join('')}</select></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Plate text (max 8)</label><input id="lp-text" type="text" maxlength="8" value="VICE6" style="${inputStyle};text-transform:uppercase;"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Tagline</label><input id="lp-sub" type="text" maxlength="20" value="SUNSHINE STATE" style="${inputStyle};text-transform:uppercase;"/></div>
      </div>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Preview</h3>
      <div style="display:flex;justify-content:center;padding:10px;min-width:0;">
        <svg id="lp-svg" viewBox="0 0 420 220" style="width:min(420px,100%);height:auto;border-radius:12px;box-shadow:0 6px 20px rgba(0,0,0,.25);"></svg>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;">
        <button id="lp-dl" class="btn-ghost btn-sm" type="button">Download PNG</button>
        <button id="lp-copy" class="btn-ghost btn-sm" type="button">Copy Plate Text</button>
        <button id="lp-share" class="btn-ghost btn-sm" type="button">Copy Result Link</button>
      </div>
      <p id="lp-msg" style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;"></p>
      <div style="margin-top:14px;padding:12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);">
        <div style="font-size:0.85rem;font-weight:700;margin-bottom:6px;">Vehicle Fit Tip</div>
        <div id="lp-plan" style="font-size:0.85rem;color:var(--muted);"></div>
      </div>
    </section>
  </div>`;
  const style=container.querySelector('#lp-style'); const text=container.querySelector('#lp-text'); const sub=container.querySelector('#lp-sub'); const svg=container.querySelector('#lp-svg'); const msg=container.querySelector('#lp-msg');
  function render(){
    const s=STYLES[style.value]; const t=(text.value||'GTA6').toUpperCase().slice(0,8); const sb=(sub.value||s.sub).toUpperCase().slice(0,20);
    svg.innerHTML=`<rect x="6" y="6" width="408" height="208" rx="18" fill="${s.bg}" stroke="#222" stroke-width="6"/>
      <rect x="18" y="18" width="384" height="184" rx="10" fill="none" stroke="${s.fg}" stroke-width="2" opacity="0.4"/>
      <text x="210" y="52" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-size="28" font-weight="800" fill="${s.fg}" letter-spacing="6">${s.tag}</text>
      <text x="210" y="130" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-size="78" font-weight="900" fill="${s.fg}" letter-spacing="6">${t}</text>
      <text x="210" y="185" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" font-weight="700" fill="${s.fg}" letter-spacing="4">${sb}</text>`;
    const tips={leonida:'Best fit: beach/supercar builds in Vice City. Pair with bright paint.', liberty:'Best fit: dark sedans/SUVs for city missions.', sanandreas:'Best fit: muscle cars and off-road builds.', vice:'Best fit: neon night builds and tuner cars.'};
    container.querySelector('#lp-plan').innerHTML = `Plate <strong>${t}</strong> ready. ${tips[style.value]||''} Next: save PNG and use same name in your crew roster.`;
  }
  [style,text,sub].forEach(el=>el.addEventListener('input',render));
  container.querySelector('#lp-dl').addEventListener('click',()=>{
    const xml=new XMLSerializer().serializeToString(svg);
    const img=new Image(); const blob=new Blob([xml],{type:'image/svg+xml'});
    const url=URL.createObjectURL(blob);
    img.onload=()=>{ const c=document.createElement('canvas'); c.width=1260; c.height=660; const ctx=c.getContext('2d'); ctx.fillStyle='#fff'; ctx.fillRect(0,0,c.width,c.height); ctx.drawImage(img,0,0,c.width,c.height); URL.revokeObjectURL(url);
      c.toBlob(b=>{ const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download='gta-6-license-plate.png'; a.click(); msg.textContent='PNG downloaded.'; },'image/png'); };
    img.src=url;
  });
  container.querySelector('#lp-copy').addEventListener('click',async()=>{await copyText((text.value||'GTA6').toUpperCase(),msg,'Plate text copied.');});
  container.querySelector('#lp-share').addEventListener('click',async()=>{await copyText('https://kilotools.com/?tool=gta-6-license-plate-maker',msg,'Link copied.');});
  render();
}
