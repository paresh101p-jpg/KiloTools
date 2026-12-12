/*
 * Room Area & Square Footage Calculator — 100% client-side.
 * Works out the floor area of one or more rooms in sq ft, sq m, sq in and
 * sq yd, with optional wastage and flooring cost. L-shaped rooms are entered
 * as two rectangles. Nothing leaves the browser.
 */

const inputStyle =
  'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const cardStyle =
  'background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;min-width:0;';
const cellStyle =
  'padding:7px 6px;border-bottom:1px solid var(--border-outer);';

const SQFT_TO_SQM = 0.092903;
const SQFT_TO_SQIN = 144;
const SQFT_TO_SQYD = 1 / 9;

const CURRENCIES = [
  ['USD', 'US Dollar (USD)'], ['EUR', 'Euro (EUR)'], ['GBP', 'British Pound (GBP)'],
  ['INR', 'Indian Rupee (INR)'], ['CAD', 'Canadian Dollar (CAD)'], ['AUD', 'Australian Dollar (AUD)'],
  ['AED', 'UAE Dirham (AED)'], ['SAR', 'Saudi Riyal (SAR)'], ['SGD', 'Singapore Dollar (SGD)'],
  ['CHF', 'Swiss Franc (CHF)'], ['JPY', 'Japanese Yen (JPY)'], ['CNY', 'Chinese Yuan (CNY)'],
  ['HKD', 'Hong Kong Dollar (HKD)'], ['KRW', 'South Korean Won (KRW)'], ['SEK', 'Swedish Krona (SEK)'],
  ['NOK', 'Norwegian Krone (NOK)'], ['DKK', 'Danish Krone (DKK)'], ['PLN', 'Polish Złoty (PLN)'],
  ['CZK', 'Czech Koruna (CZK)'], ['HUF', 'Hungarian Forint (HUF)'], ['ILS', 'Israeli Shekel (ILS)'],
  ['RUB', 'Russian Ruble (RUB)'], ['BRL', 'Brazilian Real (BRL)'], ['MXN', 'Mexican Peso (MXN)'],
  ['ZAR', 'South African Rand (ZAR)'], ['TRY', 'Turkish Lira (TRY)'], ['THB', 'Thai Baht (THB)'],
  ['MYR', 'Malaysian Ringgit (MYR)'], ['IDR', 'Indonesian Rupiah (IDR)']
];

const CURRENCY_SYMBOL = {
  USD: '$', EUR: '€', GBP: '£', INR: '₹', CAD: 'C$', AUD: 'A$', AED: 'AED', SAR: 'SAR',
  SGD: 'S$', CHF: 'CHF', JPY: '¥', CNY: '¥', HKD: 'HK$', KRW: '₩', SEK: 'kr', NOK: 'kr',
  DKK: 'kr', PLN: 'zł', CZK: 'Kč', HUF: 'Ft', ILS: '₪', RUB: '₽', BRL: 'R$', MXN: '$',
  ZAR: 'R', TRY: '₺', THB: '฿', MYR: 'RM', IDR: 'Rp'
};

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

function fmtNum(value) {
  return round2(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function mount(container) {
  let roomIdCounter = 0;
  while (container.firstChild) {
    container.removeChild(container.firstChild);
  }

  const state = {
    rooms: [],
    unit: 'ft',
    wastage: 10,
    costPerUnit: 0,
    currency: 'USD'
  };

  const status = el('div', {
    style: 'margin-top:10px;font-size:0.85rem;color:var(--muted);min-height:1.4em;'
  });

  const resultsCard = el('div', { style: cardStyle + ';display:none;' });
  const resultsHtml = el('div');

  const roomsList = el('div', { style: 'display:flex;flex-direction:column;gap:8px;' });

  const unitSelect = el('select', {
    style: inputStyle,
    events: { change: (e) => { state.unit = e.target.value; render(); compute(); } }
  });
  for (const [code, label] of [['ft', 'Feet (ft)'], ['m', 'Metres (m)']]) {
    unitSelect.appendChild(el('option', { value: code, text: label }));
  }

  const wastageInput = el('input', {
    type: 'number', value: '10', min: '0', max: '100', step: '1',
    style: inputStyle + ';width:70px;display:inline-block;',
    events: { input: (e) => { state.wastage = nz(e.target.value); compute(); } }
  });

  const costInput = el('input', {
    type: 'number', value: '0', min: '0', step: 'any',
    style: inputStyle + ';width:110px;display:inline-block;',
    events: { input: (e) => { state.costPerUnit = nz(e.target.value); compute(); } }
  });

  const currencySelect = el('select', {
    style: inputStyle + ';width:150px;display:inline-block;',
    events: { change: (e) => { state.currency = e.target.value; compute(); } }
  });
  for (const [code, label] of CURRENCIES) {
    currencySelect.appendChild(el('option', { value: code, text: label }));
  }

  const addRoomBtn = el('button', {
    style: 'padding:10px 14px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);cursor:pointer;font-size:0.9rem;',
    events: { click: addRoom }
  }, ['Add room']);

  const header = el('div', { style: 'margin-bottom:14px;' }, [
    el('h2', { style: 'margin:0 0 4px;font-size:1.25rem;' }, ['Room Area & Square Footage Calculator']),
    el('p', { style: 'margin:0;color:var(--muted);font-size:0.9rem;' }, ['Area, wastage and flooring cost for one or more rooms — 100% in your browser, nothing uploaded.'])
  ]);

  const controls = el('div', { style: cardStyle + ';margin-bottom:14px;display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;' }, [
    el('div', { style: 'display:flex;flex-direction:column;gap:4px;' }, [
      el('label', { style: 'font-size:0.8rem;color:var(--muted);' }, ['Unit']),
      unitSelect
    ]),
    el('div', { style: 'display:flex;flex-direction:column;gap:4px;' }, [
      el('label', { style: 'font-size:0.8rem;color:var(--muted);' }, ['Wastage %']),
      wastageInput
    ]),
    el('div', { style: 'display:flex;flex-direction:column;gap:4px;' }, [
      el('label', { style: 'font-size:0.8rem;color:var(--muted);' }, ['Cost per unit']),
      costInput
    ]),
    el('div', { style: 'display:flex;flex-direction:column;gap:4px;' }, [
      el('label', { style: 'font-size:0.8rem;color:var(--muted);' }, ['Currency']),
      currencySelect
    ]),
    addRoomBtn
  ]);

  function roomRow(room) {
    const extToggle = el('input', {
      type: 'checkbox',
      style: 'margin-top:2px;',
      events: { change: () => { room.ext = extToggle.checked; extFields.style.display = room.ext ? '' : 'none'; compute(); } }
    });
    const extFields = el('div', {
      style: 'margin-top:6px;padding:8px;border:1px dashed var(--border-outer);border-radius:6px;background:var(--surface_variant);display:none;gap:8px;flex-wrap:wrap;'
    }, [
      el('span', { style: 'font-size:0.8rem;color:var(--muted);' }, ['Extension (L-shape)']),
      el('input', {
        type: 'number', value: room.extLength || '', placeholder: 'Length',
        style: inputStyle + ';width:120px;display:inline-block;',
        events: { input: (e) => { room.extLength = nz(e.target.value); compute(); } }
      }),
      el('input', {
        type: 'number', value: room.extWidth || '', placeholder: 'Width',
        style: inputStyle + ';width:120px;display:inline-block;',
        events: { input: (e) => { room.extWidth = nz(e.target.value); compute(); } }
      })
    ]);
    const removeBtn = el('button', {
      style: 'padding:6px 10px;border:1px solid var(--border-outer);border-radius:6px;background:transparent;color:var(--muted);cursor:pointer;font-size:0.8rem;',
      events: { click: () => { state.rooms = state.rooms.filter((r) => r.id !== room.id); render(); compute(); } }
    }, ['Remove']);
    const row = el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;align-items:end;' }, [
      el('strong', { style: 'font-size:0.85rem;color:var(--text);' }, [`Room ${room.id}`]),
      el('input', {
        type: 'number', value: room.length || '', placeholder: 'Length',
        style: inputStyle + ';width:110px;',
        events: { input: (e) => { room.length = nz(e.target.value); compute(); } }
      }),
      el('input', {
        type: 'number', value: room.width || '', placeholder: 'Width',
        style: inputStyle + ';width:110px;',
        events: { input: (e) => { room.width = nz(e.target.value); compute(); } }
      }),
      el('select', {
        style: inputStyle + ';width:110px;',
        events: { change: (e) => { room.unit = e.target.value; compute(); } }
      }, [
        el('option', { value: 'ft', text: 'ft' }),
        el('option', { value: 'm', text: 'm' })
      ]),
      el('label', { style: 'display:flex;align-items:center;gap:6px;font-size:0.8rem;color:var(--text);cursor:pointer;' }, [
        extToggle,
        el('span', ['L-shape / extension'])
      ]),
      extFields,
      removeBtn
    ]);
    if (room.ext) extFields.style.display = '';
    return row;
  }

  function addRoom() {
    state.rooms.push({ id: ++roomIdCounter, length: '', width: '', unit: state.unit, ext: false, extLength: '', extWidth: '' });
    render();
    compute();
  }

  function render() {
    roomsList.textContent = '';
    for (const room of state.rooms) {
      roomsList.appendChild(roomRow(room));
    }
  }

  function toSqFt(area, unit) {
    return unit === 'm' ? area / SQFT_TO_SQM : area;
  }

  function compute() {
    let totalSqFt = 0;
    const rows = [];
    for (const room of state.rooms) {
      const main = nz(room.length) * nz(room.width);
      const ext = room.ext ? nz(room.extLength) * nz(room.extWidth) : 0;
      const roomArea = main + ext;
      const roomSqFt = toSqFt(roomArea, room.unit);
      totalSqFt += roomSqFt;
      rows.push({ room, area: roomArea, sqFt: roomSqFt });
    }

    const wastageFactor = 1 + state.wastage / 100;
    const wastageSqFt = totalSqFt * wastageFactor;
    const symbol = CURRENCY_SYMBOL[state.currency] || '$';

    const areaSqM = totalSqFt * SQFT_TO_SQM;
    const areaSqIn = totalSqFt * SQFT_TO_SQIN;
    const areaSqYd = totalSqFt * SQFT_TO_SQYD;
    const wastageSqM = wastageSqFt * SQFT_TO_SQM;
    const costPerSqFt = state.costPerUnit;
    const costPerSqM = state.costPerUnit / SQFT_TO_SQM;
    const cost = state.unit === 'ft' ? wastageSqFt * costPerSqFt : wastageSqM * costPerSqM;

    const lines = [
      'Room Area & Square Footage Calculator — Tools Maya',
      '',
      `Unit: ${state.unit === 'ft' ? 'Feet' : 'Metres'}  |  Wastage: ${state.wastage}%`,
      `Rooms: ${state.rooms.length}`,
      '',
      'Per room:'
    ];
    for (const r of rows) {
      lines.push(
        `  Room ${r.room.id}: ${fmtNum(r.area)} ${r.room.unit === 'ft' ? 'sq ft' : 'sq m'}` +
        (r.room.ext ? ` (+ extension)` : '')
      );
    }
    lines.push('');
    lines.push(`Total area: ${fmtNum(totalSqFt)} sq ft (${fmtNum(areaSqM)} sq m, ${fmtNum(areaSqIn)} sq in, ${fmtNum(areaSqYd)} sq yd)`);
    lines.push(`With ${state.wastage}% wastage: ${fmtNum(wastageSqFt)} sq ft (${fmtNum(wastageSqM)} sq m)`);
    if (state.costPerUnit > 0) {
      lines.push(`Cost per ${state.unit === 'ft' ? 'sq ft' : 'sq m'}: ${symbol}${fmtNum(state.costPerUnit)}`);
      lines.push(`Estimated flooring cost: ${symbol}${fmtNum(cost)}`);
    }
    lines.push('');
    lines.push('100% client-side — nothing uploaded, no account.');

    resultsHtml.textContent = lines.join('\n');

    const table = el('table', { style: 'width:100%;border-collapse:collapse;font-size:0.9rem;' }, [
      el('thead', {}, [
        el('tr', {}, [
          el('th', { style: cellStyle + 'text-align:left;' }, ['Room']),
          el('th', { style: cellStyle + 'text-align:right;' }, ['Length']),
          el('th', { style: cellStyle + 'text-align:right;' }, ['Width']),
          el('th', { style: cellStyle + 'text-align:right;' }, ['Area']),
          el('th', { style: cellStyle + 'text-align:right;' }, ['Area (sq ft)'])
        ])
      ]),
      el('tbody', {},
        rows.map((r) => el('tr', {}, [
          el('td', { style: cellStyle }, [`Room ${r.room.id}`]),
          el('td', { style: cellStyle + 'text-align:right;' }, [fmtNum(nz(r.room.length))]),
          el('td', { style: cellStyle + 'text-align:right;' }, [fmtNum(nz(r.room.width))]),
          el('td', { style: cellStyle + 'text-align:right;' }, [fmtNum(r.area) + ' ' + (r.room.unit === 'ft' ? 'sq ft' : 'sq m')]),
          el('td', { style: cellStyle + 'text-align:right;' }, [fmtNum(r.sqFt) + ' sq ft'])
        ]))
      ),
      el('tfoot', {}, [
        el('tr', {}, [
          el('td', { style: cellStyle + 'font-weight:bold;border-top:2px solid var(--border-outer);' }, ['Total']),
          el('td', { style: cellStyle + 'text-align:right;font-weight:bold;' }, ['']),
          el('td', { style: cellStyle + 'text-align:right;font-weight:bold;' }, ['']),
          el('td', { style: cellStyle + 'text-align:right;font-weight:bold;' }, [fmtNum(totalSqFt) + ' sq ft']),
          el('td', { style: cellStyle + 'text-align:right;font-weight:bold;' }, [fmtNum(totalSqFt) + ' sq ft'])
        ])
      ])
    ]);

    const summary = el('div', { style: 'margin-top:10px;display:flex;flex-wrap:wrap;gap:12px;' }, [
      el('div', { style: 'flex:1;min-width:140px;' }, [
        el('div', { style: 'font-size:0.8rem;color:var(--muted);' }, ['Total area']),
        el('div', { style: 'font-size:1.1rem;font-weight:bold;' }, [fmtNum(totalSqFt) + ' sq ft']),
        el('div', { style: 'font-size:0.8rem;color:var(--muted);margin-top:2px;' }, [fmtNum(areaSqM) + ' sq m · ' + fmtNum(areaSqYd) + ' sq yd'])
      ]),
      el('div', { style: 'flex:1;min-width:140px;' }, [
        el('div', { style: 'font-size:0.8rem;color:var(--muted);' }, [`With ${state.wastage}% wastage`]),
        el('div', { style: 'font-size:1.1rem;font-weight:bold;' }, [fmtNum(wastageSqFt) + ' sq ft']),
        el('div', { style: 'font-size:0.8rem;color:var(--muted);margin-top:2px;' }, [fmtNum(wastageSqM) + ' sq m'])
      ]),
      el('div', { style: 'flex:1;min-width:140px;' }, [
        el('div', { style: 'font-size:0.8rem;color:var(--muted);' }, ['Estimated cost']),
        el('div', { style: 'font-size:1.1rem;font-weight:bold;' }, [state.costPerUnit > 0 ? symbol + fmtNum(cost) : '—']),
        el('div', { style: 'font-size:0.8rem;color:var(--muted);margin-top:2px;' }, [state.costPerUnit > 0 ? 'per ' + state.unit : 'Set a cost per unit'])
      ])
    ]);

    resultsCard.style.display = '';
    resultsCard.textContent = '';
    resultsCard.appendChild(table);
    resultsCard.appendChild(summary);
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
      const lines = ['Room,Length,Width,Unit,Area (sq ft),Wastage sq ft'];
      for (const r of state.rooms) {
        const main = nz(r.length) * nz(r.width);
        const ext = r.ext ? nz(r.extLength) * nz(r.extWidth) : 0;
        const area = main + ext;
        const sqFt = toSqFt(area, r.unit);
        lines.push(`Room ${r.id},${fmtNum(nz(r.length))},${fmtNum(nz(r.width))},${r.unit},${fmtNum(sqFt)},${fmtNum(sqFt * (1 + state.wastage / 100))}`);
      }
      try {
        const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'room-area-square-footage.csv';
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
      state.rooms = [];
      state.unit = 'ft';
      state.wastage = 10;
      state.costPerUnit = 0;
      state.currency = 'USD';
      unitSelect.value = 'ft';
      wastageInput.value = '10';
      costInput.value = '0';
      currencySelect.value = 'USD';
      roomsList.textContent = '';
      resultsCard.style.display = 'none';
      status.textContent = '';
    }}
  }, ['Reset']);

  container.appendChild(header);
  container.appendChild(controls);
  container.appendChild(el('div', { style: 'font-size:0.8rem;color:var(--muted);margin-bottom:6px;' }, ['Rooms']));
  container.appendChild(roomsList);
  container.appendChild(addRoomBtn);
  container.appendChild(resultsCard);
  container.appendChild(el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;' }, [copyBtn, csvBtn, resetBtn]));
  container.appendChild(status);

  render();
  compute();
}
