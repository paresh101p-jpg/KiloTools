/**
 * Sleep Cycle & Bedtime Calculator — 100% client-side.
 */

const STORAGE_KEY = 'toolsmaya_sleep_cycle_v1';
const DEFAULTS = {
  mode: 'wake',
  time: '07:00',
  fallAsleepMin: 15
};

const inputStyle = 'width:100%;padding:9px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing:border-box;min-width:0;';
const panelStyle = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
const labelStyle = 'font-size:0.74rem;color:var(--muted);display:block;margin-bottom:4px;';

function el(tag, cls) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  return e;
}

function formatTime(totalMinutes) {
  const m = ((totalMinutes % 1440) + 1440) % 1440;
  const h24 = Math.floor(m / 60);
  const min = m % 60;
  const ampm = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 || 12;
  return `${h12}:${String(min).padStart(2, '0')} ${ampm}`;
}

export function mount(container) {
  container.textContent = '';
  let state = { ...DEFAULTS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) state = { ...DEFAULTS, ...JSON.parse(raw) };
  } catch (e) { /* ignore */ }

  const save = () => {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  };

  const wrap = el('div', 'sleep-wrap');
  wrap.style.cssText = 'display:grid;gap:14px;width:100%;min-width:0;';

  const topPanel = el('div');
  topPanel.style.cssText = panelStyle;
  const grid = el('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;';

  const addField = (labelText, inputEl) => {
    const box = el('div');
    const lab = el('label'); lab.textContent = labelText; lab.style.cssText = labelStyle;
    box.appendChild(lab); box.appendChild(inputEl);
    grid.appendChild(box);
  };

  const modeSel = el('select', 'sleep-mode');
  modeSel.style.cssText = inputStyle;
  [['wake', 'I want to wake up at...'], ['sleep', 'I am going to sleep at...']].forEach(([v, t]) => {
    const o = el('option'); o.value = v; o.textContent = t;
    modeSel.appendChild(o);
  });
  modeSel.value = state.mode;

  const timeInp = el('input', 'sleep-time');
  timeInp.type = 'time';
  timeInp.value = state.time;
  timeInp.style.cssText = inputStyle;

  const fallInp = el('input', 'sleep-fall');
  fallInp.type = 'number'; fallInp.min = '0'; fallInp.max = '90';
  fallInp.value = String(state.fallAsleepMin);
  fallInp.style.cssText = inputStyle;

  addField('Mode', modeSel);
  addField('Target Time', timeInp);
  addField('Time to Fall Asleep (min)', fallInp);
  topPanel.appendChild(grid);
  wrap.appendChild(topPanel);

  const resPanel = el('div');
  resPanel.style.cssText = panelStyle;
  const heading = el('div', 'sleep-heading');
  heading.style.cssText = 'font-size:0.9rem;font-weight:700;color:var(--text);margin-bottom:10px;';
  resPanel.appendChild(heading);

  const cards = el('div', 'sleep-cards');
  cards.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;';
  resPanel.appendChild(cards);
  wrap.appendChild(resPanel);
  container.appendChild(wrap);

  function render() {
    cards.textContent = '';
    const [hh, mm] = (state.time || '07:00').split(':').map(Number);
    const baseMin = (Number.isFinite(hh) ? hh : 7) * 60 + (Number.isFinite(mm) ? mm : 0);
    const fall = Math.max(0, Number(state.fallAsleepMin) || 0);

    heading.textContent = state.mode === 'wake'
      ? 'Recommended Bedtimes (90-min sleep cycles)'
      : 'Recommended Wake-Up Times (90-min sleep cycles)';

    const cyclesList = [6, 5, 4, 3];
    cyclesList.forEach((cycles) => {
      const duration = cycles * 90;
      const targetMin = state.mode === 'wake'
        ? baseMin - duration - fall
        : baseMin + fall + duration;

      const c = el('div', 'sleep-card');
      const isOptimal = cycles >= 5;
      c.style.cssText = `padding:12px;border:1px solid ${isOptimal ? 'var(--primary)' : 'var(--border)'};border-radius:10px;background:var(--bg);`;
      const t = el('div'); t.textContent = formatTime(targetMin);
      t.style.cssText = `font-size:1.2rem;font-weight:800;color:${isOptimal ? 'var(--primary)' : 'var(--text)'};`;
      const sub = el('div'); sub.textContent = `${cycles} cycles (${(duration / 60).toFixed(1)} hrs)${cycles === 5 ? ' • Ideal' : ''}`;
      sub.style.cssText = 'font-size:0.74rem;color:var(--muted);margin-top:4px;';
      c.appendChild(t); c.appendChild(sub);
      cards.appendChild(c);
    });
  }

  modeSel.addEventListener('change', () => { state.mode = modeSel.value; save(); render(); });
  timeInp.addEventListener('input', () => { state.time = timeInp.value || '07:00'; save(); render(); });
  fallInp.addEventListener('input', () => { state.fallAsleepMin = Number(fallInp.value) || 0; save(); render(); });

  render();
}
