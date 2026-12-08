/*
 * AI Paraphraser & Article Rewriter (BYOK Gemini) — 100% client-side.
 */
import { renderKeyCardHtml, bindKeyCard, callGemini } from './_gemini-helper.js';

const MODES = ['Standard (Balanced)', 'Fluency & Grammar', 'Formal & Academic', 'Creative & Engaging', 'Shorten & Concise', 'Plagiarism-Free Unique Rewrite'];

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      ${renderKeyCardHtml()}
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">Original Text to Paraphrase</h3>
        <textarea id="para-input" rows="6" placeholder="Paste your sentence, paragraph, or article to rewrite..." style="width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;resize:vertical;"></textarea>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;align-items:center;">
          <label style="font-size:0.85rem;color:var(--muted);">Mode:</label>
          <select id="para-mode" style="padding:7px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.85rem;">
            ${MODES.map((m) => `<option value="${m}">${m}</option>`).join('')}
          </select>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
          <button id="para-run" class="btn-primary" style="padding:8px 16px;font-size:0.88rem;">Paraphrase Text</button>
          <button id="para-copy" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Copy Result</button>
          <button id="para-sample" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Try Sample</button>
        </div>
        <p id="para-error" style="margin:8px 0 0;color:#ef4444;font-size:0.85rem;display:none;"></p>
        <p id="para-status" style="margin:8px 0 0;color:var(--muted);font-size:0.82rem;display:none;"></p>
      </section>
      <section id="para-output-card" style="display:none;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h3 style="margin:0;font-size:1rem;">Rewritten Output</h3>
          <span id="para-wc" style="font-size:0.8rem;color:var(--muted);">0 words</span>
        </div>
        <div id="para-output" style="white-space:pre-wrap;line-height:1.75;font-size:0.93rem;color:var(--text);"></div>
      </section>
    </div>
  `;
  bindKeyCard(container);

  const inputEl = container.querySelector('#para-input');
  const modeEl = container.querySelector('#para-mode');
  const runBtn = container.querySelector('#para-run');
  const copyBtn = container.querySelector('#para-copy');
  const sampleBtn = container.querySelector('#para-sample');
  const errEl = container.querySelector('#para-error');
  const statusEl = container.querySelector('#para-status');
  const outCard = container.querySelector('#para-output-card');
  const outEl = container.querySelector('#para-output');
  const wcEl = container.querySelector('#para-wc');

  sampleBtn.addEventListener('click', () => {
    inputEl.value = 'Artificial intelligence is rapidly transforming how small businesses create marketing content, allowing teams to produce articles faster while maintaining consistent brand messaging.';
  });

  copyBtn.addEventListener('click', async () => {
    if (!outEl.textContent) return;
    await navigator.clipboard.writeText(outEl.textContent);
    statusEl.textContent = 'Copied to clipboard!';
    statusEl.style.display = 'block';
  });

  runBtn.addEventListener('click', async () => {
    errEl.style.display = 'none';
    const text = inputEl.value.trim();
    if (!text) {
      errEl.textContent = 'Please paste some text to paraphrase.';
      errEl.style.display = 'block';
      return;
    }
    statusEl.textContent = 'Rewriting text...';
    statusEl.style.display = 'block';
    runBtn.disabled = true;
    try {
      const prompt = `Rewrite and paraphrase the following text in "${modeEl.value}" style. Preserve the exact original meaning while using fresh vocabulary and natural sentence structure. Output only the rewritten text:\n\n${text}`;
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
