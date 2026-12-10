/*
 * Roblox Robux Calculator — 100% client-side.
 * Convert Robux to USD and USD to Robux. Premium payout estimates included.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .rrc{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .rrc *{box-sizing:border-box}
      .rrc h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .rrc .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .rrc .pill{display:inline-block;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .rrc .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .rrc .row{display:flex;flex-wrap:wrap;gap:12px}
      .rrc .field{flex:1 1 200px;min-width:0}
      .rrc label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .rrc input[type=\"number\"],.rrc select{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .rrc input:focus,.rrc select:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .rrc .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .rrc button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .rrc .primary{background:#2563eb;color:#fff}.rrc .primary:hover{background:#1d4ed8}
      .rrc .secondary{background:#e5e7eb;color:#1f2937}.rrc .secondary:hover{background:#d1d5db}
      .rrc .ghost{background:#fff;color:#b91c1c;border:1px solid #fecaca}
      .rrc button:disabled{opacity:.55;cursor:not-allowed}
      .rrc .meta{font-size:.86rem;color:#4b5563;margin-top:8px;word-break:break-word}
      .rrc .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .rrc .status.show{display:block}.rrc .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .rrc .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .rrc .status.err{background:#fef2f2;color:#991b1b;border:1px solid #fecaca}
      .rrc .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-top:12px}
      .rrc .resultrow{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0}
      .rrc .resultrow:last-child{border-bottom:none}
      .rrc .resultlabel{color:#6b7280;font-size:.9rem}
      .rrc .resultvalue{font-weight:700;color:#111827}
      .rrc .tabs{display:flex;gap:6px;margin-bottom:12px;border-bottom:1px solid #e5e7eb;padding-bottom:8px}
      .rrc .tab{padding:8px 14px;border:1px solid #d1d5db;border-radius:8px;background:#fff;font-size:.88rem;cursor:pointer}
      .rrc .tab.active{background:#2563eb;color:#fff;border-color:#2563eb}
      .rrc .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      @media (max-width:640px){.rrc h2{font-size:1.35rem}.rrc .card{padding:12px}}
    </style>
    <div class=\"rrc\">
      <span class=\"pill\">100% Private · Runs in your browser</span>
      <h2>Roblox Robux Calculator</h2>
      <p class=\"sub\">Convert Robux to USD and USD to Robux. Includes Roblox Premium payout estimates — no uploads, no sign-up, no watermark.</p>

      <div class=\"card\">
        <div class=\"tabs\">
          <button class=\"tab active\" id=\"rrcTabRobuxToUsd\">Robux → USD</button>
          <button class=\"tab\" id=\"rrcTabUsdToRobux\">USD → Robux</button>
        </div>
        <div class=\"row\" id=\"rrcModeRobuxToUsd\">
          <div class=\"field\"><label for=\"rrcRobux\">Robux amount</label><input id=\"rrcRobux\" type=\"number\" min=\"0\" value=\"1000\" /></div>
          <div class=\"field\" style=\"flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end\"><label style=\"visibility:hidden\">x</label><button id=\"rrcCalc1\" class=\"primary\">Calculate</button></div>
        </div>
        <div class=\"row\" id=\"rrcModeUsdToRobux\" style=\"display:none\">
          <div class=\"field\"><label for=\"rrcUsd\">USD amount</label><input id=\"rrcUsd\" type=\"number\" min=\"0\" step=\"0.01\" value=\"10\" /></div>
          <div class=\"field\" style=\"flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end\"><label style=\"visibility:hidden\">x</label><button id=\"rrcCalc2\" class=\"primary\">Calculate</button></div>
        </div>
        <div id=\"rrcStatus\" class=\"status\" role=\"status\" aria-live=\"polite\"></div>
      </div>

      <div class=\"card result\" id=\"rrcResult\" style=\"display:none\">
        <div class=\"resultrow\"><span class=\"resultlabel\">Input</span><span class=\"resultvalue\" id=\"rrcOutInput\">—</span></div>
        <div class=\"resultrow\"><span class=\"resultlabel\">Converted value</span><span class=\"resultvalue\" id=\"rrcOutValue\">—</span></div>
        <div class=\"resultrow\"><span class=\"resultlabel\">Premium payout (est.)</span><span class=\"resultvalue\" id=\"rrcOutPremium\">—</span></div>
      </div>

      <div class=\"small\">Standard rate: 80 Robux = $1 USD. Premium members get ~30% higher payout when selling items. Actual rates may vary by region and purchase method.</div>
    </div>
  `;

  const tabR2U = document.getElementById('rrcTabRobuxToUsd');
  const tabU2R = document.getElementById('rrcTabUsdToRobux');
  const modeR2U = document.getElementById('rrcModeRobuxToUsd');
  const modeU2R = document.getElementById('rrcModeUsdToRobux');
  const btn1 = document.getElementById('rrcCalc1');
  const btn2 = document.getElementById('rrcCalc2');
  const status = document.getElementById('rrcStatus');
  const result = document.getElementById('rrcResult');
  const outInput = document.getElementById('rrcOutInput');
  const outValue = document.getElementById('rrcOutValue');
  const outPremium = document.getElementById('rrcOutPremium');

  const ROBUX_PER_USD = 80;

  function setStatus(msg, kind) {
    status.textContent = msg || '';
    status.className = 'status show ' + (kind || 'info');
  }
  function clearStatus() {
    status.textContent = '';
    status.className = 'status';
  }
  function switchMode(toR2U) {
    if (toR2U) {
      tabR2U.classList.add('active'); tabU2R.classList.remove('active');
      modeR2U.style.display = 'flex'; modeU2R.style.display = 'none';
    } else {
      tabU2R.classList.add('active'); tabR2U.classList.remove('active');
      modeU2R.style.display = 'flex'; modeR2U.style.display = 'none';
    }
    result.style.display = 'none'; clearStatus();
  }
  function calcR2U() {
    const robux = Math.max(0, parseFloat(document.getElementById('rrcRobux').value) || 0);
    const usd = robux / ROBUX_PER_USD;
    const premium = usd * 1.3;
    outInput.textContent = robux.toLocaleString() + ' Robux';
    outValue.textContent = '$' + usd.toFixed(2);
    outPremium.textContent = '$' + premium.toFixed(2);
    result.style.display = 'block';
    setStatus('Robux converted to USD.', 'ok');
  }
  function calcU2R() {
    const usd = Math.max(0, parseFloat(document.getElementById('rrcUsd').value) || 0);
    const robux = usd * ROBUX_PER_USD;
    const premium = robux * 1.3;
    outInput.textContent = '$' + usd.toFixed(2);
    outValue.textContent = robux.toLocaleString() + ' Robux';
    outPremium.textContent = premium.toLocaleString() + ' Robux';
    result.style.display = 'block';
    setStatus('USD converted to Robux.', 'ok');
  }

  tabR2U.addEventListener('click', () => switchMode(true));
  tabU2R.addEventListener('click', () => switchMode(false));
  btn1.addEventListener('click', calcR2U);
  btn2.addEventListener('click', calcU2R);
  document.getElementById('rrcRobux').addEventListener('keypress', (e) => { if (e.key === 'Enter') calcR2U(); });
  document.getElementById('rrcUsd').addEventListener('keypress', (e) => { if (e.key === 'Enter') calcU2R(); });

  calcR2U();
}
