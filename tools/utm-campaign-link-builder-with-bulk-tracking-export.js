/*
 * UTM Campaign Link Builder with Bulk Tracking Export — 100% client-side.
 *
 * Build GA4-compatible campaign links from five UTM parameters plus the four
 * optional GA4 extras, check the naming against a scoring rubric, parse an
 * existing tagged link back into the form, bulk-tag a list of URLs, save
 * campaigns on the device, print a campaign sheet or export CSV.
 * Nothing is uploaded and there is no signup.
 */

const STORAGE_KEY = 'mayaUtmBuilderV1';
const MAX_SAVED = 50;
const MAX_BULK = 200;

const PARAMS = [
  ['source', 'utm_source', 'utm_source', 'Traffic source (newsletter, google, instagram)'],
  ['medium', 'utm_medium', 'utm_medium', 'Marketing medium (email, cpc, social)'],
  ['campaign', 'utm_campaign', 'utm_campaign', 'Campaign name (spring-launch-2026)'],
  ['term', 'utm_term', 'utm_term', 'Paid keyword (optional)'],
  ['content', 'utm_content', 'utm_content', 'Ad or link variant (hero-cta)']
];

const ADVANCED = [
  ['id', 'utm_id', 'utm_id', 'Campaign ID'],
  ['sourcePlatform', 'utm_source_platform', 'utm_source_platform', 'Source platform (google-ads)'],
  ['creativeFormat', 'utm_creative_format', 'utm_creative_format', 'Creative format (video, image)'],
  ['marketingTactic', 'utm_marketing_tactic', 'utm_marketing_tactic', 'Tactic (retargeting, prospecting)']
];

const SOURCE_PRESETS = [
  'newsletter', 'google', 'facebook', 'instagram', 'linkedin', 'x', 'youtube',
  'tiktok', 'pinterest', 'partner', 'qr-code', 'podcast'
];

const MEDIUM_PRESETS = [
  'email', 'cpc', 'social', 'organic', 'referral', 'display', 'affiliate',
  'video', 'sms', 'push', 'print', 'event'
];

const DEFAULTS = {
  base: 'https://toolsmaya.com/pricing',
  source: 'newsletter',
  medium: 'email',
  campaign: 'spring-launch-2026',
  term: '',
  content: 'hero-cta',
  id: '',
  sourcePlatform: '',
  creativeFormat: '',
  marketingTactic: ''
};

const inputStyle =
  'width:100%;padding:9px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.86rem;box-sizing:border-box;min-width:0;';
const btnStyle =
  'padding:9px 13px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.84rem;font-weight:600;cursor:pointer;box-sizing:border-box;min-width:0;';
const primaryBtn =
  'padding:9px 13px;border:none;border-radius:8px;background:var(--primary,#6366f1);color:#fff;font-size:0.84rem;font-weight:700;cursor:pointer;box-sizing:border-box;min-width:0;';
const panelStyle =
  'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';
const labelStyle = 'font-size:0.74rem;color:var(--muted);display:block;margin-bottom:3px;';
const noteStyle = 'font-size:0.76rem;color:var(--muted);margin:8px 0 0;line-height:1.5;';

function el(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; return e; }

function escHtml(v = '') {
  return String(v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeCsv(v = '') {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function clean(v) { return String(v == null ? '' : v).trim(); }

function isHttpUrl(value) {
  const raw = clean(value);
  if (!/^https?:\/\//i.test(raw)) return false;
  try {
    const u = new URL(raw);
    return Boolean(u.hostname) && u.hostname.includes('.');
  } catch (e) {
    return false;
  }
}

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const saved = raw ? JSON.parse(raw) : null;
    if (!saved || typeof saved !== 'object') return { state: { ...DEFAULTS }, history: [] };
    const state = { ...DEFAULTS };
    Object.keys(DEFAULTS).forEach((key) => {
      if (typeof saved.state?.[key] === 'string') state[key] = saved.state[key];
    });
    const history = Array.isArray(saved.history)
      ? saved.history
        .filter((h) => h && typeof h.url === 'string' && isHttpUrl(h.url))
        .slice(0, MAX_SAVED)
        .map((h) => ({
          url: h.url,
          campaign: clean(h.campaign) || 'untitled',
          source: clean(h.source),
          medium: clean(h.medium),
          ts: Number(h.ts) || Date.now()
        }))
      : [];
    return { state, history };
  } catch (e) {
    return { state: { ...DEFAULTS }, history: [] };
  }
}

export function mount(container) {
  container.innerHTML = ''; // static shell only; every value below is written as text
  const loaded = loadState();
  const state = loaded.state;
  let history = loaded.history;

  const wrap = el('div');
  wrap.style.cssText = 'display:grid;gap:14px;width:100%;min-width:0;';
  container.appendChild(wrap);

  function persist() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        state,
        history: history.slice(0, MAX_SAVED)
      }));
    } catch (e) { /* keep in memory */ }
  }

  /* ---------------- Header ---------------- */
  const head = el('section');
  head.style.cssText = panelStyle;
  const h2 = el('h2');
  h2.textContent = 'UTM Campaign Link Builder';
  h2.style.cssText = 'margin:0 0 6px;font-size:1.1rem;';
  const desc = el('p');
  desc.textContent = 'Tag links with GA4-compatible UTM parameters, score the naming before it reaches analytics, bulk-tag a whole campaign and export CSV — all in your browser, nothing uploaded.';
  desc.style.cssText = 'margin:0 0 0;font-size:0.86rem;color:var(--muted);';
  head.appendChild(h2);
  head.appendChild(desc);
  wrap.appendChild(head);

  /* ---------------- 1. Base URL ---------------- */
  const basePanel = el('section');
  basePanel.style.cssText = panelStyle;
  const baseH3 = el('h3');
  baseH3.textContent = '1. Landing page URL';
  baseH3.style.cssText = 'margin:0 0 10px;font-size:0.95rem;';

  const baseLab = el('label');
  baseLab.textContent = 'Full page URL (must start with http:// or https://)';
  baseLab.style.cssText = labelStyle;
  const baseInput = el('input', 'utm-base');
  baseInput.id = 'utm-base';
  baseInput.type = 'text';
  baseInput.inputMode = 'url';
  baseInput.spellcheck = false;
  baseInput.value = state.base;
  baseInput.style.cssText = inputStyle;

  const baseNote = el('div', 'utm-base-note');
  baseNote.style.cssText = 'font-size:0.76rem;margin-top:6px;min-height:16px;';

  baseInput.addEventListener('input', () => {
    state.base = baseInput.value;
    persist();
    renderAll();
  });

  basePanel.appendChild(baseH3);
  basePanel.appendChild(baseLab);
  basePanel.appendChild(baseInput);
  basePanel.appendChild(baseNote);
  wrap.appendChild(basePanel);

  /* ---------------- 2. UTM parameters ---------------- */
  const paramPanel = el('section');
  paramPanel.style.cssText = panelStyle;
  const paramH3 = el('h3');
  paramH3.textContent = '2. UTM parameters';
  paramH3.style.cssText = 'margin:0 0 6px;font-size:0.95rem;';
  const paramNote = el('p');
  paramNote.textContent = 'Use lowercase words joined by hyphens, never spaces. Source, medium and campaign are the three analytics needs.';
  paramNote.style.cssText = 'font-size:0.78rem;color:var(--muted);margin:0 0 10px;';

  const grid = el('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;min-width:0;';
  const inputs = {};

  PARAMS.forEach(([key, id, param, hint]) => {
    const cell = el('div');
    cell.style.cssText = 'min-width:0;';
    const lab = el('label');
    lab.textContent = hint;
    lab.style.cssText = labelStyle;
    const inp = el('input', `utm-in-${key}`);
    inp.id = `utm-${key}`;
    inp.type = 'text';
    inp.spellcheck = false;
    inp.value = state[key];
    inp.placeholder = param;
    inp.style.cssText = inputStyle;
    const list = el('datalist');
    list.id = `utm-presets-${key}`;
    (key === 'source' ? SOURCE_PRESETS : key === 'medium' ? MEDIUM_PRESETS : []).forEach((p) => {
      const o = el('option');
      o.value = p;
      list.appendChild(o);
    });
    if (list.children.length) inp.setAttribute('list', list.id);
    inp.addEventListener('input', () => {
      state[key] = inp.value;
      persist();
      renderAll();
    });
    cell.appendChild(lab);
    cell.appendChild(inp);
    cell.appendChild(list);
    grid.appendChild(cell);
    inputs[key] = inp;
  });
  paramPanel.appendChild(paramH3);
  paramPanel.appendChild(paramNote);
  paramPanel.appendChild(grid);

  const presetRow = el('div');
  presetRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;min-width:0;';
  [['email', 'email'], ['cpc', 'cpc'], ['social', 'social'], ['newsletter', 'newsletter']].forEach(([label, value]) => {
    const b = el('button', `utm-preset utm-preset-${label}`);
    b.type = 'button';
    b.textContent = label;
    b.style.cssText = 'padding:5px 10px;border:1px solid var(--border-outer);border-radius:999px;background:var(--bg);color:var(--text);font-size:0.74rem;cursor:pointer;';
    b.addEventListener('click', () => {
      if (label === 'newsletter') {
        state.source = 'newsletter';
        state.medium = 'email';
      } else {
        if (label === 'cpc') { state.source = 'google'; state.medium = 'cpc'; }
        else { state.source = 'instagram'; state.medium = 'social'; }
      }
      inputs.source.value = state.source;
      inputs.medium.value = state.medium;
      persist();
      renderAll();
      status.textContent = `Preset applied: ${state.source} / ${state.medium}.`;
    });
    presetRow.appendChild(b);
  });
  paramPanel.appendChild(presetRow);

  const advToggle = el('button', 'utm-adv-toggle');
  advToggle.type = 'button';
  advToggle.textContent = '＋ Show optional GA4 parameters';
  advToggle.style.cssText = 'margin-top:12px;padding:6px 10px;border:1px dashed var(--border-outer);border-radius:8px;background:transparent;color:var(--muted);font-size:0.78rem;cursor:pointer;';
  const advGrid = el('div', 'utm-adv');
  advGrid.style.cssText = 'display:none;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-top:10px;min-width:0;';
  ADVANCED.forEach(([key, , param, hint]) => {
    const cell = el('div');
    cell.style.cssText = 'min-width:0;';
    const lab = el('label');
    lab.textContent = hint;
    lab.style.cssText = labelStyle;
    const inp = el('input', `utm-in-${key}`);
    inp.id = `utm-${key}`;
    inp.type = 'text';
    inp.spellcheck = false;
    inp.placeholder = param;
    inp.value = state[key];
    inp.style.cssText = inputStyle;
    inp.addEventListener('input', () => {
      state[key] = inp.value;
      persist();
      renderAll();
    });
    cell.appendChild(lab);
    cell.appendChild(inp);
    advGrid.appendChild(cell);
    inputs[key] = inp;
  });
  advToggle.addEventListener('click', () => {
    const open = advGrid.style.display !== 'none';
    advGrid.style.display = open ? 'none' : 'grid';
    advToggle.textContent = open ? '＋ Show optional GA4 parameters' : '− Hide optional GA4 parameters';
  });
  paramPanel.appendChild(advToggle);
  paramPanel.appendChild(advGrid);

  const zeroBtn = el('button', 'utm-clear');
  zeroBtn.type = 'button';
  zeroBtn.textContent = '↺ Load sample campaign';
  zeroBtn.style.cssText = `${btnStyle}margin-top:12px;`;
  zeroBtn.addEventListener('click', () => {
    Object.keys(DEFAULTS).forEach((key) => {
      state[key] = DEFAULTS[key];
      if (inputs[key]) inputs[key].value = DEFAULTS[key];
    });
    baseInput.value = DEFAULTS.base;
    persist();
    renderAll();
    status.textContent = 'Sample campaign loaded.';
  });
  paramPanel.appendChild(zeroBtn);
  wrap.appendChild(paramPanel);

  /* ---------------- 3. Result ---------------- */
  const outPanel = el('section');
  outPanel.style.cssText = panelStyle;
  const outH3 = el('h3');
  outH3.textContent = '3. Your tagged link';
  outH3.style.cssText = 'margin:0 0 8px;font-size:0.95rem;';

  const scoreChip = el('div', 'utm-score');
  scoreChip.style.cssText = 'font-size:1.05rem;font-weight:800;margin-bottom:6px;';
  const scoreBar = el('div');
  scoreBar.style.cssText = 'height:7px;border-radius:999px;background:var(--border);overflow:hidden;margin-bottom:4px;';
  const scoreFill = el('div', 'utm-score-fill');
  scoreFill.style.cssText = 'height:100%;width:0%;border-radius:999px;background:var(--primary,#6366f1);transition:width 0.2s;';
  scoreBar.appendChild(scoreFill);
  const scoreLabel = el('div', 'utm-score-label');
  scoreLabel.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-bottom:10px;';

  const urlBox = el('div', 'utm-url');
  urlBox.style.cssText = 'padding:10px 12px;border:1px solid var(--border-outer);border-radius:9px;background:var(--bg);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.78rem;line-height:1.6;overflow-wrap:anywhere;word-break:break-word;min-height:20px;';

  const outActions = el('div');
  outActions.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;min-width:0;';
  const copyBtn = el('button', 'utm-copy');
  copyBtn.type = 'button';
  copyBtn.textContent = '📋 Copy link';
  copyBtn.style.cssText = primaryBtn;
  const openBtn = el('button', 'utm-open');
  openBtn.type = 'button';
  openBtn.textContent = '↗ Open link';
  openBtn.style.cssText = btnStyle;
  const saveBtn = el('button', 'utm-save');
  saveBtn.type = 'button';
  saveBtn.textContent = '💾 Save campaign';
  saveBtn.style.cssText = btnStyle;
  const shareBtn = el('button', 'utm-share');
  shareBtn.type = 'button';
  shareBtn.textContent = '🔗 Copy setup link';
  shareBtn.style.cssText = btnStyle;
  outActions.appendChild(copyBtn);
  outActions.appendChild(openBtn);
  outActions.appendChild(saveBtn);
  outActions.appendChild(shareBtn);

  outPanel.appendChild(outH3);
  outPanel.appendChild(scoreChip);
  outPanel.appendChild(scoreBar);
  outPanel.appendChild(scoreLabel);
  outPanel.appendChild(urlBox);
  outPanel.appendChild(outActions);

  const status = el('div', 'utm-status');
  status.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-top:8px;min-height:18px;';
  outPanel.appendChild(status);
  wrap.appendChild(outPanel);

  /* ---------------- 4. Checks ---------------- */
  const checkPanel = el('section');
  checkPanel.style.cssText = panelStyle;
  const checkH3 = el('h3');
  checkH3.textContent = '4. Naming checklist';
  checkH3.style.cssText = 'margin:0 0 8px;font-size:0.95rem;';
  const checkList = el('div', 'utm-checks');
  checkList.style.cssText = 'display:grid;gap:6px;min-width:0;';
  checkPanel.appendChild(checkH3);
  checkPanel.appendChild(checkList);
  wrap.appendChild(checkPanel);

  /* ---------------- 5. Parse an existing link ---------------- */
  const parsePanel = el('section');
  parsePanel.style.cssText = panelStyle;
  const parseH3 = el('h3');
  parseH3.textContent = '5. Inspect an existing tagged link';
  parseH3.style.cssText = 'margin:0 0 8px;font-size:0.95rem;';
  const parseNote = el('p');
  parseNote.textContent = 'Paste a link someone sent you to see which UTM values are already attached — useful before you forward or re-tag it.';
  parseNote.style.cssText = 'font-size:0.78rem;color:var(--muted);margin:0 0 8px;';
  const parseInput = el('input', 'utm-parse');
  parseInput.id = 'utm-parse';
  parseInput.type = 'text';
  parseInput.spellcheck = false;
  parseInput.placeholder = 'https://example.com/page?utm_source=newsletter&utm_medium=email';
  parseInput.style.cssText = inputStyle;
  const parseBtn = el('button', 'utm-parse-btn');
  parseBtn.type = 'button';
  parseBtn.textContent = 'Inspect link';
  parseBtn.style.cssText = `${btnStyle}margin-top:8px;`;
  const parseOut = el('div', 'utm-parse-out');
  parseOut.style.cssText = 'margin-top:8px;font-size:0.8rem;line-height:1.6;min-width:0;overflow-wrap:anywhere;';

  parseBtn.addEventListener('click', () => {
    const raw = clean(parseInput.value);
    if (!isHttpUrl(raw)) {
      parseOut.textContent = 'That does not look like a full URL. Include https:// and the domain.';
      return;
    }
    let u;
    try { u = new URL(raw); } catch (e) { parseOut.textContent = 'Could not read that URL.'; return; }
    const found = [];
    u.searchParams.forEach((value, key) => {
      if (/^utm_/i.test(key)) found.push([key, value]);
    });
    parseOut.textContent = '';
    const summary = el('div');
    summary.textContent = found.length
      ? `${found.length} UTM parameter${found.length === 1 ? '' : 's'} found — copied into the form above.`
      : 'No utm_ parameters on that link. You can add them above.';
    parseOut.appendChild(summary);
    if (!found.length) return;
    found.forEach(([key, value]) => {
      const row = el('div');
      row.textContent = `${key} = ${value}`;
      row.style.cssText = 'font-family:ui-monospace,monospace;font-size:0.76rem;color:var(--muted);';
      parseOut.appendChild(row);
    });
    state.base = `${u.origin}${u.pathname}${u.hash || ''}`;
    baseInput.value = state.base;
    const map = { utm_source: 'source', utm_medium: 'medium', utm_campaign: 'campaign', utm_term: 'term', utm_content: 'content', utm_id: 'id', utm_source_platform: 'sourcePlatform', utm_creative_format: 'creativeFormat', utm_marketing_tactic: 'marketingTactic' };
    found.forEach(([key, value]) => {
      const field = map[key.toLowerCase()];
      if (field) {
        state[field] = value;
        if (inputs[field]) inputs[field].value = value;
      }
    });
    if (found.some(([key]) => /^utm_(id|source_platform|creative_format|marketing_tactic)$/i.test(key))) {
      advGrid.style.display = 'grid';
      advToggle.textContent = '− Hide optional GA4 parameters';
    }
    persist();
    renderAll();
    status.textContent = 'Values loaded from the inspected link.';
  });

  parsePanel.appendChild(parseH3);
  parsePanel.appendChild(parseNote);
  parsePanel.appendChild(parseInput);
  parsePanel.appendChild(parseBtn);
  parsePanel.appendChild(parseOut);
  wrap.appendChild(parsePanel);

  /* ---------------- 6. Bulk builder ---------------- */
  const bulkPanel = el('section');
  bulkPanel.style.cssText = panelStyle;
  const bulkH3 = el('h3');
  bulkH3.textContent = '6. Bulk tag a campaign';
  bulkH3.style.cssText = 'margin:0 0 6px;font-size:0.95rem;';
  const bulkNote = el('p');
  bulkNote.textContent = 'One URL per line. Add “ | campaign-name ” after a URL to give that line its own campaign. The other fields come from step 2. Up to 200 links.';
  bulkNote.style.cssText = 'font-size:0.78rem;color:var(--muted);margin:0 0 8px;';
  const bulkBox = el('textarea', 'utm-bulk-input');
  bulkBox.id = 'utm-bulk';
  bulkBox.rows = 5;
  bulkBox.spellcheck = false;
  bulkBox.placeholder = 'https://toolsmaya.com/pricing\nhttps://toolsmaya.com/blog | spring-launch-2026';
  bulkBox.style.cssText = `${inputStyle}font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.78rem;resize:vertical;`;
  const bulkActions = el('div');
  bulkActions.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;min-width:0;';
  const bulkRun = el('button', 'utm-bulk-run');
  bulkRun.type = 'button';
  bulkRun.textContent = '⚡ Build links';
  bulkRun.style.cssText = primaryBtn;
  const bulkCsv = el('button', 'utm-csv');
  bulkCsv.type = 'button';
  bulkCsv.textContent = '⬇️ Download CSV';
  bulkCsv.style.cssText = btnStyle;
  const bulkClear = el('button', 'utm-bulk-clear');
  bulkClear.type = 'button';
  bulkClear.textContent = '✕ Clear list';
  bulkClear.style.cssText = btnStyle;
  bulkActions.appendChild(bulkRun);
  bulkActions.appendChild(bulkCsv);
  bulkActions.appendChild(bulkClear);

  const bulkCount = el('div', 'utm-bulk-count');
  bulkCount.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-top:8px;min-height:16px;';
  const bulkList = el('div', 'utm-bulk-out');
  bulkList.style.cssText = 'display:grid;gap:6px;margin-top:8px;min-width:0;';
  let bulkData = [];

  bulkRun.addEventListener('click', () => {
    bulkData = buildBulk();
    renderBulk();
    const ok = bulkData.filter((r) => r.valid).length;
    status.textContent = `${ok} of ${bulkData.length} link${bulkData.length === 1 ? '' : 's'} built.`;
  });

  bulkClear.addEventListener('click', () => {
    bulkBox.value = '';
    bulkData = [];
    renderBulk();
    status.textContent = 'Bulk list cleared.';
  });

  bulkCsv.addEventListener('click', () => {
    if (!bulkData.length) bulkData = buildBulk();
    if (!bulkData.length) {
      status.textContent = 'Add at least one URL before downloading the CSV.';
      return;
    }
    const header = ['base_url', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'tagged_url', 'status'];
    const lines = [header.join(',')];
    bulkData.forEach((row) => {
      lines.push([
        row.base, state.source, state.medium, row.campaign, state.term, state.content,
        row.tagged || '', row.valid ? 'valid' : 'invalid-url'
      ].map(escapeCsv).join(','));
    });
    const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = el('a');
    a.href = url;
    a.download = 'utm-campaign-links.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ } }, 2000);
    status.textContent = `CSV downloaded with ${bulkData.length} row${bulkData.length === 1 ? '' : 's'}.`;
  });

  bulkPanel.appendChild(bulkH3);
  bulkPanel.appendChild(bulkNote);
  bulkPanel.appendChild(bulkBox);
  bulkPanel.appendChild(bulkActions);
  bulkPanel.appendChild(bulkCount);
  bulkPanel.appendChild(bulkList);
  wrap.appendChild(bulkPanel);

  /* ---------------- 7. Saved campaigns ---------------- */
  const savedPanel = el('section');
  savedPanel.style.cssText = panelStyle;
  const savedH3 = el('h3');
  savedH3.textContent = '7. Saved campaigns';
  savedH3.style.cssText = 'margin:0 0 6px;font-size:0.95rem;';
  const savedCount = el('div', 'utm-saved-count');
  savedCount.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-bottom:8px;';
  const savedList = el('div', 'utm-saved');
  savedList.style.cssText = 'display:grid;gap:6px;min-width:0;';
  savedPanel.appendChild(savedH3);
  savedPanel.appendChild(savedCount);
  savedPanel.appendChild(savedList);

  const savedActions = el('div');
  savedActions.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;min-width:0;';
  const printBtn = el('button', 'utm-print');
  printBtn.type = 'button';
  printBtn.textContent = '🖨️ Print campaign sheet';
  printBtn.style.cssText = primaryBtn;
  const savedClear = el('button', 'utm-saved-clear');
  savedClear.type = 'button';
  savedClear.textContent = '🗑️ Clear saved';
  savedClear.style.cssText = btnStyle;
  savedActions.appendChild(printBtn);
  savedActions.appendChild(savedClear);
  savedPanel.appendChild(savedActions);

  savedClear.addEventListener('click', () => {
    history = [];
    persist();
    renderSaved();
    status.textContent = 'Saved campaigns cleared from this device.';
  });

  wrap.appendChild(savedPanel);

  /* ---------------- Model ---------------- */
  function buildUrl(baseValue, params) {
    const raw = clean(baseValue);
    if (!isHttpUrl(raw)) return '';
    let u;
    try { u = new URL(raw); } catch (e) { return ''; }
    // drop any existing utm_ parameters so a link is never double-tagged
    const toDelete = [];
    u.searchParams.forEach((value, key) => { if (/^utm_/i.test(key)) toDelete.push(key); });
    toDelete.forEach((key) => u.searchParams.delete(key));
    PARAMS.concat(ADVANCED).forEach(([key, param]) => {
      const value = clean(params[key]);
      if (value) u.searchParams.set(param, value);
    });
    return u.toString();
  }

  function taggedUrl() { return buildUrl(state.base, state); }

  const PII_RE = /(@|[\w.+-]+@[\w-]+\.[\w.]+|\+?\d[\d\s().-]{7,}\d)/;

  function scoreState() {
    const values = PARAMS.map(([key]) => clean(state[key]));
    const extras = ADVANCED.map(([key]) => clean(state[key])).filter(Boolean);
    const all = values.concat(extras);
    const url = taggedUrl();
    const checks = [];

    checks.push({
      key: 'base',
      points: 15,
      label: 'Landing page is a full http(s) URL',
      detail: 'A tagged link must point at a real page, not a bare domain or a relative path.',
      pass: Boolean(url)
    });
    checks.push({
      key: 'source',
      points: 10,
      label: 'utm_source is filled',
      detail: 'Where the click came from: google, newsletter, instagram, partner.',
      pass: Boolean(values[0])
    });
    checks.push({
      key: 'medium',
      points: 10,
      label: 'utm_medium is filled',
      detail: 'The channel type: email, cpc, social, referral, display.',
      pass: Boolean(values[1])
    });
    checks.push({
      key: 'campaign',
      points: 10,
      label: 'utm_campaign is filled',
      detail: 'The campaign name groups every link for the same push.',
      pass: Boolean(values[2])
    });
    checks.push({
      key: 'lowercase',
      points: 10,
      label: 'Every value is lowercase',
      detail: 'GA4 treats Newsletter and newsletter as two different sources.',
      pass: all.length > 0 && all.every((v) => v === v.toLowerCase())
    });
    checks.push({
      key: 'nospaces',
      points: 10,
      label: 'No spaces in any value',
      detail: 'Spaces become %20 and break reports — use hyphens instead.',
      pass: all.length > 0 && all.every((v) => !/\s/.test(v))
    });
    checks.push({
      key: 'length',
      points: 10,
      label: 'Values stay within length limits',
      detail: 'Keep campaign at 60 characters or fewer and every other value at 50 or fewer.',
      pass: (clean(state.campaign).length <= 60 || !clean(state.campaign))
        && all.every((v) => v.length <= (v === clean(state.campaign) ? 60 : 50))
    });
    checks.push({
      key: 'pii',
      points: 10,
      label: 'No emails or phone numbers in the tags',
      detail: 'Personal data in a URL ends up in analytics reports and shared links.',
      pass: all.length > 0 && !all.some((v) => PII_RE.test(v))
    });
    checks.push({
      key: 'clean',
      points: 10,
      label: 'No fragment and no duplicate utm_ tags',
      detail: 'A #section breaks some trackers, and re-tagging an already tagged URL creates duplicates.',
      pass: (() => {
        if (!url) return false;
        const raw = clean(state.base);
        if (raw.includes('#')) return false;
        try {
          const u = new URL(raw);
          let count = 0;
          u.searchParams.forEach((value, key) => { if (/^utm_/i.test(key)) count += 1; });
          return count === 0;
        } catch (e) { return false; }
      })()
    });
    checks.push({
      key: 'https',
      points: 5,
      label: 'Landing page uses https',
      detail: 'Secure pages avoid losing referrer data and look trustworthy in the ad.',
      pass: /^https:\/\//i.test(clean(state.base))
    });

    const score = checks.reduce((sum, c) => sum + (c.pass ? c.points : 0), 0);
    return { checks, score, url };
  }

  function gradeFor(score) {
    if (score >= 90) return { label: 'Tracking-ready', color: 'var(--success,#10b981)' };
    if (score >= 70) return { label: 'Almost there — clean up the tags below', color: 'var(--warning,#f59e0b)' };
    if (score >= 45) return { label: 'Needs cleanup before it reaches analytics', color: 'var(--warning,#f59e0b)' };
    return { label: 'Incomplete — add the missing parameters', color: 'var(--danger,#ef4444)' };
  }

  /* ---------------- Renderers ---------------- */
  function renderBaseNote() {
    const raw = clean(state.base);
    if (!raw) {
      baseNote.textContent = 'Add the page you want to track.';
      baseNote.style.color = 'var(--warning,#f59e0b)';
      return;
    }
    if (!isHttpUrl(raw)) {
      baseNote.textContent = 'Not a full URL — include https:// and the domain.';
      baseNote.style.color = 'var(--danger,#ef4444)';
      return;
    }
    try {
      const u = new URL(raw);
      const existing = [];
      u.searchParams.forEach((value, key) => { if (/^utm_/i.test(key)) existing.push(key); });
      if (existing.length) {
        baseNote.textContent = `This URL already carries ${existing.join(', ')} — the builder replaces them so a link is never double-tagged.`;
        baseNote.style.color = 'var(--warning,#f59e0b)';
      } else if (raw.includes('#')) {
        baseNote.textContent = 'The URL has a #fragment — remove it so trackers read the full referrer.';
        baseNote.style.color = 'var(--warning,#f59e0b)';
      } else {
        baseNote.textContent = `Valid page on ${u.hostname}.`;
        baseNote.style.color = 'var(--muted)';
      }
    } catch (e) {
      baseNote.textContent = 'Not a full URL — include https:// and the domain.';
      baseNote.style.color = 'var(--danger,#ef4444)';
    }
  }

  function renderResult(result) {
    const grade = gradeFor(result.score);
    scoreChip.textContent = `${result.score} / 100`;
    scoreChip.style.color = grade.color;
    scoreFill.style.width = `${result.score}%`;
    scoreFill.style.background = grade.color;
    scoreLabel.textContent = grade.label;
    scoreLabel.style.color = grade.color;
    urlBox.textContent = result.url || 'Add a valid landing page URL and at least one parameter to build the link.';
    urlBox.style.color = result.url ? 'var(--text)' : 'var(--muted)';
  }

  function renderChecks(result) {
    checkList.innerHTML = '';
    result.checks.forEach((check) => {
      const row = el('div', `utm-check ${check.pass ? 'utm-check-pass' : 'utm-check-fail'}`);
      row.dataset.check = check.key;
      row.style.cssText = 'display:grid;grid-template-columns:18px minmax(0,1fr) auto;gap:8px;align-items:start;padding:7px 9px;border:1px solid var(--border-outer);border-radius:9px;background:var(--bg);font-size:0.8rem;min-width:0;';
      const mark = el('div');
      mark.textContent = check.pass ? '✓' : '✕';
      mark.style.cssText = `font-weight:800;color:${check.pass ? 'var(--success,#10b981)' : 'var(--danger,#ef4444)'};`;
      const body = el('div');
      body.style.cssText = 'min-width:0;';
      const title = el('div');
      title.textContent = check.label;
      title.style.cssText = 'font-weight:600;overflow-wrap:anywhere;';
      const detail = el('div');
      detail.textContent = check.detail;
      detail.style.cssText = 'font-size:0.74rem;color:var(--muted);line-height:1.5;margin-top:2px;';
      body.appendChild(title);
      body.appendChild(detail);
      const pts = el('div');
      pts.textContent = `${check.pass ? '+' : '0'}/${check.points}`;
      pts.style.cssText = `font-size:0.74rem;font-weight:700;color:${check.pass ? 'var(--success,#10b981)' : 'var(--muted)'};white-space:nowrap;`;
      row.appendChild(mark);
      row.appendChild(body);
      row.appendChild(pts);
      checkList.appendChild(row);
    });
  }

  function buildBulk() {
    const lines = String(bulkBox.value || '')
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, MAX_BULK);
    return lines.map((line) => {
      const parts = line.split('|');
      const base = clean(parts[0]);
      const campaign = parts.length > 1 ? clean(parts[1]) : state.campaign;
      const params = { ...state, campaign };
      const tagged = buildUrl(base, params);
      return { base, campaign, tagged, valid: Boolean(tagged) };
    });
  }

  function renderBulk() {
    bulkList.innerHTML = '';
    if (!bulkData.length) {
      bulkCount.textContent = '';
      return;
    }
    const ok = bulkData.filter((r) => r.valid).length;
    bulkCount.textContent = `${bulkData.length} row${bulkData.length === 1 ? '' : 's'} · ${ok} ready, ${bulkData.length - ok} invalid`;
    bulkData.forEach((row) => {
      const item = el('div', `utm-bulk-row ${row.valid ? 'utm-bulk-ok' : 'utm-bulk-bad'}`);
      item.style.cssText = 'padding:8px 10px;border:1px solid var(--border-outer);border-radius:9px;background:var(--bg);font-size:0.76rem;line-height:1.55;overflow-wrap:anywhere;min-width:0;';
      const head = el('div');
      head.textContent = row.valid ? `${row.base} → ${row.campaign}` : `${row.base || '(empty)'} → invalid URL, skipped`;
      head.style.cssText = `font-weight:600;color:${row.valid ? 'var(--text)' : 'var(--danger,#ef4444)'};`;
      item.appendChild(head);
      if (row.valid) {
        const url = el('div');
        url.textContent = row.tagged;
        url.style.cssText = 'font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--muted);font-size:0.72rem;margin-top:3px;';
        item.appendChild(url);
      }
      bulkList.appendChild(item);
    });
  }

  function renderSaved() {
    savedList.innerHTML = '';
    savedCount.textContent = history.length
      ? `${history.length} of ${MAX_SAVED} campaigns stored in this browser`
      : 'Nothing saved yet — build a link and press Save campaign.';
    history.forEach((entry, index) => {
      const row = el('div', 'utm-saved-row');
      row.style.cssText = 'display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:6px;align-items:center;padding:8px 10px;border:1px solid var(--border-outer);border-radius:9px;background:var(--bg);font-size:0.76rem;min-width:0;';
      const info = el('div');
      info.style.cssText = 'min-width:0;';
      const name = el('div');
      name.textContent = entry.campaign || 'untitled';
      name.style.cssText = 'font-weight:600;overflow-wrap:anywhere;';
      const meta = el('div');
      const when = new Date(entry.ts).toLocaleString();
      meta.textContent = `${entry.source || '—'} / ${entry.medium || '—'} · ${when}`;
      meta.style.cssText = 'font-size:0.72rem;color:var(--muted);overflow-wrap:anywhere;';
      info.appendChild(name);
      info.appendChild(meta);
      const copy = el('button', 'utm-saved-copy');
      copy.type = 'button';
      copy.textContent = 'Copy';
      copy.style.cssText = 'padding:5px 9px;border:1px solid var(--border-outer);border-radius:7px;background:var(--surface);color:var(--text);font-size:0.72rem;cursor:pointer;';
      copy.addEventListener('click', async () => {
        const done = await copyText(entry.url);
        status.textContent = done ? 'Saved link copied.' : 'Could not copy — open the link instead.';
        if (done) {
          copy.textContent = '✓';
          setTimeout(() => { copy.textContent = 'Copy'; }, 1500);
        }
      });
      const del = el('button', 'utm-saved-delete');
      del.type = 'button';
      del.textContent = '✕';
      del.setAttribute('aria-label', `Delete saved campaign ${index + 1}`);
      del.style.cssText = 'padding:5px 9px;border:1px solid var(--border-outer);border-radius:7px;background:transparent;color:var(--danger,#ef4444);font-size:0.72rem;cursor:pointer;';
      del.addEventListener('click', () => {
        history = history.filter((h) => h !== entry);
        persist();
        renderSaved();
        status.textContent = 'Saved campaign removed.';
      });
      row.appendChild(info);
      row.appendChild(copy);
      row.appendChild(del);
      savedList.appendChild(row);
    });
  }

  function renderAll() {
    const result = scoreState();
    renderBaseNote();
    renderResult(result);
    renderChecks(result);
    renderSaved();
    renderBulk();
  }

  /* ---------------- Actions ---------------- */
  async function copyText(value) {
    if (!value) return false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(value);
        return true;
      }
    } catch (e) { /* fall through */ }
    try {
      const ta = el('textarea');
      ta.value = value;
      ta.setAttribute('readonly', 'readonly');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand && document.execCommand('copy');
      ta.remove();
      return Boolean(ok);
    } catch (e) {
      return false;
    }
  }

  copyBtn.addEventListener('click', async () => {
    const url = taggedUrl();
    if (!url) {
      status.textContent = 'Nothing to copy yet — fix the landing page URL first.';
      return;
    }
    const ok = await copyText(url);
    status.textContent = ok ? 'Tagged link copied to the clipboard.' : 'Copy blocked — select the link text and copy it manually.';
    if (ok) {
      copyBtn.textContent = '✅ Copied!';
      setTimeout(() => { copyBtn.textContent = '📋 Copy link'; }, 1800);
    }
  });

  openBtn.addEventListener('click', () => {
    const url = taggedUrl();
    if (!url) {
      status.textContent = 'Nothing to open yet — fix the landing page URL first.';
      return;
    }
    try {
      const win = window.open(url, '_blank', 'noopener');
      status.textContent = win ? 'Tagged link opened in a new tab.' : 'Pop-up blocked — copy the link and open it manually.';
    } catch (e) {
      status.textContent = 'Could not open a tab — copy the link and open it manually.';
    }
  });

  saveBtn.addEventListener('click', () => {
    const url = taggedUrl();
    if (!url) {
      status.textContent = 'Nothing to save yet — fix the landing page URL first.';
      return;
    }
    if (!clean(state.campaign)) {
      status.textContent = 'Add a campaign name before saving.';
      return;
    }
    if (history.some((h) => h.url === url)) {
      status.textContent = 'That exact link is already saved.';
      return;
    }
    history = [{
      url,
      campaign: clean(state.campaign),
      source: clean(state.source),
      medium: clean(state.medium),
      ts: Date.now()
    }].concat(history).slice(0, MAX_SAVED);
    persist();
    renderSaved();
    status.textContent = `Saved — ${history.length} of ${MAX_SAVED} campaigns on this device.`;
  });

  shareBtn.addEventListener('click', async () => {
    const payload = JSON.stringify({ ...state });
    const link = `${location.origin}${location.pathname}#utm=${btoa(encodeURIComponent(payload))}`;
    const ok = await copyText(link);
    status.textContent = ok
      ? 'Setup link copied — it reopens these exact parameters.'
      : 'Copy blocked — the link is in your address bar after you press Save campaign.';
    if (ok) {
      shareBtn.textContent = '✅ Copied!';
      setTimeout(() => { shareBtn.textContent = '🔗 Copy setup link'; }, 1800);
    }
  });

  printBtn.addEventListener('click', printSheet);

  function printSheet() {
    const result = scoreState();
    const grade = gradeFor(result.score);
    const paramRows = PARAMS.concat(ADVANCED)
      .map(([key, param]) => [param, clean(state[key]) || '—'])
      .filter(([, value], i) => i < 5 || value !== '—');
    const rows = paramRows.map(([param, value]) => `<tr><td>${escHtml(param)}</td><td>${escHtml(value)}</td></tr>`).join('');
    const savedRows = history.length
      ? history.map((h) => `<tr><td>${escHtml(h.campaign)}</td><td>${escHtml(h.source)}</td><td>${escHtml(h.medium)}</td><td style="font-size:7.6pt;word-break:break-all;">${escHtml(h.url)}</td></tr>`).join('')
      : '<tr><td colspan="4">No campaigns saved yet.</td></tr>';
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>UTM campaign sheet</title>
<style>
@page{size:A4;margin:12mm;}
body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111;margin:0;font-size:10pt;}
h1{font-size:16pt;margin:0 0 4pt;}
h2{font-size:11pt;margin:14pt 0 5pt;}
p.meta{font-size:8.8pt;color:#555;margin:0 0 8pt;}
table{width:100%;border-collapse:collapse;font-size:9pt;}
th,td{border:1px solid #bbb;padding:3pt 5pt;text-align:left;vertical-align:top;}
th{background:#f0f0f0;}
.link{border:1px solid #bbb;padding:6pt;font-family:ui-monospace,monospace;font-size:8.4pt;word-break:break-all;background:#fafafa;}
</style></head><body>
<h1>UTM campaign sheet</h1>
<p class="meta">Campaign <strong>${escHtml(state.campaign || 'untitled')}</strong> · Source ${escHtml(state.source || '—')} · Medium ${escHtml(state.medium || '—')} · Printed ${escHtml(new Date().toLocaleString())}</p>
<h2>Tagged link (${result.score}/100 — ${escHtml(grade.label)})</h2>
<p class="link">${escHtml(result.url || 'No valid link yet.')}</p>
<h2>Parameters</h2>
<table><thead><tr><th>Parameter</th><th>Value</th></tr></thead><tbody>${rows}</tbody></table>
<h2>Saved campaigns</h2>
<table><thead><tr><th>Campaign</th><th>Source</th><th>Medium</th><th>Tagged link</th></tr></thead><tbody>${savedRows}</tbody></table>
<p class="meta" style="margin-top:10pt;">Built locally at toolsmaya.com — nothing was uploaded. UTM values are case-sensitive in some analytics tools, so keep the naming lowercase and consistent.</p>
<script>window.onload=function(){window.print();};</script>
</body></html>`;
    const win = window.open('', '_blank');
    if (!win || !win.document) {
      status.textContent = 'Pop-up blocked — allow pop-ups to print the campaign sheet.';
      return;
    }
    try {
      const doc = win.document;
      if (typeof doc.write === 'function') {
        doc.open();
        doc.write(html);
        doc.close();
      } else {
        doc.documentElement.innerHTML = html;
      }
      try { win.focus(); } catch (e) { /* ignore */ }
      status.textContent = 'Campaign sheet opened for printing.';
    } catch (e) {
      status.textContent = 'Could not open the print window. Use your browser menu → Print.';
    }
  }

  /* ---------------- Shared setup link ---------------- */
  try {
    if (location.hash && location.hash.indexOf('#utm=') === 0) {
      const incoming = JSON.parse(decodeURIComponent(atob(location.hash.slice(5))));
      if (incoming && typeof incoming === 'object') {
        Object.keys(DEFAULTS).forEach((key) => {
          if (typeof incoming[key] === 'string' && incoming[key].length <= 400) {
            state[key] = incoming[key];
            if (inputs[key]) inputs[key].value = incoming[key];
          }
        });
        baseInput.value = state.base;
        persist();
        status.textContent = 'Parameters loaded from the shared setup link.';
        try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ }
      }
    }
  } catch (e) { /* invalid link: keep local values */ }

  renderAll();

  if (window.MayaShare && typeof window.MayaShare.attach === 'function') {
    try {
      window.MayaShare.attach(wrap, {
        slug: 'utm-campaign-link-builder-with-bulk-tracking-export',
        title: 'UTM Campaign Link Builder with Bulk Tracking Export'
      });
    } catch (e) { /* optional helper */ }
  }
}
