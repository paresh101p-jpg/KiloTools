/*
 * Test Grade Curve Calculator for Teachers — 100% client-side.
 *
 * Paste a class score list (with optional names), choose a curve method
 * (flat add, scale to highest, square-root, target class average) and see the
 * curved score and letter grade for every student, before/after class stats,
 * a method comparison and a printable report. Nothing is uploaded.
 */

const STORAGE_KEY = 'mayaGradeCurveV1';
const METHODS = [
  ['flat', 'Flat curve — add points'],
  ['top', 'Scale to highest score'],
  ['sqrt', 'Square root curve'],
  ['target', 'Curve to target class average']
];
const LETTERS = ['A', 'B', 'C', 'D', 'F'];
const DEFAULT_SEED = 'Ava, 88\nLiam, 92\nNoah, 75\nMia, 60\nEthan, 45';

const inputStyle =
  'width:100%;padding:9px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
const areaStyle =
  'width:100%;min-height:120px;padding:9px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;resize:vertical;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;';
const btnStyle =
  'padding:10px 14px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.88rem;font-weight:600;cursor:pointer;box-sizing:border-box;min-width:0;';
const primaryBtn =
  'padding:10px 14px;border:none;border-radius:8px;background:var(--primary,#6366f1);color:#fff;font-size:0.88rem;font-weight:700;cursor:pointer;box-sizing:border-box;min-width:0;';
const panelStyle =
  'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';

function el(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; return e; }

function round1(n) {
  if (!Number.isFinite(n)) return '0.0';
  return (Math.round(n * 10) / 10).toFixed(1);
}

function median(arr) {
  if (!arr.length) return 0;
  const s = arr.slice().sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

function escapeCsv(v = '') {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function escHtml(v = '') {
  return String(v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parseScores(text, maxPoints) {
  const rows = [];
  const invalid = [];
  String(text || '').split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    let name = '';
    let valuePart = trimmed;
    const parts = trimmed.split(',');
    if (parts.length >= 2) {
      valuePart = parts[parts.length - 1].trim();
      name = parts.slice(0, -1).join(',').trim().slice(0, 60);
    }
    const raw = parseFloat(valuePart.replace(/[^0-9.\-]/g, ''));
    if (!Number.isFinite(raw) || raw < 0 || (maxPoints > 0 && raw > maxPoints)) {
      invalid.push(trimmed.slice(0, 40));
      return;
    }
    rows.push({ name: name || `Student ${rows.length + 1}`, raw });
  });
  return { rows, invalid };
}

function loadState() {
  const fallback = {
    text: DEFAULT_SEED,
    maxPoints: 100,
    method: 'flat',
    points: 5,
    targetAvg: 80,
    cap: true,
    scale: { A: 90, B: 80, C: 70, D: 60 }
  };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    const scale = parsed && parsed.scale ? parsed.scale : fallback.scale;
    return {
      text: typeof parsed.text === 'string' ? parsed.text.slice(0, 20000) : fallback.text,
      maxPoints: Math.max(1, parseFloat(parsed.maxPoints) || 100),
      method: METHODS.some(([k]) => k === parsed.method) ? parsed.method : 'flat',
      points: Number.isFinite(parseFloat(parsed.points)) ? parseFloat(parsed.points) : 5,
      targetAvg: Number.isFinite(parseFloat(parsed.targetAvg)) ? parseFloat(parsed.targetAvg) : 80,
      cap: parsed.cap !== false,
      scale: {
        A: Number.isFinite(parseFloat(scale.A)) ? parseFloat(scale.A) : 90,
        B: Number.isFinite(parseFloat(scale.B)) ? parseFloat(scale.B) : 80,
        C: Number.isFinite(parseFloat(scale.C)) ? parseFloat(scale.C) : 70,
        D: Number.isFinite(parseFloat(scale.D)) ? parseFloat(scale.D) : 60
      }
    };
  } catch (e) {
    return fallback;
  }
}

export function mount(container) {
  container.innerHTML = ''; // static shell only; user data is text, never HTML
  const state = loadState();
  const wrap = el('div');
  wrap.style.cssText = 'display:grid;gap:14px;width:100%;min-width:0;';
  container.appendChild(wrap);

  function save() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) { /* private mode: keep in memory */ }
  }

  /* ---------------- Header ---------------- */
  const head = el('section');
  head.style.cssText = panelStyle;
  const h2 = el('h2');
  h2.textContent = 'Test Grade Curve Calculator for Teachers';
  h2.style.cssText = 'margin:0 0 6px;font-size:1.1rem;';
  const desc = el('p');
  desc.textContent = 'Paste your class scores, pick a curve, and get curved percentages with letter grades for every student — plus before/after class statistics. Nothing is uploaded.';
  desc.style.cssText = 'margin:0 0 4px;font-size:0.86rem;color:var(--muted);';
  head.appendChild(h2);
  head.appendChild(desc);
  wrap.appendChild(head);

  /* ---------------- Scores input ---------------- */
  const inPanel = el('section');
  inPanel.style.cssText = panelStyle;
  const inH3 = el('h3');
  inH3.textContent = '1. Class scores';
  inH3.style.cssText = 'margin:0 0 8px;font-size:0.95rem;';

  const maxRow = el('div');
  maxRow.style.cssText = 'display:grid;grid-template-columns:minmax(120px,180px);gap:8px;margin-bottom:10px;min-width:0;';
  const maxLab = el('label');
  maxLab.textContent = 'Test is out of (max points)';
  maxLab.style.cssText = 'font-size:0.78rem;color:var(--muted);display:block;';
  const maxIn = el('input');
  maxIn.id = 'gcc-max';
  maxIn.type = 'number';
  maxIn.min = '1';
  maxIn.step = '1';
  maxIn.value = String(state.maxPoints);
  maxIn.style.cssText = inputStyle;
  maxRow.appendChild(maxLab);
  maxRow.appendChild(maxIn);

  const scoresLab = el('label');
  scoresLab.textContent = 'One student per line: “Name, score” or just the score (0 to max points)';
  scoresLab.style.cssText = 'font-size:0.78rem;color:var(--muted);display:block;margin-bottom:5px;';
  const scoresIn = el('textarea', 'gcc-scores');
  scoresIn.value = state.text;
  scoresIn.style.cssText = areaStyle;
  scoresIn.placeholder = 'Ava, 45\nLiam, 38\nNoah, 29';
  const parseMsg = el('div', 'gcc-parse-msg');
  parseMsg.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-top:6px;min-height:18px;';

  const inActions = el('div');
  inActions.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;min-width:0;';
  const clearBtn = el('button');
  clearBtn.type = 'button';
  clearBtn.textContent = 'Clear list';
  clearBtn.style.cssText = btnStyle;
  clearBtn.addEventListener('click', () => {
    scoresIn.value = '';
    state.text = '';
    save();
    render();
  });
  const sampleBtn = el('button', 'gcc-sample');
  sampleBtn.type = 'button';
  sampleBtn.textContent = 'Load sample class';
  sampleBtn.style.cssText = btnStyle;
  sampleBtn.addEventListener('click', () => {
    scoresIn.value = DEFAULT_SEED;
    state.text = DEFAULT_SEED;
    save();
    render();
  });
  inActions.appendChild(sampleBtn);
  inActions.appendChild(clearBtn);

  inPanel.appendChild(inH3);
  inPanel.appendChild(maxRow);
  inPanel.appendChild(scoresLab);
  inPanel.appendChild(scoresIn);
  inPanel.appendChild(inActions);
  inPanel.appendChild(parseMsg);
  wrap.appendChild(inPanel);

  /* ---------------- Curve settings ---------------- */
  const setPanel = el('section');
  setPanel.style.cssText = panelStyle;
  const setH3 = el('h3');
  setH3.textContent = '2. Curve method';
  setH3.style.cssText = 'margin:0 0 10px;font-size:0.95rem;';

  const methodLab = el('label');
  methodLab.textContent = 'How should scores be curved?';
  methodLab.style.cssText = 'font-size:0.78rem;color:var(--muted);display:block;margin-bottom:5px;';
  const methodSel = el('select', 'gcc-method');
  methodSel.id = 'gcc-method';
  methodSel.style.cssText = inputStyle;
  METHODS.forEach(([k, label]) => {
    const o = el('option');
    o.value = k;
    o.textContent = label;
    methodSel.appendChild(o);
  });
  methodSel.value = state.method;

  const paramRow = el('div');
  paramRow.style.cssText = 'display:grid;gap:10px;grid-template-columns:minmax(0,1fr) minmax(0,1fr);margin-top:10px;min-width:0;';
  const flatWrap = el('div');
  const flatLab = el('label');
  flatLab.textContent = 'Points to add (flat curve)';
  flatLab.style.cssText = 'font-size:0.78rem;color:var(--muted);display:block;margin-bottom:4px;';
  const pointsIn = el('input', 'gcc-points');
  pointsIn.id = 'gcc-points';
  pointsIn.type = 'number';
  pointsIn.min = '0';
  pointsIn.step = '1';
  pointsIn.value = String(state.points);
  pointsIn.style.cssText = inputStyle;
  flatWrap.appendChild(flatLab);
  flatWrap.appendChild(pointsIn);

  const targetWrap = el('div');
  const targetLab = el('label');
  targetLab.textContent = 'Target class average (%)';
  targetLab.style.cssText = 'font-size:0.78rem;color:var(--muted);display:block;margin-bottom:4px;';
  const targetIn = el('input', 'gcc-target');
  targetIn.id = 'gcc-target';
  targetIn.type = 'number';
  targetIn.min = '0';
  targetIn.max = '100';
  targetIn.step = '1';
  targetIn.value = String(state.targetAvg);
  targetIn.style.cssText = inputStyle;
  targetWrap.appendChild(targetLab);
  targetWrap.appendChild(targetIn);
  paramRow.appendChild(flatWrap);
  paramRow.appendChild(targetWrap);

  const capLab = el('label');
  capLab.style.cssText = 'display:inline-flex;align-items:center;gap:7px;font-size:0.82rem;color:var(--muted);margin-top:10px;cursor:pointer;';
  const capCb = el('input');
  capCb.type = 'checkbox';
  capCb.id = 'gcc-cap';
  capCb.checked = state.cap;
  capCb.style.cssText = 'width:16px;height:16px;accent-color:var(--primary,#6366f1);cursor:pointer;';
  const capTxt = el('span');
  capTxt.textContent = 'Cap curved scores at 100%';
  capLab.appendChild(capCb);
  capLab.appendChild(capTxt);

  const methodNote = el('p', 'gcc-method-note');
  methodNote.style.cssText = 'font-size:0.76rem;color:var(--muted);margin:8px 0 0;';
  setPanel.appendChild(setH3);
  setPanel.appendChild(methodLab);
  setPanel.appendChild(methodSel);
  setPanel.appendChild(paramRow);
  setPanel.appendChild(capLab);
  setPanel.appendChild(methodNote);
  wrap.appendChild(setPanel);

  /* ---------------- Stats ---------------- */
  const statsPanel = el('section');
  statsPanel.style.cssText = panelStyle;
  const statsH3 = el('h3');
  statsH3.textContent = '3. Class statistics';
  statsH3.style.cssText = 'margin:0 0 10px;font-size:0.95rem;';
  const statsWrap = el('div');
  statsWrap.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;min-width:0;';
  statsPanel.appendChild(statsH3);
  statsPanel.appendChild(statsWrap);
  wrap.appendChild(statsPanel);

  /* ---------------- Method comparison ---------------- */
  const cmpPanel = el('section');
  cmpPanel.style.cssText = panelStyle;
  const cmpH3 = el('h3');
  cmpH3.textContent = '4. Compare curve methods';
  cmpH3.style.cssText = 'margin:0 0 6px;font-size:0.95rem;';
  const cmpNote = el('p');
  cmpNote.textContent = 'Same class, same raw scores — see which curve lands closest to the average you want.';
  cmpNote.style.cssText = 'font-size:0.78rem;color:var(--muted);margin:0 0 10px;';
  const cmpTable = el('div', 'gcc-compare');
  cmpTable.style.cssText = 'display:grid;gap:6px;min-width:0;';
  cmpPanel.appendChild(cmpH3);
  cmpPanel.appendChild(cmpNote);
  cmpPanel.appendChild(cmpTable);
  wrap.appendChild(cmpPanel);

  /* ---------------- Results table ---------------- */
  const resPanel = el('section');
  resPanel.style.cssText = panelStyle;
  const resH3 = el('h3');
  resH3.textContent = '5. Curved results';
  resH3.style.cssText = 'margin:0 0 10px;font-size:0.95rem;';
  const tableWrap = el('div');
  tableWrap.style.cssText = 'overflow-x:auto;min-width:0;-webkit-overflow-scrolling:touch;';
  const table = el('table', 'gcc-table');
  table.style.cssText = 'width:100%;border-collapse:collapse;font-size:0.82rem;min-width:430px;';
  tableWrap.appendChild(table);
  resPanel.appendChild(resH3);
  resPanel.appendChild(tableWrap);

  const distWrap = el('div', 'gcc-dist');
  distWrap.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;min-width:0;';
  resPanel.appendChild(distWrap);

  const actions = el('div');
  actions.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;min-width:0;';
  const printBtn = el('button', 'gcc-print');
  printBtn.type = 'button';
  printBtn.textContent = '🖨️ Print report';
  printBtn.style.cssText = primaryBtn;
  printBtn.addEventListener('click', printReport);
  const csvBtn = el('button');
  csvBtn.type = 'button';
  csvBtn.textContent = '⬇️ Download CSV';
  csvBtn.style.cssText = btnStyle;
  csvBtn.addEventListener('click', downloadCsv);
  const shareBtn = el('button', 'gcc-share');
  shareBtn.type = 'button';
  shareBtn.textContent = '🔗 Copy result link';
  shareBtn.style.cssText = btnStyle;
  shareBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(shareLink());
      shareBtn.textContent = '✅ Link copied!';
    } catch (e) {
      shareBtn.textContent = 'Copy failed';
    }
    setTimeout(() => { shareBtn.textContent = '🔗 Copy result link'; }, 1800);
  });
  actions.appendChild(printBtn);
  actions.appendChild(csvBtn);
  actions.appendChild(shareBtn);
  resPanel.appendChild(actions);

  const status = el('div', 'gcc-status');
  status.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-top:8px;min-height:18px;';
  resPanel.appendChild(status);
  wrap.appendChild(resPanel);

  /* ---------------- Letter scale ---------------- */
  const scalePanel = el('section');
  scalePanel.style.cssText = panelStyle;
  const scaleH3 = el('h3');
  scaleH3.textContent = '6. Letter grade scale';
  scaleH3.style.cssText = 'margin:0 0 6px;font-size:0.95rem;';
  const scaleNote = el('p');
  scaleNote.textContent = 'Minimum curved percentage for each letter. Change these if your school uses a different scale.';
  scaleNote.style.cssText = 'font-size:0.78rem;color:var(--muted);margin:0 0 10px;';
  const scaleRow = el('div');
  scaleRow.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(80px,1fr));gap:8px;min-width:0;';
  const scaleInputs = {};
  LETTERS.slice(0, 4).forEach((letter) => {
    const w = el('div');
    const lab = el('label');
    lab.textContent = `${letter} ≥`;
    lab.style.cssText = 'font-size:0.76rem;color:var(--muted);display:block;margin-bottom:4px;';
    const inp = el('input', `gcc-scale-${letter}`);
    inp.type = 'number';
    inp.min = '0';
    inp.max = '100';
    inp.step = '1';
    inp.value = String(state.scale[letter]);
    inp.style.cssText = inputStyle;
    scaleInputs[letter] = inp;
    w.appendChild(lab);
    w.appendChild(inp);
    scaleRow.appendChild(w);
  });
  scalePanel.appendChild(scaleH3);
  scalePanel.appendChild(scaleNote);
  scalePanel.appendChild(scaleRow);
  wrap.appendChild(scalePanel);

  /* ---------------- Compute ---------------- */
  function letterFor(pct) {
    const s = state.scale;
    if (pct >= s.A) return 'A';
    if (pct >= s.B) return 'B';
    if (pct >= s.C) return 'C';
    if (pct >= s.D) return 'D';
    return 'F';
  }

  function curveOne(pct, method, highestPct, avgPct) {
    if (!Number.isFinite(pct)) return 0;
    let out = pct;
    if (method === 'flat') out = pct + (Number.isFinite(state.points) ? state.points : 0);
    else if (method === 'top') out = highestPct > 0 ? (pct * 100) / highestPct : pct;
    else if (method === 'sqrt') out = 10 * Math.sqrt(Math.max(0, pct));
    else if (method === 'target') out = pct + ((Number.isFinite(state.targetAvg) ? state.targetAvg : avgPct) - avgPct);
    if (state.cap) out = Math.min(100, out);
    return Math.max(0, out);
  }

  function compute() {
    const parsed = parseScores(scoresIn.value, state.maxPoints);
    const rows = parsed.rows.map((r) => {
      const pct = (r.raw / state.maxPoints) * 100;
      return { ...r, pct };
    });
    const pcts = rows.map((r) => r.pct);
    const avg = pcts.length ? pcts.reduce((a, b) => a + b, 0) / pcts.length : 0;
    const highest = pcts.length ? Math.max(...pcts) : 0;
    const med = median(pcts);
    const results = rows.map((r) => {
      const curved = curveOne(r.pct, state.method, highest, avg);
      return { ...r, curved, letter: letterFor(curved) };
    });
    const curvedAvg = results.length ? results.reduce((a, b) => a + b.curved, 0) / results.length : 0;
    const dist = {};
    LETTERS.forEach((l) => { dist[l] = 0; });
    results.forEach((r) => { dist[r.letter] += 1; });
    return { rows, results, invalid: parsed.invalid, avg, curvedAvg, highest, med, dist };
  }

  /* ---------------- Renderers ---------------- */
  function renderStats(c) {
    statsWrap.innerHTML = '';
    const chips = [
      ['Students', String(c.rows.length)],
      ['Mean before', `${round1(c.avg)}%`],
      ['Mean after', `${round1(c.curvedAvg)}%`],
      ['Median before', `${round1(c.med)}%`],
      ['Highest raw', `${round1(c.highest)}%`]
    ];
    chips.forEach(([label, value], i) => {
      const chip = el('div');
      chip.className = i === 2 ? 'gcc-mean-after' : (i === 1 ? 'gcc-mean-before' : (i === 3 ? 'gcc-median-before' : 'gcc-chip'));
      chip.style.cssText = 'padding:7px 11px;border:1px solid var(--border-outer);border-radius:9px;background:var(--bg);min-width:0;';
      const l = el('div');
      l.textContent = label;
      l.style.cssText = 'font-size:0.7rem;color:var(--muted);';
      const v = el('div');
      v.textContent = value;
      v.style.cssText = 'font-size:0.95rem;font-weight:700;';
      chip.appendChild(l);
      chip.appendChild(v);
      statsWrap.appendChild(chip);
    });
    parseMsg.textContent = c.rows.length
      ? `${c.rows.length} score${c.rows.length === 1 ? '' : 's'} read${c.invalid.length ? ` · skipped ${c.invalid.length} invalid line${c.invalid.length === 1 ? '' : 's'}` : ''}.`
      : 'No valid scores yet — paste one score per line.';
  }

  function renderCompare(c) {
    cmpTable.innerHTML = '';
    if (!c.rows.length) {
      const empty = el('div');
      empty.textContent = 'Add scores to compare curve methods.';
      empty.style.cssText = 'font-size:0.8rem;color:var(--muted);';
      cmpTable.appendChild(empty);
      return;
    }
    const head = el('div');
    head.style.cssText = 'display:grid;grid-template-columns:minmax(0,1.6fr) minmax(60px,0.7fr) minmax(60px,0.7fr);gap:6px;font-size:0.72rem;color:var(--muted);padding:0 2px;';
    ['Method', 'Avg after', 'High after'].forEach((t) => {
      const h = el('div');
      h.textContent = t;
      head.appendChild(h);
    });
    cmpTable.appendChild(head);
    METHODS.forEach(([key, label]) => {
      const after = c.rows.length
        ? c.rows.reduce((sum, r) => sum + curveOne(r.pct, key, c.highest, c.avg), 0) / c.rows.length
        : 0;
      const high = c.rows.length
        ? Math.max(...c.rows.map((r) => curveOne(r.pct, key, c.highest, c.avg)))
        : 0;
      const row = el('div');
      const active = key === state.method;
      row.style.cssText = `display:grid;grid-template-columns:minmax(0,1.6fr) minmax(60px,0.7fr) minmax(60px,0.7fr);gap:6px;font-size:0.8rem;padding:6px 8px;border:1px solid ${active ? 'var(--primary,#6366f1)' : 'var(--border-outer)'};border-radius:8px;background:var(--bg);align-items:center;min-width:0;`;
      const m = el('div');
      m.textContent = label;
      m.style.cssText = 'font-weight:600;overflow-wrap:anywhere;';
      const a = el('div');
      a.textContent = `${round1(after)}%`;
      const h2 = el('div');
      h2.textContent = `${round1(high)}%`;
      row.appendChild(m);
      row.appendChild(a);
      row.appendChild(h2);
      cmpTable.appendChild(row);
    });
  }

  function renderTable(c) {
    table.innerHTML = '';
    const thead = el('thead');
    const hr = el('tr');
    ['#', 'Student', 'Raw', 'Raw %', 'Curved %', 'Grade'].forEach((t, i) => {
      const th = el('th');
      th.textContent = t;
      th.style.cssText = `text-align:${i >= 2 ? 'right' : 'left'};padding:7px 8px;border-bottom:2px solid var(--border-outer);font-size:0.76rem;color:var(--muted);white-space:nowrap;`;
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    table.appendChild(thead);

    const tbody = el('tbody');
    if (!c.results.length) {
      const tr = el('tr');
      const td = el('td');
      td.colSpan = 6;
      td.textContent = 'No scores to show yet.';
      td.style.cssText = 'padding:12px 8px;color:var(--muted);font-size:0.82rem;';
      tr.appendChild(td);
      tbody.appendChild(tr);
    }
    c.results.forEach((r, i) => {
      const tr = el('tr', 'gcc-row');
      tr.style.cssText = i % 2 ? 'background:var(--bg);' : '';
      const cells = [
        String(i + 1),
        r.name,
        String(r.raw),
        `${round1(r.pct)}%`
      ];
      cells.forEach((text, idx) => {
        const td = el('td');
        td.textContent = text;
        td.style.cssText = `padding:7px 8px;border-bottom:1px solid var(--border);${idx >= 2 ? 'text-align:right;' : ''}${idx === 1 ? 'overflow-wrap:anywhere;max-width:190px;' : ''}`;
        tr.appendChild(td);
      });
      const curvedTd = el('td', 'gcc-new');
      curvedTd.textContent = `${round1(r.curved)}%`;
      curvedTd.style.cssText = 'padding:7px 8px;border-bottom:1px solid var(--border);text-align:right;font-weight:700;';
      tr.appendChild(curvedTd);
      const gradeTd = el('td', `gcc-grade gcc-grade-${r.letter}`);
      gradeTd.textContent = r.letter;
      gradeTd.style.cssText = 'padding:7px 8px;border-bottom:1px solid var(--border);text-align:right;font-weight:700;';
      tr.appendChild(gradeTd);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
  }

  function renderDist(c) {
    distWrap.innerHTML = '';
    LETTERS.forEach((letter) => {
      const chip = el('span', `gcc-dist-${letter}`);
      chip.textContent = `${letter}: ${c.dist[letter]}`;
      chip.style.cssText = 'padding:5px 10px;border:1px solid var(--border-outer);border-radius:999px;font-size:0.78rem;background:var(--bg);';
      distWrap.appendChild(chip);
    });
  }

  function render() {
    const c = compute();
    renderStats(c);
    renderCompare(c);
    renderTable(c);
    renderDist(c);
    const needsParam = state.method === 'flat' || state.method === 'target';
    paramRow.style.display = needsParam ? '' : 'none';
    flatWrap.style.display = state.method === 'flat' ? '' : 'none';
    targetWrap.style.display = state.method === 'target' ? '' : 'none';
    methodNote.textContent = state.method === 'flat'
      ? `Adds ${round1(state.points)} percentage points to every student.`
      : state.method === 'top'
        ? 'Scales the class so the highest raw percentage becomes 100%.'
        : state.method === 'sqrt'
          ? 'Square root curve: 10 × √(raw %). Helps low scores more than high scores.'
          : `Shifts the whole class so the average becomes ${round1(state.targetAvg)}%.`;
  }

  /* ---------------- Actions ---------------- */
  function downloadCsv() {
    const c = compute();
    const rows = [['student', 'raw_points', 'raw_percent', 'curved_percent', 'letter_grade']];
    c.results.forEach((r) => rows.push([r.name, String(r.raw), round1(r.pct), round1(r.curved), r.letter]));
    const csv = rows.map((r) => r.map(escapeCsv).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = el('a');
    a.href = url;
    a.download = 'curved-grades.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ } }, 2000);
    status.textContent = 'CSV downloaded with raw and curved scores.';
  }

  function shareLink() {
    const payload = JSON.stringify({
      t: scoresIn.value,
      m: state.maxPoints,
      k: state.method,
      p: state.points,
      g: state.targetAvg,
      c: state.cap,
      s: state.scale
    });
    return `${location.origin}${location.pathname}#gcc=${btoa(encodeURIComponent(payload))}`;
  }

  function printReport() {
    const c = compute();
    if (!c.results.length) {
      status.textContent = 'Add at least one score before printing.';
      return;
    }
    const rows = c.results.map((r, i) => `<tr><td>${i + 1}</td><td>${escHtml(r.name)}</td><td>${r.raw}</td><td>${round1(r.pct)}%</td><td>${round1(r.curved)}%</td><td>${r.letter}</td></tr>`).join('');
    const methodLabel = (METHODS.find(([k]) => k === state.method) || [, ''])[1];
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Curved grades report</title>
<style>
@page{size:A4;margin:12mm;}
body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111;margin:0;}
h1{font-size:16pt;margin:0 0 4pt;}
p.meta{font-size:9pt;color:#555;margin:0 0 10pt;}
table{width:100%;border-collapse:collapse;font-size:9.5pt;}
th,td{border:1px solid #bbb;padding:4pt 6pt;text-align:left;}
th{background:#f0f0f0;}
td:nth-child(3),td:nth-child(4),td:nth-child(5),td:nth-child(6),th:nth-child(3),th:nth-child(4),th:nth-child(5),th:nth-child(6){text-align:right;}
.summary{display:flex;gap:14pt;font-size:9.5pt;margin:0 0 10pt;}
</style></head><body>
<h1>Test grade curve report</h1>
<p class="meta">Method: ${escHtml(methodLabel)} · Test out of ${state.maxPoints} · Cap at 100: ${state.cap ? 'yes' : 'no'} · Printed ${new Date().toLocaleDateString()}</p>
<div class="summary"><span>Students: ${c.rows.length}</span><span>Mean before: ${round1(c.avg)}%</span><span>Mean after: ${round1(c.curvedAvg)}%</span><span>Median before: ${round1(c.med)}%</span></div>
<table><thead><tr><th>#</th><th>Student</th><th>Raw</th><th>Raw %</th><th>Curved %</th><th>Grade</th></tr></thead><tbody>${rows}</tbody></table>
<p class="meta" style="margin-top:10pt;">Generated locally in the browser at toolsmaya.com — nothing was uploaded.</p>
<script>window.onload=function(){window.print();};</script>
</body></html>`;
    const win = window.open('', '_blank');
    if (!win || !win.document) {
      status.textContent = 'Pop-up blocked — allow pop-ups to print the report.';
      return;
    }
    try {
      const doc = win.document;
      if (typeof doc.write === 'function') {
        doc.open();
        doc.write(html);
        doc.close();
      } else {
        doc.documentElement.innerHTML = html;
      }
      try { win.focus(); } catch (e) { /* ignore */ }
      status.textContent = 'Print window opened. If nothing appears, use your browser menu → Print.';
      const again = el('button');
      again.type = 'button';
      again.textContent = 'Open print dialog again';
      again.style.cssText = 'margin-left:8px;padding:4px 8px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.76rem;cursor:pointer;';
      again.addEventListener('click', () => { try { win.print(); } catch (e) { status.textContent = 'Your browser blocked printing. Use the browser menu → Print.'; } });
      status.appendChild(again);
    } catch (e) {
      status.textContent = 'Could not open the print window. Use your browser menu → Print.';
    }
  }

  /* ---------------- Events ---------------- */
  scoresIn.addEventListener('input', () => { state.text = scoresIn.value; save(); render(); });
  maxIn.addEventListener('input', () => {
    const v = Math.max(1, parseFloat(maxIn.value) || 1);
    state.maxPoints = v;
    save();
    render();
  });
  methodSel.addEventListener('change', () => {
    state.method = methodSel.value;
    save();
    render();
  });
  pointsIn.addEventListener('input', () => {
    state.points = Number.isFinite(parseFloat(pointsIn.value)) ? parseFloat(pointsIn.value) : 0;
    save();
    render();
  });
  targetIn.addEventListener('input', () => {
    state.targetAvg = Number.isFinite(parseFloat(targetIn.value)) ? parseFloat(targetIn.value) : 0;
    save();
    render();
  });
  capCb.addEventListener('change', () => { state.cap = capCb.checked; save(); render(); });
  Object.entries(scaleInputs).forEach(([letter, inp]) => {
    inp.addEventListener('input', () => {
      const v = Number.isFinite(parseFloat(inp.value)) ? parseFloat(inp.value) : 0;
      state.scale[letter] = v;
      save();
      render();
    });
  });

  /* ---------------- Shared link ---------------- */
  try {
    if (location.hash && location.hash.indexOf('#gcc=') === 0) {
      const incoming = JSON.parse(decodeURIComponent(atob(location.hash.slice(5))));
      if (incoming && typeof incoming.t === 'string') {
        scoresIn.value = incoming.t.slice(0, 20000);
        state.text = scoresIn.value;
        state.maxPoints = Math.max(1, parseFloat(incoming.m) || 100);
        state.method = METHODS.some(([k]) => k === incoming.k) ? incoming.k : state.method;
        state.points = Number.isFinite(parseFloat(incoming.p)) ? parseFloat(incoming.p) : state.points;
        state.targetAvg = Number.isFinite(parseFloat(incoming.g)) ? parseFloat(incoming.g) : state.targetAvg;
        state.cap = incoming.c !== false;
        if (incoming.s) {
          LETTERS.slice(0, 4).forEach((l) => {
            if (Number.isFinite(parseFloat(incoming.s[l]))) state.scale[l] = parseFloat(incoming.s[l]);
          });
        }
        maxIn.value = String(state.maxPoints);
        methodSel.value = state.method;
        pointsIn.value = String(state.points);
        targetIn.value = String(state.targetAvg);
        capCb.checked = state.cap;
        Object.entries(scaleInputs).forEach(([l, inp]) => { inp.value = String(state.scale[l]); });
        save();
        status.textContent = 'Settings loaded from the shared link.';
        try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ }
      }
    }
  } catch (e) { /* invalid link: keep local state */ }

  render();

  if (window.MayaShare && typeof window.MayaShare.attach === 'function') {
    try {
      window.MayaShare.attach(wrap, {
        slug: 'test-grade-curve-calculator-for-teachers',
        title: 'Test Grade Curve Calculator for Teachers'
      });
    } catch (e) { /* optional helper */ }
  }
}
