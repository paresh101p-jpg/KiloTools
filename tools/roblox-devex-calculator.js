/*
 * Roblox DevEx Calculator — 100% client-side.
 * Estimate USD payout from Robux via Developer Exchange (DevEx).
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .rdc{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .rdc *{box-sizing:border-box}
      .rdc h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .rdc .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .rdc .pill{display:inline-block;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .rdc .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .rdc .row{display:flex;flex-wrap:wrap;gap:12px}
      .rdc .field{flex:1 1 200px;min-width:0}
      .rdc label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .rdc input[type="number"],.rdc select{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .rdc input:focus,.rdc select:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .rdc .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .rdc button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .rdc .primary{background:#2563eb;color:#fff}.rdc .primary:hover{background:#1d4ed8}
      .rdc .secondary{background:#e5e7eb;color:#1f2937}.rdc .secondary:hover{background:#d1d5db}
      .rdc button:disabled{opacity:.55;cursor:not-allowed}
      .rdc .meta{font-size:.86rem;color:#4b5563;margin-top:8px;word-break:break-word}
      .rdc .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .rdc .status.show{display:block}.rdc .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .rdc .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .rdc .status.warn{background:#fef3c7;color:#92400e;border:1px solid #f59e0b}
      .rdc .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-top:12px}
      .rdc .resultrow{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0}
      .rdc .resultrow:last-child{border-bottom:none}
      .rdc .resultlabel{color:#6b7280;font-size:.9rem}
      .rdc .resultvalue{font-weight:700;color:#111827}
      .rdc .note{background:#f1f5f9;border:1px solid #e2e8f0;border-radius:10px;padding:12px;margin-top:10px;font-size:.85rem;color:#475569}
      .rdc .note b{color:#1e293b}
      .rdc .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      @media (max-width:640px){.rdc h2{font-size:1.35rem}.rdc .card{padding:12px}}
    </style>
    <div class="rdc">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Roblox DevEx Calculator</h2>
      <p class="sub">Estimate how much USD you earn when cashing out Robux through Roblox Developer Exchange (DevEx).</p>

      <div class="card">
        <div class="row">
          <div class="field"><label for="rdcRobux">Robux to cash out</label><input id="rdcRobux" type="number" min="0" value="100000" /></div>
          <div class="field" style="flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end"><label style="visibility:hidden">x</label><button id="rdcCalc" class="primary">Calculate</button></div>
        </div>
        <div id="rdcStatus" class="status" role="status" aria-live="polite"></div>
      </div>

      <div class="card result" id="rdcResult" style="display:none">
        <div class="resultrow"><span class="resultlabel">Robux amount</span><span class="resultvalue" id="rdcOutRobux">—</span></div>
        <div class="resultrow"><span class="resultlabel">Estimated USD payout</span><span class="resultvalue" id="rdcOutUsd">—</span></div>
        <div class="resultrow"><span class="resultlabel">Rate used</span><span class="resultvalue" id="rdcOutRate">—</span></div>
      </div>

      <div class="note"><b>DevEx requirements:</b> Roblox Premium required, at least 100,000 Robux earned, and a valid DevEx account. Actual payout rate and taxes may vary.</div>

      <div class="small">DevEx pays about $0.0035 per Robux (~$3.50 per 1,000 Robux). This is different from the purchase rate (80 Robux = $1). Estimates are approximate.</div>
    </div>
  `;

  const robuxInput = document.getElementById('rdcRobux');
  const btnCalc = document.getElementById('rdcCalc');
  const status = document.getElementById('rdcStatus');
  const result = document.getElementById('rdcResult');
  const outRobux = document.getElementById('rdcOutRobux');
  const outUsd = document.getElementById('rdcOutUsd');
  const outRate = document.getElementById('rdcOutRate');

  const DEVEX_RATE = 0.0035; // USD per Robux

  function setStatus(msg, kind) {
    status.textContent = msg || '';
    status.className = 'status show ' + (kind || 'info');
  }
  function clearStatus() {
    status.textContent = '';
    status.className = 'status';
  }
  function calc() {
    const robux = Math.max(0, parseFloat(robuxInput.value) || 0);
    const usd = robux * DEVEX_RATE;
    const perK = DEVEX_RATE * 1000;

    outRobux.textContent = robux.toLocaleString() + ' Robux';
    outUsd.textContent = '$' + usd.toFixed(2);
    outRate.textContent = '$' + perK.toFixed(2) + ' per 1,000 Robux';

    result.style.display = 'block';
    if (robux < 100000) {
      setStatus('Note: 100,000 Robux minimum required for DevEx payout.', 'warn');
    } else {
      setStatus('DevEx payout estimated.', 'ok');
    }
  }

  btnCalc.addEventListener('click', calc);
  robuxInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') calc(); });

  calc();
}