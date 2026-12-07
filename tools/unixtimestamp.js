/*
 * Unix Timestamp Converter — 100% client-side.
 * Converts between Unix timestamps (seconds or milliseconds) and dates across
 * UTC, local time and any world timezone, plus bulk conversion, code snippets
 * for MySQL/JS/Python/PHP/PostgreSQL and a custom offset calculator.
 * Nothing leaves your browser. No dynamic code execution.
 */

const nowSec = () => Math.floor(Date.now() / 1000);

function pad2(n) { return String(n).padStart(2, '0'); }
function fmtDateTime(d) {
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()} ${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
}
function relativeTime(sec) {
  const now = nowSec();
  const d = sec - now;
  const ad = Math.abs(d);
  const dir = d < 0 ? 'ago' : 'from now';
  if (ad < 60) return 'Just now';
  if (ad < 3600) return Math.floor(ad / 60) + ' min ' + dir;
  if (ad < 86400) return Math.floor(ad / 3600) + ' hr ' + dir;
  if (ad < 604800) return Math.floor(ad / 86400) + ' days ' + dir;
  return new Date(sec * 1000).toLocaleDateString();
}

function copyText(text, btn) {
  navigator.clipboard.writeText(text).then(() => {
    const old = btn.textContent;
    btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = old; }, 900);
  }).catch(() => {});
}

const FALLBACK_ZONES = [
  'UTC', 'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
  'America/Sao_Paulo', 'Europe/London', 'Europe/Berlin', 'Europe/Paris', 'Europe/Moscow',
  'Africa/Cairo', 'Africa/Lagos', 'Asia/Dubai', 'Asia/Kolkata', 'Asia/Singapore',
  'Asia/Tokyo', 'Asia/Shanghai', 'Australia/Sydney', 'Pacific/Auckland'
];

function zoneList() {
  try {
    if (typeof Intl.supportedValuesOf === 'function') {
      return ['UTC', ...Intl.supportedValuesOf('timeZone').filter((z) => z !== 'UTC')];
    }
  } catch (_) { /* older engines */ }
  return FALLBACK_ZONES;
}

function fmtInZone(date, zone) {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
    }).formatToParts(date);
    const get = (t) => (parts.find((p) => p.type === t) || {}).value || '';
    return `${get('day')}/${get('month')}/${get('year')} ${get('hour')}:${get('minute')}:${get('second')}`;
  } catch (_) {
    return date.toISOString().slice(0, 19).replace('T', ' ') + ' UTC';
  }
}

function zoneOffset(date, zone) {
  try {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'shortOffset' }).formatToParts(date);
    const value = (parts.find((p) => p.type === 'timeZoneName') || {}).value;
    return value || '';
  } catch (_) { return ''; }
}

function parseTimestamp(raw, unit) {
  const value = Number(String(raw).trim());
  if (!Number.isFinite(value)) return null;
  let sec;
  if (unit === 'ms') sec = value / 1000;
  else if (unit === 's') sec = value;
  else sec = Math.abs(value) >= 1e11 ? value / 1000 : value;
  if (!Number.isFinite(sec) || sec < -8640000000000 || sec > 8640000000000) return null;
  return Math.floor(sec);
}

export function mount(container) {
  container.innerHTML = `
    <style>
      .ts-wrap{display:grid;gap:14px;width:100%;min-width:0}
      .ts-card{background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;box-sizing:border-box}
      .ts-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:0}
      .ts-tab{padding:8px 14px;border-radius:999px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.84rem;cursor:pointer;min-width:0}
      .ts-tab.active{background:var(--accent);color:var(--accent-text, #fff);border-color:transparent}
      .ts-panel{display:none;margin-top:12px;min-width:0}
      .ts-panel.active{display:block}
      .ts-mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
      .ts-snippet{background:#0b1120;color:#e2e8f0;border-radius:10px;padding:10px 12px;font-size:0.8rem;overflow:auto;white-space:pre-wrap;word-break:break-word;margin:0;min-width:0}
      .ts-table{width:100%;border-collapse:collapse;font-size:0.8rem;min-width:0;display:block;overflow:auto;max-height:45vh}
      .ts-table th,.ts-table td{border-bottom:1px solid var(--border-outer);padding:6px 8px;text-align:left;white-space:nowrap}
      .ts-table th{position:sticky;top:0;background:var(--surface);color:var(--muted);font-size:0.74rem}
      .ts-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;min-width:0}
      @media (max-width:480px){.ts-card{padding:12px}.ts-tab{padding:7px 11px;font-size:0.8rem}}
    </style>
    <div class="ts-wrap">

      <!-- About -->
      <section class="ts-card">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;line-height:1.5;">
          <strong>Unix Timestamp Converter</strong> — convert between Unix timestamps (seconds or milliseconds) and dates in UTC,
          your local time or any world timezone. Bulk-convert lists, copy MySQL/JS/Python/PHP/PostgreSQL snippets, and add or
          subtract time. Works both directions, live as you type, 100% local.
        </p>
      </section>

      <section class="ts-card">
        <div class="ts-tabs" role="tablist" aria-label="Timestamp tools">
          <button class="ts-tab active" data-tab="convert" role="tab" aria-selected="true">Convert</button>
          <button class="ts-tab" data-tab="bulk" role="tab" aria-selected="false">Bulk</button>
          <button class="ts-tab" data-tab="snippets" role="tab" aria-selected="false">Code</button>
          <button class="ts-tab" data-tab="offset" role="tab" aria-selected="false">Add / Subtract</button>
        </div>

        <!-- Convert panel -->
        <div class="ts-panel active" data-panel="convert">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;min-width:0;margin-top:12px;">
            <div>
              <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Unix timestamp</label>
              <div class="ts-row">
                <input id="ts-input" type="text" inputmode="numeric" placeholder="1765000000" style="flex:1 1 120px;min-width:0;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;font-family:ui-monospace,monospace;" />
                <select id="ts-unit" aria-label="Timestamp unit" style="padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.84rem;max-width:100%;">
                  <option value="auto">Auto</option>
                  <option value="s">Seconds</option>
                  <option value="ms">Milliseconds</option>
                </select>
              </div>
              <div id="ts-detected" class="ts-mono" style="font-size:0.74rem;color:var(--muted);margin-top:4px;"></div>
            </div>
            <div>
              <label for="dt-input" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Date &amp; time (your local time)</label>
              <input id="dt-input" type="datetime-local" style="width:100%;min-width:0;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;" />
            </div>
            <div>
              <label for="ts-zone" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">World timezone</label>
              <select id="ts-zone" style="width:100%;min-width:0;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.84rem;box-sizing:border-box;max-width:100%;"></select>
            </div>
          </div>
          <div class="ts-row" style="margin-top:10px;">
            <button id="ts-now" class="btn-ghost" style="padding:8px 12px;font-size:0.85rem;">Use current time</button>
            <button id="ts-clear" class="btn-ghost" style="padding:8px 12px;font-size:0.85rem;">Clear</button>
          </div>
          <p id="ts-error" style="margin:8px 0 0;color:#ef4444;font-size:0.85rem;display:none;"></p>

          <section id="ts-results" style="display:none;margin-top:14px;min-width:0;">
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;">
              <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;min-width:0;">
                <div style="font-size:0.76rem;color:var(--muted);">Unix seconds</div>
                <div style="font-size:1.1rem;font-weight:700;font-family:ui-monospace,monospace;min-width:0;word-break:break-all;" id="res-ts">—</div>
                <button class="btn-ghost" id="cp-ts" style="margin-top:6px;padding:4px 8px;font-size:0.76rem;">Copy</button>
              </div>
              <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;min-width:0;">
                <div style="font-size:0.76rem;color:var(--muted);">Unix milliseconds</div>
                <div style="font-size:1rem;font-weight:700;font-family:ui-monospace,monospace;min-width:0;word-break:break-all;" id="res-ms">—</div>
                <button class="btn-ghost" id="cp-ms" style="margin-top:6px;padding:4px 8px;font-size:0.76rem;">Copy</button>
              </div>
              <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;min-width:0;">
                <div style="font-size:0.76rem;color:var(--muted);">UTC</div>
                <div style="font-size:0.95rem;font-weight:700;min-width:0;word-break:break-word;" id="res-utc">—</div>
              </div>
              <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;min-width:0;">
                <div style="font-size:0.76rem;color:var(--muted);">Your local time</div>
                <div style="font-size:0.95rem;font-weight:700;min-width:0;word-break:break-word;" id="res-local">—</div>
              </div>
              <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;min-width:0;">
                <div style="font-size:0.76rem;color:var(--muted);" id="res-zone-label">Selected timezone</div>
                <div style="font-size:0.95rem;font-weight:700;min-width:0;word-break:break-word;" id="res-zone">—</div>
              </div>
              <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;min-width:0;">
                <div style="font-size:0.76rem;color:var(--muted);">ISO 8601 (UTC)</div>
                <div style="font-size:0.85rem;font-weight:700;font-family:ui-monospace,monospace;min-width:0;white-space:pre-wrap;word-break:break-word;" id="res-iso">—</div>
                <button class="btn-ghost" id="cp-iso" style="margin-top:6px;padding:4px 8px;font-size:0.76rem;">Copy</button>
              </div>
              <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;min-width:0;">
                <div style="font-size:0.76rem;color:var(--muted);">Relative</div>
                <div style="font-size:0.95rem;font-weight:700;min-width:0;" id="res-rel">—</div>
              </div>
            </div>
          </section>
        </div>

        <!-- Bulk panel -->
        <div class="ts-panel" data-panel="bulk">
          <p style="margin:12px 0 8px;color:var(--muted);font-size:0.84rem;line-height:1.5;">Paste one timestamp or date per line (seconds, milliseconds or any date like <span class="ts-mono">2026-12-07 10:30</span>). Up to 500 lines.</p>
          <textarea id="ts-bulk-input" rows="6" placeholder="1765000000&#10;1765000000000&#10;2026-12-07T10:30:00Z" style="width:100%;min-width:0;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-family:ui-monospace,monospace;font-size:0.84rem;box-sizing:border-box;resize:vertical;"></textarea>
          <div class="ts-row" style="margin-top:8px;">
            <button id="ts-bulk-run" class="btn-primary" style="padding:8px 14px;font-size:0.86rem;">Convert all</button>
            <button id="ts-bulk-copy" class="btn-ghost" style="padding:8px 12px;font-size:0.84rem;">Copy CSV</button>
            <span id="ts-bulk-info" style="font-size:0.78rem;color:var(--muted);"></span>
          </div>
          <div style="margin-top:10px;min-width:0;">
            <table class="ts-table" id="ts-bulk-table">
              <thead><tr><th>Input</th><th>Unix</th><th>UTC</th><th id="bulk-zone-head">Selected</th><th>Relative</th></tr></thead>
              <tbody></tbody>
            </table>
          </div>
        </div>

        <!-- Snippets panel -->
        <div class="ts-panel" data-panel="snippets">
          <p style="margin:12px 0 8px;color:var(--muted);font-size:0.84rem;line-height:1.5;">Ready-to-paste snippets for the timestamp above (or now if empty).</p>
          <div id="ts-snippets" style="display:grid;gap:10px;min-width:0;"></div>
        </div>

        <!-- Offset panel -->
        <div class="ts-panel" data-panel="offset">
          <p style="margin:12px 0 8px;color:var(--muted);font-size:0.84rem;line-height:1.5;">Add or subtract time from the timestamp above (or now if empty).</p>
          <div class="ts-row">
            <select id="ts-dir" aria-label="Direction" style="padding:9px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.85rem;">
              <option value="add">Add</option>
              <option value="sub">Subtract</option>
            </select>
            <input id="ts-amount" type="number" min="0" step="1" value="1" style="width:110px;max-width:100%;padding:9px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.85rem;box-sizing:border-box;" />
            <select id="ts-offset-unit" aria-label="Offset unit" style="padding:9px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.85rem;">
              <option value="seconds">Seconds</option>
              <option value="minutes">Minutes</option>
              <option value="hours">Hours</option>
              <option value="days">Days</option>
              <option value="weeks">Weeks</option>
              <option value="months">Months</option>
              <option value="years">Years</option>
            </select>
            <button id="ts-offset-run" class="btn-primary" style="padding:8px 14px;font-size:0.86rem;">Calculate</button>
          </div>
          <div id="ts-offset-result" style="display:none;margin-top:12px;background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;min-width:0;">
            <div style="font-size:0.78rem;color:var(--muted);">Resulting timestamp</div>
            <div class="ts-mono" style="font-size:1.05rem;font-weight:700;word-break:break-all;" id="ts-offset-ts">—</div>
            <div style="font-size:0.88rem;margin-top:6px;word-break:break-word;" id="ts-offset-date">—</div>
            <div style="font-size:0.84rem;color:var(--muted);margin-top:4px;word-break:break-word;" id="ts-offset-zone">—</div>
            <button class="btn-ghost" id="ts-offset-copy" style="margin-top:8px;padding:5px 10px;font-size:0.78rem;">Copy timestamp</button>
          </div>
        </div>
      </section>

      <!-- Privacy note -->
      <section style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.82rem;line-height:1.5;">
          <strong>Privacy:</strong> This tool is 100% client-side. All calculations happen in your browser — nothing is
          sent to any server and nothing is stored.
        </p>
      </section>

    </div>
  `;

  const q = (s) => container.querySelector(s);
  const tsInput = q('#ts-input');
  const dtInput = q('#dt-input');
  const err = q('#ts-error');
  const res = q('#ts-results');
  const resTs = q('#res-ts');
  const resMs = q('#res-ms');
  const resUtc = q('#res-utc');
  const resLocal = q('#res-local');
  const resZone = q('#res-zone');
  const resZoneLabel = q('#res-zone-label');
  const resIso = q('#res-iso');
  const resRel = q('#res-rel');
  const unitSel = q('#ts-unit');
  const zoneSel = q('#ts-zone');
  const detected = q('#ts-detected');
  const bulkZoneHead = q('#bulk-zone-head');

  let currentSec = nowSec();
  let bulkRows = [];

  /* timezone select */
  for (const zone of zoneList()) {
    const opt = document.createElement('option');
    opt.value = zone; opt.textContent = zone;
    zoneSel.appendChild(opt);
  }
  let guessed = 'UTC';
  try { guessed = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (_) {}
  if (![...zoneSel.options].some((o) => o.value === guessed)) {
    // Some engines list a canonical alias (e.g. Asia/Calcutta) instead of the
    // device zone (Asia/Kolkata); keep the device zone selectable as well.
    const opt = document.createElement('option');
    opt.value = guessed; opt.textContent = guessed;
    zoneSel.appendChild(opt);
  }
  zoneSel.value = guessed;

  const setError = (msg) => { err.textContent = msg; err.style.display = ''; res.style.display = 'none'; };
  const clearError = () => { err.style.display = 'none'; };

  const currentZone = () => zoneSel.value || 'UTC';
  zoneSel.addEventListener('change', () => { if (!zoneSel.value) zoneSel.value = 'UTC'; });

  const render = (sec) => {
    sec = Math.floor(sec);
    currentSec = sec;
    const date = new Date(sec * 1000);
    const zone = currentZone();
    resTs.textContent = String(sec);
    resMs.textContent = String(sec * 1000);
    resUtc.textContent = fmtInZone(date, 'UTC') + ' UTC';
    resLocal.textContent = fmtDateTime(date) + ' local';
    resZone.textContent = fmtInZone(date, zone) + ' ' + zoneOffset(date, zone);
    resZoneLabel.textContent = zone === 'UTC' ? 'UTC (selected)' : `Selected: ${zone}`;
    resIso.textContent = date.toISOString();
    resRel.textContent = relativeTime(sec);
    res.style.display = '';
    bulkZoneHead.textContent = zone;
    renderSnippets(sec);
  };

  const fromTs = () => {
    clearError();
    const v = tsInput.value.trim();
    if (!v) { res.style.display = 'none'; detected.textContent = ''; return; }
    const sec = parseTimestamp(v, unitSel.value);
    if (sec === null) { setError('Enter a valid Unix timestamp (seconds or milliseconds).'); detected.textContent = ''; return; }
    const isMs = unitSel.value === 'ms' || (unitSel.value === 'auto' && Math.abs(Number(v)) >= 1e11);
    detected.textContent = isMs ? 'Detected milliseconds — converted to seconds.' : 'Reading value as seconds.';
    dtInput.value = '';
    render(sec);
  };

  const fromDt = () => {
    clearError();
    const v = dtInput.value;
    if (!v) { res.style.display = 'none'; return; }
    const [datePart, timePart] = v.split('T');
    const [y, mo, d] = datePart.split('-').map(Number);
    const [h, mi] = (timePart || '00:00').split(':').map(Number);
    const local = new Date(y, mo - 1, d, h, mi, 0);
    const sec = Math.floor(local.getTime() / 1000);
    tsInput.value = String(sec);
    detected.textContent = 'From your local date & time.';
    render(sec);
  };

  /* tabs */
  const tabs = [...container.querySelectorAll('.ts-tab')];
  const panels = [...container.querySelectorAll('.ts-panel')];
  const activate = (name) => {
    tabs.forEach((t) => { const on = t.dataset.tab === name; t.classList.toggle('active', on); t.setAttribute('aria-selected', String(on)); });
    panels.forEach((p) => p.classList.toggle('active', p.dataset.panel === name));
  };
  tabs.forEach((t) => { t.onclick = () => activate(t.dataset.tab); });

  /* snippets */
  const SNIPPET_DEFS = [
    ['MySQL', (sec) => `SELECT FROM_UNIXTIME(${sec});`],
    ['JavaScript', (sec) => `new Date(${sec} * 1000).toISOString();`],
    ['Python', (sec) => `datetime.datetime.fromtimestamp(${sec}, datetime.timezone.utc)`],
    ['PHP', (sec) => `date('Y-m-d H:i:s', ${sec});`],
    ['PostgreSQL', (sec) => `SELECT to_timestamp(${sec}) AT TIME ZONE 'UTC';`],
    ['Java (Instant)', (sec) => `java.time.Instant.ofEpochSecond(${sec}L)`]
  ];
  const snippetsEl = q('#ts-snippets');

  function renderSnippets(sec) {
    if (!snippetsEl) return;
    snippetsEl.innerHTML = '';
    for (const [label, build] of SNIPPET_DEFS) {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'min-width:0;';
      const head = document.createElement('div');
      head.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;';
      const name = document.createElement('span');
      name.style.cssText = 'font-size:0.78rem;color:var(--muted);font-weight:600;';
      name.textContent = label;
      const btn = document.createElement('button');
      btn.className = 'btn-ghost';
      btn.style.cssText = 'padding:3px 8px;font-size:0.74rem;';
      btn.textContent = 'Copy';
      const pre = document.createElement('pre');
      pre.className = 'ts-snippet';
      pre.textContent = build(sec);
      btn.onclick = () => copyText(pre.textContent, btn);
      head.append(name, btn);
      wrap.append(head, pre);
      snippetsEl.appendChild(wrap);
    }
  }

  /* bulk */
  const bulkInput = q('#ts-bulk-input');
  const bulkBody = q('#ts-bulk-table').querySelector('tbody');
  const bulkInfo = q('#ts-bulk-info');

  const runBulk = () => {
    const zone = currentZone();
    const lines = (bulkInput.value || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(0, 500);
    bulkBody.innerHTML = '';
    bulkRows = [];
    let invalid = 0;
    for (const line of lines) {
      let sec = null;
      if (/^-?\d+$/.test(line)) sec = parseTimestamp(line, 'auto');
      else {
        const ms = Date.parse(line);
        if (Number.isFinite(ms)) sec = Math.floor(ms / 1000);
      }
      const tr = document.createElement('tr');
      const cells = [];
      if (sec === null) {
        invalid++;
        cells.push(line, 'Invalid', '—', '—', '—');
      } else {
        const date = new Date(sec * 1000);
        const iso = date.toISOString();
        cells.push(line, String(sec), iso.slice(0, 19).replace('T', ' '), fmtInZone(date, zone), relativeTime(sec));
        bulkRows.push([line, String(sec), iso, fmtInZone(date, zone), relativeTime(sec)]);
      }
      for (const value of cells) {
        const td = document.createElement('td');
        td.textContent = value;
        if (value === 'Invalid') td.style.color = '#ef4444';
        tr.appendChild(td);
      }
      bulkBody.appendChild(tr);
    }
    bulkInfo.textContent = `${lines.length} line${lines.length === 1 ? '' : 's'}${invalid ? ` · ${invalid} invalid` : ''}`;
    if (!lines.length) bulkInfo.textContent = 'Paste timestamps or dates first.';
  };
  q('#ts-bulk-run').onclick = runBulk;
  q('#ts-bulk-copy').onclick = () => {
    if (!bulkRows.length) return;
    const header = ['input', 'unix_seconds', 'iso_utc', 'selected_timezone', 'relative'];
    const csv = [header, ...bulkRows].map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    copyText(csv, q('#ts-bulk-copy'));
  };

  /* offset */
  const offsetAmount = q('#ts-amount');
  const offsetUnit = q('#ts-offset-unit');
  const offsetDir = q('#ts-dir');
  const offsetBox = q('#ts-offset-result');
  const offsetTs = q('#ts-offset-ts');
  const offsetDate = q('#ts-offset-date');
  const offsetZone = q('#ts-offset-zone');
  let offsetSec = null;

  const runOffset = () => {
    const amount = Number(offsetAmount.value);
    if (!Number.isFinite(amount) || amount < 0) {
      offsetBox.style.display = 'none';
      setError('Enter a valid positive amount to add or subtract.');
      return;
    }
    clearError();
    const sign = offsetDir.value === 'sub' ? -1 : 1;
    const date = new Date(currentSec * 1000);
    const unit = offsetUnit.value;
    if (unit === 'months') date.setMonth(date.getMonth() + sign * amount);
    else if (unit === 'years') date.setFullYear(date.getFullYear() + sign * amount);
    else {
      const mult = { seconds: 1, minutes: 60, hours: 3600, days: 86400, weeks: 604800 }[unit] || 1;
      date.setTime(date.getTime() + sign * amount * mult * 1000);
    }
    const sec = Math.floor(date.getTime() / 1000);
    offsetSec = sec;
    const zone = currentZone();
    offsetTs.textContent = String(sec);
    offsetDate.textContent = `${fmtInZone(date, 'UTC')} UTC · ${fmtInZone(date, zone)} ${zone}`;
    offsetZone.textContent = `${relativeTime(sec)} · ${date.toISOString()}`;
    offsetBox.style.display = '';
  };
  q('#ts-offset-run').onclick = runOffset;
  q('#ts-offset-copy').onclick = () => { if (offsetSec !== null) copyText(String(offsetSec), q('#ts-offset-copy')); };

  /* wiring */
  q('#ts-now').onclick = () => {
    const sec = nowSec();
    tsInput.value = String(sec);
    const now = new Date();
    dtInput.value = now.getFullYear() + '-' + pad2(now.getMonth() + 1) + '-' + pad2(now.getDate()) + 'T' + pad2(now.getHours()) + ':' + pad2(now.getMinutes());
    render(sec);
  };
  q('#ts-clear').onclick = () => {
    tsInput.value = '';
    dtInput.value = '';
    detected.textContent = '';
    err.style.display = 'none';
    res.style.display = 'none';
  };

  let tsLock = false, dtLock = false;
  tsInput.addEventListener('input', () => { if (tsLock) return; dtLock = true; fromTs(); dtLock = false; });
  dtInput.addEventListener('input', () => { if (dtLock) return; tsLock = true; fromDt(); tsLock = false; });
  unitSel.addEventListener('change', () => { if (tsInput.value.trim()) fromTs(); });
  zoneSel.addEventListener('change', () => {
    if (res.style.display !== 'none') render(currentSec);
    if (bulkRows.length) runBulk();
  });

  q('#cp-ts').onclick = () => copyText(resTs.textContent, q('#cp-ts'));
  q('#cp-ms').onclick = () => copyText(resMs.textContent, q('#cp-ms'));
  q('#cp-iso').onclick = () => copyText(resIso.textContent, q('#cp-iso'));

  renderSnippets(currentSec);
}
