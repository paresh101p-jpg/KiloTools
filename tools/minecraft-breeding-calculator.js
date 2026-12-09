/*
 * Minecraft Breeding Calculator — 100% client-side.
 * Calculate food needed to breed animals and grow babies.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .mbc{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .mbc *{box-sizing:border-box}
      .mbc h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .mbc .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .mbc .pill{display:inline-block;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .mbc .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .mbc .row{display:flex;flex-wrap:wrap;gap:12px}
      .mbc .field{flex:1 1 200px;min-width:0}
      .mbc label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .mbc input[type="number"],.mbc select{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .mbc input:focus,.mbc select:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .mbc .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .mbc button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .mbc .primary{background:#2563eb;color:#fff}.mbc .primary:hover{background:#1d4ed8}
      .mbc .secondary{background:#e5e7eb;color:#1f2937}.mbc .secondary:hover{background:#d1d5db}
      .mbc .ghost{background:#fff;color:#b91c1c;border:1px solid #fecaca}
      .mbc button:disabled{opacity:.55;cursor:not-allowed}
      .mbc .meta{font-size:.86rem;color:#4b5563;margin-top:8px;word-break:break-word}
      .mbc .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .mbc .status.show{display:block}.mbc .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .mbc .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .mbc .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-top:12px}
      .mbc .resultrow{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0}
      .mbc .resultrow:last-child{border-bottom:none}
      .mbc .resultlabel{color:#6b7280;font-size:.9rem}
      .mbc .resultvalue{font-weight:700;color:#111827}
      .mbc .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      @media (max-width:640px){.mbc h2{font-size:1.35rem}.mbc .card{padding:12px}}
    </style>
    <div class="mbc">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Minecraft Breeding Calculator</h2>
      <p class="sub">Calculate food needed to breed animals and grow babies to adults. Plan your farm — no uploads, no sign-up, no watermark.</p>

      <div class="card">
        <div class="row">
          <div class="field">
            <label for="mbcAnimal">Animal</label>
            <select id="mbcAnimal">
              <option value="cow">Cow (Wheat)</option>
              <option value="sheep">Sheep (Wheat)</option>
              <option value="pig">Pig (Carrot/Potato/Beetroot)</option>
              <option value="chicken">Chicken (Seeds)</option>
              <option value="wolf">Wolf (Meat/Bones)</option>
              <option value="cat">Cat (Raw Cod/Salmon)</option>
              <option value="horse">Horse (Golden Apple/Carrot)</option>
              <option value="rabbit">Rabbit (Dandelion/Carrot/Golden Carrot)</option>
              <option value="axolotl">Axolotl (Bucket of Tropical Fish)</option>
              <option value="turtle">Turtle (Seagrass)</option>
            </select>
          </div>
          <div class="field">
            <label for="mbcTarget">Target babies</label>
            <input id="mbcTarget" type="number" min="1" max="1000" value="10" />
          </div>
          <div class="field" style="flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end">
            <label style="visibility:hidden">x</label>
            <button id="mbcCalc" class="primary">Calculate</button>
          </div>
        </div>
        <div id="mbcStatus" class="status" role="status" aria-live="polite"></div>
      </div>

      <div class="card result" id="mbcResult" style="display:none">
        <div class="resultrow"><span class="resultlabel">Food items needed</span><span class="resultvalue" id="mbcOutFood">—</span></div>
        <div class="resultrow"><span class="resultlabel">Parent pairs needed</span><span class="resultvalue" id="mbcOutPairs">—</span></div>
        <div class="resultrow"><span class="resultlabel">Baby growth time</span><span class="resultvalue" id="mbcOutGrowth">—</span></div>
        <div class="resultrow"><span class="resultlabel">Cooldown between breeds</span><span class="resultvalue" id="mbcOutCooldown">—</span></div>
      </div>

      <div class="small">Each breed produces 1 baby and needs 2 food items (1 per parent). Babies take ~20 minutes to grow (1 in-game day). Feeding speeds growth.</div>
    </div>
  `;

  const animalSelect = document.getElementById('mbcAnimal');
  const targetInput = document.getElementById('mbcTarget');
  const btnCalc = document.getElementById('mbcCalc');
  const status = document.getElementById('mbcStatus');
  const result = document.getElementById('mbcResult');
  const outFood = document.getElementById('mbcOutFood');
  const outPairs = document.getElementById('mbcOutPairs');
  const outGrowth = document.getElementById('mbcOutGrowth');
  const outCooldown = document.getElementById('mbcOutCooldown');

  const data = {
    cow: { food: 'Wheat', growth: '20 min (1 day)', cooldown: '5 min' },
    sheep: { food: 'Wheat', growth: '20 min (1 day)', cooldown: '5 min' },
    pig: { food: 'Carrot / Potato / Beetroot', growth: '20 min (1 day)', cooldown: '5 min' },
    chicken: { food: 'Seeds (Wheat/Pumpkin/Melon)', growth: '20 min (1 day)', cooldown: '5 min' },
    wolf: { food: 'Meat / Bones', growth: '20 min (1 day)', cooldown: '5 min' },
    cat: { food: 'Raw Cod / Raw Salmon', growth: '20 min (1 day)', cooldown: '5 min' },
    horse: { food: 'Golden Apple / Golden Carrot', growth: '20 min (1 day)', cooldown: '5 min' },
    rabbit: { food: 'Dandelion / Carrot / Golden Carrot', growth: '20 min (1 day)', cooldown: '5 min' },
    axolotl: { food: 'Bucket of Tropical Fish', growth: '20 min (1 day)', cooldown: '5 min' },
    turtle: { food: 'Seagrass', growth: '20 min (1 day)', cooldown: '5 min' }
  };

  function setStatus(msg, kind) {
    status.textContent = msg || '';
    status.className = 'status show ' + (kind || 'info');
  }
  function clearStatus() {
    status.textContent = '';
    status.className = 'status';
  }
  function calc() {
    const target = Math.max(1, Math.min(1000, parseInt(targetInput.value, 10) || 1));
    const animal = animalSelect.value;
    const d = data[animal];
    const pairs = target;
    const food = pairs * 2;
    outFood.textContent = food + ' × ' + d.food;
    outPairs.textContent = pairs + ' pairs';
    outGrowth.textContent = d.growth;
    outCooldown.textContent = d.cooldown;
    result.style.display = 'block';
    setStatus('Calculated for ' + target + ' babies.', 'ok');
  }

  btnCalc.addEventListener('click', calc);
  targetInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') calc(); });
  animalSelect.addEventListener('change', () => { result.style.display = 'none'; clearStatus(); });

  calc();
}
JS