/*
 * AI Essay, Thesis & Homework Writer (BYOK Gemini) — 100% client-side.
 */
import { renderKeyCardHtml, bindKeyCard, callGemini } from './_gemini-helper.js';

const MODES = ['Argumentative Essay', 'Persuasive Essay', 'Analytical Essay', 'Thesis Statement', 'Research Paper Outline', 'Homework Helper / Step-by-Step'];
const LEVELS = ['High School', 'College / University', 'Simple & Clear'];

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      ${renderKeyCardHtml()}
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">Essay Topic or Assignment Question</h3>
        <textarea id="essay-topic" rows="4" placeholder="Enter your essay topic, thesis idea, or homework question..." style="width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;resize:vertical;"></textarea>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;">
          <select id="essay-mode" style="padding:7px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.85rem;">
            ${MODES.map((m) => `<option value="${m}">${m}</option>`).join('')}
          </select>
          <select id="essay-level" style="padding:7px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.85rem;">
            ${LEVELS.map((l) => `<option value="${l}">${l}</option>`).join('')}
          </select>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
          <button id="essay-run" class="btn-primary" style="padding:8px 16px;font-size:0.88rem;">Generate</button>
          <button id="essay-copy" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Copy</button>
          <button id="essay-sample" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Try Sample</button>
        </div>
        <p id="essay-error" style="margin:8px 0 0;color:#ef4444;font-size:0.85rem;display:none;"></p>
        <p id="essay-status" style="margin:8px 0 0;color:var(--muted);font-size:0.82rem;display:none;"></p>
      </section>
      <section id="essay-output-card" style="display:none;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h3 style="margin:0;font-size:1rem;">Output</h3>
          <span id="essay-wc" style="font-size:0.8rem;color:var(--muted);">0 words</span>
        </div>
        <div id="essay-output" style="white-space:pre-wrap;line-height:1.75;font-size:0.93rem;color:var(--text);"></div>
      </section>
    </div>
  `;
  bindKeyCard(container);

  const topicEl = container.querySelector('#essay-topic');
  const modeEl = container.querySelector('#essay-mode');
  const levelEl = container.querySelector('#essay-level');
  const runBtn = container.querySelector('#essay-run');
  const copyBtn = container.querySelector('#essay-copy');
  const sampleBtn = container.querySelector('#essay-sample');
  const errEl = container.querySelector('#essay-error');
  const statusEl = container.querySelector('#essay-status');
  const outCard = container.querySelector('#essay-output-card');
  const outEl = container.querySelector('#essay-output');
  const wcEl = container.querySelector('#essay-wc');

  sampleBtn.addEventListener('click', () => {
    topicEl.value = 'Should renewable energy subsidies replace fossil fuel subsidies by 2030?';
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
      errEl.textContent = 'Please enter a topic or question.';
      errEl.style.display = 'block';
      return;
    }
    statusEl.textContent = 'Generating...';
    statusEl.style.display = 'block';
    runBtn.disabled = true;
    try {
      const prompt = `Task: ${modeEl.value}. Academic Level: ${levelEl.value}. Write a well-structured, original, clear response with strong arguments and transitions.\n\nTopic/Question: ${topic}`;
      const result = await callGemini(prompt, 0.65);
      outEl.textContent = result;
      outCard.style.display = 'block';
      wcEl.textContent = `${result.split(/\s+/).filter(Boolean).length} words`;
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
