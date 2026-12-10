/*
 * Roblox Avatar Outfit Cost Calculator — 100% client-side.
 * Calculate total cost of a Roblox avatar outfit (shirt, pants, accessories).
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .roc{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .roc *{box-sizing:border-box}
      .roc h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .roc .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .roc .pill{display:inline-block;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .roc .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .roc .row{display:flex;flex-wrap:wrap;gap:12px}
      .roc .field{flex:1 1 200px;min-width:0}
      .roc label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .roc input[type="number"]{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .roc input:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .roc .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .roc button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .roc .primary{background:#2563eb;color:#fff}.roc .primary:hover{background:#1d4ed8}
      .roc .secondary{background:#e5e7eb;color:#1f2937}.roc .secondary:hover{background:#d1d5db}
      .roc button:disabled{opacity:.55;cursor:not-allowed}
      .roc .meta{font-size:.86rem;color:#4b5563;margin-top:8px;word-break:break-word}
      .roc .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .roc .status.show{display:block}.roc .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .roc .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .roc .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-top:12px}
      .roc .resultrow{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0}
      .roc .resultrow:last-child{border-bottom:none}
      .roc .resultlabel{color:#6b7280;font-size:.9rem}
      .roc .resultvalue{font-weight:700;color:#111827}
      .roc .item{display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #f1f5f9;font-size:.9rem}
      .roc .item:last-child{border-bottom:none}
      .roc .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      @media (max-width:640px){.roc h2{font-size:1.35rem}.roc .card{padding:12px}}
    </style>
    <div class="roc">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Roblox Avatar Outfit Cost Calculator</h2>
      <p class="sub">Calculate the total Robux cost of a Roblox avatar outfit — shirt, pants, t-shirt, and accessories.</p>

      <div class="card">
        <div class="row">
          <div class="field"><label for="rocShirt">Shirt (Robux)</label><input id="rocShirt" type="number" min="0" value="0" /></div>
          <div class="field"><label for="rocPants">Pants (Robux)</label><input id="rocPants" type="number" min="0" value="0" /></div>
          <div class="field"><label for="rocTshirt">T-Shirt (Robux)</label><input id="rocTshirt" type="number" min="0" value="0" /></div>
          <div class="field"><label for="rocAccessories">Accessories (Robux)</label><input id="rocAccessories" type="number" min="0" value="0" /></div>
          <div class="field" style="flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end"><label style="visibility:hidden">x</label><button id="rocCalc" class="primary">Total Cost</button></div>
        </div>
        <div id="rocStatus" class="status" role="status" aria-live="polite"></div>
      </div>

      <div class="card result" id="rocResult" style="display:none">
        <div class="item"><span class="resultlabel">Shirt</span><span class="resultvalue" id="rocOutShirt">—</span></div>
        <div class="item"><span class="resultlabel">Pants</span><span class="resultvalue" id="rocOutPants">—</span></div>
        <div class="item"><span class="resultlabel">T-Shirt</span><span class="resultvalue" id="rocOutTshirt">—</span></div>
        <div class="item"><span class="resultlabel">Accessories</span><span class="resultvalue" id="rocOutAccessories">—</span></div>
        <div class="item"><span class="resultlabel" style="font-weight:700;color:#111827">Total cost</span><span class="resultvalue" id="rocOutTotal" style="font-weight:700;color:#111827">—</span></div>
      </div>

      <div class="small">Prices are in Robux. Enter 0 for items you already own or are not using. Total is the sum of all entered prices.</div>
    </div>
  `;

  const shirtInput = document.getElementById('rocShirt');
  const pantsInput = document.getElementById('rocPants');
  const tshirtInput = document.getElementById('rocTshirt');
  const accInput = document.getElementById('rocAccessories');
  const btnCalc = document.getElementById('rocCalc');
  const status = document.getElementById('rocStatus');
  const result = document.getElementById('rocResult');
  const outShirt = document.getElementById('rocOutShirt');
  const outPants = document.getElementById('rocOutPants');
  const outTshirt = document.getElementById('rocOutTshirt');
  const outAccessories = document.getElementById('rocOutAccessories');
  const outTotal = document.getElementById('rocOutTotal');

  function setStatus(msg, kind) {
    status.textContent = msg || '';
    status.className = 'status show ' + (kind || 'info');
  }
  function clearStatus() {
    status.textContent = '';
    status.className = 'status';
  }
  function calc() {
    const shirt = Math.max(0, Math.floor(parseFloat(shirtInput.value) || 0));
    const pants = Math.max(0, Math.floor(parseFloat(pantsInput.value) || 0));
    const tshirt = Math.max(0, Math.floor(parseFloat(tshirtInput.value) || 0));
    const accessories = Math.max(0, Math.floor(parseFloat(accInput.value) || 0));
    const total = shirt + pants + tshirt + accessories;

    outShirt.textContent = shirt.toLocaleString() + ' Robux';
    outPants.textContent = pants.toLocaleString() + ' Robux';
    outTshirt.textContent = tshirt.toLocaleString() + ' Robux';
    outAccessories.textContent = accessories.toLocaleString() + ' Robux';
    outTotal.textContent = total.toLocaleString() + ' Robux';

    result.style.display = 'block';
    setStatus('Outfit cost calculated.', 'ok');
  }

  btnCalc.addEventListener('click', calc);
  [shirtInput, pantsInput, tshirtInput, accInput].forEach(el => el.addEventListener('keypress', (e) => { if (e.key === 'Enter') calc(); }));

  calc();
}