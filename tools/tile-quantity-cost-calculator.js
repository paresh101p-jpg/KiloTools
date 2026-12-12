/*
 * Tile Quantity & Cost Calculator — 100% client-side.
 * Turns a room size and a tile size into tiles, boxes, adhesive bags, grout
 * and a full material plus labour estimate. Optional skirting is included in
 * the same area. Nothing leaves the browser.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle = 'background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;min-width:0;';
const cellStyle = 'padding:7px 6px;border-bottom:1px solid var(--border-outer);';
const SQFT_TO_SQM = 0.092903;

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

const TILE_PRESETS = [
  ['600x600', '600 × 600 mm'],
  ['300x300', '300 × 300 mm'],
  ['400x400', '400 × 400 mm'],
  ['600x300', '600 × 300 mm'],
  ['800x800', '800 × 800 mm'],
  ['1200x600', '1200 × 600 mm'],
  ['300x600', '300 × 600 mm'],
  ['custom', 'Custom size']
];

export function mount(container) {
  const currencyOptions = CURRENCIES.map(([code, label]) => `<option value="${code}">${label}</option>`).join('');
  const presetOptions = TILE_PRESETS.map(([value, label]) => `<option value="${value}">${label}</option>`).join('');

  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- Room -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 4px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>
          The floor
        </h3>
        <p style="margin:0 0 14px;font-size:0.83rem;color:var(--muted);">Measure the floor only. Add a skirting height below if the same tile runs up the wall edge.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;min-width:0;">
          <div>
            <label for="tl-unit" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Measurement unit</label>
            <select id="tl-unit" style="${inputStyle}">
              <option value="ft">Feet / square feet</option>
              <option value="m">Metres / square metres</option>
            </select>
          </div>
          <div>
            <label for="tl-length" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Room length</label>
            <input id="tl-length" type="number" min="0" step="0.5" value="12" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label for="tl-width" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Room width</label>
            <input id="tl-width" type="number" min="0" step="0.5" value="10" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label for="tl-rooms" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Rooms of this size</label>
            <input id="tl-rooms" type="number" min="1" max="50" step="1" value="1" style="${inputStyle}" inputmode="numeric" />
          </div>
          <div style="display:flex;align-items:flex-end;gap:8px;padding-bottom:2px;">
            <label style="display:flex;align-items:center;gap:8px;font-size:0.85rem;cursor:pointer;">
              <input id="tl-skirting-on" type="checkbox" style="width:18px;height:18px;" /> Add skirting
            </label>
          </div>
          <div>
            <label for="tl-skirting" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Skirting height (inches / cm)</label>
            <input id="tl-skirting" type="number" min="0" max="60" step="0.5" value="4" style="${inputStyle}" inputmode="decimal" />
          </div>
        </div>
      </section>

      <!-- Tile -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 4px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 7h20M2 12h20M2 17h20M7 2v20M12 2v20M17 2v20"/></svg>
          The tile
        </h3>
        <p style="margin:0 0 14px;font-size:0.83rem;color:var(--muted);">Tile sizes are always in millimetres, as printed on the box. Box quantity and wastage decide how many boxes you actually order.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;min-width:0;">
          <div>
            <label for="tl-preset" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Tile size preset</label>
            <select id="tl-preset" style="${inputStyle}">${presetOptions}</select>
          </div>
          <div>
            <label for="tl-tile-length" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Tile length (mm)</label>
            <input id="tl-tile-length" type="number" min="20" max="3000" step="10" value="600" style="${inputStyle}" inputmode="numeric" />
          </div>
          <div>
            <label for="tl-tile-width" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Tile width (mm)</label>
            <input id="tl-tile-width" type="number" min="20" max="3000" step="10" value="600" style="${inputStyle}" inputmode="numeric" />
          </div>
          <div>
            <label for="tl-waste" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Wastage / cuts (%)</label>
            <input id="tl-waste" type="number" min="0" max="40" step="1" value="10" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label for="tl-box" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Tiles per box</label>
            <input id="tl-box" type="number" min="1" max="50" step="1" value="4" style="${inputStyle}" inputmode="numeric" />
          </div>
        </div>
      </section>

      <!-- Materials and prices -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 4px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          Adhesive, grout and prices
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label for="tl-currency" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Currency</label>
            <select id="tl-currency" style="${inputStyle}">${currencyOptions}</select>
          </div>
          <div>
            <label for="tl-box-price" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Tile price per box</label>
            <input id="tl-box-price" type="number" min="0" step="50" value="1200" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label for="tl-adhesive" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Adhesive per m² (kg)</label>
            <input id="tl-adhesive" type="number" min="1" max="20" step="0.5" value="4" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label for="tl-adhesive-bag" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Adhesive bag size (kg)</label>
            <input id="tl-adhesive-bag" type="number" min="1" max="50" step="1" value="20" style="${inputStyle}" inputmode="numeric" />
          </div>
          <div>
            <label for="tl-adhesive-price" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Adhesive price per bag</label>
            <input id="tl-adhesive-price" type="number" min="0" step="50" value="500" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label for="tl-grout" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Grout per m² (kg)</label>
            <input id="tl-grout" type="number" min="0.1" max="5" step="0.1" value="0.5" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label for="tl-grout-bag" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Grout bag size (kg)</label>
            <input id="tl-grout-bag" type="number" min="1" max="25" step="1" value="5" style="${inputStyle}" inputmode="numeric" />
          </div>
          <div>
            <label for="tl-grout-price" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Grout price per bag</label>
            <input id="tl-grout-price" type="number" min="0" step="10" value="250" style="${inputStyle}" inputmode="decimal" />
          </div>
          <div>
            <label for="tl-labour" style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Labour per unit <span id="tl-labour-unit">(sq ft)</span></label>
            <input id="tl-labour" type="number" min="0" step="1" value="25" style="${inputStyle}" inputmode="decimal" />
          </div>
        </div>
      </section>

      <!-- Results -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
          What to order
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;">
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Area to cover</div>
            <div id="tl-out-area" style="font-size:1.35rem;font-weight:800;color:#3b82f6;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Tiles needed</div>
            <div id="tl-out-tiles" style="font-size:1.35rem;font-weight:800;color:#10b981;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Boxes to buy</div>
            <div id="tl-out-boxes" style="font-size:1.35rem;font-weight:800;color:#10b981;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Adhesive bags</div>
            <div id="tl-out-adhesive" style="font-size:1.15rem;font-weight:700;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Grout bags</div>
            <div id="tl-out-grout" style="font-size:1.15rem;font-weight:700;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Total estimate</div>
            <div id="tl-out-total" style="font-size:1.5rem;font-weight:800;color:#f59e0b;" data-num="0">—</div>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:10px;min-width:0;">
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Tiles and materials</div>
            <div id="tl-out-material" style="font-size:1.1rem;font-weight:700;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Labour</div>
            <div id="tl-out-labour" style="font-size:1.1rem;font-weight:700;" data-num="0">—</div>
          </div>
          <div style="${cardStyle}">
            <div style="font-size:0.78rem;color:var(--muted);">Cost per unit</div>
            <div id="tl-out-per" style="font-size:1.1rem;font-weight:700;" data-num="0">—</div>
          </div>
        </div>

        <div style="margin-top:14px;min-width:0;">
          <div style="display:flex;justify-content:space-between;font-size:0.8rem;color:var(--muted);margin-bottom:6px;gap:8px;">
            <span>Materials vs labour share</span>
            <span id="tl-bar-label" style="font-weight:700;color:var(--text);">—</span>
          </div>
          <div style="height:12px;background:var(--bg);border:1px solid var(--border-outer);border-radius:999px;overflow:hidden;" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="tl-bar">
            <div id="tl-bar-fill" style="height:100%;width:0%;background:#10b981;transition:width .25s ease;"></div>
          </div>
        </div>

        <p id="tl-status" role="status" aria-live="polite" style="font-size:0.82rem;color:var(--muted);margin:12px 0 0;min-height:1.2em;"></p>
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
            <tbody id="tl-table"></tbody>
            <tfoot>
              <tr style="border-top:2px solid var(--border-outer);font-weight:800;">
                <td style="text-align:left;padding:9px 6px;" colspan="3">Total estimate</td>
                <td id="tl-foot" style="text-align:right;padding:9px 6px;color:#f59e0b;">—</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;min-width:0;">
          <button id="tl-csv" type="button" class="btn-ghost btn-sm">Download CSV</button>
          <button id="tl-copy" type="button" class="btn-ghost btn-sm">Copy summary</button>
          <button id="tl-reset" type="button" class="btn-ghost btn-sm">Clear</button>
        </div>
        <p id="tl-action-status" aria-live="polite" style="font-size:0.8rem;color:var(--muted);margin:8px 0 0;min-height:1.2em;"></p>
      </section>

      <!-- Notes -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">Order like a tiler</h3>
        <ul style="margin:0;padding-left:18px;font-size:0.85rem;line-height:1.65;color:var(--muted);">
          <li><strong style="color:var(--text);">Wastage:</strong> 10% is normal for a simple rectangular room; 15% is safer for diagonal patterns, many cuts or large-format tiles.</li>
          <li><strong style="color:var(--text);">Buy by the box:</strong> tiles are sold in boxes, so the calculator rounds up and shows the boxes to order, not just the tile count.</li>
          <li><strong style="color:var(--text);">Same batch:</strong> order all boxes at once so the shade and calibre match; keep one spare box for future repairs.</li>
          <li><strong style="color:var(--text);">Adhesive and grout:</strong> thin-set adhesive covers roughly 4–5 kg per m², and grout use depends on joint width and tile size. Check the bag for exact coverage.</li>
          <li><strong style="color:var(--text);">Skirting:</strong> calculating it here adds the wall-edge strip to the same tile count, which avoids a second small order later.</li>
        </ul>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#tl-status');
  const actionStatus = q('#tl-action-status');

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
    return q('#tl-unit').value === 'm' ? 'm' : 'ft';
  }

  function areaLabel() {
    return unit() === 'm' ? 'm²' : 'sq ft';
  }

  function currencyCode() {
    const el = q('#tl-currency');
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

  // Floating point can turn 33.0000000001 into 34; trim the noise before rounding up.
  function ceilSafe(v) {
    return Number.isFinite(v) ? Math.ceil(v - 1e-9) : 0;
  }

  function round2(v) {
    return Math.round((Number.isFinite(v) ? v : 0) * 100) / 100;
  }

  function compute() {
    const u = unit();
    const length = Math.max(0, num('#tl-length', 0));
    const width = Math.max(0, num('#tl-width', 0));
    const rooms = clamp(Math.floor(num('#tl-rooms', 1)), 1, 50);
    const skirtingOn = q('#tl-skirting-on').checked;
    const skirtingHeight = Math.max(0, num('#tl-skirting', 0));
    const tileLength = clamp(num('#tl-tile-length', 600), 20, 3000);
    const tileWidth = clamp(num('#tl-tile-width', 600), 20, 3000);
    const waste = clamp(num('#tl-waste', 0), 0, 40) / 100;
    const perBox = clamp(Math.floor(num('#tl-box', 1)), 1, 50);
    const boxPrice = Math.max(0, num('#tl-box-price', 0));
    const adhesiveRate = Math.max(0.1, num('#tl-adhesive', 4));
    const adhesiveBag = Math.max(1, num('#tl-adhesive-bag', 20));
    const adhesivePrice = Math.max(0, num('#tl-adhesive-price', 0));
    const groutRate = Math.max(0.1, num('#tl-grout', 0.5));
    const groutBag = Math.max(1, num('#tl-grout-bag', 5));
    const groutPrice = Math.max(0, num('#tl-grout-price', 0));
    const labourRate = Math.max(0, num('#tl-labour', 0));

    const floorArea = length * width * rooms;
    // Skirting height is entered in inches for feet and cm for metres.
    const skirtingHeightUnit = u === 'm' ? skirtingHeight / 100 : skirtingHeight / 12;
    const perimeter = 2 * (length + width) * rooms;
    const skirtingArea = skirtingOn ? perimeter * skirtingHeightUnit : 0;
    const totalArea = floorArea + skirtingArea;

    const tileAreaSqm = (tileLength / 1000) * (tileWidth / 1000);
    const tileAreaUnit = u === 'm' ? tileAreaSqm : tileAreaSqm / SQFT_TO_SQM;
    const tiles = tileAreaUnit > 0 ? ceilSafe((totalArea * (1 + waste)) / tileAreaUnit) : 0;
    const boxes = ceilSafe(tiles / perBox);

    const areaSqm = u === 'm' ? totalArea : totalArea * SQFT_TO_SQM;
    const adhesiveKg = areaSqm * adhesiveRate * (1 + waste);
    const adhesiveBags = ceilSafe(adhesiveKg / adhesiveBag);
    const groutKg = areaSqm * groutRate * (1 + waste);
    const groutBags = ceilSafe(groutKg / groutBag);

    const tileCost = boxes * boxPrice;
    const adhesiveCost = adhesiveBags * adhesivePrice;
    const groutCost = groutBags * groutPrice;
    const material = tileCost + adhesiveCost + groutCost;
    const labour = totalArea * labourRate;
    const total = material + labour;
    const perUnit = totalArea > 0 ? total / totalArea : 0;

    return {
      u, length, width, rooms, skirtingOn, skirtingHeight, tileLength, tileWidth,
      waste, perBox, boxPrice, adhesiveRate, adhesiveBag, adhesivePrice,
      groutRate, groutBag, groutPrice, labourRate, floorArea, skirtingArea,
      totalArea, tileAreaUnit, tiles, boxes, adhesiveKg, adhesiveBags,
      groutKg, groutBags, tileCost, adhesiveCost, groutCost, material, labour,
      total, perUnit
    };
  }

  function renderTable(r) {
    const tbody = q('#tl-table');
    if (!tbody) return;
    tbody.textContent = '';
    const rows = [
      ['Tiles', r.boxes + ' box' + (r.boxes === 1 ? '' : 'es') + ' (' + r.tiles + ' tiles)', money(r.boxPrice) + '/box', r.tileCost],
      ['Adhesive', r.adhesiveBags + ' bag' + (r.adhesiveBags === 1 ? '' : 's'), money(r.adhesivePrice) + '/bag', r.adhesiveCost],
      ['Grout', r.groutBags + ' bag' + (r.groutBags === 1 ? '' : 's'), money(r.groutPrice) + '/bag', r.groutCost],
      ['Labour', r.totalArea.toFixed(0) + ' ' + areaLabel(), money(r.labourRate) + '/' + areaLabel(), r.labour]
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
    q('#tl-foot').textContent = money(r.total);
  }

  function render(r) {
    const set = (sel, value, text) => {
      const el = q(sel);
      if (!el) return;
      el.dataset.num = String(round2(value));
      el.textContent = text !== undefined ? text : money(value);
    };

    set('#tl-out-area', r.totalArea, r.totalArea.toFixed(0) + ' ' + areaLabel());
    set('#tl-out-tiles', r.tiles, String(r.tiles));
    set('#tl-out-boxes', r.boxes, String(r.boxes));
    set('#tl-out-adhesive', r.adhesiveBags, r.adhesiveBags + ' × ' + r.adhesiveBag + ' kg');
    set('#tl-out-grout', r.groutBags, r.groutBags + ' × ' + r.groutBag + ' kg');
    set('#tl-out-total', r.total);
    set('#tl-out-material', r.material);
    set('#tl-out-labour', r.labour);
    set('#tl-out-per', r.perUnit, money(r.perUnit, 2) + '/' + areaLabel());

    const materialShare = r.total > 0 ? (r.material / r.total) * 100 : 0;
    const fill = q('#tl-bar-fill');
    const bar = q('#tl-bar');
    if (fill) {
      fill.style.width = (r.total > 0 ? Math.max(2, materialShare) : 0) + '%';
      fill.style.background = materialShare >= 80 ? '#f59e0b' : '#10b981';
    }
    if (bar) bar.setAttribute('aria-valuenow', String(Math.round(materialShare)));
    const barLabel = q('#tl-bar-label');
    if (barLabel) barLabel.textContent = materialShare.toFixed(0) + '% materials · ' + (100 - materialShare).toFixed(0) + '% labour';

    if (r.totalArea <= 0) {
      status.style.color = '#ef4444';
      status.textContent = 'Enter the room length and width to see how many tiles and boxes you need.';
    } else {
      status.style.color = 'var(--muted)';
      const skirt = r.skirtingOn && r.skirtingArea > 0 ? ' (including ' + r.skirtingArea.toFixed(1) + ' ' + areaLabel() + ' of skirting)' : '';
      status.textContent = r.totalArea.toFixed(0) + ' ' + areaLabel() + skirt + ' with ' + Math.round(r.waste * 100) + '% wastage needs ' +
        r.tiles + ' tiles, so order ' + r.boxes + ' box' + (r.boxes === 1 ? '' : 'es') + ' of ' + r.perBox + '.';
    }

    renderTable(r);
  }

  function summaryText(r) {
    return [
      'Tile order summary',
      'Area: ' + r.totalArea.toFixed(1) + ' ' + areaLabel() + (r.skirtingOn ? ' (floor ' + r.floorArea.toFixed(1) + ' + skirting ' + r.skirtingArea.toFixed(1) + ')' : ''),
      'Tile size: ' + r.tileLength + ' × ' + r.tileWidth + ' mm',
      'Tiles needed: ' + r.tiles + ' | Boxes: ' + r.boxes + ' (' + r.perBox + ' per box)',
      'Adhesive: ' + r.adhesiveBags + ' bags of ' + r.adhesiveBag + ' kg',
      'Grout: ' + r.groutBags + ' bags of ' + r.groutBag + ' kg',
      'Materials: ' + money(r.material) + ' | Labour: ' + money(r.labour),
      'Total: ' + money(r.total),
      'Cost per ' + areaLabel() + ': ' + money(r.perUnit)
    ].join('\n');
  }

  function runAll() {
    render(compute());
  }

  container.querySelectorAll('input, select').forEach((inp) => {
    inp.addEventListener('input', runAll);
    inp.addEventListener('change', runAll);
  });

  q('#tl-preset').addEventListener('change', () => {
    const value = q('#tl-preset').value;
    if (value !== 'custom') {
      const parts = value.split('x');
      if (parts.length === 2) {
        q('#tl-tile-length').value = parts[0];
        q('#tl-tile-width').value = parts[1];
      }
    }
    runAll();
  });

  q('#tl-unit').addEventListener('change', () => {
    q('#tl-labour-unit').textContent = unit() === 'm' ? '(sq m)' : '(sq ft)';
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

  q('#tl-copy').addEventListener('click', () => {
    copyText(summaryText(compute()), 'Summary copied to your clipboard.');
  });

  q('#tl-csv').addEventListener('click', () => {
    const r = compute();
    const lines = [
      'Item,Quantity,Rate,Cost',
      'Tiles,' + r.boxes + ' boxes (' + r.tiles + ' tiles),' + round2(r.boxPrice) + ',' + round2(r.tileCost),
      'Adhesive,' + r.adhesiveBags + ' bags,' + round2(r.adhesivePrice) + ',' + round2(r.adhesiveCost),
      'Grout,' + r.groutBags + ' bags,' + round2(r.groutPrice) + ',' + round2(r.groutCost),
      'Labour,' + round2(r.totalArea) + ',' + round2(r.labourRate) + ',' + round2(r.labour),
      'Materials total,,,' + round2(r.material),
      'Total estimate,,,' + round2(r.total)
    ];
    try {
      const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'tile-quantity-cost.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      actionStatus.textContent = 'CSV downloaded.';
    } catch (err) {
      actionStatus.textContent = 'Download failed — copy the summary instead.';
    }
  });

  q('#tl-reset').addEventListener('click', () => {
    q('#tl-unit').value = 'ft';
    q('#tl-labour-unit').textContent = '(sq ft)';
    q('#tl-length').value = '12';
    q('#tl-width').value = '10';
    q('#tl-rooms').value = '1';
    q('#tl-skirting-on').checked = false;
    q('#tl-skirting').value = '4';
    q('#tl-preset').value = '600x600';
    q('#tl-tile-length').value = '600';
    q('#tl-tile-width').value = '600';
    q('#tl-waste').value = '10';
    q('#tl-box').value = '4';
    q('#tl-box-price').value = '1200';
    q('#tl-currency').value = 'USD';
    q('#tl-adhesive').value = '4';
    q('#tl-adhesive-bag').value = '20';
    q('#tl-adhesive-price').value = '500';
    q('#tl-grout').value = '0.5';
    q('#tl-grout-bag').value = '5';
    q('#tl-grout-price').value = '250';
    q('#tl-labour').value = '25';
    actionStatus.textContent = '';
    runAll();
  });

  runAll();
}
