export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;max-width:640px;">
      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
        <input id="pp-file" type="file" accept="image/*" class="btn-ghost" />
        <label style="font-size:0.85rem;display:flex;align-items:center;gap:6px;">
          <input id="pp-guide" type="checkbox" checked /> Show US Head Guide
        </label>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;">
        <label style="font-size:0.85rem;">Zoom: <input id="pp-zoom" type="range" min="0.5" max="2.5" step="0.05" value="1" style="width:100%" /></label>
        <label style="font-size:0.85rem;">Move X: <input id="pp-x" type="range" min="-200" max="200" value="0" style="width:100%" /></label>
        <label style="font-size:0.85rem;">Move Y: <input id="pp-y" type="range" min="-200" max="200" value="0" style="width:100%" /></label>
      </div>
      <div style="position:relative;width:300px;height:300px;border:1px solid var(--border-outer);border-radius:10px;overflow:hidden;background:#ffffff;">
        <canvas id="pp-canvas" width="600" height="600" style="width:300px;height:300px;display:block;"></canvas>
        <div id="pp-overlay" style="position:absolute;inset:0;pointer-events:none;border:2px dashed rgba(16,185,129,0.7);border-radius:50%;margin:42px 58px 54px;"></div>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <button id="pp-download" class="btn-primary" disabled>Download 2x2 Photo (600x600 JPG)</button>
      </div>
    </div>
  `;

  const canvas = container.querySelector('#pp-canvas');
  const ctx = canvas.getContext('2d');
  const overlay = container.querySelector('#pp-overlay');
  const dlBtn = container.querySelector('#pp-download');
  let img = null;

  const draw = () => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 600, 600);
    if (!img) return;
    const zoom = Number(container.querySelector('#pp-zoom').value);
    const ox = Number(container.querySelector('#pp-x').value);
    const oy = Number(container.querySelector('#pp-y').value);
    const scale = Math.max(600 / img.width, 600 / img.height) * zoom;
    const w = img.width * scale;
    const h = img.height * scale;
    ctx.drawImage(img, (600 - w) / 2 + ox, (600 - h) / 2 + oy, w, h);
  };

  container.querySelector('#pp-file').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      img = new Image();
      img.onload = () => {
        dlBtn.disabled = false;
        draw();
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

  container.querySelector('#pp-guide').addEventListener('change', (e) => {
    overlay.style.display = e.target.checked ? 'block' : 'none';
  });

  ['#pp-zoom', '#pp-x', '#pp-y'].forEach((sel) => {
    container.querySelector(sel).addEventListener('input', draw);
  });

  dlBtn.addEventListener('click', () => {
    const a = document.createElement('a');
    a.download = 'us-passport-photo-2x2.jpg';
    a.href = canvas.toDataURL('image/jpeg', 0.95);
    a.click();
  });

  draw();
}
