/*
 * Fraction to Decimal & Inch-to-MM converter — 100% client-side.
 * Reads fractions (3/8), mixed numbers (1 1/2), decimals, unicode fractions (½),
 * millimeters / centimeters / meters and tape-measure feet+inch notation
 * (2' 3 1/2"). Every calculation runs locally; nothing is uploaded or stored.
 */

const UNICODE_FRACTIONS = {
  '½': [1, 2], '⅓': [1, 3], '⅔': [2, 3], '¼': [1, 4], '¾': [3, 4],
  '⅕': [1, 5], '⅖': [2, 5], '⅗': [3, 5], '⅘': [4, 5],
  '⅙': [1, 6], '⅚': [5, 6], '⅛': [1, 8], '⅜': [3, 8], '⅝': [5, 8], '⅞': [7, 8]
};

const MM_PER_INCH = 25.4;
const PRECISIONS = [2, 4, 8, 16, 32, 64];
const EXAMPLE_VALUES = ['3/8', '1 1/2', '12.7 mm', '0.75', '2\' 3 1/2"'];

const inputStyle =
  'width:100%;padding:10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

const gcd = (a, b) => (b ? gcd(b, a % b) : a);

const trimZeros = (value, digits) => {
  // Nudge float noise (0.375 * 25.4 = 9.524999999999999) so rounding is honest.
  const stable = value + Math.sign(value) * Math.abs(value) * Number.EPSILON * 4;
  const text = stable.toFixed(digits);
  return text.includes('.') ? text.replace(/\.?0+$/, '') : text;
};

// Turns "3/8", "1 1/2", "-3/8" or "0.375" into a plain number.
const parsePiece = (text) => {
  let body = text.trim();
  if (!body) return null;

  let sign = 1;
  if (body.startsWith('-') || body.startsWith('+')) {
    if (body[0] === '-') sign = -1;
    body = body.slice(1).trim();
  }

  let match = body.match(/^(\d+(?:\.\d+)?)\s+(\d+)\s*\/\s*(\d+)$/);
  if (match) {
    const denominator = Number(match[3]);
    if (!denominator) return { error: 'The bottom number of a fraction cannot be zero.' };
    return { value: sign * (Number(match[1]) + Number(match[2]) / denominator) };
  }

  match = body.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (match) {
    const denominator = Number(match[2]);
    if (!denominator) return { error: 'The bottom number of a fraction cannot be zero.' };
    return { value: sign * (Number(match[1]) / denominator) };
  }

  match = body.match(/^(?:\d+\.?\d*|\.\d+)$/);
  if (match) return { value: sign * Number(match[0]) };

  return null;
};

const UNIT_PATTERN =
  /(-?\d+(?:\.\d+)?)\s*(mm|millimet(?:er|re)s?|cm|centimet(?:er|re)s?|met(?:er|re)s?|m)\b/;

// Returns { inches } or { error }. Unit-less values are treated as inches,
// which matches how US tape measures and lumber sizes are written.
const parseLength = (input) => {
  const original = String(input ?? '').trim();
  if (!original) return { error: 'Enter a fraction, decimal, mm or feet value.' };

  let text = original
    .toLowerCase()
    .replace(/,/g, '')
    .replace(/[−–—]/g, '-')
    .replace(/[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]/g, (char) => {
      const [n, d] = UNICODE_FRACTIONS[char];
      return ` ${n}/${d} `;
    })
    .replace(/\s+/g, ' ')
    .trim();

  let inches = 0;
  let matched = false;

  // Feet first, so 2' 3 1/2" keeps its inch remainder.
  const foot = text.match(/(-?\d+(?:\.\d+)?)\s*(?:'|′|feet|foot|ft)/);
  if (foot) {
    inches += Number(foot[1]) * 12;
    text = text.replace(foot[0], ' ').replace(/\s+/g, ' ').trim();
    matched = true;
  }

  let metric = text.match(UNIT_PATTERN);
  let guard = 0;
  while (metric && guard < 4) {
    guard += 1;
    const amount = Number(metric[1]);
    const unit = metric[2];
    let factor = 1 / MM_PER_INCH;
    if (unit.startsWith('cm') || unit.startsWith('centim')) factor = 1 / 2.54;
    else if (unit === 'm' || unit.startsWith('met')) factor = 1000 / MM_PER_INCH;
    inches += amount * factor;
    text = text.replace(metric[0], ' ').replace(/\s+/g, ' ').trim();
    matched = true;
    metric = text.match(UNIT_PATTERN);
  }

  if (text) {
    const cleaned = text
      .replace(/["″]/g, ' ')
      .replace(/(\d)\s*(?:inches|inch|in)\b/g, '$1 ')
      .replace(/\s+/g, ' ')
      .trim();

    if (cleaned) {
      const piece = parsePiece(cleaned);
      if (piece && piece.error) return piece;
      if (!piece) {
        return {
          error: `Could not read "${original}". Try 3/8, 1 1/2, 12.7 mm or 2' 3 1/2".`
        };
      }
      inches += piece.value;
      matched = true;
    }
  }

  if (!matched) {
    return { error: `Could not read "${original}". Try 3/8, 1 1/2, 12.7 mm or 2' 3 1/2".` };
  }
  if (!Number.isFinite(inches)) return { error: 'That value is too large to convert.' };
  return { inches };
};

// ticks = how many 1/denominator slices are in the measurement.
const formatTicks = (ticks, denominator) => {
  const whole = Math.floor(ticks / denominator);
  const remainder = ticks % denominator;
  if (!remainder) return `${whole}"`;
  const divisor = gcd(remainder, denominator);
  const fraction = `${remainder / divisor}/${denominator / divisor}`;
  return `${whole ? `${whole} ` : ''}${fraction}"`;
};

const fractionAt = (inches, denominator) => {
  const sign = inches < 0 ? '-' : '';
  const ticks = Math.round(Math.abs(inches) * denominator);
  return sign + formatTicks(ticks, denominator);
};

const feetInchesAt = (inches, denominator) => {
  const sign = inches < 0 ? '-' : '';
  const ticksPerFoot = denominator * 12;
  const ticks = Math.round(Math.abs(inches) * denominator);
  const feet = Math.floor(ticks / ticksPerFoot);
  const remainder = ticks % ticksPerFoot;
  return `${sign}${feet}′ ${formatTicks(remainder, denominator)}`;
};

const copyText = async (text) => {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to the legacy path
  }

  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
};

const FRACTION_REFERENCE = [1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 64]
  .map((ticks) => ({ ticks, inches: ticks / 64 }));
const METRIC_REFERENCE = [1, 2, 3, 5, 6, 8, 10, 12, 12.7, 16, 19, 20, 25, 25.4];

// US Standard Gauge thickness for sheet steel (inches). Used by fabricators to
// cross-check a decimal callout against the gauge number stamped on the sheet.
const STEEL_GAUGE = {
  3: 0.2391, 4: 0.2242, 5: 0.2092, 6: 0.1943, 7: 0.1793, 8: 0.1644,
  9: 0.1495, 10: 0.1345, 11: 0.1196, 12: 0.1046, 13: 0.0897, 14: 0.0747,
  15: 0.0673, 16: 0.0598, 17: 0.0538, 18: 0.0478, 19: 0.0418, 20: 0.0359,
  21: 0.0329, 22: 0.0299, 23: 0.0269, 24: 0.0239, 25: 0.0209, 26: 0.0179,
  27: 0.0164, 28: 0.0149, 29: 0.0135, 30: 0.0120, 31: 0.0105, 32: 0.0097,
  33: 0.0090, 34: 0.0082, 35: 0.0075, 36: 0.0067
};

/* ---------- Reverse lookup: decimal / mm → nearest standard fraction ---------- */

// Returns the closest fraction at the chosen tick size plus the exact error.
const nearestFraction = (inches, denominator) => {
  const ticks = Math.round(inches * denominator);
  const snapped = ticks / denominator;
  return {
    ticks,
    inches: snapped,
    fraction: fractionAt(inches, denominator),
    errorIn: inches - snapped,
    errorMm: (inches - snapped) * MM_PER_INCH
  };
};

/* ---------- Drill size cross-reference ---------- */

const FRACTIONAL_DRILLS = [];
for (let ticks = 1; ticks < 64; ticks += 1) {
  const divisor = gcd(ticks, 64);
  FRACTIONAL_DRILLS.push({ label: `${ticks / divisor}/${64 / divisor}`, inches: ticks / 64, series: 'Fractional' });
}

const NUMBER_DRILLS = {
  1: 0.228, 2: 0.221, 3: 0.213, 4: 0.209, 5: 0.2055, 6: 0.204, 7: 0.201, 8: 0.199,
  9: 0.196, 10: 0.1935, 11: 0.191, 12: 0.189, 13: 0.185, 14: 0.182, 15: 0.18, 16: 0.177,
  17: 0.173, 18: 0.1695, 19: 0.166, 20: 0.161, 21: 0.159, 22: 0.157, 23: 0.154, 24: 0.152,
  25: 0.1495, 26: 0.147, 27: 0.144, 28: 0.1405, 29: 0.136, 30: 0.1285, 31: 0.12, 32: 0.116,
  33: 0.113, 34: 0.111, 35: 0.11, 36: 0.1065, 37: 0.104, 38: 0.1015, 39: 0.0995, 40: 0.098,
  41: 0.096, 42: 0.0935, 43: 0.089, 44: 0.086, 45: 0.082, 46: 0.081, 47: 0.0785, 48: 0.076,
  49: 0.073, 50: 0.07, 51: 0.067, 52: 0.0635, 53: 0.0595, 54: 0.055, 55: 0.052, 56: 0.0465,
  57: 0.043, 58: 0.042, 59: 0.041, 60: 0.04, 61: 0.039, 62: 0.038, 63: 0.037, 64: 0.036,
  65: 0.035, 66: 0.033, 67: 0.032, 68: 0.031, 69: 0.0292, 70: 0.028, 71: 0.026, 72: 0.025,
  73: 0.024, 74: 0.0225, 75: 0.021, 76: 0.02, 77: 0.018, 78: 0.016, 79: 0.0145, 80: 0.0135
};

const LETTER_DRILLS = {
  A: 0.234, B: 0.238, C: 0.242, D: 0.246, E: 0.25, F: 0.257, G: 0.261, H: 0.266,
  I: 0.272, J: 0.277, K: 0.281, L: 0.29, M: 0.295, N: 0.302, O: 0.316, P: 0.323,
  Q: 0.332, R: 0.339, S: 0.348, T: 0.358, U: 0.368, V: 0.377, W: 0.386, X: 0.397,
  Y: 0.404, Z: 0.413
};

const DRILL_INDEX = [
  ...FRACTIONAL_DRILLS,
  ...Object.entries(NUMBER_DRILLS).map(([label, inches]) => ({ label: `#${label}`, inches, series: 'Wire gauge' })),
  ...Object.entries(LETTER_DRILLS).map(([label, inches]) => ({ label, inches, series: 'Letter' }))
].sort((a, b) => a.inches - b.inches);

// Common inch fasteners: tap drill for a 75% thread plus close/free clearance holes.
const THREADS = [
  { label: '#4-40', major: 0.112, tap: '#43', tapIn: 0.089, close: '#31', closeIn: 0.12, free: '#29', freeIn: 0.136 },
  { label: '#6-32', major: 0.138, tap: '#36', tapIn: 0.1065, close: '#27', closeIn: 0.144, free: '#25', freeIn: 0.1495 },
  { label: '#8-32', major: 0.164, tap: '#29', tapIn: 0.136, close: '#18', closeIn: 0.1695, free: '#16', freeIn: 0.177 },
  { label: '#10-24', major: 0.19, tap: '#25', tapIn: 0.1495, close: '#10', closeIn: 0.1935, free: '#7', freeIn: 0.201 },
  { label: '#10-32', major: 0.19, tap: '#21', tapIn: 0.159, close: '#10', closeIn: 0.1935, free: '#7', freeIn: 0.201 },
  { label: '#12-24', major: 0.216, tap: '#16', tapIn: 0.177, close: 0.221, closeIn: 0.221, free: 0.228, freeIn: 0.228 },
  { label: '1/4-20', major: 0.25, tap: '#7', tapIn: 0.201, close: 'F', closeIn: 0.257, free: 'H', freeIn: 0.266 },
  { label: '1/4-28', major: 0.25, tap: '#3', tapIn: 0.213, close: 'F', closeIn: 0.257, free: 'H', freeIn: 0.266 },
  { label: '5/16-18', major: 0.3125, tap: 'F', tapIn: 0.257, close: 'P', closeIn: 0.323, free: 'R', freeIn: 0.339 },
  { label: '5/16-24', major: 0.3125, tap: 'I', tapIn: 0.272, close: 'P', closeIn: 0.323, free: 'R', freeIn: 0.339 },
  { label: '3/8-16', major: 0.375, tap: '5/16', tapIn: 0.3125, close: 'W', closeIn: 0.386, free: 'Z', freeIn: 0.413 },
  { label: '3/8-24', major: 0.375, tap: 'Q', tapIn: 0.332, close: 'W', closeIn: 0.386, free: 'Z', freeIn: 0.413 },
  { label: '7/16-14', major: 0.4375, tap: 'U', tapIn: 0.368, close: '7/16', closeIn: 0.4375, free: '29/64', freeIn: 0.4531 },
  { label: '1/2-13', major: 0.5, tap: '27/64', tapIn: 0.4219, close: '1/2', closeIn: 0.5, free: '17/32', freeIn: 0.5313 },
  { label: '1/2-20', major: 0.5, tap: '29/64', tapIn: 0.4531, close: '1/2', closeIn: 0.5, free: '17/32', freeIn: 0.5313 },
  { label: '9/16-12', major: 0.5625, tap: '31/64', tapIn: 0.4844, close: '9/16', closeIn: 0.5625, free: '37/64', freeIn: 0.5781 },
  { label: '5/8-11', major: 0.625, tap: '17/32', tapIn: 0.5313, close: '5/8', closeIn: 0.625, free: '21/32', freeIn: 0.6563 },
  { label: '3/4-10', major: 0.75, tap: '21/32', tapIn: 0.6563, close: '3/4', closeIn: 0.75, free: '13/16', freeIn: 0.8125 }
];

const nearestDrills = (inches, count = 3) =>
  DRILL_INDEX.slice()
    .sort((a, b) => Math.abs(a.inches - inches) - Math.abs(b.inches - inches))
    .slice(0, count);

const nearestThread = (inches) =>
  THREADS.slice().sort((a, b) => Math.abs(a.major - inches) - Math.abs(b.major - inches))[0];

// Simplifies a fraction written in the input ("4/8" → "1/2", "2 4/8" → "2 1/2").
const simplifyFractionText = (input) => {
  const text = String(input || '')
    .trim()
    .replace(/[½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]/g, (char) => {
      const [n, d] = UNICODE_FRACTIONS[char];
      return ` ${n}/${d} `;
    })
    .replace(/\s+/g, ' ');

  const mixed = text.match(/^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  const simple = text.match(/^(-?\d+)\s*\/\s*(\d+)$/);
  let whole = 0;
  let numerator = 0;
  let denominator = 0;
  if (mixed) {
    whole = Number(mixed[1]);
    numerator = Number(mixed[2]);
    denominator = Number(mixed[3]);
  } else if (simple) {
    numerator = Number(simple[1]);
    denominator = Number(simple[2]);
  } else {
    return null;
  }
  if (!denominator) return null;
  const sign = numerator < 0 || whole < 0 ? -1 : 1;
  numerator = Math.abs(numerator);
  whole = Math.abs(whole);
  const totalNumerator = whole * denominator + numerator;
  const divisor = gcd(totalNumerator, denominator) || 1;
  const n = totalNumerator / divisor;
  const d = denominator / divisor;
  const prefix = sign < 0 ? '-' : '';
  if (n >= d) {
    const wholePart = Math.floor(n / d);
    const rest = n % d;
    return rest ? `${prefix}${wholePart} ${rest}/${d}` : `${prefix}${wholePart}`;
  }
  return `${prefix}${n}/${d}`;
};


export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <div style="display:grid;gap:8px;min-width:0;">
        <label for="frac-in" style="font-size:0.88rem;font-weight:600;">
          Fraction, decimal, mm — or feet &amp; inches
        </label>
        <input
          id="frac-in"
          type="text"
          inputmode="text"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          value="3/8"
          placeholder='e.g. 3/8, 1 1/2, 12.7 mm, 2&apos; 3 1/2"'
          style="${inputStyle}font-size:1.05rem;padding:12px;"
        />
        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          ${EXAMPLE_VALUES.map(
            (value) =>
              `<button type="button" class="btn-ghost btn-sm frac-example" data-example="${value.replace(/"/g, '&quot;')}">${value.replace(/</g, '&lt;')}</button>`
          ).join('')}
        </div>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end;justify-content:space-between;min-width:0;">
        <label for="frac-prec" style="font-size:0.85rem;">
          Tape-measure precision
          <select id="frac-prec" style="${inputStyle}max-width:220px;">
            ${PRECISIONS.map(
              (d) => `<option value="${d}"${d === 16 ? ' selected' : ''}>Nearest 1/${d}&quot;</option>`
            ).join('')}
          </select>
        </label>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button id="frac-copy-all" class="btn-ghost btn-sm" type="button">Copy all</button>
          <button id="frac-clear" class="btn-ghost btn-sm" type="button">Clear</button>
        </div>
      </div>

      <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));padding:10px 12px;border:1px solid var(--border-outer);border-radius:10px;min-width:0;">
        <label style="font-size:0.85rem;">Tolerance mode
          <select id="frac-tol-mode" style="${inputStyle}">
            <option value="symmetric">Symmetric (±)</option>
            <option value="limits">Upper / lower limits</option>
          </select>
        </label>
        <label id="frac-tol-value-wrap" style="font-size:0.85rem;">Tolerance
          <input id="frac-tol-value" type="number" min="0" step="0.001" value="0.005" style="${inputStyle}" />
        </label>
        <label style="font-size:0.85rem;">Tolerance unit
          <select id="frac-tol-unit" style="${inputStyle}">
            <option value="in">inches</option>
            <option value="mm">millimeters</option>
          </select>
        </label>
        <label id="frac-tol-upper-wrap" class="hidden" style="font-size:0.85rem;">Upper limit
          <input id="frac-tol-upper" type="number" step="0.001" placeholder="e.g. 0.755" style="${inputStyle}" />
        </label>
        <label id="frac-tol-lower-wrap" class="hidden" style="font-size:0.85rem;">Lower limit
          <input id="frac-tol-lower" type="number" step="0.001" placeholder="e.g. 0.745" style="${inputStyle}" />
        </label>
      </div>

      <div style="display:grid;gap:8px;padding:10px 12px;border:1px solid var(--border-outer);border-radius:10px;min-width:0;">
        <strong style="font-size:0.88rem;">Visual ruler — 0 to 12 inches (6 on small screens)</strong>
        <div style="overflow-x:auto;min-width:0;padding-bottom:4px;">
          <canvas id="frac-ruler" width="1200" height="86" style="display:block;width:100%;max-width:1200px;height:auto;cursor:crosshair;touch-action:none;"></canvas>
        </div>
        <small style="font-size:0.73rem;color:var(--muted);">Click or drag anywhere on the ruler to set a measurement (ticks down to 1/64&quot;).</small>
      </div>

      <p id="frac-msg" role="status" aria-live="polite" style="font-size:0.82rem;min-height:1.2em;margin:0;color:var(--muted);"></p>

      <div id="frac-out" aria-live="polite" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;"></div>

      <div id="frac-quick" class="hidden" style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;min-width:0;">
        <strong style="font-size:0.8rem;">Quick copy:</strong>
        <button type="button" class="btn-ghost btn-sm" data-quick="decimal">Decimal inches</button>
        <button type="button" class="btn-ghost btn-sm" data-quick="mm">Millimeters</button>
        <button type="button" class="btn-ghost btn-sm" data-quick="fraction">Fraction</button>
      </div>

      <div style="display:grid;gap:10px;padding:12px;border:1px solid var(--border-outer);border-radius:10px;min-width:0;">
        <strong style="font-size:0.9rem;">Reverse lookup — decimal or mm → nearest fraction</strong>
        <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));min-width:0;">
          <label style="font-size:0.82rem;">Value to convert
            <input id="frac-rev-in" type="number" step="0.0001" inputmode="decimal" placeholder="e.g. 0.4375 or 11.11" style="${inputStyle}" />
          </label>
          <label style="font-size:0.82rem;">Input unit
            <select id="frac-rev-unit" style="${inputStyle}">
              <option value="in">inches</option>
              <option value="mm">millimeters</option>
            </select>
          </label>
          <label style="font-size:0.82rem;">Fraction limit
            <select id="frac-rev-den" style="${inputStyle}">
              ${[2, 4, 8, 16, 32, 64]
                .map((d) => `<option value="${d}"${d === 16 ? ' selected' : ''}>1/${d} increments</option>`)
                .join('')}
            </select>
          </label>
        </div>
        <div id="frac-rev-out" aria-live="polite" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;min-width:0;"></div>
        <small style="font-size:0.73rem;color:var(--muted);">The error line shows how far your exact value sits from the nearest standard fraction — pick a smaller limit (1/32 or 1/64) for tighter work.</small>
      </div>

      <div id="frac-drill-wrap" style="display:grid;gap:10px;padding:12px;border:1px solid var(--border-outer);border-radius:10px;min-width:0;">
        <strong style="font-size:0.9rem;">Drill bit cross-reference for this measurement</strong>
        <div id="frac-drill" aria-live="polite" style="display:grid;gap:8px;min-width:0;"></div>
        <small style="font-size:0.73rem;color:var(--muted);">Tap drills cut a 75% thread in mild steel; clearance sizes let a bolt shank pass through. Always confirm against your tap maker's chart for stainless or aluminium.</small>
      </div>

      <div id="frac-summary-wrap" class="hidden" style="display:grid;gap:8px;min-width:0;">
        <strong style="font-size:0.88rem;">Multi-unit summary</strong>
        <div style="overflow-x:auto;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.82rem;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">
            <thead>
              <tr>
                <th scope="col" style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">Unit</th>
                <th scope="col" style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">Value</th>
              </tr>
            </thead>
            <tbody id="frac-summary-body"></tbody>
          </table>
        </div>
      </div>

      <div id="frac-tol-out" class="hidden" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;"></div>

      <div style="display:flex;flex-wrap:wrap;gap:6px;">
        <span class="badge-local">100% local</span>
        <span class="badge-local">No upload</span>
        <span class="badge-local">Works offline</span>
      </div>

      <details style="border:1px solid var(--border-outer);border-radius:10px;padding:10px 12px;min-width:0;">
        <summary style="cursor:pointer;font-weight:600;font-size:0.9rem;">Common fraction reference (decimal + mm)</summary>
        <div style="overflow-x:auto;margin-top:10px;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.82rem;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">
            <thead>
              <tr>
                <th scope="col" style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">Fraction</th>
                <th scope="col" style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">Decimal</th>
                <th scope="col" style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">Millimeters</th>
              </tr>
            </thead>
            <tbody id="frac-table-frac"></tbody>
          </table>
        </div>
      </details>

      <details style="border:1px solid var(--border-outer);border-radius:10px;padding:10px 12px;min-width:0;">
        <summary style="cursor:pointer;font-weight:600;font-size:0.9rem;">Metric to inch quick chart</summary>
        <div style="overflow-x:auto;margin-top:10px;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.82rem;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">
            <thead>
              <tr>
                <th scope="col" style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">Millimeters</th>
                <th scope="col" style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">Inches</th>
                <th scope="col" style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">Nearest 1/16&quot;</th>
              </tr>
            </thead>
            <tbody id="frac-table-mm"></tbody>
          </table>
        </div>
      </details>
      <details style="border:1px solid var(--border-outer);border-radius:10px;padding:10px 12px;min-width:0;">
        <summary style="cursor:pointer;font-weight:600;font-size:0.9rem;">Sheet metal gauge chart (US Standard, steel)</summary>
        <div style="overflow-x:auto;margin-top:10px;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.82rem;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">
            <thead>
              <tr>
                <th scope="col" style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">Gauge</th>
                <th scope="col" style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">Inches</th>
                <th scope="col" style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">Millimeters</th>
              </tr>
            </thead>
            <tbody id="frac-table-gauge"></tbody>
          </table>
        </div>
        <small style="display:block;margin-top:8px;font-size:0.73rem;color:var(--muted);">US Standard Gauge for sheet steel. Aluminium, galvanised and stainless steel use different gauge series — check the supplier datasheet.</small>
      </details>

      <details style="border:1px solid var(--border-outer);border-radius:10px;padding:10px 12px;min-width:0;">
        <summary style="cursor:pointer;font-weight:600;font-size:0.9rem;">Tap drill &amp; clearance hole chart (inch threads)</summary>
        <div style="overflow-x:auto;margin-top:10px;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.8rem;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">
            <thead>
              <tr>
                <th scope="col" style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">Thread</th>
                <th scope="col" style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">Tap drill</th>
                <th scope="col" style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">Close fit</th>
                <th scope="col" style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">Free fit</th>
              </tr>
            </thead>
            <tbody id="frac-table-threads"></tbody>
          </table>
        </div>
      </details>
    </div>
  `;

  const q = (selector) => container.querySelector(selector);
  const input = q('#frac-in');
  const precisionSelect = q('#frac-prec');
  const message = q('#frac-msg');
  const results = q('#frac-out');
  const summaryWrap = q('#frac-summary-wrap');
  const summaryBody = q('#frac-summary-body');
  const tolOut = q('#frac-tol-out');
  const ruler = q('#frac-ruler');
  const tolMode = q('#frac-tol-mode');
  const tolValue = q('#frac-tol-value');
  const tolUnit = q('#frac-tol-unit');
  const tolUpper = q('#frac-tol-upper');
  const tolLower = q('#frac-tol-lower');
  const revIn = q('#frac-rev-in');
  const revUnit = q('#frac-rev-unit');
  const revDen = q('#frac-rev-den');
  const revOut = q('#frac-rev-out');
  const quickRow = q('#frac-quick');
  const drillWrap = q('#frac-drill');
  let copyAllText = '';
  let currentInches = null;
  let currentDenominator = 16;

  const setMessage = (text, isError = false) => {
    message.textContent = text;
    message.style.color = isError ? 'var(--danger, #ef4444)' : 'var(--muted)';
  };

  const buildCard = (label, value) => {
    const card = document.createElement('div');
    card.style.cssText =
      'display:grid;gap:6px;padding:12px;border:1px solid var(--border-outer);border-radius:10px;min-width:0;';

    const caption = document.createElement('small');
    caption.textContent = label;
    caption.style.cssText = 'font-size:0.75rem;color:var(--muted);';

    const output = document.createElement('strong');
    output.textContent = value;
    output.style.cssText =
      'font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:1rem;line-height:1.35;overflow-wrap:anywhere;word-break:break-word;';

    const copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'btn-ghost btn-sm';
    copy.textContent = 'Copy';
    copy.dataset.copy = value;
    copy.setAttribute('aria-label', `Copy ${label}: ${value}`);
    copy.style.justifySelf = 'start';

    card.append(caption, output, copy);
    return card;
  };

  const render = (rows) => {
    results.textContent = '';
    rows.forEach((row) => results.appendChild(buildCard(row.label, row.value)));
  };

  const renderSummary = (inches, denominator) => {
    summaryWrap.classList.remove('hidden');
    summaryBody.textContent = '';
    const rows = [
      ['Fraction', fractionAt(inches, denominator)],
      ['Fraction (1/64)', fractionAt(inches, 64)],
      ['Decimal inches', `${trimZeros(inches, 4)} in`],
      ['Millimeters', `${trimZeros(inches * MM_PER_INCH, 3)} mm`],
      ['Centimeters', `${trimZeros(inches * 2.54, 4)} cm`],
      ['Feet & inches', feetInchesAt(inches, denominator)],
      ['Decimal feet', `${trimZeros(inches / 12, 4)} ft`]
    ];
    rows.forEach(([label, value]) => {
      const row = document.createElement('tr');
      const head = document.createElement('th');
      head.scope = 'row';
      head.textContent = label;
      head.style.cssText = 'text-align:left;padding:5px 8px;border-bottom:1px solid var(--border-outer);';
      const cell = document.createElement('td');
      cell.textContent = value;
      cell.style.cssText = 'text-align:left;padding:5px 8px;border-bottom:1px solid var(--border-outer);';
      row.append(head, cell);
      summaryBody.appendChild(row);
    });
  };

  const renderTolerance = (inches) => {
    const mode = tolMode.value;
    const unit = tolUnit.value;
    const factor = unit === 'mm' ? 1 / MM_PER_INCH : 1;
    tolOut.textContent = '';

    let low = 0;
    let high = 0;
    if (mode === 'symmetric') {
      const tolerance = Math.abs(Number(tolValue.value) || 0) * factor;
      low = inches - tolerance;
      high = inches + tolerance;
    } else {
      const upperInput = tolUpper.value === '' ? inches : Number(tolUpper.value);
      const lowerInput = tolLower.value === '' ? inches : Number(tolLower.value);
      if (!Number.isFinite(upperInput) || !Number.isFinite(lowerInput)) {
        tolOut.classList.add('hidden');
        return;
      }
      high = upperInput;
      low = lowerInput;
    }

    const band = Math.abs(high - low);
    const cards = [
      ['Lower limit', `${trimZeros(low, 4)} in · ${trimZeros(low * MM_PER_INCH, 3)} mm`, fractionAt(low, 64)],
      ['Upper limit', `${trimZeros(high, 4)} in · ${trimZeros(high * MM_PER_INCH, 3)} mm`, fractionAt(high, 64)],
      ['Total band', `${trimZeros(band, 4)} in · ${trimZeros(band * MM_PER_INCH, 3)} mm`, `${(band * MM_PER_INCH).toFixed(3)} mm`]
    ];
    tolOut.classList.remove('hidden');
    cards.forEach(([label, value, alt]) => {
      const card = document.createElement('div');
      card.style.cssText =
        'display:grid;gap:4px;padding:10px 12px;border:1px solid var(--border-outer);border-radius:10px;min-width:0;';
      const caption = document.createElement('small');
      caption.textContent = label;
      caption.style.cssText = 'font-size:0.74rem;color:var(--muted);';
      const strong = document.createElement('strong');
      strong.textContent = value;
      strong.style.cssText = 'font-family:ui-monospace,monospace;font-size:0.9rem;overflow-wrap:anywhere;';
      const sub = document.createElement('small');
      sub.textContent = alt;
      sub.style.cssText = 'font-size:0.74rem;color:var(--muted);';
      card.append(caption, strong, sub);
      tolOut.appendChild(card);
    });
  };


  const rulerSpan = () => (ruler.clientWidth && ruler.clientWidth < 560 ? 6 : 12);

  const renderReverse = () => {
    revOut.textContent = '';
    const raw = Number(revIn.value);
    if (revIn.value.trim() === '' || !Number.isFinite(raw)) {
      const hint = document.createElement('small');
      hint.textContent = 'Type a decimal inch or millimeter value to see the closest standard fraction.';
      hint.style.cssText = 'font-size:0.78rem;color:var(--muted);';
      revOut.appendChild(hint);
      return;
    }
    const inches = revUnit.value === 'mm' ? raw / MM_PER_INCH : raw;
    const denominator = Number(revDen.value);
    const near = nearestFraction(inches, denominator);
    const direction = near.errorIn === 0 ? 'exact match' : near.errorIn > 0 ? 'trimmed down to the tick below' : 'opened up to the tick above';
    const rows = [
      { label: `Nearest 1/${denominator}"`, value: near.fraction },
      { label: 'Decimal inches', value: `${trimZeros(inches, 4)}"` },
      { label: 'Millimeters', value: `${trimZeros(inches * MM_PER_INCH, 3)} mm` },
      {
        label: 'Error vs standard',
        value: `${trimZeros(Math.abs(near.errorIn), 4)}" · ${trimZeros(Math.abs(near.errorMm), 3)} mm`,
        note: near.errorIn === 0 ? 'Exact match — no error.' : `Fraction is ${direction}.`
      }
    ];
    rows.forEach((row) => {
      const card = buildCard(row.label, row.value);
      if (row.note) {
        const note = document.createElement('small');
        note.textContent = row.note;
        note.style.cssText = 'font-size:0.72rem;color:var(--muted);overflow-wrap:anywhere;';
        card.appendChild(note);
      }
      revOut.appendChild(card);
    });
  };

  const renderDrill = (inches) => {
    drillWrap.textContent = '';
    if (!Number.isFinite(inches)) {
      const hint = document.createElement('small');
      hint.textContent = 'Enter a measurement above to see the closest drill bits.';
      hint.style.cssText = 'font-size:0.78rem;color:var(--muted);';
      drillWrap.appendChild(hint);
      return;
    }

    const table = document.createElement('div');
    table.style.cssText = 'display:grid;gap:0;font-size:0.82rem;min-width:0;';
    const header = document.createElement('div');
    header.style.cssText =
      'display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;padding:4px 0;border-bottom:1px solid var(--border-outer);font-size:0.72rem;color:var(--muted);text-transform:uppercase;letter-spacing:0.4px;';
    ['Drill', 'Size', 'Difference'].forEach((text) => {
      const cell = document.createElement('span');
      cell.textContent = text;
      header.appendChild(cell);
    });
    table.appendChild(header);

    nearestDrills(inches, 3).forEach((drill) => {
      const diff = inches - drill.inches;
      const row = document.createElement('div');
      row.style.cssText =
        'display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;padding:5px 0;border-bottom:1px solid var(--border-outer);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.8rem;';
      [drill.label, `${trimZeros(drill.inches, 4)}"`, `${diff >= 0 ? '+' : '−'}${trimZeros(Math.abs(diff), 4)}"`].forEach(
        (text) => {
          const cell = document.createElement('span');
          cell.textContent = text;
          cell.style.cssText = 'overflow-wrap:anywhere;';
          row.appendChild(cell);
        }
      );
      table.appendChild(row);
    });
    drillWrap.appendChild(table);

    const thread = nearestThread(inches);
    const gap = Math.abs(thread.major - inches);
    const note = document.createElement('div');
    note.style.cssText =
      'padding:8px 10px;border-left:3px solid var(--cat-color, #6366f1);background:rgba(99,102,241,0.06);border-radius:8px;font-size:0.8rem;line-height:1.5;';
    const title = document.createElement('strong');
    title.textContent = gap <= 0.05 ? `Closest fastener: ${thread.label}` : `Nearest fastener size: ${thread.label} (${trimZeros(gap, 3)}" away)`;
    const body = document.createElement('div');
    body.textContent = `Tap drill ${thread.tap} (${trimZeros(thread.tapIn, 4)}") · close clearance ${thread.close} (${trimZeros(thread.closeIn, 4)}") · free clearance ${thread.free} (${trimZeros(thread.freeIn, 4)}").`;
    body.style.cssText = 'font-size:0.76rem;color:var(--muted);margin-top:2px;overflow-wrap:anywhere;';
    note.append(title, body);
    drillWrap.appendChild(note);
  };



  const drawRuler = (inches) => {
    const ctx2d = ruler.getContext('2d');
    if (!ctx2d) return;
    const W = ruler.width;
    const H = ruler.height;
    const span = rulerSpan();
    const pxPerInch = W / span;

    ctx2d.clearRect(0, 0, W, H);
    ctx2d.fillStyle = '#fffdf5';
    ctx2d.fillRect(0, 0, W, H);
    ctx2d.strokeStyle = '#c8b98f';
    ctx2d.lineWidth = 1;
    ctx2d.strokeRect(0.5, 0.5, W - 1, H - 1);

    const ticks = 64 * span;
    for (let i = 0; i <= ticks; i += 1) {
      const x = i * (pxPerInch / 64);
      let h = 5;
      if (i % 64 === 0) h = 38;
      else if (i % 32 === 0) h = 28;
      else if (i % 16 === 0) h = 22;
      else if (i % 8 === 0) h = 16;
      else if (i % 4 === 0) h = 11;
      else if (i % 2 === 0) h = 8;
      ctx2d.beginPath();
      ctx2d.moveTo(x, H - h);
      ctx2d.lineTo(x, H);
      ctx2d.strokeStyle = i % 16 === 0 ? '#334155' : '#64748b';
      ctx2d.stroke();
    }

    ctx2d.fillStyle = '#334155';
    ctx2d.font = '600 11px -apple-system, sans-serif';
    ctx2d.textAlign = 'left';
    for (let inch = 1; inch <= span; inch += 1) {
      ctx2d.fillText(`${inch}"`, inch * pxPerInch + 3, 14);
    }

    if (Number.isFinite(inches)) {
      const clamped = Math.max(0, Math.min(span, inches));
      const x = clamped * pxPerInch;
      ctx2d.strokeStyle = '#dc2626';
      ctx2d.lineWidth = 2;
      ctx2d.beginPath();
      ctx2d.moveTo(x, 0);
      ctx2d.lineTo(x, H);
      ctx2d.stroke();
      ctx2d.fillStyle = '#dc2626';
      ctx2d.beginPath();
      ctx2d.moveTo(x - 6, 0);
      ctx2d.lineTo(x + 6, 0);
      ctx2d.lineTo(x, 10);
      ctx2d.closePath();
      ctx2d.fill();
    }
  };

  const calc = () => {
    const parsed = parseLength(input.value);
    if (!parsed || parsed.error) {
      results.textContent = '';
      copyAllText = '';
      currentInches = null;
      summaryWrap.classList.add('hidden');
      tolOut.classList.add('hidden');
      quickRow.classList.add('hidden');
      renderDrill(null);
      drawRuler(null);
      setMessage(parsed ? parsed.error : 'Enter a value to convert.', true);
      return;
    }

    const inches = parsed.inches;
    const denominator = Number(precisionSelect.value);
    currentInches = inches;
    currentDenominator = denominator;
    const simplified = simplifyFractionText(input.value);
    const rows = [
      { label: 'Decimal inches', value: `${trimZeros(inches, 4)}"` },
      { label: `Nearest 1/${denominator}"`, value: fractionAt(inches, denominator) },
      { label: 'Millimeters', value: `${trimZeros(inches * MM_PER_INCH, 2)} mm` },
      { label: 'Centimeters', value: `${trimZeros(inches * 2.54, 3)} cm` },
      { label: 'Feet & inches', value: feetInchesAt(inches, denominator) },
      { label: 'Decimal feet', value: `${trimZeros(inches / 12, 4)} ft` }
    ];
    if (simplified && simplified !== input.value.trim()) {
      rows.unshift({ label: 'Simplified fraction', value: simplified });
    }

    render(rows);
    renderSummary(inches, denominator);
    renderTolerance(inches);
    renderReverse();
    renderDrill(inches);
    quickRow.classList.remove('hidden');
    drawRuler(inches);
    copyAllText = rows.map((row) => `${row.label}: ${row.value}`).join('\n');
    setMessage(
      `${fractionAt(inches, denominator)} = ${trimZeros(inches * MM_PER_INCH, 2)} mm · converted from "${input.value.trim()}"`
    );
  };

  const fillTables = () => {
    const fractionBody = q('#frac-table-frac');
    FRACTION_REFERENCE.forEach(({ ticks, inches }) => {
      const row = document.createElement('tr');
      [formatTicks(ticks, 64), `${trimZeros(inches, 4)}"`, `${trimZeros(inches * MM_PER_INCH, 2)} mm`].forEach(
        (text, index) => {
          const cell = document.createElement(index === 0 ? 'th' : 'td');
          if (index === 0) cell.scope = 'row';
          cell.textContent = text;
          cell.style.cssText = 'text-align:left;padding:5px 8px;border-bottom:1px solid var(--border-outer);white-space:nowrap;';
          row.appendChild(cell);
        }
      );
      fractionBody.appendChild(row);
    });

    const metricBody = q('#frac-table-mm');
    METRIC_REFERENCE.forEach((mm) => {
      const inches = mm / MM_PER_INCH;
      const row = document.createElement('tr');
      [`${mm} mm`, `${trimZeros(inches, 4)}"`, fractionAt(inches, 16)].forEach((text, index) => {
        const cell = document.createElement(index === 0 ? 'th' : 'td');
        if (index === 0) cell.scope = 'row';
        cell.textContent = text;
        cell.style.cssText = 'text-align:left;padding:5px 8px;border-bottom:1px solid var(--border-outer);white-space:nowrap;';
        row.appendChild(cell);
      });
      metricBody.appendChild(row);
    });

    const gaugeBody = q('#frac-table-gauge');
    Object.entries(STEEL_GAUGE).forEach(([gauge, inches]) => {
      const row = document.createElement('tr');
      [`#${gauge}`, `${trimZeros(inches, 4)}"`, `${trimZeros(inches * MM_PER_INCH, 2)} mm`].forEach((text, index) => {
        const cell = document.createElement(index === 0 ? 'th' : 'td');
        if (index === 0) cell.scope = 'row';
        cell.textContent = text;
        cell.style.cssText = 'text-align:left;padding:5px 8px;border-bottom:1px solid var(--border-outer);white-space:nowrap;';
        row.appendChild(cell);
      });
      gaugeBody.appendChild(row);
    });

    const threadBody = q('#frac-table-threads');
    THREADS.forEach((thread) => {
      const row = document.createElement('tr');
      [
        thread.label,
        `${thread.tap} · ${trimZeros(thread.tapIn, 4)}"`,
        `${thread.close} · ${trimZeros(thread.closeIn, 4)}"`,
        `${thread.free} · ${trimZeros(thread.freeIn, 4)}"`
      ].forEach((text, index) => {
        const cell = document.createElement(index === 0 ? 'th' : 'td');
        if (index === 0) cell.scope = 'row';
        cell.textContent = text;
        cell.style.cssText = 'text-align:left;padding:5px 8px;border-bottom:1px solid var(--border-outer);white-space:nowrap;';
        row.appendChild(cell);
      });
      threadBody.appendChild(row);
    });
  };

  const syncToleranceMode = () => {
    const limits = tolMode.value === 'limits';
    q('#frac-tol-value-wrap').classList.toggle('hidden', limits);
    q('#frac-tol-upper-wrap').classList.toggle('hidden', !limits);
    q('#frac-tol-lower-wrap').classList.toggle('hidden', !limits);
    if (currentInches !== null) renderTolerance(currentInches);
  };

  const setFromRuler = (event) => {
    const rect = ruler.getBoundingClientRect();
    if (!rect.width) return;
    const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const inches = ratio * rulerSpan();
    input.value = fractionAt(inches, 64);
    calc();
  };

  let rulerDown = false;
  ruler.addEventListener('pointerdown', (event) => {
    rulerDown = true;
    if (ruler.setPointerCapture) ruler.setPointerCapture(event.pointerId);
    setFromRuler(event);
  });
  ruler.addEventListener('pointermove', (event) => {
    if (rulerDown) setFromRuler(event);
  });
  const endRuler = () => {
    rulerDown = false;
  };
  ruler.addEventListener('pointerup', endRuler);
  ruler.addEventListener('pointercancel', endRuler);

  input.addEventListener('input', calc);
  precisionSelect.addEventListener('change', calc);
  [tolMode, tolUnit].forEach((el) => el.addEventListener('change', () => {
    syncToleranceMode();
    calc();
  }));
  [tolValue, tolUpper, tolLower].forEach((el) => el.addEventListener('input', () => {
    if (currentInches !== null) renderTolerance(currentInches);
  }));
  [revIn, revUnit, revDen].forEach((el) => el.addEventListener('input', renderReverse));
  [revUnit, revDen].forEach((el) => el.addEventListener('change', renderReverse));

  quickRow.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-quick]');
    if (!button || currentInches === null) return;
    let text = '';
    if (button.dataset.quick === 'decimal') text = `${trimZeros(currentInches, 4)}"`;
    else if (button.dataset.quick === 'mm') text = `${trimZeros(currentInches * MM_PER_INCH, 3)} mm`;
    else text = fractionAt(currentInches, currentDenominator);
    const ok = await copyText(text);
    setMessage(ok ? `Copied ${text} to the clipboard.` : 'Copy blocked — select the value and press Ctrl+C.');
  });

  container.querySelectorAll('.frac-example').forEach((button) => {
    button.addEventListener('click', () => {
      input.value = button.dataset.example;
      calc();
      input.focus();
    });
  });

  results.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-copy]');
    if (!button) return;
    const ok = await copyText(button.dataset.copy);
    setMessage(ok ? `Copied ${button.dataset.copy} to the clipboard.` : 'Copy blocked — select the value and press Ctrl+C.');
  });

  q('#frac-copy-all').addEventListener('click', async () => {
    if (!copyAllText) {
      setMessage('Nothing to copy yet — enter a measurement first.', true);
      return;
    }
    const ok = await copyText(copyAllText);
    setMessage(ok ? 'Copied all six conversions to the clipboard.' : 'Copy blocked — select the values and press Ctrl+C.');
  });

  q('#frac-clear').addEventListener('click', () => {
    input.value = '';
    results.textContent = '';
    copyAllText = '';
    currentInches = null;
    summaryWrap.classList.add('hidden');
    tolOut.classList.add('hidden');
    quickRow.classList.add('hidden');
    renderDrill(null);
    drawRuler(null);
    setMessage('');
    input.focus();
  });

  syncToleranceMode();
  fillTables();
  renderReverse();
  renderDrill(null);
  calc();
}
