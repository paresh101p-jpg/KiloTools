/*
 * Wedding Budget Calculator — 100% client-side.
 * Plans a wedding budget by category, tracks planned vs actual spend,
 * computes per-head cost from guest count, tracks deposits and balance due,
 * and exports CSV plus a shareable result link. Nothing leaves your browser.
 */

const CURRENCIES = [
  { code: 'USD', symbol: '$', locale: 'en-US', label: 'USD ($)' },
  { code: 'INR', symbol: '₹', locale: 'en-IN', label: 'INR (₹)' },
  { code: 'EUR', symbol: '€', locale: 'de-DE', label: 'EUR (€)' },
  { code: 'GBP', symbol: '£', locale: 'en-GB', label: 'GBP (£)' },
  { code: 'CAD', symbol: 'C$', locale: 'en-CA', label: 'CAD (C$)' },
  { code: 'AUD', symbol: 'A$', locale: 'en-AU', label: 'AUD (A$)' }
];

const DEFAULTS = {
  totalBudget: 30000,
  guestCount: 150,
  currency: 'USD',
  // categoryKey -> { planned, actual, deposit }
  categories: {
    venue: { planned: 8000, actual: 0, deposit: 0 },
    catering: { planned: 7000, actual: 0, deposit: 0 },
    attire: { planned: 3000, actual: 0, deposit: 0 },
    photography: { planned: 3500, actual: 0, deposit: 0 },
    flowers: { planned: 2000, actual: 0, deposit: 0 },
    music: { planned: 2000, actual: 0, deposit: 0 },
    invitations: { planned: 800, actual: 0, deposit: 0 },
    rings: { planned: 3000, actual: 0, deposit: 0 },
    transportation: { planned: 1500, actual: 0, deposit: 0 },
    cake: { planned: 1000, actual: 0, deposit: 0 },
    favors: { planned: 700, actual: 0, deposit: 0 },
    misc: { planned: 1000, actual: 0, deposit: 0 }
  }
};

const CATEGORY_LABELS = {
  venue: 'Venue & Site',
  catering: 'Catering & Bar',
  attire: 'Attire & Accessories',
  photography: 'Photography & Video',
  flowers: 'Flowers & Décor',
  music: 'Music & Entertainment',
  invitations: 'Invitations & Stationery',
  rings: 'Rings & Jewelry',
  transportation: 'Transportation',
  cake: 'Wedding Cake',
  favors: 'Favors & Gifts',
  misc: 'Miscellaneous'
};

const ORDER = [
  'venue', 'catering', 'attire', 'photography', 'flowers', 'music',
  'invitations', 'rings', 'transportation', 'cake', 'favors', 'misc'
];

function fmtCur(v, cur) {
  const c = CURRENCIES.find(x => x.code === cur) || CURRENCIES[0];
  return new Intl.NumberFormat(c.locale, { style: 'currency', currency: c.code }).format(Math.max(0, v));
}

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
      node.addEventListener(k.slice(2), v);
    } else {
      node.setAttribute(k, String(v));
    }
  }
  children.forEach(c => {
    if (c == null) return;
    if (typeof c === 'string' || typeof c === 'number') node.appendChild(document.createTextNode(String(c)));
    else node.appendChild(c);
  });
  return node;
}

export function mount(container) {
  container.innerHTML = '';
  const state = JSON.parse(JSON.stringify(DEFAULTS));

  const root = el('div', {
    style: {
      display: 'flex', flexDirection: 'column', gap: '14px',
      padding: '16px', maxWidth: '900px', margin: '0 auto', fontFamily: 'system-ui, -apple-system, sans-serif'
    }
  });
  container.appendChild(root);

  // ---------- Header ----------
  const header = el('div', {
    style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }
  }, [
    el('h2', { textContent: 'Wedding Budget Calculator', style: { margin: 0, fontSize: '1.5rem' } }),
    el('p', {
      textContent: 'Plan your wedding spend by category, track actuals vs. budget, and see your per-head guest cost.',
      style: { margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: '420px' }
    })
  ]);
  root.appendChild(header);

  // ---------- Controls bar ----------
  const bar = el('div', {
    style: {
      display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'end',
      padding: '14px', background: 'var(--bg-card, var(--bg))', border: '1px solid var(--border-outer)',
      borderRadius: '12px'
    }
  });

  const totalInput = el('input', {
    type: 'number', 'aria-label': 'Total budget', value: state.totalBudget, min: '0', step: '100',
    style: { padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border-outer)', background: 'var(--bg)', color: 'var(--text)', fontSize: '0.9rem', width: '150px' }
  });
  const guestInput = el('input', {
    type: 'number', 'aria-label': 'Guest count', value: state.guestCount, min: '0', step: '1',
    style: { padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border-outer)', background: 'var(--bg)', color: 'var(--text)', fontSize: '0.9rem', width: '120px' }
  });
  const curSelect = el('select', {
    'aria-label': 'Currency',
    style: { padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--border-outer)', background: 'var(--bg)', color: 'var(--text)', fontSize: '0.9rem' }
  });
  CURRENCIES.forEach(c => {
    const opt = el('option', { value: c.code, textContent: c.label });
    if (c.code === state.currency) opt.selected = true;
    curSelect.appendChild(opt);
  });

  const label = (txt) => el('span', { textContent: txt, style: { fontSize: '0.85rem', color: 'var(--text-muted)', marginRight: '6px' } });

  bar.appendChild(label('Total budget'));
  bar.appendChild(totalInput);
  bar.appendChild(label('Guests'));
  bar.appendChild(guestInput);
  bar.appendChild(label('Currency'));
  bar.appendChild(curSelect);

  const actions = el('div', { style: { display: 'flex', gap: '8px', marginLeft: 'auto' } }, [
    el('button', {
      textContent: 'Export CSV',
      style: { padding: '8px 14px', borderRadius: '8px', border: 'none', background: 'var(--primary, #2563eb)', color: '#fff', fontSize: '0.9rem', cursor: 'pointer' }
    }),
    el('button', {
      textContent: 'Copy Result Link',
      id: 'wbc-copy-link',
      style: { padding: '8px 14px', borderRadius: '8px', border: '1px solid var(--border-outer)', background: 'var(--bg)', color: 'var(--text)', fontSize: '0.9rem', cursor: 'pointer' }
    })
  ]);
  bar.appendChild(actions);
  root.appendChild(bar);

  // ---------- Summary cards ----------
  const summary = el('div', {
    style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '10px' }
  });
  const cards = {};
  ['planned', 'actual', 'balance', 'perHead'].forEach(key => {
    const card = el('div', {
      style: { padding: '14px', borderRadius: '12px', border: '1px solid var(--border-outer)', background: 'var(--bg)', display: 'flex', flexDirection: 'column', gap: '6px' }
    }, [
      el('div', { textContent: key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1'), style: { fontSize: '0.8rem', color: 'var(--text-muted)' } }),
      el('div', { id: 'wbc-' + key, textContent: '-', style: { fontSize: '1.5rem', fontWeight: '700', fontVariantNumeric: 'tabular-nums' } })
    ]);
    cards[key] = card.querySelector('#wbc-' + key);
    summary.appendChild(card);
  });
  root.appendChild(summary);

  // ---------- Category table ----------
  const tableWrap = el('div', {
    style: { border: '1px solid var(--border-outer)', borderRadius: '12px', overflow: 'hidden', background: 'var(--bg)' }
  });
  const table = el('table', { style: { width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' } });
  const thead = el('thead', [], [
    el('tr', [], [
      el('th', { textContent: 'Category', style: { textAlign: 'left', padding: '12px', fontWeight: '600', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-outer)' } }),
      el('th', { textContent: 'Planned', style: { textAlign: 'right', padding: '12px', fontWeight: '600', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-outer)' } }),
      el('th', { textContent: 'Actual', style: { textAlign: 'right', padding: '12px', fontWeight: '600', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-outer)' } }),
      el('th', { textContent: 'Deposit', style: { textAlign: 'right', padding: '12px', fontWeight: '600', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-outer)' } }),
      el('th', { textContent: 'Remaining', style: { textAlign: 'right', padding: '12px', fontWeight: '600', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-outer)' } }),
      el('th', { textContent: '% of Budget', style: { textAlign: 'right', padding: '12px', fontWeight: '600', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-outer)' } })
    ])
  ]);
  table.appendChild(thead);
  const tbody = el('tbody');
  const rows = {};
  ORDER.forEach(key => {
    const tr = el('tr', { style: { borderBottom: '1px solid var(--border-outer)' } });
    const nameCell = el('td', { textContent: CATEGORY_LABELS[key], style: { padding: '10px 12px', fontWeight: '500' } });
    const makeInput = (field) => el('input', {
      type: 'number', 'aria-label': CATEGORY_LABELS[key] + ' ' + field, value: state.categories[key][field], min: '0', step: '10',
      'data-key': key, 'data-field': field,
      style: { width: '110px', padding: '6px 8px', borderRadius: '6px', border: '1px solid var(--border-outer)', background: 'var(--bg)', color: 'var(--text)', fontSize: '0.88rem' }
    });
    const plannedIn = makeInput('planned');
    const actualIn = makeInput('actual');
    const depositIn = makeInput('deposit');
    const remCell = el('td', { textContent: '-', style: { padding: '10px 12px', textAlign: 'right', fontVariantNumeric: 'tabular-nums' } });
    const pctCell = el('td', { textContent: '-', style: { padding: '10px 12px', textAlign: 'right' } });
    [nameCell, el('td', { style: { padding: '10px 12px', textAlign: 'right' } }, [plannedIn]), el('td', { style: { padding: '10px 12px', textAlign: 'right' } }, [actualIn]), el('td', { style: { padding: '10px 12px', textAlign: 'right' } }, [depositIn]), remCell, pctCell].forEach(c => tr.appendChild(c));
    rows[key] = { planned: plannedIn, actual: actualIn, deposit: depositIn, rem: remCell, pct: pctCell };
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  tableWrap.appendChild(table);
  root.appendChild(tableWrap);

  // ---------- Totals ----------
  const totals = el('div', {
    style: { display: 'flex', justifyContent: 'space-between', padding: '12px', borderTop: '1px solid var(--border-outer)', background: 'var(--bg-card, var(--bg))', borderRadius: '0 0 12px 12px' }
  }, [
    el('strong', { textContent: 'Total Planned vs Actual' }),
    el('div', { textContent: '-', id: 'wbc-total-line', style: { fontVariantNumeric: 'tabular-nums', fontWeight: '700' } })
  ]);
  const totalLineEl = totals.querySelector('#wbc-total-line');
  tableWrap.appendChild(totals);

  // ---------- Computation ----------
  function currency() { return CURRENCIES.find(x => x.code === state.currency) || CURRENCIES[0]; }
  function fmt(v) { return fmtCur(v, state.currency); }

  function recompute() {
    const totalBudget = Math.max(0, Number(totalInput.value) || 0);
    const guests = Math.max(0, Number(guestInput.value) || 0);
    state.totalBudget = totalBudget;
    state.guestCount = guests;
    state.currency = curSelect.value;

    let totalPlanned = 0, totalActual = 0, totalDeposit = 0;

    ORDER.forEach(key => {
      const cat = state.categories[key];
      cat.planned = Math.max(0, Number(rows[key].planned.value) || 0);
      cat.actual = Math.max(0, Number(rows[key].actual.value) || 0);
      cat.deposit = Math.max(0, Number(rows[key].deposit.value) || 0);
      totalPlanned += cat.planned;
      totalActual += cat.actual;
      totalDeposit += cat.deposit;
      const rem = cat.planned - cat.actual;
      rows[key].rem.textContent = fmt(rem);
      rows[key].rem.style.color = rem < 0 ? '#dc2626' : 'inherit';
      rows[key].pct.textContent = totalBudget > 0 ? ((cat.planned / totalBudget) * 100).toFixed(0) + '%' : '-';
    });

    const balance = totalBudget - totalActual;
    const perHead = guests > 0 ? totalActual / guests : 0;

    cards.planned.textContent = fmt(totalPlanned);
    cards.actual.textContent = fmt(totalActual);
    cards.balance.textContent = fmt(balance);
    cards.balance.style.color = balance < 0 ? '#dc2626' : '#16a34a';
    cards.perHead.textContent = fmt(perHead);

    totalLineEl.textContent =
      `Planned ${fmt(totalPlanned)} · Actual ${fmt(totalActual)} · Deposits ${fmt(totalDeposit)} · Due ${fmt(totalActual - totalDeposit)}`;

    updateShareLink();
  }

  function wireInput(inp) {
    inp.addEventListener('input', () => { recompute(); });
  }
  totalInput.addEventListener('input', recompute);
  guestInput.addEventListener('input', recompute);
  curSelect.addEventListener('change', recompute);
  ORDER.forEach(key => {
    wireInput(rows[key].planned);
    wireInput(rows[key].actual);
    wireInput(rows[key].deposit);
  });

  // ---------- CSV export ----------
  actions.firstChild.addEventListener('click', () => {
    const lines = ['Category,Planned,Actual,Deposit,Remaining,% of Budget'];
    ORDER.forEach(key => {
      const cat = state.categories[key];
      const rem = cat.planned - cat.actual;
      const pct = state.totalBudget > 0 ? ((cat.planned / state.totalBudget) * 100).toFixed(1) : 0;
      lines.push(`"${CATEGORY_LABELS[key]}",${cat.planned},${cat.actual},${cat.deposit},${rem},${pct}`);
    });
    lines.push(`Total,,,,"",""`);
    lines.push(`Grand Total,,${state.categories && ORDER.reduce((s, k) => s + state.categories[k].actual, 0)},,,""`);
    const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'wedding-budget.csv';
    a.click();
    URL.revokeObjectURL(url);
  });

  // ---------- Share link ----------
  const copyBtn = root.querySelector('#wbc-copy-link');
  function updateShareLink() {
    const params = new URLSearchParams();
    params.set('budget', state.totalBudget);
    params.set('guests', state.guestCount);
    params.set('cur', state.currency);
    ORDER.forEach(key => {
      const c = state.categories[key];
      params.set(key + '-p', c.planned);
      params.set(key + '-a', c.actual);
      params.set(key + '-d', c.deposit);
    });
    const url = location.origin + location.pathname + '?tool=wedding-budget-calculator&' + params.toString();
    copyBtn.title = url;
    copyBtn.dataset.url = url;
  }
  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copyBtn.dataset.url || location.href);
      const old = copyBtn.textContent;
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = old; }, 1500);
    } catch (e) {
      prompt('Copy this link:', copyBtn.dataset.url || location.href);
    }
  });

  // ---------- Share + Embed ----------
  if (window.MayaShare && typeof window.MayaShare.mountButtons === 'function') {
    const shareRow = el('div', { style: { marginTop: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap' } });
    root.appendChild(shareRow);
    window.MayaShare.mountButtons(shareRow, () => ({
      tool: 'wedding-budget-calculator',
      currency: state.currency,
      totalBudget: state.totalBudget,
      guestCount: state.guestCount,
      categories: state.categories
    }));
  }

  recompute();
}
