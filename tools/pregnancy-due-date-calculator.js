/*
 * Pregnancy Due Date Calculator — 100% client-side.
 * Estimated due date from LMP (last period), conception date or IVF transfer date,
 * with weeks and days along, days remaining, trimester date ranges and weekly milestones.
 * Naegele's rule. No uploads, no sign-up, runs locally.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

const DAY = 24 * 60 * 60 * 1000;
const TRI1_DAYS = 97;   // end of week 13 + 6 days
const TRI2_DAYS = 195;  // end of week 27 + 6 days
const TOTAL_DAYS = 280;

const MILESTONES = [
  { w: 4, label: 'Pregnancy typically confirmed (missed period)' },
  { w: 8, label: 'First prenatal visit; heartbeat often detectable' },
  { w: 12, label: 'End of first trimester; screening window' },
  { w: 16, label: 'Gender may be visible on ultrasound' },
  { w: 20, label: 'Anatomy scan — the halfway mark' },
  { w: 24, label: 'Viability milestone' },
  { w: 28, label: 'Third trimester begins' },
  { w: 32, label: 'Baby often settles lower; checkups get frequent' },
  { w: 36, label: 'Early-term approaches; group B strep screening' },
  { w: 40, label: 'Estimated due date' },
];

export function mount(container) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const defaultDate = isoDate(today);

  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;">Pregnancy Details</h3>
          <button type="button" id="pdd-today" style="padding:7px 14px;border-radius:8px;border:1px solid var(--accent,#6366f1);background:var(--accent,#6366f1);color:#fff;font-size:0.85rem;cursor:pointer;">Use today</button>
        </div>
        <label style="font-size:0.85rem;display:block;margin-bottom:6px;">
          Calculate from
          <select id="pdd-basis" style="${selectStyle}">
            <option value="lmp">First day of last period (LMP)</option>
            <option value="conception">Conception date</option>
            <option value="ivf">IVF embryo transfer</option>
          </select>
        </label>
        <div id="pdd-date-wrap" style="display:grid;grid-template-columns:1fr;gap:12px;">
          <label style="font-size:0.85rem;">Date
            <input id="pdd-date" type="date" value="${defaultDate}" style="${inputStyle}">
          </label>
        </div>
        <div id="pdd-ivf-wrap" style="display:none;grid-template-columns:1fr;gap:12px;margin-top:8px;">
          <label style="font-size:0.85rem;">Embryo age at transfer
            <select id="pdd-ivf-age" style="${selectStyle}">
              <option value="3">3-day embryo (cleavage stage)</option>
              <option value="5">5-day embryo (blastocyst)</option>
            </select>
          </label>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:16px;margin-bottom:14px;">
          <div style="text-align:center;">
            <div style="font-size:0.8rem;opacity:0.75;text-transform:uppercase;letter-spacing:.06em;">Estimated Due Date</div>
            <div id="pdd-due" style="font-size:2.5rem;font-weight:800;line-height:1;">—</div>
            <div id="pdd-due-day" style="font-size:0.95rem;opacity:0.85;">—</div>
          </div>
          <div style="text-align:center;">
            <div style="font-size:0.8rem;opacity:0.75;text-transform:uppercase;letter-spacing:.06em;">Weeks Along</div>
            <div id="pdd-weeks" style="font-size:2.5rem;font-weight:800;line-height:1;">—</div>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:12px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;opacity:0.75;">Days Remaining</div>
            <div id="pdd-remaining" style="font-size:1.4rem;font-weight:700;margin-top:4px;">—</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;opacity:0.75;">Current Trimester</div>
            <div id="pdd-trimester" style="font-size:1.4rem;font-weight:700;margin-top:4px;">—</div>
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:0.78rem;opacity:0.75;margin-bottom:6px;">
          <span>Pregnancy progress</span>
          <span id="pdd-progress-label">—</span>
        </div>
        <div id="pdd-progress" style="height:10px;border-radius:999px;overflow:hidden;background:var(--border-outer);">
          <div id="pdd-progress-fill" style="height:100%;width:0%;background:var(--accent,#6366f1);transition:width .3s ease;"></div>
        </div>
        <p id="pdd-note" style="margin:0;font-size:0.85rem;color:var(--muted);"></p>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1rem;">Trimester Date Ranges</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;opacity:0.75;text-transform:uppercase;">First trimester</div>
            <div id="pdd-t1" style="font-size:1rem;font-weight:700;margin-top:4px;">—</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;opacity:0.75;text-transform:uppercase;">Second trimester</div>
            <div id="pdd-t2" style="font-size:1rem;font-weight:700;margin-top:4px;">—</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;opacity:0.75;text-transform:uppercase;">Third trimester</div>
            <div id="pdd-t3" style="font-size:1rem;font-weight:700;margin-top:4px;">—</div>
          </div>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1rem;">Week-by-Week Milestones</h3>
        <div id="pdd-milestones" style="display:grid;gap:8px;"></div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:14px;min-width:0;">
        <p style="font-size:0.82rem;color:var(--muted);margin:0 0 10px;">Estimates use Naegele's rule (LMP + 280 days ≈ 40 weeks; conception + 266 days; IVF transfer + 266 days minus embryo age) and assume a 28-day cycle. Only about 4% of babies arrive on the exact due date. This tool is for general information only — not medical advice. Please confirm dates with your healthcare provider.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" id="pdd-print" style="flex:1 1 150px;padding:10px 14px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.85rem;">Print</button>
          <button type="button" id="pdd-reset" style="flex:1 1 150px;padding:10px 14px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.85rem;">Reset</button>
        </div>
      </section>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  const basisEl = $('pdd-basis');
  const dateEl = $('pdd-date');
  const ivfWrap = $('pdd-ivf-wrap');
  const ivfAgeEl = $('pdd-ivf-age');

  function isoDate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${dd}`;
  }

  function fmtDate(d) {
    return d.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
  }

  function fmtShort(d) {
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  function setBasisLabel(basis) {
    const labelEl = dateEl.closest('label');
    if (!labelEl) return;
    const names = { lmp: 'Date', conception: 'Conception date', ivf: 'Transfer date' };
    // Only the first text node of the label is the visible label text.
    labelEl.childNodes[0].textContent = names[basis] + ' ';
  }

  function clearResults() {
    $('pdd-due').textContent = '—';
    $('pdd-due-day').textContent = '—';
    $('pdd-weeks').textContent = '—';
    $('pdd-remaining').textContent = '—';
    $('pdd-trimester').textContent = '—';
    $('pdd-progress-label').textContent = '—';
    $('pdd-progress-fill').style.width = '0%';
    $('pdd-note').textContent = '';
    $('pdd-t1').textContent = '—';
    $('pdd-t2').textContent = '—';
    $('pdd-t3').textContent = '—';
    $('pdd-milestones').innerHTML = '';
  }

  function compute() {
    const basis = basisEl.value;
    const raw = dateEl.value;
    if (!raw) {
      setBasisLabel(basis);
      clearResults();
      return;
    }
    const input = new Date(raw + 'T00:00:00');
    if (isNaN(input.getTime())) {
      clearResults();
      return;
    }

    let offsetDays;   // input -> due date
    let startOffset;  // input -> pregnancy day 0 (conception-equivalent start)
    if (basis === 'lmp') {
      offsetDays = 280;
      startOffset = 0;
    } else if (basis === 'conception') {
      offsetDays = 266;
      startOffset = -14;
    } else {
      offsetDays = 266 - Number(ivfAgeEl.value);
      startOffset = -(14 + Number(ivfAgeEl.value));
    }

    const due = new Date(input.getTime() + offsetDays * DAY);
    const start = new Date(input.getTime() + startOffset * DAY);
    const daysAlong = Math.max(0, (today - start) / DAY);
    const daysRemaining = Math.max(0, Math.round((due - today) / DAY));
    const totalWeeks = Math.floor(daysAlong / 7);
    const extraDays = Math.floor(daysAlong % 7);
    const progressPct = Math.min(100, Math.round((daysAlong / TOTAL_DAYS) * 100));

    let trimester;
    if (daysAlong < TRI1_DAYS + 1) trimester = 1;
    else if (daysAlong < TRI2_DAYS + 1) trimester = 2;
    else trimester = 3;

    const triLabels = { 1: 'Weeks 1–13', 2: 'Weeks 14–27', 3: 'Weeks 28–40+' };

    const triEnd1 = new Date(start.getTime() + TRI1_DAYS * DAY);
    const triEnd2 = new Date(start.getTime() + TRI2_DAYS * DAY);
    const triRanges = [
      `${fmtShort(start)} – ${fmtShort(triEnd1)}`,
      `${fmtShort(new Date(start.getTime() + (TRI1_DAYS + 1) * DAY))} – ${fmtShort(triEnd2)}`,
      `${fmtShort(new Date(start.getTime() + (TRI2_DAYS + 1) * DAY))} – ${fmtShort(due)}`,
    ];

    $('pdd-due').textContent = fmtDate(due);
    $('pdd-due-day').textContent = due.toLocaleDateString('en-US', { weekday: 'long' });
    $('pdd-weeks').textContent = `${totalWeeks}w ${extraDays}d`;
    $('pdd-remaining').textContent = `${daysRemaining} days`;
    $('pdd-trimester').textContent = `Trimester ${trimester} — ${triLabels[trimester]}`;
    $('pdd-progress-label').textContent = `${progressPct}% of 40 weeks`;
    $('pdd-progress-fill').style.width = `${progressPct}%`;

    let note;
    if (trimester === 1) note = 'First trimester: early development and the first prenatal visits.';
    else if (trimester === 2) note = 'Second trimester: the anatomy scan usually happens around week 20.';
    else note = 'Third trimester: final growth and preparation for delivery.';
    $('pdd-note').textContent = note;

    $('pdd-t1').textContent = triRanges[0];
    $('pdd-t2').textContent = triRanges[1];
    $('pdd-t3').textContent = triRanges[2];

    const milestones = $('pdd-milestones');
    milestones.innerHTML = MILESTONES.map((m) => {
      const date = new Date(due.getTime() - (40 - m.w) * 7 * DAY);
      const passed = date < today;
      const status = passed ? 'Passed' : 'Upcoming';
      return `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);${passed ? 'opacity:0.75;' : ''}">
          <div style="display:flex;align-items:center;gap:10px;">
            <span style="font-size:0.8rem;font-weight:700;background:var(--bg);border:1px solid var(--border-outer);color:var(--text);padding:2px 8px;border-radius:6px;">Week ${m.w}</span>
            <span style="font-size:0.85rem;">${fmtShort(date)}</span>
          </div>
          <div style="display:flex;align-items:center;gap:10px;flex:1;justify-content:flex-end;min-width:0;">
            <span style="font-size:0.8rem;opacity:0.7;white-space:nowrap;">${status}</span>
            <span style="font-size:0.82rem;color:var(--muted);flex:1;text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${m.label}</span>
          </div>
        </div>
      `;
    }).join('');
  }

  setBasisLabel(basisEl.value);
  basisEl.addEventListener('change', () => {
    ivfWrap.style.display = basisEl.value === 'ivf' ? 'grid' : 'none';
    setBasisLabel(basisEl.value);
    compute();
  });
  dateEl.addEventListener('input', compute);
  ivfAgeEl.addEventListener('change', compute);
  $('pdd-today').addEventListener('click', () => {
    dateEl.value = defaultDate;
    compute();
  });
  $('pdd-print').addEventListener('click', () => window.print());
  $('pdd-reset').addEventListener('click', () => {
    dateEl.value = defaultDate;
    basisEl.value = 'lmp';
    ivfWrap.style.display = 'none';
    compute();
  });

  compute();
}
