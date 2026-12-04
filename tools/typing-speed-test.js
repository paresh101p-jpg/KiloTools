/*
 * Typing Speed Test — 100% client-side.
 * 15 / 30 / 60 second tests with live WPM, accuracy, character highlighting,
 * progress bar and a personal best saved locally. Nothing leaves the device.
 */

const card = 'background:var(--surface);border:1px solid var(--border-outer);border-radius:16px;padding:16px;min-width:0;';
const chipBtn = 'display:inline-flex;align-items:center;gap:6px;padding:9px 16px;border-radius:999px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.85rem;font-weight:800;cursor:pointer;';

const WORDS = `the be of and a to in he have it that for they with as not on she at by this we you do but from or which one would all will there say who make when can more if no man out other so what time up go about than into could state only new year some take come these know see use get like then first any work now may such give over think most even find day also after way many must look before great back through long where much should well people down own just because good each those feel seem how high too place little world very still nation hand old life tell write become here show house both between need mean call develop under last right move thing general school never same another begin while number part turn real leave might want point form off child few small since against ask late home interest large person end open public follow during present without again hold govern around possible head consider word program problem however lead system set order eye plan run keep face fact group play stand increase early course change help line`.split(/\s+/).filter(Boolean);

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
    </style>

    <div id="typing-root" style="display:grid;gap:14px;width:100%;min-width:0;">

      <section style="${card}">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;">⌨️ Typing Speed Test</h3>
          <span id="tt-best" style="font-size:0.8rem;font-weight:800;color:var(--muted);">🏆 Best: —</span>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
          <button type="button" class="tt-duration" data-sec="15" style="${chipBtn}">15 sec</button>
          <button type="button" class="tt-duration" data-sec="30" style="${chipBtn}">30 sec</button>
          <button type="button" class="tt-duration" data-sec="60" style="${chipBtn}">60 sec</button>
        </div>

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
        <button type="button" id="tt-again" style="width:100%;margin-top:12px;padding:13px;border-radius:12px;border:none;background:var(--cat-color,#6366f1);color:#fff;font-size:0.95rem;font-weight:900;cursor:pointer;">↺ Try Again</button>
      </section>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  const area = $('tt-area');
  const wordsBox = $('tt-words');
  const input = $('tt-input');
  const overlay = $('tt-overlay');

  let duration = 15;
  let target = '';
  let charEls = [];
  let wordEls = [];
  let running = false;
  let finished = false;
  let startAt = 0;
  let timer = null;
  let startTime = 0;
  let bests = {};

  try {
    const saved = JSON.parse(localStorage.getItem('kilotools_typing_best_v1') || '{}');
    if (saved && typeof saved === 'object') bests = saved;
  } catch {
    /* ignore */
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

  function buildText() {
    const words = shuffleWords(110);
    target = words.join(' ');
    wordsBox.innerHTML = '';
    charEls = [];
    wordEls = [];

    words.forEach((word, wi) => {
      const wEl = document.createElement('span');
      wEl.className = 'tw-word';
      for (const ch of word) {
        const c = document.createElement('span');
        c.className = 'tw-char';
        c.textContent = ch;
        wEl.appendChild(c);
        charEls.push(c);
      }
      wordsBox.appendChild(wEl);
      wordEls.push(wEl);
      if (wi < words.length - 1) {
        const sp = document.createElement('span');
        sp.className = 'tw-space tw-char';
        sp.textContent = ' ';
        wordsBox.appendChild(sp);
        charEls.push(sp);
      }
    });

    if (charEls.length) {
      charEls[0].classList.add('current');
    }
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

  function paintChars() {
    const typed = input.value;
    const current = typed.length;
    for (let i = 0; i < charEls.length; i++) {
      const el = charEls[i];
      el.classList.remove('correct', 'incorrect', 'current');
      if (i < typed.length) {
        el.classList.add(typed[i] === target[i] ? 'correct' : 'incorrect');
      }
    }
    if (current < charEls.length) {
      charEls[current].classList.add('current');
      // keep the active line visible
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
        localStorage.setItem('kilotools_typing_best_v1', JSON.stringify(bests));
      } catch {
        /* ignore */
      }
      note = `🎉 New personal best for ${duration}s! Previous best: ${prevBest || 0} WPM.`;
    } else {
      note = `Personal best for ${duration}s is ${prevBest} WPM. Keep going!`;
    }
    if (acc < 90) note += ' Tip: slow down a little — accuracy costs less than fixing mistakes.';
    $('tt-result-note').textContent = note;
    bestLabel();

    $('tt-result-card').style.display = 'block';
    try {
      $('tt-result-card').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch {
      /* older browsers / test environments */
    }
  }

  function reset(fromStartClick) {
    stopTimer();
    running = false;
    finished = false;
    startAt = 0;
    input.disabled = false;
    input.value = '';
    buildText();
    $('tt-wpm').textContent = '0';
    $('tt-acc').textContent = '100%';
    $('tt-time').textContent = `${duration}s`;
    $('tt-progress').style.width = '0%';
    $('tt-result-card').style.display = 'none';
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
    // never allow more than the target length
    if (input.value.length > target.length) {
      input.value = input.value.slice(0, target.length);
    }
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

  area.addEventListener('click', () => {
    if (!finished) input.focus();
  });

  // basic init
  setDurationButtons();
  bestLabel();
  buildText();
}
