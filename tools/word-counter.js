/*
 * Word Counter & Text Analyzer — 100% client-side.
 * Live word, character, sentence, paragraph, reading-time and keyword-density
 * analysis as you type. No uploads, no sign-up, everything runs locally.
 */

const inputStyle = 'width:100%;padding:12px;margin-top:8px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.95rem;box-sizing:border-box;font-family:inherit;';
const smallBtn = 'padding:8px 14px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.85rem;font-weight:600;cursor:pointer;';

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
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Top Keywords</h3>
        <div id="wc-keywords" style="display:flex;flex-wrap:wrap;gap:8px;"></div>
        <p id="wc-note" style="margin:10px 0 0;font-size:0.85rem;color:var(--muted);"></p>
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

    // Keyword density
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

    // Keywords
    $('wc-keywords').innerHTML = '';
    if (r.top.length === 0) {
      $('wc-keywords').textContent = 'Start typing to see top keywords.';
      $('wc-keywords').style.color = 'var(--muted)';
      $('wc-note').textContent = '';
    } else {
      const max = r.top[0][1];
      r.top.forEach(([word, count]) => {
        const pct = Math.round((count / max) * 100);
        const el = document.createElement('span');
        el.style.cssText = `display:inline-block;padding:6px 10px;border-radius:999px;background:var(--bg);border:1px solid var(--border-outer);color:var(--text);font-size:0.85rem;font-weight:600;opacity:${0.6 + pct/250};`;
        el.textContent = `${word} (${count})`;
        $('wc-keywords').appendChild(el);
      });
      const densityNote = r.top.map(([w,c]) => `${w}: ${Math.round((c/r.wordCount)*100)}%`).join(' · ');
      $('wc-note').textContent = `Keyword density — ${densityNote}. Letters: ${r.upper} uppercase, ${r.lower} lowercase.`;
    }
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

  render();
}
