/*
 * AI Blog & Paragraph Writer (BYOK Gemini) — 100% client-side.
 */
import { renderKeyCardHtml, bindKeyCard, callGemini } from './_gemini-helper.js';

const MODES = [
  { value: 'blog', label: 'Full SEO Blog Post' },
  { value: 'paragraph', label: 'Single Paragraph' },
  { value: 'outline', label: 'Blog Outline (H2/H3)' },
  { value: 'intro', label: 'Hook Introduction' },
  { value: 'expand', label: 'Expand Existing Text' }
];
const TONES = ['Informative & SEO-Friendly', 'Conversational', 'Professional', 'Persuasive', 'Simple & Clear'];

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      ${renderKeyCardHtml()}
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">Topic, Keywords & Format</h3>
        <textarea id="blog-topic" rows="4" placeholder="Enter your blog topic, title, or paragraph to expand..." style="width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;resize:vertical;"></textarea>
        <input id="blog-keywords" type="text" placeholder="Target SEO keywords (optional, comma-separated)" style="width:100%;margin-top:8px;padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing:border-box;"/>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;">
          <select id="blog-mode" style="padding:7px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.85rem;">
            ${MODES.map((m) => `<option value="${m.value}">${m.label}</option>`).join('')}
          </select>
          <select id="blog-tone" style="padding:7px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.85rem;">
            ${TONES.map((t) => `<option value="${t}">${t}</option>`).join('')}
          </select>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
          <button id="blog-run" class="btn-primary" style="padding:8px 16px;font-size:0.88rem;">Generate Content</button>
          <button id="blog-copy" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Copy</button>
          <button id="blog-sample" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Try Sample</button>
        </div>
        <p id="blog-error" style="margin:8px 0 0;color:#ef4444;font-size:0.85rem;display:none;"></p>
        <p id="blog-status" style="margin:8px 0 0;color:var(--muted);font-size:0.82rem;display:none;"></p>
      </section>
      <section id="blog-output-card" style="display:none;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h3 style="margin:0;font-size:1rem;">Generated Content</h3>
          <span id="blog-wc" style="font-size:0.8rem;color:var(--muted);">0 words</span>
        </div>
        <div id="blog-output" style="white-space:pre-wrap;line-height:1.75;font-size:0.93rem;color:var(--text);"></div>
      </section>
    </div>
  `;
  bindKeyCard(container);

  const topicEl = container.querySelector('#blog-topic');
  const kwEl = container.querySelector('#blog-keywords');
  const modeEl = container.querySelector('#blog-mode');
  const toneEl = container.querySelector('#blog-tone');
  const runBtn = container.querySelector('#blog-run');
  const copyBtn = container.querySelector('#blog-copy');
  const sampleBtn = container.querySelector('#blog-sample');
  const errEl = container.querySelector('#blog-error');
  const statusEl = container.querySelector('#blog-status');
  const outCard = container.querySelector('#blog-output-card');
  const outEl = container.querySelector('#blog-output');
  const wcEl = container.querySelector('#blog-wc');

  sampleBtn.addEventListener('click', () => {
    topicEl.value = 'How to Improve Core Web Vitals for Better Google Rankings in 2026';
    kwEl.value = 'Core Web Vitals, LCP, INP, page speed SEO';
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
      errEl.textContent = 'Please enter a topic or text first.';
      errEl.style.display = 'block';
      return;
    }
    statusEl.textContent = 'Generating content...';
    statusEl.style.display = 'block';
    runBtn.disabled = true;
    try {
      const kw = kwEl.value.trim() ? `Naturally include these target keywords: ${kwEl.value.trim()}.` : '';
      const modeLabel = MODES.find((m) => m.value === modeEl.value)?.label || 'Blog Post';
      const prompt = `Act as an expert SEO content writer. Task: ${modeLabel}. Tone: ${toneEl.value}. ${kw}\nUse clear headings (Markdown ## / ###) where appropriate and write engaging, human-sounding, original text.\n\nTopic/Input: ${topic}`;
      const result = await callGemini(prompt, 0.7);
      outEl.textContent = result;
      outCard.style.display = 'block';
      const words = result.split(/\s+/).filter(Boolean).length;
      wcEl.textContent = `${words} words`;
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
