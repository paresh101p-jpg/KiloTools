/*
 * Inflation & Purchasing Power Calculator — 100% client-side.
 * Calculates future cost of goods, purchasing power erosion, and cumulative inflation
 * over any number of years with custom or preset inflation rates.
 */

const CURRENCIES = [
  { code: 'USD', symbol: '$', locale: 'en-US', label: 'USD ($)' },
  { code: 'INR', symbol: '₹', locale: 'en-IN', label: 'INR (₹)' },
  { code: 'EUR', symbol: '€', locale: 'de-DE', label: 'EUR (€)' },
  { code: 'GBP', symbol: '£', locale: 'en-GB', label: 'GBP (£)' },
  { code: 'CAD', symbol: 'C$', locale: 'en-CA', label: 'CAD (C$)' },
  { code: 'AUD', symbol: 'A$', locale: 'en-AU', label: 'AUD (A$)' }
];

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'style' && typeof v === 'object') {
      Object.assign(node.style, v);
    } else if (k === 'className') {
      node.className = v;
    } else if (k === 'textContent') {
      node.textContent = v;
    } else if (k.startsWith('on') && typeof v === 'function') {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else {
      node.setAttribute(k, v);
    }
  }
  for (const child of children) {
    if (typeof child === 'string') {
      node.appendChild(document.createTextNode(child));
    } else if (child) {
      node.appendChild(child);
    }
  }
  return node;
}

export function mount(container) {
  while (container.firstChild) container.removeChild(container.firstChild);

  const savedCur = localStorage.getItem('kilo_inf_currency') || 'USD';
  let currentCur = CURRENCIES.find(c => c.code === savedCur) || CURRENCIES[0];

  const state = {
    amount: 1000,
    rate: 3.2,
    years: 10
  };

  function fmt(val) {
    try {
      return new Intl.NumberFormat(currentCur.locale, {
        style: 'currency',
        currency: currentCur.code,
        maximumFractionDigits: 2
      }).format(isFinite(val) ? val : 0);
    } catch {
      return currentCur.symbol + (val || 0).toFixed(2);
    }
  }

  const wrap = el('div', {
    style: {
      width: '100%',
      maxWidth: '960px',
      margin: '0 auto',
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      gap: '20px'
    }
  });

  const topBar = el('div', {
    style: {
      display: 'flex',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: '12px',
      padding: '12px 16px',
      background: 'var(--bg-card, var(--bg))',
      border: '1px solid var(--border-outer)',
      borderRadius: '12px',
      boxSizing: 'border-box'
    }
  });

  const curSelect = el('select', {
    'aria-label': 'Currency',
    style: {
      padding: '8px 12px',
      borderRadius: '8px',
      border: '1px solid var(--border-outer)',
      background: 'var(--bg)',
      color: 'var(--text)',
      fontSize: '0.9rem'
    }
  });
  CURRENCIES.forEach(c => {
    const opt = el('option', { value: c.code, textContent: c.label });
    if (c.code === currentCur.code) opt.selected = true;
    curSelect.appendChild(opt);
  });

  const presetSelect = el('select', {
    'aria-label': 'Inflation Preset',
    style: {
      padding: '8px 12px',
      borderRadius: '8px',
      border: '1px solid var(--border-outer)',
      background: 'var(--bg)',
      color: 'var(--text)',
      fontSize: '0.9rem'
    }
  }, [
    el('option', { value: '3.2', textContent: 'US Historical Avg (3.2%)' }),
    el('option', { value: '2.0', textContent: 'Fed Target (2.0%)' }),
    el('option', { value: '5.5', textContent: 'High Inflation (5.5%)' }),
    el('option', { value: '6.0', textContent: 'Emerging Market Avg (6.0%)' })
  ]);

  topBar.appendChild(el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } }, [
    el('span', { textContent: 'Currency:', style: { fontSize: '0.88rem', fontWeight: '600' } }),
    curSelect
  ]));
  topBar.appendChild(el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } }, [
    el('span', { textContent: 'Preset Rate:', style: { fontSize: '0.88rem', fontWeight: '600' } }),
    presetSelect
  ]));

  const grid = el('div', {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
      gap: '20px',
      width: '100%',
      boxSizing: 'border-box'
    }
  });

  const inputsCard = el('div', {
    style: {
      padding: '20px',
      background: 'var(--bg-card, var(--bg))',
      border: '1px solid var(--border-outer)',
      borderRadius: '14px',
      display: 'flex',
      flexDirection: 'column',
      gap: '14px',
      minWidth: '0',
      boxSizing: 'border-box'
    }
  });

  inputsCard.appendChild(el('h3', {
    textContent: 'Amount, Rate & Timeframe',
    style: { margin: '0', fontSize: '1.05rem', fontWeight: '700' }
  }));

  const inputsMap = {};
  function makeField(key, labelText, defaultVal, step = '1') {
    const lbl = el('label', {
      style: { display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '0.86rem', fontWeight: '600' }
    }, [
      el('span', { textContent: labelText })
    ]);
    const inp = el('input', {
      type: 'number',
      min: '0',
      step,
      value: String(defaultVal),
      style: {
        width: '100%',
        padding: '10px 12px',
        border: '1px solid var(--border-outer)',
        borderRadius: '8px',
        background: 'var(--bg)',
        color: 'var(--text)',
        fontSize: '0.94rem',
        boxSizing: 'border-box'
      }
    });
    inp.addEventListener('input', () => {
      state[key] = Math.max(0, parseFloat(inp.value) || 0);
      update();
    });
    inputsMap[key] = inp;
    lbl.appendChild(inp);
    inputsCard.appendChild(lbl);
  }

  makeField('amount', 'Starting Amount / Cost Today', state.amount, '100');
  makeField('rate', 'Annual Inflation Rate (%)', state.rate, '0.1');
  makeField('years', 'Number of Years', state.years, '1');

  const resultsCard = el('div', {
    style: {
      padding: '20px',
      background: 'var(--bg-card, var(--bg))',
      border: '1px solid var(--border-outer)',
      borderRadius: '14px',
      display: 'flex',
      flexDirection: 'column',
      gap: '14px',
      minWidth: '0',
      boxSizing: 'border-box'
    }
  });

  const futureCostVal = el('div', { style: { fontSize: '2.1rem', fontWeight: '800', lineHeight: '1.1', color: '#d97706' } });
  const purchasingPowerVal = el('div', { style: { fontSize: '1.25rem', fontWeight: '700', color: '#dc2626' } });

  const summaryBox = el('div', {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '10px',
      padding: '12px',
      borderRadius: '10px',
      border: '1px solid var(--border-outer)',
      background: 'var(--bg)'
    }
  });

  const cumInfVal = el('div', { style: { fontWeight: '700', fontSize: '1rem' } });
  const lossPctVal = el('div', { style: { fontWeight: '700', fontSize: '1rem' } });

  function statCell(label, valNode) {
    return el('div', { style: { display: 'flex', flexDirection: 'column', gap: '2px', minWidth: '0' } }, [
      el('span', { textContent: label, style: { fontSize: '0.78rem', opacity: '0.75' } }),
      valNode
    ]);
  }

  summaryBox.appendChild(statCell('Cumulative Inflation', cumInfVal));
  summaryBox.appendChild(statCell('Purchasing Power Lost', lossPctVal));

  const actionsRow = el('div', {
    style: { display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '4px' }
  });

  const resetBtn = el('button', {
    type: 'button',
    textContent: 'Reset Defaults',
    style: {
      padding: '9px 14px',
      borderRadius: '8px',
      border: '1px solid var(--border-outer)',
      background: 'var(--bg)',
      color: 'var(--text)',
      cursor: 'pointer',
      fontSize: '0.85rem',
      fontWeight: '600'
    },
    onClick: () => {
      state.amount = 1000;
      state.rate = 3.2;
      state.years = 10;
      presetSelect.value = '3.2';
      Object.keys(inputsMap).forEach(k => {
        inputsMap[k].value = String(state[k]);
      });
      update();
    }
  });
  actionsRow.appendChild(resetBtn);

  if (window.MayaShare && typeof window.MayaShare.mountButtons === 'function') {
    window.MayaShare.mountButtons(actionsRow, () => ({ ...state, currency: currentCur.code }));
  }

  resultsCard.appendChild(el('span', { textContent: 'Future Equivalent Cost', style: { fontSize: '0.95rem', fontWeight: '700' } }));
  resultsCard.appendChild(futureCostVal);
  resultsCard.appendChild(el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9rem' } }, [
    el('span', { textContent: 'Future Purchasing Power:' }),
    purchasingPowerVal
  ]));
  resultsCard.appendChild(summaryBox);
  resultsCard.appendChild(actionsRow);

  grid.appendChild(inputsCard);
  grid.appendChild(resultsCard);
  wrap.appendChild(topBar);
  wrap.appendChild(grid);
  container.appendChild(wrap);

  curSelect.addEventListener('change', () => {
    currentCur = CURRENCIES.find(c => c.code === curSelect.value) || CURRENCIES[0];
    localStorage.setItem('kilo_inf_currency', currentCur.code);
    update();
  });

  presetSelect.addEventListener('change', () => {
    state.rate = parseFloat(presetSelect.value) || 3.2;
    inputsMap.rate.value = String(state.rate);
    update();
  });

  function update() {
    const r = state.rate / 100;
    const y = Math.min(100, state.years);
    const factor = Math.pow(1 + r, y);
    const futureCost = state.amount * factor;
    const purchasingPower = factor > 0 ? state.amount / factor : state.amount;
    const cumInf = (factor - 1) * 100;
    const lossPct = state.amount > 0 ? ((state.amount - purchasingPower) / state.amount) * 100 : 0;

    futureCostVal.textContent = fmt(futureCost);
    purchasingPowerVal.textContent = fmt(purchasingPower);
    cumInfVal.textContent = '+' + cumInf.toFixed(1) + '%';
    lossPctVal.textContent = '-' + lossPct.toFixed(1) + '%';
  }

  update();
}
