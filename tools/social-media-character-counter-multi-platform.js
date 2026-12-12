/*
 * Social Media Character Counter — Multi-Platform — 100% client-side.
 *
 * Counts characters, words, sentences, hashtags and emojis against the
 * character limits of X/Twitter, Instagram, LinkedIn, TikTok, YouTube,
 * Facebook and Threads. Live per-platform progress bars turn red past the
 * limit, plus reading/speaking time and one-click case/whitespace cleanup.
 * Nothing is uploaded and there is no signup.
 */

const STORAGE_KEY = 'mayaSocialCounterV1';
const MAX_TEXT = 50000;

const PLATFORMS = [
  { key: 'x', label: 'X / Twitter', limit: 280, note: 'post' },
  { key: 'instagram', label: 'Instagram caption', limit: 2200, note: 'caption' },
  { key: 'instagramBio', label: 'Instagram bio', limit: 150, note: 'bio' },
  { key: 'linkedin', label: 'LinkedIn post', limit: 3000, note: 'post' },
  { key: 'tiktok', label: 'TikTok caption', limit: 2200, note: 'caption' },
  { key: 'youtubeTitle', label: 'YouTube title', limit: 100, note: 'title' },
  { key: 'youtubeDesc', label: 'YouTube description', limit: 5000, note: 'description' },
  { key: 'facebook', label: 'Facebook post', limit: 63206, note: 'post' },
  { key: 'threads', label: 'Threads post', limit: 500, note: 'post' }
];

const inputStyle =
  'width:100%;min-height:220px;padding:12px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.9rem;line-height:1.6;box-sizing:border-box;min-width:0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;resize:vertical;';
const btnStyle =
  'padding:8px 12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.82rem;font-weight:600;cursor:pointer;box-sizing:border-box;min-width:0;';
const primaryBtn =
  'padding:8px 12px;border:none;border-radius:8px;background:var(--primary,#6366f1);color:#fff;font-size:0.82rem;font-weight:700;cursor:pointer;box-sizing:border-box;min-width:0;';
const panelStyle =
  'background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:14px;min-width:0;';
const labelStyle = 'font-size:0.74rem;color:var(--muted);display:block;margin-bottom:3px;font-weight:600;text-transform:uppercase;letter-spacing:0.04em;';
const noteStyle = 'font-size:0.76rem;color:var(--muted);margin:6px 0 0;line-height:1.5;';
const chipStyle =
  'display:inline-flex;align-items:center;gap:6px;padding:4px 9px;border-radius:999px;font-size:0.72rem;font-weight:700;';

function el(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; return e; }

function escHtml(v = '') {
  return String(v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function clean(v) { return String(v == null ? '' : v); }

export function mount(container) {
  container.innerHTML = '';
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const saved = raw ? JSON.parse(raw) : null;
    const text = (saved && typeof saved.text === 'string') ? saved.text.slice(0, MAX_TEXT) : '';
  } catch (e) {
    var text = '';
  }

  const wrap = el('div');
  wrap.style.cssText = 'display:grid;gap:12px;width:100%;min-width:0;';
  container.appendChild(wrap);

  /* Header */
  const head = el('section');
  head.style.cssText = panelStyle;
  const h2 = el('h2');
  h2.textContent = 'Social Media Character Counter';
  h2.style.cssText = 'margin:0 0 5px;font-size:1.1rem;';
  const desc = el('p');
  desc.textContent = 'Paste your caption or post and see the character count against X/Twitter, Instagram, LinkedIn, TikTok, YouTube, Facebook and Threads — live progress bars, reading time and cleanup tools. Stays in your browser.';
  desc.style.cssText = 'margin:0;font-size:0.84rem;color:var(--muted);';
  head.appendChild(h2);
  head.appendChild(desc);
  wrap.appendChild(head);

  /* Text input */
  const inPanel = el('section');
  inPanel.style.cssText = panelStyle;
  const inH3 = el('h3');
  inH3.textContent = 'Your caption or post';
  inH3.style.cssText = 'margin:0 0 8px;font-size:0.95rem;';
  const textarea = el('textarea');
  textarea.id = 'smc-text';
  textarea.spellcheck = false;
  textarea.value = text;
  textarea.style.cssText = inputStyle;
  const maxNote = el('div', 'smc-max');
  maxNote.style.cssText = noteStyle;
  maxNote.textContent = `Up to ${MAX_TEXT.toLocaleString()} characters can be pasted here.`;

  const actions = el('div');
  actions.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;min-width:0;';
  const clearBtn = el('button', 'smc-clear');
  clearBtn.type = 'button';
  clearBtn.textContent = '✕ Clear';
  clearBtn.style.cssText = btnStyle;
  const sampleBtn = el('button', 'smc-sample');
  sampleBtn.type = 'button';
  sampleBtn.textContent = 'Try a sample';
  sampleBtn.style.cssText = btnStyle;
  actions.appendChild(clearBtn);
  actions.appendChild(sampleBtn);
  inPanel.appendChild(inH3);
  inPanel.appendChild(textarea);
  inPanel.appendChild(maxNote);
  inPanel.appendChild(actions);
  wrap.appendChild(inPanel);

  /* Summary chips */
  const sumPanel = el('section');
  sumPanel.style.cssText = panelStyle;
  const sumH3 = el('h3');
  sumH3.textContent = 'Counts';
  sumH3.style.cssText = 'margin:0 0 8px;font-size:0.95rem;';
  const chips = el('div');
  chips.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;min-width:0;';
  const chipChars = el('div', 'smc-chip chars');
  const chipWords = el('div', 'smc-chip words');
  const chipSents = el('div', 'smc-chip sentences');
  const chipHash = el('div', 'smc-chip hashtags');
  const chipEmoji = el('div', 'smc-chip emojis');
  const chipRead = el('div', 'smc-chip reading');
  [chipChars, chipWords, chipSents, chipHash, chipEmoji, chipRead].forEach(c => chips.appendChild(c));
  sumPanel.appendChild(sumH3);
  sumPanel.appendChild(chips);
  wrap.appendChild(sumPanel);

  /* Per-platform bars */
  const platPanel = el('section');
  platPanel.style.cssText = panelStyle;
  const platH3 = el('h3');
  platH3.textContent = 'Platform limits';
  platH3.style.cssText = 'margin:0 0 8px;font-size:0.95rem;';
  const platNote = el('p');
  platNote.textContent = 'Each bar fills as you type. Red = over the limit for that platform.';
  platNote.style.cssText = noteStyle;
  const bars = el('div');
  bars.style.cssText = 'display:flex;flex-direction:column;gap:7px;min-width:0;';
  const barEls = {};
  PLATFORMS.forEach(p => {
    const row = el('div');
    row.style.cssText = 'min-width:0;';
    const top = el('div');
    top.style.cssText = 'display:flex;justify-content:space-between;gap:8px;align-items:center;margin-bottom:3px;';
    const name = el('div');
    name.textContent = `${p.label} (${p.limit})`;
    name.style.cssText = 'font-size:0.8rem;font-weight:700;min-width:0;';
    const count = el('div');
    count.id = `smc-count-${p.key}`;
    count.textContent = '0';
    count.style.cssText = 'font-size:0.8rem;font-weight:800;font-variant-numeric:tabular-nums;min-width:26px;text-align:right;';
    top.appendChild(name);
    top.appendChild(count);
    const track = el('div');
    track.style.cssText = 'height:7px;border-radius:999px;background:var(--border);overflow:hidden;width:100%;min-width:0;';
    const fill = el('div', `smc-bar-fill-${p.key}`);
    fill.style.cssText = 'height:100%;width:0%;border-radius:999px;background:var(--primary,#6366f1);transition:width 0.15s,background 0.15s;';
    track.appendChild(fill);
    const status = el('div');
    status.id = `smc-status-${p.key}`;
    status.textContent = 'under limit';
    status.style.cssText = 'font-size:0.68rem;color:var(--muted);margin-top:1px;min-width:0;';
    row.appendChild(top);
    row.appendChild(track);
    row.appendChild(status);
    bars.appendChild(row);
    barEls[p.key] = { count, fill, status };
  });
  platPanel.appendChild(platH3);
  platPanel.appendChild(platNote);
  platPanel.appendChild(bars);
  wrap.appendChild(platPanel);

  /* Cleanup tools */
  const cleanPanel = el('section');
  cleanPanel.style.cssText = panelStyle;
  const cleanH3 = el('h3');
  cleanH3.textContent = 'Quick cleanup';
  cleanH3.style.cssText = 'margin:0 0 8px;font-size:0.95rem;';
  const cleanRow = el('div');
  cleanRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;min-width:0;';
  const toUpper = el('button', 'smc-upper');
  toUpper.type = 'button';
  toUpper.textContent = 'UPPERCASE';
  toUpper.style.cssText = btnStyle;
  const toLower = el('button', 'smc-lower');
  toLower.type = 'button';
  toLower.textContent = 'lowercase';
  toLower.style.cssText = btnStyle;
  const toSentence = el('button', 'smc-sentence');
  toSentence.type = 'button';
  toSentence.textContent = 'Sentence case';
  toSentence.style.cssText = btnStyle;
  const stripSpaces = el('button', 'smc-spaces');
  stripSpaces.type = 'button';
  stripSpaces.textContent = 'Remove extra spaces';
  stripSpaces.style.cssText = btnStyle;
  const stripHash = el('button', 'smc-strip-hash');
  stripHash.type = 'button';
  stripHash.textContent = 'Strip hashtags';
  stripHash.style.cssText = btnStyle;
  const stripEmoji = el('button', 'smc-strip-emoji');
  stripEmoji.type = 'button';
  stripEmoji.textContent = 'Strip emojis';
  stripEmoji.style.cssText = btnStyle;
  [toUpper, toLower, toSentence, stripSpaces, stripHash, stripEmoji].forEach(b => cleanRow.appendChild(b));
  cleanPanel.appendChild(cleanH3);
  cleanPanel.appendChild(cleanRow);
  wrap.appendChild(cleanPanel);

  /* Output actions */
  const outPanel = el('section');
  outPanel.style.cssText = panelStyle;
  const outH3 = el('h3');
  outH3.textContent = 'Save & share';
  outH3.style.cssText = 'margin:0 0 8px;font-size:0.95rem;';
  const outRow = el('div');
  outRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;min-width:0;';
  const copyBtn = el('button', 'smc-copy');
  copyBtn.type = 'button';
  copyBtn.textContent = '📋 Copy text';
  copyBtn.style.cssText = primaryBtn;
  const downloadBtn = el('button', 'smc-download');
  downloadBtn.type = 'button';
  downloadBtn.textContent = '⬇️ Download .txt';
  downloadBtn.style.cssText = btnStyle;
  const shareBtn = el('button', 'smc-share');
  shareBtn.type = 'button';
  shareBtn.textContent = '🔗 Copy result link';
  shareBtn.style.cssText = btnStyle;
  outRow.appendChild(copyBtn);
  outRow.appendChild(downloadBtn);
  outRow.appendChild(shareBtn);
  outPanel.appendChild(outH3);
  outPanel.appendChild(outRow);
  wrap.appendChild(outPanel);

  const status = el('div', 'smc-status');
  status.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-top:6px;min-height:18px;';
  wrap.appendChild(status);

  /* Progress overlay (live % indicator per rule 15) */
  const progress = el('div', 'smc-progress');
  progress.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(15,23,42,0.7);z-index:50;align-items:center;justify-content:center;flex-direction:column;color:#fff;';
  const progBar = el('div');
  progBar.style.cssText = 'width:260px;height:8px;border-radius:999px;background:#334155;overflow:hidden;margin-top:12px;';
  const progFill = el('div');
  progFill.style.cssText = 'height:100%;width:0%;border-radius:999px;background:var(--primary,#6366f1);transition:width 0.1s;';
  progBar.appendChild(progFill);
  const progText = el('div');
  progText.style.cssText = 'font-size:0.9rem;font-weight:700;margin-top:10px;';
  progress.appendChild(progText);
  progress.appendChild(progBar);
  container.appendChild(progress);

  /* Model */
  const HASHTAG_RE = /#\w+/g;
  const EMOJI_RE = /\p{Extended_Pictographic}/gu;

  function countText(value) {
    const chars = value.length;
    const trimmed = value.trim();
    const words = trimmed === '' ? 0 : trimmed.split(/\s+/).filter(Boolean).length;
    const sentences = trimmed === '' ? 0 : (value.match(/[.!?]+(?:\s|$)/g) || []).length;
    const hashtags = (value.match(HASHTAG_RE) || []).length;
    const emojis = (value.match(EMOJI_RE) || []).length;
    const readingMinutes = words / 200;
    const speakingMinutes = words / 130;
    return { chars, words, sentences, hashtags, emojis, readingMinutes, speakingMinutes };
  }

  function fmtChip(label, value, color) {
    return `<span style="${chipStyle}background:${color};color:#fff;">${escHtml(label)} ${value}</span>`;
  }

  function render() {
    const value = clean(textarea.value);
    const c = countText(value);

    chipChars.innerHTML = fmtChip('Characters', c.chars, '#6366f1');
    chipWords.innerHTML = fmtChip('Words', c.words, '#10b981');
    chipSents.innerHTML = fmtChip('Sentences', c.sentences, '#f59e0b');
    chipHash.innerHTML = fmtChip('Hashtags', c.hashtags, '#ec4899');
    chipEmoji.innerHTML = fmtChip('Emojis', c.emojis, '#8b5cf6');
    const rt = c.readingMinutes < 1 ? '< 1 min' : `${c.readingMinutes.toFixed(1)} min`;
    chipRead.innerHTML = fmtChip('Reading', rt, '#06b6d4');

    let overAny = false;
    PLATFORMS.forEach(p => {
      const b = barEls[p.key];
      const pct = Math.min(100, Math.round((c.chars / p.limit) * 100));
      b.count.textContent = c.chars.toLocaleString();
      b.fill.style.width = `${pct}%`;
      const over = c.chars > p.limit;
      if (over) overAny = true;
      b.fill.style.background = over ? 'var(--danger,#ef4444)' : 'var(--primary,#6366f1)';
      b.status.textContent = over
        ? `Over by ${(c.chars - p.limit).toLocaleString()} char${c.chars - p.limit === 1 ? '' : 's'}`
        : `${(p.limit - c.chars).toLocaleString()} left`;
      b.status.style.color = over ? 'var(--danger,#ef4444)' : 'var(--muted)';
    });

    status.textContent = overAny
      ? `Over the limit on some platforms — trim ${c.chars} total characters.`
      : `Within all platform limits — ${c.chars} characters total.`;

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ text: value.slice(0, MAX_TEXT) }));
    } catch (e) { /* keep in memory */ }
  }

  textarea.addEventListener('input', () => {
    text = textarea.value;
    render();
  });

  clearBtn.addEventListener('click', () => {
    textarea.value = '';
    text = '';
    render();
    status.textContent = 'Cleared.';
  });

  sampleBtn.addEventListener('click', () => {
    const sample = "Just launched our new feature! 🚀 Check it out at https://example.com #launch #product #news What do you think? Drop a comment below.";
    textarea.value = sample;
    text = sample;
    render();
    status.textContent = 'Sample loaded.';
  });

  toUpper.addEventListener('click', () => { textarea.value = textarea.value.toUpperCase(); text = textarea.value; render(); status.textContent = 'Converted to UPPERCASE.'; });
  toLower.addEventListener('click', () => { textarea.value = textarea.value.toLowerCase(); text = textarea.value; render(); status.textContent = 'Converted to lowercase.'; });
  toSentence.addEventListener('click', () => {
    const v = textarea.value.trim();
    if (!v) return;
    textarea.value = v.charAt(0).toUpperCase() + v.slice(1).toLowerCase();
    text = textarea.value;
    render();
    status.textContent = 'Converted to Sentence case.';
  });
  stripSpaces.addEventListener('click', () => {
    textarea.value = textarea.value.replace(/\s+/g, ' ').trim();
    text = textarea.value;
    render();
    status.textContent = 'Extra spaces removed.';
  });
  stripHash.addEventListener('click', () => {
    textarea.value = textarea.value.replace(HASHTAG_RE, '').replace(/\s+/g, ' ').trim();
    text = textarea.value;
    render();
    status.textContent = 'Hashtags removed.';
  });
  stripEmoji.addEventListener('click', () => {
    textarea.value = textarea.value.replace(EMOJI_RE, '').replace(/\s+/g, ' ').trim();
    text = textarea.value;
    render();
    status.textContent = 'Emojis removed.';
  });

  async function copyText(value) {
    if (!value) return false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(value);
        return true;
      }
    } catch (e) { /* fall through */ }
    try {
      const ta = el('textarea');
      ta.value = value;
      ta.setAttribute('readonly', 'readonly');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand && document.execCommand('copy');
      ta.remove();
      return Boolean(ok);
    } catch (e) {
      return false;
    }
  }

  copyBtn.addEventListener('click', async () => {
    const value = clean(textarea.value);
    if (!value) { status.textContent = 'Nothing to copy yet.'; return; }
    const ok = await copyText(value);
    status.textContent = ok ? 'Text copied to the clipboard.' : 'Copy blocked — select the text and copy manually.';
    if (ok) { copyBtn.textContent = '✅ Copied!'; setTimeout(() => { copyBtn.textContent = '📋 Copy text'; }, 1500); }
  });

  downloadBtn.addEventListener('click', () => {
    const value = clean(textarea.value);
    if (!value) { status.textContent = 'Nothing to download yet.'; return; }
    const blob = new Blob([value], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = el('a');
    a.href = url;
    a.download = 'social-media-post.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ } }, 2000);
    status.textContent = 'Downloaded social-media-post.txt.';
  });

  shareBtn.addEventListener('click', async () => {
    const value = clean(textarea.value);
    if (!value) { status.textContent = 'Nothing to share yet.'; return; }
    const payload = JSON.stringify({ text: value });
    const link = `${location.origin}${location.pathname}#smc=${btoa(encodeURIComponent(payload))}`;
    const ok = await copyText(link);
    status.textContent = ok ? 'Result link copied — it reopens this exact text.' : 'Copy blocked — the link is in your address bar.';
    if (ok) { shareBtn.textContent = '✅ Copied!'; setTimeout(() => { shareBtn.textContent = '🔗 Copy result link'; }, 1500); }
  });

  /* Live percentage processing indicator per rule 15 (shown during heavy render) */
  function showProgress(pct, label) {
    progress.style.display = 'flex';
    progText.textContent = label;
    progFill.style.width = `${pct}%`;
  }
  function hideProgress() { progress.style.display = 'none'; }

  /* Load shared result link */
  try {
    if (location.hash && location.hash.indexOf('#smc=') === 0) {
      showProgress(0, 'Loading shared text…');
      const incoming = JSON.parse(decodeURIComponent(atob(location.hash.slice(5))));
      if (incoming && typeof incoming.text === 'string') {
        textarea.value = incoming.text.slice(0, MAX_TEXT);
        text = textarea.value;
        render();
        showProgress(100, 'Shared text loaded.');
        setTimeout(hideProgress, 600);
        try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ }
        status.textContent = 'Shared text loaded from the result link.';
      } else {
        hideProgress();
      }
    }
  } catch (e) { hideProgress(); }

  render();

  if (window.MayaShare && typeof window.MayaShare.attach === 'function') {
    try {
      window.MayaShare.attach(wrap, {
        slug: 'social-media-character-counter-multi-platform',
        title: 'Social Media Character Counter'
      });
    } catch (e) { /* optional helper */ }
  }
}
