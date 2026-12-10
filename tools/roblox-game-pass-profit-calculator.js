/*
 * Roblox Game Pass Profit Calculator — 100% client-side.
 * Calculate profit after Roblox 30% marketplace fee.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .rgp{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .rgp *{box-sizing:border-box}
      .rgp h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .rgp .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .rgp .pill{display:inline-block;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .rgp .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .rgp .row{display:flex;flex-wrap:wrap;gap:12px}
      .rgp .field{flex:1 1 200px;min-width:0}
      .rgp label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .rgp input[type="number"],.rgp select{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .rgp input:focus,.rgp select:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .rgp .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .rgp button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .rgp .primary{background:#2563eb;color:#fff}.rgp .primary:hover{background:#1d4ed8}
      .rgp .secondary{background:#e5e7eb;color:#1f2937}.rgp .secondary:hover{background:#d1d5db}
      .rgp .ghost{background:#fff;color:#b91c1c;border:1px solid #fecaca}
      .rgp button:disabled{opacity:.55;cursor:not-allowed}
      .rgp .meta{font-size:.86rem;color:#4b5563;margin-top:8px;word-break:break-word}
      .rgp .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .rgp .status.show{display:block}.rgp .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .rgp .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .rgp .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-top:12px}
      .rgp .resultrow{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0}
      .rgp .resultrow:last-child{border-bottom:none}
      .rgp .resultlabel{color:#6b7280;font-size:.9rem}
      .rgp .resultvalue{font-weight:700;color:#111827}
      .rgp .highlight{background:#fef3c7;border:1px solid #f59e0b;border-radius:10px;padding:12px;margin-top:10px;font-weight:700;color:#92400e}
      .rgp .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      @media (max-width:640px){.rgp h2{font-size:1.35rem}.rgp .card{padding:12px}}
    </style>
    <div class="rgp">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Roblox Game Pass Profit Calculator</h2>
      <p class="sub">Calculate how much Robux you actually earn after Roblox's 30% marketplace fee on game pass sales.</p>

      <div class="card">
        <div class="row">
          <div class="field"><label for="rgpPrice">Game Pass price (Robux)</label><input id="rgpPrice" type="number" min="0" value="100" /></div>
          <div class="field"><label for="rgpSales">Expected sales</label><input id="rgpSales" type="number" min="0" value="10" /></div>
          <div class="field" style="flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end"><label style="visibility:hidden">x</label><button id="rgpCalc" class="primary">Calculate</button></div>
        </div>
        <div id="rgpStatus" class="status" role="status" aria-live="polite"></div>
      </div>

      <div class="card result" id="rgpResult" style="display:none">
        <div class="resultrow"><span class="resultlabel">Gross revenue</span><span class="resultvalue" id="rgpGross">—</span></div>
        <div class="resultrow"><span class="resultlabel">Roblox fee (30%)</span><span class="resultvalue" id="rgpFee">—</span></div>
        <div class="resultrow"><span class="resultlabel">Your profit</span><span class="resultvalue" id="rgpProfit">—</span></div>
      </div>

      <div class="highlight" id="rgpPerSale" style="display:none">Profit per sale: <span id="rgpPerSaleVal">—</span> Robux</div>

      <div class="small">Roblox takes a 30% marketplace fee on game pass and clothing sales. You keep 70%. Actual payout may vary by region and Roblox Premium status.</div>
    </div>
  `;

  const priceInput = document.getElementById('rgpPrice');
  const salesInput = document.getElementById('rgpSales');
  const btnCalc = document.getElementById('rgpCalc');
  const status = document.getElementById('rgpStatus');
  const result = document.getElementById('rgpResult');
  const grossEl = document.getElementById('rgpGross');
  const feeEl = document.getElementById('rgpFee');
  const profitEl = document.getElementById('rgpProfit');
  const perSaleEl = document.getElementById('rgpPerSale');
  const perSaleVal = document.getElementById('rgpPerSaleVal');

  const FEE_RATE = 0.30;

  function setStatus(msg, kind) {
    status.textContent = msg || '';
    status.className = 'status show ' + (kind || 'info');
  }
  function clearStatus() {
    status.textContent = '';
    status.className = 'status';
  }
  function calc() {
    const price = Math.max(0, parseFloat(priceInput.value) || 0);
    const sales = Math.max(0, parseFloat(salesInput.value) || 0);
    const gross = price * sales;
    const fee = gross * FEE_RATE;
    const profit = gross - fee;
    const perSale = price * (1 - FEE_RATE);

    grossEl.textContent = gross.toLocaleString() + ' Robux';
    feeEl.textContent = fee.toLocaleString() + ' Robux';
    profitEl.textContent = profit.toLocaleString() + ' Robux';
    perSaleVal.textContent = perSale.toLocaleString() + ' Robux';

    result.style.display = 'block';
    perSaleEl.style.display = 'block';
    setStatus('Profit calculated after 30% Roblox marketplace fee.', 'ok');
  }

  btnCalc.addEventListener('click', calc);
  priceInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') calc(); });
  salesInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') calc(); });

  calc();
}