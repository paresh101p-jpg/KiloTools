
/*
 * GTA 6 Territory Control Planner — 100% client-side.
 */const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Territory Control Planner</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Plan which zones to hold and how much crew income you can earn.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Zones controlled</label><input id="tc-z" type="number" min="0" max="30" value="3" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Income per zone / hr</label><input id="tc-inc" type="number" min="0" value="15000" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Defense cost / zone / hr</label><input id="tc-def" type="number" min="0" value="4000" style="${inputStyle}"/></div>
      </div>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Territory Summary</h3>
      <div id="tc-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;"></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;"><button id="tc-copy" class="btn-ghost btn-sm" type="button">Copy</button><button id="tc-share" class="btn-ghost btn-sm" type="button">Copy Link</button></div>
      <p id="tc-msg" style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;"></p>
    </section>
  </div>`;
  const z=container.querySelector('#tc-z'); const inc=container.querySelector('#tc-inc'); const def=container.querySelector('#tc-def'); const cards=container.querySelector('#tc-cards'); const msg=container.querySelector('#tc-msg');
  function render(){ const zones=+z.value||0; const net=(+inc.value- +def.value)*zones; const day=net*24; cards.innerHTML=[['Net / hour','$'+net.toLocaleString()],['Net / day','$'+day.toLocaleString()],['Zones',zones]].map(([l,v])=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;min-width:0;"><div style="font-size:0.78rem;color:var(--muted);">${l}</div><div style="font-size:1.1rem;font-weight:700;margin-top:4px;">${v}</div></div>`).join(''); return {zones,net,day}; }
  [z,inc,def].forEach(el=>el.addEventListener('input',render));
  container.querySelector('#tc-copy').addEventListener('click',async()=>{const r=render(); await copyText(`GTA 6 territory: ${r.zones} zones, $${r.net.toLocaleString()}/hr net. https://kilotools.com/?tool=gta-6-territory-control-planner`,msg,'Copied.');});
  container.querySelector('#tc-share').addEventListener('click',async()=>{await copyText('https://kilotools.com/?tool=gta-6-territory-control-planner',msg,'Link copied.');});
  render();
}
