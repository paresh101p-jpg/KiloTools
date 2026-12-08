/*
 * AI Poem, Song & Rap Lyrics Generator (BYOK Gemini) — 100% client-side.
 */
import { renderKeyCardHtml, bindKeyCard, callGemini } from './_gemini-helper.js';

const STYLES = ['Rhyming Poem', 'Song Lyrics (Verse + Chorus)', 'Rap Lyrics (Flow + Punchlines)', 'Haiku (5-7-5)', 'Free Verse Poem', 'Love Poem'];
const MOODS = ['Uplifting', 'Emotional / Deep', 'Romantic', 'Energetic / Hype', 'Dark / Mysterious', 'Funny'];

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      ${renderKeyCardHtml()}
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">Theme, Style & Mood</h3>
        <textarea id="poem-topic" rows="3" placeholder="What should the poem or song be about?" style="width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;resize:vertical;"></textarea>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;">
          <select id="poem-style" style="padding:7px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.85rem;">
            ${STYLES.map((s) => `<option value="${s}">${s}</option>`).join('')}
          </select>
          <select id="poem-mood" style="padding:7px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.85rem;">
            ${MOODS.map((m) => `<option value="${m}">${m}</option>`).join('')}
          </select>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
          <button id="poem-run" class="btn-primary" style="padding:8px 16px;font-size:0.88rem;">Generate</button>
          <button id="poem-copy" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Copy</button>
          <button id="poem-sample" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Try Sample</button>
        </div>
        <p id="poem-error" style="margin:8px 0 0;color:#ef4444;font-size:0.85rem;display:none;"></p>
        <p id="poem-status" style="margin:8px 0 0;color:var(--muted);font-size:0.82rem;display:none;"></p>
      </section>
      <section id="poem-output-card" style="display:none;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1rem;">Generated Lyrics / Poem</h3>
        <div id="poem-output" style="white-space:pre-wrap;line-height:1.8;font-size:0.95rem;color:var(--text);"></div>
      </section>
    </div>
  `;
  bindKeyCard(container);

  const topicEl = container.querySelector('#poem-topic');
  const styleEl = container.querySelector('#poem-style');
  const moodEl = container.querySelector('#poem-mood');
  const runBtn = container.querySelector('#poem-run');
  const copyBtn = container.querySelector('#poem-copy');
  const sampleBtn = container.querySelector('#poem-sample');
  const errEl = container.querySelector('#poem-error');
  const statusEl = container.querySelector('#poem-status');
  const outCard = container.querySelector('#poem-output-card');
  const outEl = container.querySelector('#poem-output');

  sampleBtn.addEventListener('click', () => {
    topicEl.value = 'Chasing big dreams in a quiet city at midnight';
  });

  copyBtn.addEventListener('click', async () => {
    if (!outEl.textContent) return;
    await navigator.clipboard.writeText(outEl.textContent);
    statusEl.textContent = 'Copied to clipboard!';
    statusEl.style.display = 'block';
  });

  runBtn.addEventListener('click', async () => {
    errEl.style.display = 'none';
    const topic = topicEl.value.trim();
    if (!topic) {
      errEl.textContent = 'Please enter a theme or topic.';
      errEl.style.display = 'block';
      return;
    }
    statusEl.textContent = 'Composing...';
    statusEl.style.display = 'block';
    runBtn.disabled = true;
    try {
      const prompt = `Write an original ${styleEl.value} with a ${moodEl.value} mood about: "${topic}". Focus on rhythm, vivid imagery, and natural rhyme.`;
      const result = await callGemini(prompt, 0.85);
      outEl.textContent = result;
      outCard.style.display = 'block';
      statusEl.style.display = 'none';
    } catch (e) {
      errEl.textContent = e.message;
      errEl.style.display = 'block';
      statusEl.style.display = 'none';
    } finally {
      runBtn.disabled = false;
    }
  });
}
