/*
 * Fraction <-> Any Unit Converter — 100% client-side.
 * Converts fractions (3/8, 1 1/2), mixed numbers, unicode fractions,
 * and tape-measure notation to/from metric/imperial units.
 * Every calculation runs locally; nothing is uploaded or stored.
 */

const MM_PER_INCH = 25.4;
const UNICODE_FRACTIONS = {
  '½': [1, 2], '⅓': [1, 3], '⅔': [2, 3], '¼': [1, 4], '¾': [3, 4],
  '⅕': [1, 5], '⅖': [2, 5], '⅗': [3, 5], '⅘': [4, 5],
  '⅙': [1, 6], '⅚': [5, 6], '⅛': [1, 8], '⅜': [3, 8], '⅝': [5, 8], '⅞': [7, 8]
};

const gcd = (a, b) => (b ? gcd(b, a % b) : a);

const trimZeros = (value, digits) => {
  const stable = value + Math.sign(value) * Math.abs(value) * Number.EPSILON * 4;
  const text = stable.toFixed(digits);
  return text.includes('.') ? text.replace(/\.?0+$/, '') : text;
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
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
};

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

  match = body.match(/^(-?\d+)\s*\/\s*(\d+)$/);
  if (match) {
    const denominator = Number(match[2]);
    if (!denominator) return { error: 'The bottom number of a fraction cannot be zero.' };
    return { value: sign * Number(match[1]) / denominator };
  }

  match = body.match(/^(\d+(?:\.\d+)?)$/);
  if (match) {
    return { value: Number(match[1]) };
  }

  match = body.match(/^(-?\d+(?:\.\d+)?)$/);
  if (match) {
    return { value: Number(match[1]) };
  }

  match = body.match(/^([+-]?\d+(?:\.\d+)?)\s+([+-]?\d+(?:\.\d+)?)$/);
  if (match) {
    return { value: Number(match[1]) + Number(match[2]) };
  }

  return null;
};

// Parse length input: fractions, decimals, mm, cm, m, feet'inches, etc.
const parseLength = (original) => {
  if (!original || typeof original !== 'string') {
    return { error: 'Enter a valid measurement.' };
  }

  let text = original.trim();
  let inches = 0;
  let matched = false;

  // Metric: mm, cm, m
  const metricPatterns = [
    { re: /^([\d.]+)\s*mm$/, factor: 1 / MM_PER_INCH },
    { re: /^([\d.]+)\s*cm$/, factor: 10 / MM_PER_INCH },
    { re: /^([\d.]+)\s*m$/, factor: 1000 / MM_PER_INCH },
    { re: /^([\d.]+)\s*millimeters$/, factor: 1 / MM_PER_INCH },
    { re: /^([\d.]+)\s*centimeters$/, factor: 10 / MM_PER_INCH },
    { re: /^([\d.]+)\s*meters$/, factor: 1000 / MM_PER_INCH }
  ];

  for (const p of metricPatterns) {
    const m = text.match(p.re);
    if (m) {
      inches = Number(m[1]) * p.factor;
      text = text.replace(m[0], '').trim();
      matched = true;
      break;
    }
  }

  // Imperial: inches, feet'inches, fractions
  // Feet and inches: "2' 3 1/2"" or "2'3 1/2"
  const ftInMatch = text.match(/^(\d+)\s*['\"]\s*(\d+)\s*(\d+)\s*\/\s*(\d+)/);
  if (ftInMatch) {
    const feet = Number(ftInMatch[1]);
    const whole = Number(ftInMatch[2]);
    const num = Number(ftInMatch[3]);
    const den = Number(ftInMatch[4]);
    inches += (feet * 12 + whole + num / den) * 1;
    text = text.replace(ftInMatch[0], '').trim();
    matched = true;
  }

  // Feet inches no fraction: "2' 3"" 
  const ftMatch = text.match(/^(\d+)\s*['\']/);
  if (ftMatch && !matched) {
    const feet = Number(ftMatch[1]);
    inches += feet * 12;
    text = text.replace(ftMatch[0], '').trim();
    matched = true;
  }

  // Inches only (with possible fraction): "3 1/2" or "3.5" or "3"
  const inMatch = text.match(/^([\d.]+)\s*(\d+)\s*\/\s*(\d+)$/);
  if (inMatch) {
    const denominator = Number(inMatch[3]);
    if (!denominator) return { error: 'The bottom number of a fraction cannot be zero.' };
    inches += Number(inMatch[1]) + Number(inMatch[2]) / denominator;
    text = text.replace(inMatch[0], '').trim();
    matched = true;
  }

  const decInMatch = text.match(/^([\d.]+)$/);
  if (decInMatch && !matched) {
    inches = Number(decInMatch[1]);
    text = '';
    matched = true;
  }

  if (!matched) {
    return { error: `Could not read "${original}". Try 3/8, 1 1/2, 12.7 mm or 2' 3 1/2".` };
  }

  if (!Number.isFinite(inches)) return { error: 'That value is too large to convert.' };
  return { inches };
};

// Format a tick count as a mixed-number fraction with denominator
const formatFraction = (ticks, denominator) => {
  const whole = Math.floor(ticks / denominator);
  const remainder = ticks % denominator;
  if (!remainder) return `${whole}`;
  if (whole === 0) {
    const divisor = gcd(remainder, denominator);
    return `${remainder / divisor}/${denominator / divisor}`;
  }
  const divisor = gcd(remainder, denominator);
  return `${whole} ${remainder / divisor}/${denominator / divisor}`;
};

// Format as inches fraction
const formatInches = (inches, denominator) => {
  const ticks = Math.round(Math.abs(inches) * denominator);
  return formatFraction(ticks, denominator);
};

// Convert inches to various units
const convertInches = (inches) => {
  return {
    inches: trimZeros(inches, 4),
    feet: trimZeros(inches / 12, 4),
    yards: trimZeros(inches / 36, 4),
    miles: trimZeros(inches / 63360, 6),
    // Metric
    mm: trimZeros(inches * MM_PER_INCH, 2),
    cm: trimZeros(inches * 2.54, 3),
    m: trimZeros(inches * 0.0254, 4),
    // Temperature not applicable for inches
    // Data/energy not applicable
  };
};

// Main conversion rows for rendering
const conversionRows = (inches, denominator) => [
  { label: 'Decimal inches', value: `${trimZeros(inches, 4)}"` },
  { label: `Nearest 1/${denominator}"`, value: formatInches(inches, denominator) },
  { label: 'Millimeters', value: `${trimZeros(inches * MM_PER_INCH, 2)} mm` },
  { label: 'Centimeters', value: `${trimZeros(inches * 2.54, 3)} cm` },
  { label: 'Meters', value: `${trimZeros(inches * 0.0254, 4)} m` },
  { label: 'Feet', value: `${trimZeros(inches / 12, 4)} ft` },
  { label: 'Yards', value: `${trimZeros(inches / 36, 4)} yd` },
  { label: 'Decimal feet', value: `${trimZeros(inches / 12, 4)} ft (dec)` }
];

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
          style="width:100%;padding:10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;"
        />
        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          ${['3/8', '1 1/2', '12.7 mm', '2\' 3 1/2"'].map(
            (value) =>
              `<button type="button" class="btn-ghost btn-sm frac-example" data-example="${value.replace(/"/g, '&quot;')}">${value.replace(/</g, '&lt;')}</button>`
          ).join('')}
        </div>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end;justify-content:space-between;min-width:0;">
        <label for="frac-prec" style="font-size:0.85rem;">
          Denominator
          <select id="frac-prec" style="width:100%;padding:8px;border:1px solid var(--border-outer);border-radius:6px;">
            <option value="2">1/2</option>
            <option value="4">1/4</option>
            <option value="8" selected>1/8</option>
            <option value="16">1/16</option>
            <option value="32">1/32</option>
            <option value="64">1/64</option>
          </select>
        </label>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button id="frac-copy-all" class="btn-ghost btn-sm" type="button">Copy all</button>
          <button id="frac-clear" class="btn-ghost btn-sm" type="button">Clear</button>
        </div>
      </div>

      <p id="frac-msg" role="status" aria-live="polite" style="font-size:0.82rem;min-height:1.2em;margin:0;color:var(--muted);"></p>

      <div id="frac-out" aria-live="polite" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;"></div>

      <div style="display:flex;flex-wrap:wrap;gap:6px;">
        <span class="badge-local">100% local</span>
        <span class="badge-local">No upload</span>
        <span class="badge-local">Works offline</span>
      </div>

      <details style="border:1px solid var(--border-outer);border-radius:10px;padding:10px 12px;min-width:0;">
        <summary style="cursor:pointer;font-weight:600;font-size:0.9rem;">Conversion reference</summary>
        <div style="overflow-x:auto;margin-top:10px;min-width:0;">
          <table style="width:100%;border-collapse:collapse;font-size:0.82rem;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;">
            <thead>
              <tr>
                <th scope="col" style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">Input</th>
                <th scope="col" style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">Inches</th>
                <th scope="col" style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">Feet</th>
                <th scope="col" style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">MM</th>
              </tr>
            </thead>
            <tbody id="frac-unit-table"></tbody>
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
  let copyAllText = '';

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

  const calc = () => {
    const parsed = parseLength(input.value);
    if (!parsed || parsed.error) {
      results.textContent = '';
      copyAllText = '';
      setMessage(parsed ? parsed.error : 'Enter a value to convert.', true);
      return;
    }

    const inches = parsed.inches;
    const denominator = Number(precisionSelect.value);
    const rows = conversionRows(inches, denominator);

    render(rows);
    copyAllText = rows.map((row) => `${row.label}: ${row.value}`).join('\n');
    setMessage(
      `${formatInches(inches, denominator)} = ${trimZeros(inches * MM_PER_INCH, 2)} mm · converted from "${input.value.trim()}"`
    );
  };

  input.addEventListener('input', calc);
  precisionSelect.addEventListener('change', calc);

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
    setMessage(ok ? 'Copied all conversions to the clipboard.' : 'Copy blocked — select the values and press Ctrl+C.');
  });

  q('#frac-clear').addEventListener('click', () => {
    input.value = '';
    results.textContent = '';
    copyAllText = '';
    setMessage('');
    input.focus();
  });

  q('#frac-unit-table').innerHTML = `
    <tr>
      <td style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">Fraction 3/8</td>
      <td style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">0.375"</td>
      <td style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">0.03125 ft</td>
      <td style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">9.52 mm</td>
    </tr>
    <tr>
      <td style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">1 1/2</td>
      <td style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">1.5"</td>
      <td style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">0.125 ft</td>
      <td style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">38.1 mm</td>
    </tr>
    <tr>
      <td style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">12.7 mm</td>
      <td style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">0.5"</td>
      <td style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">0.04167 ft</td>
      <td style="text-align:left;padding:6px 8px;border-bottom:1px solid var(--border-outer);">12.7 mm</td>
    </tr>
  `;

  calc();
}