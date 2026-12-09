/*
 * GTA 6 FPS Performance Estimator — 100% client-side.
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

const GPU_SCORE={low:30,mid:60,high:85,ultra:100};
const CPU_SCORE={low:30,mid:60,high:85,ultra:100};
const RES_M={ '1080p':1.0,'1440p':0.7,'4K':0.4 };
const PRE_M={ Low:1.3, Medium:1.0, High:0.8, Ultra:0.6 };
export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 FPS Performance Estimator</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Get a rough FPS estimate for GTA 6 based on your hardware tier and settings. Fan estimate only.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">GPU tier</label><select id="fps-gpu" style="${inputStyle}"><option value="low">Low (GTX 1060 / RX 580)</option><option value="mid" selected>Mid (RTX 3060 / RX 6600)</option><option value="high">High (RTX 4070 / RX 7800 XT)</option><option value="ultra">Ultra (RTX 4080+)</option></select></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">CPU tier</label><select id="fps-cpu" style="${inputStyle}"><option value="low">Low (older i5)</option><option value="mid" selected>Mid (i5-10400 / R5 3600)</option><option value="high">High (i7-12700 / R7 5800X)</option><option value="ultra">Ultra (R7 7800X3D)</option></select></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Resolution</label><select id="fps-res" style="${inputStyle}"><option value="1080p">1080p</option><option value="1440p">1440p</option><option value="4K">4K</option></select></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Preset</label><select id="fps-pre" style="${inputStyle}"><option>Low</option><option>Medium</option><option selected>High</option><option>Ultra</option></select></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">RAM (GB)</label><input id="fps-ram" type="number" min="8" max="128" value="16" style="${inputStyle}"/></div>
      </div>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Estimated FPS</h3>
      <div id="fps-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;"></div>
      <p id="fps-tip" style="font-size:0.85rem;color:var(--muted);margin:12px 0 0;"></p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;"><button id="fps-copy" class="btn-ghost btn-sm" type="button">Copy Result</button><button id="fps-share" class="btn-ghost btn-sm" type="button">Copy Result Link</button></div>
      <p id="fps-msg" style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;"></p>
      <div style="margin-top:14px;padding:12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);">
        <div style="font-size:0.85rem;font-weight:700;margin-bottom:6px;">Settings Action Plan</div>
        <div id="fps-plan" style="font-size:0.85rem;color:var(--muted);display:grid;gap:6px;"></div>
      </div>
    </section>
    <p style="font-size:0.75rem;color:var(--muted);margin:0;">Rough fan estimate for planning only. Real GTA 6 performance depends on drivers, optimization, and official PC port.</p>
  </div>`;
  const gpu=container.querySelector('#fps-gpu'); const cpu=container.querySelector('#fps-cpu'); const res=container.querySelector('#fps-res'); const pre=container.querySelector('#fps-pre'); const ram=container.querySelector('#fps-ram');
  const cards=container.querySelector('#fps-cards'); const tip=container.querySelector('#fps-tip'); const msg=container.querySelector('#fps-msg');
  function render(){
    const g=GPU_SCORE[gpu.value]; const c=CPU_SCORE[cpu.value]; const base=(g*0.7+c*0.3);
    let fps=base*RES_M[res.value]*PRE_M[pre.value]*1.1;
    const r=+ram.value||16; if(r<16) fps*=0.75; else if(r>=32) fps*=1.05;
    fps=Math.max(10,Math.round(fps)); const low=Math.max(8,Math.round(fps*0.8)); const high=Math.round(fps*1.2);
    const verdict=fps>=60?'Smooth (60+ FPS)':fps>=40?'Playable (40-60 FPS)':fps>=30?'Borderline (30-40 FPS)':'Struggling (<30 FPS)';
    cards.innerHTML=[['Estimated FPS',fps+' FPS'],['Expected range',low+'-'+high+' FPS'],['Verdict',verdict],['Setup',res.value+' / '+pre.value]].map(([l,v])=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;min-width:0;"><div style="font-size:0.78rem;color:var(--muted);">${l}</div><div style="font-size:1.05rem;font-weight:700;margin-top:4px;word-break:break-word;">${v}</div></div>`).join('');
    const tips=[]; if(r<16) tips.push('Upgrade to 16 GB+ RAM.'); if(gpu.value==='low') tips.push('A modern GPU (RTX 3060 / RX 6600) will help a lot.'); if(res.value==='4K'&&fps<60) tips.push('Try 1440p or use upscaling (DLSS/FSR) for better FPS.'); if(tips.length===0) tips.push('Your setup looks good for this preset. Keep drivers updated.');
    tip.textContent='Tip: '+tips.join(' ');
    const plan=[];
    if(fps<60 && pre.value!=='Low') plan.push('Lower preset one step ('+pre.value+' → '+({Ultra:'High',High:'Medium',Medium:'Low',Low:'Low'}[pre.value])+').');
    if(fps<60 && res.value==='4K') plan.push('Switch to 1440p for a big FPS boost.');
    else if(fps<60 && res.value==='1440p') plan.push('Switch to 1080p or enable upscaling.');
    if(r<16) plan.push('Close background apps / upgrade to 16GB RAM.');
    if(fps>=60) plan.push('✅ You are good. Lock FPS cap to 60 for stable gameplay.');
    plan.push('Action now: apply these settings before starting a mission.');
    container.querySelector('#fps-plan').innerHTML = plan.map(p=>`<div>• ${p}</div>`).join('');
    return {fps,low,high,verdict};
  }
  [gpu,cpu,res,pre,ram].forEach(el=>el.addEventListener('input',render));
  container.querySelector('#fps-copy').addEventListener('click',async()=>{const r=render(); await copyText(`GTA 6 FPS estimate: ~${r.fps} FPS (${r.low}-${r.high}) on ${res.value} ${pre.value}. https://toolsmaya.com/?tool=gta-6-fps-performance-estimator`,msg,'Copied.');});
  container.querySelector('#fps-share').addEventListener('click',async()=>{await copyText('https://toolsmaya.com/?tool=gta-6-fps-performance-estimator',msg,'Link copied.');});
  render();
}
