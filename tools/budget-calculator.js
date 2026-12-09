/*
 * 50/30/20 Budget Calculator — 100% client-side.
 * Splits monthly or annual after-tax income into Needs (50%), Wants (30%),
 * and Savings & Debt (20%) with custom ratio support and actual expense comparison.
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

  const savedCur = localStorage.getItem('kilo_budget_currency') || 'USD';
  let currentCur = CURRENCIES.find(c => c.code === savedCur) || CURRENCIES[0];

  const state = {
    incomeMode: 'monthly',
    income: 5500,
    needsPct: 50,
    wantsPct: 30,
    savingsPct: 20,
    actualNeeds: 2600,
    actualWants: 1500,
    actualSavings: 1100
  };

  function fmt(val) {
    try {
      return new Intl.NumberFormat(currentCur.locale, {
        style: 'currency',
        currency: currentCur.code,
        maximumFractionDigits: 0
      }).format(isFinite(val) ? val : 0);
    } catch {
      return currentCur.symbol + Math.round(val || 0).toLocaleString();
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

  const modeSelect = el('select', {
    'aria-label': 'Income Period',
    style: {
      padding: '8px 12px',
      borderRadius: '8px',
      border: '1px solid var(--border-outer)',
      background: 'var(--bg)',
      color: 'var(--text)',
      fontSize: '0.9rem'
    }
  }, [
    el('option', { value: 'monthly', textContent: 'Monthly After-Tax Income' }),
    el('option', { value: 'annual', textContent: 'Annual After-Tax Income' })
  ]);

  topBar.appendChild(el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } }, [
    el('span', { textContent: 'Currency:', style: { fontSize: '0.88rem', fontWeight: '600' } }),
    curSelect
  ]));
  topBar.appendChild(el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } }, [
    el('span', { textContent: 'Income Input:', style: { fontSize: '0.88rem', fontWeight: '600' } }),
    modeSelect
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
      gap: '12px',
      minWidth: '0',
      boxSizing: 'border-box'
    }
  });

  inputsCard.appendChild(el('h3', {
    textContent: 'Income & Actual Spending',
    style: { margin: '0', fontSize: '1.05rem', fontWeight: '700' }
  }));

  const inputsMap = {};
  function makeField(key, labelText, defaultVal, step = '50') {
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
        padding: '9px 12px',
        border: '1px solid var(--border-outer)',
        borderRadius: '8px',
        background: 'var(--bg)',
        color: 'var(--text)',
        fontSize: '0.92rem',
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

  makeField('income', 'After-Tax Take-Home Income', state.income, '100');
  makeField('actualNeeds', 'Actual Monthly Needs (Rent, Groceries, Utilities)', state.actualNeeds, '50');
  makeField('actualWants', 'Actual Monthly Wants (Dining, Subscriptions, Travel)', state.actualWants, '50');
  makeField('actualSavings', 'Actual Monthly Savings & Debt Payoff', state.actualSavings, '50');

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

  resultsCard.appendChild(el('h3', {
    textContent: '50/30/20 Target vs. Actual',
    style: { margin: '0', fontSize: '1.05rem', fontWeight: '700' }
  }));

  const cardsList = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px' } });
  const unallocatedVal = el('div', { style: { fontSize: '0.92rem', fontWeight: '700', padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border-outer)' } });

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
      state.incomeMode = 'monthly';
      state.income = 5500;
      state.actualNeeds = 2600;
      state.actualWants = 1500;
      state.actualSavings = 1100;
      modeSelect.value = 'monthly';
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

  resultsCard.appendChild(cardsList);
  resultsCard.appendChild(unallocatedVal);
  resultsCard.appendChild(actionsRow);

  grid.appendChild(inputsCard);
  grid.appendChild(resultsCard);
  wrap.appendChild(topBar);
  wrap.appendChild(grid);
  container.appendChild(wrap);

  curSelect.addEventListener('change', () => {
    currentCur = CURRENCIES.find(c => c.code === curSelect.value) || CURRENCIES[0];
    localStorage.setItem('kilo_budget_currency', currentCur.code);
    update();
  });

  modeSelect.addEventListener('change', () => {
    state.incomeMode = modeSelect.value;
    update();
  });

  function update() {
    const monthlyNet = state.incomeMode === 'annual' ? state.income / 12 : state.income;
    const rows = [
      { label: 'Needs (50% Target)', target: monthlyNet * 0.5, actual: state.actualNeeds, color: '#2563eb' },
      { label: 'Wants (30% Target)', target: monthlyNet * 0.3, actual: state.actualWants, color: '#d97706' },
      { label: 'Savings & Debt (20% Target)', target: monthlyNet * 0.2, actual: state.actualSavings, color: '#16a34a' }
    ];

    while (cardsList.firstChild) cardsList.removeChild(cardsList.firstChild);

    rows.forEach(r => {
      const diff = r.target - r.actual;
      const pctUsed = r.target > 0 ? Math.min(100, (r.actual / r.target) * 100) : 0;
      const over = r.actual > r.target;

      const box = el('div', {
        style: {
          padding: '12px',
          borderRadius: '10px',
          border: '1px solid var(--border-outer)',
          background: 'var(--bg)',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px'
        }
      });

      const head = el('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', fontWeight: '700' } }, [
        el('span', { textContent: r.label }),
        el('span', { textContent: fmt(r.target) + ' / mo' })
      ]);

      const track = el('div', {
        style: { width: '100%', height: '8px', borderRadius: '999px', background: 'var(--border-outer)', overflow: 'hidden' }
      });
      const fill = el('div', {
        style: {
          width: pctUsed + '%',
          height: '100%',
          backgroundColor: over ? '#dc2626' : r.color,
          borderRadius: '999px'
        }
      });
      track.appendChild(fill);

      const foot = el('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' } }, [
        el('span', { textContent: 'Actual: ' + fmt(r.actual) }),
        el('span', {
          textContent: over ? ('Over by ' + fmt(Math.abs(diff))) : ('Under by ' + fmt(diff)),
          style: { fontWeight: '700', color: over ? '#dc2626' : '#16a34a' }
        })
      ]);

      box.appendChild(head);
      box.appendChild(track);
      box.appendChild(foot);
      cardsList.appendChild(box);
    });

    const totalActual = state.actualNeeds + state.actualWants + state.actualSavings;
    const rem = monthlyNet - totalActual;
    unallocatedVal.textContent = rem >= 0
      ? `Unallocated / Buffer: ${fmt(rem)} per month`
      : `Over Budget by ${fmt(Math.abs(rem))} per month`;
    unallocatedVal.style.color = rem >= 0 ? '#16a34a' : '#dc2626';
  }

  update();
}
