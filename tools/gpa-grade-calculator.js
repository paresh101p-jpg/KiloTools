/*
 * GPA & Final Grade Calculator — 100% client-side.
 * Three linked calculators in one page: weighted GPA on US 4.0, 10-point and
 * percentage scales; the final-exam score needed for a target grade; and the
 * GPA needed in upcoming credits to reach a cumulative target.
 * Nothing is uploaded; course names and grades never leave the browser.
 */

const card =
  'background:var(--surface);border:1px solid var(--border-outer);border-radius:14px;padding:14px;min-width:0;';
const inputStyle =
  'width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const chipBtn =
  'display:inline-flex;align-items:center;gap:6px;padding:7px 13px;border-radius:999px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.8rem;font-weight:700;cursor:pointer;';

const GRADE_TABLES = {
  us4: [
    { label: 'A+', points: 4.0 }, { label: 'A', points: 4.0 }, { label: 'A-', points: 3.7 },
    { label: 'B+', points: 3.3 }, { label: 'B', points: 3.0 }, { label: 'B-', points: 2.7 },
    { label: 'C+', points: 2.3 }, { label: 'C', points: 2.0 }, { label: 'C-', points: 1.7 },
    { label: 'D+', points: 1.3 }, { label: 'D', points: 1.0 }, { label: 'D-', points: 0.7 },
    { label: 'F', points: 0 }
  ],
  ten: [
    { label: 'A+', points: 10 }, { label: 'A', points: 9 }, { label: 'B+', points: 8 },
    { label: 'B', points: 7 }, { label: 'C+', points: 6 }, { label: 'C', points: 5 },
    { label: 'D', points: 4 }, { label: 'F', points: 0 }
  ],
  pct: [
    { label: 'A+', points: 97 }, { label: 'A', points: 93 }, { label: 'A-', points: 90 },
    { label: 'B+', points: 87 }, { label: 'B', points: 83 }, { label: 'B-', points: 80 },
    { label: 'C+', points: 77 }, { label: 'C', points: 73 }, { label: 'C-', points: 70 },
    { label: 'D+', points: 67 }, { label: 'D', points: 63 }, { label: 'D-', points: 60 },
    { label: 'F', points: 0 }
  ]
};

const SCALES = {
  us4: { label: 'US 4.0 scale', max: 4, unit: 'GPA' },
  ten: { label: '10-point scale', max: 10, unit: 'GPA' },
  pct: { label: 'Percentage', max: 100, unit: '%' }
};

const fmt = (value, digits = 2) =>
  Number.isFinite(value) ? value.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits }) : '—';

const usEquivalent = (points, scale) => {
  if (!Number.isFinite(points)) return null;
  if (scale === 'us4') return points;
  if (scale === 'ten') return (points / 10) * 4;
  // Percentage → US 4.0 letter bands.
  if (points >= 93) return 4.0;
  if (points >= 90) return 3.7;
  if (points >= 87) return 3.3;
  if (points >= 83) return 3.0;
  if (points >= 80) return 2.7;
  if (points >= 77) return 2.3;
  if (points >= 73) return 2.0;
  if (points >= 70) return 1.7;
  if (points >= 67) return 1.3;
  if (points >= 63) return 1.0;
  if (points >= 60) return 0.7;
  return 0;
};

const gpaTone = (gpa, scale) => {
  const ratio = scale === 'pct' ? gpa / 100 : gpa / SCALES[scale].max;
  if (ratio >= 0.9) return { label: 'Excellent', color: '#10b981' };
  if (ratio >= 0.8) return { label: 'Very good', color: '#22c55e' };
  if (ratio >= 0.7) return { label: 'Good', color: '#eab308' };
  if (ratio >= 0.6) return { label: 'Satisfactory', color: '#f97316' };
  return { label: 'Needs improvement', color: '#ef4444' };
};

export function mount(container) {
  container.innerHTML = `
    <div id="gpa-root" style="display:grid;gap:14px;width:100%;min-width:0;">

      <div style="display:flex;flex-wrap:wrap;gap:8px;min-width:0;">
        <button type="button" class="cat-tab active" data-gpa-mode="gpa">GPA Calculator</button>
        <button type="button" class="cat-tab" data-gpa-mode="final">Final Grade</button>
        <button type="button" class="cat-tab" data-gpa-mode="target">Target GPA</button>
      </div>

      <section id="gpa-panel" style="display:grid;gap:12px;min-width:0;">
        <div style="${card}">
          <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));min-width:0;">
            <label style="font-size:0.85rem;">Grading scale
              <select id="gpa-scale" style="${inputStyle}">
                <option value="us4">US 4.0 scale (A = 4.0)</option>
                <option value="ten">10-point scale (A+ = 10)</option>
                <option value="pct">Percentage (A = 93%)</option>
              </select>
            </label>
            <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:flex-end;">
              <button id="gpa-add" class="btn-ghost btn-sm" type="button">+ Add course</button>
              <button id="gpa-clear" class="btn-ghost btn-sm" type="button">Clear all</button>
            </div>
          </div>

          <div style="overflow-x:auto;margin-top:12px;min-width:0;">
            <div style="min-width:320px;">
              <div style="display:grid;grid-template-columns:minmax(0,1.7fr) 70px minmax(90px,1fr) 34px;gap:6px;font-size:0.72rem;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:0.5px;padding:0 0 6px;">
                <span>Course</span><span>Credits</span><span>Grade</span><span></span>
              </div>
              <div id="gpa-rows" style="display:grid;gap:6px;min-width:0;"></div>
            </div>
          </div>

          <p id="gpa-msg" role="status" aria-live="polite" style="font-size:0.78rem;min-height:1.1em;margin:10px 0 0;color:var(--muted);"></p>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;min-width:0;">
          <div style="${card}text-align:center;">
            <div style="font-size:0.7rem;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;">Your GPA</div>
            <div id="gpa-value" style="font-size:2rem;font-weight:900;line-height:1.1;color:var(--cat-color,#6366f1);">—</div>
            <div id="gpa-tone" style="font-size:0.78rem;font-weight:700;color:var(--muted);"></div>
          </div>
          <div style="${card}text-align:center;">
            <div style="font-size:0.7rem;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;">Total credits</div>
            <div id="gpa-credits" style="font-size:1.5rem;font-weight:900;">—</div>
          </div>
          <div style="${card}text-align:center;">
            <div style="font-size:0.7rem;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;">Weighted points</div>
            <div id="gpa-points" style="font-size:1.5rem;font-weight:900;">—</div>
          </div>
          <div style="${card}text-align:center;">
            <div style="font-size:0.7rem;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;">US 4.0 equivalent</div>
            <div id="gpa-us" style="font-size:1.5rem;font-weight:900;">—</div>
          </div>
        </div>

        <div style="height:10px;border-radius:999px;background:rgba(127,127,127,0.16);overflow:hidden;min-width:0;">
          <div id="gpa-bar" style="height:100%;width:0%;border-radius:999px;background:#ef4444;transition:width 200ms ease,background 200ms ease;"></div>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          <button id="gpa-copy" class="btn-ghost btn-sm" type="button">Copy result</button>
          <button id="gpa-print" class="btn-ghost btn-sm" type="button">Print</button>
        </div>

        <details style="border:1px solid var(--border-outer);border-radius:12px;padding:10px 12px;min-width:0;background:var(--surface);">
          <summary style="cursor:pointer;font-weight:700;font-size:0.88rem;">Grade scale reference</summary>
          <div style="overflow-x:auto;margin-top:10px;min-width:0;">
            <table style="width:100%;border-collapse:collapse;font-size:0.82rem;">
              <thead><tr>
                <th scope="col" style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">Letter</th>
                <th scope="col" style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">Points on this scale</th>
                <th scope="col" style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">US 4.0</th>
              </tr></thead>
              <tbody id="gpa-scale-body"></tbody>
            </table>
          </div>
        </details>
      </section>

      <section id="final-panel" class="hidden" style="display:grid;gap:12px;min-width:0;">
        <div style="${card}">
          <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));min-width:0;">
            <label style="font-size:0.85rem;">Current grade (%)
              <input id="fg-current" type="number" min="0" max="100" step="0.1" value="86" style="${inputStyle}" />
            </label>
            <label style="font-size:0.85rem;">Desired final grade (%)
              <input id="fg-desired" type="number" min="0" max="100" step="0.1" value="90" style="${inputStyle}" />
            </label>
            <label style="font-size:0.85rem;">Final exam weight (%)
              <input id="fg-weight" type="number" min="0" max="100" step="0.1" value="25" style="${inputStyle}" />
            </label>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;">
            <button class="btn-ghost btn-sm fg-preset" type="button" data-desired="90">A (90%)</button>
            <button class="btn-ghost btn-sm fg-preset" type="button" data-desired="80">B (80%)</button>
            <button class="btn-ghost btn-sm fg-preset" type="button" data-desired="70">C (70%)</button>
            <button class="btn-ghost btn-sm fg-preset" type="button" data-desired="60">D (60%)</button>
          </div>
        </div>

        <div style="${card}text-align:center;">
          <div style="font-size:0.72rem;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;">Score needed on the final</div>
          <div id="fg-result" style="font-size:2.1rem;font-weight:900;color:var(--cat-color,#6366f1);line-height:1.15;">—</div>
          <p id="fg-msg" style="font-size:0.85rem;color:var(--muted);margin:6px 0 0;line-height:1.5;"></p>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          <button id="fg-copy" class="btn-ghost btn-sm" type="button">Copy result</button>
          <button id="fg-print" class="btn-ghost btn-sm" type="button">Print</button>
        </div>
      </section>

      <section id="target-panel" class="hidden" style="display:grid;gap:12px;min-width:0;">
        <div style="${card}">
          <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));min-width:0;">
            <label style="font-size:0.85rem;">Grading scale
              <select id="tg-scale" style="${inputStyle}">
                <option value="us4">US 4.0 scale</option>
                <option value="ten">10-point scale</option>
                <option value="pct">Percentage</option>
              </select>
            </label>
            <label style="font-size:0.85rem;">Current GPA
              <input id="tg-current" type="number" min="0" step="0.01" value="3.2" style="${inputStyle}" />
            </label>
            <label style="font-size:0.85rem;">Credits earned
              <input id="tg-credits" type="number" min="0" step="0.5" value="60" style="${inputStyle}" />
            </label>
            <label style="font-size:0.85rem;">Target GPA
              <input id="tg-target" type="number" min="0" step="0.01" value="3.5" style="${inputStyle}" />
            </label>
            <label style="font-size:0.85rem;">Upcoming credits
              <input id="tg-upcoming" type="number" min="0" step="0.5" value="30" style="${inputStyle}" />
            </label>
          </div>
        </div>

        <div style="${card}text-align:center;">
          <div style="font-size:0.72rem;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;">GPA needed in upcoming credits</div>
          <div id="tg-result" style="font-size:2.1rem;font-weight:900;color:var(--cat-color,#6366f1);line-height:1.15;">—</div>
          <p id="tg-msg" style="font-size:0.85rem;color:var(--muted);margin:6px 0 0;line-height:1.5;"></p>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          <button id="tg-copy" class="btn-ghost btn-sm" type="button">Copy result</button>
          <button id="tg-print" class="btn-ghost btn-sm" type="button">Print</button>
        </div>
      </section>

      <div style="display:flex;flex-wrap:wrap;gap:6px;">
        <span class="badge-local">100% local</span>
        <span class="badge-local">No sign-up</span>
        <span class="badge-local">Shareable result</span>
      </div>
    </div>
  `;

  const q = (selector) => container.querySelector(selector);
  const rowsWrap = q('#gpa-rows');
  const scaleSelect = q('#gpa-scale');
  const message = q('#gpa-msg');
  let mode = 'gpa';
  let lastSummary = '';

  const scaleInfo = () => SCALES[scaleSelect.value] || SCALES.us4;

  const gradeOptions = (scale, selected) =>
    GRADE_TABLES[scale]
      .map((g) => `<option value="${g.points}"${String(g.points) === String(selected) ? ' selected' : ''}>${g.label} · ${g.points}${scale === 'pct' ? '%' : ''}</option>`)
      .join('');

  const addRow = (course = '', credits = '3', grade = '') => {
    const scale = scaleSelect.value;
    const table = GRADE_TABLES[scale];
    const selected = grade || String(table[1].points);
    const row = document.createElement('div');
    row.className = 'gpa-row';
    row.style.cssText = 'display:grid;grid-template-columns:minmax(0,1.7fr) 70px minmax(90px,1fr) 34px;gap:6px;align-items:center;min-width:0;';

    const name = document.createElement('input');
    name.type = 'text';
    name.className = 'gpa-course';
    name.placeholder = 'e.g. Biology';
    name.value = course;
    name.maxLength = 60;
    name.style.cssText = `${inputStyle}margin-top:0;`;

    const credit = document.createElement('input');
    credit.type = 'number';
    credit.className = 'gpa-credit';
    credit.min = '0';
    credit.step = '0.5';
    credit.value = credits;
    credit.setAttribute('aria-label', 'Course credits');
    credit.style.cssText = `${inputStyle}margin-top:0;`;

    const gradeSel = document.createElement('select');
    gradeSel.className = 'gpa-grade';
    gradeSel.setAttribute('aria-label', 'Course grade');
    gradeSel.innerHTML = gradeOptions(scale, selected);
    gradeSel.style.cssText = `${inputStyle}margin-top:0;`;

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'btn-ghost btn-sm gpa-remove';
    remove.textContent = '×';
    remove.setAttribute('aria-label', 'Remove course');
    remove.style.cssText = 'padding:6px 8px;justify-self:end;';

    row.append(name, credit, gradeSel, remove);
    rowsWrap.appendChild(row);
    calcGpa();
  };

  const refreshGradeOptions = () => {
    const scale = scaleSelect.value;
    const table = GRADE_TABLES[scale];
    container.querySelectorAll('.gpa-grade').forEach((select) => {
      const previous = select.value;
      const stillValid = table.some((g) => String(g.points) === previous);
      select.innerHTML = gradeOptions(scale, stillValid ? previous : String(table[1].points));
    });
    calcGpa();
  };

  const calcGpa = () => {
    const scale = scaleSelect.value;
    const info = SCALES[scale];
    const table = GRADE_TABLES[scale];
    let credits = 0;
    let points = 0;
    let counted = 0;

    rowsWrap.querySelectorAll('.gpa-row').forEach((row) => {
      const credit = Number(row.querySelector('.gpa-credit').value);
      const grade = Number(row.querySelector('.gpa-grade').value);
      if (!Number.isFinite(credit) || credit <= 0 || !Number.isFinite(grade)) return;
      const label = row.querySelector('.gpa-grade').selectedOptions[0]?.textContent || '';
      if (label.startsWith('F')) {
        // F still contributes credits with zero points.
      }
      credits += credit;
      points += grade * credit;
      counted += 1;
    });

    if (!counted || !credits) {
      q('#gpa-value').textContent = '—';
      q('#gpa-credits').textContent = '—';
      q('#gpa-points').textContent = '—';
      q('#gpa-us').textContent = '—';
      q('#gpa-tone').textContent = '';
      q('#gpa-bar').style.width = '0%';
      lastSummary = '';
      return;
    }

    const gpa = points / credits;
    const tone = gpaTone(gpa, scale);
    const us = usEquivalent(gpa, scale);
    q('#gpa-value').textContent = scale === 'pct' ? `${fmt(gpa, 1)}%` : fmt(gpa, 2);
    q('#gpa-credits').textContent = fmt(credits, credits % 1 ? 1 : 0);
    q('#gpa-points').textContent = scale === 'pct' ? fmt(points, 1) : fmt(points, 2);
    q('#gpa-us').textContent = us === null ? '—' : fmt(us, 2);
    q('#gpa-tone').textContent = tone.label;
    q('#gpa-tone').style.color = tone.color;

    const ratio = scale === 'pct' ? gpa / 100 : gpa / info.max;
    q('#gpa-bar').style.width = `${Math.max(2, Math.min(100, ratio * 100))}%`;
    q('#gpa-bar').style.background = tone.color;

    lastSummary = [
      `GPA (${info.label}): ${scale === 'pct' ? `${fmt(gpa, 2)}%` : fmt(gpa, 2)}`,
      `Courses counted: ${counted}`,
      `Total credits: ${fmt(credits, credits % 1 ? 1 : 0)}`,
      `Weighted points: ${fmt(points, 2)}`,
      `US 4.0 equivalent: ${fmt(us, 2)}`
    ].join('\n');

    message.textContent = `${counted} course${counted === 1 ? '' : 's'} · ${fmt(credits, credits % 1 ? 1 : 0)} credits · weighted on the ${info.label}.`;
    message.style.color = 'var(--muted)';

    const body = q('#gpa-scale-body');
    body.innerHTML = '';
    table.forEach((g) => {
      const tr = document.createElement('tr');
      [g.label, String(g.points) + (scale === 'pct' ? '%' : ''), fmt(usEquivalent(g.points, scale), 1)].forEach((text, i) => {
        const cell = document.createElement(i === 0 ? 'th' : 'td');
        if (i === 0) cell.scope = 'row';
        cell.textContent = text;
        cell.style.cssText = 'text-align:left;padding:5px 8px;border-bottom:1px solid var(--border-outer);';
        tr.appendChild(cell);
      });
      body.appendChild(tr);
    });
  };

  const calcFinal = () => {
    const current = Number(q('#fg-current').value);
    const desired = Number(q('#fg-desired').value);
    const weight = Number(q('#fg-weight').value);
    const resultEl = q('#fg-result');
    const msgEl = q('#fg-msg');

    if (!Number.isFinite(current) || !Number.isFinite(desired) || !Number.isFinite(weight) || weight <= 0 || weight > 100) {
      resultEl.textContent = '—';
      msgEl.textContent = 'Enter a current grade, a desired grade and a final weight between 1 and 100%.';
      return;
    }

    const needed = (desired - current * (1 - weight / 100)) / (weight / 100);
    const clamped = Math.max(0, needed);
    resultEl.textContent = needed > 100 ? `${fmt(needed, 1)}%` : `${fmt(clamped, 1)}%`;
    resultEl.style.color = needed > 100 ? '#ef4444' : needed <= 0 ? '#10b981' : 'var(--cat-color,#6366f1)';

    if (needed <= 0) {
      msgEl.textContent = `You already have enough points — even a 0% on the final keeps you at ${fmt(desired, 1)}% or above.`;
      lastSummary = `Final exam score needed: 0% (target already secured)\nCurrent: ${fmt(current, 1)}% · Desired: ${fmt(desired, 1)}% · Weight: ${fmt(weight, 1)}%`;
    } else if (needed > 100) {
      msgEl.textContent = `You would need ${fmt(needed, 1)}% — above 100%. Ask about extra credit, or lower the target.`;
      lastSummary = `Final exam score needed: ${fmt(needed, 1)}% (not possible without extra credit)\nCurrent: ${fmt(current, 1)}% · Desired: ${fmt(desired, 1)}% · Weight: ${fmt(weight, 1)}%`;
    } else {
      msgEl.textContent = `Score at least ${fmt(needed, 1)}% on the final exam, worth ${fmt(weight, 1)}% of the course.`;
      lastSummary = `Final exam score needed: ${fmt(needed, 1)}%\nCurrent: ${fmt(current, 1)}% · Desired: ${fmt(desired, 1)}% · Weight: ${fmt(weight, 1)}%`;
    }
  };

  const calcTarget = () => {
    const scale = q('#tg-scale').value;
    const info = SCALES[scale];
    const current = Number(q('#tg-current').value);
    const credits = Number(q('#tg-credits').value);
    const target = Number(q('#tg-target').value);
    const upcoming = Number(q('#tg-upcoming').value);
    const resultEl = q('#tg-result');
    const msgEl = q('#tg-msg');

    if (!Number.isFinite(current) || !Number.isFinite(credits) || !Number.isFinite(target) || !Number.isFinite(upcoming) || upcoming <= 0) {
      resultEl.textContent = '—';
      msgEl.textContent = 'Enter current GPA, credits earned, target GPA and upcoming credits (more than 0).';
      return;
    }

    const needed = (target * (credits + upcoming) - current * credits) / upcoming;
    if (target > info.max) {
      resultEl.textContent = '—';
      resultEl.style.color = '#ef4444';
      msgEl.textContent = `The target is above the maximum of ${info.max} on the ${info.label}.`;
      return;
    }

    resultEl.style.color = needed > info.max ? '#ef4444' : needed <= 0 ? '#10b981' : 'var(--cat-color,#6366f1)';
    resultEl.textContent = scale === 'pct' ? `${fmt(Math.max(0, needed), 1)}%` : fmt(Math.max(0, needed), 2);

    if (needed <= 0) {
      msgEl.textContent = `Your current ${fmt(current, 2)} is already at or above the target — any result keeps you there.`;
      lastSummary = `GPA needed in ${fmt(upcoming, 1)} upcoming credits: 0\nCurrent GPA: ${fmt(current, 2)} · Target: ${fmt(target, 2)} · Credits earned: ${fmt(credits, 1)}`;
    } else if (needed > info.max) {
      let neededCredits = 0;
      if (target < info.max) {
        neededCredits = (credits * (target - current)) / (info.max - target);
      }
      msgEl.textContent = `Not reachable in ${fmt(upcoming, 1)} credits — you would need ${scale === 'pct' ? fmt(needed, 1) + '%' : fmt(needed, 2)}, above the ${info.max} maximum.${neededCredits > 0 ? ` With a perfect record you would need about ${fmt(neededCredits, 1)} more credits.` : ''}`;
      lastSummary = `GPA needed: ${fmt(needed, 2)} (above maximum ${info.max})\nCurrent GPA: ${fmt(current, 2)} · Target: ${fmt(target, 2)} · Upcoming credits: ${fmt(upcoming, 1)}`;
    } else {
      msgEl.textContent = `Aim for at least ${scale === 'pct' ? fmt(needed, 1) + '%' : fmt(needed, 2)} across ${fmt(upcoming, 1)} upcoming credits to finish at ${fmt(target, 2)}.`;
      lastSummary = `GPA needed in ${fmt(upcoming, 1)} upcoming credits: ${fmt(needed, 2)}\nCurrent GPA: ${fmt(current, 2)} · Target: ${fmt(target, 2)} · Credits earned: ${fmt(credits, 1)}`;
    }
  };

  const printSummary = (title, text) => {
    if (!text) return;
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Print — Tools Maya ${title}</title>
<style>body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:24px;color:#111;}h2{margin:0 0 10px;font-size:1.1rem;}pre{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;white-space:pre-wrap;border:1px solid #e5e7eb;border-radius:8px;padding:14px;background:#f8fafc;font-size:0.92rem;}p{font-size:0.82rem;color:#475569;}@media print{body{padding:0;}pre{border:none;background:transparent;}}</style></head>
<body><h2>Tools Maya — ${title}</h2><pre>${text}</pre><p>Calculated locally in the browser — nothing is saved or shared.</p><script>window.print();setTimeout(()=>window.close(),500);</script></body></html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const win = window.open(url, '', 'width=620,height=420');
    if (!win) return;
    win.addEventListener('load', () => URL.revokeObjectURL(url), { once: true });
  };

  const copySummary = async (button) => {
    if (!lastSummary) return;
    try {
      if (navigator.clipboard && window.isSecureContext !== false) {
        await navigator.clipboard.writeText(lastSummary);
      } else {
        const area = document.createElement('textarea');
        area.value = lastSummary;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        area.remove();
      }
      const old = button.textContent;
      button.textContent = 'Copied';
      setTimeout(() => { button.textContent = old; }, 1200);
    } catch {
      message.textContent = 'Copy blocked — select the result and press Ctrl+C.';
    }
  };

  const setMode = (next) => {
    mode = next;
    q('#gpa-panel').classList.toggle('hidden', next !== 'gpa');
    q('#final-panel').classList.toggle('hidden', next !== 'final');
    q('#target-panel').classList.toggle('hidden', next !== 'target');
    container.querySelectorAll('button[data-gpa-mode]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.gpaMode === next);
    });
    if (next === 'gpa') calcGpa();
    else if (next === 'final') calcFinal();
    else calcTarget();
  };

  scaleSelect.addEventListener('change', () => {
    refreshGradeOptions();
    calcGpa();
  });
  q('#gpa-add').addEventListener('click', () => addRow());
  q('#gpa-clear').addEventListener('click', () => {
    rowsWrap.innerHTML = '';
    ['', '', '', ''].forEach(() => addRow());
    calcGpa();
  });
  rowsWrap.addEventListener('input', (event) => {
    if (event.target.matches('.gpa-credit, .gpa-course')) calcGpa();
  });
  rowsWrap.addEventListener('change', (event) => {
    if (event.target.matches('.gpa-grade')) calcGpa();
  });
  rowsWrap.addEventListener('click', (event) => {
    const button = event.target.closest('.gpa-remove');
    if (!button) return;
    const rows = rowsWrap.querySelectorAll('.gpa-row');
    if (rows.length <= 1) {
      rows[0].querySelector('.gpa-course').value = '';
      rows[0].querySelector('.gpa-credit').value = '3';
      calcGpa();
      return;
    }
    button.closest('.gpa-row').remove();
    calcGpa();
  });

  container.querySelectorAll('button[data-gpa-mode]').forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.dataset.gpaMode));
  });

  [q('#fg-current'), q('#fg-desired'), q('#fg-weight')].forEach((input) => {
    input.addEventListener('input', calcFinal);
  });
  container.querySelectorAll('.fg-preset').forEach((button) => {
    button.addEventListener('click', () => {
      q('#fg-desired').value = button.dataset.desired;
      calcFinal();
    });
  });
  [q('#tg-scale'), q('#tg-current'), q('#tg-credits'), q('#tg-target'), q('#tg-upcoming')].forEach((input) => {
    input.addEventListener('input', calcTarget);
    input.addEventListener('change', calcTarget);
  });

  q('#gpa-copy').addEventListener('click', (event) => copySummary(event.currentTarget));
  q('#fg-copy').addEventListener('click', (event) => copySummary(event.currentTarget));
  q('#tg-copy').addEventListener('click', (event) => copySummary(event.currentTarget));
  q('#gpa-print').addEventListener('click', () => printSummary('GPA result', lastSummary));
  q('#fg-print').addEventListener('click', () => printSummary('Final grade result', lastSummary));
  q('#tg-print').addEventListener('click', () => printSummary('Target GPA plan', lastSummary));

  ['', '', '', ''].forEach((_, index) => {
    const names = ['', '', '', ''];
    addRow(names[index], '3', '');
  });
  calcGpa();
  calcFinal();
  calcTarget();
}
