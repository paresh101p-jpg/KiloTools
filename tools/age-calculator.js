/*
 * Age Calculator / Date Difference — 100% client-side.
 * Calculate age from birthdate or difference between two dates, compare two people's ages,
 * track life milestones, count workdays/business days, and find historical/future age.
 * No uploads, no sign-up, everything runs locally in your browser.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

function fmt(n) {
  return String(n).padStart(2, '0');
}

function money(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(n || 0);
}

export function mount(container) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const maxDate = today.toISOString().split('T')[0];

  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- Mode selector -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          Mode
        </h3>
        <div style="display:flex;gap:8px;min-width:0;">
          <button id="ac-mode-age" class="btn-outline btn-sm" style="flex:1;">Age from Birthdate</button>
          <button id="ac-mode-diff" class="btn-outline btn-sm" style="flex:1;">Date Difference</button>
          <button id="ac-mode-compare" class="btn-outline btn-sm" style="flex:1;">Compare Two People</button>
        </div>
        <p style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;">Pick a mode. Every result is computed locally in your browser.</p>
      </section>

      <!-- Inputs: age from birthdate -->
      <div id="ac-inputs-age" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;min-width:0;">
        <div style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
          <h4 style="margin:0 0 10px;font-size:0.95rem;color:var(--text);">Birth Date</h4>
          <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Born on</label>
          <input id="ac-birthdate" type="date" max="${maxDate}" style="${inputStyle}" />
          <label style="font-size:0.82rem;color:var(--muted);display:block;margin-top:10px;margin-bottom:4px;">Age as of (optional, defaults to today)</label>
          <input id="ac-asof" type="date" max="${maxDate}" style="${inputStyle}" />
        </div>
      </div>

      <!-- Inputs: date difference -->
      <div id="ac-inputs-diff" style="display:none;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;min-width:0;">
        <div style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
          <h4 style="margin:0 0 10px;font-size:0.95rem;color:var(--text);">From &amp; To Dates</h4>
          <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">From Date</label>
          <input id="ac-from" type="date" max="${maxDate}" style="${inputStyle}" />
          <label style="font-size:0.82rem;color:var(--muted);display:block;margin-top:10px;margin-bottom:4px;">To Date</label>
          <input id="ac-to" type="date" max="${maxDate}" style="${inputStyle}" />
          <div style="margin-top:10px;display:flex;align-items:center;gap:8px;min-width:0;">
            <input id="ac-exclude-weekends" type="checkbox" style="width:16px;height:16px;cursor:pointer;" />
            <label style="font-size:0.82rem;color:var(--muted);margin:0;cursor:pointer;">Exclude weekends (workdays only)</label>
          </div>
        </div>
      </div>

      <!-- Inputs: compare two people -->
      <div id="ac-inputs-compare" style="display:none;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;min-width:0;">
        <div style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
          <h4 style="margin:0 0 10px;font-size:0.95rem;color:var(--text);">Person A</h4>
          <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Name</label>
          <input id="ac-name-a" type="text" value="Person A" style="${inputStyle}" />
          <label style="font-size:0.82rem;color:var(--muted);display:block;margin-top:10px;margin-bottom:4px;">Birthdate</label>
          <input id="ac-birthdate-a" type="date" max="${maxDate}" style="${inputStyle}" />
        </div>
        <div style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
          <h4 style="margin:0 0 10px;font-size:0.95rem;color:var(--text);">Person B</h4>
          <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Name</label>
          <input id="ac-name-b" type="text" value="Person B" style="${inputStyle}" />
          <label style="font-size:0.82rem;color:var(--muted);display:block;margin-top:10px;margin-bottom:4px;">Birthdate</label>
          <input id="ac-birthdate-b" type="date" max="${maxDate}" style="${inputStyle}" />
        </div>
      </div>

      <!-- Results: age -->
      <div id="ac-results-age" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;min-width:0;">
        <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
          <div style="font-size:0.8rem;color:var(--muted);">Years</div>
          <div style="font-size:1.7rem;font-weight:700;" id="res-years">0</div>
        </div>
        <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
          <div style="font-size:0.8rem;color:var(--muted);">Months</div>
          <div style="font-size:1.7rem;font-weight:700;" id="res-months">0</div>
        </div>
        <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
          <div style="font-size:0.8rem;color:var(--muted);">Days</div>
          <div style="font-size:1.7rem;font-weight:700;" id="res-days">0</div>
        </div>
        <div style="background:var(--surface-variant,var(--bg));border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
          <div style="font-size:0.8rem;color:var(--muted);">Total Days</div>
          <div style="font-size:1.7rem;font-weight:700;" id="res-total-days">0</div>
        </div>
        <div style="background:var(--surface-variant,var(--bg));border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
          <div style="font-size:0.8rem;color:var(--muted);">Total Hours</div>
          <div style="font-size:1.5rem;font-weight:700;" id="res-hours">0</div>
        </div>
        <div style="background:var(--surface-variant,var(--bg));border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
          <div style="font-size:0.8rem;color:var(--muted);">Total Minutes</div>
          <div style="font-size:1.5rem;font-weight:700;" id="res-minutes">0</div>
        </div>
        <div style="background:var(--surface-variant,var(--bg));border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
          <div style="font-size:0.8rem;color:var(--muted);">Total Seconds</div>
          <div style="font-size:1.5rem;font-weight:700;" id="res-seconds">0</div>
        </div>
      </div>

      <!-- Results: date difference -->
      <div id="ac-results-diff" style="display:none;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;min-width:0;">
        <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
          <div style="font-size:0.8rem;color:var(--muted);">Total Days</div>
          <div style="font-size:1.7rem;font-weight:700;" id="res-diff-days">0</div>
        </div>
        <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
          <div style="font-size:0.8rem;color:var(--muted);">Weeks</div>
          <div style="font-size:1.7rem;font-weight:700;" id="res-weeks">0</div>
        </div>
        <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
          <div style="font-size:0.8rem;color:var(--muted);">Workdays</div>
          <div style="font-size:1.7rem;font-weight:700;color:#10b981;" id="res-workdays">0</div>
        </div>
        <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
          <div style="font-size:0.8rem;color:var(--muted);">Weekend Days</div>
          <div style="font-size:1.7rem;font-weight:700;color:#ef4444;" id="res-weekends">0</div>
        </div>
        <div style="background:var(--surface-variant,var(--bg));border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
          <div style="font-size:0.8rem;color:var(--muted);">Months (approx)</div>
          <div style="font-size:1.5rem;font-weight:700;" id="res-months-diff">0</div>
        </div>
        <div style="background:var(--surface-variant,var(--bg));border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
          <div style="font-size:0.8rem;color:var(--muted);">Years (approx)</div>
          <div style="font-size:1.5rem;font-weight:700;" id="res-years-diff">0</div>
        </div>
      </div>

      <!-- Results: compare -->
      <div id="ac-results-compare" style="display:none;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;">
        <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
          <div style="font-size:0.8rem;color:var(--muted);" id="res-cmp-label-a">Person A</div>
          <div style="font-size:1.6rem;font-weight:700;" id="res-cmp-age-a">0y 0m 0d</div>
        </div>
        <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
          <div style="font-size:0.8rem;color:var(--muted);" id="res-cmp-label-b">Person B</div>
          <div style="font-size:1.6rem;font-weight:700;" id="res-cmp-age-b">0y 0m 0d</div>
        </div>
        <div style="background:var(--surface-variant,var(--bg));border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
          <div style="font-size:0.8rem;color:var(--muted);">Age Difference</div>
          <div style="font-size:1.6rem;font-weight:700;color:#6366f1;" id="res-cmp-diff">0y 0m 0d</div>
        </div>
        <div style="background:var(--surface-variant,var(--bg));border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
          <div style="font-size:0.8rem;color:var(--muted);">Older Person</div>
          <div style="font-size:1.4rem;font-weight:700;" id="res-cmp-older">—</div>
        </div>
        <div style="background:var(--surface-variant,var(--bg));border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
          <div style="font-size:0.8rem;color:var(--muted);">Days Apart</div>
          <div style="font-size:1.6rem;font-weight:700;" id="res-cmp-days-apart">0</div>
        </div>
      </div>

      <!-- Milestones -->
      <section id="ac-milestones" style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;display:none;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 10V3L4 14h7v7l3-3 3 3V10z"/></svg>
          Life Milestones
        </h3>
        <div id="ac-milestone-list" style="display:flex;flex-wrap:wrap;gap:10px;min-width:0;"></div>
      </section>

      <p id="ac-status" style="font-size:0.8rem;color:var(--muted);margin-top:10px;min-height:1.2em;"></p>
      <div style="display:flex;gap:10px;min-width:0;">
        <button id="btn-copy" class="btn-ghost btn-sm">Copy</button>
        <button id="btn-print" class="btn-ghost btn-sm">Print</button>
        <button id="btn-reset" class="btn-ghost btn-sm">Clear</button>
      </div>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#ac-status');
  const milestoneList = q('#ac-milestone-list');
  const milestonesSection = q('#ac-milestones');

  let mode = 'age';

  const setMode = (m) => {
    mode = m;
    [q('#ac-mode-age'), q('#ac-mode-diff'), q('#ac-mode-compare')].forEach((b, i) => {
      const modes = ['age', 'diff', 'compare'];
      b.className = 'btn-outline btn-sm ' + (modes[i] === m ? 'active' : '');
    });
    q('#ac-inputs-age').style.display = m === 'age' ? 'grid' : 'none';
    q('#ac-inputs-diff').style.display = m === 'diff' ? 'grid' : 'none';
    q('#ac-inputs-compare').style.display = m === 'compare' ? 'grid' : 'none';
    q('#ac-results-age').style.display = m === 'age' ? 'grid' : 'none';
    q('#ac-results-diff').style.display = m === 'diff' ? 'grid' : 'none';
    q('#ac-results-compare').style.display = m === 'compare' ? 'grid' : 'none';
    milestonesSection.style.display = m === 'age' ? '' : 'none';
    runAll();
  };

  q('#ac-mode-age').addEventListener('click', () => setMode('age'));
  q('#ac-mode-diff').addEventListener('click', () => setMode('diff'));
  q('#ac-mode-compare').addEventListener('click', () => setMode('compare'));

  q('#ac-mode-age').className = 'btn-outline btn-sm active';

  function parseDate(s) {
    if (!s) return null;
    const parts = s.split('-');
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  }

  function ageFromBirthdate(birth, asOf) {
    const end = asOf || new Date();
    end.setHours(0, 0, 0, 0);
    const start = new Date(birth);
    start.setHours(0, 0, 0, 0);

    if (start > end) {
      return { valid: false, message: 'Birth date cannot be in the future.' };
    }

    let years = end.getFullYear() - start.getFullYear();
    let months = end.getMonth() - start.getMonth();
    let days = end.getDate() - start.getDate();

    if (days < 0) {
      months--;
      const prevMonth = new Date(end.getFullYear(), end.getMonth(), 0);
      days += prevMonth.getDate();
    }
    if (months < 0) {
      years--;
      months += 12;
    }

    const totalDays = Math.floor((end - start) / (1000 * 60 * 60 * 24));
    const totalHours = totalDays * 24;
    const totalMinutes = totalHours * 60;
    const totalSeconds = totalMinutes * 60;

    return {
      valid: true,
      years, months, days,
      totalDays, totalHours, totalMinutes, totalSeconds,
      message: ''
    };
  }

  const ZODIAC = [
    { name: 'Capricorn', start: [12, 22], end: [1, 19] },
    { name: 'Aquarius', start: [1, 20], end: [2, 18] },
    { name: 'Pisces', start: [2, 19], end: [3, 20] },
    { name: 'Aries', start: [3, 21], end: [4, 19] },
    { name: 'Taurus', start: [4, 20], end: [5, 20] },
    { name: 'Gemini', start: [5, 21], end: [6, 20] },
    { name: 'Cancer', start: [6, 21], end: [7, 22] },
    { name: 'Leo', start: [7, 23], end: [8, 22] },
    { name: 'Virgo', start: [8, 23], end: [9, 22] },
    { name: 'Libra', start: [9, 23], end: [10, 22] },
    { name: 'Scorpio', start: [10, 23], end: [11, 21] },
    { name: 'Sagittarius', start: [11, 22], end: [12, 21] }
  ];

  function zodiacSign(month, day) {
    for (const z of ZODIAC) {
      const [sm, sd] = z.start;
      const [em, ed] = z.end;
      if (sm === em) {
        if (month === sm && day >= sd && day <= ed) return z.name;
      } else {
        if ((month === sm && day >= sd) || (month === em && day <= ed)) return z.name;
      }
    }
    return '—';
  }

  function dayName(date) {
    return ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][date.getDay()];
  }

  function daysUntilNextBirthday(birth) {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const bMonth = birth.getMonth();
    const bDay = birth.getDate();
    const next = new Date(now.getFullYear(), bMonth, bDay);
    if (next < now) next.setFullYear(now.getFullYear() + 1);
    return Math.floor((next - now) / (1000 * 60 * 60 * 24));
  }

  function countWorkdays(from, to, excludeWeekends) {
    let totalDays = 0, workdays = 0, weekends = 0;
    const d = new Date(from);
    d.setHours(0, 0, 0, 0);
    const end = new Date(to);
    end.setHours(0, 0, 0, 0);
    while (d <= end) {
      totalDays++;
      const day = d.getDay();
      if (day === 0 || day === 6) {
        weekends++;
      } else {
        workdays++;
      }
      d.setDate(d.getDate() + 1);
    }
    return { totalDays, workdays: excludeWeekends ? workdays : totalDays, weekends: excludeWeekends ? weekends : 0 };
  }

  function dateDiff(from, to, excludeWeekends) {
    const start = new Date(from);
    start.setHours(0, 0, 0, 0);
    const end = new Date(to);
    end.setHours(0, 0, 0, 0);

    if (start > end) {
      return { valid: false, message: 'From date cannot be after To date.' };
    }

    const totalDays = Math.floor((end - start) / (1000 * 60 * 60 * 24));
    const weeks = Math.floor(totalDays / 7);
    const monthsApprox = Math.floor(totalDays / 30.4375);
    const yearsApprox = Math.floor(totalDays / 365.25);

    const wd = countWorkdays(from, to, excludeWeekends);

    return {
      valid: true,
      totalDays, weeks, monthsApprox, yearsApprox,
      workdays: wd.workdays, weekends: wd.weekends,
      message: ''
    };
  }

  // Life milestones: notable seconds/days counts
  const MILESTONES = [
    { label: '1,000 days', seconds: 1000 * 86400 },
    { label: '10,000 days', seconds: 10000 * 86400 },
    { label: '1 billion seconds', seconds: 1000000000 },
    { label: '10 billion seconds', seconds: 10000000000 },
    { label: '100,000 days', seconds: 100000 * 86400 },
    { label: '1 million minutes', seconds: 1000000 * 60 },
  ];

  function milestonesFor(totalSeconds) {
    const out = [];
    for (const m of MILESTONES) {
      const left = m.seconds - totalSeconds;
      out.push({ label: m.label, target: m.seconds, left: left > 0 ? left : 0, reached: left <= 0 });
    }
    return out;
  }

  function renderMilestoneChip(label, daysLeft, reached) {
    const chip = document.createElement('div');
    chip.style.cssText = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:8px 10px;min-width:0;display:flex;flex-direction:column;gap:4px;';
    const name = document.createElement('div');
    name.textContent = label;
    name.style.cssText = 'font-size:0.78rem;color:var(--muted);min-width:0;';
    const val = document.createElement('div');
    val.textContent = reached ? 'Reached!' : daysLeft + ' days to go';
    val.style.cssText = 'font-size:1.1rem;font-weight:700;min-width:0;color:' + (reached ? '#10b981' : 'var(--text)');
    chip.appendChild(name);
    chip.appendChild(val);
    return chip;
  }

  function renderAgeResult(r, birthDate, asOfDate) {
    q('#res-years').textContent = r.years;
    q('#res-months').textContent = r.months;
    q('#res-days').textContent = r.days;
    q('#res-total-days').textContent = r.totalDays.toLocaleString();
    q('#res-hours').textContent = r.totalHours.toLocaleString();
    q('#res-minutes').textContent = r.totalMinutes.toLocaleString();
    q('#res-seconds').textContent = r.totalSeconds.toLocaleString();

    const daysUntil = daysUntilNextBirthday(birthDate);
    const bornDay = dayName(birthDate);
    const zodiac = zodiacSign(birthDate.getMonth() + 1, birthDate.getDate());

    const asOfLabel = asOfDate ? ' as of ' + asOfDate.toISOString().split('T')[0] : '';
    status.style.color = 'var(--badge-text, #065f46)';
    status.textContent =
      r.years + ' years, ' + r.months + ' months, ' + r.days + ' days old' + asOfLabel +
      '. Total: ' + r.totalDays.toLocaleString() + ' days (' + r.totalHours.toLocaleString() + ' hours). ' +
      daysUntil + ' days until next birthday.';

    // Milestones
    milestoneList.replaceChildren();
    for (const m of milestonesFor(r.totalSeconds)) {
      milestoneList.appendChild(renderMilestoneChip(m.label, Math.ceil(m.left / 86400), m.reached));
    }
    milestonesSection.style.display = '';
  }

  function renderDiffResult(r, excludeWeekends) {
    q('#res-diff-days').textContent = r.totalDays.toLocaleString();
    q('#res-weeks').textContent = r.weeks.toLocaleString();
    q(resWorkdaysId()).textContent = r.workdays.toLocaleString();
    q(resWeekendsId()).textContent = r.weekends.toLocaleString();
    q('#res-months-diff').textContent = r.monthsApprox.toLocaleString();
    q('#res-years-diff').textContent = r.yearsApprox.toLocaleString();
    status.style.color = 'var(--badge-text, #065f46)';
    status.textContent =
      r.totalDays.toLocaleString() + ' days between the two dates · ' +
      r.workdays.toLocaleString() + ' workday' + (r.workdays !== 1 ? 's' : '') + (excludeWeekends ? '' : ' (incl. weekends)') +
      ' · ' + r.weeks.toLocaleString() + ' weeks.';
  }

  function resWorkdaysId() { return '#res-workdays'; }
  function resWeekendsId() { return '#res-weekends'; }

  function formatAge(years, months, days) {
    return years + 'y ' + months + 'm ' + days + 'd';
  }

  function renderCompareResult(a, b) {
    q('#res-cmp-label-a').textContent = q('#ac-name-a').value || 'Person A';
    q('#res-cmp-label-b').textContent = q('#ac-name-b').value || 'Person B';
    q('#res-cmp-age-a').textContent = formatAge(a.years, a.months, a.days);
    q('#res-cmp-age-b').textContent = formatAge(b.years, b.months, b.days);
    const older = a.totalDays >= b.totalDays ? 'A' : 'B';
    const younger = older === 'A' ? 'B' : 'A';
    const diffDays = Math.abs(a.totalDays - b.totalDays);
    const diffYears = Math.floor(diffDays / 365.25);
    const rem = diffDays - diffYears * 365.25;
    const diffMonths = Math.floor(rem / 30.4375);
    const diffDaysRem = Math.floor(rem - diffMonths * 30.4375);
    q('#res-cmp-diff').textContent = formatAge(diffYears, diffMonths, diffDaysRem);
    q('#res-cmp-older').textContent = q('#ac-name-' + older.toLowerCase()).value || ('Person ' + older);
    q('#res-cmp-days-apart').textContent = diffDays.toLocaleString();
    status.style.color = 'var(--badge-text, #065f46)';
    status.textContent =
      (q('#ac-name-a').value || 'Person A') + ' is ' + formatAge(a.years, a.months, a.days) + ' old · ' +
      (q('#ac-name-b').value || 'Person B') + ' is ' + formatAge(b.years, b.months, b.days) + ' old · ' +
      'Person ' + older + ' is older by ' + diffDays.toLocaleString() + ' days.';
  }

  function runAll() {
    if (mode === 'age') {
      const birth = q('#ac-birthdate').value;
      const asOf = q('#ac-asof').value;
      if (!birth) {
        clearResults();
        status.style.color = '#ef4444';
        status.textContent = 'Please select a birth date.';
        milestonesSection.style.display = 'none';
        return;
      }
      const birthDate = parseDate(birth);
      const asOfDate = asOf ? parseDate(asOf) : undefined;
      const result = ageFromBirthdate(birthDate, asOfDate);
      if (!result.valid) {
        clearResults();
        status.style.color = '#ef4444';
        status.textContent = result.message;
        milestonesSection.style.display = 'none';
        return;
      }
      renderAgeResult(result, birthDate, asOfDate);
    } else if (mode === 'diff') {
      const from = q('#ac-from').value;
      const to = q('#ac-to').value;
      const excludeWeekends = q('#ac-exclude-weekends').checked;
      if (!from || !to) {
        clearResults();
        status.style.color = '#ef4444';
        status.textContent = 'Please select both dates.';
        milestonesSection.style.display = 'none';
        return;
      }
      const result = dateDiff(from, to, excludeWeekends);
      if (!result.valid) {
        clearResults();
        status.style.color = '#ef4444';
        status.textContent = result.message;
        milestonesSection.style.display = 'none';
        return;
      }
      renderDiffResult(result, excludeWeekends);
      milestonesSection.style.display = 'none';
    } else {
      const aBirth = q('#ac-birthdate-a').value;
      const bBirth = q('#ac-birthdate-b').value;
      if (!aBirth || !bBirth) {
        clearResults();
        status.style.color = '#ef4444';
        status.textContent = 'Please enter both birthdates.';
        milestonesSection.style.display = 'none';
        return;
      }
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const a = ageFromBirthdate(parseDate(aBirth), today);
      const b = ageFromBirthdate(parseDate(bBirth), today);
      if (!a.valid || !b.valid) {
        clearResults();
        status.style.color = '#ef4444';
        status.textContent = 'Please enter valid birthdates.';
        milestonesSection.style.display = 'none';
        return;
      }
      renderCompareResult(a, b);
      milestonesSection.style.display = 'none';
    }
  }

  function clearResults() {
    [q('#res-years'), q('#res-months'), q('#res-days'), q('#res-total-days'),
     q('#res-hours'), q('#res-minutes'), q('#res-seconds'),
     q('#res-diff-days'), q('#res-weeks'), q(resWorkdaysId()), q(resWeekendsId()),
     q('#res-months-diff'), q('#res-years-diff'),
     q('#res-cmp-age-a'), q('#res-cmp-age-b'), q('#res-cmp-diff'), q('#res-cmp-older'), q('#res-cmp-days-apart')]
      .forEach(el => { if (el) el.textContent = '--'; });
  }

  const dateInputs = container.querySelectorAll('input[type="date"], input[type="text"], input[type="checkbox"]');
  dateInputs.forEach(inp => {
    inp.addEventListener('input', runAll);
    inp.addEventListener('change', runAll);
  });

  q('#btn-copy').addEventListener('click', () => {
    let txt = '';
    if (mode === 'age') {
      txt = 'Age: ' + q('#res-years').textContent + 'y ' + q('#res-months').textContent + 'm ' + q('#res-days').textContent + 'd · ' +
        'Total: ' + q('#res-total-days').textContent + ' days · ' + q('#res-hours').textContent + ' hours · ' +
        q('#res-minutes').textContent + ' minutes · ' + q('#res-seconds').textContent + ' seconds.';
    } else if (mode === 'diff') {
      txt = 'Date Difference: ' + q('#res-diff-days').textContent + ' days · ' +
        q('#res-workdays').textContent + ' workdays · ' + q('#res-weekends').textContent + ' weekend days · ' +
        q('#res-weeks').textContent + ' weeks.';
    } else {
      txt = 'Age Comparison: ' + q('#res-cmp-label-a').textContent + ' = ' + q('#res-cmp-age-a').textContent + ' · ' +
        q('#res-cmp-label-b').textContent + ' = ' + q('#res-cmp-age-b').textContent + ' · ' +
        'Difference: ' + q('#res-cmp-diff').textContent + ' (' + q('#res-cmp-older').textContent + ' older).';
    }
    navigator.clipboard.writeText(txt).then(() => {
      status.style.color = 'var(--badge-text, #065f46)';
      status.textContent = 'Result copied to clipboard.';
    });
  });

  q('#btn-print').addEventListener('click', () => {
    window.print();
  });

  q('#btn-reset').addEventListener('click', () => {
    q('#ac-birthdate').value = '';
    q('#ac-asof').value = '';
    q('#ac-from').value = '';
    q('#ac-to').value = '';
    q('#ac-exclude-weekends').checked = false;
    q('#ac-name-a').value = 'Person A';
    q('#ac-name-b').value = 'Person B';
    q('#ac-birthdate-a').value = '';
    q('#ac-birthdate-b').value = '';
    clearResults();
    status.textContent = '';
    milestonesSection.style.display = 'none';
    runAll();
  });

  runAll();
}
