/*
 * Lorem Ipsum Generator — 100% client-side.
 * Generates placeholder text by paragraphs, sentences, or words.
 * Options: count, start with classic "Lorem ipsum..." opening.
 * Live preview, copy, download, shareable link. Nothing uploads.
 * DOM APIs / textContent only; no innerHTML with user input.
 */

const WORDS = [
  'lorem','ipsum','dolor','sit','amet','consectetur','adipiscing','elit','sed','do',
  'eiusmod','tempor','incididunt','ut','labore','et','dolore','magna','aliqua','enim',
  'ad','minim','veniam','quis','nostrud','exercitation','ullamco','laboris','nisi',
  'aliquip','ex','ea','commodo','consequat','duis','aute','irure','in','reprehenderit',
  'voluptate','velit','esse','cillum','fugiat','nulla','pariatur','excepteur','sint',
  'occaecat','cupidatat','non','proident','sunt','culpa','qui','officia','deserunt',
  'mollit','anim','id','est','laborum','ac','ante','bibendum','blandit','congue',
  'curabitur','dignissim','egestas','eleifend','facilisi','faucibus','fermentum',
  'fringilla','gravida','habitant','hendrerit','imperdiet','integer','interdum',
  'justo','laoreet','lectus','libero','ligula','lobortis','maecenas','massa','mattis',
  'mauris','metus','morbi','nam','nec','neque','nibh','nisl','nullam','nunc','odio',
  'orci','ornare','pellentesque','pharetra','placerat','porta','porttitor','posuere',
  'praesent','pretium','pulvinar','purus','quam','quisque','rhoncus','risus',
  'rutrum','sagittis','sapien','scelerisque','sem','semper','senectus','sodales',
  'sollicitudin','suscipit','tellus','tincidunt','tortor','tristique','turpis',
  'ullamcorper','ultrices','urna','varius','vehicula','vel','vestibulum','vitae',
  'vivamus','viverra','volutpat','vulputate'
];

const CLASSIC_START = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.';

function randWord() {
  return WORDS[Math.floor(Math.random() * WORDS.length)];
}

function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function makeSentence(minWords = 8, maxWords = 16) {
  const len = minWords + Math.floor(Math.random() * (maxWords - minWords + 1));
  const words = [];
  for (let i = 0; i < len; i++) words.push(randWord());
  // occasional comma
  if (len > 10) {
    const commaPos = 4 + Math.floor(Math.random() * (len - 7));
    words[commaPos] = words[commaPos] + ',';
  }
  words[0] = capitalize(words[0]);
  return words.join(' ') + '.';
}

function makeParagraph(sentenceCount) {
  const sentences = [];
  for (let i = 0; i < sentenceCount; i++) sentences.push(makeSentence());
  return sentences.join(' ');
}

function generate({ type, count, startClassic }) {
  let result = '';
  if (type === 'paragraphs') {
    const paras = [];
    for (let i = 0; i < count; i++) {
      const sc = 3 + Math.floor(Math.random() * 3); // 3-5 sentences
      paras.push(makeParagraph(sc));
    }
    result = paras.join('\n\n');
  } else if (type === 'sentences') {
    const sentences = [];
    for (let i = 0; i < count; i++) sentences.push(makeSentence());
    result = sentences.join(' ');
  } else {
    // words
    const words = [];
    for (let i = 0; i < count; i++) words.push(randWord());
    result = words.join(' ');
  }

  if (startClassic && result.length > 0) {
    if (type === 'words') {
      // Replace beginning with classic words
      const classicWords = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua'.split(' ');
      const parts = result.split(/\s+/);
      for (let i = 0; i < Math.min(classicWords.length, parts.length); i++) {
        parts[i] = i === 0 ? capitalize(classicWords[i]) : classicWords[i];
      }
      result = parts.join(' ');
    } else {
      // Replace first sentence
      const firstPeriod = result.indexOf('.');
      if (firstPeriod !== -1) {
        result = CLASSIC_START + result.slice(firstPeriod + 1);
      } else {
        result = CLASSIC_START + ' ' + result;
      }
    }
  }
  return result;
}

function escHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function copyText(text, btn) {
  const old = btn.textContent;
  try {
    navigator.clipboard.writeText(text).then(() => {
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = old; }, 900);
    }).catch(() => {});
  } catch (_) { /* fall through */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = old; }, 900);
  } catch (_) { /* clipboard blocked */ }
}

function downloadText(text, name) {
  try {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    if (typeof URL.revokeObjectURL === 'function') URL.revokeObjectURL(url);
  } catch (_) { /* download blocked */ }
}

export function mount(container) {
  const saved = localStorage.getItem('lorem:state');
  let state = { type: 'paragraphs', count: 3, startClassic: true, version: 1 };
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.version === 1) state = { ...state, ...parsed };
    } catch (_) { /* ignore bad saved state */ }
  }

  container.innerHTML = `
    <style>
      .lor-wrap{display:grid;gap:14px;width:100%;min-width:0}
      .lor-card{background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;box-sizing:border-box}
      .lor-row{display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;min-width:0}
      .lor-col{flex:1 1 160px;min-width:0}
      label{font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;}
      select,input{width:100%;min-width:0;padding:8px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;}
      select{cursor:pointer;}
      .lor-btn{padding:8px 14px;font-size:0.86rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;min-width:0}
      .lor-btn.primary{background:var(--accent);color:#fff;border-color:transparent}
      .lor-btn.secondary{background:var(--bg);border-color:var(--border-outer)}
      .lor-btn.danger{background:#fee2e2;color:#991b1b;border-color:#fecaca}
      .lor-result{background:#0b1120;border:1px solid var(--border-outer);border-radius:10px;padding:14px;font-size:0.9rem;line-height:1.7;overflow:auto;white-space:pre-wrap;word-break:break-word;min-width:0;max-height:420px;}
      .lor-empty{color:var(--muted);font-size:0.86rem;text-align:center;padding:30px 0;}
      .lor-hint{font-size:0.78rem;color:var(--muted);margin-top:6px}
      .lor-stats{font-size:0.78rem;color:var(--muted);margin-top:8px;display:flex;gap:16px;flex-wrap:wrap}
      .lor-check{display:flex;align-items:center;gap:8px;font-size:0.86rem;color:var(--text);margin-top:10px;}
      .lor-check input{width:16px;height:16px;margin:0;}
      .lor-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
      .lor-link{font-family:ui-monospace,monospace;font-size:0.8rem;word-break:break-all;background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;padding:8px 10px;min-width:0}
      @media (max-width:480px){.lor-card{padding:12px}}
    </style>
    <div class="lor-wrap">
      <section class="lor-card">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;line-height:1.55;">
          <strong>Lorem Ipsum Generator</strong> — generate placeholder text by paragraphs, sentences, or words. Choose a count, optionally start with the classic "Lorem ipsum..." opening, then copy or download. 100% local, nothing uploads.
        </p>
      </section>

      <section class="lor-card">
        <div class="lor-row">
          <div class="lor-col">
            <label>Generate</label>
            <select id="lor-type">
              <option value="paragraphs">Paragraphs</option>
              <option value="sentences">Sentences</option>
              <option value="words">Words</option>
            </select>
          </div>
          <div class="lor-col" style="max-width:140px;">
            <label>Count</label>
            <input type="number" id="lor-count" min="1" max="100" value="${state.count}" />
          </div>
          <div class="lor-col" style="max-width:160px;">
            <button id="lor-generate" class="lor-btn primary" style="width:100%;">Generate</button>
          </div>
        </div>
        <label class="lor-check"><input type="checkbox" id="lor-classic" ${state.startClassic ? 'checked' : ''} /> Start with "Lorem ipsum dolor sit amet..."</label>
        <div class="lor-actions">
          <button id="lor-copy" class="lor-btn secondary">Copy</button>
          <button id="lor-download" class="lor-btn secondary">Download .txt</button>
        </div>
        <p id="lor-stats" class="lor-stats"></p>
      </section>

      <section class="lor-card">
        <div id="lor-result" class="lor-result" style="display:none;"></div>
        <div id="lor-empty" class="lor-empty">Click Generate to create placeholder text.</div>
      </section>

      <section class="lor-card">
        <p style="margin:0 0 8px;color:var(--muted);font-size:0.86rem;">Share this exact configuration via link:</p>
        <div class="lor-link" id="lor-link-out">${location.origin}${location.pathname}</div>
        <div class="lor-row" style="margin-top:10px;">
          <button id="lor-link-copy" class="lor-btn secondary">Copy link</button>
        </div>
        <p class="lor-hint">Configuration is encoded in the URL hash — nothing is sent to a server.</p>
      </section>

      <section style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.82rem;line-height:1.5;">
          <strong>Privacy:</strong> 100% client-side. Text is generated in your browser — nothing is uploaded or stored on a server.
        </p>
      </section>
    </div>`;

  const q = (s) => container.querySelector(s);
  const typeSel = q('#lor-type');
  const countIn = q('#lor-count');
  const classicIn = q('#lor-classic');
  const resultOut = q('#lor-result');
  const emptyOut = q('#lor-empty');
  const statsOut = q('#lor-stats');
  const linkOut = q('#lor-link-out');

  typeSel.value = state.type;
  countIn.value = state.count;
  classicIn.checked = !!state.startClassic;

  let currentText = '';

  const saveState = () => {
    localStorage.setItem('lorem:state', JSON.stringify({
      type: typeSel.value,
      count: parseInt(countIn.value, 10) || 3,
      startClassic: classicIn.checked,
      version: 1
    }));
  };

  const updateLink = () => {
    const hash = '#type=' + encodeURIComponent(typeSel.value)
      + '&count=' + encodeURIComponent(countIn.value)
      + '&classic=' + (classicIn.checked ? '1' : '0');
    linkOut.textContent = location.origin + location.pathname + hash;
  };

  const doGenerate = () => {
    const count = Math.min(100, Math.max(1, parseInt(countIn.value, 10) || 1));
    countIn.value = count;
    currentText = generate({ type: typeSel.value, count, startClassic: classicIn.checked });
    resultOut.style.display = '';
    emptyOut.style.display = 'none';
    resultOut.textContent = currentText;
    const words = currentText.trim() ? currentText.trim().split(/\s+/).length : 0;
    const chars = currentText.length;
    const paras = currentText.trim() ? currentText.split(/\n\n+/).length : 0;
    statsOut.textContent = `${paras} paragraph(s) · ${words} words · ${chars} characters`;
    saveState();
    updateLink();
  };

  const applyHash = () => {
    const hash = location.hash || '';
    const params = {};
    hash.slice(1).split('&').forEach((part) => {
      const eq = part.indexOf('=');
      if (eq > 0) params[part.slice(0, eq)] = decodeURIComponent(part.slice(eq + 1));
    });
    if (params.type) typeSel.value = params.type;
    if (params.count) countIn.value = params.count;
    if (params.classic !== undefined) classicIn.checked = params.classic === '1';
  };

  q('#lor-generate').onclick = doGenerate;
  q('#lor-copy').onclick = () => { if (currentText) copyText(currentText, q('#lor-copy')); };
  q('#lor-download').onclick = () => { if (currentText) downloadText(currentText, 'lorem-ipsum.txt'); };
  q('#lor-link-copy').onclick = () => copyText(linkOut.textContent, q('#lor-link-copy'));

  [typeSel, countIn, classicIn].forEach((el) => {
    const ev = el.tagName === 'SELECT' || el.type === 'checkbox' ? 'change' : 'input';
    el.addEventListener(ev, () => { saveState(); updateLink(); });
  });

  applyHash();
  updateLink();
  // Generate initial text so the page isn't empty
  doGenerate();
}
