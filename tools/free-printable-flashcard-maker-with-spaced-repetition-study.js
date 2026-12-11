/*
 * Flashcard Maker & Spaced Repetition Study — 100% client-side.
 *
 * Create cards, import a CSV/TSV list, study with a Leitner spaced-repetition
 * scheduler (boxes 1-5 with 0/1/3/7/14-day intervals), and print double-sided
 * A4/US-Letter cards with cut guides. The deck is stored in localStorage on
 * this device only — nothing is uploaded and there is no signup.
 */

const STORAGE_KEY = 'mayaFlashcardsV1';
const MAX_BOX = 5;
const BOX_INTERVALS = { 1: 0, 2: 1, 3: 3, 4: 7, 5: 14 };

const inputStyle =
  'width:100%;padding:9px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;';
const areaStyle =
  'width:100%;min-height:64px;padding:9px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;min-width:0;resize:vertical;font-family:inherit;';
const btnStyle =
  'padding:10px 14px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.88rem;font-weight:600;cursor:pointer;box-sizing:border-box;min-width:0;';
const primaryBtn =
  'padding:10px 14px;border:none;border-radius:8px;background:var(--primary,#6366f1);color:#fff;font-size:0.88rem;font-weight:700;cursor:pointer;box-sizing:border-box;min-width:0;';
const panelStyle =
  'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';

const SEED = [
  ['What is the powerhouse of the cell?', 'Mitochondria'],
  ['H₂O is the chemical formula for…', 'Water'],
  ['What is the capital of France?', 'Paris'],
  ['How many continents are there on Earth?', '7'],
  ['What is 7 × 8?', '56'],
  ['Which is the largest planet in our solar system?', 'Jupiter']
];

function el(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; return e; }

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function addDaysISO(iso, days) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

function uid() {
  return `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

function escHtml(v = '') {
  return String(v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function seedCards() {
  return SEED.map(([front, back]) => ({ id: uid(), front, back, box: 1, due: todayISO() }));
}

function normalizeCard(raw) {
  const box = Math.min(MAX_BOX, Math.max(1, parseInt(raw && raw.box, 10) || 1));
  const due = /^\d{4}-\d{2}-\d{2}$/.test(raw && raw.due) ? raw.due : todayISO();
  return {
    id: (raw && typeof raw.id === 'string' && raw.id) ? raw.id : uid(),
    front: String((raw && raw.front) || '').slice(0, 2000),
    back: String((raw && raw.back) || '').slice(0, 2000),
    box,
    due
  };
}

function loadDeck() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { name: 'My flashcards', cards: seedCards() };
    const parsed = JSON.parse(raw);
    const cards = Array.isArray(parsed.cards) ? parsed.cards.map(normalizeCard) : seedCards();
    return { name: String(parsed.name || 'My flashcards').slice(0, 80), cards };
  } catch (e) {
    return { name: 'My flashcards', cards: seedCards() };
  }
}

function parseBulk(text) {
  const out = [];
  String(text || '').split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    let front = '';
    let back = '';
    if (trimmed.includes('\t')) {
      const parts = trimmed.split('\t');
      front = parts.shift();
      back = parts.join(' ');
    } else if (trimmed.includes('|')) {
      const idx = trimmed.indexOf('|');
      front = trimmed.slice(0, idx);
      back = trimmed.slice(idx + 1);
    } else if (trimmed.includes(';')) {
      const idx = trimmed.indexOf(';');
      front = trimmed.slice(0, idx);
      back = trimmed.slice(idx + 1);
    } else {
      const idx = trimmed.indexOf(',');
      if (idx < 0) return;
      front = trimmed.slice(0, idx);
      back = trimmed.slice(idx + 1);
    }
    front = front.trim().replace(/^["']|["']$/g, '').trim();
    back = back.trim().replace(/^["']|["']$/g, '').trim();
    if (front && back) out.push({ front, back });
  });
  return out;
}

function escapeCsv(v = '') {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function mount(container) {
  container.innerHTML = ''; // static shell only; no user data injected as HTML
  const state = loadDeck();
  const wrap = el('div');
  wrap.style.cssText = 'display:grid;gap:14px;width:100%;min-width:0;';
  container.appendChild(wrap);

  function save() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ name: state.name, cards: state.cards }));
    } catch (e) { /* storage full or blocked: keep working in memory */ }
  }

  /* ---------------- Header + stats ---------------- */
  const head = el('section');
  head.style.cssText = panelStyle;
  const h2 = el('h2');
  h2.textContent = 'Flashcard Maker & Spaced Repetition Study';
  h2.style.cssText = 'margin:0 0 6px;font-size:1.1rem;';
  const desc = el('p');
  desc.textContent = 'Make flashcards, import a CSV list, study with Leitner spaced repetition, and print double-sided cards. Everything stays in your browser.';
  desc.style.cssText = 'margin:0 0 12px;font-size:0.86rem;color:var(--muted);';
  head.appendChild(h2);
  head.appendChild(desc);

  const stats = el('div');
  stats.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;min-width:0;';
  const statTotal = el('span', 'fc-stat-total');
  const statDue = el('span', 'fc-stat-due');
  const statMastered = el('span', 'fc-stat-mastered');
  [statTotal, statDue, statMastered].forEach((s) => {
    s.style.cssText = 'padding:5px 10px;border:1px solid var(--border-outer);border-radius:999px;font-size:0.78rem;color:var(--text);background:var(--bg);';
    stats.appendChild(s);
  });
  head.appendChild(stats);

  const nameRow = el('div');
  nameRow.style.cssText = 'margin-top:12px;min-width:0;';
  const nameLab = el('label');
  nameLab.textContent = 'Deck name';
  nameLab.style.cssText = 'font-size:0.78rem;color:var(--muted);display:block;margin-bottom:4px;';
  const nameIn = el('input');
  nameIn.id = 'fc-deck-name';
  nameIn.type = 'text';
  nameIn.value = state.name;
  nameIn.style.cssText = inputStyle;
  nameIn.addEventListener('input', () => { state.name = nameIn.value.slice(0, 80); save(); });
  nameRow.appendChild(nameLab);
  nameRow.appendChild(nameIn);
  head.appendChild(nameRow);
  wrap.appendChild(head);

  /* ---------------- Tabs ---------------- */
  const tabs = el('div');
  tabs.setAttribute('role', 'tablist');
  tabs.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;min-width:0;';
  const TAB_DEFS = [
    ['cards', '✏️ Cards'],
    ['study', '🧠 Study'],
    ['print', '🖨️ Print']
  ];
  const tabBtns = {};
  TAB_DEFS.forEach(([key, label], i) => {
    const b = el('button');
    b.type = 'button';
    b.dataset.tab = key;
    b.textContent = label;
    b.style.cssText = i === 0 ? primaryBtn : btnStyle;
    b.addEventListener('click', () => showTab(key));
    tabBtns[key] = b;
    tabs.appendChild(b);
  });
  wrap.appendChild(tabs);

  /* ---------------- Cards panel ---------------- */
  const cardsPanel = el('section', 'fc-panel-cards');
  cardsPanel.style.cssText = panelStyle;
  const list = el('div');
  list.style.cssText = 'display:grid;gap:10px;min-width:0;';
  cardsPanel.appendChild(list);

  const addRow = el('div');
  addRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;min-width:0;';
  const addBtn = el('button', 'fc-add');
  addBtn.type = 'button';
  addBtn.textContent = '+ Add card';
  addBtn.style.cssText = primaryBtn;
  addBtn.addEventListener('click', () => {
    state.cards.push({ id: uid(), front: '', back: '', box: 1, due: todayISO() });
    save();
    renderCards();
    renderStats();
    renderStudy();
    renderPreview();
  });
  addRow.appendChild(addBtn);

  const exportBtn = el('button');
  exportBtn.type = 'button';
  exportBtn.textContent = '⬇️ Download CSV';
  exportBtn.style.cssText = btnStyle;
  exportBtn.addEventListener('click', downloadCsv);
  addRow.appendChild(exportBtn);

  const copyBtn = el('button');
  copyBtn.type = 'button';
  copyBtn.textContent = '🔗 Copy deck link';
  copyBtn.style.cssText = btnStyle;
  copyBtn.addEventListener('click', async () => {
    const link = shareLink();
    try {
      await navigator.clipboard.writeText(link);
      copyBtn.textContent = '✅ Deck link copied!';
    } catch (e) {
      copyBtn.textContent = 'Copy failed — use Share';
    }
    setTimeout(() => { copyBtn.textContent = '🔗 Copy deck link'; }, 1800);
  });
  addRow.appendChild(copyBtn);
  cardsPanel.appendChild(addRow);

  const importBox = el('div');
  importBox.style.cssText = 'margin-top:14px;padding-top:12px;border-top:1px solid var(--border);min-width:0;';
  const importLab = el('label');
  importLab.textContent = 'Bulk import — one card per line: front | back (pipe, comma, semicolon or tab separated)';
  importLab.style.cssText = 'font-size:0.8rem;color:var(--muted);display:block;margin-bottom:6px;';
  const importText = el('textarea', 'fc-import-text');
  importText.style.cssText = areaStyle;
  importText.placeholder = 'What is 9 × 6? | 54\nCapital of Japan | Tokyo';
  const importBtn = el('button', 'fc-import');
  importBtn.type = 'button';
  importBtn.textContent = 'Import cards';
  importBtn.style.cssText = `${primaryBtn};margin-top:8px;`;
  const importMsg = el('div', 'fc-import-msg');
  importMsg.style.cssText = 'font-size:0.8rem;color:var(--muted);margin-top:6px;min-height:18px;';
  importBtn.addEventListener('click', () => {
    const parsed = parseBulk(importText.value);
    if (!parsed.length) {
      importMsg.textContent = 'No valid lines found. Use: front | back';
      return;
    }
    parsed.forEach((p) => state.cards.push({ id: uid(), front: p.front, back: p.back, box: 1, due: todayISO() }));
    save();
    importText.value = '';
    importMsg.textContent = `Added ${parsed.length} card${parsed.length === 1 ? '' : 's'} to “${state.name}”.`;
    renderCards(); renderStats(); renderStudy(); renderPreview();
  });
  importBox.appendChild(importLab);
  importBox.appendChild(importText);
  importBox.appendChild(importBtn);
  importBox.appendChild(importMsg);
  cardsPanel.appendChild(importBox);
  wrap.appendChild(cardsPanel);

  /* ---------------- Study panel ---------------- */
  const studyPanel = el('section', 'fc-panel-study');
  studyPanel.style.cssText = panelStyle;
  const studyHead = el('div');
  studyHead.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;min-width:0;';
  const studyTitle = el('h3', 'fc-study-count');
  studyTitle.style.cssText = 'margin:0;font-size:1rem;';
  const cramLab = el('label');
  cramLab.style.cssText = 'display:inline-flex;align-items:center;gap:6px;font-size:0.82rem;color:var(--muted);cursor:pointer;';
  const cramCb = el('input');
  cramCb.type = 'checkbox';
  cramCb.id = 'fc-cram';
  cramCb.style.cssText = 'width:16px;height:16px;accent-color:var(--primary,#6366f1);cursor:pointer;';
  cramCb.addEventListener('change', renderStudy);
  cramLab.appendChild(cramCb);
  const cramTxt = el('span');
  cramTxt.textContent = 'Cram all cards';
  cramLab.appendChild(cramTxt);
  studyHead.appendChild(studyTitle);
  studyHead.appendChild(cramLab);
  studyPanel.appendChild(studyHead);

  const session = el('div', 'fc-session');
  session.style.cssText = 'margin-top:12px;min-width:0;';
  studyPanel.appendChild(session);

  const studyFoot = el('div');
  studyFoot.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;min-width:0;';
  const resetBtn = el('button');
  resetBtn.type = 'button';
  resetBtn.textContent = '↺ Reset all progress';
  resetBtn.style.cssText = btnStyle;
  resetBtn.addEventListener('click', () => {
    const today = todayISO();
    state.cards.forEach((c) => { c.box = 1; c.due = today; });
    save();
    renderAll();
  });
  studyFoot.appendChild(resetBtn);
  studyPanel.appendChild(studyFoot);
  wrap.appendChild(studyPanel);

  /* ---------------- Print panel ---------------- */
  const printPanel = el('section', 'fc-panel-print');
  printPanel.style.cssText = panelStyle;
  const printH3 = el('h3');
  printH3.textContent = 'Print double-sided cards';
  printH3.style.cssText = 'margin:0 0 6px;font-size:1rem;';
  const printNote = el('p');
  printNote.textContent = 'Fronts print on page 1, backs on page 2 mirrored for long-edge duplex. Cut along the dashed lines.';
  printNote.style.cssText = 'margin:0 0 12px;font-size:0.82rem;color:var(--muted);';
  printPanel.appendChild(printH3);
  printPanel.appendChild(printNote);

  const opts = el('div');
  opts.style.cssText = 'display:flex;flex-wrap:wrap;gap:12px;min-width:0;align-items:end;';
  const paperWrap = el('div');
  const paperLab = el('label');
  paperLab.textContent = 'Paper size';
  paperLab.style.cssText = 'font-size:0.78rem;color:var(--muted);display:block;margin-bottom:4px;';
  const paperSel = el('select');
  paperSel.id = 'fc-paper';
  paperSel.style.cssText = inputStyle;
  [['a4', 'A4 (210 × 297 mm)'], ['letter', 'US Letter (8.5 × 11 in)'], ['index', 'Index card 3 × 5 in']].forEach(([v, t]) => {
    const o = el('option'); o.value = v; o.textContent = t; paperSel.appendChild(o);
  });
  paperWrap.appendChild(paperLab);
  paperWrap.appendChild(paperSel);
  opts.appendChild(paperWrap);

  const gridWrap = el('div');
  const gridLab = el('label');
  gridLab.textContent = 'Cards per page';
  gridLab.style.cssText = 'font-size:0.78rem;color:var(--muted);display:block;margin-bottom:4px;';
  const gridSel = el('select');
  gridSel.id = 'fc-grid';
  gridSel.style.cssText = inputStyle;
  [['2x4', '8 per page (2 × 4)'], ['2x5', '10 per page (2 × 5)'], ['3x4', '12 per page (3 × 4)'], ['1x4', '4 per page (1 × 4)']].forEach(([v, t]) => {
    const o = el('option'); o.value = v; o.textContent = t; gridSel.appendChild(o);
  });
  gridWrap.appendChild(gridLab);
  gridWrap.appendChild(gridSel);
  opts.appendChild(gridWrap);

  const printBtn = el('button', 'fc-print');
  printBtn.type = 'button';
  printBtn.textContent = '🖨️ Print / Save as PDF';
  printBtn.style.cssText = primaryBtn;
  printBtn.addEventListener('click', openPrintWindow);
  opts.appendChild(printBtn);
  printPanel.appendChild(opts);

  const previewWrap = el('div', 'fc-sheet');
  previewWrap.style.cssText = 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:14px;min-width:0;';
  printPanel.appendChild(previewWrap);

  const printStatus = el('div', 'fc-print-status');
  printStatus.style.cssText = 'font-size:0.8rem;color:var(--muted);margin-top:8px;min-height:18px;';
  printPanel.appendChild(printStatus);
  wrap.appendChild(printPanel);

  printPanel.style.display = 'none';
  studyPanel.style.display = 'none';

  paperSel.addEventListener('change', () => { renderPreview(); });
  gridSel.addEventListener('change', () => { renderPreview(); });

  /* ---------------- Renderers ---------------- */
  function renderStats() {
    const today = todayISO();
    const due = state.cards.filter((c) => c.due <= today).length;
    const mastered = state.cards.filter((c) => c.box >= MAX_BOX).length;
    statTotal.textContent = `Cards: ${state.cards.length}`;
    statDue.textContent = `Due today: ${due}`;
    statMastered.textContent = `Mastered: ${mastered}`;
  }

  function renderCards() {
    list.innerHTML = '';
    if (!state.cards.length) {
      const empty = el('div');
      empty.textContent = 'No cards yet. Add a card or paste a list to import.';
      empty.style.cssText = 'color:var(--muted);font-size:0.86rem;padding:6px 0;';
      list.appendChild(empty);
      return;
    }
    state.cards.forEach((card, i) => {
      const row = el('div', 'fc-card-row');
      row.style.cssText = 'display:grid;gap:8px;border:1px solid var(--border-outer);border-radius:10px;padding:10px;min-width:0;';
      const top = el('div');
      top.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;min-width:0;';
      const num = el('span');
      num.textContent = `Card ${i + 1} · Box ${card.box} · due ${card.due === todayISO() ? 'today' : card.due}`;
      num.style.cssText = 'font-size:0.75rem;color:var(--muted);min-width:0;overflow-wrap:anywhere;';
      const del = el('button');
      del.type = 'button';
      del.textContent = '✕';
      del.setAttribute('aria-label', `Remove card ${i + 1}`);
      del.style.cssText = 'padding:4px 9px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;font-size:0.78rem;';
      del.addEventListener('click', () => {
        state.cards = state.cards.filter((c) => c.id !== card.id);
        save();
        renderAll();
      });
      top.appendChild(num);
      top.appendChild(del);
      row.appendChild(top);

      const fLab = el('label');
      fLab.textContent = 'Front (question)';
      fLab.style.cssText = 'font-size:0.75rem;color:var(--muted);display:block;';
      const front = el('textarea', 'fc-front');
      front.value = card.front;
      front.style.cssText = areaStyle;
      front.addEventListener('input', () => { card.front = front.value.slice(0, 2000); save(); renderStudy(); renderPreview(); });
      const bLab = el('label');
      bLab.textContent = 'Back (answer)';
      bLab.style.cssText = 'font-size:0.75rem;color:var(--muted);display:block;';
      const back = el('textarea', 'fc-back');
      back.value = card.back;
      back.style.cssText = areaStyle;
      back.addEventListener('input', () => { card.back = back.value.slice(0, 2000); save(); renderStudy(); renderPreview(); });

      row.appendChild(fLab);
      row.appendChild(front);
      row.appendChild(bLab);
      row.appendChild(back);
      list.appendChild(row);
    });
  }

  let revealedId = null;

  function dueQueue() {
    const today = todayISO();
    const pool = cramCb.checked ? state.cards.slice() : state.cards.filter((c) => c.due <= today);
    return pool.sort((a, b) => (a.box - b.box) || a.due.localeCompare(b.due));
  }

  function renderStudy() {
    const today = todayISO();
    const dueCount = state.cards.filter((c) => c.due <= today).length;
    const queue = dueQueue();
    studyTitle.textContent = cramCb.checked
      ? `Cram mode · ${queue.length} card${queue.length === 1 ? '' : 's'} left`
      : `Due today: ${dueCount} · ${state.cards.length} card${state.cards.length === 1 ? '' : 's'} in deck`;
    session.innerHTML = '';

    if (!queue.length) {
      const done = el('div');
      done.style.cssText = 'padding:14px;border:1px dashed var(--border-outer);border-radius:10px;color:var(--muted);font-size:0.88rem;';
      if (!state.cards.length) {
        done.textContent = 'Add some cards first, then come back to study.';
      } else {
        const next = state.cards.slice().sort((a, b) => a.due.localeCompare(b.due))[0];
        done.textContent = `All caught up! Next review: ${next ? next.due : '—'}. Use “Cram all cards” to keep practising.`;
      }
      session.appendChild(done);
      return;
    }

    const card = queue[0];
    const showBack = revealedId === card.id;
    const box = el('div');
    box.className = 'fc-box';
    box.textContent = `Box ${card.box} of ${MAX_BOX}`;
    box.style.cssText = 'font-size:0.76rem;color:var(--muted);margin-bottom:8px;';
    session.appendChild(box);

    const face = el('div', 'fc-session-card');
    face.style.cssText = 'border:1px solid var(--border-outer);border-radius:12px;padding:16px;min-height:110px;display:grid;gap:10px;align-content:start;background:var(--bg);min-width:0;';
    const front = el('div', 'fc-session-front');
    front.textContent = card.front || '(empty front)';
    front.style.cssText = 'font-size:1rem;font-weight:700;white-space:pre-wrap;overflow-wrap:anywhere;';
    face.appendChild(front);

    if (showBack) {
      const back = el('div', 'fc-session-back');
      back.textContent = card.back || '(empty back)';
      back.style.cssText = 'padding-top:10px;border-top:1px dashed var(--border-outer);font-size:0.95rem;white-space:pre-wrap;overflow-wrap:anywhere;';
      face.appendChild(back);
    }
    session.appendChild(face);

    const actions = el('div');
    actions.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;min-width:0;';
    if (!showBack) {
      const show = el('button', 'fc-show-answer');
      show.type = 'button';
      show.textContent = 'Show answer';
      show.style.cssText = primaryBtn;
      show.addEventListener('click', () => { revealedId = card.id; renderStudy(); });
      actions.appendChild(show);
    } else {
      const grade = (label, kind, cls) => {
        const b = el('button', cls);
        b.type = 'button';
        b.textContent = label;
        b.style.cssText = kind === 'good' ? primaryBtn : btnStyle;
        b.addEventListener('click', () => gradeCard(card, kind));
        return b;
      };
      actions.appendChild(grade('Again', 'again', 'fc-grade-again'));
      actions.appendChild(grade('Hard', 'hard', 'fc-grade-hard'));
      actions.appendChild(grade('Good', 'good', 'fc-grade-good'));
      actions.appendChild(grade('Easy', 'easy', 'fc-grade-easy'));
    }
    session.appendChild(actions);
  }

  function gradeCard(card, kind) {
    const today = todayISO();
    if (kind === 'again') card.box = 1;
    else if (kind === 'hard') card.box = Math.max(1, card.box - 1);
    else if (kind === 'good') card.box = Math.min(MAX_BOX, card.box + 1);
    else if (kind === 'easy') card.box = Math.min(MAX_BOX, card.box + 2);
    card.due = addDaysISO(today, BOX_INTERVALS[card.box] || 0);
    save();
    revealedId = null;
    renderStats();
    renderCards();
    renderStudy();
  }

  function gridSpec() {
    const [cols, rows] = String(gridSel.value || '2x4').split('x').map(Number);
    return { cols: Math.max(1, cols || 2), rows: Math.max(1, rows || 4) };
  }

  function chunk(arr, size) {
    const out = [];
    for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
    return out;
  }

  function renderPreview() {
    previewWrap.innerHTML = '';
    const { cols } = gridSpec();
    previewWrap.style.gridTemplateColumns = `repeat(${cols}, minmax(0,1fr))`;
    if (!state.cards.length) {
      const empty = el('div');
      empty.textContent = 'No cards to print yet.';
      empty.style.cssText = 'color:var(--muted);font-size:0.84rem;';
      previewWrap.appendChild(empty);
      return;
    }
    state.cards.slice(0, cols * 2).forEach((card) => {
      const c = el('div', 'fc-sheet-card');
      c.style.cssText = 'border:1px dashed var(--border-outer);border-radius:8px;padding:8px;min-height:70px;display:grid;gap:4px;background:var(--bg);min-width:0;';
      const f = el('div');
      f.textContent = card.front || '—';
      f.style.cssText = 'font-size:0.78rem;font-weight:700;overflow-wrap:anywhere;max-height:46px;overflow:hidden;';
      const sep = el('div');
      sep.textContent = 'front above · back below';
      sep.style.cssText = 'font-size:0.62rem;color:var(--muted);border-top:1px solid var(--border);padding-top:3px;';
      const b = el('div');
      b.textContent = card.back || '—';
      b.style.cssText = 'font-size:0.74rem;color:var(--text);overflow-wrap:anywhere;max-height:40px;overflow:hidden;';
      c.appendChild(f); c.appendChild(sep); c.appendChild(b);
      previewWrap.appendChild(c);
    });
    if (state.cards.length > cols * 2) {
      const more = el('div');
      more.textContent = `+ ${state.cards.length - cols * 2} more cards on the next pages`;
      more.style.cssText = 'grid-column:1 / -1;font-size:0.76rem;color:var(--muted);';
      previewWrap.appendChild(more);
    }
  }

  function buildPrintHtml() {
    const { cols, rows } = gridSpec();
    const perPage = cols * rows;
    const paper = paperSel.value;
    const pageCss = paper === 'letter'
      ? '@page{size:letter;margin:10mm;}'
      : paper === 'index'
        ? '@page{size:5in 3in;margin:4mm;}'
        : '@page{size:A4;margin:10mm;}';
    const pages = chunk(state.cards, perPage);
    const sheetHtml = pages.map((page, idx) => {
      const fronts = page.map((c) => `<div class="card"><div class="txt">${escHtml(c.front)}</div></div>`).join('');
      const backs = page.slice().reverse().map((c) => `<div class="card"><div class="txt">${escHtml(c.back)}</div></div>`).join('');
      return `<div class="sheet"><div class="grid" style="grid-template-columns:repeat(${cols},1fr);">${fronts}</div>`
        + `<div class="pagebreak"></div>`
        + `<div class="grid" style="grid-template-columns:repeat(${cols},1fr);">${backs}</div>`
        + `<div class="label">Page ${idx + 1} of ${pages.length} · fronts (top) then backs (bottom, mirrored for duplex)</div></div>`;
    }).join('');

    return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${escHtml(state.name)} — flashcards</title>
<style>
${pageCss}
*{box-sizing:border-box;}
body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;margin:0;color:#111;background:#fff;}
.sheet{margin-bottom:8mm;}
.grid{display:grid;gap:4mm;}
.card{border:1px dashed #999;border-radius:3mm;min-height:24mm;padding:3mm;display:flex;align-items:center;justify-content:center;page-break-inside:avoid;break-inside:avoid;}
.txt{font-size:11pt;line-height:1.3;text-align:center;overflow-wrap:anywhere;}
.label{font-size:8pt;color:#777;margin-top:2mm;}
.pagebreak{page-break-after:always;break-after:page;height:0;}
@media print{.label{display:none;}}
</style></head><body>${sheetHtml}
<script>window.onload=function(){window.print();};</script>
</body></html>`;
  }

  function openPrintWindow() {
    if (!state.cards.length) {
      printStatus.textContent = 'Add at least one card before printing.';
      return;
    }
    const html = buildPrintHtml();
    const win = window.open('', '_blank');
    if (!win || !win.document) {
      printStatus.textContent = 'Pop-up blocked — allow pop-ups for this site to print.';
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
      printStatus.textContent = 'Print window opened. If nothing appears, use your browser menu → Print.';
      printStatus.appendChild(document.createTextNode(' '));
      const fallback = el('button');
      fallback.type = 'button';
      fallback.textContent = 'Open print dialog again';
      fallback.style.cssText = 'margin-left:8px;padding:4px 8px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.76rem;cursor:pointer;';
      fallback.addEventListener('click', () => {
        try { win.print(); } catch (e) { printStatus.textContent = 'Your browser blocked printing. Use the browser menu → Print.'; }
      });
      printStatus.appendChild(fallback);
    } catch (e) {
      printStatus.textContent = 'Could not open the print window. Use your browser menu → Print.';
    }
  }

  function downloadCsv() {
    const rows = [['front', 'back', 'box', 'due']];
    state.cards.forEach((c) => rows.push([c.front, c.back, String(c.box), c.due]));
    const csv = rows.map((r) => r.map(escapeCsv).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = el('a');
    a.href = url;
    a.download = `${(state.name || 'flashcards').replace(/[^a-z0-9-_ ]/gi, '').trim().replace(/\s+/g, '-').toLowerCase() || 'flashcards'}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ } }, 2000);
  }

  function shareLink() {
    const payload = JSON.stringify({ name: state.name, cards: state.cards.map((c) => ({ f: c.front, b: c.back })) });
    const encoded = btoa(encodeURIComponent(payload));
    return `${location.origin}${location.pathname}#fc=${encoded}`;
  }

  function showTab(key) {
    cardsPanel.style.display = key === 'cards' ? '' : 'none';
    studyPanel.style.display = key === 'study' ? '' : 'none';
    printPanel.style.display = key === 'print' ? '' : 'none';
    Object.entries(tabBtns).forEach(([k, b]) => {
      b.style.cssText = k === key ? primaryBtn : btnStyle;
    });
    if (key === 'print') renderPreview();
    if (key === 'study') renderStudy();
  }

  function renderAll() {
    renderCards();
    renderStats();
    renderStudy();
    renderPreview();
  }

  // Shared deck link (#fc=...) — import once, then keep the deck local.
  try {
    if (location.hash && location.hash.indexOf('#fc=') === 0) {
      const incoming = JSON.parse(decodeURIComponent(atob(location.hash.slice(4))));
      if (incoming && Array.isArray(incoming.cards) && incoming.cards.length) {
        state.name = String(incoming.name || state.name).slice(0, 80);
        state.cards = incoming.cards.map((c) => normalizeCard({ front: c.f, back: c.b, box: 1, due: todayISO() }));
        save();
        nameIn.value = state.name;
        printStatus.textContent = 'Deck imported from the shared link — progress starts fresh on this device.';
        try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ }
      }
    }
  } catch (e) { /* bad link: keep local deck */ }

  renderAll();

  // Optional shared share/embed helper when the host page provides it.
  if (window.MayaShare && typeof window.MayaShare.attach === 'function') {
    try {
      window.MayaShare.attach(wrap, {
        slug: 'free-printable-flashcard-maker-with-spaced-repetition-study',
        title: 'Flashcard Maker & Spaced Repetition Study'
      });
    } catch (e) { /* optional helper */ }
  }
}
