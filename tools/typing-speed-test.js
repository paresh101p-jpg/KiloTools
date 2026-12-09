/*
 * Typing Speed Test — 100% client-side.
 * 15 / 30 / 60 second tests with live WPM, accuracy, character highlighting,
 * progress bar, personal best saved locally, plus custom text, modes, graphs,
 * error analysis, sound, history and themes. Nothing leaves the device.
 */

const card = 'background:var(--surface);border:1px solid var(--border-outer);border-radius:16px;padding:16px;min-width:0;';
const chipBtn = 'display:inline-flex;align-items:center;gap:6px;padding:9px 16px;border-radius:999px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.85rem;font-weight:800;cursor:pointer;';

const WORDS = `the be of and a to in he have it that for they with as not on she at by this we you do but from or which one would all will there say who make when can more if no man out other so what time up go about than into could state only new year some take come these know see use get like then first any work now may such give over think most even find day also after way many must look before great back through long where much should well people down own just because good each those feel seem how high too place little world very still nation hand old life tell write become here show house both between need mean call develop under last right move thing general school never same another begin while number part turn real leave might want point form off child few small since against ask late home interest large person end open public follow during present without again hold govern around possible head consider word program problem however lead system set order eye plan run keep face fact group play stand increase early course change help line`.split(/\s+/).filter(Boolean);

const QUOTES = [
  'The only way to do great work is to love what you do.',
  'In the middle of difficulty lies opportunity.',
  'It is not the strongest who survive, but the most adaptable.',
  'Simplicity is the ultimate sophistication.',
  'The best time to plant a tree was twenty years ago.',
  'Do not wait to strike till the iron is hot; but make it hot by striking.',
  'Everything you can imagine is real.',
  'What we think, we become.',
  'Life is what happens when you are busy making other plans.',
  'The future belongs to those who believe in the beauty of their dreams.'
];

const CODE = [
  'const fetchData = async (url) => { try { const res = await fetch(url); return await res.json(); } catch (e) { console.error(e); } };',
  'function mapItems(items, cb) { return items.map((item, index) => cb(item, index)); }',
  'const USER_AGENT = "Mozilla/5.0 (compatible; Tools Maya/1.0)";',
  'if (process.env.NODE_ENV === "production") { enableLogging(); }',
  'const [state, setState] = useReducer(reducer, initialState);'
];

function shuffleWords(count) {
  const out = [];
  let last = '';
  for (let i = 0; i < count; i++) {
    let w = WORDS[Math.floor(Math.random() * WORDS.length)];
    let guard = 0;
    while (w === last && guard++ < 10) w = WORDS[Math.floor(Math.random() * WORDS.length)];
    out.push(w);
    last = w;
  }
  return out;
}

function round(n) {
  return Math.round(n * 10) / 10;
}

export function mount(container) {
  container.innerHTML = `
    <style>
      #typing-root .tw-word { display:inline-block; white-space:nowrap; }
      #typing-root .tw-char { transition: color 80ms linear; }
      #typing-root .tw-char.correct { color:#059669; }
      #typing-root .tw-char.incorrect { color:#dc2626; background:rgba(220,38,38,0.12); border-radius:3px; }
      #typing-root .tw-char.current { background:color-mix(in srgb, var(--cat-color,#6366f1) 20%, transparent); border-radius:3px; box-shadow:0 0 0 1px color-mix(in srgb, var(--cat-color,#6366f1) 45%, transparent); }
      #typing-root .tw-space { display:inline-block; width:0.32em; }
      #typing-root .tw-space.incorrect { background:rgba(220,38,38,0.35); border-radius:2px; }
      [data-theme="dark"] #typing-root .tw-char.correct { color:#34d399; }
      [data-theme="dark"] #typing-root .tw-char.incorrect { color:#f87171; background:rgba(248,113,113,0.16); }
      #typing-root .tt-chip.selected { background:linear-gradient(135deg,var(--cat-color,#6366f1),var(--cat-color-2,#ec4899)); color:#fff; border-color:transparent; }
      #typing-root #tt-graph { width:100%; height:160px; display:block; font:11px system-ui, sans-serif; }
      #typing-root .tt-history { width:100%; border-collapse:collapse; font-size:0.8rem; }
      #typing-root .tt-history th, #typing-root .tt-history td { border:1px solid var(--border-outer); padding:6px 8px; text-align:left; }
      #typing-root .tt-history th { background:var(--bg); font-weight:900; color:var(--muted); }
      #typing-root .tt-history tr:nth-child(even) td { background:color-mix(in srgb, var(--bg) 70%, transparent); }
      #typing-root .tt-errlist { list-style:none; padding:0; margin:0; display:flex; flex-wrap:wrap; gap:8px; }
      #typing-root .tt-errlist li { background:var(--bg); border:1px solid var(--border-outer); border-radius:8px; padding:5px 10px; font-size:0.78rem; color:var(--muted); }
      #typing-root .tt-errlist li b { color:var(--text); }
    </style>

    <div id="typing-root" style="display:grid;gap:14px;width:100%;min-width:0;">

      <section style="${card}">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;">⌨️ Typing Speed Test</h3>
          <span id="tt-best" style="font-size:0.8rem;font-weight:800;color:var(--muted);">🏆 Best: —</span>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <button type="button" class="tt-duration" data-sec="15" style="${chipBtn}">15 sec</button>
          <button type="button" class="tt-duration" data-sec="30" style="${chipBtn}">30 sec</button>
          <button type="button" class="tt-duration" data-sec="60" style="${chipBtn}">60 sec</button>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <button type="button" class="tt-mode" data-mode="words" style="${chipBtn}">📝 Words</button>
          <button type="button" class="tt-mode" data-mode="quotes" style="${chipBtn}">“ Quotes ”</button>
          <button type="button" class="tt-mode" data-mode="code" style="${chipBtn}">` + "`" + ` Code ` + "`" + `</button>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px;">
          <label style="display:flex;align-items:center;gap:8px;font-size:0.8rem;color:var(--muted);cursor:pointer;">
            <input type="checkbox" id="tt-sound" style="width:16px;height:16px;cursor:pointer;">
            🔊 Sound
          </label>
          <button type="button" id="tt-theme" style="${chipBtn}">🎨 Theme: Light</button>
        </div>

        <details style="font-size:0.8rem;color:var(--muted);margin-bottom:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);">
          <summary style="padding:6px 10px;cursor:pointer;outline:none;font-weight:800;">Custom practice text</summary>
          <div style="padding:8px 10px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
            <textarea id="tt-custom-text" placeholder="Paste your own practice text here…" rows="2" style="flex:1 1 200px;min-width:120px;font-size:0.85rem;padding:6px 8px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);resize:vertical;"></textarea>
            <button type="button" id="tt-use-text" style="${chipBtn}">Use my text</button>
            <span id="tt-custom-err" style="font-size:0.7rem;color:#dc2626;"></span>
          </div>
          <p style="margin:6px 10px 0;font-size:0.72rem;color:var(--muted);">Minimum 10 characters. Your text stays in this page only.</p>
        </details>

        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:12px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:10px;text-align:center;min-width:0;">
            <div style="font-size:0.7rem;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;">Time</div>
            <div id="tt-time" style="font-size:1.35rem;font-weight:900;">15s</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:10px;text-align:center;min-width:0;">
            <div style="font-size:0.7rem;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;">WPM</div>
            <div id="tt-wpm" style="font-size:1.35rem;font-weight:900;color:var(--cat-color,#6366f1);">0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:10px;text-align:center;min-width:0;">
            <div style="font-size:0.7rem;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;">Accuracy</div>
            <div id="tt-acc" style="font-size:1.35rem;font-weight:900;">100%</div>
          </div>
        </div>

        <div style="height:6px;background:var(--bg);border:1px solid var(--border-outer);border-radius:999px;overflow:hidden;margin-bottom:12px;">
          <div id="tt-progress" style="height:100%;width:0%;background:linear-gradient(90deg,var(--cat-color,#6366f1),var(--cat-color-2,#ec4899));transition:width 100ms linear;"></div>
        </div>

        <div id="tt-area" style="position:relative;background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;height:150px;overflow:hidden;">
          <div id="tt-words" style="font-size:clamp(1.05rem,4.4vw,1.35rem);line-height:1.9;letter-spacing:0.2px;color:var(--muted);user-select:none;-webkit-user-select:none;"></div>
          <textarea id="tt-input" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Type the text shown above" style="position:absolute;inset:0;width:100%;height:100%;opacity:0;resize:none;border:none;background:transparent;color:transparent;caret-color:transparent;font-size:16px;cursor:text;"></textarea>
          <div id="tt-overlay" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb, var(--bg) 78%, transparent);backdrop-filter:blur(2px);border-radius:12px;font-size:0.95rem;font-weight:800;color:var(--text);text-align:center;padding:12px;pointer-events:none;">Press <span style="color:var(--cat-color,#6366f1);">&nbsp;Start Test&nbsp;</span> and begin typing</div>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;">
          <button type="button" id="tt-start" style="flex:1 1 180px;padding:14px;border-radius:12px;border:none;background:linear-gradient(135deg,var(--cat-color,#6366f1),var(--cat-color-2,#ec4899));color:#fff;font-size:1rem;font-weight:900;cursor:pointer;">🚀 Start Test</button>
          <button type="button" id="tt-restart" style="${chipBtn}">↺ Restart</button>
        </div>

        <p style="margin:10px 0 0;font-size:0.78rem;color:var(--muted);">Timer starts with your first keystroke. Paste is disabled, so the score is real.</p>
      </section>

      <section id="tt-result-card" style="display:none;${card}">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">🏁 Result</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;text-align:center;">
            <div style="font-size:0.7rem;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;">WPM</div>
            <div id="tt-final-wpm" style="font-size:2rem;font-weight:900;color:var(--cat-color,#6366f1);">0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;text-align:center;">
            <div style="font-size:0.7rem;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;">Accuracy</div>
            <div id="tt-final-acc" style="font-size:2rem;font-weight:900;">0%</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;text-align:center;">
            <div style="font-size:0.7rem;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;">Characters</div>
            <div id="tt-final-chars" style="font-size:2rem;font-weight:900;">0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;text-align:center;">
            <div style="font-size:0.7rem;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;">Raw WPM</div>
            <div id="tt-final-raw" style="font-size:2rem;font-weight:900;">0</div>
          </div>
        </div>
        <p id="tt-result-note" style="margin:12px 0 0;font-size:0.88rem;color:var(--muted);"></p>

        <div id="tt-graph-wrap" style="margin-top:14px;border:1px solid var(--border-outer);border-radius:12px;padding:10px;background:var(--bg);">
          <div style="font-size:0.72rem;font-weight:800;color:var(--muted);margin-bottom:6px;">WPM per second &nbsp;<span style="font-weight:600;color:var(--cat-color,#6366f1);">● WPM</span> &nbsp;<span style="font-weight:600;color:#dc2626;">● Accuracy</span></div>
          <svg id="tt-graph" width="100%" height="160" viewBox="0 0 500 160" preserveAspectRatio="none"></svg>
        </div>

        <div id="tt-errors-wrap" style="margin-top:14px;border:1px solid var(--border-outer);border-radius:12px;padding:10px;background:var(--bg);display:none;">
          <div style="font-size:0.72rem;font-weight:800;color:var(--muted);margin-bottom:6px;">⚠️ Error analysis</div>
          <ul id="tt-errlist" class="tt-errlist"></ul>
        </div>

        <button type="button" id="tt-again" style="width:100%;margin-top:12px;padding:13px;border-radius:12px;border:none;background:var(--cat-color,#6366f1);color:#fff;font-size:0.95rem;font-weight:900;cursor:pointer;">↺ Try Again</button>
      </section>

      <section id="tt-history-wrap" style="display:none;${card}">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;">
          <h3 style="margin:0;font-size:1.05rem;">📜 Test history</h3>
          <button type="button" id="tt-clear-history" style="padding:7px 14px;border-radius:999px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.8rem;cursor:pointer;">Clear history</button>
        </div>
        <div style="overflow:auto;max-width:100%;">
          <table id="tt-history" class="tt-history">
            <thead><tr><th>When</th><th>Mode</th><th>WPM</th><th>Accuracy</th><th>Time</th></tr></thead>
            <tbody id="tt-history-body"></tbody>
          </table>
        </div>
        <div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
          <div style="font-size:0.8rem;font-weight:800;color:var(--muted);">Personal best: <span id="tt-hist-best" style="color:var(--text);">—</span> WPM</div>
          <div style="font-size:0.8rem;font-weight:800;color:var(--muted);">Average: <span id="tt-hist-avg" style="color:var(--text);">—</span> WPM</div>
          <div style="font-size:0.8rem;font-weight:800;color:var(--muted);">Tests: <span id="tt-hist-count" style="color:var(--text);">0</span></div>
        </div>
      </section>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  const area = $('tt-area');
  const wordsBox = $('tt-words');
  const input = $('tt-input');
  const overlay = $('tt-overlay');
  const customText = $('tt-custom-text');
  const useTextBtn = $('tt-use-text');
  const customErr = $('tt-custom-err');
  const soundCb = $('tt-sound');
  const themeBtn = $('tt-theme');
  const clearHistBtn = $('tt-clear-history');

  let duration = 15;
  let mode = 'words';
  let customActive = false;
  let target = '';
  let charEls = [];
  let wordEls = [];
  let running = false;
  let finished = false;
  let startAt = 0;
  let timer = null;
  let bests = {};
  let soundOn = false;
  let theme = 'light';
  let history = [];
  let samples = [];
  let perSec = [];
  let mistakes = {};
  let bigrams = {};

  try {
    const saved = JSON.parse(localStorage.getItem('toolsmaya_typing_best_v1') || '{}');
    if (saved && typeof saved === 'object') bests = saved;
  } catch { /* ignore */ }
  try {
    const h = JSON.parse(localStorage.getItem('kt-tt-history') || '[]');
    if (Array.isArray(h)) history = h.slice(0, 25);
  } catch { /* ignore */ }
  try {
    const s = localStorage.getItem('kt-tt-sound');
    soundOn = s === '1';
  } catch { /* ignore */ }
  try {
    const t = localStorage.getItem('kt-tt-theme');
    if (t === 'light' || t === 'dark' || t === 'solarized') theme = t;
  } catch { /* ignore */ }
  soundCb.checked = soundOn;
  themeBtn.textContent = `🎨 Theme: ${theme.charAt(0).toUpperCase() + theme.slice(1)}`;

  function applyTheme() {
    container.setAttribute('data-tt-theme', theme);
    if (theme === 'dark') {
      container.style.setProperty('--tt-bg', '#0f172a');
      container.style.setProperty('--tt-text', '#f1f5f9');
    } else if (theme === 'solarized') {
      container.style.setProperty('--tt-bg', '#fdf6e3');
      container.style.setProperty('--tt-text', '#586e75');
    } else {
      container.style.removeProperty('--tt-bg');
      container.style.removeProperty('--tt-text');
    }
    area.style.background = theme === 'dark' ? '#0f172a' : theme === 'solarized' ? '#fdf6e3' : 'var(--bg)';
    area.style.color = theme === 'dark' ? '#f1f5f9' : theme === 'solarized' ? '#586e75' : 'var(--text)';
    area.style.borderColor = theme === 'dark' ? '#334155' : theme === 'solarized' ? '#b4a574' : 'var(--border-outer)';
  }

  function saveSound() {
    try { localStorage.setItem('kt-tt-sound', soundOn ? '1' : '0'); } catch { /* ignore */ }
  }
  function saveTheme() {
    try { localStorage.setItem('kt-tt-theme', theme); } catch { /* ignore */ }
  }

  let audioCtx = null;
  function ensureAudio() {
    if (!soundOn) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    return audioCtx;
  }
  function playTone(freq, type, dur) {
    if (!soundOn) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    const t = ctx.createOscillator();
    const g = ctx.createGain();
    t.type = type;
    t.frequency.setValueAtTime(freq, ctx.currentTime);
    g.gain.setValueAtTime(0.08, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    t.connect(g);
    g.connect(ctx.destination);
    t.start();
    t.stop(ctx.currentTime + dur);
  }
  function soundClick() { playTone(660, 'square', 0.05); }
  function soundError() { playTone(220, 'sawtooth', 0.12); }
  function soundComplete() {
    playTone(520, 'sine', 0.12);
    setTimeout(() => playTone(780, 'sine', 0.16), 120);
  }

  function bestLabel() {
    const b = bests[String(duration)];
    $('tt-best').textContent = b ? `🏆 Best ${duration}s: ${b} WPM` : `🏆 Best ${duration}s: —`;
  }

  function setDurationButtons() {
    container.querySelectorAll('.tt-duration').forEach((btn) => {
      const active = Number(btn.getAttribute('data-sec')) === duration;
      btn.style.background = active
        ? 'linear-gradient(135deg,var(--cat-color,#6366f1),var(--cat-color-2,#ec4899))'
        : 'var(--bg)';
      btn.style.color = active ? '#fff' : 'var(--text)';
      btn.style.borderColor = active ? 'transparent' : 'var(--border-outer)';
    });
  }

  function setModeButtons() {
    container.querySelectorAll('.tt-mode').forEach((btn) => {
      const active = btn.getAttribute('data-mode') === mode;
      btn.classList.toggle('selected', active);
    });
  }

  function pickSample() {
    if (mode === 'words') return shuffleWords(110).join(' ');
    if (mode === 'quotes') return QUOTES[Math.floor(Math.random() * QUOTES.length)];
    return CODE[Math.floor(Math.random() * CODE.length)];
  }

  function buildText() {
    const source = customActive && customText.value.trim().length >= 10 ? customText.value.trim() : pickSample();
    target = source;
    wordsBox.innerHTML = '';
    charEls = [];
    wordEls = [];
    mistakes = {};
    bigrams = {};
    perSec = [];

    let i = 0;
    const n = target.length;
    while (i < n) {
      const ch = target[i];
      if (ch === ' ') {
        const sp = document.createElement('span');
        sp.className = 'tw-space tw-char';
        sp.textContent = ' ';
        wordsBox.appendChild(sp);
        charEls.push(sp);
        i++;
        continue;
      }
      let j = i;
      while (j < n && target[j] !== ' ') j++;
      const word = target.slice(i, j);
      const wEl = document.createElement('span');
      wEl.className = 'tw-word';
      for (const c of word) {
        const cEl = document.createElement('span');
        cEl.className = 'tw-char';
        cEl.textContent = c;
        wEl.appendChild(cEl);
        charEls.push(cEl);
      }
      wordsBox.appendChild(wEl);
      wordEls.push(wEl);
      if (j < n) {
        const sp = document.createElement('span');
        sp.className = 'tw-space tw-char';
        sp.textContent = ' ';
        wordsBox.appendChild(sp);
        charEls.push(sp);
      }
      i = j + 1;
    }

    if (charEls.length) charEls[0].classList.add('current');
    wordsBox.scrollTop = 0;
    area.scrollTop = 0;
  }

  function typedStats() {
    const typed = input.value;
    let correct = 0;
    for (let i = 0; i < typed.length && i < target.length; i++) {
      if (typed[i] === target[i]) correct++;
    }
    const typedChars = typed.length;
    const elapsedSec = running ? Math.max(0.5, (performance.now() - startAt) / 1000) : 0;
    const minutes = elapsedSec > 0 ? elapsedSec / 60 : 0;
    const wpm = minutes > 0 ? (correct / 5) / minutes : 0;
    const acc = typedChars > 0 ? (correct / typedChars) * 100 : 100;
    return { typed, correct, typedChars, wpm, acc, elapsedSec };
  }

  function recordMistake(ch) {
    mistakes[ch] = (mistakes[ch] || 0) + 1;
  }
  function recordBigram(a, b) {
    const key = a + b;
    bigrams[key] = (bigrams[key] || 0) + 1;
  }

  function paintChars() {
    const typed = input.value;
    const current = typed.length;
    for (let i = 0; i < charEls.length; i++) {
      const el = charEls[i];
      el.classList.remove('correct', 'incorrect', 'current');
      if (i < typed.length) {
        const ok = typed[i] === target[i];
        el.classList.add(ok ? 'correct' : 'incorrect');
      }
    }
    if (current < charEls.length) {
      charEls[current].classList.add('current');
      const el = charEls[current];
      const top = el.offsetTop;
      const lineHeight = el.offsetHeight || 40;
      if (top > area.scrollTop + area.clientHeight - lineHeight * 1.6) {
        area.scrollTop = top - area.clientHeight / 2 + lineHeight / 2;
      }
    }
  }

  function updateLive() {
    const s = typedStats();
    $('tt-wpm').textContent = String(Math.round(s.wpm));
    $('tt-acc').textContent = `${Math.round(s.acc)}%`;
    const left = running ? Math.max(0, duration - Math.floor((performance.now() - startAt) / 1000)) : duration;
    $('tt-time').textContent = `${left}s`;
    $('tt-progress').style.width = `${Math.min(100, (s.typedChars / Math.max(1, target.length)) * 100)}%`;
  }

  function stopTimer() {
    if (timer) clearInterval(timer);
    timer = null;
  }

  function topN(map, count) {
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, count);
  }

  function finish() {
    if (!running && !finished) return;
    running = false;
    finished = true;
    stopTimer();

    const typed = input.value;
    let correct = 0;
    for (let i = 0; i < typed.length && i < target.length; i++) {
      if (typed[i] === target[i]) correct++;
    }
    const typedChars = typed.length;
    const elapsedSec = Math.max(1, (performance.now() - startAt) / 1000);
    const minutes = Math.min(duration, elapsedSec) / 60;
    const wpm = minutes > 0 ? (correct / 5) / minutes : 0;
    const raw = minutes > 0 ? (typedChars / 5) / minutes : 0;
    const acc = typedChars > 0 ? (correct / typedChars) * 100 : 0;

    $('tt-time').textContent = '0s';
    $('tt-wpm').textContent = String(Math.round(wpm));
    $('tt-acc').textContent = `${Math.round(acc)}%`;
    $('tt-progress').style.width = `${Math.min(100, (typedChars / Math.max(1, target.length)) * 100)}%`;

    input.disabled = true;
    overlay.textContent = 'Test complete — see your result below';
    overlay.style.display = 'flex';

    $('tt-final-wpm').textContent = String(Math.round(wpm));
    $('tt-final-acc').textContent = `${Math.round(acc)}%`;
    $('tt-final-chars').textContent = `${correct}/${typedChars}`;
    $('tt-final-raw').textContent = String(Math.round(raw));

    const prevBest = Number(bests[String(duration)] || 0);
    let note = '';
    if (Math.round(wpm) > prevBest) {
      bests[String(duration)] = Math.round(wpm);
      try {
        localStorage.setItem('toolsmaya_typing_best_v1', JSON.stringify(bests));
      } catch { /* ignore */ }
      note = `🎉 New personal best for ${duration}s! Previous best: ${prevBest || 0} WPM.`;
    } else {
      note = `Personal best for ${duration}s is ${prevBest} WPM. Keep going!`;
    }
    if (acc < 90) note += ' Tip: slow down a little — accuracy costs less than fixing mistakes.';
    $('tt-result-note').textContent = note;
    bestLabel();

    if (soundOn) soundComplete();

    saveHistory({ when: new Date().toISOString(), mode, wpm: Math.round(wpm), acc: Math.round(acc), time: duration });
    drawGraph();
    renderErrors();
    renderHistory();

    $('tt-result-card').style.display = 'block';
    $('tt-history-wrap').style.display = 'block';
    try {
      $('tt-result-card').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch { /* older browsers / test environments */ }
  }

  function saveHistory(entry) {
    history.unshift(entry);
    if (history.length > 25) history.length = 25;
    try {
      localStorage.setItem('kt-tt-history', JSON.stringify(history));
    } catch { /* ignore */ }
  }

  function drawGraph() {
    const svg = $('tt-graph');
    if (!svg) return;
    svg.innerHTML = '';
    const width = 500;
    const height = 160;
    const pad = 32;
    const plotW = width - pad * 2;
    const plotH = height - pad * 2;

    if (perSec.length === 0) return;
    const secs = perSec.map((p) => p.t);
    const wpms = perSec.map((p) => p.wpm);
    const accs = perSec.map((p) => p.acc);

    const maxW = Math.max(...wpms, 1);
    const maxA = 100;

    const line = (vals, scale) => {
      let d = '';
      vals.forEach((v, i) => {
        const x = pad + (i / Math.max(1, vals.length - 1)) * plotW;
        const y = height - pad - (v / scale) * plotH;
        d += (i === 0 ? 'M' : 'L') + x + ',' + y;
      });
      return d;
    };

    const wPath = line(wpms, maxW);
    const aPath = line(accs, maxA);

    const wMaxLabel = Math.round(maxW);
    svg.innerHTML = `
      <defs>
        <linearGradient id="tt-grad-w" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--cat-color,#6366f1)"/>
          <stop offset="100%" stop-color="var(--cat-color-2,#ec4899)"/>
        </linearGradient>
      </defs>
      <polyline points="${pad},${height - pad} ${wPath.replace(/[ML]/g, '')}" fill="none" stroke="url(#tt-grad-w)" stroke-width="2.5" stroke-linecap="round"/>
      <polyline points="${pad},${height - pad} ${aPath.replace(/[ML]/g, '')}" fill="none" stroke="#dc2626" stroke-width="2" stroke-dasharray="6,4" stroke-linecap="round"/>
      <text x="10" y="22" fill="var(--cat-color,#6366f1)" font-weight="900" font-size="12">WPM 0 → ${wMaxLabel}</text>
      <text x="10" y="40" fill="#dc2626" font-weight="900" font-size="12">Acc 0 → 100%</text>
      <text x="10" y="${height - 8}" fill="var(--muted)" font-size="10">0s</text>
      <text x="${width - pad - 20}" y="${height - 8}" fill="var(--muted)" font-size="10" text-anchor="end">${Math.round(secs[secs.length - 1])}s</text>
      <text x="10" y="${pad - 8}" fill="var(--muted)" font-size="10" text-anchor="start">WPM / sec</text>
    `;
  }

  function renderErrors() {
    const list = $('tt-errlist');
    const wrap = $('tt-errors-wrap');
    list.innerHTML = '';
    let shown = 0;
    for (const [ch, cnt] of topN(mistakes, 5)) {
      const li = document.createElement('li');
      li.textContent = `“${escapeHtml(ch)}” mistyped ${cnt} time${cnt === 1 ? '' : 's'}`;
      list.appendChild(li);
      shown++;
    }
    for (const [bg, cnt] of topN(bigrams, 3)) {
      const li = document.createElement('li');
      li.textContent = `“${escapeHtml(bg)}” mistyped ${cnt} time${cnt === 1 ? '' : 's'}`;
      list.appendChild(li);
      shown++;
    }
    wrap.style.display = shown ? 'block' : 'none';
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function reset(fromStartClick) {
    stopTimer();
    running = false;
    finished = false;
    startAt = 0;
    perSec = [];
    mistakes = {};
    bigrams = {};
    input.disabled = false;
    input.value = '';
    buildText();
    $('tt-wpm').textContent = '0';
    $('tt-acc').textContent = '100%';
    $('tt-time').textContent = `${duration}s`;
    $('tt-progress').style.width = '0%';
    $('tt-result-card').style.display = 'none';
    $('tt-history-wrap').style.display = 'none';
    overlay.style.display = 'flex';
    overlay.innerHTML = 'Press <span style="color:var(--cat-color,#6366f1);">&nbsp;Start Test&nbsp;</span> and begin typing';
    bestLabel();
    if (fromStartClick) {
      overlay.style.display = 'flex';
      setTimeout(() => input.focus(), 50);
    }
  }

  function start() {
    reset(false);
    running = true;
    startAt = performance.now();
    input.disabled = false;
    input.value = '';
    overlay.style.display = 'none';
    $('tt-result-card').style.display = 'none';
    paintChars();
    input.focus();
    stopTimer();
    timer = setInterval(() => {
      if (!running) return;
      const elapsed = (performance.now() - startAt) / 1000;
      if (elapsed >= duration) {
        finish();
        return;
      }
      const s = typedStats();
      perSec.push({ t: elapsed, wpm: s.wpm, acc: s.acc });
      updateLive();
    }, 200);
    updateLive();
  }

  function arm() {
    if (running) {
      stopTimer();
      running = false;
    }
    reset(false);
    overlay.innerHTML = 'Type something to begin — the timer starts with your first keystroke';
    setTimeout(() => input.focus(), 40);
  }

  function recordNewMistake() {
    const typed = input.value;
    if (typed.length === 0 || typed.length > target.length) return;
    const i = typed.length - 1;
    if (typed[i] !== target[i]) {
      recordMistake(target[i]);
      if (i > 0) recordBigram(target[i - 1], target[i]);
    }
  }

  function renderHistory() {
    const body = $('tt-history-body');
    body.innerHTML = '';
    history.forEach((h) => {
      const tr = document.createElement('tr');
      const when = new Date(h.when).toLocaleString();
      tr.innerHTML = `<td>${escapeHtml(when)}</td><td>${escapeHtml(h.mode)}</td><td>${h.wpm}</td><td>${h.acc}%</td><td>${h.time}s</td>`;
      body.appendChild(tr);
    });
    let best = 0;
    let sum = 0;
    history.forEach((h) => {
      if (h.wpm > best) best = h.wpm;
      sum += h.wpm;
    });
    const avg = history.length ? Math.round(sum / history.length) : 0;
    $('tt-hist-best').textContent = best || '—';
    $('tt-hist-avg').textContent = avg || '—';
    $('tt-hist-count').textContent = history.length;
  }

  input.addEventListener('paste', (e) => e.preventDefault());
  input.addEventListener('drop', (e) => e.preventDefault());
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') e.preventDefault();
    if (!running && !finished && !e.ctrlKey && !e.metaKey && !e.altKey && e.key.length === 1) {
      start();
    }
  });
  input.addEventListener('beforeinput', (e) => {
    if (!running && !finished && String(e.inputType || '').startsWith('insert')) {
      start();
    }
  });
  input.addEventListener('input', () => {
    if (!running) return;
    if (input.value.length > target.length) {
      input.value = input.value.slice(0, target.length);
    }
    recordNewMistake();
    paintChars();
    updateLive();
    if (input.value.length >= target.length) finish();
  });

  $('tt-start').addEventListener('click', () => {
    arm();
  });

  $('tt-restart').addEventListener('click', () => {
    arm();
  });

  $('tt-again').addEventListener('click', () => {
    arm();
  });

  container.querySelectorAll('.tt-duration').forEach((btn) => {
    btn.addEventListener('click', () => {
      duration = Number(btn.getAttribute('data-sec'));
      setDurationButtons();
      reset(false);
    });
  });

  container.querySelectorAll('.tt-mode').forEach((btn) => {
    btn.addEventListener('click', () => {
      mode = btn.getAttribute('data-mode');
      customActive = false;
      customText.value = '';
      customErr.textContent = '';
      setModeButtons();
      reset(false);
    });
  });

  soundCb.addEventListener('change', () => {
    soundOn = soundCb.checked;
    saveSound();
  });

  const themeOrder = ['light', 'dark', 'solarized'];
  themeBtn.addEventListener('click', () => {
    const idx = themeOrder.indexOf(theme);
    theme = themeOrder[(idx + 1) % themeOrder.length];
    saveTheme();
    applyTheme();
    themeBtn.textContent = `🎨 Theme: ${theme.charAt(0).toUpperCase() + theme.slice(1)}`;
  });

  useTextBtn.addEventListener('click', () => {
    const val = customText.value.trim();
    if (val.length < 10) {
      customErr.textContent = 'Please enter at least 10 characters.';
      return;
    }
    customErr.textContent = '';
    customActive = true;
    mode = 'words';
    setModeButtons();
    reset(false);
  });

  area.addEventListener('click', () => {
    if (!finished) input.focus();
  });

  applyTheme();
  setDurationButtons();
  setModeButtons();
  bestLabel();
  renderHistory();
  buildText();
}

