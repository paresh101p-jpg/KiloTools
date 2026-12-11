/*
 * Job Offer Comparison Calculator (Total Compensation) — 100% client-side.
 *
 * Compare up to four offers on total compensation: base salary, signing bonus,
 * annual bonus, equity per year, retirement match, benefits value, commute cost
 * and cost-of-living index. Ranks offers by purchasing power, prints a
 * comparison report and exports CSV. Nothing is uploaded.
 */

const STORAGE_KEY = 'mayaJobOfferCompareV1';
const MAX_OFFERS = 4;
const HOURS_PER_YEAR = 52 * 40;

const CURRENCIES = [
  ['USD', '$', 'US Dollar'],
  ['INR', '₹', 'Indian Rupee'],
  ['EUR', '€', 'Euro'],
  ['GBP', '£', 'British Pound'],
  ['CAD', 'CA$', 'Canadian Dollar'],
  ['AUD', 'A$', 'Australian Dollar'],
  ['SGD', 'S$', 'Singapore Dollar'],
  ['AED', 'AED ', 'UAE Dirham']
];

const inputStyle =
  'width:100%;padding:8px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.86rem;box-sizing:border-box;min-width:0;';
const btnStyle =
  'padding:9px 13px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.86rem;font-weight:600;cursor:pointer;box-sizing:border-box;min-width:0;';
const primaryBtn =
  'padding:9px 13px;border:none;border-radius:8px;background:var(--primary,#6366f1);color:#fff;font-size:0.86rem;font-weight:700;cursor:pointer;box-sizing:border-box;min-width:0;';
const panelStyle =
  'background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;';

const FIELDS = [
  ['base', 'Base salary (per year)', 100000],
  ['signing', 'Signing bonus (one-time)', 0],
  ['bonusPct', 'Annual bonus (% of base)', 10],
  ['equityTotal', 'Equity / stock grant (total value)', 0],
  ['vestYears', 'Equity vesting (years)', 4],
  ['matchPct', 'Retirement match (% of base)', 3],
  ['benefits', 'Benefits value (health, etc. per year)', 0],
  ['commute', 'Commute + parking cost (per year)', 0],
  ['pto', 'Paid time off (days per year)', 15],
  ['col', 'Cost-of-living index (100 = your city)', 100]
];

function el(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; return e; }

function num(v, fallback = 0) {
  const n = parseFloat(String(v).replace(/[^0-9.\-]/g, ''));
  return Number.isFinite(n) ? n : fallback;
}

function round2(n) { return Math.round((Number.isFinite(n) ? n : 0) * 100) / 100; }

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

function defaultOffers() {
  return [
    { id: 'A', name: 'Offer A', base: 100000, signing: 5000, bonusPct: 10, equityTotal: 40000, vestYears: 4, matchPct: 5, benefits: 8000, commute: 2400, pto: 15, col: 100 },
    { id: 'B', name: 'Offer B', base: 110000, signing: 0, bonusPct: 5, equityTotal: 0, vestYears: 4, matchPct: 3, benefits: 6000, commute: 4800, pto: 20, col: 115 }
  ];
}

function normalizeOffer(raw, index) {
  const letter = String.fromCharCode(65 + index);
  return {
    id: letter,
    name: String(raw && raw.name ? raw.name : `Offer ${letter}`).slice(0, 40),
    base: Math.max(0, num(raw && raw.base, 0)),
    signing: Math.max(0, num(raw && raw.signing, 0)),
    bonusPct: Math.max(0, num(raw && raw.bonusPct, 0)),
    equityTotal: Math.max(0, num(raw && raw.equityTotal, 0)),
    vestYears: Math.max(1, num(raw && raw.vestYears, 1)),
    matchPct: Math.max(0, num(raw && raw.matchPct, 0)),
    benefits: Math.max(0, num(raw && raw.benefits, 0)),
    commute: Math.max(0, num(raw && raw.commute, 0)),
    pto: Math.max(0, num(raw && raw.pto, 0)),
    col: Math.max(1, num(raw && raw.col, 100))
  };
}

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { currency: 'USD', offers: defaultOffers() };
    const parsed = JSON.parse(raw);
    const offers = Array.isArray(parsed.offers) && parsed.offers.length
      ? parsed.offers.slice(0, MAX_OFFERS).map(normalizeOffer)
      : defaultOffers();
    const currency = CURRENCIES.some(([code]) => code === parsed.currency) ? parsed.currency : 'USD';
    return { currency, offers };
  } catch (e) {
    return { currency: 'USD', offers: defaultOffers() };
  }
}

export function mount(container) {
  container.innerHTML = ''; // static shell only; values are text, never HTML
  const state = loadState();
  const wrap = el('div');
  wrap.style.cssText = 'display:grid;gap:14px;width:100%;min-width:0;';
  container.appendChild(wrap);

  function save() {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* keep in memory */ }
  }

  function currencyMeta() {
    return CURRENCIES.find(([code]) => code === state.currency) || CURRENCIES[0];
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
      return `${currencyMeta()[1]}${Math.round(value).toLocaleString()}`;
    }
  }

  /* ---------------- Header ---------------- */
  const head = el('section');
  head.style.cssText = panelStyle;
  const h2 = el('h2');
  h2.textContent = 'Job Offer Comparison Calculator';
  h2.style.cssText = 'margin:0 0 6px;font-size:1.1rem;';
  const desc = el('p');
  desc.textContent = 'Compare job offers on real total compensation — base, bonus, equity, retirement match, benefits, commute and cost of living — and see which offer actually pays more. Nothing is uploaded.';
  desc.style.cssText = 'margin:0 0 12px;font-size:0.86rem;color:var(--muted);';
  head.appendChild(h2);
  head.appendChild(desc);

  const topRow = el('div');
  topRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:end;min-width:0;';
  const curWrap = el('div');
  curWrap.style.cssText = 'min-width:170px;max-width:240px;flex:1 1 170px;';
  const curLab = el('label');
  curLab.textContent = 'Currency';
  curLab.style.cssText = 'font-size:0.78rem;color:var(--muted);display:block;margin-bottom:4px;';
  const curSel = el('select', 'joc-currency');
  curSel.id = 'joc-currency';
  curSel.style.cssText = inputStyle;
  CURRENCIES.forEach(([code, sym, label]) => {
    const o = el('option');
    o.value = code;
    o.textContent = `${sym} ${code} — ${label}`;
    curSel.appendChild(o);
  });
  curSel.value = state.currency;
  curSel.addEventListener('change', () => {
    state.currency = curSel.value;
    save();
    renderResults();
    renderOfferPanelsMoneyHint();
  });
  curWrap.appendChild(curLab);
  curWrap.appendChild(curSel);
  topRow.appendChild(curWrap);

  const addWrap = el('div');
  addWrap.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;min-width:0;';
  const addBtn = el('button', 'joc-add');
  addBtn.type = 'button';
  addBtn.textContent = '+ Add offer';
  addBtn.style.cssText = btnStyle;
  addBtn.addEventListener('click', () => {
    if (state.offers.length >= MAX_OFFERS) return;
    const id = String.fromCharCode(65 + state.offers.length);
    state.offers.push(normalizeOffer({ name: `Offer ${id}`, base: 0 }, state.offers.length));
    save();
    renderOffers();
    renderResults();
  });
  addWrap.appendChild(addBtn);
  topRow.appendChild(addWrap);
  head.appendChild(topRow);
  wrap.appendChild(head);

  /* ---------------- Offers ---------------- */
  const offersWrap = el('div');
  offersWrap.style.cssText = 'display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));min-width:0;';
  wrap.appendChild(offersWrap);

  function renderOffers() {
    offersWrap.innerHTML = '';
    state.offers.forEach((offer, idx) => {
      const panel = el('section', 'joc-offer');
      panel.dataset.offer = offer.id;
      panel.style.cssText = panelStyle;
      const headRow = el('div');
      headRow.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;min-width:0;';
      const nameIn = el('input', 'joc-name');
      nameIn.type = 'text';
      nameIn.value = offer.name;
      nameIn.setAttribute('aria-label', `Offer ${offer.id} name`);
      nameIn.style.cssText = `${inputStyle};font-weight:700;`;
      nameIn.addEventListener('input', () => { offer.name = nameIn.value.slice(0, 40); save(); renderResults(); });
      headRow.appendChild(nameIn);
      if (state.offers.length > 2) {
        const rm = el('button', 'joc-remove');
        rm.type = 'button';
        rm.textContent = '✕';
        rm.setAttribute('aria-label', `Remove ${offer.name}`);
        rm.style.cssText = 'padding:6px 10px;border:1px solid var(--border-outer);border-radius:7px;background:var(--bg);color:var(--text);cursor:pointer;font-size:0.8rem;';
        rm.addEventListener('click', () => {
          state.offers = state.offers.filter((o) => o.id !== offer.id);
          state.offers.forEach((o, i) => { o.id = String.fromCharCode(65 + i); });
          save();
          renderOffers();
          renderResults();
        });
        headRow.appendChild(rm);
      }
      panel.appendChild(headRow);

      const grid = el('div');
      grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;min-width:0;';
      FIELDS.forEach(([key, label]) => {
        const w = el('div');
        const lab = el('label');
        lab.textContent = label;
        lab.style.cssText = 'font-size:0.7rem;color:var(--muted);display:block;margin-bottom:3px;';
        const inp = el('input', `joc-${key}`);
        inp.type = 'number';
        inp.min = key === 'col' || key === 'vestYears' ? '1' : '0';
        inp.step = key === 'bonusPct' || key === 'matchPct' ? '0.1' : (key === 'vestYears' ? '1' : '100');
        inp.value = String(offer[key]);
        inp.setAttribute('aria-label', `${offer.name}: ${label}`);
        inp.style.cssText = inputStyle;
        inp.addEventListener('input', () => {
          offer[key] = key === 'vestYears' ? Math.max(1, num(inp.value, 1)) : (key === 'col' ? Math.max(1, num(inp.value, 100)) : Math.max(0, num(inp.value, 0)));
          save();
          renderResults();
        });
        w.appendChild(lab);
        w.appendChild(inp);
        grid.appendChild(w);
      });
      panel.appendChild(grid);

      const offerTotal = el('div', `offer-total joc-offer-total-${offer.id}`);
      offerTotal.style.cssText = 'margin-top:10px;padding-top:10px;border-top:1px solid var(--border);font-size:0.82rem;color:var(--muted);min-width:0;';
      panel.appendChild(offerTotal);
      offersWrap.appendChild(panel);
    });
    renderOfferPanelsMoneyHint();
  }

  function renderOfferPanelsMoneyHint() {
    state.offers.forEach((offer) => {
      const panel = offersWrap.querySelector(`[data-offer="${offer.id}"]`);
      if (!panel) return;
      const c = computeOffer(offer);
      const node = panel.querySelector('.offer-total');
      if (node) node.textContent = `Total compensation: ${money(c.total)} · Monthly gross: ${money(c.monthly)}`;
    });
  }

  /* ---------------- Results ---------------- */
  const resPanel = el('section');
  resPanel.style.cssText = panelStyle;
  const resH3 = el('h3');
  resH3.textContent = 'Offer ranking (purchasing power)';
  resH3.style.cssText = 'margin:0 0 6px;font-size:0.98rem;';
  const resNote = el('p');
  resNote.textContent = 'Ranking adjusts each offer by its cost-of-living index, so a bigger salary in an expensive city is not automatically the winner.';
  resNote.style.cssText = 'margin:0 0 12px;font-size:0.78rem;color:var(--muted);';
  const rankWrap = el('div', 'joc-ranking');
  rankWrap.style.cssText = 'display:grid;gap:10px;min-width:0;';
  resPanel.appendChild(resH3);
  resPanel.appendChild(resNote);
  resPanel.appendChild(rankWrap);

  const winnerLine = el('div', 'joc-winner');
  winnerLine.style.cssText = 'margin-top:12px;padding:10px 12px;border-radius:10px;background:var(--bg);border:1px solid var(--border-outer);font-size:0.9rem;font-weight:700;min-width:0;overflow-wrap:anywhere;';
  resPanel.appendChild(winnerLine);

  const diffLine = el('div', 'joc-difference');
  diffLine.style.cssText = 'margin-top:8px;font-size:0.82rem;color:var(--muted);min-width:0;overflow-wrap:anywhere;';
  resPanel.appendChild(diffLine);

  const actions = el('div');
  actions.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;min-width:0;';
  const printBtn = el('button', 'joc-print');
  printBtn.type = 'button';
  printBtn.textContent = '🖨️ Print comparison';
  printBtn.style.cssText = primaryBtn;
  printBtn.addEventListener('click', printComparison);
  const csvBtn = el('button', 'joc-csv');
  csvBtn.type = 'button';
  csvBtn.textContent = '⬇️ Download CSV';
  csvBtn.style.cssText = btnStyle;
  csvBtn.addEventListener('click', downloadCsv);
  const shareBtn = el('button', 'joc-share');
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
  resPanel.appendChild(actions);

  const status = el('div', 'joc-status');
  status.style.cssText = 'font-size:0.78rem;color:var(--muted);margin-top:8px;min-height:18px;';
  resPanel.appendChild(status);
  wrap.appendChild(resPanel);

  /* ---------------- Math ---------------- */
  function computeOffer(offer) {
    const annualBonus = offer.base * (offer.bonusPct / 100);
    const equityPerYear = offer.equityTotal / Math.max(1, offer.vestYears);
    const retirement = offer.base * (offer.matchPct / 100);
    const total = offer.base + offer.signing + annualBonus + equityPerYear + retirement + offer.benefits - offer.commute;
    const adjusted = total * (100 / Math.max(1, offer.col));
    const workingHours = Math.max(1, HOURS_PER_YEAR - offer.pto * 8);
    return {
      annualBonus: round2(annualBonus),
      equityPerYear: round2(equityPerYear),
      retirement: round2(retirement),
      total: round2(total),
      adjusted: round2(adjusted),
      monthly: round2(total / 12),
      hourly: round2(total / workingHours),
      workingHours
    };
  }

  function ranked() {
    return state.offers
      .map((offer) => ({ offer, c: computeOffer(offer) }))
      .sort((a, b) => b.c.adjusted - a.c.adjusted);
  }

  function renderResults() {
    rankWrap.innerHTML = '';
    renderOfferPanelsMoneyHint();
    const list = ranked();
    const best = list[0];
    const maxAdjusted = best && best.c.adjusted > 0 ? best.c.adjusted : 1;

    list.forEach(({ offer, c }, i) => {
      const row = el('div', 'joc-rank-row');
      row.style.cssText = 'border:1px solid var(--border-outer);border-radius:10px;padding:10px 12px;background:var(--bg);min-width:0;';
      const line1 = el('div');
      line1.style.cssText = 'display:flex;justify-content:space-between;gap:8px;align-items:baseline;flex-wrap:wrap;min-width:0;';
      const nm = el('div');
      nm.textContent = `${i + 1}. ${offer.name || `Offer ${offer.id}`}`;
      nm.style.cssText = 'font-weight:700;font-size:0.9rem;overflow-wrap:anywhere;min-width:0;';
      const tot = el('div', 'joc-total');
      tot.dataset.offer = offer.id;
      tot.dataset.value = String(c.adjusted);
      tot.textContent = money(c.adjusted);
      tot.style.cssText = 'font-weight:700;font-size:0.95rem;white-space:nowrap;';
      line1.appendChild(nm);
      line1.appendChild(tot);
      row.appendChild(line1);

      const bar = el('div');
      bar.style.cssText = 'height:7px;border-radius:999px;background:var(--border);margin:8px 0 6px;overflow:hidden;';
      const fill = el('div');
      const pct = Math.max(2, Math.round((Math.max(0, c.adjusted) / maxAdjusted) * 100));
      fill.style.cssText = `height:100%;width:${pct}%;border-radius:999px;background:var(--primary,#6366f1);`;
      bar.appendChild(fill);
      row.appendChild(bar);

      const sub = el('div');
      sub.style.cssText = 'font-size:0.76rem;color:var(--muted);line-height:1.5;overflow-wrap:anywhere;';
      sub.textContent = `Total comp ${money(c.total)} · Adjusted ${money(c.adjusted)} · Monthly gross ${money(c.monthly)} · Effective hourly ${money(c.hourly, 2)}`;
      row.appendChild(sub);
      rankWrap.appendChild(row);
    });

    if (!list.length) {
      winnerLine.textContent = 'Add at least one offer to compare.';
      diffLine.textContent = '';
      return;
    }
    winnerLine.textContent = `Best purchasing power: ${best.offer.name || `Offer ${best.offer.id}`} — ${money(best.c.adjusted)} per year`;
    if (list.length > 1) {
      const second = list[1];
      const diff = Math.round(best.c.adjusted - second.c.adjusted);
      diffLine.textContent = `${best.offer.name} is ahead of ${second.offer.name} by ${money(diff)} per year after cost-of-living adjustment (${money(Math.round(diff / 12))} per month).`;
    } else {
      diffLine.textContent = 'Add a second offer to see the gap between them.';
    }
  }

  /* ---------------- Actions ---------------- */
  function shareLink() {
    const payload = JSON.stringify({
      c: state.currency,
      o: state.offers.map((o) => ({ ...o }))
    });
    return `${location.origin}${location.pathname}#joc=${btoa(encodeURIComponent(payload))}`;
  }

  function downloadCsv() {
    const rows = [[
      'offer', 'currency', 'base', 'signing_bonus', 'annual_bonus_pct', 'annual_bonus_value', 'equity_total',
      'equity_vest_years', 'equity_per_year', 'retirement_match_pct', 'retirement_value', 'benefits_value',
      'commute_cost', 'pto_days', 'cost_of_living_index', 'total_comp', 'cost_adjusted_total', 'monthly_gross', 'effective_hourly'
    ]];
    state.offers.forEach((offer) => {
      const c = computeOffer(offer);
      rows.push([
        offer.name, state.currency, offer.base, offer.signing, offer.bonusPct, c.annualBonus, offer.equityTotal,
        offer.vestYears, c.equityPerYear, offer.matchPct, c.retirement, offer.benefits, offer.commute, offer.pto,
        offer.col, c.total, c.adjusted, c.monthly, c.hourly
      ].map(escapeCsv));
    });
    const csv = rows.map((r) => r.join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = el('a');
    a.href = url;
    a.download = 'job-offer-comparison.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ } }, 2000);
    status.textContent = 'CSV downloaded with every offer and full breakdown.';
  }

  function printComparison() {
    const list = ranked();
    if (!list.length) {
      status.textContent = 'Add at least one offer before printing.';
      return;
    }
    const rows = list.map(({ offer, c }, i) => `<tr><td>${i + 1}</td><td>${escHtml(offer.name)}</td><td>${money(c.total)}</td><td>${money(c.adjusted)}</td><td>${money(c.monthly)}</td><td>${money(c.hourly, 2)}</td></tr>`).join('');
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Job offer comparison</title>
<style>
@page{size:A4;margin:12mm;}
body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111;margin:0;}
h1{font-size:16pt;margin:0 0 4pt;}
p.meta{font-size:9pt;color:#555;margin:0 0 10pt;}
table{width:100%;border-collapse:collapse;font-size:9.5pt;}
th,td{border:1px solid #bbb;padding:4pt 6pt;text-align:left;}
th{background:#f0f0f0;}
td:nth-child(3),td:nth-child(4),td:nth-child(5),td:nth-child(6),th:nth-child(3),th:nth-child(4),th:nth-child(5),th:nth-child(6){text-align:right;}
</style></head><body>
<h1>Job offer comparison</h1>
<p class="meta">Currency: ${escHtml(state.currency)} · Cost-of-living adjusted ranking · Prices are gross annual amounts · Printed ${new Date().toLocaleDateString()}</p>
<table><thead><tr><th>Rank</th><th>Offer</th><th>Total comp</th><th>Cost-adjusted</th><th>Monthly gross</th><th>Effective hourly</th></tr></thead><tbody>${rows}</tbody></table>
<p class="meta" style="margin-top:10pt;">Total comp = base + signing bonus + annual bonus + equity per year + retirement match + benefits − commute. Adjusted = total ÷ (cost-of-living index ÷ 100). Excludes income tax.</p>
<p class="meta">Generated locally in the browser at toolsmaya.com — nothing was uploaded.</p>
<script>window.onload=function(){window.print();};</script>
</body></html>`;
    const win = window.open('', '_blank');
    if (!win || !win.document) {
      status.textContent = 'Pop-up blocked — allow pop-ups to print the comparison.';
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
    if (location.hash && location.hash.indexOf('#joc=') === 0) {
      const incoming = JSON.parse(decodeURIComponent(atob(location.hash.slice(5))));
      if (incoming && Array.isArray(incoming.o) && incoming.o.length) {
        state.offers = incoming.o.slice(0, MAX_OFFERS).map(normalizeOffer);
        if (CURRENCIES.some(([code]) => code === incoming.c)) {
          state.currency = incoming.c;
          curSel.value = state.currency;
        }
        save();
        renderOffers();
        status.textContent = 'Offers loaded from the shared link.';
        try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ }
      }
    }
  } catch (e) { /* invalid link: keep local state */ }

  renderOffers();
  renderResults();

  if (window.MayaShare && typeof window.MayaShare.attach === 'function') {
    try {
      window.MayaShare.attach(wrap, {
        slug: 'job-offer-comparison-calculator-total-compensation',
        title: 'Job Offer Comparison Calculator'
      });
    } catch (e) { /* optional helper */ }
  }
}
