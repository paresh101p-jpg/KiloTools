/*
 * Unit Converter — 100% client-side.
 * Instant, categorized unit conversion (length, weight, temperature, speed,
 * area, volume, data, energy, fuel economy, pressure). No uploads, no sign-up,
 * everything runs locally on the device.
 */

const inputStyle = 'width:100%;padding:12px;margin-top:8px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:1rem;box-sizing:border-box;font-family:inherit;';
const selectStyle = 'width:100%;padding:10px;margin-top:8px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;font-family:inherit;';
const smallBtn = 'padding:9px 16px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.85rem;font-weight:700;cursor:pointer;';
const swapBtn = 'width:44px;height:44px;border-radius:12px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:1.1rem;cursor:pointer;display:grid;place-items:center;';

function factorUnit(f) {
  return { toBase: (x) => x * f, fromBase: (x) => x / f };
}

const TEMP = {
  toBase: { c: (x) => x, f: (x) => (x - 32) * 5 / 9, k: (x) => x - 273.15 },
  fromBase: { c: (x) => x, f: (x) => x * 9 / 5 + 32, k: (x) => x + 273.15 }
};

const FUEL = {
  toBase: { 'km/l': (x) => x, 'l/100km': (x) => x === 0 ? 0 : 100 / x, 'mpg-us': (x) => x * 0.425144, 'mpg-uk': (x) => x * 0.354006 },
  fromBase: { 'km/l': (x) => x, 'l/100km': (x) => x === 0 ? 0 : 100 / x, 'mpg-us': (x) => x / 0.425144, 'mpg-uk': (x) => x / 0.354006 }
};

const CATEGORIES = [
  {
    key: 'length',
    label: 'लंबाई / Length',
    base: 'मीटर / Meter',
    units: [
      ['मिलीमीटर', 'millimeter', 'Millimeter', 'mm', factorUnit(0.001)],
      ['सेंटीमीटर', 'centimeter', 'Centimeter', 'cm', factorUnit(0.01)],
      ['मीटर', 'meter', 'Meter', 'm', factorUnit(1)],
      ['किलोमीटर', 'kilometer', 'Kilometer', 'km', factorUnit(1000)],
      ['इंच', 'inch', 'Inch', 'in', factorUnit(0.0254)],
      ['फुट', 'foot', 'Foot', 'ft', factorUnit(0.3048)],
      ['यार्ड', 'yard', 'Yard', 'yd', factorUnit(0.9144)],
      ['मील', 'mile', 'Mile', 'mi', factorUnit(1609.34)],
      ['नॉटिकल मील', 'nauticalmile', 'Nautical Mile', 'nmi', factorUnit(1852)]
    ]
  },
  {
    key: 'weight',
    label: 'वजन / Weight',
    base: 'किलोग्राम / Kilogram',
    units: [
      ['मिलीग्राम', 'milligram', 'Milligram', 'mg', factorUnit(0.000001)],
      ['ग्राम', 'gram', 'Gram', 'g', factorUnit(0.001)],
      ['किलोग्राम', 'kilogram', 'Kilogram', 'kg', factorUnit(1)],
      ['मीट्रिक टन', 'metricton', 'Metric Ton', 't', factorUnit(1000)],
      ['औंस', 'ounce', 'Ounce', 'oz', factorUnit(0.0283495)],
      ['पाउंड', 'pound', 'Pound', 'lb', factorUnit(0.453592)],
      ['स्टोन', 'stone', 'Stone', 'st', factorUnit(6.35029)],
      ['यूएस टन', 'uston', 'US Ton', 'ton', factorUnit(907.185)],
      ['इम्पीरियल टन', 'imperialton', 'Imperial Ton', 'lton', factorUnit(1016.05)]
    ]
  },
  {
    key: 'temperature',
    label: 'तापमान / Temperature',
    base: 'सेल्सियस / Celsius',
    units: [
      ['सेल्सियस', 'celsius', 'Celsius', '°C', TEMP],
      ['फारेनहाइट', 'fahrenheit', 'Fahrenheit', '°F', TEMP],
      ['केल्विन', 'kelvin', 'Kelvin', 'K', TEMP]
    ]
  },
  {
    key: 'speed',
    label: 'गति / Speed',
    base: 'मीटर प्रति सेकंड / m/s',
    units: [
      ['मीटर/सेकंड', 'mps', 'Meter/Second', 'm/s', factorUnit(1)],
      ['किलोमीटर/घंटा', 'kmph', 'Kilometer/Hour', 'km/h', factorUnit(1 / 3.6)],
      ['मील/घंटा', 'mph', 'Mile/Hour', 'mph', factorUnit(0.44704)],
      ['नॉट', 'knot', 'Knot', 'kn', factorUnit(0.514444)],
      ['फुट/सेकंड', 'fps', 'Foot/Second', 'ft/s', factorUnit(0.3048)]
    ]
  },
  {
    key: 'area',
    label: 'क्षेत्रफल / Area',
    base: 'वर्ग मीटर / m²',
    units: [
      ['वर्ग मिलीमीटर', 'sqmm', 'Square Millimeter', 'mm²', factorUnit(1e-6)],
      ['वर्ग सेंटीमीटर', 'sqcm', 'Square Centimeter', 'cm²', factorUnit(1e-4)],
      ['वर्ग मीटर', 'sqm', 'Square Meter', 'm²', factorUnit(1)],
      ['वर्ग किलोमीटर', 'sqkm', 'Square Kilometer', 'km²', factorUnit(1e6)],
      ['हेक्टेयर', 'hectare', 'Hectare', 'ha', factorUnit(10000)],
      ['एकड़', 'acre', 'Acre', 'acre', factorUnit(4046.86)],
      ['वर्ग इंच', 'sqin', 'Square Inch', 'in²', factorUnit(0.00064516)],
      ['वर्ग फुट', 'sqft', 'Square Foot', 'ft²', factorUnit(0.092903)],
      ['वर्ग यार्ड', 'sqyd', 'Square Yard', 'yd²', factorUnit(0.836127)],
      ['वर्ग मील', 'sqmi', 'Square Mile', 'mi²', factorUnit(2.59e6)]
    ]
  },
  {
    key: 'volume',
    label: 'आयतन / Volume',
    base: 'लीटर / Liter',
    units: [
      ['मिलीलीटर', 'milliliter', 'Milliliter', 'ml', factorUnit(0.001)],
      ['लीटर', 'liter', 'Liter', 'l', factorUnit(1)],
      ['घन मीटर', 'cubicmeter', 'Cubic Meter', 'm³', factorUnit(1000)],
      ['घन इंच', 'cubicinch', 'Cubic Inch', 'in³', factorUnit(0.0163871)],
      ['घन फुट', 'cubicfoot', 'Cubic Foot', 'ft³', factorUnit(28.3168)],
      ['यूएस गैलन', 'usgallon', 'US Gallon', 'gal', factorUnit(3.78541)],
      ['यूके गैलन', 'ukgallon', 'UK Gallon', 'gal', factorUnit(4.54609)],
      ['यूएस पिंट', 'uspint', 'US Pint', 'pt', factorUnit(0.473176)],
      ['यूएस कप', 'uscup', 'US Cup', 'cup', factorUnit(0.236588)],
      ['फ्लूइड औंस (यूएस)', 'usfloz', 'US Fluid Ounce', 'fl oz', factorUnit(0.0295735)]
    ]
  },
  {
    key: 'data',
    label: 'डेटा स्टोरेज / Data',
    base: 'बाइट / Byte',
    units: [
      ['बिट', 'bit', 'Bit', 'bit', factorUnit(0.125)],
      ['बाइट', 'byte', 'Byte', 'B', factorUnit(1)],
      ['किलोबाइट', 'kilobyte', 'Kilobyte', 'kB', factorUnit(1000)],
      ['मेगाबाइट', 'megabyte', 'Megabyte', 'MB', factorUnit(1e6)],
      ['गिगाबाइट', 'gigabyte', 'Gigabyte', 'GB', factorUnit(1e9)],
      ['टेराबाइट', 'terabyte', 'Terabyte', 'TB', factorUnit(1e12)],
      ['किबीबाइट', 'kibibyte', 'Kibibyte', 'KiB', factorUnit(1024)],
      ['मेबीबाइट', 'mebibyte', 'Mebibyte', 'MiB', factorUnit(1024 ** 2)],
      ['गिबीबाइट', 'gibibyte', 'Gibibyte', 'GiB', factorUnit(1024 ** 3)],
      ['टेबीबाइट', 'tebibyte', 'Tebibyte', 'TiB', factorUnit(1024 ** 4)]
    ]
  },
  {
    key: 'energy',
    label: 'ऊर्जा / Energy',
    base: 'जूल / Joule',
    units: [
      ['जूल', 'joule', 'Joule', 'J', factorUnit(1)],
      ['किलोजूल', 'kilojoule', 'Kilojoule', 'kJ', factorUnit(1000)],
      ['कैलोरी', 'calorie', 'Calorie', 'cal', factorUnit(4.184)],
      ['किलोकैलोरी', 'kilocalorie', 'Kilocalorie', 'kcal', factorUnit(4184)],
      ['वाट-घंटा', 'watthour', 'Watt Hour', 'Wh', factorUnit(3600)],
      ['किलोवाट-घंटा', 'kilowatthour', 'Kilowatt Hour', 'kWh', factorUnit(3.6e6)],
      ['BTU', 'btu', 'BTU', 'BTU', factorUnit(1055.06)],
      ['इलेक्ट्रॉनवोल्ट', 'electronvolt', 'Electronvolt', 'eV', factorUnit(1.602e-19)]
    ]
  },
  {
    key: 'fuel',
    label: 'ईंधन अर्थव्यवस्था / Fuel Economy',
    base: 'किमी प्रति लीटर / km/l',
    units: [
      ['किमी/लीटर', 'kml', 'Kilometer/Liter', 'km/l', FUEL],
      ['लीटर/100 किमी', 'l100km', 'Liter/100km', 'l/100km', FUEL],
      ['मील/गैलन (यूएस)', 'mpgus', 'MPG (US)', 'mpg', FUEL],
      ['मील/गैलन (यूके)', 'mpguk', 'MPG (UK)', 'mpg', FUEL]
    ]
  },
  {
    key: 'pressure',
    label: 'दबाव / Pressure',
    base: 'पास्कल / Pascal',
    units: [
      ['पास्कल', 'pascal', 'Pascal', 'Pa', factorUnit(1)],
      ['किलोपास्कल', 'kilopascal', 'Kilopascal', 'kPa', factorUnit(1000)],
      ['बार', 'bar', 'Bar', 'bar', factorUnit(100000)],
      ['पीएसआई', 'psi', 'PSI', 'psi', factorUnit(6894.76)],
      ['एटमॉस्फियर', 'atm', 'Atmosphere', 'atm', factorUnit(101325)],
      ['एमएमएचजी', 'mmhg', 'mmHg', 'mmHg', factorUnit(133.322)]
    ]
  }
];

function formatNum(x) {
  if (!isFinite(x)) return '∞';
  if (x === 0) return '0';
  const abs = Math.abs(x);
  let s;
  if (abs < 0.0001 || abs >= 1e9) s = x.toExponential(4);
  else s = x.toFixed(6).replace(/\.?0+$/, '');
  if (s === '' || s === '-0') s = '0';
  return s;
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px;">
          <strong style="font-size:0.9rem;">कन्वर्टर श्रेणी</strong>
          <select id="uc-category" style="${selectStyle}max-width:220px;"></select>
        </div>
        <div style="display:flex;gap:12px;align-items:center;">
          <div style="flex:1;display:flex;flex-direction:column;gap:6px;">
            <label style="font-size:0.8rem;opacity:0.8;">मूल्य (से)</label>
            <input type="number" id="uc-from" step="any" placeholder="0" style="${inputStyle}"/>
            <select id="uc-from-unit" style="${selectStyle}"></select>
          </div>
          <button type="button" id="uc-swap" title="Swap" style="${swapBtn}">⇄</button>
          <div style="flex:1;display:flex;flex-direction:column;gap:6px;">
            <label style="font-size:0.8rem;opacity:0.8;">परिणाम (तक)</label>
            <input type="number" id="uc-to" step="any" placeholder="0" readonly style="${inputStyle}"/>
            <select id="uc-to-unit" style="${selectStyle}"></select>
          </div>
        </div>
        <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">
          <button type="button" id="uc-copy" style="${smallBtn}">परिणाम कॉपी करें</button>
          <button type="button" id="uc-clear" style="${smallBtn}">Clear</button>
        </div>
        <div id="uc-base-note" style="margin-top:10px;font-size:0.78rem;color:var(--muted);"></div>
      </section>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  let updating = false;
  let current = null;

  function unitOptions(units, selected) {
    return units.map((u) => `<option value="${u[1]}">${u[2]} (${u[3]})</option>`).join('');
  }

  function loadCategory(key) {
    const cat = CATEGORIES.find((c) => c.key === key) || CATEGORIES[0];
    current = cat;
    $('uc-base-note').textContent = `आधार इकाई: ${cat.base}`;
    const fromOpts = unitOptions(cat.units, $('uc-from-unit').value);
    const toOpts = unitOptions(cat.units, $('uc-to-unit').value);
    $('uc-from-unit').innerHTML = fromOpts;
    $('uc-to-unit').innerHTML = toOpts;
    // preserve selection if still valid, else default
    const fromValid = cat.units.some((u) => u[1] === $('uc-from-unit').value);
    const toValid = cat.units.some((u) => u[1] === $('uc-to-unit').value);
    if (!fromValid) $('uc-from-unit').value = cat.units[0][1];
    if (!toValid) $('uc-to-unit').value = cat.units[cat.units.length - 1][1];
    convert();
  }

  function convert() {
    if (updating || !current) return;
    const raw = $('uc-from').value === '' ? '' : $('uc-from').value;
    if (raw === '') { $('uc-to').value = ''; return; }
    const v = parseFloat(raw);
    if (!isFinite(v)) { $('uc-to').value = ''; return; }

    const fromUnit = current.units.find((u) => u[1] === $('uc-from-unit').value);
    const toUnit = current.units.find((u) => u[1] === $('uc-to-unit').value);
    if (!fromUnit || !toUnit) return;

    const fromOps = fromUnit[4];
    const toOps = toUnit[4];
    let base;
    if (fromOps === TEMP) base = TEMP.toBase[fromUnit[1]](v);
    else if (fromOps === FUEL) base = FUEL.toBase[fromUnit[1]](v);
    else base = fromOps.toBase(v);

    let result;
    if (toOps === TEMP) result = TEMP.fromBase[toUnit[1]](base);
    else if (toOps === FUEL) result = FUEL.fromBase[toUnit[1]](base);
    else result = toOps.fromBase(base);

    updating = true;
    $('uc-to').value = formatNum(result);
    updating = false;
  }

  // populate category select
  $('uc-category').innerHTML = CATEGORIES.map((c) => `<option value="${c.key}">${c.label}</option>`).join('');
  $('uc-category').value = CATEGORIES[0].key;

  $('uc-category').addEventListener('change', (e) => loadCategory(e.target.value));
  $('uc-from').addEventListener('input', convert);
  $('uc-from-unit').addEventListener('change', convert);
  $('uc-to-unit').addEventListener('change', convert);
  $('uc-to').addEventListener('input', () => {
    if (updating) return;
    const raw = $('uc-to').value === '' ? '' : $('uc-to').value;
    if (raw === '') { $('uc-from').value = ''; return; }
    const v = parseFloat(raw);
    if (!isFinite(v)) { $('uc-from').value = ''; return; }
    const fromUnit = current.units.find((u) => u[1] === $('uc-from-unit').value);
    const toUnit = current.units.find((u) => u[1] === $('uc-to-unit').value);
    const toOps = toUnit[4];
    let base;
    if (toOps === TEMP) base = TEMP.toBase[toUnit[1]](v);
    else if (toOps === FUEL) base = FUEL.toBase[toUnit[1]](v);
    else base = toOps.toBase(v);
    const fromOps = fromUnit[4];
    let result;
    if (fromOps === TEMP) result = TEMP.fromBase[fromUnit[1]](base);
    else if (fromOps === FUEL) result = FUEL.fromBase[fromUnit[1]](base);
    else result = fromOps.fromBase(base);
    updating = true;
    $('uc-from').value = formatNum(result);
    updating = false;
  });
  $('uc-swap').addEventListener('click', () => {
    const fv = $('uc-from').value;
    const tv = $('uc-to').value;
    const fu = $('uc-from-unit').value;
    const tu = $('uc-to-unit').value;
    $('uc-from').value = tv;
    $('uc-to').value = fv;
    $('uc-from-unit').value = tu;
    $('uc-to-unit').value = fu;
    convert();
  });
  $('uc-copy').addEventListener('click', () => {
    const val = $('uc-to').value;
    if (val === '') return;
    navigator.clipboard.writeText(val).then(() => {
      const old = $('uc-copy').textContent;
      $('uc-copy').textContent = 'कॉपी किया गया!';
      setTimeout(() => { $('uc-copy').textContent = old; }, 1400);
    });
  });
  $('uc-clear').addEventListener('click', () => { $('uc-from').value = ''; $('uc-to').value = ''; });

  loadCategory(CATEGORIES[0].key);
}
