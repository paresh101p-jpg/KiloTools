/*
 * GTA 6 PC Requirements Checker — 100% client-side.
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const CPU_TIERS=['Low (older i5/FX)','Mid (i5-10400/Ryzen 5 3600)','High (i7-12700/Ryzen 7 5800X)','Ultra (i7-14700/Ryzen 7 7800X3D)'];
const GPU_TIERS=['Low (GTX 1060/RX 580)','Mid (RTX 3060/RX 6600)','High (RTX 4070/RX 7800 XT)','Ultra (RTX 4080+/RX 7900 XTX)'];
const SPECS={
  minimum:{cpu:0,gpu:0,ram:16,storage:150,label:'Minimum (1080p Low, est.)'},
  recommended:{cpu:1,gpu:1,ram:16,storage:150,label:'Recommended (1080p High, est.)'},
  ultra:{cpu:2,gpu:2,ram:32,storage:200,label:'Ultra (1440p/4K, est.)'}
};
export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 PC Requirements Checker</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Estimate if your PC can run GTA 6. Specs are community estimates (Rockstar has not published official PC specs yet).</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Your CPU tier</label><select id="pc-cpu" style="${inputStyle}">${CPU_TIERS.map((t,i)=>`<option value="${i}" ${i===1?'selected':''}>${t}</option>`).join('')}</select></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Your GPU tier</label><select id="pc-gpu" style="${inputStyle}">${GPU_TIERS.map((t,i)=>`<option value="${i}" ${i===1?'selected':''}>${t}</option>`).join('')}</select></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">RAM (GB)</label><input id="pc-ram" type="number" min="4" max="128" value="16" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Free SSD storage (GB)</label><input id="pc-ssd" type="number" min="0" max="4000" value="256" style="${inputStyle}"/></div>
      </div>
      <button id="pc-check" class="btn-outline btn-sm" type="button" style="margin-top:14px;">Check My PC</button>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Verdict</h3>
      <div id="pc-verdict" style="padding:14px;border-radius:10px;background:var(--bg);border:1px solid var(--border-outer);font-size:1rem;font-weight:700;">Enter your specs and click Check.</div>
      <div id="pc-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-top:12px;min-width:0;"></div>
      <ul id="pc-tips" style="margin:12px 0 0 18px;color:var(--muted);font-size:0.85rem;display:grid;gap:6px;"></ul>
      <div style="margin-top:14px;padding:12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);">
        <div style="font-size:0.85rem;font-weight:700;margin-bottom:8px;">Upgrade Priority Plan (gameplay-ready)</div>
        <div id="pc-plan" style="font-size:0.85rem;color:var(--muted);"></div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;">
        <button id="pc-copy" class="btn-ghost btn-sm" type="button">Copy Result</button>
        <button id="pc-share" class="btn-ghost btn-sm" type="button">Copy Result Link</button>
      </div>
      <p id="pc-msg" style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;"></p>
    </section>
    <p style="font-size:0.75rem;color:var(--muted);margin:0;">Estimated specs only. Official PC requirements will be announced by Rockstar Games. 100% client-side.</p>
  </div>`;
  const cpu=container.querySelector('#pc-cpu');
  const gpu=container.querySelector('#pc-gpu');
  const ram=container.querySelector('#pc-ram');
  const ssd=container.querySelector('#pc-ssd');
  const verdict=container.querySelector('#pc-verdict');
  const cards=container.querySelector('#pc-cards');
  const tips=container.querySelector('#pc-tips');
  const msg=container.querySelector('#pc-msg');
  function check(){
    const c=+cpu.value,g=+gpu.value,r=+ram.value||0,s=+ssd.value||0;
    const meets=(spec)=> c>=spec.cpu && g>=spec.gpu && r>=spec.ram && s>=spec.storage;
    const m=meets(SPECS.minimum), rec=meets(SPECS.recommended), ult=meets(SPECS.ultra);
    let label,color;
    if(ult){label='✅ Ultra-ready (est.) — you should run GTA 6 great at high settings.'; color='#16a34a';}
    else if(rec){label='✅ Recommended-ready (est.) — smooth 1080p High expected.'; color='#22c55e';}
    else if(m){label='⚠️ Minimum-ready (est.) — playable at low settings, consider upgrades.'; color='#f59e0b';}
    else {label='❌ Below minimum (est.) — upgrades likely needed for GTA 6 PC.'; color='#ef4444';}
    verdict.textContent=label; verdict.style.borderColor=color; verdict.style.color=color;
    cards.innerHTML=Object.entries(SPECS).map(([k,sp])=>{
      const ok=meets(sp);
      return `<div style="background:var(--bg);border:1px solid ${ok?'#16a34a':'var(--border-outer)'};border-radius:8px;padding:12px;min-width:0;">
        <div style="font-size:0.78rem;color:var(--muted);">${sp.label}</div>
        <div style="font-size:1.1rem;font-weight:700;margin-top:4px;color:${ok?'#16a34a':'#ef4444'};">${ok?'PASS':'NO'}</div>
      </div>`;
    }).join('');
    const t=[];
    if(r < 16) t.push('Upgrade RAM to at least 16 GB (32 GB ideal).');
    if(s < 150) t.push('Free up at least 150 GB SSD space for GTA 6.');
    if(c < 1) t.push('A modern 6-core CPU (Ryzen 5 3600 / i5-10400 or better) is recommended.');
    if(g < 1) t.push('A GPU like RTX 3060 / RX 6600 or better is recommended for 1080p High.');
    if(t.length===0) t.push('Your setup looks solid. Keep GPU drivers updated before launch.');
    tips.innerHTML=t.map(x=>`<li>${x}</li>`).join('');
    // gameplay-ready upgrade priority plan
    const plan=[];
    if(s < 150) plan.push('1) Free SSD space (required to install/launch).');
    if(r < 16) plan.push(`${plan.length+1}) Upgrade to 16GB RAM (big stability win).`);
    if(g < 1) plan.push(`${plan.length+1}) Upgrade GPU (biggest FPS gain).`);
    if(c < 1) plan.push(`${plan.length+1}) Upgrade CPU (helps crowded city scenes).`);
    if(plan.length===0) plan.push('✅ No upgrade needed. Action: update GPU driver + set Windows Game Mode before launch.');
    container.querySelector('#pc-plan').innerHTML = plan.map(p=>`<div style="margin:4px 0;">${p}</div>`).join('');
    return label;
  }
  container.querySelector('#pc-check').addEventListener('click',check);
  container.querySelector('#pc-copy').addEventListener('click', async ()=>{ const v=check(); try{await navigator.clipboard.writeText('GTA 6 PC check: '+v+' https://toolsmaya.com/?tool=gta-6-pc-requirements-checker'); msg.textContent='Copied.';}catch(e){msg.textContent='Copy failed.';} });
  container.querySelector('#pc-share').addEventListener('click', async ()=>{ try{await navigator.clipboard.writeText('https://toolsmaya.com/?tool=gta-6-pc-requirements-checker'); msg.textContent='Link copied.';}catch(e){msg.textContent='Copy failed.';} });
  check();
}
