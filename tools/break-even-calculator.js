/*
 * Break-Even Point Calculator — 100% client-side.
 * Calculates Break-Even Units, Break-Even Revenue, Contribution Margin per unit,
 * Contribution Margin Ratio, and Units Needed for Target Profit.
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

  const savedCur = localStorage.getItem('kilo_be_currency') || 'USD';
  let currentCur = CURRENCIES.find(c => c.code === savedCur) || CURRENCIES[0];

  const state = {
    fixedCosts: 15000,
    variableCost: 25,
    sellingPrice: 60,
    targetProfit: 5000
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

  topBar.appendChild(el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } }, [
    el('span', { textContent: 'Currency:', style: { fontSize: '0.88rem', fontWeight: '600' } }),
    curSelect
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
    textContent: 'Costs & Pricing',
    style: { margin: '0', fontSize: '1.05rem', fontWeight: '700' }
  }));

  const inputsMap = {};
  function makeField(key, labelText, defaultVal, step = '5') {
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

  makeField('fixedCosts', 'Total Fixed Costs (Rent, Salaries, Overhead)', state.fixedCosts, '500');
  makeField('variableCost', 'Variable Cost per Unit', state.variableCost, '1');
  makeField('sellingPrice', 'Selling Price per Unit', state.sellingPrice, '1');
  makeField('targetProfit', 'Target Profit (Optional)', state.targetProfit, '500');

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

  const beUnitsVal = el('div', { style: { fontSize: '2.1rem', fontWeight: '800', lineHeight: '1.1', color: '#2563eb' } });
  const beRevVal = el('div', { style: { fontSize: '1.25rem', fontWeight: '700' } });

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

  const cmUnitVal = el('div', { style: { fontWeight: '700', fontSize: '1rem' } });
  const cmRatioVal = el('div', { style: { fontWeight: '700', fontSize: '1rem' } });
  const targetUnitsVal = el('div', { style: { fontWeight: '700', fontSize: '1rem' } });
  const targetRevVal = el('div', { style: { fontWeight: '700', fontSize: '1rem' } });

  function statCell(label, valNode) {
    return el('div', { style: { display: 'flex', flexDirection: 'column', gap: '2px', minWidth: '0' } }, [
      el('span', { textContent: label, style: { fontSize: '0.78rem', opacity: '0.75' } }),
      valNode
    ]);
  }

  summaryBox.appendChild(statCell('Contribution Margin / Unit', cmUnitVal));
  summaryBox.appendChild(statCell('Contribution Margin Ratio', cmRatioVal));
  summaryBox.appendChild(statCell('Units for Target Profit', targetUnitsVal));
  summaryBox.appendChild(statCell('Revenue for Target Profit', targetRevVal));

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
      state.fixedCosts = 15000;
      state.variableCost = 25;
      state.sellingPrice = 60;
      state.targetProfit = 5000;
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

  resultsCard.appendChild(el('span', { textContent: 'Break-Even Point (Units)', style: { fontSize: '0.95rem', fontWeight: '700' } }));
  resultsCard.appendChild(beUnitsVal);
  resultsCard.appendChild(el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9rem' } }, [
    el('span', { textContent: 'Break-Even Revenue:' }),
    beRevVal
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
    localStorage.setItem('kilo_be_currency', currentCur.code);
    update();
  });

  function update() {
    const cm = state.sellingPrice - state.variableCost;
    const cmRatio = state.sellingPrice > 0 ? (cm / state.sellingPrice) * 100 : 0;

    if (cm <= 0) {
      beUnitsVal.textContent = 'N/A (Price <= Variable Cost)';
      beUnitsVal.style.color = '#dc2626';
      beRevVal.textContent = fmt(0);
      cmUnitVal.textContent = fmt(cm);
      cmRatioVal.textContent = cmRatio.toFixed(1) + '%';
      targetUnitsVal.textContent = 'N/A';
      targetRevVal.textContent = fmt(0);
      return;
    }

    const beUnits = Math.ceil(state.fixedCosts / cm);
    const beRev = beUnits * state.sellingPrice;
    const tUnits = Math.ceil((state.fixedCosts + state.targetProfit) / cm);
    const tRev = tUnits * state.sellingPrice;

    beUnitsVal.textContent = beUnits.toLocaleString() + ' units';
    beUnitsVal.style.color = '#2563eb';
    beRevVal.textContent = fmt(beRev);
    cmUnitVal.textContent = fmt(cm);
    cmRatioVal.textContent = cmRatio.toFixed(1) + '%';
    targetUnitsVal.textContent = tUnits.toLocaleString() + ' units';
    targetRevVal.textContent = fmt(tRev);
  }

  update();
}
