export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:12px;max-width:480px;">
      <label>Enter Imperial Fraction or Inches (e.g. 3/8, 1 1/2, 0.25):
        <input id="frac-in" type="text" value="3/8" style="width:100%;padding:10px;margin-top:6px;border:1px solid var(--border);border-radius:6px;background:var(--bg);color:var(--text);" />
      </label>
      <div id="frac-out" style="padding:12px;border:1px solid var(--border);border-radius:6px;font-family:monospace;"></div>
    </div>
  `;

  const calc = () => {
    const raw = container.querySelector('#frac-in').value.trim();
    let inches = NaN;
    if (/^\d+\s+\d+\/\d+$/.test(raw)) {
      const [whole, frac] = raw.split(/\s+/);
      const [n, d] = frac.split('/').map(Number);
      inches = Number(whole) + n / d;
    } else if (/^\d+\/\d+$/.test(raw)) {
      const [n, d] = raw.split('/').map(Number);
      inches = n / d;
    } else {
      inches = Number(raw);
    }

    const out = container.querySelector('#frac-out');
    if (!Number.isFinite(inches)) {
      out.textContent = 'Enter a valid fraction (e.g. 3/8 or 1 1/2) or decimal.';
      return;
    }
    out.innerHTML = `Decimal: <strong>${inches.toFixed(4)} in</strong><br/>Millimeters: <strong>${(inches * 25.4).toFixed(2)} mm</strong>`;
  };

  container.querySelector('#frac-in').addEventListener('input', calc);
  calc();
}
