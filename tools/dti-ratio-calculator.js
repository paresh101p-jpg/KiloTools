/*
 * Debt-to-Income (DTI) Ratio Calculator — 100% client-side.
 * Calculates front-end and back-end DTI ratios, lender qualification status
 * (Conventional, FHA, VA), max affordable housing payment, and debt breakdown.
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

  const savedCur = localStorage.getItem('kilo_dti_currency') || 'USD';
  let currentCur = CURRENCIES.find(c => c.code === savedCur) || CURRENCIES[0];

  const state = {
    incomeMode: 'monthly',
    income: 7500,
    housing: 1850,
    autoLoan: 420,
    studentLoan: 280,
    creditCards: 150,
    otherDebt: 0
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

  // Top bar: Currency & Income Mode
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
    el('option', { value: 'monthly', textContent: 'Monthly Gross Income' }),
    el('option', { value: 'annual', textContent: 'Annual Gross Income' })
  ]);

  topBar.appendChild(el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } }, [
    el('span', { textContent: 'Currency:', style: { fontSize: '0.88rem', fontWeight: '600' } }),
    curSelect
  ]));
  topBar.appendChild(el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } }, [
    el('span', { textContent: 'Income Input:', style: { fontSize: '0.88rem', fontWeight: '600' } }),
    modeSelect
  ]));

  // Main 2-column grid
  const grid = el('div', {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
      gap: '20px',
      width: '100%',
      boxSizing: 'border-box'
    }
  });

  // Left: Inputs Card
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
    textContent: 'Income & Monthly Debts',
    style: { margin: '0', fontSize: '1.05rem', fontWeight: '700' }
  }));

  const inputsMap = {};
  function makeField(key, labelText, defaultVal, hint) {
    const lbl = el('label', {
      style: { display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.88rem', fontWeight: '600' }
    });
    const titleRow = el('div', { style: { display: 'flex', justifyContent: 'space-between', gap: '8px' } }, [
      el('span', { textContent: labelText }),
      hint ? el('span', { textContent: hint, style: { fontWeight: '400', opacity: '0.7', fontSize: '0.8rem' } }) : null
    ]);
    const inp = el('input', {
      type: 'number',
      min: '0',
      step: '50',
      value: String(defaultVal),
      style: {
        width: '100%',
        padding: '10px 12px',
        border: '1px solid var(--border-outer)',
        borderRadius: '8px',
        background: 'var(--bg)',
        color: 'var(--text)',
        fontSize: '0.95rem',
        boxSizing: 'border-box'
      }
    });
    inp.addEventListener('input', () => {
      state[key] = Math.max(0, parseFloat(inp.value) || 0);
      update();
    });
    inputsMap[key] = inp;
    lbl.appendChild(titleRow);
    lbl.appendChild(inp);
    inputsCard.appendChild(lbl);
  }

  makeField('income', 'Gross Income (Before Taxes)', state.income, 'Pre-tax');
  makeField('housing', 'Housing (Rent or Mortgage PITI)', state.housing, 'Front-end');
  makeField('autoLoan', 'Auto Loans', state.autoLoan, 'Monthly');
  makeField('studentLoan', 'Student Loans', state.studentLoan, 'Monthly');
  makeField('creditCards', 'Credit Card Minimums', state.creditCards, 'Monthly');
  makeField('otherDebt', 'Other Debts (Personal, Alimony)', state.otherDebt, 'Monthly');

  // Right: Results Card
  const resultsCard = el('div', {
    style: {
      padding: '20px',
      background: 'var(--bg-card, var(--bg))',
      border: '1px solid var(--border-outer)',
      borderRadius: '14px',
      display: 'flex',
      flexDirection: 'column',
      gap: '16px',
      minWidth: '0',
      boxSizing: 'border-box'
    }
  });

  const backEndVal = el('div', { style: { fontSize: '2.2rem', fontWeight: '800', lineHeight: '1.1' } });
  const frontEndVal = el('div', { style: { fontSize: '1.35rem', fontWeight: '700' } });
  const statusBadge = el('span', {
    style: {
      display: 'inline-block',
      padding: '5px 12px',
      borderRadius: '999px',
      fontSize: '0.82rem',
      fontWeight: '700'
    }
  });

  const barTrack = el('div', {
    style: {
      width: '100%',
      height: '12px',
      borderRadius: '999px',
      background: 'var(--border-outer)',
      overflow: 'hidden'
    }
  });
  const barFill = el('div', {
    style: {
      height: '100%',
      width: '0%',
      borderRadius: '999px',
      transition: 'width 0.25s ease, background-color 0.25s ease'
    }
  });
  barTrack.appendChild(barFill);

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

  const totalDebtVal = el('div', { style: { fontWeight: '700', fontSize: '1rem' } });
  const monthlyIncVal = el('div', { style: { fontWeight: '700', fontSize: '1rem' } });
  const remainingVal = el('div', { style: { fontWeight: '700', fontSize: '1rem' } });
  const maxHousingVal = el('div', { style: { fontWeight: '700', fontSize: '1rem' } });

  function statCell(label, valNode) {
    return el('div', { style: { display: 'flex', flexDirection: 'column', gap: '2px', minWidth: '0' } }, [
      el('span', { textContent: label, style: { fontSize: '0.78rem', opacity: '0.75' } }),
      valNode
    ]);
  }

  summaryBox.appendChild(statCell('Monthly Gross Income', monthlyIncVal));
  summaryBox.appendChild(statCell('Total Monthly Debt', totalDebtVal));
  summaryBox.appendChild(statCell('Remaining Cash Flow', remainingVal));
  summaryBox.appendChild(statCell('Max Housing (28% Rule)', maxHousingVal));

  // Lender Thresholds
  const lenderBox = el('div', {
    style: { display: 'flex', flexDirection: 'column', gap: '8px' }
  });
  const lenderTitle = el('div', { textContent: 'Lender Qualification Benchmarks', style: { fontSize: '0.9rem', fontWeight: '700' } });
  const lenderList = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.85rem' } });
  lenderBox.appendChild(lenderTitle);
  lenderBox.appendChild(lenderList);

  // Share / Reset Actions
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
      state.income = 7500;
      state.housing = 1850;
      state.autoLoan = 420;
      state.studentLoan = 280;
      state.creditCards = 150;
      state.otherDebt = 0;
      modeSelect.value = 'monthly';
      Object.keys(inputsMap).forEach(k => {
        inputsMap[k].value = String(state[k]);
      });
      update();
    }
  });
  actionsRow.appendChild(resetBtn);

  if (window.MayaShare && typeof window.MayaShare.mountButtons === 'function') {
    window.MayaShare.mountButtons(actionsRow, () => ({
      incomeMode: state.incomeMode,
      income: state.income,
      housing: state.housing,
      autoLoan: state.autoLoan,
      studentLoan: state.studentLoan,
      creditCards: state.creditCards,
      otherDebt: state.otherDebt,
      currency: currentCur.code
    }));
  }

  resultsCard.appendChild(el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' } }, [
    el('span', { textContent: 'Back-End DTI Ratio', style: { fontSize: '0.95rem', fontWeight: '700' } }),
    statusBadge
  ]));
  resultsCard.appendChild(backEndVal);
  resultsCard.appendChild(barTrack);
  resultsCard.appendChild(el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9rem' } }, [
    el('span', { textContent: 'Front-End DTI (Housing Only):' }),
    frontEndVal
  ]));
  resultsCard.appendChild(summaryBox);
  resultsCard.appendChild(lenderBox);
  resultsCard.appendChild(actionsRow);

  grid.appendChild(inputsCard);
  grid.appendChild(resultsCard);
  wrap.appendChild(topBar);
  wrap.appendChild(grid);
  container.appendChild(wrap);

  curSelect.addEventListener('change', () => {
    currentCur = CURRENCIES.find(c => c.code === curSelect.value) || CURRENCIES[0];
    localStorage.setItem('kilo_dti_currency', currentCur.code);
    update();
  });

  modeSelect.addEventListener('change', () => {
    state.incomeMode = modeSelect.value;
    update();
  });

  function update() {
    const monthlyGross = state.incomeMode === 'annual' ? state.income / 12 : state.income;
    const otherDebts = state.autoLoan + state.studentLoan + state.creditCards + state.otherDebt;
    const totalDebt = state.housing + otherDebts;

    const frontEnd = monthlyGross > 0 ? (state.housing / monthlyGross) * 100 : 0;
    const backEnd = monthlyGross > 0 ? (totalDebt / monthlyGross) * 100 : 0;

    frontEndVal.textContent = frontEnd.toFixed(1) + '%';
    backEndVal.textContent = backEnd.toFixed(1) + '%';

    let color = '#16a34a';
    let bg = 'rgba(22, 163, 74, 0.14)';
    let label = 'Healthy (<= 36%)';
    if (backEnd > 43) {
      color = '#dc2626';
      bg = 'rgba(220, 38, 38, 0.14)';
      label = 'High Risk (> 43%)';
    } else if (backEnd > 36) {
      color = '#d97706';
      bg = 'rgba(217, 119, 6, 0.14)';
      label = 'Manageable (36% - 43%)';
    }

    statusBadge.textContent = label;
    statusBadge.style.color = color;
    statusBadge.style.background = bg;

    barFill.style.width = Math.min(100, Math.max(0, backEnd)) + '%';
    barFill.style.backgroundColor = color;

    monthlyIncVal.textContent = fmt(monthlyGross);
    totalDebtVal.textContent = fmt(totalDebt);
    remainingVal.textContent = fmt(Math.max(0, monthlyGross - totalDebt));
    maxHousingVal.textContent = fmt(monthlyGross * 0.28);

    while (lenderList.firstChild) lenderList.removeChild(lenderList.firstChild);
    const benchmarks = [
      { name: 'Conventional (Ideal <= 36%)', pass: backEnd <= 36 },
      { name: 'Conventional Max (<= 43%)', pass: backEnd <= 43 },
      { name: 'VA Loan Guideline (<= 41%)', pass: backEnd <= 41 },
      { name: 'FHA Loan Max (<= 50%)', pass: backEnd <= 50 }
    ];
    benchmarks.forEach(b => {
      const row = el('div', {
        style: {
          display: 'flex',
          justifyContent: 'space-between',
          padding: '6px 10px',
          borderRadius: '8px',
          border: '1px solid var(--border-outer)'
        }
      }, [
        el('span', { textContent: b.name }),
        el('span', {
          textContent: b.pass ? 'Eligible' : 'Over Limit',
          style: { fontWeight: '700', color: b.pass ? '#16a34a' : '#dc2626' }
        })
      ]);
      lenderList.appendChild(row);
    });
  }

  update();
}
