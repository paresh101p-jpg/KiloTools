/*
 * Minecraft XP / Level Calculator — 100% client-side.
 * Convert between XP and levels, and see XP needed for next level.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .mxl{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .mxl *{box-sizing:border-box}
      .mxl h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .mxl .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .mxl .pill{display:inline-block;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .mxl .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .mxl .row{display:flex;flex-wrap:wrap;gap:12px}
      .mxl .field{flex:1 1 200px;min-width:0}
      .mxl label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .mxl input[type="number"],.mxl select{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .mxl input:focus,.mxl select:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .mxl .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .mxl button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .mxl .primary{background:#2563eb;color:#fff}.mxl .primary:hover{background:#1d4ed8}
      .mxl .secondary{background:#e5e7eb;color:#1f2937}.mxl .secondary:hover{background:#d1d5db}
      .mxl .ghost{background:#fff;color:#b91c1c;border:1px solid #fecaca}
      .mxl button:disabled{opacity:.55;cursor:not-allowed}
      .mxl .meta{font-size:.86rem;color:#4b5563;margin-top:8px;word-break:break-word}
      .mxl .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .mxl .status.show{display:block}.mxl .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .mxl .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .mxl .status.err{background:#fef2f2;color:#991b1b;border:1px solid #fecaca}
      .mxl .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-top:12px}
      .mxl .resultrow{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0}
      .mxl .resultrow:last-child{border-bottom:none}
      .mxl .resultlabel{color:#6b7280;font-size:.9rem}
      .mxl .resultvalue{font-weight:700;color:#111827}
      .mxl .progress{background:#e5e7eb;border-radius:8px;height:24px;overflow:hidden;margin-top:10px}
      .mxl .progfill{background:#10b981;height:100%;width:0%;transition:width 0.5s}
      .mxl .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      @media (max-width:640px){.mxl h2{font-size:1.35rem}.mxl .card{padding:12px}}
    </style>
    <div class="mxl">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Minecraft XP / Level Calculator</h2>
      <p class="sub">Convert between Minecraft XP and levels. Find how much XP you need for a target level, or what level your current XP gives you.</p>

      <div class="card">
        <div class="row">
          <div class="field">
            <label for="mxlMode">Calculate</label>
            <select id="mxlMode">
              <option value="xp2level" selected>XP → Level</option>
              <option value="level2xp">Level → XP</option>
            </select>
          </div>
          <div class="field">
            <label for="mxlValue">Value</label>
            <input id="mxlValue" type="number" min="0" value="0" />
          </div>
          <div class="field" style="flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end">
            <label style="visibility:hidden">x</label>
            <button id="mxlCalc" class="primary">Calculate</button>
          </div>
        </div>
        <div id="mxlStatus" class="status" role="status" aria-live="polite"></div>
      </div>

      <div class="card result" id="mxlResult" style="display:none">
        <div class="resultrow"><span class="resultlabel">Level</span><span class="resultvalue" id="mxlOutLevel">—</span></div>
        <div class="resultrow"><span class="resultlabel">Total XP</span><span class="resultvalue" id="mxlOutXp">—</span></div>
        <div class="resultrow"><span class="resultlabel">XP for next level</span><span class="resultvalue" id="mxlOutNext">—</span></div>
        <div class="resultrow"><span class="resultlabel">Progress to next level</span>
          <span class="resultvalue" id="mxlOutPct">—%</span></div>
        <div class="progress"><div class="progfill" id="mxlProg"></div></div>
        <div class="meta" id="mxlMeta">Tip: Survive, mine, and breed to gain XP in-game.</div>
      </div>

      <div class="small">Minecraft XP formula: 0–15 levels (level² + 6×level), 16–30 (2.5×level² − 40.5×level + 360), 31+ (4.5×level² − 162.5×level + 2220).</div>
    </div>
  `;

  const modeSelect = document.getElementById('mxlMode');
  const valueInput = document.getElementById('mxlValue');
  const btnCalc = document.getElementById('mxlCalc');
  const status = document.getElementById('mxlStatus');
  const result = document.getElementById('mxlResult');
  const outLevel = document.getElementById('mxlOutLevel');
  const outXp = document.getElementById('mxlOutXp');
  const outNext = document.getElementById('mxlOutNext');
  const outPct = document.getElementById('mxlOutPct');
  const prog = document.getElementById('mxlProg');
  const meta = document.getElementById('mxlMeta');

  function setStatus(msg, kind) { status.textContent = msg || ''; status.className = 'status show ' + (kind || 'info'); }
  function clearStatus() { status.textContent = ''; status.className = 'status'; }

  // XP required to reach a given level (cumulative from level 0)
  function xpForLevel(level) {
    const lv = Math.max(0, Math.floor(level));
    if (lv <= 15) return lv * lv + 6 * lv;
    if (lv <= 30) return 2.5 * lv * lv - 40.5 * lv + 360;
    return 4.5 * lv * lv - 162.5 * lv + 2220;
  }

  // XP required to go from level L to L+1
  function xpToNext(level) {
    const lv = Math.max(0, Math.floor(level));
    if (lv < 15) return 2 * lv + 7;
    if (lv < 30) return 5 * lv - 38;
    return 9 * lv - 158;
  }

  // Find level from total XP (binary search)
  function levelForXp(xp) {
    let lo = 0, hi = 10000;
    while (lo < hi) {
      const mid = Math.floor((lo + hi + 1) / 2);
      if (xpForLevel(mid) <= xp) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  }

  function calc() {
    const val = Math.max(0, Math.floor(parseFloat(valueInput.value) || 0));
    if (modeSelect.value === 'xp2level') {
      const lvl = levelForXp(val);
      const xpAtLvl = xpForLevel(lvl);
      const xpNext = xpToNext(lvl);
      const xpForNextLvl = xpForLevel(lvl + 1);
      const progress = xpForNextLvl > 0 ? ((val - xpAtLvl) / (xpForNextLvl - xpAtLvl)) * 100 : 100;
      outLevel.textContent = lvl;
      outXp.textContent = val.toLocaleString();
      outNext.textContent = xpNext.toLocaleString();
      outPct.textContent = Math.round(progress) + '%';
      prog.style.width = Math.min(100, Math.max(0, progress)) + '%';
      meta.textContent = `You are level ${lvl}. Need ${xpNext.toLocaleString()} more XP for level ${lvl + 1}.`;
      result.style.display = 'block';
      setStatus('Calculated from XP.', 'ok');
    } else {
      const lvl = Math.min(10000, Math.max(0, val));
      const xp = xpForLevel(lvl);
      const nextXp = xpToNext(lvl);
      const nextLvlXp = xpForLevel(lvl + 1);
      outLevel.textContent = lvl;
      outXp.textContent = xp.toLocaleString();
      outNext.textContent = nextXp.toLocaleString();
      outPct.textContent = '0%';
      prog.style.width = '0%';
      meta.textContent = `Level ${lvl} requires ${xp.toLocaleString()} total XP.`;
      result.style.display = 'block';
      setStatus('Calculated from level.', 'ok');
    }
    clearStatus();
  }

  btnCalc.addEventListener('click', calc);
  valueInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') calc(); });
  modeSelect.addEventListener('change', () => { result.style.display = 'none'; clearStatus(); });

  // initial calc
  calc();
}
JS