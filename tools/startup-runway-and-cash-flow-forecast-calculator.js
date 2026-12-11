/*
 * Startup Runway & Cash Flow Forecast Calculator — 100% client-side.
 *
 * Enter starting cash, monthly revenue and its growth, fixed expenses,
 * variable costs and one-off cash events. The tool projects 18 months of
 * cash flow, finds the runway (fractional months until cash hits zero), the
 * zero-cash date, the break-even month, and compares bear / base / bull
 * growth scenarios. Prints a report, exports CSV and shares a link.
 * Nothing is uploaded and there is no signup.
 */

const STORAGE_KEY = 'mayaRunwayV1';
const HORIZON = 18;

const CURRENCIES = [
  ['USD', 'US Dollar'],
  ['INR', 'Indian Rupee'],
  ['EUR', 'Euro'],
  ['GBP', 'British Pound'],
  ['CAD', 'Canadian Dollar'],
  ['AUD', 'Australian Dollar'],
  ['SGD', 'Singapore Dollar'],
  ['AED', 'UAE Dirham']
];

const DEFAULTS = {
  currency: 'USD',
  cash: 100000,
  revenue: 22000,
  growth: 3,
  expenses: 30000,
  variable: 12,
  oneTime: 20000,
  oneTimeMonth: 3
};

const inputStyle =
  'width:100%;padding:9px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.88rem;box-sizing:border-box;min-width:0;';
const btnStyle =
  'padding:9px 13px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.86rem;font-weight:600;cursor:pointer;box-sizing:border-box;min-width:0;';
const primaryBtn =
  'padding:9px 13px;border:none;border-radius:8px;background:var(--primary,#6366f1);color:#fff;font-size:0.86rem;font-weight:700;cursor:pointer;box-sizing:border-box;min-width:0;';
const panelStyle =
  'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';

const SVG_NS = 'http://www.w3.org/2000/svg';

function el(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; return e; }

function num(v, fallback = 0) {
  const n = parseFloat(String(v).replace(/[^0-9.\-]/g, ''));
  return Number.isFinite(n) ? n : fallback;
}

function round1(n) { return (Math.round((Number.isFinite(n) ? n : 0) * 10) / 10).toFixed(1); }

function escHtml(v = '') {
  return String(v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeCsv(v = '') {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function monthLabel(offsetMonths) {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + Math.floor(offsetMonths));
  return d.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
}

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULTS };
    const p = JSON.parse(raw);
    return {
      currency: CURRENCIES.some(([code]) => code === p.currency) ? p.currency : DEFAULTS.currency,
      cash: Math.max(0, num(p.cash, DEFAULTS.cash)),
      revenue: Math.max(0, num(p.revenue, DEFAULTS.revenue)),
      growth: Math.max(-100, Math.min(200, num(p.growth, DEFAULTS.growth))),
      expenses: Math.max(0, num(p.expenses, DEFAULTS.expenses)),
      variable: Math.max(0, Math.min(100, num(p.variable, DEFAULTS.variable))),
      oneTime: Math.max(0, num(p.oneTime, DEFAULTS.oneTime)),
      oneTimeMonth: Math.max(1, Math.min(HORIZON, Math.round(num(p.oneTimeMonth, DEFAULTS.oneTimeMonth))))
    };
  } catch (e) {
    return { ...DEFAULTS };
  }
}

export function mount(container) {
  container.innerHTML = ''; // static shell only; all values are rendered as text
  const state = loadState();
  const wrap = el('div');
  wrap.style.cssText = 'display:grid;gap:14px;width:100%;min-width:0;';
  container.appendChild(wrap);

  function save() {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* keep in memory */ }
  }

  function money(value, decimals = 0) {
    try {
      return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency: state.currency,
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      }).format(value);
    } catch (e) {
      return `${state.currency} ${Math.round(value).toLocaleString()}`;
    }
  }

  /* ---------------- Header ---------------- */
  const head = el('section');
  head.style.cssText = panelStyle;
  const h2 = el('h2');
  h2.textContent = 'Startup Runway & Cash Flow Forecast';
  h2.style.cssText = 'margin:0 0 6px;font-size:1.1rem;';
  const desc = el('p');
  desc.textContent = 'Project 18 months of cash, find your runway and zero-cash date, and stress-test growth scenarios — all in your browser. Nothing is uploaded.';
  desc.style.cssText = 'margin:0 0 12px;font-size:0.86rem;color:var(--muted);';
  head.appendChild(h2);
  head.appendChild(desc);

  const curRow = el('div');
  curRow.style.cssText = 'max-width:240px;min-width:0;';
  const curLab = el('label');
  curLab.textContent = 'Currency';
  curLab.style.cssText = 'font-size:0.78rem;color:var(--muted);display:block;margin-bottom:4px;';
  const curSel = el('select', 'rw-currency');
  curSel.id = 'rw-currency';
  curSel.style.cssText = inputStyle;
  CURRENCIES.forEach(([code, label]) => {
    const o = el('option');
    o.value = code;
    o.textContent = `${code} — ${label}`;
    curSel.appendChild(o);
  });
  curSel.value = state.currency;
  curSel.addEventListener('change', () => {
    state.currency = curSel.value;
    save();
    renderAll();
  });
  curRow.appendChild(curLab);
  curRow.appendChild(curSel);
  head.appendChild(curRow);
  wrap.appendChild(head);

  /* ---------------- Assumptions ---------------- */
  const inPanel = el('section');
  inPanel.style.cssText = panelStyle;
  const inH3 = el('h3');
  inH3.textContent = '1. Your numbers';
  inH3.style.cssText = 'margin:0 0 10px;font-size:0.95rem;';
  inPanel.appendChild(inH3);

  const grid = el('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;';

  const FIELDS = [
    ['cash', 'rw-cash', 'Cash in the bank today', 'number', '0', '1000'],
    ['revenue', 'rw-revenue', 'Monthly revenue', 'number', '0', '500'],
    ['growth', 'rw-growth', 'Revenue growth (% per month)', 'number', '-100', '1'],
    ['expenses', 'rw-expenses', 'Fixed monthly expenses', 'number', '0', '500'],
    ['variable', 'rw-variable', 'Variable costs (% of revenue)', 'number', '0', '1'],
    ['oneTime', 'rw-onetime', 'One-off cash event (amount)', 'number', '0', '1000'],
    ['oneTimeMonth', 'rw-onetime-month', 'One-off happens in month #', 'number', '1', '1']
  ];
  const inputs = {};
  FIELDS.forEach(([key, id, label, type, min, step]) => {
    const w = el('div');
    w.style.cssText = 'min-width:0;';
    const lab = el('label');
    lab.textContent = label;
    lab.style.cssText = 'font-size:0.74rem;color:var(--muted);display:block;margin-bottom:3px;';
    const inp = el('input', `rw-in-${key}`);
    inp.id = id;
    inp.type = type;
    inp.min = min;
    inp.step = step;
    inp.value = String(state[key]);
    inp.style.cssText = inputStyle;
    inp.addEventListener('input', () => {
      if (key === 'growth') state.growth = Math.max(-100, Math.min(200, num(inp.value, 0)));
      else if (key === 'variable') state.variable = Math.max(0, Math.min(100, num(inp.value, 0)));
      else if (key === 'oneTimeMonth') state.oneTimeMonth = Math.max(1, Math.min(HORIZON, Math.round(num(inp.value, 1))));
      else state[key] = Math.max(0, num(inp.value, 0));
      save();
      renderAll();
    });
    w.appendChild(lab);
    w.appendChild(inp);
    grid.appendChild(w);
    inputs[key] = inp;
  });
  inPanel.appendChild(grid);

  const inActions = el('div');
  inActions.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;min-width:0;';
  const sampleBtn = el('button', 'rw-sample');
  sampleBtn.type = 'button';
  sampleBtn.textContent = '↺ Load sample startup';
  sampleBtn.style.cssText = btnStyle;
  sampleBtn.addEventListener('click', () => {
    Object.entries(DEFAULTS).forEach(([k, v]) => {
      if (k === 'currency') { state.currency = v; curSel.value = v; return; }
      state[k] = v;
      if (inputs[k]) inputs[k].value = String(v);
    });
    save();
    renderAll();
    status.textContent = 'Sample startup numbers loaded.';
  });
  inActions.appendChild(sampleBtn);
  inPanel.appendChild(inActions);

  const assumptionsNote = el('p');
  assumptionsNote.textContent = 'Expenses each month = fixed expenses + variable % × that month’s revenue, plus the one-off amount in the month you choose. Revenue grows at the monthly rate you enter.';
  assumptionsNote.style.cssText = 'font-size:0.76rem;color:var(--muted);margin:10px 0 0;line-height:1.5;';
  inPanel.appendChild(assumptionsNote);
  wrap.appendChild(inPanel);

  /* ---------------- Headline stats ---------------- */
  const statPanel = el('section');
  statPanel.style.cssText = panelStyle;
  const statH3 = el('h3');
  statH3.textContent = '2. Runway at a glance';
  statH3.style.cssText = 'margin:0 0 10px;font-size:0.95rem;';
  statPanel.appendChild(statH3);

  const statWrap = el('div');
  statWrap.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;min-width:0;';
  const makeChip = (cls, label) => {
    const chip = el('div', cls);
    chip.style.cssText = 'padding:10px 12px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);min-width:0;';
    const l = el('div');
    l.textContent = label;
    l.style.cssText = 'font-size:0.7rem;color:var(--muted);margin-bottom:2px;';
    const v = el('div', `${cls}-value`);
    v.style.cssText = 'font-size:0.98rem;font-weight:700;overflow-wrap:anywhere;';
    chip.appendChild(l);
    chip.appendChild(v);
    statWrap.appendChild(chip);
    return v;
  };
  const runwayVal = makeChip('rw-runway', 'Runway');
  const netBurnVal = makeChip('rw-netburn', 'Net burn (this month)');
  const grossBurnVal = makeChip('rw-grossburn', 'Gross burn (this month)');
  const zeroVal = makeChip('rw-zero', 'Cash-out date');
  const breakEvenVal = makeChip('rw-breakeven', 'Break-even month');
  const cash12Val = makeChip('rw-cash12', 'Cash in 12 months');
  statPanel.appendChild(statWrap);

  const health = el('div', 'rw-health');
  health.style.cssText = 'margin-top:12px;padding:10px 12px;border-radius:10px;font-size:0.86rem;font-weight:600;min-width:0;overflow-wrap:anywhere;';
  statPanel.appendChild(health);
  wrap.appendChild(statPanel);

  /* ---------------- Chart ---------------- */
  const chartPanel = el('section');
  chartPanel.style.cssText = panelStyle;
  const chartH3 = el('h3');
  chartH3.textContent = '3. 18-month cash curve';
  chartH3.style.cssText = 'margin:0 0 6px;font-size:0.95rem;';
  const chartNote = el('p');
  chartNote.textContent = 'The line is cash at the end of each month. When it crosses zero, the runway is over.';
  chartNote.style.cssText = 'font-size:0.78rem;color:var(--muted);margin:0 0 8px;';
  const chart = el('div', 'rw-chart');
  chart.style.cssText = 'min-width:0;';
  chartPanel.appendChild(chartH3);
  chartPanel.appendChild(chartNote);
  chartPanel.appendChild(chart);
  wrap.appendChild(chartPanel);

  /* ---------------- Scenarios ---------------- */
  const scPanel = el('section');
  scPanel.style.cssText = panelStyle;
  const scH3 = el('h3');
  scH3.textContent = '4. Growth scenarios';
  scH3.style.cssText = 'margin:0 0 6px;font-size:0.95rem;';
  const scNote = el('p');
  scNote.textContent = 'Bear is 2 points slower growth, bull is 2 points faster. Cost base stays the same in all three.';
  scNote.style.cssText = 'font-size:0.78rem;color:var(--muted);margin:0 0 10px;';
  const scWrap = el('div', 'rw-scenarios');
  scWrap.style.cssText = 'display:grid;gap:8px;min-width:0;';
  scPanel.appendChild(scH3);
  scPanel.appendChild(scNote);
  scPanel.appendChild(scWrap);
  wrap.appendChild(scPanel);

  /* ---------------- Table ---------------- */
  const tablePanel = el('section');
  tablePanel.style.cssText = panelStyle;
  const tableH3 = el('h3');
  tableH3.textContent = '5. Month-by-month forecast';
  tableH3.style.cssText = 'margin:0 0 10px;font-size:0.95rem;';
  const tableScroll = el('div');
  tableScroll.style.cssText = 'overflow-x:auto;min-width:0;-webkit-overflow-scrolling:touch;';
  const table = el('table', 'rw-table');
  table.style.cssText = 'width:100%;border-collapse:collapse;font-size:0.8rem;min-width:520px;';
  tableScroll.appendChild(table);
  tablePanel.appendChild(tableH3);
  tablePanel.appendChild(tableScroll);

  const actions = el('div');
  actions.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;min-width:0;';
  const printBtn = el('button', 'rw-print');
  printBtn.type = 'button';
  printBtn.textContent = '🖨️ Print forecast';
  printBtn.style.cssText = primaryBtn;
  printBtn.addEventListener('click', printForecast);
  const csvBtn = el('button', 'rw-csv');
  csvBtn.type = 'button';
  csvBtn.textContent = '⬇️ Download CSV';
  csvBtn.style.cssText = btnStyle;
  csvBtn.addEventListener('click', downloadCsv);
  const shareBtn = el('button', 'rw-share');
  shareBtn.type = 'button';
  shareBtn.textContent = '🔗 Copy result link';
  shareBtn.style.cssText = btnStyle;
  shareBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(shareLink());
      shareBtn.textContent = '✅ Link copied!';
    } catch (e) {
      shareBtn.textContent = 'Copy failed';
    }
    setTimeout(() => { shareBtn.textContent = '🔗 Copy result link'; }, 1800);
  });
  actions.appendChild(printBtn);
  actions.appendChild(csvBtn);
  actions.appendChild(shareBtn);
  tablePanel.appendChild(actions);

  const status = el('div', 'rw-status');
  status.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-top:8px;min-height:18px;';
  tablePanel.appendChild(status);
  wrap.appendChild(tablePanel);

  /* ---------------- Model ---------------- */
  function buildModel(growthPct) {
    const rows = [];
    const growth = Number.isFinite(growthPct) ? growthPct : state.growth;
    let cash = state.cash;
    let runway = null;
    let zeroMonth = null;
    let breakEven = null;
    for (let i = 1; i <= HORIZON; i += 1) {
      const revenue = state.revenue * Math.pow(1 + growth / 100, i - 1);
      const oneOff = state.oneTime > 0 && i === state.oneTimeMonth ? state.oneTime : 0;
      const expenses = state.expenses + (state.variable / 100) * revenue + oneOff;
      const net = revenue - expenses;
      if (breakEven === null && net >= 0) breakEven = i;
      const startCash = cash;
      const endCash = cash + net;
      if (runway === null && net < 0 && endCash <= 0) {
        runway = (i - 1) + (startCash > 0 ? startCash / -net : 0);
        zeroMonth = i;
      }
      cash = endCash;
      rows.push({ month: i, revenue, expenses, net, cash, oneOff });
    }
    if (runway === null) runway = HORIZON;
    const netBurn = Math.max(0, state.expenses + (state.variable / 100) * state.revenue - state.revenue);
    const grossBurn = state.expenses + (state.variable / 100) * state.revenue;
    return { rows, runway, zeroMonth, breakEven, netBurn, grossBurn };
  }

  function healthFor(runway) {
    if (runway >= HORIZON) return { label: 'Healthy — 18+ months of cash', color: 'var(--success,#10b981)' };
    if (runway >= 12) return { label: 'Comfortable — 12 to 18 months of cash', color: 'var(--success,#10b981)' };
    if (runway >= 6) return { label: 'Tight — under a year of cash, plan the next raise', color: 'var(--warning,#f59e0b)' };
    return { label: 'Critical — cash runs out in under 6 months, cut costs now', color: 'var(--danger,#ef4444)' };
  }

  /* ---------------- Renderers ---------------- */
  function renderStats(model) {
    const runwayText = model.runway >= HORIZON ? '18+ months' : `${round1(model.runway)} months`;
    runwayVal.textContent = runwayText;
    runwayVal.style.color = healthFor(model.runway).color;
    netBurnVal.textContent = `${money(model.netBurn)}/mo`;
    grossBurnVal.textContent = `${money(model.grossBurn)}/mo`;
    zeroVal.textContent = model.runway >= HORIZON ? 'Beyond 18 months' : monthLabel(model.runway);
    breakEvenVal.textContent = model.breakEven ? `Month ${model.breakEven}` : 'Not within 18 months';
    const at12 = model.rows[11] ? model.rows[11].cash : 0;
    cash12Val.textContent = money(at12);
    cash12Val.style.color = at12 < 0 ? 'var(--danger,#ef4444)' : 'var(--text)';
    const h = healthFor(model.runway);
    health.textContent = h.label;
    health.style.color = h.color;
    health.style.border = `1px solid ${h.color}`;
    health.style.background = 'var(--bg)';
  }

  function renderChart(model) {
    chart.innerHTML = '';
    const svg = document.createElementNS(SVG_NS, 'svg');
    const W = 340;
    const H = 130;
    const padL = 6;
    const padR = 6;
    const padT = 10;
    const padB = 18;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', 'auto');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Cash balance line chart over 18 months');
    svg.style.cssText = 'display:block;width:100%;height:auto;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);';

    const values = [state.cash, ...model.rows.map((r) => r.cash)];
    let min = Math.min(0, ...values);
    let max = Math.max(1, ...values);
    if (min === max) max = min + 1;
    const x = (i) => padL + (i / (values.length - 1)) * (W - padL - padR);
    const y = (v) => padT + (1 - (v - min) / (max - min)) * (H - padT - padB);

    const zeroY = y(0);
    if (zeroY > padT && zeroY < H - padB) {
      const zero = document.createElementNS(SVG_NS, 'line');
      zero.setAttribute('x1', String(padL));
      zero.setAttribute('x2', String(W - padR));
      zero.setAttribute('y1', String(zeroY));
      zero.setAttribute('y2', String(zeroY));
      zero.setAttribute('stroke', 'var(--border-outer)');
      zero.setAttribute('stroke-dasharray', '3 3');
      svg.appendChild(zero);
    }

    const points = values.map((v, i) => `${x(i).toFixed(2)},${y(v).toFixed(2)}`).join(' ');
    const area = document.createElementNS(SVG_NS, 'polygon');
    area.setAttribute('points', `${padL},${H - padB} ${points} ${W - padR},${H - padB}`);
    area.setAttribute('fill', 'var(--primary,#6366f1)');
    area.setAttribute('opacity', '0.12');
    svg.appendChild(area);

    const line = document.createElementNS(SVG_NS, 'polyline');
    line.setAttribute('points', points);
    line.setAttribute('fill', 'none');
    line.setAttribute('stroke', 'var(--primary,#6366f1)');
    line.setAttribute('stroke-width', '2');
    line.setAttribute('stroke-linejoin', 'round');
    line.setAttribute('class', 'rw-line');
    svg.appendChild(line);

    const label = document.createElementNS(SVG_NS, 'text');
    label.setAttribute('x', String(padL));
    label.setAttribute('y', String(H - 4));
    label.setAttribute('font-size', '8');
    label.setAttribute('fill', 'var(--muted)');
    label.textContent = `Now ${money(state.cash)} → month 18 ${money(model.rows[HORIZON - 1] ? model.rows[HORIZON - 1].cash : 0)}`;
    svg.appendChild(label);

    chart.appendChild(svg);
  }

  function renderScenarios() {
    scWrap.innerHTML = '';
    const bear = buildModel(Math.max(-100, state.growth - 2));
    const base = buildModel(state.growth);
    const bull = buildModel(state.growth + 2);
    [['Bear', Math.max(-100, state.growth - 2), bear], ['Base', state.growth, base], ['Bull', state.growth + 2, bull]].forEach(([name, g, model]) => {
      const row = el('div', 'rw-scenario');
      row.dataset.scenario = name.toLowerCase();
      row.dataset.runway = String(model.runway);
      row.style.cssText = 'display:grid;grid-template-columns:minmax(56px,0.6fr) minmax(0,1.4fr) minmax(90px,0.9fr);gap:8px;align-items:center;padding:8px 10px;border:1px solid var(--border-outer);border-radius:9px;background:var(--bg);font-size:0.82rem;min-width:0;';
      const nm = el('div');
      nm.textContent = name;
      nm.style.cssText = 'font-weight:700;';
      const gText = el('div');
      gText.textContent = `${round1(g)}% growth/mo`;
      gText.style.cssText = 'color:var(--muted);font-size:0.76rem;overflow-wrap:anywhere;';
      const rText = el('div', 'rw-scenario-runway');
      rText.textContent = model.runway >= HORIZON ? '18+ months' : `${round1(model.runway)} months`;
      rText.style.cssText = 'text-align:right;font-weight:700;';
      row.appendChild(nm);
      row.appendChild(gText);
      row.appendChild(rText);
      scWrap.appendChild(row);
    });
  }

  function renderTable(model) {
    table.innerHTML = '';
    const thead = el('thead');
    const hr = el('tr');
    ['Month', 'Revenue', 'Expenses', 'Net', 'Cash left'].forEach((t, i) => {
      const th = el('th');
      th.textContent = t;
      th.style.cssText = `text-align:${i === 0 ? 'left' : 'right'};padding:6px 7px;border-bottom:2px solid var(--border-outer);font-size:0.74rem;color:var(--muted);white-space:nowrap;`;
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    table.appendChild(thead);

    const tbody = el('tbody');
    model.rows.forEach((r) => {
      const tr = el('tr', 'rw-month-row');
      if (r.net < 0) tr.classList.add('rw-month-negative');
      tr.style.cssText = r.cash < 0 ? 'background:rgba(239,68,68,0.08);' : '';
      const cells = [
        `M${r.month}`,
        money(r.revenue),
        money(r.expenses),
        `${r.net < 0 ? '−' : '+'}${money(Math.abs(r.net))}`,
        money(r.cash)
      ];
      cells.forEach((text, idx) => {
        const td = el('td');
        td.textContent = text;
        td.style.cssText = `padding:6px 7px;border-bottom:1px solid var(--border);${idx === 0 ? '' : 'text-align:right;'}${idx === 3 ? `color:${r.net < 0 ? 'var(--danger,#ef4444)' : 'var(--success,#10b981)'};` : ''}${idx === 4 && r.cash < 0 ? 'color:var(--danger,#ef4444);font-weight:700;' : ''}`;
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
  }

  function renderAll() {
    const model = buildModel(state.growth);
    renderStats(model);
    renderChart(model);
    renderScenarios();
    renderTable(model);
  }

  /* ---------------- Actions ---------------- */
  function shareLink() {
    const payload = JSON.stringify({ ...state });
    return `${location.origin}${location.pathname}#rw=${btoa(encodeURIComponent(payload))}`;
  }

  function downloadCsv() {
    const model = buildModel(state.growth);
    const rows = [['month', 'label', 'revenue', 'expenses', 'one_off', 'net', 'cash_left']];
    model.rows.forEach((r) => rows.push([
      String(r.month), monthLabel(r.month - 1), String(Math.round(r.revenue)), String(Math.round(r.expenses)),
      String(Math.round(r.oneOff)), String(Math.round(r.net)), String(Math.round(r.cash))
    ]));
    const csv = rows.map((r) => r.map(escapeCsv).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = el('a');
    a.href = url;
    a.download = 'startup-cash-flow-forecast.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ } }, 2000);
    status.textContent = 'CSV downloaded with the 18-month forecast.';
  }

  function printForecast() {
    const model = buildModel(state.growth);
    const rows = model.rows.map((r) => `<tr${r.cash < 0 ? ' class="bad"' : ''}><td>M${r.month}</td><td>${escHtml(monthLabel(r.month - 1))}</td><td>${escHtml(money(r.revenue))}</td><td>${escHtml(money(r.expenses))}</td><td>${r.net < 0 ? '−' : '+'}${escHtml(money(Math.abs(r.net)))}</td><td>${escHtml(money(r.cash))}</td></tr>`).join('');
    const runwayText = model.runway >= HORIZON ? '18+ months' : `${round1(model.runway)} months`;
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Startup runway forecast</title>
<style>
@page{size:A4;margin:12mm;}
body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111;margin:0;}
h1{font-size:16pt;margin:0 0 4pt;}
p.meta{font-size:9pt;color:#555;margin:0 0 10pt;}
table{width:100%;border-collapse:collapse;font-size:8.6pt;}
th,td{border:1px solid #bbb;padding:3pt 5pt;text-align:left;}
th{background:#f0f0f0;}
td:nth-child(3),td:nth-child(4),td:nth-child(5),td:nth-child(6),th:nth-child(3),th:nth-child(4),th:nth-child(5),th:nth-child(6){text-align:right;}
tr.bad td{background:#fdecec;}
</style></head><body>
<h1>Startup runway &amp; cash flow forecast</h1>
<p class="meta">Starting cash ${escHtml(money(state.cash))} · Revenue ${escHtml(money(state.revenue))}/mo growing ${round1(state.growth)}% per month · Fixed costs ${escHtml(money(state.expenses))}/mo · Variable ${round1(state.variable)}% of revenue · Printed ${new Date().toLocaleDateString()}</p>
<p class="meta"><strong>Runway: ${runwayText}</strong> · Net burn ${escHtml(money(model.netBurn))}/mo · Break-even: ${model.breakEven ? `month ${model.breakEven}` : 'not within 18 months'} · Cash-out: ${model.runway >= HORIZON ? 'beyond 18 months' : escHtml(monthLabel(model.runway))}</p>
<table><thead><tr><th>Month</th><th>Calendar</th><th>Revenue</th><th>Expenses</th><th>Net</th><th>Cash left</th></tr></thead><tbody>${rows}</tbody></table>
<p class="meta" style="margin-top:10pt;">Forecast is a projection based on the assumptions above, not a guarantee. Generated locally in the browser at toolsmaya.com — nothing was uploaded.</p>
<script>window.onload=function(){window.print();};</script>
</body></html>`;
    const win = window.open('', '_blank');
    if (!win || !win.document) {
      status.textContent = 'Pop-up blocked — allow pop-ups to print the forecast.';
      return;
    }
    try {
      const doc = win.document;
      if (typeof doc.write === 'function') {
        doc.open();
        doc.write(html);
        doc.close();
      } else {
        doc.documentElement.innerHTML = html;
      }
      try { win.focus(); } catch (e) { /* ignore */ }
      status.textContent = 'Print window opened. If nothing appears, use your browser menu → Print.';
      const again = el('button');
      again.type = 'button';
      again.textContent = 'Open print dialog again';
      again.style.cssText = 'margin-left:8px;padding:4px 8px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.76rem;cursor:pointer;';
      again.addEventListener('click', () => { try { win.print(); } catch (e) { status.textContent = 'Your browser blocked printing. Use the browser menu → Print.'; } });
      status.appendChild(again);
    } catch (e) {
      status.textContent = 'Could not open the print window. Use your browser menu → Print.';
    }
  }

  /* ---------------- Shared link ---------------- */
  try {
    if (location.hash && location.hash.indexOf('#rw=') === 0) {
      const incoming = JSON.parse(decodeURIComponent(atob(location.hash.slice(4))));
      if (incoming && typeof incoming === 'object') {
        if (CURRENCIES.some(([code]) => code === incoming.currency)) {
          state.currency = incoming.currency;
          curSel.value = state.currency;
        }
        ['cash', 'revenue', 'growth', 'expenses', 'variable', 'oneTime', 'oneTimeMonth'].forEach((key) => {
          if (Number.isFinite(num(incoming[key], NaN))) {
            state[key] = num(incoming[key], state[key]);
            if (inputs[key]) inputs[key].value = String(state[key]);
          }
        });
        state.oneTimeMonth = Math.max(1, Math.min(HORIZON, Math.round(state.oneTimeMonth)));
        if (inputs.oneTimeMonth) inputs.oneTimeMonth.value = String(state.oneTimeMonth);
        save();
        status.textContent = 'Assumptions loaded from the shared link.';
        try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ }
      }
    }
  } catch (e) { /* invalid link: keep local assumptions */ }

  renderAll();

  if (window.MayaShare && typeof window.MayaShare.attach === 'function') {
    try {
      window.MayaShare.attach(wrap, {
        slug: 'startup-runway-and-cash-flow-forecast-calculator',
        title: 'Startup Runway & Cash Flow Forecast Calculator'
      });
    } catch (e) { /* optional helper */ }
  }
}
