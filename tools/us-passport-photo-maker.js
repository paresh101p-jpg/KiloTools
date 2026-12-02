export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;max-width:640px;">
      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
        <input id="pp-file" type="file" accept="image/*" class="btn-ghost" />
        <select id="pp-preset" class="btn-ghost">
          <option value="600x600">US Passport / Visa (2x2 in - 600x600)</option>
          <option value="413x531">India / EU Passport (35x45mm)</option>
        </select>
        <label style="font-size:0.85rem;display:flex;align-items:center;gap:6px;">
          <input id="pp-guide" type="checkbox" checked /> Head Guide
        </label>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;">
        <label style="font-size:0.82rem;">Zoom <input id="pp-zoom" type="range" min="0.5" max="2.5" step="0.05" value="1" style="width:100%" /></label>
        <label style="font-size:0.82rem;">Move X <input id="pp-x" type="range" min="-200" max="200" value="0" style="width:100%" /></label>
        <label style="font-size:0.82rem;">Move Y <input id="pp-y" type="range" min="-200" max="200" value="0" style="width:100%" /></label>
        <label style="font-size:0.82rem;">Brightness <input id="pp-bright" type="range" min="80" max="130" value="100" style="width:100%" /></label>
      </div>
      <div style="position:relative;width:280px;height:280px;border:1px solid var(--border-outer);border-radius:10px;overflow:hidden;background:#ffffff;">
        <canvas id="pp-canvas" width="600" height="600" style="width:100%;height:100%;object-fit:contain;display:block;"></canvas>
        <div id="pp-overlay" style="position:absolute;inset:0;pointer-events:none;border:2px dashed rgba(16,185,129,0.75);border-radius:50%;margin:40px 56px 52px;"></div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <button id="pp-download" class="btn-primary" disabled>Download Single Photo (JPG)</button>
        <button id="pp-sheet" class="btn-ghost" disabled>Download 4x6 Print Sheet (4 Photos)</button>
      </div>
    </div>
  `;

  const canvas = container.querySelector('#pp-canvas');
  const ctx = canvas.getContext('2d');
  const overlay = container.querySelector('#pp-overlay');
  const dlBtn = container.querySelector('#pp-download');
  const sheetBtn = container.querySelector('#pp-sheet');
  let img = null;

  const draw = () => {
    const [cw, ch] = container.querySelector('#pp-preset').value.split('x').map(Number);
    canvas.width = cw;
    canvas.height = ch;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cw, ch);
    if (!img) return;
    const zoom = Number(container.querySelector('#pp-zoom').value);
    const ox = Number(container.querySelector('#pp-x').value);
    const oy = Number(container.querySelector('#pp-y').value);
    const bright = Number(container.querySelector('#pp-bright').value);
    const scale = Math.max(cw / img.width, ch / img.height) * zoom;
    const w = img.width * scale;
    const h = img.height * scale;
    ctx.filter = `brightness(${bright}%)`;
    ctx.drawImage(img, (cw - w) / 2 + ox, (ch - h) / 2 + oy, w, h);
    ctx.filter = 'none';
  };

  container.querySelector('#pp-file').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      img = new Image();
      img.onload = () => { dlBtn.disabled = false; sheetBtn.disabled = false; draw(); };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

  container.querySelector('#pp-guide').addEventListener('change', (e) => {
    overlay.style.display = e.target.checked ? 'block' : 'none';
  });

  ['#pp-preset', '#pp-zoom', '#pp-x', '#pp-y', '#pp-bright'].forEach((s) => {
    container.querySelector(s).addEventListener('input', draw);
  });

  dlBtn.addEventListener('click', () => {
    const a = document.createElement('a');
    a.download = 'passport-photo.jpg';
    a.href = canvas.toDataURL('image/jpeg', 0.95);
    a.click();
  });

  sheetBtn.addEventListener('click', () => {
    const sheet = document.createElement('canvas');
    sheet.width = 1800;
    sheet.height = 1200;
    const sctx = sheet.getContext('2d');
    sctx.fillStyle = '#ffffff';
    sctx.fillRect(0, 0, 1800, 1200);
    [[250, 20], [950, 20], [250, 610], [950, 610]].forEach(([x, y]) => {
      sctx.drawImage(canvas, x, y, 560, 560);
    });
    const a = document.createElement('a');
    a.download = 'passport-4x6-sheet.jpg';
    a.href = sheet.toDataURL('image/jpeg', 0.95);
    a.click();
  });

  draw();
}
