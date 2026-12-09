/*
 * GTA 6 Weapon DPS vs Armor — 100% client-side.
 * Calculate time-to-kill (TTK) and effective DPS against body armor.
 */
export function mount(container) {
  container.innerHTML = '';

  const wrap = document.createElement('div');
  wrap.style.cssText = 'width:100%;max-width:680px;margin:0 auto;display:flex;flex-direction:column;gap:14px;';

  const grid = document.createElement('div');
  grid.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;padding:14px;border-radius:12px;background:var(--surface,rgba(255,255,255,0.04));border:1px solid var(--border,rgba(255,255,255,0.1));';

  const makeNum = (label, val) => {
    const l = document.createElement('label');
    l.style.cssText = 'display:flex;flex-direction:column;gap:4px;flex:1 1 140px;min-width:0;font-size:13px;';
    l.textContent = label;
    const inp = document.createElement('input');
    inp.type = 'number';
    inp.value = val;
    inp.min = '1';
    inp.style.cssText = 'width:100%;padding:8px 10px;border-radius:8px;border:1px solid var(--border,rgba(255,255,255,0.15));background:var(--bg,#111);color:inherit;box-sizing:border-box;';
    l.appendChild(inp);
    return { l, inp };
  };

  const dmg = makeNum('Damage / Shot', '34');
  const rpm = makeNum('Fire Rate (RPM)', '650');
  const hp = makeNum('Target HP', '100');
  const armor = makeNum('Target Armor', '100');

  grid.append(dmg.l, rpm.l, hp.l, armor.l);

  const out = document.createElement('div');
  out.style.cssText = 'padding:14px;border-radius:12px;background:var(--surface,rgba(255,255,255,0.04));border:1px solid var(--border,rgba(255,255,255,0.1));font-size:15px;';

  const update = () => {
    const d = Math.max(1, Number(dmg.inp.value) || 1);
    const r = Math.max(1, Number(rpm.inp.value) || 1);
    const totalHp = Math.max(1, Number(hp.inp.value) || 100) + Math.max(0, Number(armor.inp.value) || 0);
    const dps = (d * r) / 60;
    const shots = Math.ceil(totalHp / d);
    const ttk = ((shots - 1) * 60) / r;
    out.textContent = `DPS: ${dps.toFixed(1)} | Shots to Kill: ${shots} | TTK: ${ttk.toFixed(2)}s`;
  };

  [dmg.inp, rpm.inp, hp.inp, armor.inp].forEach((i) => i.addEventListener('input', update));

  wrap.append(grid, out);
  container.appendChild(wrap);
  update();
}
