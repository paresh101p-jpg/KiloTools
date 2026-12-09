/*
 * Cron Expression Generator & Explainer — 100% client-side.
 * Builds, validates, and explains 5-field cron expressions with
 * interactive presets, human-readable summary, and next 5 run times.
 * Nothing ever leaves the browser.
 */

const PRESETS = [
  { label: 'Every Minute', expr: '* * * * *' },
  { label: 'Every 5 Minutes', expr: '*/5 * * * *' },
  { label: 'Hourly', expr: '0 * * * *' },
  { label: 'Daily at Midnight', expr: '0 0 * * *' },
  { label: 'Daily at 9:00 AM', expr: '0 9 * * *' },
  { label: 'Weekdays 9:00 AM', expr: '0 9 * * 1-5' },
  { label: 'Weekly (Sunday)', expr: '0 0 * * 0' },
  { label: 'Monthly (1st)', expr: '0 0 1 * *' }
];

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function parseField(part, min, max) {
  if (!part || !part.trim()) return null;
  const set = new Set();
  for (const seg of part.split(',')) {
    const s = seg.trim();
    if (!s) return null;
    if (s === '*') {
      for (let i = min; i <= max; i++) set.add(i);
      continue;
    }
    const stepMatch = s.match(/^(\*|\d+-\d+|\d+)\/(\d+)$/);
    if (stepMatch) {
      const step = parseInt(stepMatch[2], 10);
      if (step <= 0) return null;
      let start = min, end = max;
      if (stepMatch[1] !== '*') {
        if (stepMatch[1].includes('-')) {
          const [a, b] = stepMatch[1].split('-').map(Number);
          start = a; end = b;
        } else {
          start = parseInt(stepMatch[1], 10);
        }
      }
      if (start < min || end > max || start > end) return null;
      for (let i = start; i <= end; i += step) set.add(i);
      continue;
    }
    const rangeMatch = s.match(/^(\d+)-(\d+)$/);
    if (rangeMatch) {
      const a = parseInt(rangeMatch[1], 10);
      const b = parseInt(rangeMatch[2], 10);
      if (a < min || b > max || a > b) return null;
      for (let i = a; i <= b; i++) set.add(i);
      continue;
    }
    if (/^\d+$/.test(s)) {
      const v = parseInt(s, 10);
      if (v < min || v > max) return null;
      set.add(v);
      continue;
    }
    return null;
  }
  return set.size ? set : null;
}

function describeCron(fields) {
  const [min, hour, dom, mon, dow] = fields;
  const parts = [];
  if (min === '*' && hour === '*') parts.push('Every minute');
  else if (min.startsWith('*/') && hour === '*') parts.push(`Every ${min.slice(2)} minutes`);
  else if (min === '0' && hour === '*') parts.push('Every hour, on the hour');
  else if (min.startsWith('*/')) parts.push(`Every ${min.slice(2)} minutes past hour ${hour}`);
  else parts.push(`At ${hour === '*' ? 'every hour' : hour.padStart(2, '0')}:${min === '*' ? '*' : min.padStart(2, '0')}`);

  if (dom !== '*') parts.push(`on day ${dom} of the month`);
  if (mon !== '*') parts.push(`in month ${MONTHS[Number(mon)] || mon}`);
  if (dow !== '*') {
    if (dow === '1-5') parts.push('on weekdays (Mon–Fri)');
    else if (dow === '0,6' || dow === '6,0') parts.push('on weekends');
    else parts.push(`on ${DAYS[Number(dow)] || `weekday ${dow}`}`);
  }
  return parts.join(', ') + '.';
}

function getNextRuns(expr, count = 5) {
  const parts = expr.trim().split(/\s+/);
  if (parts.length !== 5) return { error: 'Cron expression must have exactly 5 space-separated fields.' };
  const mins = parseField(parts[0], 0, 59);
  const hours = parseField(parts[1], 0, 23);
  const doms = parseField(parts[2], 1, 31);
  const mons = parseField(parts[3], 1, 12);
  const dows = parseField(parts[4], 0, 6);
  if (!mins || !hours || !doms || !mons || !dows) {
    return { error: 'Invalid cron syntax. Check field ranges: min(0-59) hour(0-23) day(1-31) month(1-12) weekday(0-6).' };
  }

  const runs = [];
  const d = new Date();
  d.setSeconds(0, 0);
  d.setMinutes(d.getMinutes() + 1);

  let guard = 0;
  while (runs.length < count && guard < 525600) {
    guard++;
    if (
      mons.has(d.getMonth() + 1) &&
      doms.has(d.getDate()) &&
      dows.has(d.getDay()) &&
      hours.has(d.getHours()) &&
      mins.has(d.getMinutes())
    ) {
      runs.push(new Date(d.getTime()));
    }
    d.setMinutes(d.getMinutes() + 1);
  }
  return { runs, summary: describeCron(parts) };
}

export function mount(container) {
  container.textContent = '';

  const wrap = document.createElement('div');
  wrap.className = 'tool-shell';
  wrap.style.cssText = 'width:100%;max-width:860px;margin:0 auto;display:flex;flex-direction:column;gap:16px;min-width:0;';

  // Expression input row
  const exprRow = document.createElement('div');
  exprRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;width:100%;';

  const exprInput = document.createElement('input');
  exprInput.type = 'text';
  exprInput.className = 'tool-input';
  exprInput.value = '*/5 * * * *';
  exprInput.placeholder = '* * * * *';
  exprInput.style.cssText = 'flex:1;min-width:200px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:18px;font-weight:700;letter-spacing:2px;text-align:center;padding:12px;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn-primary';
  copyBtn.textContent = 'Copy Expression';
  copyBtn.style.cssText = 'padding:12px 18px;font-weight:600;border-radius:8px;cursor:pointer;';

  exprRow.append(exprInput, copyBtn);

  // Summary box
  const summaryBox = document.createElement('div');
  summaryBox.style.cssText = 'padding:14px 16px;border-radius:10px;border:1px solid var(--border, #e2e8f0);font-size:15px;font-weight:600;';

  // 5-field editor
  const fieldsGrid = document.createElement('div');
  fieldsGrid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;width:100%;';
  const fieldNames = ['Minute (0-59)', 'Hour (0-23)', 'Day (1-31)', 'Month (1-12)', 'Weekday (0-6)'];
  const fieldInputs = fieldNames.map((label, idx) => {
    const box = document.createElement('div');
    box.style.cssText = 'display:flex;flex-direction:column;gap:4px;min-width:0;';
    const lbl = document.createElement('label');
    lbl.textContent = label;
    lbl.style.cssText = 'font-size:12px;font-weight:600;opacity:0.8;';
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.className = 'tool-input';
    inp.style.cssText = 'width:100%;box-sizing:border-box;font-family:monospace;text-align:center;font-weight:600;';
    inp.addEventListener('input', () => {
      const vals = fieldInputs.map(f => f.value.trim() || '*');
      exprInput.value = vals.join(' ');
      render();
    });
    box.append(lbl, inp);
    fieldsGrid.appendChild(box);
    return inp;
  });

  // Presets
  const presetsWrap = document.createElement('div');
  presetsWrap.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;';
  const presetsLbl = document.createElement('span');
  presetsLbl.textContent = 'Presets:';
  presetsLbl.style.cssText = 'font-size:13px;font-weight:600;opacity:0.8;';
  presetsWrap.appendChild(presetsLbl);

  PRESETS.forEach(p => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn-secondary';
    b.textContent = p.label;
    b.style.cssText = 'padding:6px 10px;font-size:12px;border-radius:6px;cursor:pointer;';
    b.addEventListener('click', () => {
      exprInput.value = p.expr;
      syncFields();
      render();
    });
    presetsWrap.appendChild(b);
  });

  // Next 5 runs
  const runsBox = document.createElement('div');
  runsBox.style.cssText = 'display:flex;flex-direction:column;gap:6px;padding:14px 16px;border-radius:10px;border:1px solid var(--border, #e2e8f0);';
  const runsTitle = document.createElement('div');
  runsTitle.textContent = 'Next 5 Scheduled Runs (Local Time)';
  runsTitle.style.cssText = 'font-size:13px;font-weight:700;opacity:0.85;';
  const runsList = document.createElement('ul');
  runsList.style.cssText = 'margin:0;padding-left:18px;display:flex;flex-direction:column;gap:4px;font-family:monospace;font-size:13px;';
  runsBox.append(runsTitle, runsList);

  const syncFields = () => {
    const parts = exprInput.value.trim().split(/\s+/);
    fieldInputs.forEach((inp, i) => {
      inp.value = parts[i] || '*';
    });
  };

  const render = () => {
    const res = getNextRuns(exprInput.value, 5);
    runsList.textContent = '';
    if (res.error) {
      summaryBox.textContent = res.error;
      summaryBox.style.color = '#dc2626';
      return;
    }
    summaryBox.style.color = '';
    summaryBox.textContent = res.summary;
    res.runs.forEach(d => {
      const li = document.createElement('li');
      li.textContent = d.toLocaleString();
      runsList.appendChild(li);
    });
  };

  exprInput.addEventListener('input', () => {
    syncFields();
    render();
  });

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(exprInput.value.trim());
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy Expression'; }, 1500);
    } catch {
      exprInput.select();
    }
  });

  syncFields();
  render();

  wrap.append(exprRow, summaryBox, fieldsGrid, presetsWrap, runsBox);
  container.appendChild(wrap);

  if (window.MayaShare && typeof window.MayaShare.attach === 'function') {
    window.MayaShare.attach(wrap, { slug: 'cron-expression-generator', title: 'Cron Expression Generator & Explainer' });
  }
}
