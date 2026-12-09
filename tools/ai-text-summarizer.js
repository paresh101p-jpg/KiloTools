/*
 * AI Text Summarizer & Rewriter (BYOK Gemini) — 100% client-side.
 * Uses the user's own Gemini API key (kept in localStorage only). Zero server
 * cost, no sign-up, nothing is uploaded. All user text is written via
 * textContent — no dynamic code execution and no unsanitized innerHTML with user input.
 */

const STORAGE_KEY = 'kilotools_gemini_key';
const LEGACY_KEY = 'kilotools_ai_summarizer_key';
const MODEL = 'gemini-2.0-flash';
const API_BASE = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

const LENGTH_OPTIONS = [
  { value: 'short', label: 'Short (3-5 bullets)' },
  { value: 'medium', label: 'Medium (6-10 bullets)' },
  { value: 'detailed', label: 'Detailed & comprehensive' }
];
const TONE_OPTIONS = ['Neutral', 'Professional', 'Casual', 'Simple & clear'];

// Summary formats. 'default' keeps the original behaviour; the rest add
// distinct prompt styles while reusing the same length/tone controls.
const FORMAT_OPTIONS = [
  { value: 'default', label: 'Default summary' },
  { value: 'executive', label: 'Executive summary' },
  { value: 'bullets', label: 'TL;DR (bullets)' },
  { value: 'paragraph', label: 'Paragraph summary' },
  { value: 'qa', label: 'Q&A extraction' }
];

// One-click rewrite style presets. Clicking one fills the custom-instructions
// box and starts a rewrite run.
const REWRITE_PRESETS = [
  { label: 'Formal', instruction: 'Rewrite in a formal, professional tone suitable for business or official communication. Preserve all key facts and the original meaning.' },
  { label: 'Casual', instruction: 'Rewrite in a casual, friendly, conversational tone. Keep it easy to read while preserving all key facts.' },
  { label: 'Persuasive', instruction: 'Rewrite to be persuasive and compelling, emphasizing benefits with a clear call to action, while preserving the facts.' },
  { label: 'Academic', instruction: 'Rewrite in an academic tone: precise, objective, and well-structured, preserving all key facts.' },
  { label: 'Pirate', instruction: 'Rewrite in a pirate voice (arrr-style) while keeping all key facts and the original meaning intact.' }
];

const INSTRUCTION_LIMIT = 500;

const SAMPLE = `The Tools Maya suite is a collection of free, privacy-first browser utilities that run entirely on the user's device. Nothing is uploaded to a server, so files and personal data never leave the browser. Tools include US finance calculators, PDF redactors, image converters, password generators, and more. Each tool is built for speed and accuracy, with a focus on everyday workflows for students, freelancers, and small-business owners. Because everything is local, tools work offline after the first visit and impose no sign-up, watermarks, or usage limits.`;

function savedKey() {
  try { return localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_KEY) || ''; } catch { return ''; }
}
function saveKey(key) {
  try {
    localStorage.setItem(STORAGE_KEY, key || '');
    localStorage.setItem(LEGACY_KEY, key || '');
  } catch {}
}
function clearKey() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LEGACY_KEY);
  } catch {}
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">

      <!-- API key -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          <h3 style="margin:0;font-size:1.05rem;">Gemini API key (your own)</h3>
        </div>
        <p style="margin:0 0 10px;color:var(--muted);font-size:0.88rem;line-height:1.5;">
          Enter your Google Gemini API key. It is saved only in this browser's
          localStorage and never sent to Tools Maya. Get one at
          <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener" style="color:var(--cat-color,#6366f1);text-decoration:underline;">Google AI Studio</a>.
        </p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;min-width:0;">
          <input id="ai-key" type="password" placeholder="AIza..." style="flex:1;min-width:140px;padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;"/>
          <button id="ai-save-key" class="btn-primary" style="padding:8px 14px;font-size:0.88rem;">Save key</button>
          <button id="ai-clear-key" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Clear</button>
        </div>
        <div id="ai-key-status" style="margin-top:8px;font-size:0.82rem;color:var(--muted);min-width:0;"></div>
      </section>

      <!-- Input -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9 5 4 2L20 4z"/></svg>
          Your text
        </h3>
        <textarea id="ai-input" rows="7" placeholder="Paste an article, email, or document to summarize or rewrite…" style="width:100%;min-width:0;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;resize:vertical;"></textarea>
        <p id="ai-input-count" style="margin:6px 0 0;color:var(--muted);font-size:0.78rem;min-width:0;">Words 0 · chars 0 · est. tokens ~0 (estimate)</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px;min-width:0;">
          <label style="font-size:0.85rem;color:var(--muted);margin:0;">Mode</label>
          <select id="ai-mode" style="padding:6px 8px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.85rem;">
            <option value="summarize">Summarize</option>
            <option value="rewrite">Rewrite</option>
            <option value="both">Summarize + Rewrite</option>
          </select>
          <label style="font-size:0.85rem;color:var(--muted);margin:0 10px 0 0;">Format</label>
          <select id="ai-format" style="padding:6px 8px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.85rem;">
            ${FORMAT_OPTIONS.map((o) => `<option value="${o.value}">${o.label}</option>`).join('')}
          </select>
          <label style="font-size:0.85rem;color:var(--muted);margin:0 10px 0 0;">Length</label>
          <select id="ai-length" style="padding:6px 8px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.85rem;">
            ${LENGTH_OPTIONS.map((o) => `<option value="${o.value}">${o.label}</option>`).join('')}
          </select>
          <label style="font-size:0.85rem;color:var(--muted);margin:0 10px 0 0;">Tone</label>
          <select id="ai-tone" style="padding:6px 8px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.85rem;">
            ${TONE_OPTIONS.map((t) => `<option value="${t}">${t}</option>`).join('')}
          </select>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-start;margin-top:10px;min-width:0;">
          <div style="flex:1;min-width:0;display:flex;flex-direction:column;">
            <label style="font-size:0.85rem;color:var(--muted);margin:0 0 4px;">Custom instructions (optional, max ${INSTRUCTION_LIMIT} chars)</label>
            <textarea id="ai-instructions" rows="2" maxlength="${INSTRUCTION_LIMIT}" placeholder="Custom instructions appended to the prompt (optional)" style="width:100%;min-width:0;padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing:border-box;resize:vertical;"></textarea>
            <p id="ai-instructions-hint" style="margin:4px 0 0;color:var(--muted);font-size:0.78rem;min-width:0;">Appended to the prompt as your instructions. Nothing is uploaded.</p>
          </div>
          <div id="ai-chips" style="display:flex;gap:6px;flex-wrap:wrap;min-width:0;"></div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;min-width:0;">
          <button id="ai-run" class="btn-primary" style="padding:8px 14px;font-size:0.88rem;">Run</button>
          <button id="ai-copy" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Copy result</button>
          <button id="ai-clear" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Clear</button>
          <button id="ai-sample" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Try sample</button>
        </div>
        <p id="ai-error" style="margin:8px 0 0;color:#ef4444;font-size:0.85rem;display:none;min-width:0;"></p>
        <p id="ai-status" style="margin:8px 0 0;font-size:0.82rem;color:var(--muted);display:none;min-width:0;"></p>
      </section>

      <!-- Output -->
      <section id="ai-output-card" style="display:none;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:0;min-width:0;">
        <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--border-outer);padding:10px 16px;min-width:0;">
          <h3 style="margin:0;font-size:1rem;display:flex;align-items:center;gap:6px;">Result</h3>
          <span id="ai-mode-badge" style="font-size:0.78rem;color:var(--muted);background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;padding:2px 8px;">—</span>
        </div>
        <div id="ai-output" style="padding:14px 16px;border-radius:0 0 14px 14px;background:#f8fafc;color:var(--text);font-size:0.9rem;line-height:1.7;overflow:auto;white-space:pre-wrap;word-break:break-word;min-width:0;"></div>
        <p id="ai-output-count" style="margin:6px 16px 0;color:var(--muted);font-size:0.78rem;min-width:0;">Words 0 · chars 0 · est. tokens ~0 (estimate)</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 16px 14px;min-width:0;">
          <button id="ai-export-md" class="btn-ghost" style="padding:8px 12px;font-size:0.85rem;">Download .md</button>
          <button id="ai-export-txt" class="btn-ghost" style="padding:8px 12px;font-size:0.85rem;">Download .txt</button>
          <button id="ai-print" class="btn-ghost" style="padding:8px 12px;font-size:0.85rem;">Print / Save as PDF</button>
        </div>
      </section>

      <!-- Privacy -->
      <section style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.82rem;line-height:1.5;">
          <strong>Privacy:</strong> This tool is 100% client-side. Your text and API key are sent
          directly to Google's Gemini API from your browser — not to Tools Maya. Nothing is stored on
          our servers and nothing leaves your device except the API request to Google.
        </p>
      </section>

    </div>
  `;

  const keyInput = container.querySelector('#ai-key');
  const saveBtn = container.querySelector('#ai-save-key');
  const clearBtn = container.querySelector('#ai-clear-key');
  const keyStatus = container.querySelector('#ai-key-status');

  keyInput.value = savedKey();
  keyStatus.textContent = savedKey()
    ? 'API key saved in this browser (localStorage only).'
    : 'No API key saved — enter one above to use the tool.';
  keyStatus.style.color = savedKey() ? '#047857' : 'var(--muted)';

  saveBtn.onclick = () => {
    const k = (keyInput.value || '').trim();
    if (!k) {
      keyStatus.textContent = 'Please enter a key.';
      keyStatus.style.color = '#ef4444';
      return;
    }
    saveKey(k);
    keyStatus.textContent = 'API key saved in this browser (localStorage only).';
    keyStatus.style.color = '#047857';
  };

  clearBtn.onclick = () => {
    keyInput.value = '';
    clearKey();
    keyStatus.textContent = 'API key cleared.';
    keyStatus.style.color = '#ef4444';
  };

  const inputEl = container.querySelector('#ai-input');
  const formatSel = container.querySelector('#ai-format');
  const modeSel = container.querySelector('#ai-mode');
  const lengthSel = container.querySelector('#ai-length');
  const toneSel = container.querySelector('#ai-tone');
  const instructionsEl = container.querySelector('#ai-instructions');
  const runBtn = container.querySelector('#ai-run');
  const copyBtn = container.querySelector('#ai-copy');
  const clearInputBtn = container.querySelector('#ai-clear');
  const sampleBtn = container.querySelector('#ai-sample');
  const exportMdBtn = container.querySelector('#ai-export-md');
  const exportTxtBtn = container.querySelector('#ai-export-txt');
  const printBtn = container.querySelector('#ai-print');
  const outputCard = container.querySelector('#ai-output-card');
  const outputEl = container.querySelector('#ai-output');
  const modeBadge = container.querySelector('#ai-mode-badge');
  const inputCountEl = container.querySelector('#ai-input-count');
  const outputCountEl = container.querySelector('#ai-output-count');
  const chipsEl = container.querySelector('#ai-chips');
  const errEl = container.querySelector('#ai-error');
  const statusEl = container.querySelector('#ai-status');

  const LENGTH_GUIDE = {
    short: 'Summarize into 3-5 concise bullet points.',
    medium: 'Summarize into 6-10 clear bullet points covering the main ideas.',
    detailed: 'Summarize comprehensively with section-by-section bullet points and key details.'
  };

  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  /* ---------------- word / token counters ---------------- */

  function countStats(text) {
    const trimmed = (text || '').trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = (text || '').length;
    // Rough Gemini token estimate: ~4 characters per token.
    const tokens = chars ? Math.ceil(chars / 4) : 0;
    return { words, chars, tokens };
  }

  function renderCount(el, text) {
    const c = countStats(text);
    el.textContent = `Words ${c.words} · chars ${c.chars} · est. tokens ~${c.tokens} (chars ÷ 4, estimate)`;
  }

  renderCount(inputCountEl, '');
  renderCount(outputCountEl, '');

  inputEl.addEventListener('input', () => renderCount(inputCountEl, inputEl.value));

  /* ---------------- prompt building ---------------- */

  function buildPrompt(text) {
    const mode = modeSel.value;
    const length = lengthSel.value;
    const tone = toneSel.value;
    const format = formatSel.value;
    const instructions = (instructionsEl.value || '').trim();

    let prompt = '';
    if (mode === 'summarize') {
      if (format === 'default') {
        prompt = `${LENGTH_GUIDE[length]} Capture only information present in the source — do not add outside facts.`;
      } else if (format === 'executive') {
        prompt = 'Write an executive summary of the following text: purpose, key findings, conclusions, and recommended next steps. Capture only information present in the source — do not add outside facts.';
      } else if (format === 'bullets') {
        prompt = 'Write a TL;DR of the following text as 5-8 short, punchy bullet points covering only the essential points.';
      } else if (format === 'paragraph') {
        prompt = 'Summarize the following text in one tight, self-contained paragraph covering only what the source says.';
      } else if (format === 'qa') {
        prompt = 'Extract a Q&A from the following text: 4-8 question-and-answer pairs capturing the key information, using only what the source states.';
      }
      prompt += '\n\nSOURCE TEXT:\n' + text;
    } else if (mode === 'rewrite') {
      prompt = `Rewrite the following text to improve clarity, flow, and readability while preserving the original meaning and all key facts. Tone: ${tone}.\n\nSOURCE TEXT:\n${text}`;
    } else {
      prompt = `First summarize the following text into 6-10 bullet points capturing only the source's key points. Then rewrite those points into a polished, ${tone.toLowerCase()} summary paragraph.\n\nSOURCE TEXT:\n${text}`;
    }

    if (instructions) {
      prompt += '\n\nUSER INSTRUCTIONS:\n' + instructions;
    }
    return prompt;
  }

  /* ---------------- export helpers ---------------- */

  function downloadFile(filename, mime, text) {
    if (typeof URL.createObjectURL !== 'function') return;
    if (!text) return;
    let url;
    try {
      url = URL.createObjectURL(new Blob([text], { type: mime }));
    } catch { return; }
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.textContent = '';
    a.style.display = 'none';
    document.body.appendChild(a);
    try { a.click(); } catch {}
    document.body.removeChild(a);
    try { URL.revokeObjectURL(url); } catch {}
  }

  function printResult(text) {
    if (typeof window.open !== 'function' || typeof URL.createObjectURL !== 'function') return;
    if (!text) return;
    const win = window.open('', '_blank', 'width=1,height=1,left=-9999,top=-9999');
    if (!win || !win.document) return;
    const pre = win.document.createElement('pre');
    pre.style.whiteSpace = 'pre-wrap';
    pre.textContent = text; // user text only ever goes in via textContent
    if (win.document.body) win.document.body.appendChild(pre);
    try { win.print(); } catch {}
    try { win.close(); } catch {}
  }

  exportMdBtn.onclick = () => downloadFile('summary.md', 'text/markdown;charset=utf-8', outputEl.textContent || '');
  exportTxtBtn.onclick = () => downloadFile('summary.txt', 'text/plain;charset=utf-8', outputEl.textContent || '');
  printBtn.onclick = () => printResult(outputEl.textContent || '');

  /* ---------------- run ---------------- */

  async function run() {
    const key = savedKey();
    if (!key) {
      errEl.textContent = 'Please save your Gemini API key first.';
      errEl.style.display = '';
      outputCard.style.display = 'none';
      statusEl.style.display = 'none';
      return;
    }
    const text = (inputEl.value || '').trim();
    if (!text) {
      errEl.textContent = 'Please paste some text to process.';
      errEl.style.display = '';
      outputCard.style.display = 'none';
      statusEl.style.display = 'none';
      return;
    }
    errEl.style.display = 'none';
    outputCard.style.display = 'none';
    statusEl.textContent = 'Contacting Gemini…';
    statusEl.style.display = '';
    runBtn.disabled = true;
    runBtn.textContent = 'Working…';
    try {
      const res = await fetch(`${API_BASE}?key=${encodeURIComponent(key)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: buildPrompt(text) }] }] })
      });
      if (!res.ok) {
        let detail = '';
        try { detail = (await res.json()).error?.message || ''; } catch {}
        throw new Error(detail || `Gemini API returned ${res.status}`);
      }
      const data = await res.json();
      const result = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      if (!result) throw new Error('Empty response from Gemini.');
      outputEl.textContent = result;
      renderCount(outputCountEl, result);
      const fmt = modeSel.value === 'summarize' && formatSel.value !== 'default'
        ? ` · ${formatSel.options[formatSel.selectedIndex].label}`
        : '';
      modeBadge.textContent = `${cap(modeSel.value)} · ${lengthSel.value}${fmt}`;
      outputCard.style.display = '';
      statusEl.style.display = 'none';
    } catch (err) {
      errEl.textContent = 'Error: ' + err.message;
      errEl.style.display = '';
      statusEl.style.display = 'none';
      outputCard.style.display = 'none';
    } finally {
      runBtn.disabled = false;
      runBtn.textContent = 'Run';
    }
  }

  /* ---------------- style chips ---------------- */

  REWRITE_PRESETS.forEach((preset) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = preset.label;
    btn.style.cssText = 'border:1px solid var(--border-outer);background:var(--bg);color:var(--text);border-radius:999px;padding:4px 10px;font-size:0.78rem;cursor:pointer;';
    btn.onclick = () => {
      instructionsEl.value = preset.instruction;
      modeSel.value = 'rewrite';
      run();
    };
    chipsEl.appendChild(btn);
  });

  /* ---------------- remaining wiring ---------------- */

  copyBtn.onclick = () => {
    navigator.clipboard.writeText(outputEl.textContent || '').then(() => {
      const old = copyBtn.textContent;
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = old; }, 900);
    });
  };

  clearInputBtn.onclick = () => {
    inputEl.value = '';
    renderCount(inputCountEl, '');
    outputCard.style.display = 'none';
    errEl.style.display = 'none';
    statusEl.style.display = 'none';
  };

  sampleBtn.onclick = () => {
    inputEl.value = SAMPLE;
    renderCount(inputCountEl, SAMPLE);
  };

  runBtn.onclick = run;
  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) run();
  });
}
