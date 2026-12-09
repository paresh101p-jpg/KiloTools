/*
 * Minecraft Enchantment Calculator — 100% client-side.
 * Calculate enchantment XP cost, lapis, and bookshelf needs.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .mec{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .mec *{box-sizing:border-box}
      .mec h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .mec .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .mec .pill{display:inline-block;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .mec .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .mec .row{display:flex;flex-wrap:wrap;gap:12px}
      .mec .field{flex:1 1 200px;min-width:0}
      .mec label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .mec input[type=\"number\"],.mec select{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .mec input:focus,.mec select:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .mec .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .mec button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .mec .primary{background:#2563eb;color:#fff}.mec .primary:hover{background:#1d4ed8}
      .mec .secondary{background:#e5e7eb;color:#1f2937}.mec .secondary:hover{background:#d1d5db}
      .mec .ghost{background:#fff;color:#b91c1c;border:1px solid #fecaca}
      .mec button:disabled{opacity:.55;cursor:not-allowed}
      .mec .meta{font-size:.86rem;color:#4b5563;margin-top:8px;word-break:break-word}
      .mec .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .mec .status.show{display:block}.mec .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .mec .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .mec .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-top:12px}
      .mec .resultrow{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0}
      .mec .resultrow:last-child{border-bottom:none}
      .mec .resultlabel{color:#6b7280;font-size:.9rem}
      .mec .resultvalue{font-weight:700;color:#111827}
      .mec .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-top:12px}
      .mec .cell{border:1px solid #e5e7eb;border-radius:10px;padding:10px;background:#fff;text-align:center}
      .mec .cell .lvl{font-weight:700;color:#2563eb;font-size:1.1rem}
      .mec .cell .val{font-size:.82rem;color:#6b7280}
      .mec .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      @media (max-width:640px){.mec h2{font-size:1.35rem}.mec .card{padding:12px}}
    </style>
    <div class=\"mec\">
      <span class=\"pill\">100% Private · Runs in your browser</span>
      <h2>Minecraft Enchantment Calculator</h2>
      <p class=\"sub\">Calculate enchantment XP cost, lapis lazuli cost, and bookshelves needed for your enchantment table — no uploads, no sign-up, no watermark.</p>

      <div class=\"card\">
        <div class=\"row\">
          <div class=\"field\">
            <label for=\"mecLevel\">Enchantment level (1-30)</label>
            <input id=\"mecLevel\" type=\"number\" min=\"1\" max=\"30\" value=\"30\" />
          </div>
          <div class=\"field\" style=\"flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end\">
            <label style=\"visibility:hidden\">x</label>
            <button id=\"mecCalc\" class=\"primary\">Calculate</button>
          </div>
        </div>
        <div id=\"mecStatus\" class=\"status\" role=\"status\" aria-live=\"polite\"></div>
      </div>

      <div class=\"card result\" id=\"mecResult\" style=\"display:none\">
        <div class=\"resultrow\"><span class=\"resultlabel\">Enchantment level</span><span class=\"resultvalue\" id=\"mecOutLvl\">—</span></div>
        <div class=\"resultrow\"><span class=\"resultlabel\">XP levels needed</span><span class=\"resultvalue\" id=\"mecOutXp\">—</span></div>
        <div class=\"resultrow\"><span class=\"resultlabel\">Lapis lazuli cost</span><span class=\"resultvalue\" id=\"mecOutLapis\">—</span></div>
        <div class=\"resultrow\"><span class=\"resultlabel\">Bookshelves needed</span><span class=\"resultvalue\" id=\"mecOutBs\">—</span></div>
      </div>

      <div class=\"card\">
        <div style=\"font-weight:700;margin-bottom:8px\">Bookshelves → Max enchantment level</div>
        <div class=\"row\">
          <div class=\"field\">
            <label for=\"mecBs\">Bookshelves available</label>
            <input id=\"mecBs\" type=\"number\" min=\"0\" max=\"15\" value=\"15\" />
          </div>
          <div class=\"field\" style=\"flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end\">
            <label style=\"visibility:hidden\">x</label>
            <button id=\"mecBsCalc\" class=\"primary\">Convert</button>
          </div>
        </div>
        <div class=\"meta\" id=\"mecBsMeta\">Max level: —</div>
      </div>

      <div class=\"small\">XP cost equals the enchantment level. Lapis cost is 1–3 (scales with level). Level 30 needs 15 bookshelves. Enchantment outcomes are random — values shown are costs/requirements, not guaranteed results.</div>
    </div>
  `;

  const lvlInput = document.getElementById('mecLevel');
  const btnCalc = document.getElementById('mecCalc');
  const status = document.getElementById('mecStatus');
  const result = document.getElementById('mecResult');
  const outLvl = document.getElementById('mecOutLvl');
  const outXp = document.getElementById('mecOutXp');
  const outLapis = document.getElementById('mecOutLapis');
  const outBs = document.getElementById('mecOutBs');

  const bsInput = document.getElementById('mecBs');
  const btnBsCalc = document.getElementById('mecBsCalc');
  const bsMeta = document.getElementById('mecBsMeta');

  function setStatus(msg, kind) {
    status.textContent = msg || '';
    status.className = 'status show ' + (kind || 'info');
  }
  function clearStatus() {
    status.textContent = '';
    status.className = 'status';
  }
  function lapisCost(level) {
    if (level <= 10) return 1;
    if (level <= 20) return 2;
    return 3;
  }
  function bookshelvesNeeded(level) {
    return Math.min(15, Math.max(0, Math.ceil((level - 8) / 2)));
  }
  function maxLevelFromBookshelves(bs) {
    return Math.min(30, Math.max(1, 8 + bs * 2));
  }
  function calc() {
    const level = Math.max(1, Math.min(30, parseInt(lvlInput.value, 10) || 30));
    outLvl.textContent = level;
    outXp.textContent = level + ' levels';
    outLapis.textContent = lapisCost(level) + ' lapis';
    const bs = bookshelvesNeeded(level);
    outBs.textContent = bs + ' bookshelves' + (bs === 15 ? ' (max)' : '');
    result.style.display = 'block';
    setStatus('Calculated for level ' + level + '.', 'ok');
  }
  function calcBs() {
    const bs = Math.max(0, Math.min(15, parseInt(bsInput.value, 10) || 15));
    bsMeta.textContent = 'Max level: ' + maxLevelFromBookshelves(bs) + ' (' + bs + ' bookshelves)';
    setStatus('Bookshelf conversion done.', 'ok');
  }

  btnCalc.addEventListener('click', calc);
  lvlInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') calc(); });
  btnBsCalc.addEventListener('click', calcBs);
  bsInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') calcBs(); });

  calc();
  calcBs();
}
