/*
 * Fortnite V-Bucks Calculator — 100% client-side.
 * Convert V-Bucks to USD and USD to V-Bucks. Pack price estimates included.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .fvc{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .fvc *{box-sizing:border-box}
      .fvc h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .fvc .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .fvc .pill{display:inline-block;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .fvc .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .fvc .row{display:flex;flex-wrap:wrap;gap:12px}
      .fvc .field{flex:1 1 200px;min-width:0}
      .fvc label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .fvc input[type="number"],.fvc select{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .fvc input:focus,.fvc select:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .fvc .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .fvc button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .fvc .primary{background:#2563eb;color:#fff}.fvc .primary:hover{background:#1d4ed8}
      .fvc .secondary{background:#e5e7eb;color:#1f2937}.fvc .secondary:hover{background:#d1d5db}
      .fvc button:disabled{opacity:.55;cursor:not-allowed}
      .fvc .meta{font-size:.86rem;color:#4b5563;margin-top:8px;word-break:break-word}
      .fvc .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .fvc .status.show{display:block}.fvc .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .fvc .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .fvc .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-top:12px}
      .fvc .resultrow{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0}
      .fvc .resultrow:last-child{border-bottom:none}
      .fvc .resultlabel{color:#6b7280;font-size:.9rem}
      .fvc .resultvalue{font-weight:700;color:#111827}
      .fvc .packs{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-top:12px}
      .fvc .pack{border:1px solid #e5e7eb;border-radius:10px;padding:10px;background:#fafafa;text-align:center}
      .fvc .pack .price{font-weight:700;color:#111827}
      .fvc .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      .fvc .tabs{display:flex;gap:6px;margin-bottom:12px;border-bottom:1px solid #e5e7eb;padding-bottom:8px}
      .fvc .tab{padding:8px 14px;border:1px solid #d1d5db;border-radius:8px;background:#fff;font-size:.88rem;cursor:pointer}
      .fvc .tab.active{background:#2563eb;color:#fff;border-color:#2563eb}
      @media (max-width:640px){.fvc h2{font-size:1.35rem}.fvc .card{padding:12px}}
    </style>
    <div class="fvc">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Fortnite V-Bucks Calculator</h2>
      <p class="sub">Convert V-Bucks to USD and USD to V-Bucks. Includes standard pack price estimates — no uploads, no sign-up, no watermark.</p>

      <div class="card">
        <div class="tabs">
          <button class="tab active" id="fvcTabVbucksToUsd">V-Bucks → USD</button>
          <button class="tab" id="fvcTabUsdToVbucks">USD → V-Bucks</button>
        </div>
        <div class="row" id="fvcModeVbucksToUsd">
          <div class="field"><label for="fvcVbucks">V-Bucks amount</label><input id="fvcVbucks" type="number" min="0" value="1000" /></div>
          <div class="field" style="flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end"><label style="visibility:hidden">x</label><button id="fvcCalc1" class="primary">Calculate</button></div>
        </div>
        <div class="row" id="fvcModeUsdToVbucks" style="display:none">
          <div class="field"><label for="fvcUsd">USD amount</label><input id="fvcUsd" type="number" min="0" step="0.01" value="10" /></div>
          <div class="field" style="flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end"><label style="visibility:hidden">x</label><button id="fvcCalc2" class="primary">Calculate</button></div>
        </div>
        <div id="fvcStatus" class="status" role="status" aria-live="polite"></div>
      </div>

      <div class="card result" id="fvcResult" style="display:none">
        <div class="resultrow"><span class="resultlabel">Input</span><span class="resultvalue" id="fvcOutInput">—</span></div>
        <div class="resultrow"><span class="resultlabel">Converted value</span><span class="resultvalue" id="fvcOutValue">—</span></div>
      </div>

      <div class="packs" id="fvcPacks"></div>

      <div class="small">Standard rate: 1,000 V-Bucks ≈ $7.99 USD. Actual pack prices vary by region and platform. Pack estimates are approximate.</div>
    </div>
  `;

  const tabV2U = document.getElementById('fvcTabVbucksToUsd');
  const tabU2V = document.getElementById('fvcTabUsdToVbucks');
  const modeV2U = document.getElementById('fvcModeVbucksToUsd');
  const modeU2V = document.getElementById('fvcModeUsdToVbucks');
  const btn1 = document.getElementById('fvcCalc1');
  const btn2 = document.getElementById('fvcCalc2');
  const status = document.getElementById('fvcStatus');
  const result = document.getElementById('fvcResult');
  const outInput = document.getElementById('fvcOutInput');
  const outValue = document.getElementById('fvcOutValue');
  const packsEl = document.getElementById('fvcPacks');

  const VBUCKS_PER_USD = 1000 / 7.99; // ~125.16 V-Bucks per $1
  const PACKS = [
    { name: '1,000 V-Bucks', vbucks: 1000, usd: 7.99 },
    { name: '2,800 V-Bucks', vbucks: 2800, usd: 19.99 },
    { name: '5,000 V-Bucks', vbucks: 5000, usd: 31.99 },
    { name: '13,500 V-Bucks', vbucks: 13500, usd: 79.99 }
  ];

  function setStatus(msg, kind) {
    status.textContent = msg || '';
    status.className = 'status show ' + (kind || 'info');
  }
  function clearStatus() {
    status.textContent = '';
    status.className = 'status';
  }
  function switchMode(toV2U) {
    if (toV2U) {
      tabV2U.classList.add('active'); tabU2V.classList.remove('active');
      modeV2U.style.display = 'flex'; modeU2V.style.display = 'none';
    } else {
      tabU2V.classList.add('active'); tabV2U.classList.remove('active');
      modeU2V.style.display = 'flex'; modeV2U.style.display = 'none';
    }
    result.style.display = 'none'; clearStatus();
    packsEl.innerHTML = '';
  }
  function calcV2U() {
    const vbucks = Math.max(0, parseFloat(document.getElementById('fvcVbucks').value) || 0);
    const usd = vbucks / VBUCKS_PER_USD;
    outInput.textContent = vbucks.toLocaleString() + ' V-Bucks';
    outValue.textContent = '$' + usd.toFixed(2);
    result.style.display = 'block';
    renderPacks(vbucks);
    setStatus('V-Bucks converted to USD.', 'ok');
  }
  function calcU2V() {
    const usd = Math.max(0, parseFloat(document.getElementById('fvcUsd').value) || 0);
    const vbucks = usd * VBUCKS_PER_USD;
    outInput.textContent = '$' + usd.toFixed(2);
    outValue.textContent = Math.round(vbucks).toLocaleString() + ' V-Bucks';
    result.style.display = 'block';
    renderPacks(Math.round(vbucks));
    setStatus('USD converted to V-Bucks.', 'ok');
  }
  function renderPacks(targetVbucks) {
    packsEl.innerHTML = '';
    PACKS.forEach(function(p) {
      const pack = document.createElement('div');
      pack.className = 'pack';
      const canBuy = p.vbucks <= targetVbucks;
      pack.innerHTML = '<div style="font-size:.75rem;color:#6b7280;margin-bottom:2px">' + p.name + '</div><div class="price">$' + p.usd.toFixed(2) + '</div>' + (canBuy ? '<div style="font-size:.75rem;color:#065f46">Affordable</div>' : '<div style="font-size:.75rem;color:#9ca3af">Need more</div>');
      packsEl.appendChild(pack);
    });
  }

  tabV2U.addEventListener('click', () => switchMode(true));
  tabU2V.addEventListener('click', () => switchMode(false));
  btn1.addEventListener('click', calcV2U);
  btn2.addEventListener('click', calcU2V);
  document.getElementById('fvcVbucks').addEventListener('keypress', (e) => { if (e.key === 'Enter') calcV2U(); });
  document.getElementById('fvcUsd').addEventListener('keypress', (e) => { if (e.key === 'Enter') calcU2V(); });

  calcV2U();
}