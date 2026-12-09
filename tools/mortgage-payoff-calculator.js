/*
 * Mortgage Payoff & Extra Payment Calculator — 100% client-side.
 * Calculates time saved and total interest saved by making extra monthly
 * or annual mortgage principal payments.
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

  const savedCur = localStorage.getItem('kilo_mp_currency') || 'USD';
  let currentCur = CURRENCIES.find(c => c.code === savedCur) || CURRENCIES[0];

  const state = {
    balance: 320000,
    rate: 6.5,
    remainingYears: 25,
    extraMonthly: 300,
    extraAnnual: 0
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
      gap: '12px',
      minWidth: '0',
      boxSizing: 'border-box'
    }
  });

  inputsCard.appendChild(el('h3', {
    textContent: 'Loan & Extra Payments',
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

  makeField('balance', 'Remaining Loan Balance', state.balance, '1000');
  makeField('rate', 'Interest Rate (APR %)', state.rate, '0.1');
  makeField('remainingYears', 'Remaining Term (Years)', state.remainingYears, '1');
  makeField('extraMonthly', 'Extra Monthly Principal Payment', state.extraMonthly, '50');
  makeField('extraAnnual', 'Extra Annual Principal Payment', state.extraAnnual, '500');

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

  const interestSavedVal = el('div', { style: { fontSize: '2.1rem', fontWeight: '800', lineHeight: '1.1', color: '#16a34a' } });
  const timeSavedVal = el('div', { style: { fontSize: '1.25rem', fontWeight: '700', color: '#2563eb' } });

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

  const stdPaymentVal = el('div', { style: { fontWeight: '700', fontSize: '1rem' } });
  const newPayoffVal = el('div', { style: { fontWeight: '700', fontSize: '1rem' } });
  const stdIntVal = el('div', { style: { fontWeight: '700', fontSize: '1rem' } });
  const newIntVal = el('div', { style: { fontWeight: '700', fontSize: '1rem' } });

  function statCell(label, valNode) {
    return el('div', { style: { display: 'flex', flexDirection: 'column', gap: '2px', minWidth: '0' } }, [
      el('span', { textContent: label, style: { fontSize: '0.78rem', opacity: '0.75' } }),
      valNode
    ]);
  }

  summaryBox.appendChild(statCell('Base Monthly P&I', stdPaymentVal));
  summaryBox.appendChild(statCell('New Payoff Time', newPayoffVal));
  summaryBox.appendChild(statCell('Original Total Interest', stdIntVal));
  summaryBox.appendChild(statCell('New Total Interest', newIntVal));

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
      state.balance = 320000;
      state.rate = 6.5;
      state.remainingYears = 25;
      state.extraMonthly = 300;
      state.extraAnnual = 0;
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

  resultsCard.appendChild(el('span', { textContent: 'Total Interest Saved', style: { fontSize: '0.95rem', fontWeight: '700' } }));
  resultsCard.appendChild(interestSavedVal);
  resultsCard.appendChild(el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9rem' } }, [
    el('span', { textContent: 'Time Saved:' }),
    timeSavedVal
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
    localStorage.setItem('kilo_mp_currency', currentCur.code);
    update();
  });

  function simulate(bal, monthlyRate, basePmt, extraM, extraA, maxMonths) {
    let b = bal;
    let totalInt = 0;
    let m = 0;
    while (b > 0.01 && m < maxMonths) {
      m++;
      const interest = b * monthlyRate;
      totalInt += interest;
      let principalPmt = basePmt - interest + extraM + (m % 12 === 0 ? extraA : 0);
      if (principalPmt > b) principalPmt = b;
      b -= principalPmt;
    }
    return { months: m, totalInt };
  }

  function fmtMonths(m) {
    const yrs = Math.floor(m / 12);
    const mos = m % 12;
    return `${yrs}y ${mos}m`;
  }

  function update() {
    const r = (state.rate / 100) / 12;
    const n = Math.max(1, Math.round(state.remainingYears * 12));
    const basePmt = r > 0 ? (state.balance * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : state.balance / n;

    const std = simulate(state.balance, r, basePmt, 0, 0, n + 12);
    const accel = simulate(state.balance, r, basePmt, state.extraMonthly, state.extraAnnual, n + 12);

    const intSaved = Math.max(0, std.totalInt - accel.totalInt);
    const mosSaved = Math.max(0, std.months - accel.months);

    interestSavedVal.textContent = fmt(intSaved);
    timeSavedVal.textContent = fmtMonths(mosSaved);
    stdPaymentVal.textContent = fmt(basePmt);
    newPayoffVal.textContent = fmtMonths(accel.months);
    stdIntVal.textContent = fmt(std.totalInt);
    newIntVal.textContent = fmt(accel.totalInt);
  }

  update();
}
