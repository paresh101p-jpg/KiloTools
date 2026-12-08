/*
 * AI Social Media & Career Bio Writer (BYOK Gemini) — 100% client-side.
 */
import { renderKeyCardHtml, bindKeyCard, callGemini } from './_gemini-helper.js';

const FORMATS = ['LinkedIn Summary / About', 'Job Description', 'Instagram / TikTok Caption + Hashtags', 'Twitter/X Thread', 'Short Video / Reel Script'];

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      ${renderKeyCardHtml()}
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">Details & Format</h3>
        <textarea id="soc-topic" rows="4" placeholder="Describe your role, product, or post idea..." style="width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;resize:vertical;"></textarea>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;">
          <select id="soc-format" style="padding:7px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.85rem;">
            ${FORMATS.map((f) => `<option value="${f}">${f}</option>`).join('')}
          </select>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
          <button id="soc-run" class="btn-primary" style="padding:8px 16px;font-size:0.88rem;">Generate</button>
          <button id="soc-copy" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Copy</button>
          <button id="soc-sample" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Try Sample</button>
        </div>
        <p id="soc-error" style="margin:8px 0 0;color:#ef4444;font-size:0.85rem;display:none;"></p>
        <p id="soc-status" style="margin:8px 0 0;color:var(--muted);font-size:0.82rem;display:none;"></p>
      </section>
      <section id="soc-output-card" style="display:none;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1rem;">Generated Copy</h3>
        <div id="soc-output" style="white-space:pre-wrap;line-height:1.75;font-size:0.93rem;color:var(--text);"></div>
      </section>
    </div>
  `;
  bindKeyCard(container);

  const topicEl = container.querySelector('#soc-topic');
  const formatEl = container.querySelector('#soc-format');
  const runBtn = container.querySelector('#soc-run');
  const copyBtn = container.querySelector('#soc-copy');
  const sampleBtn = container.querySelector('#soc-sample');
  const errEl = container.querySelector('#soc-error');
  const statusEl = container.querySelector('#soc-status');
  const outCard = container.querySelector('#soc-output-card');
  const outEl = container.querySelector('#soc-output');

  sampleBtn.addEventListener('click', () => {
    topicEl.value = 'Full-stack web developer with 5 years of experience building fast privacy-first SaaS tools.';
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
      errEl.textContent = 'Please enter your details or post idea.';
      errEl.style.display = 'block';
      return;
    }
    statusEl.textContent = 'Generating...';
    statusEl.style.display = 'block';
    runBtn.disabled = true;
    try {
      const prompt = `Create an engaging, high-converting ${formatEl.value} based on:\n\n${topic}`;
      const result = await callGemini(prompt, 0.75);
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
