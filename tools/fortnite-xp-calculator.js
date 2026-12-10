/*
 * Fortnite XP / Level Calculator — 100% client-side.
 * Convert Fortnite XP to level and vice versa.
 * XP per level varies by season; 80,000 XP per level used as baseline.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  const XP_PER_LEVEL = 80000;

  container.innerHTML = `
    <style>
      .fxp{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .fxp *{box-sizing:border-box}
      .fxp h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .fxp .sub{margin:0 0 12px;color:#4b5563;line-height:1.5}
      .fxp .pill{display:inline-block;background:#fef3c7;color:#92400e;border:1px solid #fcd34d;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .fxp .warn{background:#fef2f2;border:1px solid #fecaca;color:#991b1b;padding:10px 12px;border-radius:10px;font-size:.86rem;margin-bottom:14px;line-height:1.5}
      .fxp .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .fxp .row{display:flex;flex-wrap:wrap;gap:12px}
      .fxp .field{flex:1 1 200px;min-width:0}
      .fxp label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .fxp input[type="number"],.fxp select{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .fxp input:focus,.fxp select:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .fxp .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .fxp button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .fxp .primary{background:#2563eb;color:#fff}.fxp .primary:hover{background:#1d4ed8}
      .fxp .secondary{background:#e5e7eb;color:#1f2937}.fxp .secondary:hover{background:#d1d5db}
      .fxp button:disabled{opacity:.55;cursor:not-allowed}
      .fxp .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .fxp .status.show{display:block}.fxp .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .fxp .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .fxp .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-top:12px}
      .fxp .result h3{margin:0 0 10px;font-size:1rem;color:#374151;text-transform:uppercase;letter-spacing:.05em}
      .fxp .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}
      .fxp .stat{border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;background:#fff}
      .fxp .statlabel{font-size:.78rem;color:#6b7280;margin-bottom:4px;text-transform:uppercase;letter-spacing:.04em}
      .fxp .statvalue{font-weight:700;color:#111827;font-size:1.05rem}
      .fxp .bar{width:100%;height:10px;background:#e2e8f0;border-radius:999px;overflow:hidden;margin-top:8px}
      .fxp .barfill{height:100%;background:#2563eb;width:0%;transition:width .3s ease}
      .fxp .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      @media (max-width:640px){.fxp h2{font-size:1.35rem}.fxp .card{padding:12px}}
    </style>
    <div class="fxp">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Fortnite XP / Level Calculator</h2>
      <p class="sub">Convert Fortnite XP to level, or level to total XP. See XP needed for the next level and your progress bar.</p>

      <div class="warn"><strong>Baseline only.</strong> Fortnite uses 80,000 XP per level as a baseline, but exact XP per level varies by season, chapter, and mode. Results are estimates.</div>

      <div class="card">
        <div class="row">
          <div class="field"><label for="fxpXp">Total XP earned</label><input id="fxpXp" type="number" min="0" value="250000" /></div>
          <div class="field" style="flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end"><label style="visibility:hidden">x</label><button id="fxpCalc" class="primary">Calculate</button></div>
        </div>
        <div id="fxpStatus" class="status" role="status" aria-live="polite"></div>
      </div>

      <div class="result" id="fxpResult" style="display:none">
        <div class="grid">
          <div class="stat"><span class="statlabel">Current level</span><span class="statvalue" id="fxpOutLevel">—</span></div>
          <div class="stat"><span class="statlabel">XP for next level</span><span class="statvalue" id="fxpOutNext">—</span></div>
          <div class="stat"><span class="statlabel">XP into current level</span><span class="statvalue" id="fxpOutInto">—</span></div>
          <div class="stat"><span class="statlabel">Progress to next</span><span class="statvalue" id="fxpOutPct">—</span></div>
        </div>
        <div class="bar"><div class="barfill" id="fxpBar"></div></div>
      </div>

      <div class="card">
        <h3 style="margin:0 0 8px;font-size:1rem;color:#374151">XP to reach a target level</h3>
        <div class="row" style="margin-bottom:10px">
          <div class="field"><label for="fxpTarget">Target level</label><input id="fxpTarget" type="number" min="1" value="100" /></div>
          <div class="field" style="flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end"><label style="visibility:hidden">x</label><button id="fxpTargetCalc" class="primary">Calculate</button></div>
        </div>
        <div class="grid" style="margin-top:10px">
          <div class="stat"><span class="statlabel">Total XP needed</span><span class="statvalue" id="fxpOutTotalXp">—</span></div>
          <div class="stat"><span class="statlabel">XP remaining</span><span class="statvalue" id="fxpOutRemaining">—</span></div>
        </div>
      </div>

      <div class="small">Level = 1 + floor(total XP / 80,000). Progress resets each level. Use the target-level calculator to plan how much more XP you need.</div>
    </div>
  `;

  const xpInput = document.getElementById('fxpXp');
  const btnCalc = document.getElementById('fxpCalc');
  const status = document.getElementById('fxpStatus');
  const result = document.getElementById('fxpResult');
  const outLevel = document.getElementById('fxpOutLevel');
  const outNext = document.getElementById('fxpOutNext');
  const outInto = document.getElementById('fxpOutInto');
  const outPct = document.getElementById('fxpOutPct');
  const barFill = document.getElementById('fxpBar');

  const targetInput = document.getElementById('fxpTarget');
  const btnTargetCalc = document.getElementById('fxpTargetCalc');
  const outTotalXp = document.getElementById('fxpOutTotalXp');
  const outRemaining = document.getElementById('fxpOutRemaining');

  function setStatus(msg, kind) {
    status.textContent = msg || '';
    status.className = 'status show ' + (kind || 'info');
  }
  function clearStatus() {
    status.textContent = '';
    status.className = 'status';
  }
  function fmt(n) { return n.toLocaleString(); }
  function calcXp() {
    const xp = Math.max(0, Math.floor(parseFloat(xpInput.value) || 0));
    const level = 1 + Math.floor(xp / XP_PER_LEVEL);
    const intoLevel = xp % XP_PER_LEVEL;
    const nextXp = XP_PER_LEVEL - intoLevel;
    const pct = (intoLevel / XP_PER_LEVEL) * 100;

    outLevel.textContent = fmt(level);
    outNext.textContent = fmt(nextXp) + ' XP';
    outInto.textContent = fmt(intoLevel) + ' XP';
    outPct.textContent = pct.toFixed(1) + '%';
    barFill.style.width = Math.min(100, pct) + '%';

    result.style.display = 'block';
    setStatus('XP converted to level.', 'ok');
  }
  function calcTarget() {
    const currentXp = Math.max(0, Math.floor(parseFloat(xpInput.value) || 0));
    const target = Math.max(1, Math.floor(parseFloat(targetInput.value) || 1));
    const totalNeeded = (target - 1) * XP_PER_LEVEL;
    const remaining = Math.max(0, totalNeeded - currentXp);

    outTotalXp.textContent = fmt(totalNeeded) + ' XP';
    outRemaining.textContent = fmt(remaining) + ' XP';
    setStatus('Target level XP calculated.', 'ok');
  }

  btnCalc.addEventListener('click', calcXp);
  btnTargetCalc.addEventListener('click', calcTarget);
  xpInput.addEventListener('keypress', function(e) { if (e.key === 'Enter') calcXp(); });
  targetInput.addEventListener('keypress', function(e) { if (e.key === 'Enter') calcTarget(); });

  calcXp();
  calcTarget();
}