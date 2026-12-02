export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;">
        <label style="font-size:0.84rem;">Home Price ($)
          <input id="m-price" type="number" value="400000" min="10000" step="5000" style="width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);" />
        </label>
        <label style="font-size:0.84rem;">Down Payment ($)
          <input id="m-down" type="number" value="80000" min="0" step="1000" style="width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);" />
        </label>
        <label style="font-size:0.84rem;">Interest Rate (%)
          <input id="m-rate" type="number" value="6.5" min="0.1" max="20" step="0.1" style="width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);" />
        </label>
        <label style="font-size:0.84rem;">Loan Term
          <select id="m-term" style="width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);">
            <option value="30" selected>30 Years</option>
            <option value="20">20 Years</option>
            <option value="15">15 Years</option>
            <option value="10">10 Years</option>
          </select>
        </label>
        <label style="font-size:0.84rem;">Property Tax ($/yr)
          <input id="m-tax" type="number" value="4800" min="0" step="100" style="width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);" />
        </label>
        <label style="font-size:0.84rem;">Home Insurance ($/yr)
          <input id="m-ins" type="number" value="1500" min="0" step="100" style="width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);" />
        </label>
        <label style="font-size:0.84rem;">HOA Fee ($/mo)
          <input id="m-hoa" type="number" value="150" min="0" step="25" style="width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);" />
        </label>
        <label style="font-size:0.84rem;">Extra Monthly ($/mo)
          <input id="m-extra" type="number" value="0" min="0" step="50" style="width:100%;padding:9px;margin-top:4px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);" />
        </label>
      </div>
      <div id="m-out" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;"></div>
    </div>
  `;

  const fmt = (n) => '$' + Math.round(n).toLocaleString('en-US');

  const calc = () => {
    const price = Math.max(0, Number(container.querySelector('#m-price').value));
    const down = Math.max(0, Number(container.querySelector('#m-down').value));
    const principal = Math.max(0, price - down);
    const r = Math.max(0.0001, Number(container.querySelector('#m-rate').value)) / 100 / 12;
    const n = Number(container.querySelector('#m-term').value) * 12;
    const taxMo = Math.max(0, Number(container.querySelector('#m-tax').value)) / 12;
    const insMo = Math.max(0, Number(container.querySelector('#m-ins').value)) / 12;
    const hoaMo = Math.max(0, Number(container.querySelector('#m-hoa').value));
    const extra = Math.max(0, Number(container.querySelector('#m-extra').value));

    const pi = principal > 0 ? (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : 0;
    const totalMo = pi + taxMo + insMo + hoaMo;

    let bal = principal, monthsWithExtra = 0, totalIntExtra = 0;
    while (bal > 0.01 && monthsWithExtra < n) {
      const interest = bal * r;
      totalIntExtra += interest;
      const pay = Math.min(bal + interest, pi + extra);
      bal -= pay - interest;
      monthsWithExtra++;
    }
    const baseTotalInt = pi * n - principal;
    const intSaved = Math.max(0, baseTotalInt - totalIntExtra);
    const monthsSaved = Math.max(0, n - monthsWithExtra);

    const cardStyle = 'padding:12px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);';
    container.querySelector('#m-out').innerHTML = `
      <div style="${cardStyle}"><small>Total Monthly</small><br/><strong style="font-size:1.25rem;">${fmt(totalMo)}/mo</strong></div>
      <div style="${cardStyle}"><small>Principal &amp; Interest</small><br/><strong>${fmt(pi)}/mo</strong></div>
      <div style="${cardStyle}"><small>Tax + Ins + HOA</small><br/><strong>${fmt(taxMo + insMo + hoaMo)}/mo</strong></div>
      <div style="${cardStyle}"><small>Interest Saved (Extra)</small><br/><strong>${fmt(intSaved)} (${monthsSaved} mo faster)</strong></div>
    `;
  };

  container.querySelectorAll('input, select').forEach((el) => el.addEventListener('input', calc));
  calc();
}
