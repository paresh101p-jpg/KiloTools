/*
 * Keyword Density & Readability Analyzer — 100% offline client-side.
 */
const STOP_WORDS = new Set(['the','and','is','in','to','of','a','for','on','with','as','by','at','an','be','this','that','it','from','or','are','was','were','but','not','you','your','we','can','will','all','if','more']);

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">Paste Your Article or Web Copy</h3>
        <textarea id="kd-input" rows="7" placeholder="Paste your text here to analyze keyword density, reading time, and readability..." style="width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;resize:vertical;"></textarea>
      </section>
      <section style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;">
        <div style="background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:12px;">
          <div style="font-size:0.78rem;color:var(--muted);">Words</div>
          <div id="kd-words" style="font-size:1.3rem;font-weight:700;">0</div>
        </div>
        <div style="background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:12px;">
          <div style="font-size:0.78rem;color:var(--muted);">Sentences</div>
          <div id="kd-sents" style="font-size:1.3rem;font-weight:700;">0</div>
        </div>
        <div style="background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:12px;">
          <div style="font-size:0.78rem;color:var(--muted);">Reading Time</div>
          <div id="kd-time" style="font-size:1.3rem;font-weight:700;">0 min</div>
        </div>
      </section>
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1rem;">Top Keywords (Excluding Stop Words)</h3>
        <div id="kd-list" style="font-size:0.88rem;color:var(--muted);line-height:1.8;">Start typing or paste text above...</div>
      </section>
    </div>
  `;

  const inputEl = container.querySelector('#kd-input');
  const wordsEl = container.querySelector('#kd-words');
  const sentsEl = container.querySelector('#kd-sents');
  const timeEl = container.querySelector('#kd-time');
  const listEl = container.querySelector('#kd-list');

  inputEl.addEventListener('input', () => {
    const text = inputEl.value.trim();
    if (!text) {
      wordsEl.textContent = '0';
      sentsEl.textContent = '0';
      timeEl.textContent = '0 min';
      listEl.textContent = 'Start typing or paste text above...';
      return;
    }
    const words = text.toLowerCase().match(/[a-z0-9']+/g) || [];
    const sents = text.split(/[.!?]+/).filter((s) => s.trim().length > 0);
    wordsEl.textContent = String(words.length);
    sentsEl.textContent = String(sents.length);
    timeEl.textContent = `${Math.max(1, Math.ceil(words.length / 200))} min`;

    const freq = {};
    for (const w of words) {
      if (w.length < 3 || STOP_WORDS.has(w)) continue;
      freq[w] = (freq[w] || 0) + 1;
    }
    const top = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 12);
    listEl.textContent = top.length
      ? top.map(([w, c]) => `${w}: ${c} (${((c / words.length) * 100).toFixed(1)}%)`).join('\n')
      : 'No significant keywords found yet.';
    listEl.style.whiteSpace = 'pre-wrap';
  });
}
