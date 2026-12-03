/*
 * Unix Timestamp Converter — 100% client-side.
 * Converts between Unix timestamps (seconds) and dates, showing UTC, local,
 * ISO 8601 and relative time. Bidirectional, live as you type. Nothing leaves
 * your browser. No dynamic code execution, no unsanitized innerHTML with user input.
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
  });
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">

      <!-- About -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;line-height:1.5;">
          <strong>Unix Timestamp Converter</strong> — convert between Unix timestamps (seconds) and dates, with UTC, local,
          ISO 8601 and relative time ("2 hours ago", "in 3 days"). Works both directions, live as you type. 100% local.
        </p>
      </section>

      <!-- Inputs -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          Convert
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Unix timestamp (seconds)</label>
            <input id="ts-input" type="number" step="1" style="width:100%;min-width:0;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Date &amp; time (local)</label>
            <input id="dt-input" type="datetime-local" style="width:100%;min-width:0;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;" />
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;min-width:0;">
          <button id="ts-now" class="btn-ghost" style="padding:8px 12px;font-size:0.85rem;">Use current time</button>
          <button id="ts-clear" class="btn-ghost" style="padding:8px 12px;font-size:0.85rem;">Clear</button>
        </div>
        <p id="ts-error" style="margin:8px 0 0;color:#ef4444;font-size:0.85rem;display:none;"></p>
      </section>

      <!-- Results -->
      <section id="ts-results" style="display:none;background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1rem;display:flex;align-items:center;gap:8px;">Results</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;min-width:0;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;min-width:0;">
            <div style="font-size:0.78rem;color:var(--muted);">Unix timestamp</div>
            <div style="font-size:1.25rem;font-weight:700;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;min-width:0;" id="res-ts">0</div>
            <button id="cp-ts" style="margin-top:6px;padding:4px 8px;font-size:0.78rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--surface);color:var(--text);cursor:pointer;">Copy</button>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;min-width:0;">
            <div style="font-size:0.78rem;color:var(--muted);">UTC</div>
            <div style="font-size:1rem;font-weight:700;min-width:0;" id="res-utc">—</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;min-width:0;">
            <div style="font-size:0.78rem;color:var(--muted);">Local time</div>
            <div style="font-size:1rem;font-weight:700;min-width:0;" id="res-local">—</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;min-width:0;">
            <div style="font-size:0.78rem;color:var(--muted);">ISO 8601</div>
            <div style="font-size:0.9rem;font-weight:700;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;min-width:0;white-space:pre-wrap;word-break:break-word;" id="res-iso">—</div>
            <button id="cp-iso" style="margin-top:6px;padding:4px 8px;font-size:0.78rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--surface);color:var(--text);cursor:pointer;">Copy</button>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;min-width:0;">
            <div style="font-size:0.78rem;color:var(--muted);">Relative</div>
            <div style="font-size:1rem;font-weight:700;min-width:0;" id="res-rel">—</div>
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

  const tsInput = container.querySelector('#ts-input');
  const dtInput = container.querySelector('#dt-input');
  const err = container.querySelector('#ts-error');
  const res = container.querySelector('#ts-results');
  const resTs = container.querySelector('#res-ts');
  const resUtc = container.querySelector('#res-utc');
  const resLocal = container.querySelector('#res-local');
  const resIso = container.querySelector('#res-iso');
  const resRel = container.querySelector('#res-rel');

  const setError = (msg) => { err.textContent = msg; err.style.display = ''; res.style.display = 'none'; };
  const clearError = () => { err.style.display = 'none'; };

  const render = (sec) => {
    sec = Math.floor(sec);
    const d = new Date(sec * 1000);
    const utc = new Date(sec * 1000);
    resTs.textContent = String(sec);
    resUtc.textContent = fmtDateTime(utc) + ' UTC';
    resLocal.textContent = fmtDateTime(d) + ' local';
    resIso.textContent = utc.toISOString();
    resRel.textContent = relativeTime(sec);
    res.style.display = '';
  };

  const fromTs = () => {
    clearError();
    const v = tsInput.value.trim();
    if (!v) { res.style.display = 'none'; return; }
    const sec = Number(v);
    if (!Number.isFinite(sec) || sec < -8640000000000 || sec > 8640000000000) { setError('Enter a valid Unix timestamp (seconds).'); return; }
    dtInput.value = '';
    render(sec);
  };

  const fromDt = () => {
    clearError();
    const v = dtInput.value;
    if (!v) { res.style.display = 'none'; return; }
    // datetime-local is local time; parse as local
    const [datePart, timePart] = v.split('T');
    const [y, mo, d] = datePart.split('-').map(Number);
    const [h, mi] = timePart.split(':').map(Number);
    const local = new Date(y, mo - 1, d, h, mi, 0);
    const sec = Math.floor(local.getTime() / 1000);
    tsInput.value = String(sec);
    render(sec);
  };

  container.querySelector('#ts-now').onclick = () => {
    const sec = nowSec();
    tsInput.value = String(sec);
    const now = new Date();
    dtInput.value = now.getFullYear() + '-' + pad2(now.getMonth() + 1) + '-' + pad2(now.getDate()) + 'T' + pad2(now.getHours()) + ':' + pad2(now.getMinutes());
    render(sec);
  };
  container.querySelector('#ts-clear').onclick = () => {
    tsInput.value = '';
    dtInput.value = '';
    err.style.display = 'none';
    res.style.display = 'none';
  };

  let tsLock = false, dtLock = false;
  tsInput.addEventListener('input', () => { if (tsLock) return; dtLock = true; fromTs(); dtLock = false; });
  dtInput.addEventListener('input', () => { if (dtLock) return; tsLock = true; fromDt(); tsLock = false; });

  container.querySelector('#cp-ts').onclick = () => copyText(resTs.textContent, container.querySelector('#cp-ts'));
  container.querySelector('#cp-iso').onclick = () => copyText(resIso.textContent, container.querySelector('#cp-iso'));
}
