/*
 * GTA 6 Download Size Calculator — 100% client-side.
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Download Size & Time Calculator</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Estimate GTA 6 download size and how long it will take on your internet speed.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Base game size (GB, est.)</label><input id="dl-base" type="number" min="50" max="400" value="165" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Day-one patch (GB)</label><input id="dl-patch" type="number" min="0" max="100" value="20" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Your internet speed</label><div style="display:flex;gap:8px;"><input id="dl-speed" type="number" min="1" max="10000" value="100" style="${inputStyle}"/><select id="dl-unit" style="${inputStyle};max-width:110px;"><option value="mbps" selected>Mbps</option><option value="gbps">Gbps</option></select></div></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Free storage you have (GB)</label><input id="dl-free" type="number" min="0" max="10000" value="500" style="${inputStyle}"/></div>
      </div>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Result</h3>
      <div id="dl-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;"></div>
      <p id="dl-note" style="font-size:0.85rem;color:var(--muted);margin:12px 0 0;"></p>
      <div style="margin-top:14px;padding:12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);">
        <div style="font-size:0.85rem;font-weight:700;margin-bottom:8px;">Launch-Night Plan</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;">
          <div><label style="font-size:0.78rem;color:var(--muted);">Hours until launch</label><input id="dl-hours" type="number" min="1" value="24" style="${inputStyle}"/></div>
        </div>
        <div id="dl-plan" style="margin-top:10px;font-size:0.85rem;color:var(--muted);"></div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;"><button id="dl-copy" class="btn-ghost btn-sm" type="button">Copy Result</button><button id="dl-share" class="btn-ghost btn-sm" type="button">Copy Result Link</button></div>
      <p id="dl-msg" style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;"></p>
    </section>
    <p style="font-size:0.75rem;color:var(--muted);margin:0;">Estimate only. Actual GTA 6 file size will be confirmed by Rockstar/platform stores.</p>
  </div>`;
  const base=container.querySelector('#dl-base'); const patch=container.querySelector('#dl-patch'); const speed=container.querySelector('#dl-speed'); const unit=container.querySelector('#dl-unit'); const free=container.querySelector('#dl-free');
  const cards=container.querySelector('#dl-cards'); const note=container.querySelector('#dl-note'); const msg=container.querySelector('#dl-msg');
  function fmtTime(sec){sec=Math.max(0,sec); const h=Math.floor(sec/3600); const m=Math.floor((sec%3600)/60); return h>0?`${h}h ${m}m`:`${m} min`;}
  function render(){
    const total=(+base.value||0)+(+patch.value||0);
    const mbps = unit.value==='gbps' ? (+speed.value||0)*1000 : (+speed.value||0);
    const sec = mbps>0 ? (total*1024*8)/mbps : 0;
    const freeGb=+free.value||0;
    const fits = freeGb>=total;
    cards.innerHTML=[['Total download',total.toFixed(0)+' GB'],['Download time',mbps>0?fmtTime(sec):'—'],['Speed',mbps+' Mbps'],['Storage fit',fits?'✅ Fits':'❌ Not enough']].map(([l,v])=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;min-width:0;"><div style="font-size:0.78rem;color:var(--muted);">${l}</div><div style="font-size:1.1rem;font-weight:700;margin-top:4px;">${v}</div></div>`).join('');
    note.textContent = fits ? `You have ${(freeGb-total).toFixed(0)} GB free after install (est.).` : `You need ${(total-freeGb).toFixed(0)} GB more free space (est.).`;
    const hrsLeft = Math.max(1,+container.querySelector('#dl-hours').value||24);
    const needMbps = (total*1024*8)/(hrsLeft*3600);
    const ready = sec <= hrsLeft*3600;
    container.querySelector('#dl-plan').innerHTML = ready
      ? `✅ Ready for launch: download finishes ~${fmtTime(sec)} (within ${hrsLeft}h window).`
      : `⚠️ Too slow for launch window. Need ~${Math.ceil(needMbps)} Mbps (or start ${fmtTime(sec-hrsLeft*3600)} earlier).` + (!fits?` Also free ${(total-freeGb).toFixed(0)} GB.`:'');
    return {total,sec,mbps,fits};
  }
  [base,patch,speed,unit,free].forEach(el=>el.addEventListener('input',render));
  container.querySelector('#dl-hours').addEventListener('input',render);
  container.querySelector('#dl-copy').addEventListener('click',async()=>{const r=render(); await copyText(`GTA 6 download: ~${r.total.toFixed(0)} GB, ~${fmtTime(r.sec)} on ${r.mbps} Mbps. https://toolsmaya.com/?tool=gta-6-download-size-calculator`,msg,'Copied.');});
  container.querySelector('#dl-share').addEventListener('click',async()=>{await copyText('https://toolsmaya.com/?tool=gta-6-download-size-calculator',msg,'Link copied.');});
  render();
}
