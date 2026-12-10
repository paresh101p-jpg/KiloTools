/*
 * Fortnite Name Generator — 100% client-side.
 * Generate random Fortnite-style gamertags / usernames.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  const STARTERS = [
    'Shadow', 'Nova', 'Viper', 'Ghost', 'Storm', 'Blaze', 'Frost', 'Rogue',
    'Titan', 'Zenith', 'Apex', 'Flux', 'Zero', 'Echo', 'Orion', 'Luna',
    'Rift', 'Void', 'Ace', 'Jinx', 'Koda', 'Stryker', 'Nyx', 'Draco',
    'Ember', 'Flint', 'Hawk', 'Ivy', 'Jax', 'Kairo', 'Lyra', 'Mace',
  ];
  const MIDDLES = [
    'Strike', 'Fang', 'Claw', 'Bolt', 'Crash', 'Drift', 'Edge', 'Fury',
    'Gale', 'Havoc', 'Ion', 'Jolt', 'Kine', 'Lux', 'Maze', 'Nex',
    'Onyx', 'Pulse', 'Quartz', 'Rift', 'Slash', 'Tide', 'Volt', 'Wisp',
  ];
  const ENDERS = [
    'X', 'Z', 'Y', '99', '9', '7', 'Pro', 'God', 'King', 'Lord',
    'Master', 'Elite', 'Prime', 'Max', 'Ultra', 'Supreme', 'Alpha',
    'Omega', 'Null', 'Core', 'Unit', 'Prime', 'OG', 'HD',
  ];

  const styles = [
    { name: 'Classic', pattern: () => pick(STARTERS) + pick(MIDDLES) },
    { name: 'With Number', pattern: () => pick(STARTERS) + pick(MIDDLES) + randomDigit() },
    { name: 'Compound', pattern: () => pick(STARTERS) + pick(ENDERS) },
    { name: 'Short', pattern: () => pick(STARTERS) + randomDigit(2) },
    { name: 'Mythic', pattern: () => pick(STARTERS) + ' ' + pick(MIDDLES) + ' ' + pick(ENDERS) },
    { name: 'Stylized', pattern: () => pick(STARTERS).toLowerCase() + '_' + pick(MIDDLES).toLowerCase() },
  ];

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function randomDigit(n = 2) { return Math.floor(Math.random() * Math.pow(10, n)).toString().padStart(n, '0'); }

  container.innerHTML = `
    <style>
      .fng{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .fng *{box-sizing:border-box}
      .fng h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .fng .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .fng .pill{display:inline-block;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .fng .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .fng .row{display:flex;flex-wrap:wrap;gap:12px}
      .fng .field{flex:1 1 200px;min-width:0}
      .fng label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .fng input[type="number"],.fng select{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .fng input:focus,.fng select:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .fng .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .fng button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .fng .primary{background:#2563eb;color:#fff}.fng .primary:hover{background:#1d4ed8}
      .fng .secondary{background:#e5e7eb;color:#1f2937}.fng .secondary:hover{background:#d1d5db}
      .fng button:disabled{opacity:.55;cursor:not-allowed}
      .fng .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .fng .status.show{display:block}.fng .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .fng .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .fng .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-top:12px;min-height:44px}
      .fng .namebox{display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid #e2e8f0;border-radius:10px;margin-bottom:8px;background:#fff}
      .fng .name{font-weight:700;font-size:1.05rem;color:#111827;letter-spacing:.02em;flex:1}
      .fng .copybtn{border:1px solid #d1d5db;background:#fff;color:#374151;border-radius:8px;padding:6px 10px;font-size:.85rem;cursor:pointer;white-space:nowrap}
      .fng .copybtn:hover{background:#f3f4f6}
      .fng .copied{color:#065f46}
      .fng .count{display:flex;gap:8px;align-items:center;margin-bottom:8px}
      .fng .count label{margin:0;font-size:.86rem;color:#4b5563}
      .fng .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      @media (max-width:640px){.fng h2{font-size:1.35rem}.fng .card{padding:12px}}
    </style>
    <div class="fng">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Fortnite Name Generator</h2>
      <p class="sub">Generate random Fortnite-style gamertags and usernames. Pick a style, choose how many, and copy your favorite.</p>

      <div class="card">
        <div class="row">
          <div class="field"><label for="fngCount">How many names</label><select id="fngCount"><option value="5">5</option><option value="10" selected>10</option><option value="20">20</option><option value="50">50</option></select></div>
          <div class="field" style="flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end"><label style="visibility:hidden">x</label><button id="fngGen" class="primary">Generate</button></div>
        </div>
        <div id="fngStatus" class="status" role="status" aria-live="polite"></div>
      </div>

      <div class="result" id="fngResult"></div>

      <div class="small">Fortnite display names can be up to 16 characters. Longer generated names may need to be shortened in-game. Availability is not guaranteed — check in Fortnite before claiming.</div>
    </div>
  `;

  const countSelect = document.getElementById('fngCount');
  const btnGen = document.getElementById('fngGen');
  const status = document.getElementById('fngStatus');
  const result = document.getElementById('fngResult');

  function setStatus(msg, kind) {
    status.textContent = msg || '';
    status.className = 'status show ' + (kind || 'info');
  }
  function clearStatus() {
    status.textContent = '';
    status.className = 'status';
  }

  function generate() {
    const n = Math.max(1, Math.min(100, parseInt(countSelect.value, 10) || 10));
    const names = [];
    for (let i = 0; i < n; i++) {
      const style = styles[Math.floor(Math.random() * styles.length)];
      names.push(style.pattern());
    }

    result.innerHTML = '';
    names.forEach(function(name) {
      const box = document.createElement('div');
      box.className = 'namebox';
      const nameEl = document.createElement('span');
      nameEl.className = 'name';
      nameEl.textContent = name;
      const copyBtn = document.createElement('button');
      copyBtn.className = 'copybtn';
      copyBtn.textContent = 'Copy';
      copyBtn.addEventListener('click', function() {
        navigator.clipboard.writeText(name).then(function() {
          const prev = copyBtn.textContent;
          copyBtn.textContent = 'Copied!';
          copyBtn.classList.add('copied');
          setTimeout(function() { copyBtn.textContent = prev; copyBtn.classList.remove('copied'); }, 1200);
        });
      });
      box.appendChild(nameEl);
      box.appendChild(copyBtn);
      result.appendChild(box);
    });

    result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    setStatus(names.length + ' Fortnite name(s) generated.', 'ok');
  }

  btnGen.addEventListener('click', generate);
  countSelect.addEventListener('change', generate);

  generate();
}