
/*
 * GTA 6 Heist Role Assigner — 100% client-side.
 */const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

export function mount(container){
  const roles=['Driver','Hacker','Gunman','Lookout'];
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Heist Role Assigner</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Assign crew roles and cuts quickly before starting a heist.</p>
      <div id="hr-rows" style="display:grid;gap:10px;min-width:0;"></div>
      <button id="hr-add" class="btn-ghost btn-sm" type="button" style="margin-top:10px;">+ Add crew</button>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Cut Summary</h3>
      <div id="hr-sum" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;min-width:0;"></div>
      <p id="hr-note" style="font-size:0.85rem;color:var(--muted);margin:12px 0 0;"></p>
    </section>
  </div>`;
  const rows=container.querySelector('#hr-rows'); const sum=container.querySelector('#hr-sum'); const note=container.querySelector('#hr-note');
  let crew=[{name:'You',role:'Leader',cut:40},{name:'Crew 1',role:'Hacker',cut:20},{name:'Crew 2',role:'Gunman',cut:20},{name:'Crew 3',role:'Driver',cut:20}];
  function render(){
    rows.innerHTML=crew.map((c,i)=>`<div style="display:grid;grid-template-columns:1fr 1fr 90px 40px;gap:8px;min-width:0;align-items:end;">
      <div><label style="font-size:0.75rem;color:var(--muted);">Name</label><input class="hr-n" data-i="${i}" value="${c.name}" style="${inputStyle}"/></div>
      <div><label style="font-size:0.75rem;color:var(--muted);">Role</label><select class="hr-r" data-i="${i}" style="${inputStyle}">${['Leader','Driver','Hacker','Gunman','Lookout'].map(r=>`<option ${c.role===r?'selected':''}>${r}</option>`).join('')}</select></div>
      <div><label style="font-size:0.75rem;color:var(--muted);">Cut %</label><input class="hr-c" data-i="${i}" type="number" min="0" max="100" value="${c.cut}" style="${inputStyle}"/></div>
      <button class="hr-del btn-ghost btn-sm" data-i="${i}" type="button">✕</button>
    </div>`).join('');
    const total=crew.reduce((a,b)=>a+(+b.cut||0),0);
    sum.innerHTML=[['Total cut',total+'%'],['Crew',crew.length],['Valid',total===100?'✅ 100%':'⚠️ '+total+'%']].map(([l,v])=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;min-width:0;"><div style="font-size:0.78rem;color:var(--muted);">${l}</div><div style="font-size:1.1rem;font-weight:700;margin-top:4px;">${v}</div></div>`).join('');
    note.textContent = total===100 ? 'Cuts are balanced. Ready to start heist.' : 'Adjust cuts so total equals 100%.';
  }
  container.addEventListener('input',(e)=>{const i=e.target.dataset.i; if(i===undefined) return; if(e.target.classList.contains('hr-n')) crew[i].name=e.target.value; if(e.target.classList.contains('hr-r')) crew[i].role=e.target.value; if(e.target.classList.contains('hr-c')) crew[i].cut=+e.target.value||0; render();});
  container.addEventListener('click',(e)=>{const d=e.target.closest('.hr-del'); if(d){crew.splice(+d.dataset.i,1); render();} if(e.target.id==='hr-add'){crew.push({name:'Crew '+crew.length,role:'Gunman',cut:0}); render();}});
  render();
}
