/*
 * GST Calculator (India) — 100% client-side.
 * Calculate CGST/SGST (intra-state) or IGST (inter-state) on goods/services.
 * Modes: Inclusive GST (recover base + tax from total), Exclusive GST (add tax to base),
 * Reverse GST (recover pre-GST base from total paid). Standard slabs 0/5/12/18/28% + custom.
 * No uploads, no sign-up, everything runs locally in your browser.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const btnStyle = 'padding:8px 14px;border:1px solid var(--border-outer);border-radius:8px;background:var(--surface);color:var(--text);font-size:0.84rem;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;';
const slabOptions = [0, 5, 12, 18, 28];
const STATE_OPTIONS = [
  { label: 'Same state (Intra-state) — CGST + SGST', value: 'intra' },
  { label: 'Different state (Inter-state) — IGST', value: 'inter' },
];
const MODE_OPTIONS = [
  { label: 'Exclusive GST (add tax to base)', value: 'exclusive' },
  { label: 'Inclusive GST (extract tax from total)', value: 'inclusive' },
  { label: 'Reverse GST (recover base from total paid)', value: 'reverse' },
];

function fmtINR(n) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number.isFinite(n) ? n : 0);
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;">GST Calculator for India — inclusive/exclusive/reverse GST modes, CGST+SGST (intra-state) or IGST (inter-state) breakdown, standard slabs 0/5/12/18/28% plus custom rate — 100% local, no uploads.</p>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="3" x2="8" y2="7"/><line x1="12" y1="3" x2="12" y2="7"/><line x1="16" y1="3" x2="16" y2="7"/><line x1="8" y1="17" x2="8" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/><line x1="16" y1="17" x2="16" y2="21"/></svg>
            GST Parameters
          </h3>
          <button id="gst-reset" type="button" style="${btnStyle}">Reset</button>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label for="gst-mode" style="font-size:0.82rem;color:var(--muted);display:block;">Calculation Mode</label>
            <select id="gst-mode" style="${selectStyle}">
              ${MODE_OPTIONS.map((m) => `<option value="${m.value}">${m.label}</option>`).join('')}
            </select>
          </div>
          <div>
            <label for="gst-amount" style="font-size:0.82rem;color:var(--muted);display:block;">Amount (₹)</label>
            <input id="gst-amount" type="number" min="0" step="0.01" value="10000" style="${inputStyle}" />
          </div>
          <div>
            <label for="gst-rate" style="font-size:0.82rem;color:var(--muted);display:block;">GST Rate (%)</label>
            <select id="gst-rate" style="${selectStyle}">
              ${slabOptions.map((r) => `<option value="${r}">${r}%</option>`).join('')}
              <option value="custom">Custom…</option>
            </select>
          </div>
          <div>
            <label for="gst-custom-rate" style="font-size:0.82rem;color:var(--muted);display:block;">Custom Rate (%)</label>
            <input id="gst-custom-rate" type="number" min="0" max="100" step="0.1" value="18" style="${inputStyle}" disabled />
          </div>
          <div>
            <label for="gst-state" style="font-size:0.82rem;color:var(--muted);display:block;">Supply Type</label>
            <select id="gst-state" style="${selectStyle}">
              ${STATE_OPTIONS.map((s) => `<option value="${s.value}">${s.label}</option>`).join('')}
            </select>
          </div>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;">GST Result</h3>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button id="gst-copy" type="button" style="${btnStyle}">Copy Summary</button>
            <button id="gst-csv" type="button" style="${btnStyle}">Export CSV</button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;margin-bottom:14px;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;color:var(--muted);">Base Amount</div>
            <div id="gst-res-base" style="font-size:1.3rem;font-weight:700;color:#3b82f6;">₹0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;color:var(--muted);">Total GST</div>
            <div id="gst-res-gst" style="font-size:1.3rem;font-weight:700;color:#10b981;">₹0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;color:var(--muted);">Total Amount</div>
            <div id="gst-res-total" style="font-size:1.3rem;font-weight:700;color:#10b981;">₹0</div>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;min-width:0;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;color:var(--muted);">CGST</div>
            <div id="gst-res-cgst" style="font-size:1.2rem;font-weight:700;color:#6366f1;">₹0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;color:var(--muted);">SGST</div>
            <div id="gst-res-sgst" style="font-size:1.2rem;font-weight:700;color:#6366f1;">₹0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;padding:12px;">
            <div style="font-size:0.78rem;color:var(--muted);">IGST</div>
            <div id="gst-res-igst" style="font-size:1.2rem;font-weight:700;color:#6366f1;">₹0</div>
          </div>
        </div>

        <div id="gst-breakdown" style="margin-top:12px;min-width:0;"></div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <h3 style="margin:0;font-size:1.05rem;">GST Slab Guide</h3>
        </div>
        <div style="overflow-x:auto;max-width:100%;">
          <table style="width:100%;border-collapse:collapse;font-size:0.84rem;min-width:420px;">
            <thead>
              <tr style="border-bottom:1px solid var(--border);text-align:left;color:var(--muted);">
                <th style="padding:7px 6px;">GST Rate</th>
                <th style="padding:7px 6px;">CGST (Intra)</th>
                <th style="padding:7px 6px;">SGST (Intra)</th>
                <th style="padding:7px 6px;">IGST (Inter)</th>
                <th style="padding:7px 6px;">Common Goods/Services</th>
              </tr>
            </thead>
            <tbody id="gst-slab-table"></tbody>
          </table>
        </div>
      </section>
    </div>
  `;

  const elMode = container.querySelector('#gst-mode');
  const elAmount = container.querySelector('#gst-amount');
  const elRate = container.querySelector('#gst-rate');
  const elCustomRate = container.querySelector('#gst-custom-rate');
  const elState = container.querySelector('#gst-state');
  const elBase = container.querySelector('#gst-res-base');
  const elGST = container.querySelector('#gst-res-gst');
  const elTotal = container.querySelector('#gst-res-total');
  const elCgst = container.querySelector('#gst-res-cgst');
  const elSgst = container.querySelector('#gst-res-sgst');
  const elIgst = container.querySelector('#gst-res-igst');
  const elBreakdown = container.querySelector('#gst-breakdown');
  const btnCopy = container.querySelector('#gst-copy');
  const btnCsv = container.querySelector('#gst-csv');
  const btnReset = container.querySelector('#gst-reset');
  const elSlab = container.querySelector('#gst-slab-table');

  let lastSummary = '';
  let history = [];

  elRate.addEventListener('change', () => {
    const disabled = elRate.value === 'custom';
    elCustomRate.disabled = !disabled;
    if (!disabled) elCustomRate.value = '18';
    calculate();
  });

  function getRate() {
    if (elRate.value === 'custom') return Math.max(0, Math.min(100, Number(elCustomRate.value) || 18));
    return Number(elRate.value) || 0;
  }

  function calculate() {
    const amount = Math.max(0, Number(elAmount.value) || 0);
    const rate = getRate() / 100;
    const inter = elState.value === 'inter';
    const mode = elMode.value;

    let base = 0;
    let gst = 0;
    let total = 0;
    let cgst = 0;
    let sgst = 0;
    let igst = 0;

    if (mode === 'exclusive') {
      base = amount;
      gst = base * rate;
      total = base + gst;
    } else if (mode === 'inclusive') {
      total = amount;
      base = total / (1 + rate);
      gst = total - base;
    } else {
      total = amount;
      base = total / (1 + rate);
      gst = total - base;
    }

    if (inter) {
      igst = gst;
    } else {
      cgst = gst / 2;
      sgst = gst / 2;
    }

    elBase.textContent = fmtINR(base);
    elGST.textContent = fmtINR(gst);
    elTotal.textContent = fmtINR(total);
    elCgst.textContent = fmtINR(cgst);
    elSgst.textContent = fmtINR(sgst);
    elIgst.textContent = fmtINR(igst);

    const ratePct = (rate * 100).toFixed(2);
    const modeLabel = MODE_OPTIONS.find((m) => m.value === mode).label;
    const stateLabel = STATE_OPTIONS.find((s) => s.value === elState.value).label;
    elBreakdown.innerHTML = `
      <div style="font-size:0.82rem;color:var(--muted);margin-bottom:6px;">
        <strong>${modeLabel}</strong> · ${ratePct}% · ${stateLabel}
      </div>
      <div style="font-size:0.84rem;color:var(--text);line-height:1.5;">
        Base amount: ${fmtINR(base)}<br>
        ${inter ? 'IGST: ' + fmtINR(igst) : 'CGST: ' + fmtINR(cgst) + '  ·  SGST: ' + fmtINR(sgst)}<br>
        <strong>Total: ${fmtINR(total)}</strong>
      </div>
    `;

    lastSummary = `GST (${modeLabel}, ${ratePct}%, ${stateLabel}): Base ${fmtINR(base)} | GST ${fmtINR(gst)} | Total ${fmtINR(total)}`;
    history.push({ mode, rate: ratePct, state: elState.value, base, gst, total, ts: Date.now() });
    if (history.length > 50) history.shift();
  }

  [elMode, elAmount, elRate, elCustomRate, elState].forEach((el) => {
    el.addEventListener('input', calculate);
    el.addEventListener('change', calculate);
  });

  const slabGuide = [
    { rate: '0%', cgst: '0%', sgst: '0%', igst: '0%', goods: 'Fresh milk, eggs, bread, unbranded flour, salt, newspapers' },
    { rate: '5%', cgst: '2.5%', sgst: '2.5%', igst: '5%', goods: 'Packaged food, tea, coal, kerosene, apparel under ₹1000' },
    { rate: '12%', cgst: '6%', sgst: '6%', igst: '12%', goods: 'Butter, ghee, cheese, dry fruits, mobile phones, umbrellas' },
    { rate: '18%', cgst: '9%', sgst: '9%', igst: '18%', goods: 'Capital goods, industrial parts, pasta, cornflakes, printers' },
    { rate: '28%', cgst: '14%', sgst: '14%', igst: '28%', goods: 'Cars, motorcycles, cement, AC, tobacco, luxury items' },
  ];
  elSlab.innerHTML = slabGuide.map((s) => `
    <tr style="border-bottom:1px solid var(--border-outer);">
      <td style="padding:7px 6px;font-weight:600;">${s.rate}</td>
      <td style="padding:7px 6px;">${s.cgst}</td>
      <td style="padding:7px 6px;">${s.sgst}</td>
      <td style="padding:7px 6px;">${s.igst}</td>
      <td style="padding:7px 6px;color:var(--muted);">${s.goods}</td>
    </tr>
  `).join('');

  btnCopy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(lastSummary);
      btnCopy.textContent = 'Copied!';
      setTimeout(() => { btnCopy.textContent = 'Copy Summary'; }, 1500);
    } catch {
      btnCopy.textContent = 'Copy Failed';
      setTimeout(() => { btnCopy.textContent = 'Copy Summary'; }, 1500);
    }
  });

  btnCsv.addEventListener('click', () => {
    try {
      const header = 'Mode,Rate,State,Base,GST,Total\n';
      const body = history.map((h) => `${h.mode},${h.rate},${h.state},${h.base.toFixed(2)},${h.gst.toFixed(2)},${h.total.toFixed(2)}`).join('\n');
      const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
      if (typeof URL.createObjectURL !== 'function') return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'gst-calculator-history.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch {}
  });

  btnReset.addEventListener('click', () => {
    elMode.value = 'exclusive';
    elAmount.value = '10000';
    elRate.value = '18';
    elCustomRate.value = '18';
    elCustomRate.disabled = false;
    elState.value = 'intra';
    calculate();
  });

  calculate();
}
