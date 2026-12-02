export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;max-width:520px;">
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        ${['1/16', '1/8', '1/4', '3/8', '1/2', '3/4'].map((p) => `<button class="btn-ghost btn-sm frac-preset" data-val="${p}">${p}"</button>`).join('')}
      </div>
      <label style="font-size:0.88rem;">Enter Fraction, Decimal Inches, or MM (e.g. <code>3/8</code>, <code>1 1/2</code>, <code>12.7mm</code>):
        <input id="frac-in" type="text" value="3/8" style="width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);" />
      </label>
      <div id="frac-out" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;"></div>
    </div>
  `;

  const toNearest16 = (val) => {
    const whole = Math.floor(val);
    const rem = Math.round((val - whole) * 16);
    if (rem === 0) return `${whole}"`;
    if (rem === 16) return `${whole + 1}"`;
    const gcd = (a, b) => (b ? gcd(b, a % b) : a);
    const g = gcd(rem, 16);
    return `${whole ? whole + ' ' : ''}${rem / g}/${16 / g}"`;
  };

  const calc = () => {
    const raw = container.querySelector('#frac-in').value.trim().toLowerCase();
    let inches = NaN;
    if (raw.endsWith('mm')) {
      inches = parseFloat(raw) / 25.4;
    } else if (/^\d+\s+\d+\/\d+$/.test(raw)) {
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
      out.innerHTML = '<p style="color:var(--muted);">Enter a valid fraction, decimal, or mm value.</p>';
      return;
    }
    const cardStyle = 'padding:10px;border:1px solid var(--border-outer);border-radius:8px;font-family:monospace;';
    out.innerHTML = `
      <div style="${cardStyle}"><small>Decimal Inches</small><br/><strong>${inches.toFixed(4)} in</strong></div>
      <div style="${cardStyle}"><small>Millimeters</small><br/><strong>${(inches * 25.4).toFixed(2)} mm</strong></div>
      <div style="${cardStyle}"><small>Centimeters</small><br/><strong>${(inches * 2.54).toFixed(3)} cm</strong></div>
      <div style="${cardStyle}"><small>Nearest 1/16"</small><br/><strong>${toNearest16(inches)}</strong></div>
    `;
  };

  container.querySelectorAll('.frac-preset').forEach((btn) => {
    btn.addEventListener('click', () => {
      container.querySelector('#frac-in').value = btn.dataset.val;
      calc();
    });
  });
  container.querySelector('#frac-in').addEventListener('input', calc);
  calc();
}
