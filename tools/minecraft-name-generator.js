/*
 * Minecraft Name Generator — 100% client-side.
 * Generate cool Minecraft usernames/gamertags.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .mng{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .mng *{box-sizing:border-box}
      .mng h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .mng .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .mng .pill{display:inline-block;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .mng .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .mng .row{display:flex;flex-wrap:wrap;gap:12px}
      .mng .field{flex:1 1 200px;min-width:0}
      .mng label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .mng input[type="number"],.mng input[type="text"],.mng select{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .mng input:focus,.mng select:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .mng .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .mng button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .mng .primary{background:#2563eb;color:#fff}.mng .primary:hover{background:#1d4ed8}
      .mng .secondary{background:#e5e7eb;color:#1f2937}.mng .secondary:hover{background:#d1d5db}
      .mng .ghost{background:#fff;color:#b91c1c;border:1px solid #fecaca}
      .mng button:disabled{opacity:.55;cursor:not-allowed}
      .mng .meta{font-size:.86rem;color:#4b5563;margin-top:8px;word-break:break-word}
      .mng .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .mng .status.show{display:block}.mng .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .mng .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .mng .names{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px;margin-top:12px}
      .mng .namebox{border:1px solid #e5e7eb;border-radius:10px;padding:12px;background:#fafafa;cursor:pointer;display:flex;align-items:center;justify-content:space-between;transition:border-color .2s}
      .mng .namebox:hover{border-color:#2563eb}
      .mng .namebox .name{font-weight:700;color:#111827;word-break:break-all}
      .mng .namebox .btn{background:#2563eb;color:#fff;border:none;border-radius:6px;padding:6px 10px;font-size:.8rem;cursor:pointer}
      .mng .namebox .btn:hover{background:#1d4ed8}
      .mng .empty{text-align:center;color:#9ca3af;padding:20px}
      .mng .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      @media (max-width:640px){.mng h2{font-size:1.35rem}.mng .card{padding:12px}}
    </style>
    <div class="mng">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Minecraft Name Generator</h2>
      <p class="sub">Generate cool, unique Minecraft usernames and gamertags. Pick a style, set length, and copy your favorite.</p>

      <div class="card">
        <div class="row">
          <div class="field">
            <label for="mngStyle">Style</label>
            <select id="mngStyle">
              <option value="mixed" selected>Mixed</option>
              <option value="cool">Cool</option>
              <option value="cute">Cute</option>
              <option value="og">OG (short)</option>
              <option value="fantasy">Fantasy</option>
              <option value="pro">Pro / Sweat</option>
            </select>
          </div>
          <div class="field">
            <label for="mngLength">Length (chars)</label>
            <input id="mngLength" type="number" min="3" max="16" value="8" />
          </div>
          <div class="field" style="flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end">
            <label style="visibility:hidden">x</label>
            <button id="mngGenerate" class="primary">Generate</button>
          </div>
        </div>
        <div id="mngStatus" class="status" role="status" aria-live="polite"></div>
        <div class="names" id="mngNames"></div>
      </div>

      <div class="small">Minecraft usernames: 3–16 characters, letters/numbers/underscore only. Click a name to copy it to clipboard.</div>
    </div>
  `;

  const styleSelect = document.getElementById('mngStyle');
  const lengthInput = document.getElementById('mngLength');
  const btnGenerate = document.getElementById('mngGenerate');
  const status = document.getElementById('mngStatus');
  const namesContainer = document.getElementById('mngNames');

  const prefixes = {
    cool: ['Shadow','Neon','Void','Dark','Frost','Storm','Zen','Flux','Pixel','Neo'],
    cute: ['Bunny','Puffy','Mochi','Peach','Coco','Lulu','Momo','Pip','Jelly','Bean'],
    og: ['Xx','V','Z','K','Yt','Ii','Sly','Nyx','Ax','Q'],
    fantasy: ['Elder','Mystic','Arcane','Solar','Lunar','Celest','Runic','Elven','Dracon','Astral'],
    pro: ['xX','Sweat','Tryhard','Clutch','Faze','Optic','Prime','Elite','Godly','God']
  };
  const suffixes = {
    cool: ['ify','x','z','v','p','yp','zz','yt','io','ly'],
    cute: ['ie','y','poo','moo','bear','kit','pie','cake','bug','pop'],
    og: ['','x','z','v','i','ii','q','k','yt',''],
    fantasy: ['on','us','ia','or','en','us','ion','ix','us','a'],
    pro: ['x','z','vv','xx','yp','zx','yt','io','ly','xz']
  };
  const mid = {
    mixed: ['','er','or','y','ie','o','a','i','u'],
    cool: ['','x','z','v','o','i'],
    cute: ['y','ie','o','u','a'],
    og: ['','x','z','v'],
    fantasy: ['on','us','ia','or','en'],
    pro: ['x','z','vv','xx','yp']
  };

  function setStatus(msg, kind) {
    status.textContent = msg || '';
    status.className = 'status show ' + (kind || 'info');
  }
  function clearStatus() {
    status.textContent = '';
    status.className = 'status';
  }
  function rand(arr) {
    if (!arr || !arr.length) return '';
    return arr[Math.floor(Math.random() * arr.length)];
  }
  function clean(s) {
    return s.replace(/[^a-zA-Z0-9_]/g, '');
  }
  function generateOne(style, len) {
    const pre = rand(prefixes[style] || prefixes.mixed);
    const suf = rand(suffixes[style] || suffixes.mixed);
    const m = rand(mid[style] || mid.mixed);
    let name = pre + m + suf;
    name = clean(name);
    while (name.length < 3) {
      name += 'xyz'[Math.floor(Math.random() * 3)];
    }
    if (name.length > len) {
      name = name.slice(0, len);
    }
    while (name.length < 3) {
      name += 'x';
    }
    return clean(name);
  }
  function generate() {
    const style = styleSelect.value;
    const len = Math.max(3, Math.min(16, parseInt(lengthInput.value, 10) || 8));
    const count = 12;
    const names = new Set();
    while (names.size < count) {
      names.add(generateOne(style, len));
    }
    namesContainer.innerHTML = '';
    names.forEach(function(n) {
      const box = document.createElement('div');
      box.className = 'namebox';
      box.innerHTML = '<span class="name">' + n + '</span><button class="btn">Copy</button>';
      const btn = box.querySelector('.btn');
      btn.addEventListener('click', function() {
        navigator.clipboard.writeText(n).then(function() {
          const old = btn.textContent;
          btn.textContent = 'Copied!';
          setTimeout(function() { btn.textContent = old; }, 1200);
        });
      });
      namesContainer.appendChild(box);
    });
    setStatus(count + ' names generated. Click Copy to save.', 'ok');
  }

  btnGenerate.addEventListener('click', generate);
  generate();
}