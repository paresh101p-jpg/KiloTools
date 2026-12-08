/*
 * AI Text Cleaner & Markdown Stripper — 100% offline client-side.
 * Removes ChatGPT/Gemini markdown (**bold**, *italics*, # headings, code fences),
 * extra blank lines, and conversational filler.
 */
export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">Paste AI-Generated Text (ChatGPT, Gemini, Claude)</h3>
        <textarea id="atc-input" rows="7" placeholder="Paste text with **bold**, # headings, bullet symbols, or 'Sure, here is...' filler..." style="width:100%;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;resize:vertical;"></textarea>
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:10px;font-size:0.86rem;">
          <label style="display:flex;align-items:center;gap:6px;"><input id="atc-md" type="checkbox" checked/> Strip Markdown (**bold**, # headings, \`code\`)</label>
          <label style="display:flex;align-items:center;gap:6px;"><input id="atc-filler" type="checkbox" checked/> Remove AI filler ("Sure, here is...")</label>
          <label style="display:flex;align-items:center;gap:6px;"><input id="atc-spaces" type="checkbox" checked/> Fix extra blank lines & spaces</label>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
          <button id="atc-run" class="btn-primary" style="padding:8px 16px;font-size:0.88rem;">Clean Text</button>
          <button id="atc-copy" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Copy Clean Text</button>
          <button id="atc-sample" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Try Sample</button>
        </div>
        <p id="atc-status" style="margin:8px 0 0;color:var(--muted);font-size:0.82rem;display:none;"></p>
      </section>
      <section id="atc-out-card" style="display:none;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h3 style="margin:0;font-size:1rem;">Clean Plain Text</h3>
          <span id="atc-wc" style="font-size:0.8rem;color:var(--muted);">0 words</span>
        </div>
        <div id="atc-output" style="white-space:pre-wrap;line-height:1.75;font-size:0.93rem;color:var(--text);"></div>
      </section>
    </div>
  `;

  const inputEl = container.querySelector('#atc-input');
  const mdEl = container.querySelector('#atc-md');
  const fillerEl = container.querySelector('#atc-filler');
  const spacesEl = container.querySelector('#atc-spaces');
  const runBtn = container.querySelector('#atc-run');
  const copyBtn = container.querySelector('#atc-copy');
  const sampleBtn = container.querySelector('#atc-sample');
  const statusEl = container.querySelector('#atc-status');
  const outCard = container.querySelector('#atc-out-card');
  const outEl = container.querySelector('#atc-output');
  const wcEl = container.querySelector('#atc-wc');

  function clean() {
    let text = inputEl.value;
    if (!text.trim()) return;
    if (fillerEl.checked) {
      text = text.replace(/^(sure,|certainly,|here is|here's|of course,|great question!)[^\n]*\n+/i, '');
      text = text.replace(/\n+(let me know if you need|hope this helps|feel free to ask)[^\n]*$/i, '');
    }
    if (mdEl.checked) {
      text = text
        .replace(/```[\s\S]*?```/g, (m) => m.replace(/```[a-z]*\n?/gi, '').replace(/```/g, ''))
        .replace(/^#{1,6}\s+/gm, '')
        .replace(/\*\*(.*?)\*\*/g, '$1')
        .replace(/__(.*?)__/g, '$1')
        .replace(/\*(.*?)\*/g, '$1')
        .replace(/_(.*?)_/g, '$1')
        .replace(/`([^`]+)`/g, '$1')
        .replace(/^\s*[-*+]\s+/gm, '• ');
    }
    if (spacesEl.checked) {
      text = text.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
    }
    outEl.textContent = text;
    outCard.style.display = 'block';
    wcEl.textContent = `${text.split(/\s+/).filter(Boolean).length} words`;
  }

  runBtn.addEventListener('click', clean);
  sampleBtn.addEventListener('click', () => {
    inputEl.value = `Sure, here is a clean summary for your report:\n\n### **Key Takeaways**\n- **Fast Performance:** Loads in under *1 second*.\n- **100% Private:** Runs \`locally\` in your browser.\n\nLet me know if you need anything else!`;
    clean();
  });
  copyBtn.addEventListener('click', async () => {
    if (!outEl.textContent) return;
    await navigator.clipboard.writeText(outEl.textContent);
    statusEl.textContent = 'Copied clean text!';
    statusEl.style.display = 'block';
  });
}
