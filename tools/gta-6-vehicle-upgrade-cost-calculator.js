/*
 * GTA 6 Vehicle Upgrade Cost Calculator — 100% client-side.
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

const PARTS=[
  {name:'Engine',opts:[['Stock',0],['Street',50000],['Sport',100000],['Race',200000]]},
  {name:'Brakes',opts:[['Stock',0],['Street',20000],['Sport',50000],['Race',100000]]},
  {name:'Armor',opts:[['None',0],['20%',50000],['60%',100000],['100%',200000]]},
  {name:'Turbo',opts:[['None',0],['Turbo Tuning',150000]]},
  {name:'Suspension',opts:[['Stock',0],['Lowered',15000],['Sport',30000],['Competition',60000]]},
  {name:'Transmission',opts:[['Stock',0],['Street',30000],['Sport',70000],['Race',140000]]},
];
const COSMETIC=[['Paint/Respray',25000],['Wheels',40000],['Spoiler',15000],['Neon/Lights',20000],['Window Tint',10000],['Horn',5000]];
export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Vehicle Upgrade Cost Calculator</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Pick upgrades and see the total build cost for your GTA 6 ride.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Base vehicle price</label><input id="vu-base" type="number" min="0" value="500000" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Currency</label><select id="vu-cur" style="${inputStyle}"><option value="USD">GTA $ (USD)</option><option value="INR">INR (₹)</option><option value="EUR">EUR (€)</option><option value="GBP">GBP (£)</option></select></div>
      </div>
      <div id="vu-parts" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-top:14px;min-width:0;"></div>
      <h4 style="margin:14px 0 8px;font-size:0.95rem;">Cosmetics</h4>
      <div id="vu-cos" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px;min-width:0;"></div>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Total</h3>
      <div id="vu-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;"></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;"><button id="vu-copy" class="btn-ghost btn-sm" type="button">Copy Build</button><button id="vu-share" class="btn-ghost btn-sm" type="button">Copy Result Link</button></div>
      <p id="vu-msg" style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;"></p>
      <div style="margin-top:14px;padding:12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);">
        <div style="font-size:0.85rem;font-weight:700;margin-bottom:6px;">Buy Order (best value first)</div>
        <div id="vu-plan" style="font-size:0.85rem;color:var(--muted);display:grid;gap:6px;"></div>
      </div>
    </section>
  </div>`;
  const parts=container.querySelector('#vu-parts'); const cos=container.querySelector('#vu-cos'); const base=container.querySelector('#vu-base'); const cur=container.querySelector('#vu-cur'); const cards=container.querySelector('#vu-cards'); const msg=container.querySelector('#vu-msg');
  parts.innerHTML=PARTS.map((p,i)=>`<div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">${p.name}</label><select class="vu-part" data-i="${i}" style="${inputStyle}">${p.opts.map(([n,v])=>`<option value="${v}">${n} (+${v.toLocaleString()})</option>`).join('')}</select></div>`).join('');
  cos.innerHTML=COSMETIC.map(([n,v],i)=>`<label style="display:flex;align-items:center;gap:8px;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);font-size:0.85rem;cursor:pointer;"><input type="checkbox" class="vu-cos" data-v="${v}" style="width:16px;height:16px;"/> <span>${n} (+${v.toLocaleString()})</span></label>`).join('');
  function render(){
    const b=+base.value||0; let up=0; const selected=[];
    container.querySelectorAll('.vu-part').forEach(s=>{const v=+s.value; up+=v; if(v>0){ const label=s.closest('div').querySelector('label').textContent; selected.push({name:label,cost:v}); }});
    container.querySelectorAll('.vu-cos:checked').forEach(c=>{const v=+c.dataset.v; up+=v; selected.push({name:c.parentElement.textContent.trim(),cost:v});});
    const total=b+up;
    cards.innerHTML=[['Base price',money(b,cur.value)],['Upgrades',money(up,cur.value)],['Total build',money(total,cur.value)],['Upgrades % of base',b>0?(up/b*100).toFixed(1)+'%':'—']].map(([l,v])=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;min-width:0;"><div style="font-size:0.78rem;color:var(--muted);">${l}</div><div style="font-size:1.1rem;font-weight:700;margin-top:4px;">${v}</div></div>`).join('');
    const priority=['Armor','Brakes','Engine','Transmission','Turbo','Tires','Suspension'];
    const order = selected.slice().sort((a,b)=>{const pa=priority.findIndex(p=>a.name.includes(p)); const pb=priority.findIndex(p=>b.name.includes(p)); return (pa<0?99:pa)-(pb<0?99:pb);});
    container.querySelector('#vu-plan').innerHTML = order.length? order.map((x,i)=>`<div>${i+1}. ${x.name} — ${money(x.cost,cur.value)}</div>`).join('') : '<div>Select upgrades to get a smart buy order.</div>';
    return {b,up,total};
  }
  container.addEventListener('input',render); container.addEventListener('change',render);
  container.querySelector('#vu-copy').addEventListener('click',async()=>{const r=render(); await copyText(`GTA 6 vehicle build: base ${money(r.b,cur.value)} + upgrades ${money(r.up,cur.value)} = ${money(r.total,cur.value)}. https://toolsmaya.com/?tool=gta-6-vehicle-upgrade-cost-calculator`,msg,'Copied.');});
  container.querySelector('#vu-share').addEventListener('click',async()=>{await copyText('https://toolsmaya.com/?tool=gta-6-vehicle-upgrade-cost-calculator',msg,'Link copied.');});
  render();
}
