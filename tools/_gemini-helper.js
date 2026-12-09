/*
 * Shared BYOK Gemini API helper for Tools Maya AI utilities — 100% client-side.
 * Key is stored only in browser localStorage and never sent to Tools Maya.
 */

const KEY_STORAGE = 'toolsmaya_gemini_key';
const LEGACY_KEY_STORAGE = 'toolsmaya_ai_summarizer_key';
const MODEL = 'gemini-2.0-flash';
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

export function getSavedKey() {
  try {
    return localStorage.getItem(KEY_STORAGE) || localStorage.getItem(LEGACY_KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export function saveGeminiKey(key) {
  try {
    const clean = (key || '').trim();
    if (clean) {
      localStorage.setItem(KEY_STORAGE, clean);
      localStorage.setItem(LEGACY_KEY_STORAGE, clean);
    }
  } catch {}
}

export function clearGeminiKey() {
  try {
    localStorage.removeItem(KEY_STORAGE);
    localStorage.removeItem(LEGACY_KEY_STORAGE);
  } catch {}
}

export function renderKeyCardHtml() {
  return `
    <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
        <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
        <h3 style="margin:0;font-size:1.05rem;">Gemini API key (your own — 100% private)</h3>
      </div>
      <p style="margin:0 0 10px;color:var(--muted);font-size:0.86rem;line-height:1.5;">
        Saved only in your browser's localStorage and sent directly to Google Gemini. Get a free key at
        <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener" style="color:var(--cat-color,#6366f1);text-decoration:underline;">Google AI Studio</a>.
      </p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;min-width:0;">
        <input id="ai-key" type="password" placeholder="AIza..." style="flex:1;min-width:140px;padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;"/>
        <button id="ai-save-key" class="btn-primary" style="padding:8px 14px;font-size:0.88rem;">Save key</button>
        <button id="ai-clear-key" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Clear</button>
      </div>
      <div id="ai-key-status" style="margin-top:8px;font-size:0.82rem;color:var(--muted);"></div>
    </section>
  `;
}

export function bindKeyCard(container) {
  const input = container.querySelector('#ai-key');
  const saveBtn = container.querySelector('#ai-save-key');
  const clearBtn = container.querySelector('#ai-clear-key');
  const status = container.querySelector('#ai-key-status');

  const updateStatus = () => {
    const k = getSavedKey();
    if (k) {
      input.value = k;
      status.textContent = 'API key saved locally in your browser.';
    } else {
      input.value = '';
      status.textContent = 'No API key saved yet.';
    }
  };
  updateStatus();

  saveBtn.addEventListener('click', () => {
    const val = input.value.trim();
    if (!val) {
      status.textContent = 'Please paste a valid Gemini API key first.';
      return;
    }
    saveGeminiKey(val);
    updateStatus();
  });

  clearBtn.addEventListener('click', () => {
    clearGeminiKey();
    updateStatus();
  });
}

export async function callGemini(prompt, temperature = 0.7) {
  const key = getSavedKey();
  if (!key) {
    throw new Error('Please enter and save your Google Gemini API key above.');
  }
  const res = await fetch(`${API_URL}?key=${encodeURIComponent(key)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature }
    })
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.message || `Gemini API error (${res.status})`);
  }
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
  if (!text.trim()) {
    throw new Error('Gemini returned an empty response. Try adjusting your prompt.');
  }
  return text.trim();
}
