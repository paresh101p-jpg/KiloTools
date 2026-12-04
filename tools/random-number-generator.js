/*
 * Random Number Generator — 100% client-side.
 * Generate random numbers with custom range, step, count, unique-only mode,
 * optional seed for reproducibility and a history of results. No uploads,
 * no sign-up, everything runs locally on the device.
 */

const inputStyle = 'width:100%;padding:11px;margin-top:8px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.95rem;box-sizing:border-box;font-family:inherit;';
const selectStyle = 'width:100%;padding:10px;margin-top:8px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;font-family:inherit;';
const smallBtn = 'padding:9px 16px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.85rem;font-weight:700;cursor:pointer;';
const bigBtn = 'width:100%;padding:14px;border-radius:12px;border:none;background:var(--primary);color:var(--on-primary);font-size:1rem;font-weight:800;cursor:pointer;';
const toggleRow = 'display:flex;align-items:center;gap:10px;margin-top:8px;font-size:0.88rem;';

function xmur3(str) {
  // 32-bit integer hash (x86-ish) used to seed a simple PRNG
  for (let i = 0, h = 2166136261; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  }
  return (h >>> 0) / 0xffffffff;
}

function mulberry32(a) {
  return function () {
    let t = (a += 0x6D2B79F5) | 0;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">सेटिंग्स</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;">
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">न्यूनतम (Min)</label>
            <input type="number" id="rng-min" value="1" style="${inputStyle}"/>
          </div>
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">अधिकतम (Max)</label>
            <input type="number" id="rng-max" value="100" style="${inputStyle}"/>
          </div>
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">स्टेप (Step)</label>
            <input type="number" id="rng-step" value="1" min="1" style="${inputStyle}"/>
          </div>
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">गिनती (Count)</label>
            <input type="number" id="rng-count" value="1" min="1" style="${inputStyle}"/>
          </div>
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">सीड (Seed, वैकल्पिक)</label>
            <input type="text" id="rng-seed" placeholder="खाली छोड़ें" style="${inputStyle}"/>
          </div>
        </div>
        <div style="${toggleRow}">
          <input type="checkbox" id="rng-unique" style="width:18px;height:18px;accent-color:var(--primary);cursor:pointer;"/>
          <label style="margin:0;cursor:pointer;">यूनिक-ऑनली (कोई दोहराना नहीं)</label>
        </div>
        <div style="display:flex;gap:8px;margin-top:12px;">
          <button type="button" id="rng-generate" style="${bigBtn}">जेनरेट करें</button>
          <button type="button" id="rng-copy" style="${smallBtn}">परिणाम कॉपी करें</button>
        </div>
        <div id="rng-note" style="margin-top:8px;font-size:0.78rem;color:var(--muted);"></div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">परिणाम</h3>
        <div id="rng-result" style="font-size:2.2rem;font-weight:900;letter-spacing:2px;text-align:center;background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:18px;min-height:72px;display:flex;align-items:center;justify-content:center;gap:8px;color:var(--primary);">—</div>
        <p id="rng-result-note" style="margin:8px 0 0;font-size:0.8rem;color:var(--muted);text-align:center;"></p>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">हिस्ट्री</h3>
        <div id="rng-history" style="display:flex;flex-wrap:wrap;gap:8px;max-height:150px;overflow-y:auto;padding:8px;background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;"></div>
        <div style="margin-top:8px;">
          <button type="button" id="rng-clear-history" style="${smallBtn}">हिस्ट्री साफ़ करें</button>
        </div>
      </section>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  let used = new Set();
  let history = [];

  function chip(value) {
    const el = document.createElement('span');
    el.style.cssText = 'display:inline-block;padding:6px 10px;border-radius:999px;background:var(--bg);border:1px solid var(--border-outer);color:var(--text);font-size:0.85rem;font-weight:700;';
    el.textContent = value;
    return el;
  }

  function renderHistory() {
    $('rng-history').innerHTML = '';
    if (history.length === 0) {
      $('rng-history').textContent = 'अभी तक कोई जनरेशन नहीं।';
      $('rng-history').style.color = 'var(--muted)';
      return;
    }
    [...history].reverse().forEach((v) => $('rng-history').appendChild(chip(v)));
  }

  function fmt(n) {
    return n.toLocaleString('en-IN');
  }

  function generate() {
    const min = parseFloat($('rng-min').value);
    const max = parseFloat($('rng-max').value);
    const step = parseFloat($('rng-step').value) || 1;
    const count = parseInt($('rng-count').value, 10) || 1;
    const unique = $('rng-unique').checked;
    const seedRaw = $('rng-seed').value.trim();
    const note = $('rng-note');

    if (!isFinite(min) || !isFinite(max) || min > max) {
      note.textContent = 'कृपया वैध रेंज दर्ज करें (मिन ≤ मैक्स)।';
      note.style.color = 'var(--danger)';
      return;
    }
    if (step <= 0 || !isFinite(step)) {
      note.textContent = 'स्टेप 0 से बड़ा होना चाहिए।';
      note.style.color = 'var(--danger)';
      return;
    }
    if (count < 1 || count > 10000) {
      note.textContent = 'गिनती 1 से 10,000 के बीच होनी चाहिए।';
      note.style.color = 'var(--danger)';
      return;
    }

    // number of steps in range
    const span = (max - min) / step;
    const totalSteps = Math.floor(span) + 1;
    if (!isFinite(totalSteps) || totalSteps <= 0) {
      note.textContent = 'रेंज में कोई मान्य वैल्यू नहीं।';
      note.style.color = 'var(--danger)';
      return;
    }

    if (unique && count > totalSteps) {
      note.textContent = `यूनिक-ऑनली मोड में अधिकतम ${fmt(totalSteps)} नंबर संभव हैं इस रेंज में।`;
      note.style.color = 'var(--warning)';
      return;
    }

    const rng = seedRaw ? mulberry32(Math.floor(xmur3(seedRaw) * 0xffffffff)) : Math.random;

    const results = [];
    if (unique) {
      used = new Set();
      const poolSize = totalSteps;
      while (results.length < count && used.size < poolSize) {
        const idx = Math.floor(rng() * poolSize);
        const val = min + idx * step;
        if (!used.has(val)) {
          used.add(val);
          results.push(val);
        }
      }
    } else {
      for (let i = 0; i < count; i++) {
        const idx = Math.floor(rng() * totalSteps);
        results.push(min + idx * step);
      }
    }

    // trim floating point noise
    const clean = results.map((v) => Math.round(v * 1e10) / 1e10);

    history = [...clean, ...history].slice(0, 50);
    renderHistory();

    note.textContent = seedRaw ? `सीडेड जनरेशन (सीड: ${seedRaw})` : 'रैंडम जनरेशन';
    note.style.color = 'var(--muted)';

    $('rng-result').textContent = clean.length === 1 ? fmt(clean[0]) : clean.map(fmt).join(', ');
    $('rng-result').style.fontSize = clean.length === 1 ? '2.2rem' : '1.5rem';
    $('rng-result-note').textContent = clean.length === 1
      ? ''
      : `${clean.length} नंबर जेनरेट किए गए।`;
  }

  $('rng-generate').addEventListener('click', generate);
  $('rng-copy').addEventListener('click', () => {
    const text = $('rng-result').textContent;
    if (text === '—') return;
    navigator.clipboard.writeText(text).then(() => {
      const old = $('rng-copy').textContent;
      $('rng-copy').textContent = 'कॉपी किया गया!';
      setTimeout(() => { $('rng-copy').textContent = old; }, 1400);
    });
  });
  $('rng-clear-history').addEventListener('click', () => {
    history = [];
    used = new Set();
    renderHistory();
  });
  // auto-regenerate on input change
  ['rng-min','rng-max','rng-step','rng-count','rng-seed','rng-unique'].forEach((id) => {
    $(id).addEventListener('input', generate);
  });

  generate();
}
