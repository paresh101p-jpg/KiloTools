/*
 * House Affordability Calculator — 100% client-side.
 * Estimates maximum home price and monthly PITI budget from annual income,
 * monthly debts, down payment, interest rate, loan term, property tax, and HOA.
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

  const savedCur = localStorage.getItem('kilo_afford_currency') || 'USD';
  let currentCur = CURRENCIES.find(c => c.code === savedCur) || CURRENCIES[0];

  const state = {
    annualIncome: 110000,
    monthlyDebts: 500,
    downPayment: 60000,
    interestRate: 6.5,
    loanTerm: 30,
    propertyTaxRate: 1.2,
    homeInsurance: 150,
    hoaMonthly: 0,
    dtiRule: '28-36'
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

  const ruleSelect = el('select', {
    'aria-label': 'DTI Guideline',
    style: {
      padding: '8px 12px',
      borderRadius: '8px',
      border: '1px solid var(--border-outer)',
      background: 'var(--bg)',
      color: 'var(--text)',
      fontSize: '0.9rem'
    }
  }, [
    el('option', { value: '28-36', textContent: 'Conservative (28% / 36% Rule)' }),
    el('option', { value: '31-43', textContent: 'FHA Standard (31% / 43%)' }),
    el('option', { value: '36-45', textContent: 'Aggressive (36% / 45%)' })
  ]);

  topBar.appendChild(el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } }, [
    el('span', { textContent: 'Currency:', style: { fontSize: '0.88rem', fontWeight: '600' } }),
    curSelect
  ]));
  topBar.appendChild(el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } }, [
    el('span', { textContent: 'Lender Rule:', style: { fontSize: '0.88rem', fontWeight: '600' } }),
    ruleSelect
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
    textContent: 'Income, Debts & Loan Details',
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

  makeField('annualIncome', 'Annual Gross Income (Pre-tax)', state.annualIncome, '1000');
  makeField('monthlyDebts', 'Monthly Debt Payments (Auto, Student, Cards)', state.monthlyDebts, '50');
  makeField('downPayment', 'Down Payment Amount', state.downPayment, '1000');
  makeField('interestRate', 'Mortgage Interest Rate (%)', state.interestRate, '0.1');
  makeField('loanTerm', 'Loan Term (Years)', state.loanTerm, '5');
  makeField('propertyTaxRate', 'Annual Property Tax Rate (%)', state.propertyTaxRate, '0.1');
  makeField('homeInsurance', 'Monthly Home Insurance', state.homeInsurance, '10');
  makeField('hoaMonthly', 'Monthly HOA Fees', state.hoaMonthly, '25');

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

  const maxHomeVal = el('div', { style: { fontSize: '2.2rem', fontWeight: '800', lineHeight: '1.1', color: '#16a34a' } });
  const maxLoanVal = el('div', { style: { fontSize: '1.1rem', fontWeight: '700' } });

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

  const monthlyBudgetVal = el('div', { style: { fontWeight: '700', fontSize: '1rem' } });
  const piVal = el('div', { style: { fontWeight: '700', fontSize: '1rem' } });
  const taxVal = el('div', { style: { fontWeight: '700', fontSize: '1rem' } });
  const insHoaVal = el('div', { style: { fontWeight: '700', fontSize: '1rem' } });

  function statCell(label, valNode) {
    return el('div', { style: { display: 'flex', flexDirection: 'column', gap: '2px', minWidth: '0' } }, [
      el('span', { textContent: label, style: { fontSize: '0.78rem', opacity: '0.75' } }),
      valNode
    ]);
  }

  summaryBox.appendChild(statCell('Max Monthly Housing (PITI)', monthlyBudgetVal));
  summaryBox.appendChild(statCell('Principal & Interest', piVal));
  summaryBox.appendChild(statCell('Est. Property Tax / mo', taxVal));
  summaryBox.appendChild(statCell('Insurance + HOA / mo', insHoaVal));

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
      state.annualIncome = 110000;
      state.monthlyDebts = 500;
      state.downPayment = 60000;
      state.interestRate = 6.5;
      state.loanTerm = 30;
      state.propertyTaxRate = 1.2;
      state.homeInsurance = 150;
      state.hoaMonthly = 0;
      state.dtiRule = '28-36';
      ruleSelect.value = '28-36';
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

  resultsCard.appendChild(el('span', { textContent: 'Maximum Home Price You Can Afford', style: { fontSize: '0.95rem', fontWeight: '700' } }));
  resultsCard.appendChild(maxHomeVal);
  resultsCard.appendChild(el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9rem' } }, [
    el('span', { textContent: 'Estimated Loan Amount:' }),
    maxLoanVal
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
    localStorage.setItem('kilo_afford_currency', currentCur.code);
    update();
  });

  ruleSelect.addEventListener('change', () => {
    state.dtiRule = ruleSelect.value;
    update();
  });

  function update() {
    const monthlyGross = state.annualIncome / 12;
    const [fePct, bePct] = state.dtiRule.split('-').map(n => parseFloat(n) / 100);

    const maxFrontEnd = monthlyGross * fePct;
    const maxBackEnd = Math.max(0, monthlyGross * bePct - state.monthlyDebts);
    const maxHousing = Math.max(0, Math.min(maxFrontEnd, maxBackEnd));

    const r = (state.interestRate / 100) / 12;
    const n = Math.max(1, state.loanTerm * 12);
    const piFactor = r > 0 ? (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : 1 / n;
    const taxMonthlyFactor = (state.propertyTaxRate / 100) / 12;

    const fixedMonthly = state.homeInsurance + state.hoaMonthly;
    const availForLoanAndTax = Math.max(0, maxHousing - fixedMonthly);

    // HomePrice = (avail + downPayment * piFactor) / (piFactor + taxMonthlyFactor)
    const maxHomePrice = Math.max(
      state.downPayment,
      (availForLoanAndTax + state.downPayment * piFactor) / (piFactor + taxMonthlyFactor)
    );
    const loanAmount = Math.max(0, maxHomePrice - state.downPayment);
    const estPI = loanAmount * piFactor;
    const estTax = maxHomePrice * taxMonthlyFactor;

    maxHomeVal.textContent = fmt(maxHomePrice);
    maxLoanVal.textContent = fmt(loanAmount);
    monthlyBudgetVal.textContent = fmt(maxHousing);
    piVal.textContent = fmt(estPI);
    taxVal.textContent = fmt(estTax);
    insHoaVal.textContent = fmt(fixedMonthly);
  }

  update();
}
