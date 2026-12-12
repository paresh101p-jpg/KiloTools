/*
 * Blueprint Scale Converter — Floor Plan Scale Calculator — 100% client-side.
 * Converts a measurement on a drawing / blueprint to the real-world size, or the
 * real-world size back to the drawing size, using standard architectural and
 * engineering scale ratios. Nothing leaves the browser.
 */

const inputStyle =
  'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle =
  'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;';
const cellStyle =
  'padding:8px 6px;border-bottom:1px solid var(--border-outer);';

// Length units relative to 1 metre.
const LENGTH_UNITS = [
  ['mm', 'Millimetre (mm)', 0.001],
  ['cm', 'Centimetre (cm)', 0.01],
  ['m', 'Metre (m)', 1],
  ['km', 'Kilometre (km)', 1000],
  ['in', 'Inch (in)', 0.0254],
  ['ft', 'Foot (ft)', 0.3048],
  ['yd', 'Yard (yd)', 0.9144],
  ['mi', 'Mile (mi)', 1609.344]
];

const LENGTH_CODES = new Set(LENGTH_UNITS.map((u) => u[0]));

// Standard scales: label -> denominator of 1:denominator.
const SCALE_PRESETS = [
  ['1:10', '1 : 10 (detail)', 10],
  ['1:20', '1 : 20', 20],
  ['1:25', '1 : 25', 25],
  ['1:50', '1 : 50 (architectural)', 50],
  ['1:75', '1 : 75', 75],
  ['1:100', '1 : 100 (architectural)', 100],
  ['1:125', '1 : 125', 125],
  ['1:200', '1 : 200 (site plan)', 200],
  ['1:250', '1 : 250', 250],
  ['1:500', '1 : 500', 500],
  ['1:1000', '1 : 1000', 1000],
  ['custom', 'Custom ratio', null]
];

function q(selector, root = document) {
  return root.querySelector(selector);
}

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (key === 'text') {
      node.textContent = value;
    } else if (key === 'style' && typeof value === 'object') {
      Object.assign(node.style, value);
    } else if (key === 'events') {
      for (const [evt, handler] of Object.entries(value || {})) {
        node.addEventListener(evt, handler);
      }
    } else {
      node.setAttribute(key, value);
    }
  }
  for (const child of children) {
    if (child instanceof Node) {
      node.appendChild(child);
    } else if (child != null && child !== false) {
      node.appendChild(document.createTextNode(String(child)));
    }
  }
  return node;
}

function nz(value) {
  const v = parseFloat(String(value).replace(/[^0-9.-]/g, ''));
  return Number.isFinite(v) ? v : 0;
}

function round2(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function fmtNum(value, maxDec = 3) {
  if (!Number.isFinite(value)) return '—';
  const dec = Math.abs(value) >= 1000 ? 0 : Math.abs(value) >= 100 ? 1 : maxDec;
  return round2(value).toFixed(dec);
}

function toMetres(value, unit) {
  const found = LENGTH_UNITS.find((u) => u[0] === unit);
  return Number.isFinite(value) ? value * (found ? found[2] : 1) : 0;
}

function fromMetres(metres, unit) {
  const found = LENGTH_UNITS.find((u) => u[0] === unit);
  return found ? metres / found[2] : metres;
}

export function mount(container) {
  while (container.firstChild) {
    container.removeChild(container.firstChild);
  }

  const state = {
    mode: 'drawing-to-real', // 'drawing-to-real' | 'real-to-drawing'
    scaleDenominator: 50,
    scaleCustom: '',
    drawingValue: '',
    drawingUnit: 'mm',
    realValue: '',
    realUnit: 'm'
  };

  const status = el('div', {
    style: 'margin-top:10px;font-size:0.85rem;color:var(--muted);min-height:1.4em;'
  });

  const progressWrap = el('div', {
    style: 'margin-top:10px;height:10px;background:var(--bg);border:1px solid var(--border-outer);border-radius:999px;overflow:hidden;display:none;'
  });
  const progressFill = el('div', {
    style: 'height:100%;width:0%;background:#3b82f6;transition:width .25s ease;'
  });
  progressWrap.appendChild(progressFill);

  const resultsCard = el('div', { style: cardStyle + ';display:none;' });
  const resultsHtml = el('div');

  const modeSelect = el('select', {
    style: inputStyle,
    events: { change: (e) => { state.mode = e.target.value; toggleMode(); compute(); } }
  });
  for (const [value, label] of [
    ['drawing-to-real', 'Drawing → Real-world size'],
    ['real-to-drawing', 'Real-world → Drawing size']
  ]) {
    modeSelect.appendChild(el('option', { value, text: label }));
  }

  const scaleSelect = el('select', {
    style: inputStyle,
    events: { change: (e) => {
      const value = e.target.value;
      const isCustom = value === 'custom';
      customScaleInput.style.display = isCustom ? '' : 'none';
      state.scaleCustom = isCustom ? customScaleInput.value : '';
      state.scaleDenominator = isCustom ? (nz(customScaleInput.value) || 1) : Number(value);
      compute();
    } }
  });
  for (const [value, label, denom] of SCALE_PRESETS) {
    scaleSelect.appendChild(el('option', { value: denom ?? 'custom', text: label }));
  }

  const customScaleInput = el('input', {
    type: 'number', value: '', min: '1', step: '1', placeholder: 'e.g. 75',
    style: inputStyle + ';width:110px;display:inline-block;display:none;',
    events: { input: (e) => { state.scaleCustom = e.target.value; state.scaleDenominator = nz(e.target.value) || 1; compute(); } }
  });

  const scaleInfo = el('div', {
    style: 'font-size:0.8rem;color:var(--muted);margin-top:4px;'
  }, ['1:50 means 1 unit on the drawing equals 50 in reality.']);

  const drawingInput = el('input', {
    type: 'number', value: '', min: '0', step: 'any', placeholder: '0',
    style: inputStyle,
    events: { input: (e) => { state.drawingValue = e.target.value; compute(); } }
  });
  const drawingUnitSelect = el('select', { style: inputStyle });
  for (const [code, label] of LENGTH_UNITS) {
    drawingUnitSelect.appendChild(el('option', { value: code, text: label }));
  }
  drawingUnitSelect.value = state.drawingUnit;

  const realInput = el('input', {
    type: 'number', value: '', min: '0', step: 'any', placeholder: '0',
    style: inputStyle,
    events: { input: (e) => { state.realValue = e.target.value; compute(); } }
  });
  const realUnitSelect = el('select', { style: inputStyle });
  for (const [code, label] of LENGTH_UNITS) {
    realUnitSelect.appendChild(el('option', { value: code, text: label }));
  }
  realUnitSelect.value = state.realUnit;

  const drawingGroup = el('div', { style: 'display:flex;flex-direction:column;gap:4px;' }, [
    el('label', { style: 'font-size:0.8rem;color:var(--muted);' }, ['Drawing size']),
    el('div', { style: 'display:flex;gap:8px;' }, [drawingInput, drawingUnitSelect])
  ]);
  const realGroup = el('div', { style: 'display:flex;flex-direction:column;gap:4px;' }, [
    el('label', { style: 'font-size:0.8rem;color:var(--muted);' }, ['Real-world size']),
    el('div', { style: 'display:flex;gap:8px;' }, [realInput, realUnitSelect])
  ]);

  const header = el('div', { style: 'margin-bottom:14px;' }, [
    el('h2', { style: 'margin:0 0 4px;font-size:1.25rem;' }, ['Blueprint Scale Converter']),
    el('p', { style: 'margin:0;color:var(--muted);font-size:0.9rem;' }, ['Convert drawing measurements to real-world sizes (and back) using architectural & engineering scales — 100% in your browser.'])
  ]);

  const controls = el('div', { style: cardStyle + ';margin-bottom:14px;display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;' }, [
    el('div', { style: 'display:flex;flex-direction:column;gap:4px;' }, [
      el('label', { style: 'font-size:0.8rem;color:var(--muted);' }, ['Conversion direction']),
      modeSelect
    ]),
    el('div', { style: 'display:flex;flex-direction:column;gap:4px;' }, [
      el('label', { style: 'font-size:0.8rem;color:var(--muted);' }, ['Scale']),
      scaleSelect,
      customScaleInput
    ]),
    scaleInfo
  ]);

  function toggleMode() {
    const isDrawingToReal = state.mode === 'drawing-to-real';
    drawingInput.placeholder = isDrawingToReal ? 'Drawing size on blueprint' : 'Drawing size on blueprint';
    realInput.placeholder = isDrawingToReal ? 'Real-world size' : 'Real-world size';
    compute();
  }

  function scaleDenominator() {
    return state.scaleDenominator && state.scaleDenominator > 0 ? state.scaleDenominator : 1;
  }

  function compute() {
    const rows = [];
    const drawingM = toMetres(nz(state.drawingValue), state.drawingUnit);
    const realM = toMetres(nz(state.realValue), state.realUnit);
    const denom = scaleDenominator();

    let drawingResultM, realResultM;
    if (state.mode === 'drawing-to-real') {
      realResultM = drawingM * denom;
      drawingResultM = drawingM;
    } else {
      drawingResultM = realM / denom;
      realResultM = realM;
    }

    const drawingResult = fromMetres(drawingResultM, state.drawingUnit);
    const realResult = fromMetres(realResultM, state.realUnit);

    rows.push({
      drawingValue: nz(state.drawingValue),
      drawingUnit: state.drawingUnit,
      drawingResult,
      realValue: nz(state.realValue),
      realUnit: state.realUnit,
      realResult,
      denom,
      mode: state.mode,
      hasInput: nz(state.drawingValue) > 0 || nz(state.realValue) > 0
    });

    return rows;
  }

  function render() {
    const rows = compute();
    const r = rows[0];
    resultsHtml.textContent = '';
    const lines = [
      'Blueprint Scale Converter — Tools Maya',
      '',
      `Scale: 1 : ${r.denom}`,
      `Direction: ${state.mode === 'drawing-to-real' ? 'Drawing → Real-world' : 'Real-world → Drawing'}`,
      ''
    ];
    if (state.mode === 'drawing-to-real') {
      lines.push(`Drawing: ${fmtNum(r.drawingValue)} ${r.drawingUnit}`);
      lines.push(`Real-world: ${fmtNum(r.realResult)} ${r.realUnit}`);
    } else {
      lines.push(`Real-world: ${fmtNum(r.realValue)} ${r.realUnit}`);
      lines.push(`Drawing: ${fmtNum(r.drawingResult)} ${r.drawingUnit}`);
    }
    lines.push('');
    lines.push('100% client-side — nothing uploaded, no account.');
    resultsHtml.textContent = lines.join('\n');

    const table = el('table', { style: 'width:100%;border-collapse:collapse;font-size:0.9rem;' }, [
      el('thead', {}, [
        el('tr', {}, [
          el('th', { style: cellStyle + 'text-align:left;' }, ['Item']),
          el('th', { style: cellStyle + 'text-align:right;' }, ['Value']),
          el('th', { style: cellStyle + 'text-align:right;' }, ['Unit'])
        ])
      ]),
      el('tbody', {},
        [
          ['Scale', `1 : ${r.denom}`, 'ratio'],
          [state.mode === 'drawing-to-real' ? 'Drawing size' : 'Real-world size', fmtNum(state.mode === 'drawing-to-real' ? r.drawingValue : r.realValue), state.mode === 'drawing-to-real' ? r.drawingUnit : r.realUnit],
          [state.mode === 'drawing-to-real' ? 'Real-world size' : 'Drawing size', fmtNum(state.mode === 'drawing-to-real' ? r.realResult : r.drawingResult), state.mode === 'drawing-to-real' ? r.realUnit : r.drawingUnit]
        ].map(([label, value, unit]) => el('tr', {}, [
          el('td', { style: cellStyle }, [label]),
          el('td', { style: cellStyle + 'text-align:right;' }, [value]),
          el('td', { style: cellStyle + 'text-align:right;' }, [unit])
        ]))
      ),
      el('tfoot', {}, [
        el('tr', {}, [
          el('td', { style: cellStyle + 'font-weight:bold;border-top:2px solid var(--border-outer);' }, ['Result']),
          el('td', { style: cellStyle + 'text-align:right;font-weight:bold;' }, [fmtNum(state.mode === 'drawing-to-real' ? r.realResult : r.drawingResult)]),
          el('td', { style: cellStyle + 'text-align:right;font-weight:bold;' }, [state.mode === 'drawing-to-real' ? r.realUnit : r.drawingUnit])
        ])
      ])
    ]);

    resultsCard.style.display = '';
    resultsCard.textContent = '';
    resultsCard.appendChild(table);
    resultsCard.appendChild(resultsHtml);
  }

  function showProgress(pct) {
    progressWrap.style.display = '';
    progressFill.style.width = Math.min(100, Math.max(0, pct)) + '%';
    if (pct >= 100) {
      setTimeout(() => { progressWrap.style.display = 'none'; progressFill.style.width = '0%'; }, 600);
    }
  }

  function copyText(text, okMessage) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => { status.textContent = okMessage; }).catch(() => { status.textContent = 'Copy blocked — select the text manually.'; });
      } else {
        status.textContent = 'Copy blocked — select the text manually.';
      }
    } catch (err) {
      status.textContent = 'Copy blocked — select the text manually.';
    }
  }

  const copyBtn = el('button', {
    style: 'padding:8px 14px;margin-top:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);cursor:pointer;font-size:0.9rem;',
    events: { click: () => copyText(resultsHtml.textContent, 'Summary copied to your clipboard.') }
  }, ['Copy summary']);

  const csvBtn = el('button', {
    style: 'padding:8px 14px;margin-top:10px;margin-left:8px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);cursor:pointer;font-size:0.9rem;',
    events: { click: () => {
      const r = compute()[0];
      const lines = ['Blueprint Scale Converter','Scale,1:'+r.denom,'Direction,'+(state.mode==='drawing-to-real'?'Drawing→Real':'Real→Drawing'),
        'Input value,'+fmtNum(state.mode==='drawing-to-real'?r.drawingValue:r.realValue),(state.mode==='drawing-to-real'?r.drawingUnit:r.realUnit),
        'Result value,'+fmtNum(state.mode==='drawing-to-real'?r.realResult:r.drawingResult),(state.mode==='drawing-to-real'?r.realUnit:r.drawingUnit)];
      try {
        const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'blueprint-scale-conversion.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        status.textContent = 'CSV downloaded.';
      } catch (err) {
        status.textContent = 'Download failed — copy the summary instead.';
      }
    }}
  }, ['Download CSV']);

  const resetBtn = el('button', {
    style: 'padding:8px 14px;margin-top:10px;margin-left:8px;border:1px solid var(--border-outer);border-radius:8px;background:transparent;color:var(--muted);cursor:pointer;font-size:0.9rem;',
    events: { click: () => {
      state.drawingValue = ''; state.realValue = '';
      drawingInput.value = ''; realInput.value = '';
      resultsCard.style.display = 'none';
      status.textContent = '';
      progressWrap.style.display = 'none'; progressFill.style.width = '0%';
    }}
  }, ['Clear']);

  const inputs = [modeSelect, scaleSelect, customScaleInput, drawingInput, drawingUnitSelect, realInput, realUnitSelect];
  inputs.forEach((inp) => {
    inp.addEventListener('input', () => { showProgress(50); compute(); render(); showProgress(100); });
    inp.addEventListener('change', () => { showProgress(50); compute(); render(); showProgress(100); });
  });

  container.appendChild(header);
  container.appendChild(controls);
  container.appendChild(drawingGroup);
  container.appendChild(realGroup);
  container.appendChild(resultsCard);
  container.appendChild(el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;' }, [copyBtn, csvBtn, resetBtn]));
  container.appendChild(progressWrap);
  container.appendChild(status);

  // Initial render
  showProgress(100);
  compute();
  render();
}
