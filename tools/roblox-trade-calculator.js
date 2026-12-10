/*
 * Roblox Trade Calculator — 100% client-side.
 * Check if a Roblox limited item trade is fair based on item values.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .rtc{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .rtc *{box-sizing:border-box}
      .rtc h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .rtc .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .rtc .pill{display:inline-block;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .rtc .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .rtc .row{display:flex;flex-wrap:wrap;gap:12px}
      .rtc .field{flex:1 1 200px;min-width:0}
      .rtc label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .rtc input[type="number"]{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .rtc input:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .rtc .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .rtc button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .rtc .primary{background:#2563eb;color:#fff}.rtc .primary:hover{background:#1d4ed8}
      .rtc .secondary{background:#e5e7eb;color:#1f2937}.rtc .secondary:hover{background:#d1d5db}
      .rtc button:disabled{opacity:.55;cursor:not-allowed}
      .rtc .meta{font-size:.86rem;color:#4b5563;margin-top:8px;word-break:break-word}
      .rtc .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .rtc .status.show{display:block}.rtc .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .rtc .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .rtc .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-top:12px}
      .rtc .resultrow{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0}
      .rtc .resultrow:last-child{border-bottom:none}
      .rtc .resultlabel{color:#6b7280;font-size:.9rem}
      .rtc .resultvalue{font-weight:700;color:#111827}
      .rtc .verdict{margin-top:12px;padding:12px;border-radius:10px;font-weight:700;display:none}
      .rtc .verdict.show{display:block}
      .rtc .verdict.fair{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .rtc .verdict.you-gain{background:#e0f2fe;color:#0369a1;border:1px solid #bae6fd}
      .rtc .verdict.you-lose{background:#fef2f2;color:#991b1b;border:1px solid #fecaca}
      .rtc .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      @media (max-width:640px){.rtc h2{font-size:1.35rem}.rtc .card{padding:12px}}
    </style>
    <div class="rtc">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Roblox Trade Calculator</h2>
      <p class="sub">Check if a Roblox limited item trade is fair. Compare the total value you give vs. the total value you receive.</p>

      <div class="card">
        <div class="row">
          <div class="field"><label for="rtcGive">Value you give (Robux)</label><input id="rtcGive" type="number" min="0" value="5000" /></div>
          <div class="field"><label for="rtcGet">Value you get (Robux)</label><input id="rtcGet" type="number" min="0" value="5500" /></div>
          <div class="field" style="flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end"><label style="visibility:hidden">x</label><button id="rtcCalc" class="primary">Check Trade</button></div>
        </div>
        <div id="rtcStatus" class="status" role="status" aria-live="polite"></div>
      </div>

      <div class="card result" id="rtcResult" style="display:none">
        <div class="resultrow"><span class="resultlabel">You give</span><span class="resultvalue" id="rtcOutGive">—</span></div>
        <div class="resultrow"><span class="resultlabel">You get</span><span class="resultvalue" id="rtcOutGet">—</span></div>
        <div class="resultrow"><span class="resultlabel">Difference</span><span class="resultvalue" id="rtcOutDiff">—</span></div>
      </div>

      <div class="verdict" id="rtcVerdict"></div>

      <div class="small">Values are based on item worth (RAP or agreed price). A fair trade has roughly equal value on both sides. Always double-check with the other trader before accepting.</div>
    </div>
  `;

  const giveInput = document.getElementById('rtcGive');
  const getInput = document.getElementById('rtcGet');
  const btnCalc = document.getElementById('rtcCalc');
  const status = document.getElementById('rtcStatus');
  const result = document.getElementById('rtcResult');
  const outGive = document.getElementById('rtcOutGive');
  const outGet = document.getElementById('rtcOutGet');
  const outDiff = document.getElementById('rtcOutDiff');
  const verdictEl = document.getElementById('rtcVerdict');

  function setStatus(msg, kind) {
    status.textContent = msg || '';
    status.className = 'status show ' + (kind || 'info');
  }
  function clearStatus() {
    status.textContent = '';
    status.className = 'status';
  }
  function calc() {
    const give = Math.max(0, Math.floor(parseFloat(giveInput.value) || 0));
    const get = Math.max(0, Math.floor(parseFloat(getInput.value) || 0));
    const diff = get - give;

    outGive.textContent = give.toLocaleString() + ' Robux';
    outGet.textContent = get.toLocaleString() + ' Robux';
    outDiff.textContent = (diff >= 0 ? '+' : '') + diff.toLocaleString() + ' Robux';

    let vclass, vtext;
    const pct = give === 0 ? 0 : Math.abs(diff) / give * 100;
    if (pct <= 10) { vclass = 'fair'; vtext = 'Fair trade — values are close to equal.'; }
    else if (diff > 0) { vclass = 'you-gain'; vtext = 'Good for you — you receive more value than you give.'; }
    else { vclass = 'you-lose'; vtext = 'Bad for you — you give more value than you receive.'; }

    verdictEl.className = 'verdict show ' + vclass;
    verdictEl.textContent = vtext;

    result.style.display = 'block';
    setStatus('Trade fairness checked.', 'ok');
  }

  btnCalc.addEventListener('click', calc);
  giveInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') calc(); });
  getInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') calc(); });

  calc();
}