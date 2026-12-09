/*
 * GTA 6 Police Evade Planner — 100% client-side.
 * Plan escape routes, vehicle swaps, and cooldown spots by wanted level.
 */
export function mount(container) {
  container.innerHTML = '';

  const wrap = document.createElement('div');
  wrap.style.cssText = 'width:100%;max-width:720px;margin:0 auto;display:flex;flex-direction:column;gap:14px;';

  const controls = document.createElement('div');
  controls.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;padding:14px;border-radius:12px;background:var(--surface,rgba(255,255,255,0.04));border:1px solid var(--border,rgba(255,255,255,0.1));';

  const makeSelect = (label, options) => {
    const box = document.createElement('label');
    box.style.cssText = 'display:flex;flex-direction:column;gap:4px;flex:1 1 180px;min-width:0;font-size:13px;';
    box.textContent = label;
    const sel = document.createElement('select');
    sel.style.cssText = 'width:100%;padding:8px 10px;border-radius:8px;border:1px solid var(--border,rgba(255,255,255,0.15));background:var(--bg,#111);color:inherit;';
    options.forEach(([val, text]) => {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = text;
      sel.appendChild(opt);
    });
    box.appendChild(sel);
    return { box, sel };
  };

  const stars = makeSelect('Wanted Level', [
    ['1', '1 Star (Patrol)'],
    ['2', '2 Stars (Pursuit)'],
    ['3', '3 Stars (Chopper + Roadblocks)'],
    ['4', '4 Stars (SWAT)'],
    ['5', '5 Stars (Full Lockdown)']
  ]);
  const zone = makeSelect('Current Zone', [
    ['downtown', 'Vice City Downtown'],
    ['keys', 'Leonida Keys / Bridges'],
    ['swamp', 'Grassrivers Swamp'],
    ['airport', 'Escobar International']
  ]);

  controls.append(stars.box, zone.box);

  const out = document.createElement('div');
  out.style.cssText = 'padding:16px;border-radius:12px;background:var(--surface,rgba(255,255,255,0.04));border:1px solid var(--border,rgba(255,255,255,0.1));display:flex;flex-direction:column;gap:8px;';

  const plans = {
    downtown: 'Use underground metro/parking garages to break helicopter line-of-sight, then swap to a civilian coupe.',
    keys: 'Avoid single-lane bridges at 3+ stars; dive into side canals or use a speedboat to clear the search radius.',
    swamp: 'Cut off-road through dense tree cover where patrol cruisers lose traction and choppers struggle to track.',
    airport: 'Loop around hangar interiors to reset line-of-sight, then exit via service tunnels.'
  };

  const update = () => {
    out.innerHTML = '';
    const s = Number(stars.sel.value);
    const z = zone.sel.value;
    const estSec = s * 35;

    const h = document.createElement('div');
    h.style.cssText = 'font-weight:700;font-size:16px;';
    h.textContent = `Escape Plan — ${s} Star(s) · Est. Cooldown: ~${estSec}s`;

    const p = document.createElement('p');
    p.style.cssText = 'margin:0;opacity:0.9;line-height:1.5;';
    p.textContent = plans[z];

    out.append(h, p);
  };

  stars.sel.addEventListener('change', update);
  zone.sel.addEventListener('change', update);

  wrap.append(controls, out);
  container.appendChild(wrap);
  update();
}
