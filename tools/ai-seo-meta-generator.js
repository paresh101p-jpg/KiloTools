/*
 * AI SEO Meta Description, Title & FAQ Schema Generator (BYOK Gemini) — 100% client-side.
 */
import { renderKeyCardHtml, bindKeyCard, callGemini } from './_gemini-helper.js';

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      ${renderKeyCardHtml()}
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">Page Topic & Target Keyword</h3>
        <input id="seo-kw" type="text" placeholder="Primary keyword (e.g., free pdf redactor online)" style="width:100%;padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;"/>
        <textarea id="seo-desc" rows="3" placeholder="Briefly describe your page, product, or article..." style="width:100%;margin-top:8px;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;resize:vertical;"></textarea>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
          <button id="seo-run" class="btn-primary" style="padding:8px 16px;font-size:0.88rem;">Generate SEO Pack</button>
          <button id="seo-copy" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Copy All</button>
          <button id="seo-sample" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Try Sample</button>
        </div>
        <p id="seo-error" style="margin:8px 0 0;color:#ef4444;font-size:0.85rem;display:none;"></p>
        <p id="seo-status" style="margin:8px 0 0;color:var(--muted);font-size:0.82rem;display:none;"></p>
      </section>
      <section id="seo-output-card" style="display:none;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1rem;">SEO Titles, Meta Descriptions & FAQs</h3>
        <div id="seo-output" style="white-space:pre-wrap;line-height:1.7;font-size:0.9rem;color:var(--text);"></div>
      </section>
    </div>
  `;
  bindKeyCard(container);

  const kwEl = container.querySelector('#seo-kw');
  const descEl = container.querySelector('#seo-desc');
  const runBtn = container.querySelector('#seo-run');
  const copyBtn = container.querySelector('#seo-copy');
  const sampleBtn = container.querySelector('#seo-sample');
  const errEl = container.querySelector('#seo-error');
  const statusEl = container.querySelector('#seo-status');
  const outCard = container.querySelector('#seo-output-card');
  const outEl = container.querySelector('#seo-output');

  sampleBtn.addEventListener('click', () => {
    kwEl.value = 'client-side pdf redactor';
    descEl.value = 'A free browser tool that permanently blacks out sensitive text in PDFs locally without uploading files to any server.';
  });

  copyBtn.addEventListener('click', async () => {
    if (!outEl.textContent) return;
    await navigator.clipboard.writeText(outEl.textContent);
    statusEl.textContent = 'Copied to clipboard!';
    statusEl.style.display = 'block';
  });

  runBtn.addEventListener('click', async () => {
    errEl.style.display = 'none';
    const kw = kwEl.value.trim();
    const desc = descEl.value.trim();
    if (!kw && !desc) {
      errEl.textContent = 'Please enter a keyword or page description.';
      errEl.style.display = 'block';
      return;
    }
    statusEl.textContent = 'Generating SEO pack...';
    statusEl.style.display = 'block';
    runBtn.disabled = true;
    try {
      const prompt = `Generate a complete on-page SEO pack for:\nPrimary Keyword: ${kw}\nPage Summary: ${desc}\n\nInclude:\n1. 3 High-CTR SEO Title Tags (50-60 characters each)\n2. 3 Meta Descriptions (140-158 characters each)\n3. 5 Semantic/LSI Keywords\n4. 4 Search-Intent FAQs with concise answers.`;
      const result = await callGemini(prompt, 0.6);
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
