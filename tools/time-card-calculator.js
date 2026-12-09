/**
 * Time Card Calculator — 100% client-side.
 * Weekly timesheet with clock-in/out, breaks, overnight shifts, overtime split,
 * weekly totals, CSV export and print. No uploads, no sign-up.
 */

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function el(tag, css, text) {
  const node = document.createElement(tag);
  if (css) node.style.cssText = css;
  if (text !== undefined) node.textContent = text;
  return node;
}

function parseTime(val) {
  if (!val || typeof val !== 'string') return null;
  const m = val.match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h < 0 || h > 23 || min < 0 || min > 59) return null;
  return h * 60 + min;
}

function fmtHours(minutes) {
  if (!isFinite(minutes) || minutes <= 0) return '0.00';
  return (minutes / 60).toFixed(2);
}

function fmtHM(minutes) {
  if (!isFinite(minutes) || minutes <= 0) return '0h 0m';
  const total = Math.round(minutes);
  const h = Math.floor(total / 60);
  const m = total % 60;
  return h + 'h ' + m + 'm';
}

function escapeCsv(v) {
  const s = String(v == null ? '' : v);
  if (/[",\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
  return s;
}

export function mount(container) {
  container.replaceChildren();

  const state = {
    rows: DAYS.map((day) => ({ day, inTime: '', outTime: '', breakMin: '0' })),
    otThreshold: 40,
    otMultiplier: 1.5,
    hourlyRate: 0,
    roundTo: 'none'
  };

  try {
    const saved = JSON.parse(localStorage.getItem('kt-timecard-settings') || '{}');
    if (saved && typeof saved === 'object') {
      if (Number.isFinite(Number(saved.otThreshold))) state.otThreshold = Number(saved.otThreshold);
      if (Number.isFinite(Number(saved.otMultiplier))) state.otMultiplier = Number(saved.otMultiplier);
      if (Number.isFinite(Number(saved.hourlyRate))) state.hourlyRate = Number(saved.hourlyRate);
      if (typeof saved.roundTo === 'string') state.roundTo = saved.roundTo;
    }
  } catch (_) { /* ignore */ }

  const wrap = el('div', 'display:flex;flex-direction:column;gap:16px;width:100%;min-width:0;box-sizing:border-box;');

  const head = el('div', 'display:flex;flex-direction:column;gap:6px;');
  head.appendChild(el('h3', 'margin:0;font-size:1.1rem;', 'Weekly time card'));
  head.appendChild(el('p', 'margin:0;font-size:0.86rem;color:var(--muted);', 'Enter clock-in and clock-out times for each day. Overnight shifts are supported (a clock-out earlier than clock-in counts as the next day). Break minutes are deducted from the total.'));

  const settings = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;padding:14px;border:1px solid var(--border);border-radius:12px;background:var(--surface);min-width:0;');
  const labelStyle = 'display:block;font-size:0.76rem;font-weight:600;color:var(--muted);margin-bottom:4px;';
  const inputStyle = 'width:100%;padding:9px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.86rem;box-sizing:border-box;';

  function makeNumSetting(label, value, min, max, step, onChange) {
    const g = el('div', 'min-width:0;');
    g.appendChild(el('label', labelStyle, label));
    const inp = el('input', inputStyle);
    inp.type = 'number';
    inp.min = String(min);
    inp.max = String(max);
    inp.step = String(step);
    inp.value = String(value);
    inp.addEventListener('input', () => onChange(inp.value));
    g.appendChild(inp);
    return { group: g, input: inp };
  }

  const otThresh = makeNumSetting('Overtime after (hours/week)', state.otThreshold, 0, 168, 0.5, (v) => {
    const n = Number(v);
    state.otThreshold = Number.isFinite(n) && n >= 0 ? n : 40;
    saveSettings(); recalc();
  });
  const otMult = makeNumSetting('Overtime multiplier', state.otMultiplier, 1, 3, 0.1, (v) => {
    const n = Number(v);
    state.otMultiplier = Number.isFinite(n) && n >= 1 ? n : 1.5;
    saveSettings(); recalc();
  });
  const rate = makeNumSetting('Hourly rate (optional)', state.hourlyRate, 0, 100000, 0.01, (v) => {
    const n = Number(v);
    state.hourlyRate = Number.isFinite(n) && n >= 0 ? n : 0;
    saveSettings(); recalc();
  });

  const roundGroup = el('div', 'min-width:0;');
  roundGroup.appendChild(el('label', labelStyle, 'Round totals to'));
  const roundSelect = el('select', inputStyle);
  [['none', 'No rounding'], ['5', '5 minutes'], ['10', '10 minutes'], ['15', '15 minutes']].forEach(([val, label]) => {
    const o = document.createElement('option');
    o.value = val;
    o.textContent = label;
    roundSelect.appendChild(o);
  });
  roundSelect.value = state.roundTo;
  roundSelect.addEventListener('change', () => { state.roundTo = roundSelect.value; saveSettings(); recalc(); });
  roundGroup.appendChild(roundSelect);

  settings.appendChild(otThresh.group);
  settings.appendChild(otMult.group);
  settings.appendChild(rate.group);
  settings.appendChild(roundGroup);

  const tableWrap = el('div', 'width:100%;overflow:auto;border:1px solid var(--border);border-radius:12px;background:var(--bg);');
  const table = document.createElement('table');
  table.style.cssText = 'width:100%;min-width:640px;border-collapse:collapse;font-size:0.86rem;';
  const thead = document.createElement('thead');
  const headRow = document.createElement('tr');
  ['Day', 'Clock In', 'Clock Out', 'Break (min)', 'Hours', 'Note'].forEach((h) => {
    const th = document.createElement('th');
    th.textContent = h;
    th.style.cssText = 'text-align:left;padding:10px 10px;border-bottom:1px solid var(--border);color:var(--muted);font-weight:700;font-size:0.78rem;white-space:nowrap;';
    headRow.appendChild(th);
  });
  thead.appendChild(headRow);
  table.appendChild(thead);
  const tbody = document.createElement('tbody');
  table.appendChild(tbody);
  tableWrap.appendChild(table);

  const rowRefs = [];

  state.rows.forEach((row, idx) => {
    const tr = document.createElement('tr');
    tr.style.background = idx % 2 === 0 ? 'transparent' : 'var(--surface)';

    const dayTd = document.createElement('td');
    dayTd.textContent = row.day;
    dayTd.style.cssText = 'padding:8px 10px;font-weight:600;white-space:nowrap;';

    function makeTimeCell(prop) {
      const td = document.createElement('td');
      td.style.cssText = 'padding:6px 8px;';
      const inp = el('input', 'width:100%;min-width:110px;padding:8px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.84rem;box-sizing:border-box;');
      inp.type = 'time';
      inp.value = row[prop];
      inp.addEventListener('input', () => { row[prop] = inp.value; recalc(); });
      td.appendChild(inp);
      return { td, inp };
    }

    const inCell = makeTimeCell('inTime');
    const outCell = makeTimeCell('outTime');

    const breakTd = document.createElement('td');
    breakTd.style.cssText = 'padding:6px 8px;';
    const breakInp = el('input', 'width:90px;max-width:100%;padding:8px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.84rem;box-sizing:border-box;');
    breakInp.type = 'number';
    breakInp.min = '0';
    breakInp.max = '1440';
    breakInp.step = '1';
    breakInp.value = row.breakMin;
    breakInp.addEventListener('input', () => { row.breakMin = breakInp.value; recalc(); });
    breakTd.appendChild(breakInp);

    const hoursTd = document.createElement('td');
    hoursTd.style.cssText = 'padding:8px 10px;font-variant-numeric:tabular-nums;white-space:nowrap;font-weight:600;';
    hoursTd.textContent = '0.00';

    const noteTd = document.createElement('td');
    noteTd.style.cssText = 'padding:8px 10px;color:var(--muted);font-size:0.78rem;min-width:120px;';
    noteTd.textContent = '—';

    tr.appendChild(dayTd);
    tr.appendChild(inCell.td);
    tr.appendChild(outCell.td);
    tr.appendChild(breakTd);
    tr.appendChild(hoursTd);
    tr.appendChild(noteTd);
    tbody.appendChild(tr);

    rowRefs.push({ row, hoursTd, noteTd, breakInp, inInp: inCell.inp, outInp: outCell.inp });
  });

  const summary = el('div', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;');
  function makeStat(label) {
    const card = el('div', 'padding:14px;border:1px solid var(--border);border-radius:12px;background:var(--surface);min-width:0;');
    card.appendChild(el('div', 'font-size:0.76rem;color:var(--muted);margin-bottom:4px;font-weight:600;', label));
    const val = el('div', 'font-size:1.25rem;font-weight:800;color:var(--text);font-variant-numeric:tabular-nums;', '0.00');
    card.appendChild(val);
    summary.appendChild(card);
    return val;
  }
  const totalHoursVal = makeStat('Total hours');
  const regularVal = makeStat('Regular hours');
  const overtimeVal = makeStat('Overtime hours');
  const grossVal = makeStat('Gross pay');

  const actions = el('div', 'display:flex;flex-wrap:wrap;gap:8px;');
  const btnStyle = 'padding:9px 14px;border-radius:9px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.85rem;font-weight:600;cursor:pointer;';

  const csvBtn = el('button', btnStyle, 'Download CSV');
  csvBtn.type = 'button';
  csvBtn.addEventListener('click', () => {
    const lines = [['Day', 'Clock In', 'Clock Out', 'Break (min)', 'Hours'].join(',')];
    let totalMin = 0;
    rowRefs.forEach(({ row }) => {
      const mins = computeRowMinutes(row).minutes;
      totalMin += mins;
      lines.push([row.day, row.inTime || '', row.outTime || '', row.breakMin || '0', fmtHours(mins)].map(escapeCsv).join(','));
    });
    lines.push(['TOTAL', '', '', '', fmtHours(totalMin)].map(escapeCsv).join(','));
    if (typeof URL.createObjectURL !== 'function') {
      status.textContent = 'CSV download is not available in this browser.';
      return;
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'time-card.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, 1000);
    status.textContent = 'CSV downloaded.';
  });

  const printBtn = el('button', btnStyle, 'Print');
  printBtn.type = 'button';
  printBtn.addEventListener('click', () => {
    const total = rowRefs.reduce((acc, { row }) => acc + computeRowMinutes(row).minutes, 0);

    // Build the print view entirely from DOM nodes, so no raw HTML is ever written.
    function fillPrintDoc(doc) {
      if (!doc || !doc.body || !doc.head) return false;
      doc.title = 'Time Card';
      const style = doc.createElement('style');
      style.textContent = 'body{font-family:system-ui,sans-serif;padding:24px;color:#111}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ccc;padding:8px;text-align:left}th{background:#f5f5f5}h1{font-size:20px}';
      doc.head.appendChild(style);

      const h1 = doc.createElement('h1');
      h1.textContent = 'Time Card';
      doc.body.appendChild(h1);

      const tbl = doc.createElement('table');
      const thead2 = doc.createElement('thead');
      const headRow2 = doc.createElement('tr');
      ['Day', 'Clock In', 'Clock Out', 'Break (min)', 'Hours'].forEach((label) => {
        const th = doc.createElement('th');
        th.textContent = label;
        headRow2.appendChild(th);
      });
      thead2.appendChild(headRow2);
      tbl.appendChild(thead2);

      const tbody2 = doc.createElement('tbody');
      rowRefs.forEach(({ row }) => {
        const tr = doc.createElement('tr');
        [row.day, row.inTime || '-', row.outTime || '-', row.breakMin || '0', fmtHours(computeRowMinutes(row).minutes)].forEach((val) => {
          const td = doc.createElement('td');
          td.textContent = String(val);
          tr.appendChild(td);
        });
        tbody2.appendChild(tr);
      });
      tbl.appendChild(tbody2);

      const tfoot = doc.createElement('tfoot');
      const totalRow = doc.createElement('tr');
      const totalLabel = doc.createElement('th');
      totalLabel.colSpan = 4;
      totalLabel.textContent = 'Total';
      const totalVal = doc.createElement('th');
      totalVal.textContent = fmtHours(total) + ' (' + fmtHM(total) + ')';
      totalRow.appendChild(totalLabel);
      totalRow.appendChild(totalVal);
      tfoot.appendChild(totalRow);
      tbl.appendChild(tfoot);
      doc.body.appendChild(tbl);

      const note = doc.createElement('p');
      note.style.cssText = 'margin-top:16px;font-size:12px;color:#555';
      note.textContent = 'Generated locally by Tools Maya.';
      doc.body.appendChild(note);
      return true;
    }

    try {
      const w = window.open('', '_blank', 'width=900,height=700');
      if (w && fillPrintDoc(w.document)) {
        w.focus();
        try { w.print(); } catch (_) { /* user can print from the new tab */ }
        status.textContent = 'Print view opened in a new tab.';
        return;
      }
    } catch (_) { /* fall through to the hidden iframe */ }

    try {
      const frame = document.createElement('iframe');
      frame.setAttribute('title', 'Time card print view');
      frame.style.cssText = 'position:fixed;width:0;height:0;border:0;left:-9999px;';
      document.body.appendChild(frame);
      const doc = frame.contentDocument || (frame.contentWindow && frame.contentWindow.document);
      if (fillPrintDoc(doc)) {
        try { if (frame.contentWindow) frame.contentWindow.print(); } catch (_) {}
        status.textContent = 'Print dialog opened.';
      } else {
        status.textContent = 'Printing is not supported in this browser — download the CSV instead.';
      }
      setTimeout(() => { try { frame.remove(); } catch (_) {} }, 8000);
    } catch (_) {
      status.textContent = 'Printing is not supported in this browser — download the CSV instead.';
    }
  });

  const clearBtn = el('button', btnStyle, 'Clear all');
  clearBtn.type = 'button';
  clearBtn.addEventListener('click', () => {
    state.rows.forEach((r) => { r.inTime = ''; r.outTime = ''; r.breakMin = '0'; });
    rowRefs.forEach(({ row, inInp, outInp, breakInp }) => {
      inInp.value = ''; outInp.value = ''; breakInp.value = '0';
    });
    recalc();
    status.textContent = 'All entries cleared.';
  });

  const nowBtn = el('button', btnStyle, 'Fill sample');
  nowBtn.type = 'button';
  nowBtn.addEventListener('click', () => {
    const sample = [
      ['09:00', '17:30', '30'],
      ['09:00', '17:00', '30'],
      ['09:15', '18:00', '45'],
      ['08:45', '17:15', '30'],
      ['09:00', '16:00', '30'],
      ['', '', '0'],
      ['', '', '0']
    ];
    state.rows.forEach((r, i) => { r.inTime = sample[i][0]; r.outTime = sample[i][1]; r.breakMin = sample[i][2]; });
    rowRefs.forEach(({ row, inInp, outInp, breakInp }) => {
      inInp.value = row.inTime; outInp.value = row.outTime; breakInp.value = row.breakMin;
    });
    recalc();
    status.textContent = 'Sample week loaded — edit to match your timesheet.';
  });

  actions.appendChild(csvBtn);
  actions.appendChild(printBtn);
  actions.appendChild(nowBtn);
  actions.appendChild(clearBtn);

  const status = el('p', 'margin:0;font-size:0.82rem;color:var(--muted);min-height:1.2em;', 'Totals update automatically as you type.');
  const privacy = el('p', 'margin:0;font-size:0.78rem;color:var(--muted);', '100% local: timesheet data stays in your browser. No account, no uploads.');

  wrap.appendChild(head);
  wrap.appendChild(settings);
  wrap.appendChild(tableWrap);
  wrap.appendChild(summary);
  wrap.appendChild(actions);
  wrap.appendChild(status);
  wrap.appendChild(privacy);
  container.appendChild(wrap);

  function saveSettings() {
    try {
      localStorage.setItem('kt-timecard-settings', JSON.stringify({
        otThreshold: state.otThreshold,
        otMultiplier: state.otMultiplier,
        hourlyRate: state.hourlyRate,
        roundTo: state.roundTo
      }));
    } catch (_) { /* ignore */ }
  }

  function roundMinutes(mins) {
    const r = Number(state.roundTo);
    if (!r || r <= 0) return mins;
    return Math.round(mins / r) * r;
  }

  function computeRowMinutes(row) {
    const inM = parseTime(row.inTime);
    const outM = parseTime(row.outTime);
    const breakM = Math.max(0, Number(row.breakMin) || 0);
    if (inM === null || outM === null) return { minutes: 0, note: row.inTime || row.outTime ? 'Enter both times' : '—' };
    let diff = outM - inM;
    let overnight = false;
    if (diff < 0) { diff += 24 * 60; overnight = true; }
    diff = Math.max(0, diff - breakM);
    diff = roundMinutes(diff);
    return { minutes: diff, note: overnight ? 'Overnight shift' : (breakM > 0 ? breakM + ' min break' : '—') };
  }

  function recalc() {
    let totalMin = 0;
    rowRefs.forEach(({ row, hoursTd, noteTd }) => {
      const res = computeRowMinutes(row);
      totalMin += res.minutes;
      hoursTd.textContent = fmtHours(res.minutes);
      noteTd.textContent = res.note;
      noteTd.style.color = res.note === 'Enter both times' ? '#b91c1c' : 'var(--muted)';
    });

    const thresholdMin = Math.max(0, Number(state.otThreshold) || 0) * 60;
    const regularMin = Math.min(totalMin, thresholdMin);
    const otMin = Math.max(0, totalMin - thresholdMin);
    const rateVal = Math.max(0, Number(state.hourlyRate) || 0);
    const gross = (regularMin / 60) * rateVal + (otMin / 60) * rateVal * (Number(state.otMultiplier) || 1.5);

    totalHoursVal.textContent = fmtHours(totalMin);
    regularVal.textContent = fmtHours(regularMin);
    overtimeVal.textContent = fmtHours(otMin);
    grossVal.textContent = rateVal > 0 ? ('$' + gross.toFixed(2)) : 'Set rate';

    state._totalHours = Number(fmtHours(totalMin));
    state._overtimeHours = Number(fmtHours(otMin));
    state._gross = rateVal > 0 ? Number(gross.toFixed(2)) : 0;
  }

  if (window.KiloShare && typeof window.KiloShare.mountButtons === 'function') {
    window.KiloShare.mountButtons(actions, () => ({
      otThreshold: state.otThreshold,
      otMultiplier: state.otMultiplier,
      hourlyRate: state.hourlyRate,
      roundTo: state.roundTo,
      totalHours: state._totalHours,
      overtimeHours: state._overtimeHours,
      gross: state._gross
    }));
  }

  recalc();
}
