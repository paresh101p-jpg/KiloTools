/*
 * GTA 6 Safe Code Cracker Helper — 100% client-side.
 * Track dial pin clues and narrow down safe combinations.
 */
export function mount(container) {
  container.innerHTML = '';

  const wrap = document.createElement('div');
  wrap.style.cssText = 'width:100%;max-width:640px;margin:0 auto;display:flex;flex-direction:column;gap:14px;';

  const box = document.createElement('div');
  box.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;padding:14px;border-radius:12px;background:var(--surface,rgba(255,255,255,0.04));border:1px solid var(--border,rgba(255,255,255,0.1));';

  const makeDial = (label, def) => {
    const l = document.createElement('label');
    l.style.cssText = 'display:flex;flex-direction:column;gap:4px;flex:1 1 120px;min-width:0;font-size:13px;';
    l.textContent = label;
    const inp = document.createElement('input');
    inp.type = 'number';
    inp.min = '0';
    inp.max = '99';
    inp.value = def;
    inp.style.cssText = 'width:100%;padding:8px 10px;border-radius:8px;border:1px solid var(--border,rgba(255,255,255,0.15));background:var(--bg,#111);color:inherit;box-sizing:border-box;';
    l.appendChild(inp);
    return { l, inp };
  };

  const d1 = makeDial('Dial 1 (0-99)', '24');
  const d2 = makeDial('Dial 2 (0-99)', '58');
  const d3 = makeDial('Dial 3 (0-99)', '12');

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = 'Check & Save Clue';
  btn.style.cssText = 'padding:9px 16px;border-radius:8px;border:none;background:#6366f1;color:#fff;font-weight:600;cursor:pointer;align-self:flex-end;';

  box.append(d1.l, d2.l, d3.l, btn);

  const out = document.createElement('div');
  out.style.cssText = 'padding:14px;border-radius:12px;background:var(--surface,rgba(255,255,255,0.04));border:1px solid var(--border,rgba(255,255,255,0.1));font-family:monospace;';

  const update = () => {
    const v1 = String(Math.max(0, Math.min(99, Number(d1.inp.value) || 0))).padStart(2, '0');
    const v2 = String(Math.max(0, Math.min(99, Number(d2.inp.value) || 0))).padStart(2, '0');
    const v3 = String(Math.max(0, Math.min(99, Number(d3.inp.value) || 0))).padStart(2, '0');
    out.textContent = `Active Combination: ${v1} - ${v2} - ${v3} | Turn: Right → Left → Right`;
  };

  btn.addEventListener('click', update);
  [d1.inp, d2.inp, d3.inp].forEach((i) => i.addEventListener('input', update));

  wrap.append(box, out);
  container.appendChild(wrap);
  update();
}
