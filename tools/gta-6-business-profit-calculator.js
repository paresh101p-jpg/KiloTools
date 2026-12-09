/*
 * GTA 6 Business Profit Calculator — 100% client-side.
 */
const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

const BIZ=[
  {name:'Nightclub (est.)',buy:1500000,rev:50000,cost:10000},
  {name:'Bunker/Arms (est.)',buy:1200000,rev:45000,cost:12000},
  {name:'Agency/Contracts (est.)',buy:2000000,rev:70000,cost:15000},
  {name:'Car Export (est.)',buy:1700000,rev:60000,cost:8000},
  {name:'Drug Lab (est.)',buy:1000000,rev:40000,cost:9000},
];
export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Business Profit Calculator</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Compare GTA 6 business income, costs, and ROI time. Numbers are fan estimates for planning.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Business</label><select id="bz-type" style="${inputStyle}">${BIZ.map((b,i)=>`<option value="${i}">${b.name}</option>`).join('')}</select></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Hours played per day</label><input id="bz-h" type="number" min="0.5" max="24" step="0.5" value="2" style="${inputStyle}"/></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Currency</label><select id="bz-cur" style="${inputStyle}"><option value="USD">GTA $ (USD)</option><option value="INR">INR (₹)</option><option value="EUR">EUR (€)</option></select></div>
      </div>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Profit Breakdown</h3>
      <div id="bz-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;"></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;"><button id="bz-copy" class="btn-ghost btn-sm" type="button">Copy Result</button><button id="bz-share" class="btn-ghost btn-sm" type="button">Copy Result Link</button></div>
      <p id="bz-msg" style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;"></p>
      <div style="margin-top:14px;padding:12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);">
        <div style="font-size:0.85rem;font-weight:700;margin-bottom:6px;">What to do now</div>
        <div id="bz-plan" style="font-size:0.85rem;color:var(--muted);display:grid;gap:6px;"></div>
      </div>
    </section>
  </div>`;
  const type=container.querySelector('#bz-type'); const hrs=container.querySelector('#bz-h'); const cur=container.querySelector('#bz-cur'); const cards=container.querySelector('#bz-cards'); const msg=container.querySelector('#bz-msg');
  function render(){
    const b=BIZ[+type.value]; const h=Math.max(0.5,+hrs.value||1); const netPerHr=Math.max(0,b.rev-b.cost); const netPerDay=netPerHr*h; const roiHrs=netPerHr>0?b.buy/netPerHr:0; const roiDays=netPerHr>0?roiHrs/h:0;
    cards.innerHTML=[['Net / hour',money(netPerHr,cur.value)],['Net / day',money(netPerDay,cur.value)],['ROI time',roiDays.toFixed(1)+' days'],['Investment',money(b.buy,cur.value)]].map(([l,v])=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;min-width:0;"><div style="font-size:0.78rem;color:var(--muted);">${l}</div><div style="font-size:1.1rem;font-weight:700;margin-top:4px;">${v}</div></div>`).join('');
    const best = BIZ.map(x=>({name:x.name,net:x.rev-x.cost,roi:x.buy/Math.max(1,(x.rev-x.cost)*h)})).sort((a,b)=>a.roi-b.roi)[0];
    const plan=[];
    plan.push(`Best ROI (by your hours): <strong>${best.name}</strong> (~${best.roi.toFixed(1)} days).`);
    plan.push(netPerHr>0 ? `Run this business ${h}h/day to recover investment in ~${roiDays.toFixed(1)} days.` : 'This setup loses money — adjust hours/costs.');
    plan.push('Action: buy/switch to the best-ROI business first, then reinvest profits.');
    container.querySelector('#bz-plan').innerHTML=plan.map(p=>`<div>• ${p}</div>`).join('');
    return {b,netPerHr,roiDays};
  }
  [type,hrs,cur].forEach(el=>el.addEventListener('input',render));
  container.querySelector('#bz-copy').addEventListener('click',async()=>{const r=render(); await copyText(`GTA 6 ${r.b.name}: ${money(r.netPerHr,cur.value)}/hr net, ROI ~${r.roiDays.toFixed(1)} days. https://toolsmaya.com/?tool=gta-6-business-profit-calculator`,msg,'Copied.');});
  container.querySelector('#bz-share').addEventListener('click',async()=>{await copyText('https://toolsmaya.com/?tool=gta-6-business-profit-calculator',msg,'Link copied.');});
  render();
}
