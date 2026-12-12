/*
 * Paint Quantity & Cost Calculator — 100% client-side.
 * Works out wall and ceiling area, deducts doors and windows, then turns it
 * into litres of paint and primer, kilos of putty and a full material plus
 * labour estimate. No uploads, no sign-up, runs offline once loaded.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;min-width:0;';
const cellStyle = 'padding:7px 6px;border-bottom:1px solid var(--border-outer);';

const CURRENCIES = [
  ['USD', 'US Dollar (USD)'], ['EUR', 'Euro (EUR)'], ['GBP', 'British Pound (GBP)'],
  ['INR', 'Indian Rupee (INR)'], ['CAD', 'Canadian Dollar (CAD)'], ['AUD', 'Australian Dollar (AUD)'],
  ['AED', 'UAE Dirham (AED)'], ['SAR', 'Saudi Riyal (SAR)'], ['SGD', 'Singapore Dollar (SGD)'],
  ['CHF', 'Swiss Franc (CHF)'], ['JPY', 'Japanese Yen (JPY)'], ['CNY', 'Chinese Yuan (CNY)'],
  ['BRL', 'Brazilian Real (BRL)'], ['MXN', 'Mexican Peso (MXN)'], ['ZAR', 'South African Rand (ZAR)'],
  ['NGN', 'Nigerian Naira (NGN)'], ['KES', 'Kenyan Shilling (KES)'], ['PKR', 'Pakistani Rupee (PKR)'],
  ['BDT', 'Bangladeshi Taka (BDT)'], ['PHP', 'Philippine Peso (PHP)'], ['MYR', 'Malaysian Ringgit (MYR)'],
  ['IDR', 'Indonesian Rupiah (IDR)'], ['TRY', 'Turkish Lira (TRY)'], ['PLN', 'Polish Zloty (PLN)'],
  ['SEK', 'Swedish Krona (SEK)'], ['NOK', 'Norwegian Krone (NOK)'], ['DKK', 'Danish Krone (DKK)'],
  ['NZD', 'New Zealand Dollar (NZD)'], ['HKD', 'Hong Kong Dollar (HKD)'], ['EGP', 'Egyptian Pound (EGP)']
];

const CURRENCY_CODES = new Set(CURRENCIES.map((c) => c[0]));
const SQFT_TO_SQM = 0.092903;
const DOOR_SQFT = 20;
const WINDOW_SQFT = 12;

export function mount(container) {
  const currencyOptions = CURRENCIES.map(([code, label]) => `<option value="${code}">${label}</option>`).join('');

  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- Room -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 4px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/></svg>
          The room
        </h3>
        <p style="margin:0 0 14px;font-size:0.83rem;color:var(--muted);">Measure the room as it is, then let the tool remove the doors and windows. Use the same room size for all rooms if the layout repeats.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;min-width:0;">
          <div>
            <label for="pt-unit" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Measurement unit</label>
            <select id="pt-unit" style="${inputStyle}">
              <option value="ft">Feet / square feet</option>
              <option value="m">Metres / square metres</option>
            </select>
          </div>
          <div>
            <label for="pt-length" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Room length</label>
            <input id="pt-length" type="number" min="0" step="0.5" value="12" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label for="pt-width" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Room width</label>
            <input id="pt-width" type="number" min="0" step="0.5" value="10" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label for="pt-height" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Wall height</label>
            <input id="pt-height" type="number" min="0" step="0.5" value="10" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label for="pt-rooms" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Rooms of this size</label>
            <input id="pt-rooms" type="number" min="1" max="50" step="1" value="1" style="${inputStyle}" inputmode="numeric" />
          </div>
          <div>
            <label for="pt-doors" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Doors to deduct</label>
            <input id="pt-doors" type="number" min="0" max="20" step="1" value="1" style="${inputStyle}" inputmode="numeric" />
          </div>
          <div>
            <label for="pt-windows" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Windows to deduct</label>
            <input id="pt-windows" type="number" min="0" max="30" step="1" value="2" style="${inputStyle}" inputmode="numeric" />
          </div>
        </div>
      </section>

      <!-- Painting -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 4px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 3H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h7l4 4v4"/><path d="M14 21h6"/></svg>
          Paint and prep
        </h3>
        <p style="margin:0 0 14px;font-size:0.83rem;color:var(--muted);">Coverage figures are printed on every tin — check yours, because texture, surface and colour change them. Two coats is normal for a colour change.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;min-width:0;">
          <div>
            <label for="pt-coats" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Coats of paint</label>
            <input id="pt-coats" type="number" min="1" max="5" step="1" value="2" style="${inputStyle}" inputmode="numeric" />
          </div>
          <div>
            <label for="pt-coverage" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Paint coverage per litre <span id="pt-coverage-unit">(sq ft)</span></label>
            <input id="pt-coverage" type="number" min="10" max="400" step="5" value="120" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label for="pt-waste" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Wastage allowance (%)</label>
            <input id="pt-waste" type="number" min="0" max="30" step="1" value="10" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div style="display:flex;align-items:flex-end;gap:8px;padding-bottom:2px;">
            <label style="display:flex;align-items:center;gap:8px;font-size:0.85rem;cursor:pointer;">
              <input id="pt-ceiling" type="checkbox" style="width:18px;height:18px;" /> Paint the ceiling too
            </label>
          </div>
          <div style="display:flex;align-items:flex-end;gap:8px;padding-bottom:2px;">
            <label style="display:flex;align-items:center;gap:8px;font-size:0.85rem;cursor:pointer;">
              <input id="pt-primer-on" type="checkbox" checked style="width:18px;height:18px;" /> Include primer
            </label>
          </div>
          <div>
            <label for="pt-primer-coverage" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Primer coverage per litre <span id="pt-primer-unit">(sq ft)</span></label>
            <input id="pt-primer-coverage" type="number" min="10" max="500" step="5" value="150" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div style="display:flex;align-items:flex-end;gap:8px;padding-bottom:2px;">
            <label style="display:flex;align-items:center;gap:8px;font-size:0.85rem;cursor:pointer;">
              <input id="pt-putty-on" type="checkbox" style="width:18px;height:18px;" /> Include wall putty
            </label>
          </div>
          <div>
            <label for="pt-putty-coverage" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Putty coverage per kg <span id="pt-putty-unit">(sq ft)</span></label>
            <input id="pt-putty-coverage" type="number" min="1" max="100" step="1" value="12" style="${inputStyle}" inputmode="decimal" />
          </div>
        </div>
      </section>

      <!-- Prices -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          Prices
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label for="pt-currency" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Currency</label>
            <select id="pt-currency" style="${inputStyle}">${currencyOptions}</select>
          </div>
          <div>
            <label for="pt-paint-price" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Paint price per litre</label>
            <input id="pt-paint-price" type="number" min="0" step="10" value="400" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label for="pt-primer-price" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Primer price per litre</label>
            <input id="pt-primer-price" type="number" min="0" step="10" value="250" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label for="pt-putty-price" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Putty price per kg</label>
            <input id="pt-putty-price" type="number" min="0" step="5" value="40" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label for="pt-labour" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Labour per painted unit <span id="pt-labour-unit">(sq ft)</span></label>
            <input id="pt-labour" type="number" min="0" step="1" value="20" style="${inputStyle}" inputmode="decimal" />
          </div>
        </div>
      </section>

      <!-- Results -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>
          What you need
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;">
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Paintable area</div>
            <div id="pt-out-area" style="font-size:1.35rem;font-weight:800;color:#3b82f6;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Paint needed</div>
            <div id="pt-out-paint" style="font-size:1.35rem;font-weight:800;color:#10b981;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Primer needed</div>
            <div id="pt-out-primer" style="font-size:1.15rem;font-weight:700;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Putty needed</div>
            <div id="pt-out-putty" style="font-size:1.15rem;font-weight:700;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Material cost</div>
            <div id="pt-out-material" style="font-size:1.35rem;font-weight:800;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Total estimate</div>
            <div id="pt-out-total" style="font-size:1.5rem;font-weight:800;color:#f59e0b;" data-num="0">—</div>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:10px;min-width:0;">
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Labour</div>
            <div id="pt-out-labour" style="font-size:1.1rem;font-weight:700;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Cost per painted unit</div>
            <div id="pt-out-persqft" style="font-size:1.1rem;font-weight:700;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Buy at the shop</div>
            <div id="pt-out-buy" style="font-size:1.1rem;font-weight:700;color:#10b981;" data-num="0">—</div>
          </div>
        </div>

        <div style="margin-top:14px;min-width:0;">
          <div style="display:flex;justify-content:space-between;font-size:0.8rem;color:var(--muted);margin-bottom:6px;gap:8px;">
            <span>Material vs labour share</span>
            <span id="pt-bar-label" style="font-weight:700;color:var(--text);">—</span>
          </div>
          <div style="height:12px;background:var(--bg);border:1px solid var(--border-outer);border-radius:999px;overflow:hidden;" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="pt-bar">
            <div id="pt-bar-fill" style="height:100%;width:0%;background:#3b82f6;transition:width .25s ease;"></div>
          </div>
        </div>

        <p id="pt-status" role="status" aria-live="polite" style="font-size:0.82rem;color:var(--muted);margin:12px 0 0;min-height:1.2em;"></p>
      </section>

      <!-- Breakdown -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Cost breakdown</h3>
        <div style="overflow-x:auto;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.85rem;min-width:470px;">
            <thead>
              <tr style="border-bottom:2px solid var(--border-outer);">
                <th style="text-align:left;padding:8px 6px;color:var(--muted);">Item</th>
                <th style="text-align:right;padding:8px 6px;color:var(--muted);">Quantity</th>
                <th style="text-align:right;padding:8px 6px;color:var(--muted);">Rate</th>
                <th style="text-align:right;padding:8px 6px;color:var(--muted);">Cost</th>
              </tr>
            </thead>
            <tbody id="pt-table"></tbody>
            <tfoot>
              <tr style="border-top:2px solid var(--border-outer);font-weight:800;">
                <td style="text-align:left;padding:9px 6px;" colspan="3">Total estimate</td>
                <td id="pt-foot" style="text-align:right;padding:9px 6px;color:#f59e0b;">—</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;min-width:0;">
          <button id="pt-csv" type="button" class="btn-ghost btn-sm">Download CSV</button>
          <button id="pt-copy" type="button" class="btn-ghost btn-sm">Copy summary</button>
          <button id="pt-reset" type="button" class="btn-ghost btn-sm">Clear</button>
        </div>
        <p id="pt-action-status" aria-live="polite" style="font-size:0.8rem;color:var(--muted);margin:8px 0 0;min-height:1.2em;"></p>
      </section>

      <!-- Notes -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">Paint it once, properly</h3>
        <ul style="margin:0;padding-left:18px;font-size:0.85rem;line-height:1.65;color:var(--muted);">
          <li><strong style="color:var(--text);">Two coats:</strong> a colour change usually needs two coats over primer; a refresh in the same shade can sometimes take one.</li>
          <li><strong style="color:var(--text);">Coverage is a guide:</strong> rough or textured walls soak up 10–20% more paint, and deep colours often need extra.</li>
          <li><strong style="color:var(--text);">Primer first:</strong> primer seals the wall and cuts paint absorption; putty levels minor undulations before primer.</li>
          <li><strong style="color:var(--text);">Buy in packs:</strong> 4 L and 10 L packs are cheaper per litre than 1 L tins — round up and keep a little for touch-ups.</li>
          <li><strong style="color:var(--text);">Labour varies:</strong> per-square-foot rates change with city, scaffolding, height and how much furniture has to be moved.</li>
        </ul>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#pt-status');
  const actionStatus = q('#pt-action-status');

  function num(sel, fallback = 0) {
    const el = q(sel);
    if (!el) return fallback;
    const v = parseFloat(String(el.value).replace(/,/g, ''));
    return Number.isFinite(v) ? v : fallback;
  }

  function clamp(v, lo, hi) {
    return Math.min(hi, Math.max(lo, v));
  }

  function unit() {
    return q('#pt-unit').value === 'm' ? 'm' : 'ft';
  }

  function areaLabel() {
    return unit() === 'm' ? 'm²' : 'sq ft';
  }

  function currencyCode() {
    const el = q('#pt-currency');
    const code = el ? String(el.value).trim() : 'USD';
    return CURRENCY_CODES.has(code) ? code : 'USD';
  }

  function money(value, decimals = 0) {
    const safe = Number.isFinite(value) ? value : 0;
    try {
      return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency: currencyCode(),
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      }).format(safe);
    } catch (err) {
      return currencyCode() + ' ' + safe.toFixed(decimals);
    }
  }

  function round2(v) {
    return Math.round((Number.isFinite(v) ? v : 0) * 100) / 100;
  }

  function compute() {
    const u = unit();
    const length = Math.max(0, num('#pt-length', 0));
    const width = Math.max(0, num('#pt-width', 0));
    const height = Math.max(0, num('#pt-height', 0));
    const rooms = clamp(Math.floor(num('#pt-rooms', 1)), 1, 50);
    const doors = clamp(Math.floor(num('#pt-doors', 0)), 0, 20);
    const windows = clamp(Math.floor(num('#pt-windows', 0)), 0, 30);
    const coats = clamp(Math.floor(num('#pt-coats', 1)), 1, 5);
    const coverage = Math.max(1, num('#pt-coverage', 120));
    const waste = clamp(num('#pt-waste', 0), 0, 30) / 100;
    const ceiling = q('#pt-ceiling').checked;
    const primerOn = q('#pt-primer-on').checked;
    const puttyOn = q('#pt-putty-on').checked;
    const primerCoverage = Math.max(1, num('#pt-primer-coverage', 150));
    const puttyCoverage = Math.max(0.5, num('#pt-putty-coverage', 12));

    const paintPrice = Math.max(0, num('#pt-paint-price', 0));
    const primerPrice = Math.max(0, num('#pt-primer-price', 0));
    const puttyPrice = Math.max(0, num('#pt-putty-price', 0));
    const labourRate = Math.max(0, num('#pt-labour', 0));

    // Convert door and window areas to the chosen unit.
    const factor = u === 'm' ? SQFT_TO_SQM : 1;
    const doorArea = DOOR_SQFT * factor * doors;
    const windowArea = WINDOW_SQFT * factor * windows;

    const wallArea = Math.max(0, 2 * (length + width) * height * rooms - doorArea - windowArea);
    const ceilingArea = ceiling ? length * width * rooms : 0;
    const paintArea = wallArea + ceilingArea;

    const paintLitres = coverage > 0 ? (paintArea * coats / coverage) * (1 + waste) : 0;
    const primerLitres = primerOn && primerCoverage > 0 ? (paintArea / primerCoverage) * (1 + waste) : 0;
    const puttyKg = puttyOn && puttyCoverage > 0 ? (paintArea / puttyCoverage) * (1 + waste) : 0;

    const paintCost = paintLitres * paintPrice;
    const primerCost = primerLitres * primerPrice;
    const puttyCost = puttyKg * puttyPrice;
    const material = paintCost + primerCost + puttyCost;
    const labour = paintArea * labourRate;
    const total = material + labour;
    const perUnit = paintArea > 0 ? total / paintArea : 0;

    return {
      u, length, width, height, rooms, doors, windows, coats, coverage, waste,
      ceiling, primerOn, puttyOn, primerCoverage, puttyCoverage,
      paintPrice, primerPrice, puttyPrice, labourRate,
      wallArea, ceilingArea, paintArea, paintLitres, primerLitres, puttyKg,
      paintCost, primerCost, puttyCost, material, labour, total, perUnit,
      buyPaint: Math.ceil(paintLitres), buyPrimer: Math.ceil(primerLitres), buyPutty: Math.ceil(puttyKg)
    };
  }

  function renderTable(r) {
    const tbody = q('#pt-table');
    if (!tbody) return;
    tbody.textContent = '';
    const u = r.u === 'm' ? 'm²' : 'sq ft';
    const rows = [
      ['Paint', r.paintLitres.toFixed(2) + ' L', money(r.paintPrice, 2) + '/L', r.paintCost],
      ['Primer', r.primerOn ? r.primerLitres.toFixed(2) + ' L' : '—', r.primerOn ? money(r.primerPrice, 2) + '/L' : '—', r.primerCost],
      ['Putty', r.puttyOn ? r.puttyKg.toFixed(2) + ' kg' : '—', r.puttyOn ? money(r.puttyPrice, 2) + '/kg' : '—', r.puttyCost],
      ['Labour', r.paintArea.toFixed(0) + ' ' + u, money(r.labourRate, 2) + '/' + u, r.labour]
    ];
    rows.forEach(([label, qty, rate, cost]) => {
      const tr = document.createElement('tr');
      const vals = [label, qty, rate, money(cost)];
      vals.forEach((text, idx) => {
        const td = document.createElement('td');
        td.textContent = text;
        td.style.cssText = cellStyle + (idx === 0
          ? 'text-align:left;color:var(--text);font-weight:600;'
          : 'text-align:right;color:var(--muted);');
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    q('#pt-foot').textContent = money(r.total);
  }

  function render(r) {
    const set = (sel, value, text) => {
      const el = q(sel);
      if (!el) return;
      el.dataset.num = String(round2(value));
      el.textContent = text !== undefined ? text : money(value, 0);
    };

    set('#pt-out-area', r.paintArea, r.paintArea.toFixed(0) + ' ' + areaLabel());
    set('#pt-out-paint', r.paintLitres, r.paintLitres.toFixed(1) + ' L');
    set('#pt-out-primer', r.primerOn ? r.primerLitres : 0, r.primerOn ? r.primerLitres.toFixed(2) + ' L' : 'Not included');
    set('#pt-out-putty', r.puttyOn ? r.puttyKg : 0, r.puttyOn ? r.puttyKg.toFixed(2) + ' kg' : 'Not included');
    set('#pt-out-material', r.material);
    set('#pt-out-total', r.total);
    set('#pt-out-labour', r.labour);
    set('#pt-out-persqft', r.perUnit, money(r.perUnit, 2) + '/' + areaLabel());
    set('#pt-out-buy', r.buyPaint, r.buyPaint + ' L paint' + (r.primerOn ? ' + ' + r.buyPrimer + ' L primer' : ''));

    const materialShare = r.total > 0 ? (r.material / r.total) * 100 : 0;
    const fill = q('#pt-bar-fill');
    const bar = q('#pt-bar');
    if (fill) {
      fill.style.width = (r.total > 0 ? Math.max(2, materialShare) : 0) + '%';
      fill.style.background = materialShare >= 70 ? '#f59e0b' : '#3b82f6';
    }
    if (bar) bar.setAttribute('aria-valuenow', String(Math.round(materialShare)));
    const barLabel = q('#pt-bar-label');
    if (barLabel) barLabel.textContent = materialShare.toFixed(0) + '% material · ' + (100 - materialShare).toFixed(0) + '% labour';

    if (r.paintArea <= 0) {
      status.style.color = '#ef4444';
      status.textContent = 'Enter the room length, width and height to see how much paint you need.';
    } else {
      status.style.color = 'var(--muted)';
      status.textContent = r.paintArea.toFixed(0) + ' ' + areaLabel() + ' of paintable surface at ' + r.coats + ' coat' + (r.coats === 1 ? '' : 's') +
        ' needs about ' + r.paintLitres.toFixed(1) + ' L of paint. Buy ' + r.buyPaint + ' L to cover wastage and touch-ups.';
    }

    renderTable(r);
  }

  function summaryText(r) {
    return [
      'Paint estimate',
      'Room: ' + r.length + ' x ' + r.width + ' x ' + r.height + ' (' + (r.u === 'm' ? 'metres' : 'feet') + '), ' + r.rooms + ' room(s)',
      'Paintable area: ' + r.paintArea.toFixed(1) + ' ' + areaLabel() + ' (' + r.coats + ' coats)',
      'Paint: ' + r.paintLitres.toFixed(2) + ' L (buy ' + r.buyPaint + ' L)',
      'Primer: ' + (r.primerOn ? r.primerLitres.toFixed(2) + ' L (buy ' + r.buyPrimer + ' L)' : 'not included'),
      'Putty: ' + (r.puttyOn ? r.puttyKg.toFixed(2) + ' kg (buy ' + r.buyPutty + ' kg)' : 'not included'),
      'Material: ' + money(r.material, 2) + ' | Labour: ' + money(r.labour, 2),
      'Total estimate: ' + money(r.total, 2),
      'Cost per ' + areaLabel() + ': ' + money(r.perUnit, 2)
    ].join('\n');
  }

  function runAll() {
    render(compute());
  }

  container.querySelectorAll('input, select').forEach((inp) => {
    inp.addEventListener('input', runAll);
    inp.addEventListener('change', runAll);
  });

  // When the unit changes, move the coverage defaults and the unit labels so
  // the numbers stay sensible.
  const unitSelect = q('#pt-unit');
  let lastUnit = unitSelect.value;
  unitSelect.addEventListener('change', () => {
    const now = unitSelect.value;
    const next = now === 'm' ? 'm' : 'ft';
    const convert = (sel, fromFt, fromM) => {
      const el = q(sel);
      const current = parseFloat(el.value);
      if (!Number.isFinite(current)) return;
      if (lastUnit === 'ft' && next === 'm' && Math.abs(current - fromFt) < 0.001) el.value = String(fromM);
      if (lastUnit === 'm' && next === 'ft' && Math.abs(current - fromM) < 0.001) el.value = String(fromFt);
    };
    convert('#pt-coverage', 120, 12);
    convert('#pt-primer-coverage', 150, 14);
    convert('#pt-putty-coverage', 12, 1.2);
    lastUnit = now;
    q('#pt-coverage-unit').textContent = now === 'm' ? '(sq m)' : '(sq ft)';
    q('#pt-primer-unit').textContent = now === 'm' ? '(sq m)' : '(sq ft)';
    q('#pt-putty-unit').textContent = now === 'm' ? '(sq m)' : '(sq ft)';
    q('#pt-labour-unit').textContent = now === 'm' ? '(sq m)' : '(sq ft)';
    runAll();
  });

  function copyText(text, okMessage) {
    const fail = () => { actionStatus.textContent = 'Copy is blocked here — select the text and copy it manually.'; };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => { actionStatus.textContent = okMessage; }).catch(fail);
      } else {
        fail();
      }
    } catch (err) {
      fail();
    }
  }

  q('#pt-copy').addEventListener('click', () => {
    copyText(summaryText(compute()), 'Summary copied to your clipboard.');
  });

  q('#pt-csv').addEventListener('click', () => {
    const r = compute();
    const lines = [
      'Item,Quantity,Rate,Cost',
      'Paint,' + round2(r.paintLitres) + ' L,' + round2(r.paintPrice) + ',' + round2(r.paintCost),
      'Primer,' + (r.primerOn ? round2(r.primerLitres) + ' L' : '') + ',' + (r.primerOn ? round2(r.primerPrice) : '') + ',' + round2(r.primerCost),
      'Putty,' + (r.puttyOn ? round2(r.puttyKg) + ' kg' : '') + ',' + (r.puttyOn ? round2(r.puttyPrice) : '') + ',' + round2(r.puttyCost),
      'Labour,' + round2(r.paintArea) + ',' + round2(r.labourRate) + ',' + round2(r.labour),
      'Material total,,,' + round2(r.material),
      'Total estimate,,,' + round2(r.total)
    ];
    try {
      const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'paint-quantity-cost.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      actionStatus.textContent = 'CSV downloaded.';
    } catch (err) {
      actionStatus.textContent = 'Download failed — copy the summary instead.';
    }
  });

  q('#pt-reset').addEventListener('click', () => {
    q('#pt-unit').value = 'ft';
    lastUnit = 'ft';
    q('#pt-coverage-unit').textContent = '(sq ft)';
    q('#pt-primer-unit').textContent = '(sq ft)';
    q('#pt-putty-unit').textContent = '(sq ft)';
    q('#pt-labour-unit').textContent = '(sq ft)';
    q('#pt-length').value = '12';
    q('#pt-width').value = '10';
    q('#pt-height').value = '10';
    q('#pt-rooms').value = '1';
    q('#pt-doors').value = '1';
    q('#pt-windows').value = '2';
    q('#pt-coats').value = '2';
    q('#pt-coverage').value = '120';
    q('#pt-waste').value = '10';
    q('#pt-ceiling').checked = false;
    q('#pt-primer-on').checked = true;
    q('#pt-primer-coverage').value = '150';
    q('#pt-putty-on').checked = false;
    q('#pt-putty-coverage').value = '12';
    q('#pt-currency').value = 'USD';
    q('#pt-paint-price').value = '400';
    q('#pt-primer-price').value = '250';
    q('#pt-putty-price').value = '40';
    q('#pt-labour').value = '20';
    actionStatus.textContent = '';
    runAll();
  });

  runAll();
}
