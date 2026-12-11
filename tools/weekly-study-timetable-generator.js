/*
 * Weekly Study Timetable Generator — 100% client-side.
 *
 * Adds subjects with weekly hours needed, lets the user pick study days and
 * hours available per day, then distributes subject hours across the week to
 * produce a day-by-day study plan. Flags overload when subjects need more
 * hours than the available time. Nothing is uploaded.
 */

const inputStyle =
  'width:100%;padding:9px;margin-top:5px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
const btnStyle =
  'width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.9rem;cursor:pointer;box-sizing:border-box;min-width:0;';
const btnPrimaryStyle =
  'width:100%;padding:10px;border:none;border-radius:8px;background:var(--primary,#6366f1);color:#fff;font-size:0.9rem;font-weight:700;cursor:pointer;box-sizing:border-box;min-width:0;';
const checkboxStyle =
  'width:18px;height:18px;accent-color:var(--primary,#6366f1);cursor:pointer;';

const DAYS = [
  { key: 'mon', label: 'Monday' },
  { key: 'tue', label: 'Tuesday' },
  { key: 'wed', label: 'Wednesday' },
  { key: 'thu', label: 'Thursday' },
  { key: 'fri', label: 'Friday' },
  { key: 'sat', label: 'Saturday' },
  { key: 'sun', label: 'Sunday' }
];

function el(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; return e; }

export function mount(container) {
  container.innerHTML = ''; // static shell only; no user data in HTML
  const subjects = [];

  const wrap = el('div'); wrap.style.cssText = 'display:grid;gap:14px;width:100%;min-width:0;';
  container.appendChild(wrap);

  // --- Controls ---
  const ctrl = el('section'); ctrl.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
  const h3 = el('h3'); h3.textContent = 'Weekly Study Timetable Generator';
  h3.style.cssText = 'margin:0 0 8px;font-size:1.05rem;';
  const desc = el('p'); desc.textContent = 'Add subjects, pick your study days and daily hours, and get a weekly study plan. Everything stays in your browser.';
  desc.style.cssText = 'font-size:0.85rem;color:var(--muted);margin:0 0 14px;';
  ctrl.appendChild(h3); ctrl.appendChild(desc);

  const subSec = el('section'); subSec.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:12px 16px 10px;min-width:0;';
  const sh3 = el('h3'); sh3.textContent = 'Your subjects';
  sh3.style.cssText = 'margin:0 0 10px;font-size:1rem;';
  const subjectList = el('div'); subjectList.className = 'wst-subjects'; subjectList.style.cssText = 'display:grid;gap:8px;min-width:0;margin-bottom:8px;';
  const addSubBtn = el('button'); addSubBtn.type = 'button'; addSubBtn.textContent = '+ Add subject';
  addSubBtn.style.cssText = btnPrimaryStyle;
  subSec.appendChild(sh3); subSec.appendChild(subjectList); subSec.appendChild(addSubBtn);
  ctrl.appendChild(subSec);

  const row1 = el('div'); row1.style.cssText = 'display:grid;gap:12px;min-width:0;margin-top:10px;';
  const daysField = el('div');
  const daysLab = el('label'); daysLab.textContent = 'Study days';
  daysLab.style.cssText = 'font-size:0.82rem;color:var(--muted);display:block;margin-bottom:6px;';
  const daysWrap = el('div'); daysWrap.className = 'wst-days'; daysWrap.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;min-width:0;';
  const dayChecks = {};
  DAYS.forEach(d => {
    const item = el('label'); item.style.cssText = 'display:flex;align-items:center;gap:6px;font-size:0.85rem;cursor:pointer;white-space:nowrap;';
    const cb = el('input'); cb.type = 'checkbox'; cb.value = d.key; cb.style.cssText = checkboxStyle;
    cb.checked = ['mon','tue','wed','thu','fri'].includes(d.key);
    dayChecks[d.key] = cb;
    const span = el('span'); span.textContent = d.label;
    item.appendChild(cb); item.appendChild(span); daysWrap.appendChild(item);
  });
  daysField.appendChild(daysLab); daysField.appendChild(daysWrap);
  row1.appendChild(daysField);

  const hrsField = el('div');
  const hrsLab = el('label'); hrsLab.textContent = 'Hours available per day';
  hrsLab.style.cssText = 'font-size:0.82rem;color:var(--muted);display:block;margin-bottom:6px;';
  const hrsIn = el('input'); hrsIn.id = 'wst-hours-per-day'; hrsIn.type = 'number'; hrsIn.min = '0'; hrsIn.step = '0.5'; hrsIn.value = '4';
  hrsIn.style.cssText = inputStyle;
  hrsField.appendChild(hrsLab); hrsField.appendChild(hrsIn);
  row1.appendChild(hrsField);
  ctrl.appendChild(row1);
  wrap.appendChild(ctrl);

  // --- Results (create before any render-triggering action) ---
  const res = el('section'); res.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
  const rh3 = el('h3'); rh3.textContent = 'Your weekly timetable';
  rh3.style.cssText = 'margin:0 0 12px;font-size:1rem;';
  const warn = el('div'); warn.className = 'wst-warning'; warn.style.cssText = 'color:var(--danger,#ef4444);font-size:0.85rem;margin-bottom:10px;display:none;';
  const out = el('div'); out.id = 'wst-output'; out.className = 'wst-output'; out.style.cssText = 'display:grid;gap:8px;min-width:0;';
  const total = el('div'); total.className = 'wst-total'; total.style.cssText = 'margin-top:10px;padding-top:10px;border-top:1px solid var(--border-outer);font-size:0.85rem;color:var(--muted);';
  res.appendChild(rh3); res.appendChild(warn); res.appendChild(out); res.appendChild(total);
  wrap.appendChild(res);

  // --- Actions ---
  const act = el('div'); act.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-top:2px;';
  const copyBtn = el('button'); copyBtn.type = 'button'; copyBtn.textContent = '🔗 Copy result link';
  copyBtn.style.cssText = btnStyle;
  copyBtn.addEventListener('click', async () => {
    const url = 'https://toolsmaya.com/?tool=weekly-study-timetable-generator';
    try { await navigator.clipboard.writeText(url); copyBtn.textContent = '✅ Link copied!'; setTimeout(() => { copyBtn.textContent = '🔗 Copy result link'; }, 1800); } catch (e) { copyBtn.textContent = 'Copy failed.'; setTimeout(() => { copyBtn.textContent = '🔗 Copy result link'; }, 1800); }
  });
  act.appendChild(copyBtn);
  wrap.appendChild(act);

  function compute() {
    const studyDays = DAYS.filter(d => dayChecks[d.key] && dayChecks[d.key].checked);
    const hoursPerDay = Math.max(0, parseFloat(hrsIn.value || '0') || 0);
    const available = studyDays.length * hoursPerDay;
    const plan = [];
    let subjectIndex = 0;
    let remainingSubjectHours = 0;
    let currentSubject = null;

    for (const d of studyDays) {
      let dayLeft = hoursPerDay;
      const dayPlan = [];
      while (dayLeft > 0.001) {
        if (!currentSubject || remainingSubjectHours <= 0.001) {
          if (subjectIndex >= subjects.length) break;
          currentSubject = subjects[subjectIndex];
          remainingSubjectHours = Math.max(0, parseFloat(currentSubject.hrsIn.value || '0') || 0);
          subjectIndex += 1;
          if (remainingSubjectHours <= 0) { currentSubject = null; continue; }
        }
        const take = Math.min(dayLeft, remainingSubjectHours);
        dayLeft -= take;
        remainingSubjectHours -= take;
        dayPlan.push({ subject: (currentSubject.nameIn.value || '').trim() || 'Subject', hours: take });
      }
      plan.push({ day: d.label, key: d.key, plan: dayPlan });
    }

    // Sum total needed from all subjects for overload detection.
    const needed = subjects.reduce((s, sub) => s + Math.max(0, parseFloat(sub.hrsIn.value || '0') || 0), 0);
    return { studyDays, hoursPerDay, available, needed, plan };
  }

  function render() {
    const c = compute();
    const overload = c.needed > c.available + 0.001;
    warn.style.display = overload ? 'block' : 'none';
    warn.textContent = overload
      ? `Overload: subjects need ${c.needed.toFixed(1)}h/week but you only have ${c.available.toFixed(1)}h available. Add study days or daily hours, or reduce subject hours.`
      : '';
    out.innerHTML = '';

    if (c.studyDays.length === 0) {
      const empty = el('div');
      empty.textContent = 'Select at least one study day to generate a timetable.';
      empty.style.cssText = 'color:var(--muted);font-size:0.88rem;padding:8px 0;';
      out.appendChild(empty);
    } else {
      for (const day of c.plan) {
        const card = el('div'); card.className = 'wst-day-result';
        card.style.cssText = 'border:1px solid var(--border-outer);border-radius:10px;padding:10px 12px;min-width:0;';
        const head = el('div'); head.style.cssText = 'font-weight:700;display:flex;justify-content:space-between;gap:8px;margin-bottom:6px;font-size:0.9rem;';
        const dayName = el('span'); dayName.textContent = day.day;
        const dayHours = el('span'); dayHours.textContent = day.plan.reduce((s, p) => s + p.hours, 0).toFixed(1) + ' h';
        dayHours.style.cssText = 'color:var(--muted);font-weight:400;font-size:0.85rem;';
        head.appendChild(dayName); head.appendChild(dayHours);
        card.appendChild(head);

        const list = el('div'); list.style.cssText = 'display:grid;gap:4px;';
        if (day.plan.length === 0) {
          const empty = el('div'); empty.textContent = 'No study scheduled';
          empty.style.cssText = 'color:var(--muted);font-size:0.85rem;font-style:italic;';
          list.appendChild(empty);
        } else {
          for (const p of day.plan) {
            const item = el('div'); item.style.cssText = 'display:flex;justify-content:space-between;gap:8px;font-size:0.85rem;color:var(--text);';
            const s = el('span'); s.textContent = p.subject;
            const h = el('span'); h.textContent = p.hours.toFixed(1) + ' h';
            h.style.cssText = 'color:var(--muted);white-space:nowrap;';
            item.appendChild(s); item.appendChild(h); list.appendChild(item);
          }
        }
        card.appendChild(list);
        out.appendChild(card);
      }
    }

    total.textContent = `Needed: ${c.needed.toFixed(1)}h/week · Available: ${c.available.toFixed(1)}h/week · ${c.studyDays.length} study day${c.studyDays.length === 1 ? '' : 's'}`;
  }

  function addSubjectRow(name, hours) {
    const rowWrap = el('div');
    rowWrap.className = 'wst-subject-wrap';
    rowWrap.style.cssText = 'display:grid;grid-template-columns:minmax(0,1fr) minmax(90px,140px) auto;gap:8px;align-items:end;min-width:0;';

    const nameField = el('div');
    const nameLab = el('label'); nameLab.textContent = 'Subject'; nameLab.style.cssText = 'font-size:0.78rem;color:var(--muted);display:block;';
    const nameIn = el('input'); nameIn.type = 'text'; nameIn.placeholder = 'e.g. Mathematics'; nameIn.value = name || '';
    nameIn.style.cssText = inputStyle;
    nameField.appendChild(nameLab); nameField.appendChild(nameIn);

    const hrsField2 = el('div');
    const hrsLab2 = el('label'); hrsLab2.textContent = 'Hours/week'; hrsLab2.style.cssText = 'font-size:0.78rem;color:var(--muted);display:block;';
    const hrsIn2 = el('input'); hrsIn2.type = 'number'; hrsIn2.min = '0'; hrsIn2.step = '0.5'; hrsIn2.placeholder = '0'; hrsIn2.value = hours == null ? '' : String(hours);
    hrsIn2.style.cssText = inputStyle;
    hrsField2.appendChild(hrsLab2); hrsField2.appendChild(hrsIn2);

    const rm = el('button'); rm.type = 'button'; rm.textContent = '✕'; rm.setAttribute('aria-label', 'Remove subject');
    rm.style.cssText = 'padding:9px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);cursor:pointer;font-size:0.85rem;min-width:0;';

    const row = { wrap: rowWrap, nameIn, hrsIn: hrsIn2 };
    rm.addEventListener('click', () => {
      const i = subjects.indexOf(row);
      if (i >= 0) subjects.splice(i, 1);
      rowWrap.remove();
      render();
    });
    [nameIn, hrsIn2].forEach(inp => inp.addEventListener('input', render));

    subjects.push(row);
    rowWrap.appendChild(nameField); rowWrap.appendChild(hrsField2); rowWrap.appendChild(rm);
    subjectList.appendChild(rowWrap);
    render();
    return row;
  }

  addSubBtn.addEventListener('click', () => addSubjectRow('', ''));
  Object.values(dayChecks).forEach(cb => cb.addEventListener('change', render));
  hrsIn.addEventListener('input', render);

  // Seed defaults for first run / tests.
  addSubjectRow('Mathematics', 6);
  addSubjectRow('Science', 4);
  addSubjectRow('English', 2);
  render();
}
