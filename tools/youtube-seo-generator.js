/*
 * YouTube Title, Tags & Script Generator (BYOK Gemini) — 100% client-side.
 */
import { renderKeyCardHtml, bindKeyCard, callGemini } from './_gemini-helper.js';

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      ${renderKeyCardHtml()}
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">Video Topic & Format</h3>
        <textarea id="yt-topic" rows="3" placeholder="What is your YouTube video about?" style="width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;resize:vertical;"></textarea>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
          <button id="yt-run" class="btn-primary" style="padding:8px 16px;font-size:0.88rem;">Generate YouTube SEO</button>
          <button id="yt-copy" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Copy All</button>
          <button id="yt-sample" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Try Sample</button>
        </div>
        <p id="yt-error" style="margin:8px 0 0;color:#ef4444;font-size:0.85rem;display:none;"></p>
        <p id="yt-status" style="margin:8px 0 0;color:var(--muted);font-size:0.82rem;display:none;"></p>
      </section>
      <section id="yt-output-card" style="display:none;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1rem;">YouTube Titles, Description, Tags & Hook</h3>
        <div id="yt-output" style="white-space:pre-wrap;line-height:1.7;font-size:0.9rem;color:var(--text);"></div>
      </section>
    </div>
  `;
  bindKeyCard(container);

  const topicEl = container.querySelector('#yt-topic');
  const runBtn = container.querySelector('#yt-run');
  const copyBtn = container.querySelector('#yt-copy');
  const sampleBtn = container.querySelector('#yt-sample');
  const errEl = container.querySelector('#yt-error');
  const statusEl = container.querySelector('#yt-status');
  const outCard = container.querySelector('#yt-output-card');
  const outEl = container.querySelector('#yt-output');

  sampleBtn.addEventListener('click', () => {
    topicEl.value = '5 Free Privacy-First Browser Tools Every Freelancer Needs in 2026';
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
      errEl.textContent = 'Please enter a video topic.';
      errEl.style.display = 'block';
      return;
    }
    statusEl.textContent = 'Generating YouTube SEO pack...';
    statusEl.style.display = 'block';
    runBtn.disabled = true;
    try {
      const prompt = `Create a YouTube SEO & Script pack for the video topic: "${topic}"\n\nInclude:\n1. 5 High-CTR Viral Video Titles (under 65 chars)\n2. SEO-Optimized Video Description (with timestamps placeholder)\n3. 15 Comma-Separated YouTube Tags\n4. 30-Second Opening Hook Script.`;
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
