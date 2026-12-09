/*
 * GTA 6 Weapon Loadout Builder — 100% client-side.
 * Build and balance primary, sidearm, heavy, and throwable slots.
 */
export function mount(container) {
  container.innerHTML = '';

  const wrap = document.createElement('div');
  wrap.style.cssText = 'width:100%;max-width:680px;margin:0 auto;display:flex;flex-direction:column;gap:14px;';

  const grid = document.createElement('div');
  grid.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;padding:14px;border-radius:12px;background:var(--surface,rgba(255,255,255,0.04));border:1px solid var(--border,rgba(255,255,255,0.1));';

  const makeSlot = (label, items) => {
    const l = document.createElement('label');
    l.style.cssText = 'display:flex;flex-direction:column;gap:4px;flex:1 1 180px;min-width:0;font-size:13px;';
    l.textContent = label;
    const sel = document.createElement('select');
    sel.style.cssText = 'width:100%;padding:8px 10px;border-radius:8px;border:1px solid var(--border,rgba(255,255,255,0.15));background:var(--bg,#111);color:inherit;';
    items.forEach(([name, weight]) => {
      const o = document.createElement('option');
      o.value = String(weight);
      o.textContent = `${name} (${weight} kg)`;
      sel.appendChild(o);
    });
    l.appendChild(sel);
    return { l, sel };
  };

  const primary = makeSlot('Primary Rifle', [['Carbine Rifle', 4], ['Assault SMG', 3], ['Pump Shotgun', 4]]);
  const sidearm = makeSlot('Sidearm', [['Tactical Pistol', 1], ['AP Pistol', 2], ['Heavy Revolver', 2]]);
  const heavy = makeSlot('Heavy / Special', [['None', 0], ['Compact Launcher', 6], ['Sniper Rifle', 5]]);

  grid.append(primary.l, sidearm.l, heavy.l);

  const out = document.createElement('div');
  out.style.cssText = 'padding:14px;border-radius:12px;background:var(--surface,rgba(255,255,255,0.04));border:1px solid var(--border,rgba(255,255,255,0.1));font-weight:600;';

  const update = () => {
    const totalWeight = Number(primary.sel.value) + Number(sidearm.sel.value) + Number(heavy.sel.value);
    const mobility = totalWeight <= 6 ? 'High Mobility' : totalWeight <= 9 ? 'Balanced' : 'Heavy Loadout';
    out.textContent = `Total Weight: ${totalWeight} kg · Mobility: ${mobility}`;
  };

  [primary.sel, sidearm.sel, heavy.sel].forEach((s) => s.addEventListener('change', update));

  wrap.append(grid, out);
  container.appendChild(wrap);
  update();
}
