/*
 * AI Story & Plot Generator (BYOK Gemini) — 100% client-side.
 */
import { renderKeyCardHtml, bindKeyCard, callGemini } from './_gemini-helper.js';

const GENRES = ['Fantasy', 'Sci-Fi', 'Mystery / Thriller', 'Romance', 'Horror', 'Adventure', 'Historical Fiction', 'Children Story'];
const LENGTHS = [
  { value: 'short', label: 'Short (~400 words)' },
  { value: 'medium', label: 'Medium (~800 words)' },
  { value: 'long', label: 'Detailed (~1,400 words)' }
];
const POVS = ['Third Person Limited', 'First Person', 'Third Person Omniscient'];

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      ${renderKeyCardHtml()}
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">Story Prompt & Settings</h3>
        <textarea id="story-prompt" rows="5" placeholder="Describe your story idea, characters, setting, or plot twist..." style="width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;resize:vertical;"></textarea>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;align-items:center;">
          <select id="story-genre" style="padding:7px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.85rem;">
            ${GENRES.map((g) => `<option value="${g}">${g}</option>`).join('')}
          </select>
          <select id="story-length" style="padding:7px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.85rem;">
            ${LENGTHS.map((l) => `<option value="${l.value}">${l.label}</option>`).join('')}
          </select>
          <select id="story-pov" style="padding:7px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.85rem;">
            ${POVS.map((p) => `<option value="${p}">${p}</option>`).join('')}
          </select>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
          <button id="story-run" class="btn-primary" style="padding:8px 16px;font-size:0.88rem;">Generate Story</button>
          <button id="story-continue" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;display:none;">Continue Story</button>
          <button id="story-copy" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Copy</button>
          <button id="story-sample" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Try Sample</button>
        </div>
        <p id="story-error" style="margin:8px 0 0;color:#ef4444;font-size:0.85rem;display:none;"></p>
        <p id="story-status" style="margin:8px 0 0;color:var(--muted);font-size:0.82rem;display:none;"></p>
      </section>
      <section id="story-output-card" style="display:none;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h3 style="margin:0;font-size:1rem;">Generated Story</h3>
          <span id="story-wc" style="font-size:0.8rem;color:var(--muted);">0 words</span>
        </div>
        <div id="story-output" style="white-space:pre-wrap;line-height:1.75;font-size:0.94rem;color:var(--text);"></div>
      </section>
    </div>
  `;
  bindKeyCard(container);

  const promptEl = container.querySelector('#story-prompt');
  const genreEl = container.querySelector('#story-genre');
  const lenEl = container.querySelector('#story-length');
  const povEl = container.querySelector('#story-pov');
  const runBtn = container.querySelector('#story-run');
  const contBtn = container.querySelector('#story-continue');
  const copyBtn = container.querySelector('#story-copy');
  const sampleBtn = container.querySelector('#story-sample');
  const errEl = container.querySelector('#story-error');
  const statusEl = container.querySelector('#story-status');
  const outCard = container.querySelector('#story-output-card');
  const outEl = container.querySelector('#story-output');
  const wcEl = container.querySelector('#story-wc');

  const updateWc = () => {
    const words = outEl.textContent.trim().split(/\s+/).filter(Boolean).length;
    wcEl.textContent = `${words} words`;
  };

  sampleBtn.addEventListener('click', () => {
    promptEl.value = 'A clockmaker in a floating sky-city discovers a pocket watch that can rewind 60 seconds of time, but every rewind erases one memory.';
  });

  copyBtn.addEventListener('click', async () => {
    if (!outEl.textContent) return;
    await navigator.clipboard.writeText(outEl.textContent);
    statusEl.textContent = 'Copied to clipboard!';
    statusEl.style.display = 'block';
  });

  async function generate(isContinue = false) {
    errEl.style.display = 'none';
    const idea = promptEl.value.trim();
    if (!idea && !isContinue) {
      errEl.textContent = 'Please enter a story prompt first.';
      errEl.style.display = 'block';
      return;
    }
    statusEl.textContent = isContinue ? 'Continuing story...' : 'Writing your story...';
    statusEl.style.display = 'block';
    runBtn.disabled = true;
    contBtn.disabled = true;
    try {
      const lenDesc = LENGTHS.find((l) => l.value === lenEl.value)?.label || 'Medium';
      const fullPrompt = isContinue
        ? `Continue the following ${genreEl.value} story in ${povEl.value} POV seamlessly, adding engaging plot progression:\n\n${outEl.textContent}`
        : `Write an original, engaging ${genreEl.value} story in ${povEl.value} POV (${lenDesc}). Include vivid descriptions, natural dialogue, and a compelling arc.\n\nPrompt: ${idea}`;
      const result = await callGemini(fullPrompt, 0.85);
      outEl.textContent = isContinue ? `${outEl.textContent}\n\n${result}` : result;
      outCard.style.display = 'block';
      contBtn.style.display = 'inline-block';
      updateWc();
      statusEl.style.display = 'none';
    } catch (e) {
      errEl.textContent = e.message;
      errEl.style.display = 'block';
      statusEl.style.display = 'none';
    } finally {
      runBtn.disabled = false;
      contBtn.disabled = false;
    }
  }

  runBtn.addEventListener('click', () => generate(false));
  contBtn.addEventListener('click', () => generate(true));
}
