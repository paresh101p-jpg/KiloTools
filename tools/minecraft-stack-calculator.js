/*
 * Minecraft Stack Calculator — 100% client-side.
 * Convert item counts to stacks/remainder and total stacks to items.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .mst{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .mst *{box-sizing:border-box}
      .mst h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .mst .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .mst .pill{display:inline-block;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .mst .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .mst .row{display:flex;flex-wrap:wrap;gap:12px}
      .mst .field{flex:1 1 180px;min-width:0}
      .mst label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .mst input[type="number"],.mst select{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .mst input:focus,.mst select:focus{outline:2px solid #16a34a;outline-offset:1px;border-color:#16a34a}
      .mst .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .mst button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .mst .primary{background:#16a34a;color:#fff}.mst .primary:hover{background:#15803d}
      .mst .secondary{background:#e5e7eb;color:#1f2937}.mst .secondary:hover{background:#d1d5db}
      .mst .ghost{background:#fff;color:#b91c1c;border:1px solid #fecaca}
      .mst .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .mst .status.show{display:block}.mst .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .mst .status.err{background:#fef2f2;color:#991b1b;border:1px solid #fecaca}
      .mst .grid2{display:grid;grid-template-columns:1fr 1fr;gap:14px}
      .mst .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px}
      .mst .result h3{margin:0 0 10px;font-size:1rem;color:#111827}
      .mst .stat{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0;font-size:.95rem}
      .mst .stat:last-child{border-bottom:none}
      .mst .k{color:#6b7280;font-weight:600}
      .mst .v{font-weight:800;color:#111827;font-variant-numeric:tabular-nums}
      .mst .big{font-size:1.25rem;color:#16a34a}
      .mst .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      .mst .chests{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
      .mst .chest{background:#fff;border:1px solid #d1d5db;border-radius:10px;padding:10px 12px;min-width:120px}
      .mst .chest .n{font-size:1.2rem;font-weight:800;color:#111827}
      .mst .chest .l{font-size:.75rem;color:#6b7280}
      @media (max-width:800px){.mst .grid2{grid-template-columns:1fr}}
      @media (max-width:640px){.mst h2{font-size:1.35rem}.mst .card{padding:12px}}
    </style>
    <div class="mst">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Minecraft Stack Calculator</h2>
      <p class="sub">Convert Minecraft item counts into stacks and leftover items (or stacks back to items). Supports 64-stackables, 16-stackables, and unstackables.</p>

      <div class="card">
        <div class="row">
          <div class="field">
            <label for="mstMode">Calculate</label>
            <select id="mstMode">
              <option value="items2stacks" selected>Items → Stacks</option>
              <option value="stacks2items">Stacks → Items</option>
            </select>
          </div>
          <div class="field">
            <label for="mstStackSize">Stack size</label>
            <select id="mstStackSize">
              <option value="64" selected>64 (most blocks/items)</option>
              <option value="16">16 (ender pearls, eggs, buckets, signs)</option>
              <option value="1">1 (tools, armor, potions)</option>
            </select>
          </div>
        </div>
        <div class="row" style="margin-top:10px">
          <div class="field" id="mstItemsField">
            <label for="mstItems">Total items</label>
            <input id="mstItems" type="number" min="0" value="1000" step="1" />
          </div>
          <div class="field" id="mstStacksField" style="display:none">
            <label for="mstStacks">Stacks</label>
            <input id="mstStacks" type="number" min="0" value="15" step="1" />
          </div>
          <div class="field" id="mstLeftField" style="display:none">
            <label for="mstLeftover">Extra items (leftover)</label>
            <input id="mstLeftover" type="number" min="0" value="40" step="1" />
          </div>
        </div>
        <div class="btns">
          <button id="mstCalc" class="primary">Calculate</button>
          <button id="mstReset" class="ghost" type="button">Reset</button>
        </div>
        <div id="mstStatus" class="status" role="status" aria-live="polite"></div>
      </div>

      <div class="grid2">
        <div class="result">
          <h3>📦 Stack breakdown</h3>
          <div class="stat"><span class="k">Full stacks</span><span class="v big" id="mstOutStacks">15</span></div>
          <div class="stat"><span class="k">Leftover items</span><span class="v big" id="mstOutLeft">40</span></div>
          <div class="stat"><span class="k">Total items</span><span class="v" id="mstOutTotal">1000</span></div>
          <div class="stat"><span class="k">Stack size used</span><span class="v" id="mstOutSize">64</span></div>
        </div>
        <div class="result">
          <h3>🧰 Storage estimate</h3>
          <div class="stat"><span class="k">Inventory slots (36)</span><span class="v" id="mstOutInv">—</span></div>
          <div class="stat"><span class="k">Single chests (27 slots)</span><span class="v" id="mstOutChest">—</span></div>
          <div class="stat"><span class="k">Double chests (54 slots)</span><span class="v" id="mstOutDChest">—</span></div>
          <div class="stat"><span class="k">Shulker boxes (27 slots each)</span><span class="v" id="mstOutShulker">—</span></div>
          <div class="small" id="mstNote">1000 items = 15 stacks + 40 items. That's 16 inventory slots.</div>
        </div>
      </div>
      <div class="small">Tip: Most blocks stack to 64. Ender pearls, snowballs, eggs, and signs stack to 16. Tools and armor don't stack (1).</div>
    </div>
  `;

  const mode = container.querySelector('#mstMode');
  const stackSizeSel = container.querySelector('#mstStackSize');
  const itemsInput = container.querySelector('#mstItems');
  const stacksInput = container.querySelector('#mstStacks');
  const leftoverInput = container.querySelector('#mstLeftover');
  const itemsField = container.querySelector('#mstItemsField');
  const stacksField = container.querySelector('#mstStacksField');
  const leftField = container.querySelector('#mstLeftField');
  const status = container.querySelector('#mstStatus');

  const outStacks = container.querySelector('#mstOutStacks');
  const outLeft = container.querySelector('#mstOutLeft');
  const outTotal = container.querySelector('#mstOutTotal');
  const outSize = container.querySelector('#mstOutSize');
  const outInv = container.querySelector('#mstOutInv');
  const outChest = container.querySelector('#mstOutChest');
  const outDChest = container.querySelector('#mstOutDChest');
  const outShulker = container.querySelector('#mstOutShulker');
  const note = container.querySelector('#mstNote');

  function showStatus(msg, kind) { status.textContent = msg; status.className = 'status show ' + (kind||'ok'); }
  function clearStatus() { status.textContent=''; status.className='status'; }
  function slotsNeeded(totalItems, stackSize) { return Math.ceil(totalItems / stackSize); }
  function fmt(n) { return Number.isFinite(n) ? n.toLocaleString('en-US') : '—'; }

  function syncMode() {
    const m = mode.value;
    itemsField.style.display = m === 'items2stacks' ? '' : 'none';
    stacksField.style.display = m === 'stacks2items' ? '' : 'none';
    leftField.style.display = m === 'stacks2items' ? '' : 'none';
  }

  function calc() {
    clearStatus();
    const stackSize = Math.max(1, parseInt(stackSizeSel.value, 10) || 64);
    let totalItems, fullStacks, leftover;

    if (mode.value === 'items2stacks') {
      totalItems = parseInt(itemsInput.value, 10);
      if (!Number.isFinite(totalItems) || totalItems < 0) { showStatus('Enter a valid non-negative item count.', 'err'); return; }
      fullStacks = Math.floor(totalItems / stackSize);
      leftover = totalItems % stackSize;
    } else {
      const s = parseInt(stacksInput.value, 10);
      const l = parseInt(leftoverInput.value, 10);
      if (!Number.isFinite(s) || s < 0 || !Number.isFinite(l) || l < 0) { showStatus('Enter valid non-negative values for stacks and leftover items.', 'err'); return; }
      if (l >= stackSize) { showStatus('Leftover items must be less than the stack size (' + stackSize + ').', 'err'); return; }
      fullStacks = s;
      leftover = l;
      totalItems = (fullStacks * stackSize) + leftover;
    }

    const slots = slotsNeeded(totalItems, stackSize);
    outStacks.textContent = fmt(fullStacks);
    outLeft.textContent = fmt(leftover);
    outTotal.textContent = fmt(totalItems);
    outSize.textContent = String(stackSize);
    outInv.textContent = slots + ' / 36 slots (' + Math.ceil(slots/36) + ' inventories)';
    outChest.textContent = Math.ceil(slots/27) + ' chest(s) (' + slots + ' slots)';
    outDChest.textContent = Math.ceil(slots/54) + ' double chest(s)';
    outShulker.textContent = Math.ceil(slots/27) + ' shulker(s) (' + fmt(Math.ceil(slots/27) * 27 * stackSize) + ' items capacity)';
    note.textContent = fmt(totalItems) + ' items = ' + fmt(fullStacks) + ' full stack(s) + ' + fmt(leftover) + ' leftover (stack size ' + stackSize + '). Needs ' + slots + ' inventory slot(s).';
    showStatus('Calculated: ' + fmt(fullStacks) + ' stacks + ' + fmt(leftover) + ' items = ' + fmt(totalItems) + ' total.', 'ok');
  }

  mode.addEventListener('change', () => { syncMode(); calc(); });
  stackSizeSel.addEventListener('change', calc);
  container.querySelector('#mstCalc').addEventListener('click', calc);
  container.querySelector('#mstReset').addEventListener('click', () => {
    mode.value='items2stacks'; stackSizeSel.value='64'; itemsInput.value='1000'; stacksInput.value='15'; leftoverInput.value='40';
    syncMode(); clearStatus(); calc();
  });
  [itemsInput, stacksInput, leftoverInput].forEach(el => el.addEventListener('input', calc));

  syncMode();
  calc();
}
