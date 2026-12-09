/*
 * Word Counter & Text Analyzer — 100% client-side.
 * Live word, character, sentence, paragraph, reading-time and keyword-density
 * analysis as you type. No uploads, no sign-up, everything runs locally.
 * Also includes readability scores, a keyword density table, text quick
 * actions, a text-to-speech preview and a goal-based progress tracker.
 */

const inputStyle = 'width:100%;padding:12px;margin-top:8px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.95rem;box-sizing:border-box;font-family:inherit;';
const smallBtn = 'padding:8px 14px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.85rem;font-weight:600;cursor:pointer;';
const filterInput = 'width:100%;min-width:120px;padding:6px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.85rem;box-sizing:border-box;';
const goalInput = 'width:100%;min-width:120px;padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">Paste or type your text</h3>
        <textarea id="wc-text" rows="10" placeholder="Type or paste text here to analyze it live…" style="${inputStyle}min-height:220px;resize:vertical;"></textarea>
        <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">
          <button type="button" id="wc-sample" style="${smallBtn}">Load Sample</button>
          <button type="button" id="wc-clear" style="${smallBtn}">Clear</button>
          <button type="button" id="wc-copy" style="${smallBtn}">Copy Text</button>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;">Live Stats</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:14px 12px;text-align:center;">
            <div style="font-size:0.78rem;opacity:0.75;">Words</div>
            <div id="wc-words" style="font-size:1.7rem;font-weight:800;">0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:14px 12px;text-align:center;">
            <div style="font-size:0.78rem;opacity:0.75;">Characters</div>
            <div id="wc-chars" style="font-size:1.7rem;font-weight:800;">0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:14px 12px;text-align:center;">
            <div style="font-size:0.78rem;opacity:0.75;">Chars (no spaces)</div>
            <div id="wc-chars-nospaces" style="font-size:1.7rem;font-weight:800;">0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:14px 12px;text-align:center;">
            <div style="font-size:0.78rem;opacity:0.75;">Sentences</div>
            <div id="wc-sentences" style="font-size:1.7rem;font-weight:800;">0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:14px 12px;text-align:center;">
            <div style="font-size:0.78rem;opacity:0.75;">Paragraphs</div>
            <div id="wc-paragraphs" style="font-size:1.7rem;font-weight:800;">0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:14px 12px;text-align:center;">
            <div style="font-size:0.78rem;opacity:0.75;">Reading Time</div>
            <div id="wc-reading" style="font-size:1.7rem;font-weight:800;">0 min</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:14px 12px;text-align:center;">
            <div style="font-size:0.78rem;opacity:0.75;">Speaking Time</div>
            <div id="wc-speaking" style="font-size:1.7rem;font-weight:800;">0 min</div>
          </div>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:12px;min-width:0;">
          <h3 style="margin:0;font-size:1.05rem;">Keyword Density</h3>
          <label style="display:flex;align-items:center;gap:6px;font-size:0.85rem;color:var(--text);cursor:pointer;margin:0;min-width:0;">
            <input type="checkbox" id="wc-kw-stopwords"> Include stop words
          </label>
          <input type="text" id="wc-kw-filter" placeholder="Filter words…" style="${filterInput}min-width:0;">
        </div>
        <div style="overflow:auto;width:100%;min-width:0;">
          <table id="wc-keywords" style="width:100%;border-collapse:collapse;">
            <thead>
              <tr>
                <th style="text-align:left;padding:8px 10px;font-size:0.8rem;color:var(--muted);border-bottom:1px solid var(--border-outer);font-weight:600;">Word / Phrase</th>
                <th style="padding:8px 10px;font-size:0.8rem;color:var(--muted);border-bottom:1px solid var(--border-outer);font-weight:600;width:80px;">Count</th>
                <th style="padding:8px 10px;font-size:0.8rem;color:var(--muted);border-bottom:1px solid var(--border-outer);font-weight:600;width:90px;">Density</th>
              </tr>
            </thead>
            <tbody id="wc-kw-rows"></tbody>
          </table>
        </div>
        <p id="wc-note" style="margin:10px 0 0;font-size:0.85rem;color:var(--muted);"></p>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;">Readability Score</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:14px 12px;text-align:center;">
            <div style="font-size:0.78rem;opacity:0.75;">Flesch Reading Ease</div>
            <div id="wc-flesch" style="font-size:1.7rem;font-weight:800;">—</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:14px 12px;text-align:center;">
            <div style="font-size:0.78rem;opacity:0.75;">Flesch-Kincaid Grade</div>
            <div id="wc-fk-grade" style="font-size:1.7rem;font-weight:800;">—</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:14px 12px;text-align:center;">
            <div style="font-size:0.78rem;opacity:0.75;">Gunning Fog</div>
            <div id="wc-fog" style="font-size:1.7rem;font-weight:800;">—</div>
          </div>
        </div>
        <div style="margin-top:12px;padding:12px;border-radius:10px;background:var(--bg);border:1px solid var(--border-outer);text-align:center;">
          <div style="font-size:0.78rem;color:var(--muted);">Reading level</div>
          <div id="wc-readability-label" style="font-size:1.5rem;font-weight:800;">No text yet</div>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Quick Text Actions</h3>
        <div style="display:flex;flex-wrap:wrap;gap:8px;min-width:0;">
          <button type="button" id="wc-trim-spaces" style="${smallBtn}">Remove Extra Spaces</button>
          <button type="button" id="wc-strip-breaks" style="${smallBtn}">Strip Line Breaks</button>
          <button type="button" id="wc-straight-quotes" style="${smallBtn}">Smart → Straight Quotes</button>
          <button type="button" id="wc-remove-dup-lines" style="${smallBtn}">Remove Duplicate Lines</button>
        </div>
        <p id="wc-transform-note" style="margin:10px 0 0;font-size:0.85rem;color:var(--muted);"></p>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;min-width:0;">
          <span id="wc-tts-label" style="font-size:0.9rem;font-weight:600;">Read Aloud</span>
          <button type="button" id="wc-tts-play" style="${smallBtn}">Play</button>
          <button type="button" id="wc-tts-stop" style="${smallBtn}">Stop</button>
          <span id="wc-tts-status" style="font-size:0.82rem;color:var(--muted);">Ready</span>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;min-width:0;">
          <label style="margin:0;font-size:0.9rem;font-weight:600;">Target word count</label>
          <input type="number" id="wc-goal-input" min="0" placeholder="0" style="${goalInput}min-width:0;">
        </div>
        <div style="margin-top:10px;width:100%;height:8px;background:var(--bg);border:1px solid var(--border-outer);border-radius:4px;overflow:hidden;min-width:0;">
          <div id="wc-goal-bar" style="width:0%;height:100%;background:var(--accent);transition:width 0.3s ease;"></div>
        </div>
        <div id="wc-goal-text" style="margin-top:6px;font-size:0.9rem;font-weight:600;min-width:0;">No goal set</div>
        <div id="wc-goal-state" style="margin-top:6px;font-size:0.82rem;color:var(--muted);min-width:0;"></div>
      </section>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  const STOP_WORDS = new Set([
    'the','be','to','of','and','a','in','that','have','i','it','for','not','on','with','he','as','you','do','at',
    'this','but','his','by','from','they','we','say','her','she','or','an','will','my','one','all','would','there',
    'their','what','so','up','out','if','about','who','get','which','go','me','when','make','can','like','time',
    'no','just','him','know','take','people','into','year','your','good','some','could','them','see','other','than',
    'then','now','look','only','come','its','over','think','also','back','after','use','two','how','our','work',
    'first','well','way','even','new','want','because','any','these','give','day','most','us','is','are','was','were',
    'been','has','had','am','does','did','a','an','the','and','or','of','to','in','for','on','with','at','by','from',
    'as','is','it','you','that','he','she','they','we','i','me','him','her','them','his','hers','their','my','your'
  ]);

  let stopWordsIncluded = false;
  let currentUtterance = null;

  function countSyllables(word) {
    const w = word.toLowerCase().replace(/[^a-z]/g, '');
    if (!w) return 0;
    const groups = w.match(/[aeiouy]+/g);
    let count = groups ? groups.length : 0;
    if (w.endsWith('e') && count > 1) count--;
    return Math.max(1, count);
  }

  function readability(text) {
    const trimmed = text.trim();
    const words = trimmed === '' ? [] : trimmed.split(/\s+/);
    const wordCount = words.length;
    const sentenceParts = trimmed === '' ? [] : trimmed.split(/[.!?]+[\s]+|[.!?]+$/).filter((s) => s.trim().length > 0);
    const sentenceCount = trimmed === '' ? 0 : Math.max(1, sentenceParts.length);
    if (wordCount === 0 || sentenceCount === 0) return null;
    const syllables = words.reduce((sum, w) => sum + countSyllables(w), 0);
    const complex = words.filter((w) => countSyllables(w) >= 3).length;
    const flesch = 206.835 - 1.015 * (wordCount / sentenceCount) - 84.6 * (syllables / wordCount);
    const fk = 0.39 * (wordCount / sentenceCount) + 11.8 * (syllables / wordCount) - 15.59;
    const fog = 0.4 * ((wordCount / sentenceCount) + 100 * (complex / wordCount));
    return { flesch, fk, fog };
  }

  function readabilityLabel(grade) {
    if (grade <= 5) return 'Very Easy';
    if (grade <= 8) return 'Easy';
    if (grade <= 10) return 'Fairly Easy';
    if (grade <= 12) return 'Standard';
    if (grade <= 14) return 'Fairly Difficult';
    if (grade <= 16) return 'Difficult';
    return 'Very Difficult';
  }

  function analyze(text) {
    const trimmed = text.trim();
    const words = trimmed === '' ? [] : trimmed.split(/\s+/);
    const wordCount = words.length;

    const charCount = text.length;
    const charNoSpaces = text.replace(/\s/g, '').length;

    // Sentences: split on . ! ? followed by space or end
    const sentenceParts = trimmed === '' ? [] : trimmed.split(/[.!?]+[\s]+|[.!?]+$/).filter((s) => s.trim().length > 0);
    const sentenceCount = trimmed === '' ? 0 : Math.max(1, sentenceParts.length);

    // Paragraphs: split on blank lines
    const paragraphs = trimmed === '' ? [] : text.split(/\n\s*\n/).filter((p) => p.trim().length > 0);
    const paragraphCount = paragraphs.length;

    // Reading time: ~225 wpm; Speaking time: ~130 wpm
    const readingMin = Math.max(1, Math.round(wordCount / 225));
    const speakingMin = Math.max(1, Math.round(wordCount / 130));

    // Keyword density (single words)
    const freq = {};
    const cleanWords = words.map((w) => w.toLowerCase().replace(/[^a-z0-9']/g, ''));
    cleanWords.forEach((w) => {
      if (w.length > 2 && !STOP_WORDS.has(w)) freq[w] = (freq[w] || 0) + 1;
    });
    const top = Object.entries(freq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);

    // Letter case stats
    let upper = 0, lower = 0;
    for (const ch of text) {
      if (ch >= 'A' && ch <= 'Z') upper++;
      else if (ch >= 'a' && ch <= 'z') lower++;
    }

    return { wordCount, charCount, charNoSpaces, sentenceCount, paragraphCount,
             readingMin, speakingMin, top, upper, lower };
  }

  function wordFrequencies(text, includeStopWords) {
    const trimmed = text.trim();
    const words = trimmed === '' ? [] : trimmed.split(/\s+/);
    const clean = words.map((w) => w.toLowerCase().replace(/[^a-z0-9']/g, ''))
      .filter((w) => w.length > 2 && (includeStopWords || !STOP_WORDS.has(w)));

    const unigrams = {};
    clean.forEach((w) => { unigrams[w] = (unigrams[w] || 0) + 1; });

    const bigrams = {};
    for (let i = 0; i < clean.length - 1; i++) {
      const b = clean[i] + ' ' + clean[i + 1];
      bigrams[b] = (bigrams[b] || 0) + 1;
    }
    return { unigrams, bigrams };
  }

  function renderKeywords() {
    const text = $('wc-text').value;
    const r = analyze(text);
    const { unigrams, bigrams } = wordFrequencies(text, stopWordsIncluded);
    const rows = [];
    Object.entries(unigrams).forEach(([term, count]) => rows.push({ term, count }));
    Object.entries(bigrams).forEach(([term, count]) => rows.push({ term, count }));
    rows.sort((a, b) => b.count - a.count || a.term.localeCompare(b.term));

    const filter = $('wc-kw-filter').value.toLowerCase();
    const tbody = $('wc-kw-rows');
    tbody.innerHTML = '';
    let shown = 0;
    for (const row of rows) {
      if (filter && !row.term.includes(filter)) continue;
      if (shown >= 25) break;
      const tr = document.createElement('tr');
      tr.style.cssText = 'border-bottom:1px solid var(--border-outer);';
      const tdTerm = document.createElement('td');
      tdTerm.style.cssText = 'padding:8px 10px;font-size:0.88rem;color:var(--text);';
      tdTerm.textContent = row.term;
      const tdCount = document.createElement('td');
      tdCount.style.cssText = 'padding:8px 10px;font-size:0.88rem;color:var(--text);width:80px;';
      tdCount.textContent = row.count;
      const pct = r.wordCount ? (row.count / r.wordCount * 100) : 0;
      const tdPct = document.createElement('td');
      tdPct.style.cssText = 'padding:8px 10px;font-size:0.88rem;color:var(--muted);width:90px;';
      tdPct.textContent = pct.toFixed(1) + '%';
      tr.appendChild(tdTerm);
      tr.appendChild(tdCount);
      tr.appendChild(tdPct);
      tbody.appendChild(tr);
      shown++;
    }
    if (shown === 0) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 3;
      td.style.cssText = 'padding:10px;color:var(--muted);font-size:0.85rem;text-align:center;';
      td.textContent = 'No keywords yet. Start typing.';
      tr.appendChild(td);
      tbody.appendChild(tr);
    }

    const max = r.top.length ? r.top[0][1] : 0;
    const densityNote = r.top.map(([w, c]) => `${w}: ${Math.round((c / r.wordCount) * 100)}%`).join(' · ');
    $('wc-note').textContent = r.top.length
      ? `Keyword density — ${densityNote}. Letters: ${r.upper} uppercase, ${r.lower} lowercase.`
      : `Letters: ${r.upper} uppercase, ${r.lower} lowercase.`;
  }

  function parseGoal() {
    const v = parseFloat($('wc-goal-input').value);
    return isFinite(v) ? v : null;
  }

  function renderGoal(text, wordCount) {
    const goal = parseGoal();
    const bar = $('wc-goal-bar');
    const textEl = $('wc-goal-text');
    const stateEl = $('wc-goal-state');
    if (!goal || goal <= 0) {
      bar.style.width = '0%';
      bar.style.background = 'var(--accent)';
      textEl.textContent = 'No goal set';
      stateEl.textContent = '';
      return;
    }
    const pct = Math.min(100, Math.round((wordCount / goal) * 100));
    bar.style.width = pct + '%';
    bar.style.background = 'var(--accent)';
    textEl.textContent = `${wordCount.toLocaleString()} of ${goal.toLocaleString()} words (${pct}%)`;
    if (wordCount >= goal) {
      stateEl.textContent = 'Goal reached!';
      stateEl.style.color = 'var(--accent)';
      stateEl.style.fontWeight = '600';
    } else {
      stateEl.textContent = `${(goal - wordCount).toLocaleString()} words to go`;
      stateEl.style.color = 'var(--muted)';
      stateEl.style.fontWeight = '400';
    }
  }

  function transformText(kind) {
    const ta = $('wc-text');
    let t = ta.value;
    if (kind === 'spaces') {
      t = t.split('\n').map((line) => line.replace(/[ \t]+/g, ' ').trim()).join('\n');
      $('wc-transform-note').textContent = 'Extra spaces removed.';
    } else if (kind === 'breaks') {
      t = t.replace(/\n/g, ' ').replace(/[ \t]+/g, ' ').trim();
      $('wc-transform-note').textContent = 'Line breaks stripped.';
    } else if (kind === 'quotes') {
      t = t.replace(/[\u2018\u2019\u201A\u201B]/g, "'").replace(/[\u201C\u201D\u201E\u201F]/g, '"');
      $('wc-transform-note').textContent = 'Smart quotes converted to straight quotes.';
    } else if (kind === 'duplines') {
      const seen = new Set();
      t = t.split('\n').filter((line) => {
        if (seen.has(line)) return false;
        seen.add(line);
        return true;
      }).join('\n');
      $('wc-transform-note').textContent = 'Duplicate lines removed.';
    }
    ta.value = t;
    render();
  }

  function render() {
    const text = $('wc-text').value;
    const r = analyze(text);

    $('wc-words').textContent = r.wordCount.toLocaleString();
    $('wc-chars').textContent = r.charCount.toLocaleString();
    $('wc-chars-nospaces').textContent = r.charNoSpaces.toLocaleString();
    $('wc-sentences').textContent = r.sentenceCount.toLocaleString();
    $('wc-paragraphs').textContent = r.paragraphCount.toLocaleString();
    $('wc-reading').textContent = `${r.readingMin} min`;
    $('wc-speaking').textContent = `${r.speakingMin} min`;

    // Readability
    const read = readability(text);
    if (read) {
      $('wc-flesch').textContent = read.flesch.toFixed(1);
      $('wc-fk-grade').textContent = read.fk.toFixed(1);
      $('wc-fog').textContent = read.fog.toFixed(1);
      const label = readabilityLabel(read.fk);
      $('wc-readability-label').textContent = `${label} — Grade ${Math.round(read.fk)}`;
    } else {
      $('wc-flesch').textContent = '—';
      $('wc-fk-grade').textContent = '—';
      $('wc-fog').textContent = '—';
      $('wc-readability-label').textContent = 'No text yet';
    }

    // Keyword density table
    renderKeywords();

    // Goal tracker
    renderGoal(text, r.wordCount);
  }

  const synth = window.speechSynthesis || null;
  const supportsTTS = !!(synth && window.SpeechSynthesisUtterance);
  const ttsLabel = $('wc-tts-label');
  const ttsStatus = $('wc-tts-status');
  if (!supportsTTS) {
    $('wc-tts-play').disabled = true;
    $('wc-tts-stop').disabled = true;
    ttsLabel.textContent = 'Text-to-speech (not supported)';
    ttsStatus.textContent = 'Unavailable in this browser';
  }

  function speakText() {
    if (!supportsTTS) return;
    const text = $('wc-text').value.trim();
    if (!text) {
      ttsStatus.textContent = 'Nothing to speak';
      return;
    }
    try {
      synth.cancel();
      const u = new window.SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = 1;
      u.onstart = () => { ttsStatus.textContent = 'Speaking…'; };
      u.onend = () => { ttsStatus.textContent = 'Ready'; };
      u.onerror = () => { ttsStatus.textContent = 'Ready'; };
      currentUtterance = u;
      synth.speak(u);
    } catch (err) {
      ttsStatus.textContent = 'Playback unavailable';
    }
  }

  function stopSpeech() {
    if (!synth) return;
    synth.cancel();
    currentUtterance = null;
    ttsStatus.textContent = 'Ready';
  }

  $('wc-text').addEventListener('input', render);
  $('wc-clear').addEventListener('click', () => { $('wc-text').value = ''; render(); });
  $('wc-copy').addEventListener('click', () => {
    navigator.clipboard.writeText($('wc-text').value).then(() => {
      const old = $('wc-copy').textContent;
      $('wc-copy').textContent = 'Copied!';
      setTimeout(() => { $('wc-copy').textContent = old; }, 1400);
    });
  });
  $('wc-sample').addEventListener('click', () => {
    $('wc-text').value = 'Tools Maya builds 100% local, client-side browser utilities that never upload your data. ' +
      'From BMI and tax calculators to PDF and image tools, everything runs instantly on your device. ' +
      'Privacy-first, ad-free, no sign-up, no usage limits — fast and reliable on mobile and desktop.';
    render();
  });

  // Keyword density controls
  $('wc-kw-stopwords').addEventListener('change', () => {
    stopWordsIncluded = $('wc-kw-stopwords').checked;
    renderKeywords();
  });
  $('wc-kw-filter').addEventListener('input', renderKeywords);

  // Quick text actions
  $('wc-trim-spaces').addEventListener('click', () => transformText('spaces'));
  $('wc-strip-breaks').addEventListener('click', () => transformText('breaks'));
  $('wc-straight-quotes').addEventListener('click', () => transformText('quotes'));
  $('wc-remove-dup-lines').addEventListener('click', () => transformText('duplines'));

  // Text-to-speech
  $('wc-tts-play').addEventListener('click', speakText);
  $('wc-tts-stop').addEventListener('click', stopSpeech);

  // Goal tracker
  try {
    const saved = localStorage.getItem('kt-wc-goal');
    if (saved) $('wc-goal-input').value = saved;
  } catch {}
  $('wc-goal-input').addEventListener('input', () => {
    const g = parseGoal();
    try {
      if (g !== null && g >= 0) localStorage.setItem('kt-wc-goal', String(g));
    } catch {}
    render();
  });

  render();
}
