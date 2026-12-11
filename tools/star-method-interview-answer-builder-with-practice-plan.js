/*
 * STAR Method Interview Answer Builder with Practice Plan — 100% client-side.
 *
 * Pick a behavioural interview question (or type your own), fill in Situation,
 * Task, Action and Result, and the tool assembles a speakable answer, estimates
 * how long it takes to say, scores it on structure / detail / impact, and builds
 * a five-question practice plan. Saved answers, practice ticks and the current
 * answer live in localStorage; nothing is uploaded and there is no signup.
 */

const STORAGE_KEY = 'mayaStarAnswersV1';
const WPM = 130;
const MIN_SECTION = 40;

const QUESTION_BANK = [
  ['Teamwork & collaboration', [
    'Tell me about a time you worked with a difficult teammate.',
    'Describe a project you delivered with a team under a tight deadline.',
    'Tell me about a time you had to rely on someone else to finish your work.'
  ]],
  ['Conflict & communication', [
    'Tell me about a disagreement you had with a manager or colleague.',
    'Describe a time you had to explain something complicated to a non-expert.',
    'Tell me about a time you received tough feedback. What did you do?'
  ]],
  ['Leadership & ownership', [
    'Tell me about a time you took ownership of a problem nobody else wanted.',
    'Describe a time you led a project or a group without formal authority.',
    'Tell me about a time you had to make a decision with incomplete information.'
  ]],
  ['Failure & learning', [
    'Tell me about a time you failed. What did you learn?',
    'Describe a mistake you made that affected other people.',
    'Tell me about a goal you did not reach and how you handled it.'
  ]],
  ['Pressure & prioritisation', [
    'Tell me about a time you had too much work and too little time.',
    'Describe a time priorities changed suddenly. How did you adapt?',
    'Tell me about a time you had to say no to an important request.'
  ]],
  ['Customer & impact', [
    'Tell me about a time you improved something for a customer or user.',
    'Describe a time you went beyond what was asked of you.',
    'Tell me about a time you spotted a problem before it reached a customer.'
  ]],
  ['Initiative & innovation', [
    'Tell me about something you started that was not part of your job.',
    'Describe a time you simplified a process that everyone accepted as normal.',
    'Tell me about a time you persuaded people to try a new approach.'
  ]],
  ['Adaptability & change', [
    'Tell me about a time you had to learn a new tool or skill quickly.',
    'Describe a time a plan changed at the last minute.',
    'Tell me about a time you joined a new team and had to earn trust fast.'
  ]]
];

const STRONG_VERBS = [
  'led', 'built', 'wrote', 'launched', 'designed', 'implemented', 'introduced',
  'reduced', 'increased', 'improved', 'trained', 'mapped', 'created', 'managed',
  'delivered', 'negotiated', 'automated', 'migrated', 'coordinated', 'resolved',
  'streamlined', 'cut', 'grew', 'saved', 'raised', 'fixed', 'organised',
  'organized', 'presented', 'analysed', 'analyzed', 'tested', 'deployed',
  'mentored', 'coached', 'planned', 'executed', 'owned', 'drove', 'aligned',
  'prioritised', 'prioritized', 'collaborated', 'persuaded', 'simplified',
  'rebuilt', 'recovered', 'standardised', 'standardized', 'handled', 'shipped'
];

const SAMPLE = {
  s: 'In my last role at a 40-person logistics startup, our support inbox had grown to about 300 tickets a week and customers waited more than two days for a first reply.',
  t: 'I was asked to cut first-response time without hiring anyone, and I owned the project from analysis through rollout.',
  a: 'I mapped the ten most common ticket types, wrote 25 saved replies, and introduced a simple triage rule so urgent delivery issues went to a priority queue. I trained six teammates in two sessions and reviewed the queue every morning for a month.',
  r: 'First-response time dropped from 51 hours to 6 hours in eight weeks, and our satisfaction score rose from 82% to 94%. The saved replies are still used by the team today.'
};

const inputStyle =
  'width:100%;padding:9px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing:border-box;min-width:0;';
const areaStyle =
  'width:100%;min-height:86px;padding:9px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing:border-box;min-width:0;resize:vertical;font-family:inherit;line-height:1.5;';
const btnStyle =
  'padding:9px 13px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.86rem;font-weight:600;cursor:pointer;box-sizing:border-box;min-width:0;';
const primaryBtn =
  'padding:9px 13px;border:none;border-radius:8px;background:var(--primary,#6366f1);color:#fff;font-size:0.86rem;font-weight:700;cursor:pointer;box-sizing:border-box;min-width:0;';
const panelStyle =
  'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';

function el(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; return e; }

function words(text) { return String(text || '').trim().split(/\s+/).filter(Boolean); }

function escHtml(v = '') {
  return String(v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function flatQuestions() {
  const out = [];
  QUESTION_BANK.forEach(([cat, list]) => list.forEach((q) => out.push({ cat, q })));
  return out;
}

function defaultState() {
  const first = flatQuestions()[0];
  return {
    question: first.q,
    s: SAMPLE.s,
    t: SAMPLE.t,
    a: SAMPLE.a,
    r: SAMPLE.r,
    saved: [],
    practiced: [],
    plan: []
  };
}

function loadState() {
  const fallback = defaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const p = JSON.parse(raw);
    const valid = (v) => typeof v === 'string' && v.length <= 4000;
    return {
      question: valid(p.question) && p.question.trim() ? p.question.slice(0, 300) : fallback.question,
      s: valid(p.s) ? p.s : fallback.s,
      t: valid(p.t) ? p.t : fallback.t,
      a: valid(p.a) ? p.a : fallback.a,
      r: valid(p.r) ? p.r : fallback.r,
      saved: Array.isArray(p.saved) ? p.saved.slice(0, 40).filter((x) => x && typeof x === 'object').map((x) => ({
        id: String(x.id || '').slice(0, 40) || `a${Math.random().toString(36).slice(2, 9)}`,
        question: String(x.question || '').slice(0, 300),
        s: String(x.s || '').slice(0, 4000),
        t: String(x.t || '').slice(0, 4000),
        a: String(x.a || '').slice(0, 4000),
        r: String(x.r || '').slice(0, 4000),
        score: Math.min(100, Math.max(0, Number(x.score) || 0))
      })) : [],
      practiced: Array.isArray(p.practiced) ? p.practiced.slice(0, 200).map((q) => String(q).slice(0, 300)) : [],
      plan: Array.isArray(p.plan) ? p.plan.slice(0, 5).map((q) => String(q).slice(0, 300)).filter(Boolean) : []
    };
  } catch (e) {
    return fallback;
  }
}

export function mount(container) {
  container.innerHTML = ''; // static shell only; user text is rendered as text, never HTML
  const state = loadState();
  const wrap = el('div');
  wrap.style.cssText = 'display:grid;gap:14px;width:100%;min-width:0;';
  container.appendChild(wrap);

  function save() {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* private mode: keep in memory */ }
  }

  /* ---------------- Header ---------------- */
  const head = el('section');
  head.style.cssText = panelStyle;
  const h2 = el('h2');
  h2.textContent = 'STAR Method Interview Answer Builder';
  h2.style.cssText = 'margin:0 0 6px;font-size:1.1rem;';
  const desc = el('p');
  desc.textContent = 'Turn rough notes into a structured Situation, Task, Action, Result answer, check how it sounds out loud, and build a five-question practice plan. Everything stays in your browser.';
  desc.style.cssText = 'margin:0 0 12px;font-size:0.86rem;color:var(--muted);';
  head.appendChild(h2);
  head.appendChild(desc);

  const scoreRow = el('div');
  scoreRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;min-width:0;';
  const scoreChip = el('div', 'star-score');
  scoreChip.style.cssText = 'padding:7px 12px;border-radius:10px;background:var(--bg);border:1px solid var(--border-outer);font-size:0.9rem;font-weight:700;min-width:0;';
  const timeChip = el('div', 'star-time');
  timeChip.style.cssText = 'padding:7px 12px;border-radius:10px;background:var(--bg);border:1px solid var(--border-outer);font-size:0.82rem;color:var(--muted);min-width:0;';
  scoreRow.appendChild(scoreChip);
  scoreRow.appendChild(timeChip);
  head.appendChild(scoreRow);

  const bar = el('div');
  bar.style.cssText = 'height:8px;border-radius:999px;background:var(--border);margin-top:10px;overflow:hidden;';
  const barFill = el('div', 'star-score-bar');
  barFill.style.cssText = 'height:100%;width:0%;border-radius:999px;background:var(--primary,#6366f1);transition:width .2s ease;';
  bar.appendChild(barFill);
  head.appendChild(bar);
  wrap.appendChild(head);

  /* ---------------- Question ---------------- */
  const qPanel = el('section');
  qPanel.style.cssText = panelStyle;
  const qH3 = el('h3');
  qH3.textContent = '1. Pick the question';
  qH3.style.cssText = 'margin:0 0 8px;font-size:0.95rem;';
  const qLab = el('label');
  qLab.textContent = 'Behavioural question (or type your own below)';
  qLab.style.cssText = 'font-size:0.78rem;color:var(--muted);display:block;margin-bottom:4px;';
  const qSel = el('select', 'star-question');
  qSel.id = 'star-question';
  qSel.style.cssText = inputStyle;
  QUESTION_BANK.forEach(([cat, list]) => {
    const group = el('optgroup');
    group.label = cat;
    list.forEach((q) => {
      const o = el('option');
      o.value = q;
      o.textContent = q;
      qSel.appendChild(o);
    });
    qSel.appendChild(group);
  });
  const customIn = el('input', 'star-custom');
  customIn.id = 'star-custom';
  customIn.type = 'text';
  customIn.placeholder = 'Or write your own interview question…';
  customIn.style.cssText = `${inputStyle};margin-top:8px;`;
  qSel.value = state.question;
  if (qSel.value !== state.question) {
    const o = el('option');
    o.value = state.question;
    o.textContent = state.question;
    qSel.insertBefore(o, qSel.firstChild);
    qSel.value = state.question;
  }
  customIn.value = state.question && ![...qSel.options].some((o) => o.value === state.question) ? state.question : '';
  qPanel.appendChild(qH3);
  qPanel.appendChild(qLab);
  qPanel.appendChild(qSel);
  qPanel.appendChild(customIn);
  wrap.appendChild(qPanel);

  /* ---------------- STAR form ---------------- */
  const starPanel = el('section');
  starPanel.style.cssText = panelStyle;
  const starH3 = el('h3');
  starH3.textContent = '2. Write the four STAR parts';
  starH3.style.cssText = 'margin:0 0 8px;font-size:0.95rem;';
  starPanel.appendChild(starH3);

  const FIELDS = [
    ['s', 'star-situation', 'Situation — where, when and what was at stake', 'In my last role at…'],
    ['t', 'star-task', 'Task — what you were asked to do or chose to own', 'I was asked to…'],
    ['a', 'star-action', 'Action — the steps you personally took', 'I mapped… I wrote… I trained…'],
    ['r', 'star-result', 'Result — the measurable outcome', 'Response time dropped from… to…']
  ];
  const areaFor = {};
  const countFor = {};
  FIELDS.forEach(([key, id, label, ph]) => {
    const w = el('div');
    w.style.cssText = 'margin-bottom:12px;min-width:0;';
    const top = el('div');
    top.style.cssText = 'display:flex;justify-content:space-between;gap:8px;align-items:baseline;min-width:0;';
    const lab = el('label');
    lab.textContent = label;
    lab.style.cssText = 'font-size:0.78rem;color:var(--muted);display:block;margin-bottom:4px;';
    const count = el('span', `star-count-${key}`);
    count.style.cssText = 'font-size:0.72rem;color:var(--muted);white-space:nowrap;';
    top.appendChild(lab);
    top.appendChild(count);
    const area = el('textarea', id);
    area.id = id;
    area.value = state[key];
    area.placeholder = ph;
    area.style.cssText = areaStyle;
    area.addEventListener('input', () => {
      state[key] = area.value.slice(0, 4000);
      save();
      renderAll();
    });
    w.appendChild(top);
    w.appendChild(area);
    starPanel.appendChild(w);
    areaFor[key] = area;
    countFor[key] = count;
  });
  wrap.appendChild(starPanel);

  /* ---------------- Answer output ---------------- */
  const outPanel = el('section');
  outPanel.style.cssText = panelStyle;
  const outHead = el('div');
  outHead.style.cssText = 'display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:center;min-width:0;';
  const outH3 = el('h3');
  outH3.textContent = '3. Your speakable answer';
  outH3.style.cssText = 'margin:0;font-size:0.95rem;';
  const outActions = el('div');
  outActions.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;min-width:0;';
  const copyBtn = el('button', 'star-copy');
  copyBtn.type = 'button';
  copyBtn.textContent = '📋 Copy';
  copyBtn.style.cssText = btnStyle;
  copyBtn.addEventListener('click', async () => {
    const text = assembled();
    let ok = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch (e) { ok = false; }
    if (!ok) {
      try {
        const ta = el('textarea');
        ta.value = text;
        ta.style.cssText = 'position:fixed;left:-9999px;top:0;';
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand && document.execCommand('copy');
        ta.remove();
      } catch (e) { ok = false; }
    }
    status.textContent = ok ? 'Answer copied — paste it into your notes.' : 'Copy blocked — select the answer text manually.';
  });
  const dlBtn = el('button', 'star-download');
  dlBtn.type = 'button';
  dlBtn.textContent = '⬇️ .txt';
  dlBtn.style.cssText = btnStyle;
  dlBtn.addEventListener('click', downloadTxt);
  const printBtn = el('button', 'star-print');
  printBtn.type = 'button';
  printBtn.textContent = '🖨️ Print';
  printBtn.style.cssText = btnStyle;
  printBtn.addEventListener('click', printAnswer);
  outActions.appendChild(copyBtn);
  outActions.appendChild(dlBtn);
  outActions.appendChild(printBtn);
  outHead.appendChild(outH3);
  outHead.appendChild(outActions);
  outPanel.appendChild(outHead);

  const output = el('div', 'star-output');
  output.style.cssText = 'margin-top:10px;padding:12px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);font-size:0.88rem;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere;min-width:0;';
  outPanel.appendChild(output);

  const saveRow = el('div');
  saveRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;min-width:0;';
  const saveBtn = el('button', 'star-save');
  saveBtn.type = 'button';
  saveBtn.textContent = '💾 Save answer';
  saveBtn.style.cssText = primaryBtn;
  saveBtn.addEventListener('click', () => {
    const current = compute();
    const answer = {
      id: `a${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
      question: state.question,
      s: state.s, t: state.t, a: state.a, r: state.r,
      score: current.score
    };
    state.saved.unshift(answer);
    state.saved = state.saved.slice(0, 40);
    save();
    renderSaved();
    status.textContent = 'Answer saved to this device. Saved answers survive a page reload.';
  });
  const sampleBtn = el('button', 'star-sample');
  sampleBtn.type = 'button';
  sampleBtn.textContent = '✨ Load sample answer';
  sampleBtn.style.cssText = btnStyle;
  sampleBtn.addEventListener('click', () => {
    state.s = SAMPLE.s; state.t = SAMPLE.t; state.a = SAMPLE.a; state.r = SAMPLE.r;
    areaFor.s.value = state.s; areaFor.t.value = state.t; areaFor.a.value = state.a; areaFor.r.value = state.r;
    save();
    renderAll();
    status.textContent = 'Sample answer loaded — rewrite it with your own story.';
  });
  const clearBtn = el('button', 'star-clear');
  clearBtn.type = 'button';
  clearBtn.textContent = 'Clear form';
  clearBtn.style.cssText = btnStyle;
  clearBtn.addEventListener('click', () => {
    state.s = ''; state.t = ''; state.a = ''; state.r = '';
    areaFor.s.value = ''; areaFor.t.value = ''; areaFor.a.value = ''; areaFor.r.value = '';
    save();
    renderAll();
    status.textContent = 'Form cleared. Your saved answers are untouched.';
  });
  saveRow.appendChild(saveBtn);
  saveRow.appendChild(sampleBtn);
  saveRow.appendChild(clearBtn);
  outPanel.appendChild(saveRow);

  const status = el('div', 'star-status');
  status.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-top:8px;min-height:18px;';
  outPanel.appendChild(status);
  wrap.appendChild(outPanel);

  /* ---------------- Tips ---------------- */
  const tipsPanel = el('section');
  tipsPanel.style.cssText = panelStyle;
  const tipsH3 = el('h3');
  tipsH3.textContent = '4. Fixes before you rehearse';
  tipsH3.style.cssText = 'margin:0 0 8px;font-size:0.95rem;';
  const tipsWrap = el('div', 'star-tips');
  tipsWrap.style.cssText = 'display:grid;gap:6px;min-width:0;';
  tipsPanel.appendChild(tipsH3);
  tipsPanel.appendChild(tipsWrap);
  wrap.appendChild(tipsPanel);

  /* ---------------- Saved answers ---------------- */
  const savedPanel = el('section');
  savedPanel.style.cssText = panelStyle;
  const savedHead = el('div');
  savedHead.style.cssText = 'display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:baseline;min-width:0;';
  const savedH3 = el('h3');
  savedH3.textContent = '5. Saved answers';
  savedH3.style.cssText = 'margin:0;font-size:0.95rem;';
  const savedCount = el('span', 'star-save-count');
  savedCount.style.cssText = 'font-size:0.78rem;color:var(--muted);';
  savedHead.appendChild(savedH3);
  savedHead.appendChild(savedCount);
  const savedList = el('div', 'star-saved');
  savedList.style.cssText = 'display:grid;gap:8px;margin-top:10px;min-width:0;';
  savedPanel.appendChild(savedHead);
  savedPanel.appendChild(savedList);
  wrap.appendChild(savedPanel);

  /* ---------------- Practice plan ---------------- */
  const planPanel = el('section');
  planPanel.style.cssText = panelStyle;
  const planHead = el('div');
  planHead.style.cssText = 'display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:baseline;min-width:0;';
  const planH3 = el('h3');
  planH3.textContent = '6. Five-question practice plan';
  planH3.style.cssText = 'margin:0;font-size:0.95rem;';
  const planCount = el('span', 'star-plan-count');
  planCount.style.cssText = 'font-size:0.78rem;color:var(--muted);';
  planHead.appendChild(planH3);
  planHead.appendChild(planCount);
  const planList = el('div', 'star-plan');
  planList.style.cssText = 'display:grid;gap:8px;margin-top:10px;min-width:0;';
  const planFoot = el('div');
  planFoot.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;min-width:0;';
  const planNewBtn = el('button', 'star-plan-new');
  planNewBtn.type = 'button';
  planNewBtn.textContent = '↻ New practice set';
  planNewBtn.style.cssText = btnStyle;
  planNewBtn.addEventListener('click', () => {
    state.plan = buildPlan(true);
    save();
    renderPlan();
    status.textContent = 'New practice set ready — tick questions as you rehearse them.';
  });
  planFoot.appendChild(planNewBtn);
  planPanel.appendChild(planHead);
  planPanel.appendChild(planList);
  planPanel.appendChild(planFoot);
  wrap.appendChild(planPanel);

  /* ---------------- Compute ---------------- */
  function assembled() {
    const q = state.question || '(no question selected)';
    return `Question: ${q}

S — Situation
${state.s.trim() || '(not written yet)'}

T — Task
${state.t.trim() || '(not written yet)'}

A — Action
${state.a.trim() || '(not written yet)'}

R — Result
${state.r.trim() || '(not written yet)'}`;
  }

  function compute() {
    const parts = { s: state.s, t: state.t, a: state.a, r: state.r };
    let score = 0;
    const detail = {};
    Object.entries(parts).forEach(([key, value]) => {
      const ok = value.trim().length >= MIN_SECTION;
      detail[key] = ok;
      if (ok) score += 15;
    });
    const hasNumbers = /\d/.test(state.r);
    if (hasNumbers) score += 15;
    const actionWords = words(state.a).map((w) => w.toLowerCase().replace(/[^a-z]/g, ''));
    const verbHits = STRONG_VERBS.filter((v) => actionWords.includes(v));
    if (verbHits.length >= 2) score += 10;
    const wc = words(assembledTextOnly()).length;
    if (wc >= 80 && wc <= 220) score += 15;
    else if ((wc >= 50 && wc < 80) || (wc > 220 && wc <= 280)) score += 8;
    score = Math.min(100, Math.max(0, score));
    const seconds = Math.round((wc / WPM) * 60);
    return { score, hasNumbers, verbHits, wc, seconds, detail };
  }

  function assembledTextOnly() {
    return [state.s, state.t, state.a, state.r].join(' ');
  }

  function scoreLabel(score) {
    if (score >= 85) return 'Interview ready';
    if (score >= 65) return 'Almost there';
    if (score >= 40) return 'Needs more detail';
    return 'Just starting';
  }

  function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return m > 0 ? `${m} min ${String(s).padStart(2, '0')} s` : `${s} s`;
  }

  /* ---------------- Renderers ---------------- */
  function renderScore() {
    const c = compute();
    scoreChip.textContent = `${c.score} / 100 — ${scoreLabel(c.score)}`;
    barFill.style.width = `${c.score}%`;
    barFill.style.background = c.score >= 85 ? 'var(--success,#10b981)' : c.score >= 65 ? 'var(--primary,#6366f1)' : 'var(--warning,#f59e0b)';
    timeChip.textContent = `~${formatTime(c.seconds)} out loud · ${c.wc} words`;
    return c;
  }

  function renderCounts() {
    [['s', state.s], ['t', state.t], ['a', state.a], ['r', state.r]].forEach(([key, value]) => {
      const n = value.trim().length;
      const node = countFor[key];
      node.textContent = `${n} chars${n >= MIN_SECTION ? ' ✓' : ` · ${MIN_SECTION - n} more`}`;
      node.style.color = n >= MIN_SECTION ? 'var(--success,#10b981)' : 'var(--muted)';
    });
  }

  function renderOutput() {
    output.textContent = assembled();
  }

  function renderTips(c) {
    tipsWrap.innerHTML = '';
    const tips = [];
    [['s', 'Situation'], ['t', 'Task'], ['a', 'Action'], ['r', 'Result']].forEach(([key, name]) => {
      if (!c.detail[key]) tips.push(`Add a full sentence to ${name} — it is the part interviewers listen for.`);
    });
    if (!c.hasNumbers) tips.push('Quantify the Result: hours saved, percent improved, users reached or money earned.');
    if (c.verbHits.length < 2) tips.push('Start Action sentences with strong verbs like led, built, reduced or trained.');
    if (c.wc < 80 && c.wc > 0) tips.push('The answer is short — aim for 120–180 spoken words, about 60–90 seconds.');
    if (c.wc > 220) tips.push('Trim the answer: anything over about two minutes loses the interviewer.');
    if (!tips.length) tips.push('Structure and length look solid. Rehearse out loud twice and keep the numbers handy.');
    tips.forEach((t) => {
      const row = el('div', 'star-tip');
      row.textContent = `• ${t}`;
      row.style.cssText = 'font-size:0.84rem;color:var(--text);line-height:1.5;overflow-wrap:anywhere;';
      tipsWrap.appendChild(row);
    });
  }

  function renderSaved() {
    savedList.innerHTML = '';
    savedCount.textContent = `${state.saved.length} of 40 saved`;
    if (!state.saved.length) {
      const empty = el('div');
      empty.textContent = 'No saved answers yet. Write a STAR answer and press Save.';
      empty.style.cssText = 'font-size:0.84rem;color:var(--muted);';
      savedList.appendChild(empty);
      return;
    }
    state.saved.forEach((answer) => {
      const row = el('div', 'star-saved-row');
      row.style.cssText = 'display:grid;gap:6px;border:1px solid var(--border-outer);border-radius:10px;padding:10px;min-width:0;';
      const top = el('div');
      top.style.cssText = 'display:flex;justify-content:space-between;gap:8px;align-items:baseline;flex-wrap:wrap;min-width:0;';
      const q = el('div');
      q.textContent = answer.question || '(no question)';
      q.style.cssText = 'font-size:0.84rem;font-weight:700;overflow-wrap:anywhere;min-width:0;';
      const sc = el('span');
      sc.textContent = `${answer.score} / 100`;
      sc.style.cssText = 'font-size:0.76rem;color:var(--muted);white-space:nowrap;';
      top.appendChild(q);
      top.appendChild(sc);
      row.appendChild(top);

      const actions = el('div');
      actions.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;min-width:0;';
      const load = el('button');
      load.type = 'button';
      load.textContent = 'Load';
      load.style.cssText = 'padding:5px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.76rem;cursor:pointer;';
      load.addEventListener('click', () => {
        state.question = answer.question;
        state.s = answer.s; state.t = answer.t; state.a = answer.a; state.r = answer.r;
        areaFor.s.value = state.s; areaFor.t.value = state.t; areaFor.a.value = state.a; areaFor.r.value = state.r;
        if (![...qSel.options].some((o) => o.value === state.question)) {
          const o = el('option');
          o.value = state.question;
          o.textContent = state.question;
          qSel.insertBefore(o, qSel.firstChild);
        }
        qSel.value = state.question;
        customIn.value = [...qSel.options].some((o) => o.value === state.question) ? '' : state.question;
        save();
        renderAll();
        status.textContent = 'Saved answer loaded into the form.';
      });
      const del = el('button');
      del.type = 'button';
      del.textContent = 'Delete';
      del.style.cssText = 'padding:5px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.76rem;cursor:pointer;';
      del.addEventListener('click', () => {
        state.saved = state.saved.filter((x) => x.id !== answer.id);
        save();
        renderSaved();
        status.textContent = 'Saved answer deleted.';
      });
      actions.appendChild(load);
      actions.appendChild(del);
      row.appendChild(actions);
      savedList.appendChild(row);
    });
  }

  function buildPlan(force) {
    const all = flatQuestions().map((x) => x.q);
    const currentIndex = all.indexOf(state.question);
    const used = new Set(state.practiced);
    const start = force ? Math.floor(Math.random() * all.length) : Math.max(0, currentIndex + 1);
    const picked = [];
    for (let step = 0; step < all.length && picked.length < 5; step += 1) {
      const q = all[(start + step) % all.length];
      if (q === state.question) continue;
      if (!force && used.has(q)) continue;
      if (!picked.includes(q)) picked.push(q);
    }
    if (picked.length < 5) {
      all.forEach((q) => { if (picked.length < 5 && q !== state.question && !picked.includes(q)) picked.push(q); });
    }
    return picked.slice(0, 5);
  }

  function renderPlan() {
    if (!state.plan.length) state.plan = buildPlan(false);
    planList.innerHTML = '';
    const done = state.plan.filter((q) => state.practiced.includes(q)).length;
    planCount.textContent = `${done} of ${state.plan.length} practised`;
    state.plan.forEach((q, i) => {
      const practiced = state.practiced.includes(q);
      const row = el('div', 'star-plan-item');
      row.style.cssText = `display:grid;gap:6px;border:1px solid ${practiced ? 'var(--success,#10b981)' : 'var(--border-outer)'};border-radius:10px;padding:10px;background:var(--bg);min-width:0;`;
      const text = el('div');
      text.textContent = `${i + 1}. ${q}`;
      text.style.cssText = 'font-size:0.84rem;line-height:1.5;overflow-wrap:anywhere;';
      const actions = el('div');
      actions.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;min-width:0;';
      const use = el('button');
      use.type = 'button';
      use.textContent = 'Use this question';
      use.style.cssText = 'padding:5px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--surface);color:var(--text);font-size:0.76rem;cursor:pointer;';
      use.addEventListener('click', () => {
        state.question = q;
        if (![...qSel.options].some((o) => o.value === q)) {
          const o = el('option');
          o.value = q;
          o.textContent = q;
          qSel.insertBefore(o, qSel.firstChild);
        }
        qSel.value = q;
        state.s = ''; state.t = ''; state.a = ''; state.r = '';
        areaFor.s.value = ''; areaFor.t.value = ''; areaFor.a.value = ''; areaFor.r.value = '';
        save();
        renderAll();
        status.textContent = 'Question loaded — write your own STAR story, then press Save.';
      });
      const tick = el('button', 'star-practice');
      tick.type = 'button';
      tick.textContent = practiced ? '✓ Practised' : 'Mark practised';
      tick.style.cssText = 'padding:5px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--surface);color:var(--text);font-size:0.76rem;cursor:pointer;';
      tick.addEventListener('click', () => {
        if (state.practiced.includes(q)) state.practiced = state.practiced.filter((x) => x !== q);
        else state.practiced.push(q);
        save();
        renderPlan();
      });
      actions.appendChild(use);
      actions.appendChild(tick);
      row.appendChild(text);
      row.appendChild(actions);
      planList.appendChild(row);
    });
  }

  function renderAll() {
    const c = renderScore();
    renderCounts();
    renderOutput();
    renderTips(c);
  }

  /* ---------------- Actions ---------------- */
  function downloadTxt() {
    const blob = new Blob([assembled()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = el('a');
    a.href = url;
    a.download = 'star-interview-answer.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ } }, 2000);
    status.textContent = 'Answer downloaded as a .txt file.';
  }

  function shareLink() {
    const payload = JSON.stringify({ q: state.question, s: state.s, t: state.t, a: state.a, r: state.r });
    return `${location.origin}${location.pathname}#star=${btoa(encodeURIComponent(payload))}`;
  }

  const shareBtn = el('button', 'star-share');
  shareBtn.type = 'button';
  shareBtn.textContent = '🔗 Copy answer link';
  shareBtn.style.cssText = btnStyle;
  shareBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(shareLink());
      shareBtn.textContent = '✅ Link copied!';
    } catch (e) {
      shareBtn.textContent = 'Copy failed';
    }
    setTimeout(() => { shareBtn.textContent = '🔗 Copy answer link'; }, 1800);
  });
  saveRow.appendChild(shareBtn);

  function printAnswer() {
    const c = compute();
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>STAR interview answer</title>
<style>
@page{size:A4;margin:14mm;}
body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111;margin:0;line-height:1.55;}
h1{font-size:16pt;margin:0 0 4pt;}
p.meta{font-size:9pt;color:#555;margin:0 0 12pt;}
h2{font-size:11pt;margin:12pt 0 3pt;color:#222;}
p.body{font-size:10.5pt;margin:0;}
.score{display:inline-block;padding:3pt 8pt;border:1px solid #999;border-radius:4pt;font-size:9pt;margin-right:8pt;}
</style></head><body>
<h1>STAR interview answer</h1>
<p class="meta">Question: ${escHtml(state.question)}</p>
<p class="meta"><span class="score">Score: ${c.score} / 100 — ${scoreLabel(c.score)}</span><span class="score">Speaking time: ~${formatTime(c.seconds)}</span><span class="score">Words: ${c.wc}</span></p>
<h2>S — Situation</h2><p class="body">${escHtml(state.s || '(not written)')}</p>
<h2>T — Task</h2><p class="body">${escHtml(state.t || '(not written)')}</p>
<h2>A — Action</h2><p class="body">${escHtml(state.a || '(not written)')}</p>
<h2>R — Result</h2><p class="body">${escHtml(state.r || '(not written)')}</p>
<p class="meta" style="margin-top:14pt;">Generated locally in the browser at toolsmaya.com — nothing was uploaded.</p>
<script>window.onload=function(){window.print();};</script>
</body></html>`;
    const win = window.open('', '_blank');
    if (!win || !win.document) {
      status.textContent = 'Pop-up blocked — allow pop-ups to print this answer.';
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
  qSel.addEventListener('change', () => {
    state.question = qSel.value;
    customIn.value = '';
    save();
    renderAll();
    renderPlan();
  });
  customIn.addEventListener('input', () => {
    const v = customIn.value.trim();
    if (!v) return;
    state.question = v.slice(0, 300);
    if (![...qSel.options].some((o) => o.value === state.question)) {
      const o = el('option');
      o.value = state.question;
      o.textContent = state.question;
      qSel.insertBefore(o, qSel.firstChild);
    }
    qSel.value = state.question;
    save();
    renderAll();
  });

  /* ---------------- Shared answer link ---------------- */
  try {
    if (location.hash && location.hash.indexOf('#star=') === 0) {
      const incoming = JSON.parse(decodeURIComponent(atob(location.hash.slice(6))));
      if (incoming && typeof incoming === 'object') {
        state.question = String(incoming.q || state.question).slice(0, 300);
        state.s = String(incoming.s || '').slice(0, 4000);
        state.t = String(incoming.t || '').slice(0, 4000);
        state.a = String(incoming.a || '').slice(0, 4000);
        state.r = String(incoming.r || '').slice(0, 4000);
        areaFor.s.value = state.s;
        areaFor.t.value = state.t;
        areaFor.a.value = state.a;
        areaFor.r.value = state.r;
        if (![...qSel.options].some((o) => o.value === state.question)) {
          const o = el('option');
          o.value = state.question;
          o.textContent = state.question;
          qSel.insertBefore(o, qSel.firstChild);
        }
        qSel.value = state.question;
        save();
        status.textContent = 'Answer loaded from the shared link.';
        try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ }
      }
    }
  } catch (e) { /* invalid link: keep local answer */ }

  renderAll();
  renderSaved();
  renderPlan();

  if (window.MayaShare && typeof window.MayaShare.attach === 'function') {
    try {
      window.MayaShare.attach(wrap, {
        slug: 'star-method-interview-answer-builder-with-practice-plan',
        title: 'STAR Method Interview Answer Builder'
      });
    } catch (e) { /* optional helper */ }
  }
}
