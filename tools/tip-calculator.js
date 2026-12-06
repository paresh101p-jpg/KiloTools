/*
 * Tip Calculator — 100% client-side.
 * Calculate tip amount, total, and per-person split. Supports pre-tax vs post-tax tipping,
 * a custom dollar tip amount, round up/down, and per-person custom tip percentages.
 * No uploads, no sign-up, everything runs locally in your browser.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

function money(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(n || 0);
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- Bill inputs -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l3 3 9-9"/></svg>
          Bill & Tip
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Bill Amount ($)</label>
            <input id="tip-bill" type="number" min="0" step="0.01" value="0" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Sales Tax Rate (%)</label>
            <input id="tip-tax-rate" type="number" min="0" max="100" step="0.01" value="0" style="${inputStyle}" />
          </div>
          <div style="display:flex;align-items:end;gap:8px;min-width:0;">
            <input id="tip-pre-tax" type="checkbox" style="width:16px;height:16px;cursor:pointer;" />
            <label style="font-size:0.82rem;color:var(--muted);margin:0;cursor:pointer;">Calculate tip on pre-tax subtotal</label>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-top:10px;min-width:0;">
          <div style="display:flex;align-items:center;gap:8px;min-width:0;">
            <input id="tip-custom-mode" type="checkbox" style="width:16px;height:16px;cursor:pointer;" />
            <label style="font-size:0.82rem;color:var(--muted);margin:0;cursor:pointer;">Enter a custom tip amount ($) instead of a %</label>
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Tip Percentage (%)</label>
            <input id="tip-percent" type="number" min="0" max="100" step="1" value="18" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Custom Tip Amount ($)</label>
            <input id="tip-custom-amount" type="number" min="0" step="0.01" value="0" style="${inputStyle}" />
          </div>
          <div style="display:flex;align-items:end;gap:8px;min-width:0;">
            <input id="tip-round" type="checkbox" style="width:16px;height:16px;cursor:pointer;" />
            <label style="font-size:0.82rem;color:var(--muted);margin:0;cursor:pointer;">Round total up to nearest dollar</label>
          </div>
        </div>
        <div style="display:flex;gap:8px;margin-top:12px;min-width:0;">
          <button class="btn-ghost btn-sm quick-tip" data-val="15">15%</button>
          <button class="btn-ghost btn-sm quick-tip" data-val="18">18%</button>
          <button class="btn-ghost btn-sm quick-tip" data-val="20">20%</button>
          <button class="btn-ghost btn-sm quick-tip" data-val="25">25%</button>
        </div>
      </section>

      <!-- Split -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
          Split Between People
        </h3>
        <div style="display:flex;align-items:center;gap:10px;min-width:0;">
          <label style="font-size:0.82rem;color:var(--muted);margin:0;white-space:nowrap;">Number of people</label>
          <input id="tip-split" type="number" min="1" step="1" value="1" style="width:80px;${inputStyle.slice(inputStyle.indexOf('width'))}" />
        </div>
        <div style="margin-top:10px;display:flex;align-items:center;gap:8px;min-width:0;">
          <input id="tip-custom-split" type="checkbox" style="width:16px;height:16px;cursor:pointer;" />
          <label style="font-size:0.82rem;color:var(--muted);margin:0;cursor:pointer;">Assign custom tip % per person</label>
        </div>
        <div id="tip-split-custom" style="display:none;margin-top:10px;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;min-width:0;">
          <div id="tip-split-custom-list"></div>
        </div>
      </section>

      <!-- Results -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l3 3 9-9"/></svg>
          Result
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;min-width:0;margin-bottom:14px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Subtotal (pre-tax)</div>
            <div style="font-size:1.6rem;font-weight:700;" id="res-subtotal">$0.00</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Sales Tax</div>
            <div style="font-size:1.6rem;font-weight:700;color:#6366f1;" id="res-tax">$0.00</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Tip Amount</div>
            <div style="font-size:1.6rem;font-weight:700;color:#10b981;" id="res-tip">$0.00</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Total Bill</div>
            <div style="font-size:1.6rem;font-weight:700;" id="res-total">$0.00</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Per Person</div>
            <div style="font-size:1.6rem;font-weight:700;" id="res-per-person">$0.00</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:14px;text-align:center;">
            <div style="font-size:0.8rem;color:var(--muted);">Tip Per Person</div>
            <div style="font-size:1.6rem;font-weight:700;color:#10b981;" id="res-tip-per-person">$0.00</div>
          </div>
        </div>
        <p id="tip-status" style="font-size:0.8rem;color:var(--muted);margin-top:10px;min-height:1.2em;"></p>
        <div style="display:flex;gap:10px;min-width:0;">
          <button id="btn-copy" class="btn-ghost btn-sm">Copy</button>
          <button id="btn-print" class="btn-ghost btn-sm">Print</button>
          <button id="btn-reset" class="btn-ghost btn-sm">Clear</button>
        </div>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const status = q('#tip-status');
  const customSplitBox = q('#tip-split-custom');
  const customSplitList = q('#tip-split-custom-list');

  function toggleCustomSplit() {
    const on = q('#tip-custom-split').checked;
    customSplitBox.style.display = on ? 'grid' : 'none';
    buildCustomSplitRows();
    runAll();
  }

  function buildCustomSplitRows() {
    customSplitList.replaceChildren();
    const n = Math.max(1, Number(q('#tip-split').value) || 1);
    if (!q('#tip-custom-split').checked) return;
    for (let i = 1; i <= n; i++) {
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end;background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:8px 10px;min-width:0;';
      const name = document.createElement('label');
      name.textContent = 'Person ' + i + ' tip %';
      name.style.cssText = 'font-size:0.78rem;color:var(--muted);min-width:0;margin:0;white-space:nowrap;';
      const inp = document.createElement('input');
      inp.type = 'number';
      inp.min = '0';
      inp.max = '100';
      inp.step = '1';
      inp.value = '100'; // will be normalized to share of 100%
      inp.style.cssText = inputStyle.replace('width:100%;', 'flex:1 1 0;min-width:0;');
      inp.addEventListener('input', runAll);
      inp.addEventListener('change', runAll);
      row.appendChild(name);
      row.appendChild(inp);
      customSplitList.appendChild(row);
    }
  }

  function compute() {
    const bill = Number(q('#tip-bill').value) || 0;
    const taxRate = Number(q('#tip-tax-rate').value) || 0;
    const preTax = q('#tip-pre-tax').checked;
    const customMode = q('#tip-custom-mode').checked;
    const customAmount = Number(q('#tip-custom-amount').value) || 0;
    const percent = Number(q('#tip-percent').value) || 0;
    const split = Math.max(1, Number(q('#tip-split').value) || 1);
    const roundUp = q('#tip-round').checked;
    const customSplit = q('#tip-custom-split').checked;

    const tax = bill * (taxRate / 100);
    const subtotal = bill; // pre-tax
    const taxableBase = preTax ? subtotal : subtotal + tax;

    let tip;
    if (customMode) {
      tip = customAmount;
    } else {
      tip = taxableBase * (percent / 100);
    }

    let total = bill + tax + tip;
    if (roundUp) {
      total = Math.ceil(total);
    }

    const perPerson = total / split;
    let tipPerPerson = tip / split;
    if (roundUp) {
      // distribute rounded cents proportionally
      tipPerPerson = tip / split;
    }

    // custom tip % per person
    let perPersonDetail = null;
    if (customSplit) {
      const inputs = customSplitList.querySelectorAll('input');
      const shares = [];
      let totalShare = 0;
      inputs.forEach(inp => {
        const v = Math.max(0, Number(inp.value) || 0);
        shares.push(v);
        totalShare += v;
      });
      if (totalShare > 0) {
        const allocations = shares.map(s => tip * (s / totalShare));
        const billPerPerson = (bill + tax) / split;
        perPersonDetail = allocations.map((alloc, i) => ({
          person: i + 1,
          share: shares[i],
          tip: alloc,
          total: billPerPerson + alloc
        }));
      }
      tipPerPerson = null; // handled by detail
    }

    return {
      bill, taxRate, tax, preTax, taxableBase, customMode, customAmount, percent, tip,
      total, split, roundUp, customSplit, perPerson, tipPerPerson, perPersonDetail
    };
  }

  function render(r) {
    q('#res-subtotal').textContent = money(r.bill);
    q('#res-tax').textContent = money(r.tax);
    q('#res-tip').textContent = money(r.tip);
    q('#res-total').textContent = money(r.total);
    q('#res-per-person').textContent = money(r.perPerson);
    q('#res-tip-per-person').textContent = money(r.tipPerPerson);

    const baseLabel = r.preTax ? 'pre-tax subtotal' : 'total (incl. tax)';
    const tipBasis = r.customMode ? 'custom amount' : r.percent + '% on ' + baseLabel;
    status.style.color = 'var(--badge-text, #065f46)';
    let note = r.bill.toFixed(2) + ' bill · tax ' + money(r.tax) + ' · tip ' + money(r.tip) + ' (' + tipBasis + ') · total ' + money(r.total);
    if (r.roundUp) note += ' (rounded up)';
    note += ' · per person: ' + money(r.perPerson) + (r.split > 1 ? ' (split ' + r.split + ' ways)' : '');
    status.textContent = note;
  }

  function runAll() {
    render(compute());
  }

  const inputs = container.querySelectorAll('input');
  inputs.forEach(inp => {
    inp.addEventListener('input', runAll);
    inp.addEventListener('change', runAll);
  });

  q('#tip-custom-mode').addEventListener('change', () => {
    q('#tip-percent').disabled = q('#tip-custom-mode').checked;
    runAll();
  });
  q('#tip-custom-split').addEventListener('change', toggleCustomSplit);
  q('#tip-split').addEventListener('change', () => {
    buildCustomSplitRows();
    runAll();
  });

  container.querySelectorAll('.quick-tip').forEach(btn => {
    btn.addEventListener('click', () => {
      q('#tip-custom-mode').checked = false;
      q('#tip-percent').disabled = false;
      q('#tip-percent').value = btn.dataset.val;
      runAll();
    });
  });

  q('#btn-copy').addEventListener('click', () => {
    const r = compute();
    let txt = 'Tip: ' + q('#res-tip').textContent + ' | Tax: ' + q('#res-tax').textContent + ' | Total: ' + q('#res-total').textContent + ' | Per Person: ' + q('#res-per-person').textContent;
    if (r.perPersonDetail) {
      txt += ' | Per-person tips: ' + r.perPersonDetail.map(p => 'P' + p.person + ' ' + money(p.tip)).join(', ');
    }
    navigator.clipboard.writeText(txt).then(() => {
      status.style.color = 'var(--badge-text, #065f46)';
      status.textContent = 'Result copied to clipboard.';
    });
  });

  q('#btn-print').addEventListener('click', () => {
    window.print();
  });

  q('#btn-reset').addEventListener('click', () => {
    q('#tip-bill').value = '0';
    q('#tip-tax-rate').value = '0';
    q('#tip-pre-tax').checked = false;
    q('#tip-custom-mode').checked = false;
    q('#tip-percent').disabled = false;
    q('#tip-percent').value = '18';
    q('#tip-custom-amount').value = '0';
    q('#tip-round').checked = false;
    q('#tip-split').value = '1';
    q('#tip-custom-split').checked = false;
    buildCustomSplitRows();
    runAll();
    status.textContent = '';
  });

  // init
  q('#tip-percent').disabled = false;
  buildCustomSplitRows();
  runAll();
}
