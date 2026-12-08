/*
 * AI Email & Cover Letter Writer (BYOK Gemini) — 100% client-side.
 */
import { renderKeyCardHtml, bindKeyCard, callGemini } from './_gemini-helper.js';

const TYPES = ['Professional Email', 'Cold Outreach Email', 'Follow-Up Email', 'Job Cover Letter', 'Resignation Letter', 'Apology / Customer Support'];
const TONES = ['Polite & Professional', 'Friendly & Warm', 'Direct & Concise', 'Persuasive'];

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      ${renderKeyCardHtml()}
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">Email / Letter Details</h3>
        <textarea id="email-prompt" rows="4" placeholder="Describe who you are writing to, the purpose, and key points to include..." style="width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;resize:vertical;"></textarea>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;">
          <select id="email-type" style="padding:7px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.85rem;">
            ${TYPES.map((t) => `<option value="${t}">${t}</option>`).join('')}
          </select>
          <select id="email-tone" style="padding:7px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.85rem;">
            ${TONES.map((t) => `<option value="${t}">${t}</option>`).join('')}
          </select>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
          <button id="email-run" class="btn-primary" style="padding:8px 16px;font-size:0.88rem;">Write Email</button>
          <button id="email-copy" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Copy</button>
          <button id="email-sample" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Try Sample</button>
        </div>
        <p id="email-error" style="margin:8px 0 0;color:#ef4444;font-size:0.85rem;display:none;"></p>
        <p id="email-status" style="margin:8px 0 0;color:var(--muted);font-size:0.82rem;display:none;"></p>
      </section>
      <section id="email-output-card" style="display:none;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1rem;">Draft</h3>
        <div id="email-output" style="white-space:pre-wrap;line-height:1.75;font-size:0.93rem;color:var(--text);"></div>
      </section>
    </div>
  `;
  bindKeyCard(container);

  const promptEl = container.querySelector('#email-prompt');
  const typeEl = container.querySelector('#email-type');
  const toneEl = container.querySelector('#email-tone');
  const runBtn = container.querySelector('#email-run');
  const copyBtn = container.querySelector('#email-copy');
  const sampleBtn = container.querySelector('#email-sample');
  const errEl = container.querySelector('#email-error');
  const statusEl = container.querySelector('#email-status');
  const outCard = container.querySelector('#email-output-card');
  const outEl = container.querySelector('#email-output');

  sampleBtn.addEventListener('click', () => {
    promptEl.value = 'Following up with a client (Sarah) after sending a web design proposal 5 days ago. Ask if she has any questions and offer a quick 15-minute call.';
  });

  copyBtn.addEventListener('click', async () => {
    if (!outEl.textContent) return;
    await navigator.clipboard.writeText(outEl.textContent);
    statusEl.textContent = 'Copied to clipboard!';
    statusEl.style.display = 'block';
  });

  runBtn.addEventListener('click', async () => {
    errEl.style.display = 'none';
    const details = promptEl.value.trim();
    if (!details) {
      errEl.textContent = 'Please describe what you want to write.';
      errEl.style.display = 'block';
      return;
    }
    statusEl.textContent = 'Drafting...';
    statusEl.style.display = 'block';
    runBtn.disabled = true;
    try {
      const prompt = `Write a ${typeEl.value} in a ${toneEl.value} tone. Include a clear Subject line if it is an email, and use clean formatting with placeholders like [Your Name] where needed.\n\nContext: ${details}`;
      const result = await callGemini(prompt, 0.65);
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
