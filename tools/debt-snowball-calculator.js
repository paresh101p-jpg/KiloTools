/*
 * Debt Snowball vs. Avalanche Calculator — 100% client-side.
 * Compares Debt Snowball (smallest balance first) vs. Debt Avalanche
 * (highest APR first) payoff timeline and total interest paid.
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

  const savedCur = localStorage.getItem('kilo_snowball_currency') || 'USD';
  let currentCur = CURRENCIES.find(c => c.code === savedCur) || CURRENCIES[0];

  const state = {
    extraMonthly: 250,
    debts: [
      { name: 'Credit Card A', balance: 2500, apr: 22.9, minPay: 75 },
      { name: 'Auto Loan', balance: 8500, apr: 6.5, minPay: 240 },
      { name: 'Personal Loan', balance: 4500, apr: 12.0, minPay: 140 }
    ]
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

  const extraInp = el('input', {
    type: 'number',
    min: '0',
    step: '25',
    value: String(state.extraMonthly),
    style: {
      width: '110px',
      padding: '8px 10px',
      borderRadius: '8px',
      border: '1px solid var(--border-outer)',
      background: 'var(--bg)',
      color: 'var(--text)',
      fontSize: '0.9rem'
    }
  });
  extraInp.addEventListener('input', () => {
    state.extraMonthly = Math.max(0, parseFloat(extraInp.value) || 0);
    update();
  });

  topBar.appendChild(el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } }, [
    el('span', { textContent: 'Currency:', style: { fontSize: '0.88rem', fontWeight: '600' } }),
    curSelect
  ]));
  topBar.appendChild(el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } }, [
    el('span', { textContent: 'Extra Monthly Payment:', style: { fontSize: '0.88rem', fontWeight: '600' } }),
    extraInp
  ]));

  const debtsCard = el('div', {
    style: {
      padding: '20px',
      background: 'var(--bg-card, var(--bg))',
      border: '1px solid var(--border-outer)',
      borderRadius: '14px',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      boxSizing: 'border-box'
    }
  });

  const debtsHeader = el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' } }, [
    el('h3', { textContent: 'Your Debts', style: { margin: '0', fontSize: '1.05rem', fontWeight: '700' } }),
    el('button', {
      type: 'button',
      textContent: '+ Add Debt',
      style: {
        padding: '7px 12px',
        borderRadius: '8px',
        border: '1px solid var(--border-outer)',
        background: 'var(--bg)',
        color: 'var(--text)',
        cursor: 'pointer',
        fontSize: '0.84rem',
        fontWeight: '600'
      },
      onClick: () => {
        state.debts.push({ name: `Debt ${state.debts.length + 1}`, balance: 2000, apr: 15.0, minPay: 60 });
        renderDebts();
        update();
      }
    })
  ]);
  debtsCard.appendChild(debtsHeader);

  const debtsList = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px' } });
  debtsCard.appendChild(debtsList);

  function renderDebts() {
    while (debtsList.firstChild) debtsList.removeChild(debtsList.firstChild);
    state.debts.forEach((d, idx) => {
      const row = el('div', {
        style: {
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
          gap: '8px',
          padding: '10px',
          borderRadius: '10px',
          border: '1px solid var(--border-outer)',
          background: 'var(--bg)',
          alignItems: 'center'
        }
      });

      const mk = (val, type, key, ph) => {
        const inp = el('input', {
          type,
          value: String(val),
          placeholder: ph,
          style: {
            width: '100%',
            padding: '7px 9px',
            borderRadius: '6px',
            border: '1px solid var(--border-outer)',
            background: 'var(--bg-card, var(--bg))',
            color: 'var(--text)',
            fontSize: '0.86rem',
            boxSizing: 'border-box'
          }
        });
        inp.addEventListener('input', () => {
          d[key] = type === 'number' ? Math.max(0, parseFloat(inp.value) || 0) : inp.value;
          update();
        });
        return inp;
      };

      row.appendChild(mk(d.name, 'text', 'name', 'Name'));
      row.appendChild(mk(d.balance, 'number', 'balance', 'Balance'));
      row.appendChild(mk(d.apr, 'number', 'apr', 'APR %'));
      row.appendChild(mk(d.minPay, 'number', 'minPay', 'Min Pay'));

      if (state.debts.length > 1) {
        row.appendChild(el('button', {
          type: 'button',
          textContent: 'Remove',
          style: {
            padding: '7px 10px',
            borderRadius: '6px',
            border: '1px solid var(--border-outer)',
            background: 'transparent',
            color: '#dc2626',
            cursor: 'pointer',
            fontSize: '0.8rem',
            fontWeight: '600'
          },
          onClick: () => {
            state.debts.splice(idx, 1);
            renderDebts();
            update();
          }
        }));
      }
      debtsList.appendChild(row);
    });
  }

  const resultsGrid = el('div', {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
      gap: '16px',
      width: '100%',
      boxSizing: 'border-box'
    }
  });

  function makeResultBox(title, accent) {
    const timeEl = el('div', { style: { fontSize: '1.7rem', fontWeight: '800', color: accent } });
    const intEl = el('div', { style: { fontSize: '1.05rem', fontWeight: '700' } });
    const card = el('div', {
      style: {
        padding: '18px',
        background: 'var(--bg-card, var(--bg))',
        border: '1px solid var(--border-outer)',
        borderRadius: '14px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
      }
    }, [
      el('div', { textContent: title, style: { fontSize: '0.95rem', fontWeight: '700' } }),
      timeEl,
      el('div', { style: { fontSize: '0.88rem', display: 'flex', justifyContent: 'space-between' } }, [
        el('span', { textContent: 'Total Interest Paid:' }),
        intEl
      ])
    ]);
    return { card, timeEl, intEl };
  }

  const snowBox = makeResultBox('Debt Snowball (Smallest Balance First)', '#2563eb');
  const avalBox = makeResultBox('Debt Avalanche (Highest APR First)', '#16a34a');
  resultsGrid.appendChild(snowBox.card);
  resultsGrid.appendChild(avalBox.card);

  const actionsRow = el('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '10px' } });
  if (window.KiloShare && typeof window.KiloShare.mountButtons === 'function') {
    window.KiloShare.mountButtons(actionsRow, () => ({ ...state, currency: currentCur.code }));
  }

  wrap.appendChild(topBar);
  wrap.appendChild(debtsCard);
  wrap.appendChild(resultsGrid);
  wrap.appendChild(actionsRow);
  container.appendChild(wrap);

  curSelect.addEventListener('change', () => {
    currentCur = CURRENCIES.find(c => c.code === curSelect.value) || CURRENCIES[0];
    localStorage.setItem('kilo_snowball_currency', currentCur.code);
    update();
  });

  function simulate(method) {
    const items = state.debts.map(d => ({ ...d, bal: d.balance }));
    let months = 0;
    let totalInterest = 0;
    const maxMonths = 600;

    while (items.some(i => i.bal > 0.01) && months < maxMonths) {
      months++;
      let extra = state.extraMonthly;

      // Accrue interest and pay minimums
      items.forEach(i => {
        if (i.bal <= 0) return;
        const interest = i.bal * ((i.apr / 100) / 12);
        totalInterest += interest;
        i.bal += interest;
        const pay = Math.min(i.bal, i.minPay);
        i.bal -= pay;
        if (pay < i.minPay) extra += (i.minPay - pay);
      });

      // Sort active debts
      const active = items.filter(i => i.bal > 0.01);
      if (method === 'snowball') {
        active.sort((a, b) => a.bal - b.bal);
      } else {
        active.sort((a, b) => b.apr - a.apr);
      }

      for (const target of active) {
        if (extra <= 0) break;
        const pay = Math.min(target.bal, extra);
        target.bal -= pay;
        extra -= pay;
      }
    }

    return { months, totalInterest };
  }

  function fmtMonths(m) {
    const y = Math.floor(m / 12);
    const mo = m % 12;
    return `${y}y ${mo}m (${m} mos)`;
  }

  function update() {
    const snow = simulate('snowball');
    const aval = simulate('avalanche');

    snowBox.timeEl.textContent = fmtMonths(snow.months);
    snowBox.intEl.textContent = fmt(snow.totalInterest);

    avalBox.timeEl.textContent = fmtMonths(aval.months);
    avalBox.intEl.textContent = fmt(aval.totalInterest);
  }

  renderDebts();
  update();
}
