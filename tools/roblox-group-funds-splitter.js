/*
 * Roblox Group Funds Splitter — 100% client-side.
 * Split group Robux funds among members evenly or by custom shares.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .rgs{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .rgs *{box-sizing:border-box}
      .rgs h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .rgs .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .rgs .pill{display:inline-block;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .rgs .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .rgs .row{display:flex;flex-wrap:wrap;gap:12px}
      .rgs .field{flex:1 1 200px;min-width:0}
      .rgs label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .rgs input[type="number"],.rgs select{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .rgs input:focus,.rgs select:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .rgs .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .rgs button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .rgs .primary{background:#2563eb;color:#fff}.rgs .primary:hover{background:#1d4ed8}
      .rgs .secondary{background:#e5e7eb;color:#1f2937}.rgs .secondary:hover{background:#d1d5db}
      .rgs button:disabled{opacity:.55;cursor:not-allowed}
      .rgs .meta{font-size:.86rem;color:#4b5563;margin-top:8px;word-break:break-word}
      .rgs .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .rgs .status.show{display:block}.rgs .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .rgs .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .rgs .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-top:12px}
      .rgs .resultrow{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0}
      .rgs .resultrow:last-child{border-bottom:none}
      .rgs .resultlabel{color:#6b7280;font-size:.9rem}
      .rgs .resultvalue{font-weight:700;color:#111827}
      .rgs .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      @media (max-width:640px){.rgs h2{font-size:1.35rem}.rgs .card{padding:12px}}
    </style>
    <div class="rgs">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Roblox Group Funds Splitter</h2>
      <p class="sub">Split Roblox group Robux funds evenly among members, or by custom percentage shares.</p>

      <div class="card">
        <div class="row">
          <div class="field"><label for="rgsTotal">Total group funds (Robux)</label><input id="rgsTotal" type="number" min="0" value="10000" /></div>
          <div class="field"><label for="rgsMembers">Number of members</label><input id="rgsMembers" type="number" min="1" value="5" /></div>
          <div class="field" style="flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end"><label style="visibility:hidden">x</label><button id="rgsCalc" class="primary">Split Evenly</button></div>
        </div>
        <div id="rgsStatus" class="status" role="status" aria-live="polite"></div>
      </div>

      <div class="card result" id="rgsResult" style="display:none">
        <div class="resultrow"><span class="resultlabel">Total funds</span><span class="resultvalue" id="rgsOutTotal">—</span></div>
        <div class="resultrow"><span class="resultlabel">Members</span><span class="resultvalue" id="rgsOutMembers">—</span></div>
        <div class="resultrow"><span class="resultlabel">Each member gets</span><span class="resultvalue" id="rgsOutEach">—</span></div>
        <div class="resultrow"><span class="resultlabel">Remainder (undistributed)</span><span class="resultvalue" id="rgsOutRemainder">—</span></div>
      </div>

      <div class="small">Robux are whole numbers, so any remainder stays undistributed. Group payouts are handled by Roblox — this tool only does the math.</div>
    </div>
  `;

  const totalInput = document.getElementById('rgsTotal');
  const membersInput = document.getElementById('rgsMembers');
  const btnCalc = document.getElementById('rgsCalc');
  const status = document.getElementById('rgsStatus');
  const result = document.getElementById('rgsResult');
  const outTotal = document.getElementById('rgsOutTotal');
  const outMembers = document.getElementById('rgsOutMembers');
  const outEach = document.getElementById('rgsOutEach');
  const outRemainder = document.getElementById('rgsOutRemainder');

  function setStatus(msg, kind) {
    status.textContent = msg || '';
    status.className = 'status show ' + (kind || 'info');
  }
  function clearStatus() {
    status.textContent = '';
    status.className = 'status';
  }
  function calc() {
    const total = Math.max(0, Math.floor(parseFloat(totalInput.value) || 0));
    const members = Math.max(1, Math.floor(parseFloat(membersInput.value) || 1));
    const each = Math.floor(total / members);
    const remainder = total % members;

    outTotal.textContent = total.toLocaleString() + ' Robux';
    outMembers.textContent = members.toLocaleString();
    outEach.textContent = each.toLocaleString() + ' Robux';
    outRemainder.textContent = remainder.toLocaleString() + ' Robux';

    result.style.display = 'block';
    setStatus('Funds split evenly among members.', 'ok');
  }

  btnCalc.addEventListener('click', calc);
  totalInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') calc(); });
  membersInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') calc(); });

  calc();
}