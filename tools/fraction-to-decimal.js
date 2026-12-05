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
    drawRuler(null);
    setMessage('');
    input.focus();
  });

  syncToleranceMode();
  fillTables();
  calc();
}
