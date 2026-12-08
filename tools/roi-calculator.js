/*
 * ROI & Annualized Return Calculator — 100% client-side.
 * Calculates Total ROI %, Net Profit/Loss, Annualized ROI (CAGR),
 * and Investment Multiple over any holding period.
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

  const savedCur = localStorage.getItem('kilo_roi_currency') || 'USD';
  let currentCur = CURRENCIES.find(c => c.code === savedCur) || CURRENCIES[0];

  const state = {
    invested: 10000,
    returned: 15500,
    years: 3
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
    textContent: 'Investment Details',
    style: { margin: '0', fontSize: '1.05rem', fontWeight: '700' }
  }));

  const inputsMap = {};
  function makeField(key, labelText, defaultVal, step = '100') {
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

  makeField('invested', 'Amount Invested (Initial Cost)', state.invested, '500');
  makeField('returned', 'Amount Returned (Final Value)', state.returned, '500');
  makeField('years', 'Holding Period (Years)', state.years, '0.5');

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

  const totalRoiVal = el('div', { style: { fontSize: '2.2rem', fontWeight: '800', lineHeight: '1.1' } });
  const cagrVal = el('div', { style: { fontSize: '1.3rem', fontWeight: '700' } });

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

  const netProfitVal = el('div', { style: { fontWeight: '700', fontSize: '1rem' } });
  const multipleVal = el('div', { style: { fontWeight: '700', fontSize: '1rem' } });

  function statCell(label, valNode) {
    return el('div', { style: { display: 'flex', flexDirection: 'column', gap: '2px', minWidth: '0' } }, [
      el('span', { textContent: label, style: { fontSize: '0.78rem', opacity: '0.75' } }),
      valNode
    ]);
  }

  summaryBox.appendChild(statCell('Net Profit / Loss', netProfitVal));
  summaryBox.appendChild(statCell('Investment Multiple', multipleVal));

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
      state.invested = 10000;
      state.returned = 15500;
      state.years = 3;
      Object.keys(inputsMap).forEach(k => {
        inputsMap[k].value = String(state[k]);
      });
      update();
    }
  });
  actionsRow.appendChild(resetBtn);

  if (window.KiloShare && typeof window.KiloShare.mountButtons === 'function') {
    window.KiloShare.mountButtons(actionsRow, () => ({ ...state, currency: currentCur.code }));
  }

  resultsCard.appendChild(el('span', { textContent: 'Total Return on Investment (ROI)', style: { fontSize: '0.95rem', fontWeight: '700' } }));
  resultsCard.appendChild(totalRoiVal);
  resultsCard.appendChild(el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9rem' } }, [
    el('span', { textContent: 'Annualized ROI (CAGR):' }),
    cagrVal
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
    localStorage.setItem('kilo_roi_currency', currentCur.code);
    update();
  });

  function update() {
    const net = state.returned - state.invested;
    const roi = state.invested > 0 ? (net / state.invested) * 100 : 0;
    const mult = state.invested > 0 ? state.returned / state.invested : 0;
    const cagr = (state.invested > 0 && state.years > 0 && state.returned > 0)
      ? (Math.pow(state.returned / state.invested, 1 / state.years) - 1) * 100
      : 0;

    const color = net >= 0 ? '#16a34a' : '#dc2626';
    totalRoiVal.textContent = (roi >= 0 ? '+' : '') + roi.toFixed(2) + '%';
    totalRoiVal.style.color = color;
    cagrVal.textContent = (cagr >= 0 ? '+' : '') + cagr.toFixed(2) + '% / yr';
    cagrVal.style.color = color;
    netProfitVal.textContent = fmt(net);
    netProfitVal.style.color = color;
    multipleVal.textContent = mult.toFixed(2) + 'x';
  }

  update();
}
