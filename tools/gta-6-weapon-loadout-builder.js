
/*
 * GTA 6 Weapon Loadout Builder — 100% client-side.
 */const inputStyle='width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
function money(n,curr){try{return new Intl.NumberFormat('en-US',{style:'currency',currency:curr,maximumFractionDigits:0}).format(n);}catch(e){return curr+' '+Math.round(n).toLocaleString();}}
async function copyText(t,msgEl,ok){try{await navigator.clipboard.writeText(t);msgEl.textContent=ok;}catch(e){msgEl.textContent='Copy failed.';}}

const WEAPONS=[{name:'Pistol',dmg:30,weight:1},{name:'SMG',dmg:45,weight:2},{name:'Assault Rifle',dmg:65,weight:4},{name:'Shotgun',dmg:80,weight:4},{name:'Sniper',dmg:95,weight:5},{name:'Heavy MG',dmg:75,weight:6}];
const ARMOR=[{name:'No Armor',prot:0,weight:0},{name:'Light Vest',prot:25,weight:1},{name:'Medium Vest',prot:50,weight:2},{name:'Heavy Armor',prot:80,weight:4}];
export function mount(container){
  container.innerHTML=`
  <div style="display:grid;gap:16px;width:100%;min-width:0;">
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 8px;font-size:1.05rem;">GTA 6 Weapon Loadout Builder</h3>
      <p style="font-size:0.85rem;color:var(--muted);margin:0 0 14px;">Build your mission loadout. Balance damage, armor, and carry weight.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;min-width:0;">
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Primary weapon</label><select id="wl-prim" style="${inputStyle}">${WEAPONS.map((w,i)=>`<option value="${i}" ${i===2?'selected':''}>${w.name} (DMG ${w.dmg})</option>`).join('')}</select></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Secondary weapon</label><select id="wl-sec" style="${inputStyle}">${WEAPONS.map((w,i)=>`<option value="${i}" ${i===0?'selected':''}>${w.name} (DMG ${w.dmg})</option>`).join('')}</select></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Armor</label><select id="wl-arm" style="${inputStyle}">${ARMOR.map((a,i)=>`<option value="${i}" ${i===2?'selected':''}>${a.name} (+${a.prot} prot)</option>`).join('')}</select></div>
        <div><label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Max carry weight</label><input id="wl-max" type="number" min="1" max="20" value="10" style="${inputStyle}"/></div>
      </div>
    </section>
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
      <h3 style="margin:0 0 12px;font-size:1.0rem;">Loadout Summary</h3>
      <div id="wl-cards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;"></div>
      <p id="wl-note" style="font-size:0.85rem;color:var(--muted);margin:12px 0 0;"></p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;"><button id="wl-copy" class="btn-ghost btn-sm" type="button">Copy Loadout</button><button id="wl-share" class="btn-ghost btn-sm" type="button">Copy Link</button></div>
      <p id="wl-msg" style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;min-height:1.2em;"></p>
    </section>
  </div>`;
  const prim=container.querySelector('#wl-prim'); const sec=container.querySelector('#wl-sec'); const arm=container.querySelector('#wl-arm'); const max=container.querySelector('#wl-max');
  const cards=container.querySelector('#wl-cards'); const note=container.querySelector('#wl-note'); const msg=container.querySelector('#wl-msg');
  function render(){
    const p=WEAPONS[+prim.value]; const s=WEAPONS[+sec.value]; const a=ARMOR[+arm.value]; const m=+max.value||10;
    const weight=p.weight+s.weight+a.weight; const ok=weight<=m;
    const dps=Math.round((p.dmg+s.dmg*0.6));
    cards.innerHTML=[['Total DPS (est.)',dps],['Protection',a.prot+'%'],['Total weight',weight+' / '+m],['Status',ok?'✅ Ready':'⚠️ Too heavy']].map(([l,v])=>`<div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;text-align:center;min-width:0;"><div style="font-size:0.78rem;color:var(--muted);">${l}</div><div style="font-size:1.1rem;font-weight:700;margin-top:4px;">${v}</div></div>`).join('');
    note.textContent=ok?'Loadout fits carry limit. Good for missions.':'Overweight. Drop a weapon or use lighter armor.';
    return {p,s,a,weight,ok};
  }
  [prim,sec,arm,max].forEach(el=>el.addEventListener('input',render));
  container.querySelector('#wl-copy').addEventListener('click',async()=>{const r=render(); await copyText(`GTA 6 loadout: ${r.p.name} + ${r.s.name}, ${r.a.name}, weight ${r.weight}. https://kilotools.com/?tool=gta-6-weapon-loadout-builder`,msg,'Copied.');});
  container.querySelector('#wl-share').addEventListener('click',async()=>{await copyText('https://kilotools.com/?tool=gta-6-weapon-loadout-builder',msg,'Link copied.');});
  render();
}
