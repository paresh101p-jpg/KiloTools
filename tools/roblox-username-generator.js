/*
 * Roblox Username Generator — 100% client-side.
 * Generate cool Roblox usernames with style filters. Check length and copy.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .rng{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .rng *{box-sizing:border-box}
      .rng h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .rng .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .rng .pill{display:inline-block;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .rng .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .rng .row{display:flex;flex-wrap:wrap;gap:12px}
      .rng .field{flex:1 1 200px;min-width:0}
      .rng label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .rng input[type=\"number\"],.rng input[type=\"text\"],.rng select{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .rng input:focus,.rng select:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .rng .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .rng button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .rng .primary{background:#2563eb;color:#fff}.rng .primary:hover{background:#1d4ed8}
      .rng .secondary{background:#e5e7eb;color:#1f2937}.rng .secondary:hover{background:#d1d5db}
      .rng .ghost{background:#fff;color:#b91c1c;border:1px solid #fecaca}
      .rng button:disabled{opacity:.55;cursor:not-allowed}
      .rng .meta{font-size:.86rem;color:#4b5563;margin-top:8px;word-break:break-word}
      .rng .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .rng .status.show{display:block}.rng .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .rng .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .rng .names{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px;margin-top:12px}
      .rng .namebox{border:1px solid #e5e7eb;border-radius:10px;padding:12px;background:#fafafa;cursor:pointer;display:flex;align-items:center;justify-content:space-between;transition:border-color .2s}
      .rng .namebox:hover{border-color:#2563eb}
      .rng .namebox .name{font-weight:700;color:#111827;word-break:break-all}
      .rng .namebox .btn{background:#2563eb;color:#fff;border:none;border-radius:6px;padding:6px 10px;font-size:.8rem;cursor:pointer}
      .rng .namebox .btn:hover{background:#1d4ed8}
      .rng .empty{text-align:center;color:#9ca3af;padding:20px}
      .rng .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      .rng .filters{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}
      .rng .filter{padding:6px 12px;border:1px solid #d1d5db;border-radius:20px;background:#fff;font-size:.85rem;cursor:pointer}
      .rng .filter.active{background:#2563eb;color:#fff;border-color:#2563eb}
      @media (max-width:640px){.rng h2{font-size:1.35rem}.rng .card{padding:12px}}
    </style>
    <div class=\"rng\">
      <span class=\"pill\">100% Private · Runs in your browser</span>
      <h2>Roblox Username Generator</h2>
      <p class=\"sub\">Generate cool, unique Roblox usernames. Pick a style, set length, and copy your favorite — no uploads, no sign-up, no watermark.</p>

      <div class=\"card\">
        <div class=\"row\">
          <div class=\"field\">
            <label for=\"rngStyle\">Style</label>
            <select id=\"rngStyle\">
              <option value=\"mixed\" selected>Mixed</option>
              <option value=\"cool\">Cool</option>
              <option value=\"cute\">Cute</option>
              <option value=\"og\">OG (short)</option>
              <option value=\"aesthetic\">Aesthetic</option>
              <option value=\"pro\">Pro / Sweat</option>
            </select>
          </div>
          <div class=\"field\">
            <label for=\"rngLength\">Length (chars)</label>
            <input id=\"rngLength\" type=\"number\" min=\"3\" max=\"20\" value=\"8\" />
          </div>
          <div class=\"field\" style=\"flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end\">
            <label style=\"visibility:hidden\">x</label>
            <button id=\"rngGenerate\" class=\"primary\">Generate</button>
          </div>
        </div>
        <div class=\"filters\" id=\"rngFilters\"></div>
        <div id=\"rngStatus\" class=\"status\" role=\"status\" aria-live=\"polite\"></div>
        <div class=\"names\" id=\"rngNames\"></div>
      </div>

      <div class=\"small\">Roblox usernames: 3–20 characters, letters/numbers/underscore only. Click a name to copy it to clipboard.</div>
    </div>
  `;

  const styleSelect = document.getElementById('rngStyle');
  const lengthInput = document.getElementById('rngLength');
  const btnGenerate = document.getElementById('rngGenerate');
  const status = document.getElementById('rngStatus');
  const namesContainer = document.getElementById('rngNames');

  const prefixes = {
    cool: ['Shadow','Neon','Void','Dark','Frost','Storm','Zen','Flux','Pixel','Neo'],
    cute: ['Bunny','Puffy','Mochi','Peach','Coco','Lulu','Momo','Pip','Jelly','Bean'],
    og: ['Xx','V','Z','K','Yt','Ii','Sly','Nyx','Ax','Q'],
    aesthetic: ['Luna','Star','Cloud','Violet','Ivy','Rose','Sky','Mist','Flora','Nova'],
    pro: ['xX','Sweat','Tryhard','Clutch','Faze','Optic','Prime','Elite','Godly','God']
  };
  const suffixes = {
    cool: ['ify','x','z','v','p','yp','zz','yt','io','ly'],
    cute: ['ie','y','poo','moo','bear','kit','pie','cake','bug','pop'],
    og: ['','x','z','v','i','ii','q','k','yt',''],
    aesthetic: ['ia','on','us','ly','ix','ura','elle','elle','y','ie'],
    pro: ['x','z','vv','xx','yp','zx','yt','io','ly','xz']
  };
  const mid = {
    mixed: ['','er','or','y','ie','o','a','i','u'],
    cool: ['','x','z','v','o','i'],
    cute: ['y','ie','o','u','a'],
    og: ['','x','z','v'],
    aesthetic: ['elle','ia','on','ly','ix'],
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
  function rand(arr) { if (!arr || !arr.length) return ''; return arr[Math.floor(Math.random() * arr.length)]; }
  function clean(s) { return s.replace(/[^a-zA-Z0-9_]/g, ''); }
  function generateOne(style, len) {
    const pre = rand(prefixes[style] || prefixes.mixed);
    const suf = rand(suffixes[style] || suffixes.mixed);
    const m = rand(mid[style] || mid.mixed);
    let name = pre + m + suf;
    name = clean(name);
    while (name.length < 3) name += 'xyz'[Math.floor(Math.random() * 3)];
    if (name.length > len) name = name.slice(0, len);
    while (name.length < 3) name += 'x';
    return clean(name);
  }
  function generate() {
    const style = styleSelect.value;
    const len = Math.max(3, Math.min(20, parseInt(lengthInput.value, 10) || 8));
    const count = 12;
    const names = new Set();
    while (names.size < count) {
      names.add(generateOne(style, len));
    }
    namesContainer.innerHTML = '';
    names.forEach(function(n) {
      const box = document.createElement('div');
      box.className = 'namebox';
      box.innerHTML = '<span class=\"name\">' + n + '</span><button class=\"btn\">Copy</button>';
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
    setStatus(count + ' usernames generated. Click Copy to save.', 'ok');
  }

  btnGenerate.addEventListener('click', generate);
  generate();
}
