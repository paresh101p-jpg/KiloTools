/*
 * Age Calculator / Date Difference — 100% client-side.
 * Calculate age from birthdate or difference between two dates.
 * No uploads, no sign-up, everything runs locally in your browser.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

function fmt(n) {
  return String(n).padStart(2, '0');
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
        </div>
        <p style="font-size:0.8rem;color:var(--muted);margin:10px 0 0;">Switch modes to calculate age or days between two dates.</p>
      </section>

      <!-- Inputs -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          Dates
        </h3>
        <div id="ac-inputs-age" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Birth Date</label>
            <input id="ac-birthdate" type="date" max="${maxDate}" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">As Of Date (optional)</label>
            <input id="ac-asof" type="date" max="${maxDate}" style="${inputStyle}" />
          </div>
        </div>
        <div id="ac-inputs-diff" style="display:none;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">From Date</label>
            <input id="ac-from" type="date" max="${maxDate}" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">To Date</label>
            <input id="ac-to" type="date" max="${maxDate}" style="${inputStyle}" />
          </div>
        </div>
      </section>

      <!-- Results -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l3 3 9-9"/></svg>
          Result
        </h3>
        <div id="ac-results-age" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;min-width:0;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Years</div>
            <div style="font-size:1.6rem;font-weight:700;" id="res-years">0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Months</div>
            <div style="font-size:1.6rem;font-weight:700;" id="res-months">0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Days</div>
            <div style="font-size:1.6rem;font-weight:700;" id="res-days">0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Total Days</div>
            <div style="font-size:1.6rem;font-weight:700;" id="res-total-days">0</div>
          </div>
          <div style="background:var(--surface-variant,var(--bg));border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Days Until Next Birthday</div>
            <div style="font-size:1.6rem;font-weight:700;" id="res-birthday-days">0</div>
          </div>
          <div style="background:var(--surface-variant,var(--bg));border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Born On (Day)</div>
            <div style="font-size:1.3rem;font-weight:700;" id="res-born-day">—</div>
          </div>
          <div style="background:var(--surface-variant,var(--bg));border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Zodiac Sign</div>
            <div style="font-size:1.3rem;font-weight:700;" id="res-zodiac">—</div>
          </div>
        </div>
        <div id="ac-results-diff" style="display:none;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;min-width:0;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Total Days</div>
            <div style="font-size:1.6rem;font-weight:700;" id="res-diff-days">0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Weeks</div>
            <div style="font-size:1.6rem;font-weight:700;" id="res-weeks">0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Months (approx)</div>
            <div style="font-size:1.6rem;font-weight:700;" id="res-months-diff">0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Years (approx)</div>
            <div style="font-size:1.6rem;font-weight:700;" id="res-years-diff">0</div>
          </div>
        </div>
        <p id="ac-status" style="font-size:0.8rem;color:var(--muted);margin-top:10px;min-height:1.2em;"></p>
        <div style="display:flex;gap:10px;min-width:0;">
          <button id="btn-copy" class="btn-ghost btn-sm">Copy</button>
          <button id="btn-print" class="btn-ghost btn-sm">Print</button>
          <button id="btn-reset" class="btn-ghost btn-sm">Clear</button>
        </div>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#ac-status');

  let mode = 'age';

  q('#ac-mode-age').addEventListener('click', () => {
    mode = 'age';
    q('#ac-mode-age').className = 'btn-outline btn-sm active';
    q('#ac-mode-diff').className = 'btn-outline btn-sm';
    q('#ac-inputs-age').style.display = 'grid';
    q('#ac-inputs-diff').style.display = 'none';
    q('#ac-results-age').style.display = 'grid';
    q('#ac-results-diff').style.display = 'none';
    runAll();
  });

  q('#ac-mode-diff').addEventListener('click', () => {
    mode = 'diff';
    q('#ac-mode-diff').className = 'btn-outline btn-sm active';
    q('#ac-mode-age').className = 'btn-outline btn-sm';
    q('#ac-inputs-age').style.display = 'none';
    q('#ac-inputs-diff').style.display = 'grid';
    q('#ac-results-age').style.display = 'none';
    q('#ac-results-diff').style.display = 'grid';
    runAll();
  });

  // Set active state on load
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

    return {
      valid: true,
      years, months, days,
      totalDays,
      message: ''
    };
  }

  const ZODIAC = [
    { name: 'Capricorn (मकर)', start: [12, 22], end: [1, 19] },
    { name: 'Aquarius (कुंभ)', start: [1, 20], end: [2, 18] },
    { name: 'Pisces (मीन)', start: [2, 19], end: [3, 20] },
    { name: 'Aries (मेष)', start: [3, 21], end: [4, 19] },
    { name: 'Taurus (वृषभ)', start: [4, 20], end: [5, 20] },
    { name: 'Gemini (मिथुन)', start: [5, 21], end: [6, 20] },
    { name: 'Cancer (कर्क)', start: [6, 21], end: [7, 22] },
    { name: 'Leo (सिंह)', start: [7, 23], end: [8, 22] },
    { name: 'Virgo (कन्या)', start: [8, 23], end: [9, 22] },
    { name: 'Libra (तुला)', start: [9, 23], end: [10, 22] },
    { name: 'Scorpio (वृश्चिक)', start: [10, 23], end: [11, 21] },
    { name: 'Sagittarius (धनु)', start: [11, 22], end: [12, 21] }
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

  function dateDiff(from, to) {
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

    return {
      valid: true,
      totalDays, weeks, monthsApprox, yearsApprox,
      message: ''
    };
  }

  function render(r) {
    q('#ac-status').textContent = r.message || '';
    if (!r.valid) {
      q('#res-years').textContent = '--';
      q('#res-months').textContent = '--';
      q('#res-days').textContent = '--';
      q('#res-total-days').textContent = '--';
      q('#res-diff-days').textContent = '--';
      q('#res-weeks').textContent = '--';
      q('#res-months-diff').textContent = '--';
      q('#res-years-diff').textContent = '--';
      q('#res-birthday-days').textContent = '--';
      q('#res-born-day').textContent = '—';
      q('#res-zodiac').textContent = '—';
      status.style.color = '#ef4444';
      return;
    }
    status.style.color = 'var(--badge-text, #065f46)';
    if (mode === 'age') {
      q('#res-years').textContent = r.years;
      q('#res-months').textContent = r.months;
      q('#res-days').textContent = r.days;
      q('#res-total-days').textContent = r.totalDays.toLocaleString();
      if (r.birthdayInfo) {
        q('#res-birthday-days').textContent = r.birthdayInfo.daysUntil;
        q('#res-born-day').textContent = r.birthdayInfo.dayName;
        q('#res-zodiac').textContent = r.birthdayInfo.zodiac;
        status.textContent = r.years + ' years, ' + r.months + ' months, ' + r.days + ' days old. Total: ' + r.totalDays.toLocaleString() + ' days. ' + r.birthdayInfo.daysUntil + ' days until next birthday.';
      } else {
        q('#res-birthday-days').textContent = '--';
        q('#res-born-day').textContent = '—';
        q('#res-zodiac').textContent = '—';
        status.textContent = r.years + ' years, ' + r.months + ' months, ' + r.days + ' days old. Total: ' + r.totalDays.toLocaleString() + ' days.';
      }
    } else {
      q('#res-diff-days').textContent = r.totalDays.toLocaleString();
      q('#res-weeks').textContent = r.weeks.toLocaleString();
      q('#res-months-diff').textContent = r.monthsApprox.toLocaleString();
      q('#res-years-diff').textContent = r.yearsApprox.toLocaleString();
      q('#res-birthday-days').textContent = '--';
      q('#res-born-day').textContent = '—';
      q('#res-zodiac').textContent = '—';
      status.textContent = r.totalDays.toLocaleString() + ' days between the two dates.';
    }
  }

  function runAll() {
    if (mode === 'age') {
      const birth = q('#ac-birthdate').value;
      const asOf = q('#ac-asof').value;
      if (!birth) {
        render({ valid: false, message: 'Please select a birth date.' });
        return;
      }
      const birthDate = parseDate(birth);
      const result = ageFromBirthdate(birthDate, asOf ? parseDate(asOf) : undefined);
      if (result.valid) {
        result.birthdayInfo = {
          daysUntil: daysUntilNextBirthday(birthDate),
          dayName: dayName(birthDate),
          zodiac: zodiacSign(birthDate.getMonth() + 1, birthDate.getDate())
        };
      }
      render(result);
    } else {
      const from = q('#ac-from').value;
      const to = q('#ac-to').value;
      if (!from || !to) {
        render({ valid: false, message: 'Please select both dates.' });
        return;
      }
      render(dateDiff(from, to));
    }
  }

  const dateInputs = container.querySelectorAll('input[type="date"]');
  dateInputs.forEach(inp => {
    inp.addEventListener('input', runAll);
    inp.addEventListener('change', runAll);
  });

  q('#btn-copy').addEventListener('click', () => {
    const txt = mode === 'age'
      ? 'Age: ' + q('#res-years').textContent + 'y ' + q('#res-months').textContent + 'm ' + q('#res-days').textContent + 'd (' + q('#res-total-days').textContent + ' days)'
      : 'Difference: ' + q('#res-diff-days').textContent + ' days (' + q('#res-weeks').textContent + ' weeks)';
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
    status.textContent = '';
    runAll();
  });

  runAll();
}
