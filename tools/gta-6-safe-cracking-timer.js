/*
 * GTA 6 Safe Cracking Timer — 100% client-side.
 * Countdown & split timer for heist safe-cracking phases.
 */
export function mount(container) {
  container.innerHTML = '';

  const wrap = document.createElement('div');
  wrap.style.cssText = 'width:100%;max-width:560px;margin:0 auto;display:flex;flex-direction:column;gap:14px;align-items:center;padding:16px;border-radius:12px;background:var(--surface,rgba(255,255,255,0.04));border:1px solid var(--border,rgba(255,255,255,0.1));';

  const display = document.createElement('div');
  display.style.cssText = 'font-size:40px;font-weight:800;font-variant-numeric:tabular-nums;';
  display.textContent = '00:45.0';

  const row = document.createElement('div');
  row.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;justify-content:center;';

  const makeBtn = (label, bg) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.style.cssText = `padding:9px 18px;border-radius:8px;border:none;background:${bg};color:#fff;font-weight:600;cursor:pointer;`;
    return b;
  };

  const startBtn = makeBtn('Start', '#10b981');
  const pauseBtn = makeBtn('Pause', '#f59e0b');
  const resetBtn = makeBtn('Reset (45s)', '#64748b');

  row.append(startBtn, pauseBtn, resetBtn);
  wrap.append(display, row);
  container.appendChild(wrap);

  let remaining = 45000;
  let timer = null;
  let last = 0;

  const render = () => {
    const sec = Math.max(0, remaining / 1000);
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = (sec % 60).toFixed(1).padStart(4, '0');
    display.textContent = `${m}:${s}`;
  };

  startBtn.addEventListener('click', () => {
    if (timer) return;
    last = Date.now();
    timer = setInterval(() => {
      const now = Date.now();
      remaining = Math.max(0, remaining - (now - last));
      last = now;
      render();
      if (remaining <= 0) {
        clearInterval(timer);
        timer = null;
      }
    }, 100);
  });

  pauseBtn.addEventListener('click', () => {
    if (timer) { clearInterval(timer); timer = null; }
  });

  resetBtn.addEventListener('click', () => {
    if (timer) { clearInterval(timer); timer = null; }
    remaining = 45000;
    render();
  });

  render();
}
