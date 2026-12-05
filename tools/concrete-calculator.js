/*
 * Concrete Calculator — 100% client-side.
 * Estimates concrete volume, bags, weight, rebar and cost for slabs, footings,
 * round and square columns, and stairs. Works in imperial (feet/inches) and
 * metric (metres/centimetres) units. Nothing is uploaded and no account is
 * needed: every number is calculated locally in the browser.
 */

const cardStyle =
  'background:var(--surface);border:1px solid var(--border-outer);border-radius:16px;padding:16px;min-width:0;';
const inputStyle =
  'width:100%;padding:12px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:1.02rem;box-sizing:border-box;font-family:inherit;';
const chipStyle =
  'display:inline-flex;align-items:center;gap:6px;padding:8px 13px;border-radius:999px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.8rem;font-weight:700;cursor:pointer;';

const DENSITY_LB_FT3 = 150;
const DENSITY_KG_M3 = 2400;
const REBAR_LB_FT = { '#3': 0.376, '#4': 0.668, '#5': 1.043 };
const REBAR_KG_M = { '#3': 0.56, '#4': 0.994, '#5': 1.552 };

const SHAPES = [
  { id: 'slab', label: 'Slab / patio', icon: '▭', fields: ['length', 'width', 'thickness'] },
  { id: 'footing', label: 'Footing / strip', icon: '═', fields: ['length', 'widthIn', 'depth', 'qty'] },
  { id: 'round', label: 'Round column', icon: '◯', fields: ['diameter', 'height', 'qty'] },
  { id: 'square', label: 'Square column', icon: '□', fields: ['side', 'height', 'qty'] },
  { id: 'stairs', label: 'Stairs', icon: '🪜', fields: ['steps', 'rise', 'run', 'width'] }
];

const FIELD_DEFS = {
  length: { label: 'Length', kind: 'length', def: 10 },
  width: { label: 'Width', kind: 'length', def: 10 },
  widthIn: { label: 'Width', kind: 'small', def: 16 },
  thickness: { label: 'Thickness', kind: 'small', def: 4 },
  depth: { label: 'Depth', kind: 'small', def: 8 },
  diameter: { label: 'Diameter', kind: 'small', def: 12 },
  side: { label: 'Side width', kind: 'small', def: 12 },
  height: { label: 'Height', kind: 'length', def: 4 },
  steps: { label: 'Number of steps', kind: 'count', def: 4 },
  rise: { label: 'Rise per step', kind: 'small', def: 7 },
  run: { label: 'Run per step', kind: 'small', def: 11 },
  qty: { label: 'How many', kind: 'count', def: 1 }
};

const UNIT_SETS = {
  imperial: {
    length: 'ft',
    small: 'in',
    volume: 'yd³',
    volumeSmall: 'ft³',
    weight: 'lb',
    spacing: 'in',
    rebarUnit: 'ft',
    rebarWeight: 'lb',
    bagUnit: 'lb',
    bagOptions: [
      { value: '80', label: '80 lb bag', yield: 0.6 },
      { value: '60', label: '60 lb bag', yield: 0.45 },
      { value: '40', label: '40 lb bag', yield: 0.3 }
    ],
    readyMixUnit: 'yd³',
    readyMixPrice: 175,
    smallDivisor: 12,
    volumeToDisplay: 27,
    density: DENSITY_LB_FT3,
    rebarTable: REBAR_LB_FT,
    spacingDivisor: 12,
    rebarLengthFactor: 1
  },
  metric: {
    length: 'm',
    small: 'cm',
    volume: 'm³',
    volumeSmall: 'm³',
    weight: 'kg',
    spacing: 'cm',
    rebarUnit: 'm',
    rebarWeight: 'kg',
    bagUnit: 'kg',
    bagOptions: [
      { value: '40', label: '40 kg bag', yield: 0.0176 },
      { value: '25', label: '25 kg bag', yield: 0.011 },
      { value: '20', label: '20 kg bag', yield: 0.0088 }
    ],
    readyMixUnit: 'm³',
    readyMixPrice: 135,
    smallDivisor: 100,
    volumeToDisplay: 1,
    density: DENSITY_KG_M3,
    rebarTable: REBAR_KG_M,
    spacingDivisor: 100,
    rebarLengthFactor: 1
  }
};

function toNumber(value) {
  const cleaned = String(value).replace(/,/g, '').replace(/[^\d.-]/g, '').trim();
  if (cleaned === '' || cleaned === '-' || cleaned === '.') return NaN;
  return Number(cleaned);
}

function fmt(value, digits = 2) {
  if (!Number.isFinite(value)) return '—';
  return value.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function money(value) {
  if (!Number.isFinite(value)) return '—';
  return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// Pure calculation engine, also exported for the automated test harness.
export function calculateConcrete(input) {
  const unitKey = input.units === 'metric' ? 'metric' : 'imperial';
  const u = UNIT_SETS[unitKey];
  const shape = SHAPES.find((s) => s.id === input.shape) || SHAPES[0];
  const values = {};
  shape.fields.forEach((key) => {
    const parsed = toNumber(input.values?.[key]);
    values[key] = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  });

  const small = (key) => values[key] / u.smallDivisor;
  let rawVolume = 0;
  let formula = '';

  if (shape.id === 'slab') {
    rawVolume = values.length * values.width * small('thickness');
    formula = `${fmt(values.length, 2)} ${u.length} × ${fmt(values.width, 2)} ${u.length} × ${fmt(small('thickness'), 2)} ${u.length}`;
  } else if (shape.id === 'footing') {
    rawVolume = values.length * small('widthIn') * small('depth') * values.qty;
    formula = `${fmt(values.length, 2)} × ${fmt(small('widthIn'), 2)} × ${fmt(small('depth'), 2)} ${u.length} × ${values.qty} footing${values.qty === 1 ? '' : 's'}`;
  } else if (shape.id === 'round') {
    const radius = small('diameter') / 2;
    rawVolume = Math.PI * radius * radius * values.height * values.qty;
    formula = `π × (${fmt(small('diameter'), 2)} ÷ 2)² × ${fmt(values.height, 2)} ${u.length} × ${values.qty}`;
  } else if (shape.id === 'square') {
    const side = small('side');
    rawVolume = side * side * values.height * values.qty;
    formula = `${fmt(side, 2)} × ${fmt(side, 2)} × ${fmt(values.height, 2)} ${u.length} × ${values.qty}`;
  } else if (shape.id === 'stairs') {
    rawVolume = values.steps * 0.5 * small('rise') * small('run') * values.width;
    formula = `${values.steps} steps × ½ × ${fmt(small('rise'), 2)} × ${fmt(small('run'), 2)} × ${fmt(values.width, 2)} ${u.length}`;
  }

  const wastePct = Number.isFinite(toNumber(input.waste)) ? Math.max(0, toNumber(input.waste)) : 0;
  const volume = rawVolume * (1 + wastePct / 100);
  const volumeDisplay = volume / u.volumeToDisplay;
  const yieldPerBag = Number(input.bagYield) > 0 ? Number(input.bagYield) : u.bagOptions[0].yield;
  const bags = Math.ceil(volume / yieldPerBag);
  const bagPrice = Number.isFinite(toNumber(input.bagPrice)) ? Math.max(0, toNumber(input.bagPrice)) : 0;
  const bagCost = bags * bagPrice;
  const readyMixPrice = Number.isFinite(toNumber(input.readyMixPrice)) ? Math.max(0, toNumber(input.readyMixPrice)) : 0;
  const readyMixCost = volumeDisplay * readyMixPrice;
  const weight = volume * u.density;
  const truckloads = unitKey === 'imperial' ? volumeDisplay / 10 : volumeDisplay / 7.6;

  let rebar = null;
  if ((shape.id === 'slab' || shape.id === 'footing') && values.length > 0) {
    const spacing = toNumber(input.rebarSpacing);
    const spacingValue = Number.isFinite(spacing) && spacing > 0 ? spacing : 12;
    const spacingLen = spacingValue / u.spacingDivisor;
    const crossWidth = shape.id === 'footing' ? small('widthIn') : values.width;
    if (crossWidth > 0) {
      const alongLength = Math.ceil(crossWidth / spacingLen) + 1;
      const alongWidth = Math.ceil(values.length / spacingLen) + 1;
      const rows = shape.id === 'footing' ? values.qty : 1;
      const totalLength = (alongLength * values.length + alongWidth * crossWidth) * rows;
      const size = REBAR_LB_FT[input.rebarSize] ? input.rebarSize : '#4';
      const perLength = u.rebarTable[size];
      rebar = {
        size,
        spacing: spacingValue,
        alongLength,
        alongWidth,
        totalLength,
        weight: totalLength * perLength
      };
    }
  }

  return {
    shape: shape.id,
    units: unitKey,
    unitSet: u,
    values,
    rawVolume,
    volume,
    volumeDisplay,
    formula,
    wastePct,
    bags,
    bagYield: yieldPerBag,
    bagPrice,
    bagCost,
    readyMixPrice,
    readyMixCost,
    weight,
    truckloads,
    rebar
  };
}

function fieldLabel(key, kind, unitSet) {
  const unit = kind === 'length' ? unitSet.length : kind === 'small' ? unitSet.small : '';
  return unit ? `${FIELD_DEFS[key].label} (${unit})` : FIELD_DEFS[key].label;
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">

      <section style="${cardStyle}">
        <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;">🧱 Concrete Calculator</h3>
          <div style="display:flex;gap:6px;background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:4px;">
            <button type="button" id="cnc-units-imperial" class="cnc-units" style="${chipStyle}border:none;background:linear-gradient(135deg,var(--cat-color,#6366f1),var(--cat-color-2,#ec4899));color:#fff;">Feet / inches</button>
            <button type="button" id="cnc-units-metric" class="cnc-units" style="${chipStyle}border:none;background:transparent;">Metres / cm</button>
          </div>
        </div>

        <div id="cnc-shapes" role="tablist" aria-label="Concrete shape" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;">
          ${SHAPES.map((s, i) => `<button type="button" role="tab" class="cnc-shape" data-shape="${s.id}" aria-selected="${i === 0}" style="${chipStyle}${i === 0 ? 'background:linear-gradient(135deg,var(--cat-color,#6366f1),var(--cat-color-2,#ec4899));color:#fff;border-color:transparent;' : ''}">${s.icon} ${s.label}</button>`).join('')}
        </div>

        <div id="cnc-fields" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;"></div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-top:12px;">
          <label style="font-size:0.78rem;font-weight:700;color:var(--muted);">Waste / overage (%)
            <input id="cnc-waste" type="number" min="0" max="50" step="1" value="10" inputmode="decimal" style="${inputStyle}margin-top:4px;" />
          </label>
          <label style="font-size:0.78rem;font-weight:700;color:var(--muted);">Bag size
            <select id="cnc-bag" style="${inputStyle}margin-top:4px;"></select>
          </label>
          <label style="font-size:0.78rem;font-weight:700;color:var(--muted);">Price per bag ($)
            <input id="cnc-bag-price" type="number" min="0" step="0.01" value="6" inputmode="decimal" style="${inputStyle}margin-top:4px;" />
          </label>
          <label style="font-size:0.78rem;font-weight:700;color:var(--muted);">Ready-mix price per <span class="cnc-rm-unit">yd³</span> ($)
            <input id="cnc-rm-price" type="number" min="0" step="1" value="175" inputmode="decimal" style="${inputStyle}margin-top:4px;" />
          </label>
        </div>
      </section>

      <section id="cnc-result-card" style="${cardStyle}">
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;">
          <div>
            <div style="font-size:0.76rem;font-weight:800;letter-spacing:0.8px;text-transform:uppercase;color:var(--muted);">Concrete needed</div>
            <div id="cnc-res-volume" style="font-size:clamp(2rem,8vw,2.8rem);font-weight:900;line-height:1.15;color:var(--cat-color,#6366f1);">—</div>
            <div id="cnc-res-sub" style="font-size:0.84rem;color:var(--muted);margin-top:2px;">—</div>
          </div>
          <button type="button" id="cnc-copy" style="${chipStyle}">📋 Copy results</button>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-top:14px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:12px;text-align:center;">
            <div style="font-size:0.7rem;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;">Bags needed</div>
            <div id="cnc-res-bags" style="font-size:1.45rem;font-weight:900;">—</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:12px;text-align:center;">
            <div style="font-size:0.7rem;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;">Bag cost</div>
            <div id="cnc-res-bagcost" style="font-size:1.45rem;font-weight:900;">—</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:12px;text-align:center;">
            <div style="font-size:0.7rem;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;">Ready-mix cost</div>
            <div id="cnc-res-rmcost" style="font-size:1.45rem;font-weight:900;">—</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:12px;text-align:center;">
            <div style="font-size:0.7rem;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.6px;">Weight</div>
            <div id="cnc-res-weight" style="font-size:1.45rem;font-weight:900;">—</div>
          </div>
        </div>

        <div id="cnc-rebar-box" style="margin-top:12px;border:1px dashed var(--border-outer);border-radius:12px;padding:12px 14px;background:color-mix(in srgb, var(--cat-color,#6366f1) 5%, transparent);">
          <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;">
            <label style="flex:1 1 140px;font-size:0.78rem;font-weight:700;color:var(--muted);">Rebar spacing (<span class="cnc-spacing-unit">in</span>)
              <input id="cnc-rebar-spacing" type="number" min="4" step="1" value="12" inputmode="decimal" style="${inputStyle}margin-top:4px;" />
            </label>
            <label style="flex:1 1 120px;font-size:0.78rem;font-weight:700;color:var(--muted);">Rebar size
              <select id="cnc-rebar-size" style="${inputStyle}margin-top:4px;">
                <option value="#3">#3 (3/8 in)</option>
                <option value="#4" selected>#4 (1/2 in)</option>
                <option value="#5">#5 (5/8 in)</option>
              </select>
            </label>
            <div style="flex:2 1 220px;font-size:0.82rem;line-height:1.5;color:var(--muted);">
              <strong id="cnc-rebar-count" style="color:var(--text);">—</strong>
              <span id="cnc-rebar-weight"></span>
            </div>
          </div>
        </div>

        <p id="cnc-status" role="status" aria-live="polite" style="margin:10px 0 0;font-size:0.78rem;color:var(--muted);min-height:1.1em;"></p>
      </section>

      <section style="${cardStyle}">
        <h4 style="margin:0 0 10px;font-size:0.95rem;">📋 Full breakdown</h4>
        <div id="cnc-breakdown" style="display:grid;gap:0;font-size:0.86rem;"></div>
      </section>

      <section style="${cardStyle}">
        <h4 style="margin:0 0 8px;font-size:0.95rem;">🧮 How it is calculated</h4>
        <div id="cnc-steps" style="display:grid;gap:6px;font-size:0.85rem;line-height:1.6;color:var(--muted);"></div>
      </section>

      <section style="${cardStyle}">
        <h4 style="margin:0 0 6px;font-size:0.95rem;">⚡ Quick examples</h4>
        <p style="margin:0 0 10px;font-size:0.8rem;color:var(--muted);">Tap a preset to load it.</p>
        <div id="cnc-examples" style="display:flex;flex-wrap:wrap;gap:8px;"></div>
      </section>

      <section style="${cardStyle}">
        <h4 style="margin:0 0 8px;font-size:0.95rem;">💡 Bag yield reference</h4>
        <div id="cnc-bag-table" style="display:grid;gap:0;font-size:0.84rem;"></div>
        <p style="margin:8px 0 0;font-size:0.76rem;color:var(--muted);line-height:1.5;">Yields are typical for pre-mixed concrete. Always buy 5–10% extra and check the bag label, because yield varies by brand and mix.</p>
      </section>

      <div style="display:flex;flex-wrap:wrap;gap:6px;">
        <span class="badge-local">No upload</span>
        <span class="badge-local">Works offline</span>
        <span class="badge-local">US + metric</span>
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector(`#${id}`);
  const fieldsBox = $('cnc-fields');
  const shapesBox = $('cnc-shapes');
  const bagSelect = $('cnc-bag');
  const wasteInput = $('cnc-waste');
  const bagPrice = $('cnc-bag-price');
  const rmPrice = $('cnc-rm-price');
  const rebarSpacing = $('cnc-rebar-spacing');
  const rebarSize = $('cnc-rebar-size');
  const status = $('cnc-status');

  let units = 'imperial';
  let shape = 'slab';
  let lastText = '';
  const fieldValues = {
    slab: { length: 10, width: 10, thickness: 4 },
    footing: { length: 20, widthIn: 16, depth: 8, qty: 1 },
    round: { diameter: 12, height: 4, qty: 1 },
    square: { side: 12, height: 4, qty: 1 },
    stairs: { steps: 4, rise: 7, run: 11, width: 3 }
  };

  const currentUnitSet = () => UNIT_SETS[units];

  const readFields = () => {
    const values = {};
    SHAPES.find((s) => s.id === shape).fields.forEach((key) => {
      const input = container.querySelector(`#cnc-${key}`);
      values[key] = input ? input.value : fieldValues[shape][key];
    });
    return values;
  };

  const saveFields = () => {
    if (!shape) return;
    const values = readFields();
    fieldValues[shape] = { ...fieldValues[shape], ...values };
  };

  const renderFields = () => {
    const u = currentUnitSet();
    const def = SHAPES.find((s) => s.id === shape);
    fieldsBox.innerHTML = def.fields.map((key) => {
      const meta = FIELD_DEFS[key];
      const value = fieldValues[shape][key];
      const step = meta.kind === 'count' ? '1' : '0.25';
      return `<label style="font-size:0.78rem;font-weight:700;color:var(--muted);">${fieldLabel(key, meta.kind, u)}
        <input id="cnc-${key}" type="number" min="0" step="${step}" value="${value}" inputmode="decimal" style="${inputStyle}margin-top:4px;" />
      </label>`;
    }).join('');
    fieldsBox.querySelectorAll('input').forEach((input) => {
      input.addEventListener('input', () => {
        saveFields();
        update();
      });
    });
  };

  const renderBags = () => {
    const u = currentUnitSet();
    const previous = bagSelect.value;
    bagSelect.innerHTML = u.bagOptions.map((option) => `<option value="${option.value}" data-yield="${option.yield}">${option.label}</option>`).join('');
    const match = u.bagOptions.find((option) => option.value === previous);
    bagSelect.value = match ? match.value : u.bagOptions[0].value;
    container.querySelectorAll('.cnc-rm-unit').forEach((el) => { el.textContent = u.readyMixUnit; });
    container.querySelectorAll('.cnc-spacing-unit').forEach((el) => { el.textContent = u.spacing; });
    rebarSpacing.value = units === 'metric' ? '30' : '12';
    rmPrice.value = String(u.readyMixPrice);
  };

  const breakdownRow = (label, value, strong) => `
    <div style="display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-bottom:1px solid var(--border-outer);min-width:0;">
      <span style="color:var(--muted);${strong ? 'font-weight:800;color:var(--text);' : ''}">${label}</span>
      <span style="font-weight:${strong ? '900' : '700'};text-align:right;overflow-wrap:anywhere;">${value}</span>
    </div>`;

  const update = () => {
    const u = currentUnitSet();
    const bagOption = u.bagOptions.find((option) => option.value === bagSelect.value) || u.bagOptions[0];
    const result = calculateConcrete({
      units,
      shape,
      values: readFields(),
      waste: wasteInput.value,
      bagYield: bagOption.yield,
      bagPrice: bagPrice.value,
      readyMixPrice: rmPrice.value,
      rebarSpacing: rebarSpacing.value,
      rebarSize: rebarSize.value
    });

    const volumeText = `${fmt(result.volumeDisplay, 2)} ${u.volume}`;
    $('cnc-res-volume').textContent = volumeText;
    $('cnc-res-sub').textContent = `${bagOption.label} · includes ${fmt(result.wastePct, 0)}% waste`;
    $('cnc-res-bags').textContent = `${fmt(result.bags, 0)} bags`;
    $('cnc-res-bagcost').textContent = money(result.bagCost);
    $('cnc-res-rmcost').textContent = money(result.readyMixCost);
    $('cnc-res-weight').textContent = `${fmt(result.weight, 0)} ${u.weight}`;

    const cubicFeet = result.volume;
    const cubicMetres = units === 'imperial' ? result.volume * 0.0283168 : result.volume;
    const cubicYards = units === 'imperial' ? result.volume / 27 : result.volume / 0.764555;

    $('cnc-breakdown').innerHTML = [
      breakdownRow('Shape', SHAPES.find((s) => s.id === shape).label),
      breakdownRow('Volume before waste', `${fmt(result.rawVolume / u.volumeToDisplay, 2)} ${u.volume}`),
      breakdownRow('Waste added', `${fmt(result.wastePct, 0)}%`),
      breakdownRow('Total volume', volumeText, true),
      breakdownRow('Volume in ft³', `${fmt(cubicFeet, 2)} ft³`),
      breakdownRow('Volume in m³', `${fmt(cubicMetres, 3)} m³`),
      breakdownRow('Volume in yd³', `${fmt(cubicYards, 2)} yd³`),
      breakdownRow('Bags needed', `${fmt(result.bags, 0)} × ${bagOption.label}`, true),
      breakdownRow('Bag cost', money(result.bagCost)),
      breakdownRow(`Ready-mix estimate (${fmt(result.truckloads, 1)} truckload${result.truckloads >= 1.05 ? 's' : ''})`, money(result.readyMixCost)),
      breakdownRow('Estimated weight', `${fmt(result.weight, 0)} ${u.weight}`)
    ].join('');

    $('cnc-steps').innerHTML = `
      <div><strong style="color:var(--text);">1. Volume:</strong> ${result.formula} = ${fmt(result.rawVolume, 2)} ${units === 'imperial' ? 'ft³' : 'm³'}</div>
      <div><strong style="color:var(--text);">2. Waste:</strong> ${fmt(result.rawVolume, 2)} × ${(1 + result.wastePct / 100).toFixed(2)} = ${fmt(result.volume, 2)} ${units === 'imperial' ? 'ft³' : 'm³'}</div>
      <div><strong style="color:var(--text);">3. Bags:</strong> ${fmt(result.volume, 2)} ÷ ${result.bagYield} per bag = ${fmt(result.bags, 0)} bags (always rounded up)</div>
      <div><strong style="color:var(--text);">4. Weight:</strong> ${fmt(result.volume, 2)} × ${u.density} = ${fmt(result.weight, 0)} ${u.weight}</div>
      <div><strong style="color:var(--text);">5. Cost:</strong> compare ${fmt(result.bags, 0)} bags at ${money(result.bagPrice)} each with ${fmt(result.volumeDisplay, 2)} ${u.readyMixUnit} of ready-mix at ${money(result.readyMixPrice)} per ${u.readyMixUnit}.</div>
    `;

    const rebarBox = $('cnc-rebar-box');
    if (result.rebar) {
      rebarBox.style.display = '';
      $('cnc-rebar-count').textContent = `${result.rebar.alongLength} bars one way + ${result.rebar.alongWidth} bars the other way (${result.rebar.size} at ${fmt(result.rebar.spacing, 0)} ${u.spacing})`;
      $('cnc-rebar-weight').textContent = ` · about ${fmt(result.rebar.totalLength, 0)} ${u.rebarUnit} of rebar, ${fmt(result.rebar.weight, 0)} ${u.rebarWeight}.`;
    } else {
      rebarBox.style.display = 'none';
    }

    $('cnc-bag-table').innerHTML = u.bagOptions.map((option) => breakdownRow(
      option.label,
      `${fmt(result.volume / option.yield, 0)} bags for this pour`
    )).join('');

    lastText = [
      `Concrete needed: ${volumeText}`,
      `Bags: ${fmt(result.bags, 0)} × ${bagOption.label} = ${money(result.bagCost)}`,
      `Ready-mix: ${fmt(result.volumeDisplay, 2)} ${u.readyMixUnit} ≈ ${money(result.readyMixCost)}`,
      `Weight: ${fmt(result.weight, 0)} ${u.weight}`,
      result.rebar ? `Rebar: ${fmt(result.rebar.totalLength, 0)} ${u.rebarUnit}` : ''
    ].filter(Boolean).join('\n');

    status.textContent = result.bags > 0
      ? `Based on ${bagOption.label} yield of ${result.bagYield} ${units === 'imperial' ? 'ft³' : 'm³'}. Prices are estimates you can edit.`
      : 'Enter the dimensions above to see the estimate.';
  };

  const setShape = (next) => {
    saveFields();
    shape = next;
    shapesBox.querySelectorAll('.cnc-shape').forEach((btn) => {
      const active = btn.dataset.shape === shape;
      btn.setAttribute('aria-selected', String(active));
      btn.style.background = active
        ? 'linear-gradient(135deg,var(--cat-color,#6366f1),var(--cat-color-2,#ec4899))'
        : 'var(--bg)';
      btn.style.color = active ? '#fff' : 'var(--text)';
      btn.style.borderColor = active ? 'transparent' : 'var(--border-outer)';
    });
    renderFields();
    update();
  };

  const setUnits = (next) => {
    if (units === next) return;
    saveFields();
    const convert = (value, kind) => {
      if (kind === 'count') return value;
      return next === 'metric' ? value / (kind === 'small' ? 12 : 3.28084) : value * (kind === 'small' ? 12 : 3.28084);
    };
    Object.keys(fieldValues).forEach((shapeId) => {
      const def = SHAPES.find((s) => s.id === shapeId);
      def.fields.forEach((key) => {
        const kind = FIELD_DEFS[key].kind;
        fieldValues[shapeId][key] = Math.round(convert(fieldValues[shapeId][key], kind) * 100) / 100;
      });
    });
    units = next;
    $('cnc-units-imperial').style.background = units === 'imperial' ? 'linear-gradient(135deg,var(--cat-color,#6366f1),var(--cat-color-2,#ec4899))' : 'transparent';
    $('cnc-units-imperial').style.color = units === 'imperial' ? '#fff' : 'var(--text)';
    $('cnc-units-metric').style.background = units === 'metric' ? 'linear-gradient(135deg,var(--cat-color,#6366f1),var(--cat-color-2,#ec4899))' : 'transparent';
    $('cnc-units-metric').style.color = units === 'metric' ? '#fff' : 'var(--text)';
    renderBags();
    renderFields();
    update();
  };

  const EXAMPLES = [
    { label: '10×10 ft patio, 4 in', units: 'imperial', shape: 'slab', values: { length: 10, width: 10, thickness: 4 } },
    { label: '20×20 ft driveway, 5 in', units: 'imperial', shape: 'slab', values: { length: 20, width: 20, thickness: 5 } },
    { label: '24 ft footing, 16 in wide', units: 'imperial', shape: 'footing', values: { length: 24, widthIn: 16, depth: 12, qty: 1 } },
    { label: '12 in sonotube, 4 ft tall', units: 'imperial', shape: 'round', values: { diameter: 12, height: 4, qty: 1 } },
    { label: '4-step porch stairs', units: 'imperial', shape: 'stairs', values: { steps: 4, rise: 7, run: 11, width: 3 } },
    { label: '3×3 m slab, 10 cm', units: 'metric', shape: 'slab', values: { length: 3, width: 3, thickness: 10 } }
  ];

  const applyExample = (example) => {
    if (example.units !== units) setUnits(example.units);
    fieldValues[example.shape] = { ...example.values };
    setShape(example.shape);
    status.textContent = `Loaded example: ${example.label}.`;
  };

  $('cnc-copy').addEventListener('click', () => {
    if (!lastText) return;
    navigator.clipboard?.writeText(lastText).then(() => {
      const btn = $('cnc-copy');
      btn.textContent = '✅ Copied!';
      setTimeout(() => { btn.textContent = '📋 Copy results'; }, 1400);
    }).catch(() => {});
  });

  shapesBox.querySelectorAll('.cnc-shape').forEach((btn) => {
    btn.addEventListener('click', () => setShape(btn.dataset.shape));
  });
  $('cnc-units-imperial').addEventListener('click', () => setUnits('imperial'));
  $('cnc-units-metric').addEventListener('click', () => setUnits('metric'));

  [wasteInput, bagPrice, rmPrice, rebarSpacing].forEach((input) => input.addEventListener('input', update));
  bagSelect.addEventListener('change', update);
  rebarSize.addEventListener('change', update);

  $('cnc-examples').innerHTML = EXAMPLES.map((example, index) =>
    `<button type="button" class="cnc-example" data-example="${index}" style="${chipStyle}">${example.label}</button>`
  ).join('');
  container.querySelectorAll('.cnc-example').forEach((btn) => {
    btn.addEventListener('click', () => {
      const example = EXAMPLES[Number(btn.dataset.example)];
      if (example) applyExample(example);
    });
  });

  renderBags();
  renderFields();
  update();
}

// Exposed for the automated test harness (not used by the app UI).
export const __concreteTest = { calculateConcrete, UNIT_SETS, SHAPES };
