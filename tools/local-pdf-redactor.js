export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;max-width:720px;">
      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
        <input id="red-file" type="file" accept="image/*" class="btn-ghost" />
        <select id="red-color" class="btn-ghost">
          <option value="#000000">Black Redaction</option>
          <option value="#ffffff">Whiteout</option>
        </select>
        <button id="red-undo" class="btn-ghost" disabled>Undo</button>
        <button id="red-clear" class="btn-ghost" disabled>Clear All</button>
      </div>
      <p style="font-size:0.85rem;color:var(--muted);">Drag on the document below to draw redaction boxes over SSN, bank numbers, or addresses. 100% local in your browser.</p>
      <div style="overflow:auto;border:1px solid var(--border-outer);border-radius:10px;background:#fff;max-height:480px;">
        <canvas id="red-canvas" style="display:block;max-width:100%;cursor:crosshair;touch-action:none;"></canvas>
      </div>
      <div>
        <button id="red-dl" class="btn-primary" disabled>Download Redacted Document (PNG)</button>
      </div>
    </div>
  `;

  const canvas = container.querySelector('#red-canvas');
  const ctx = canvas.getContext('2d');
  const undoBtn = container.querySelector('#red-undo');
  const clearBtn = container.querySelector('#red-clear');
  const dlBtn = container.querySelector('#red-dl');

  let baseImg = null;
  let boxes = [];
  let drawing = false;
  let startX = 0, startY = 0;

  const redraw = (previewBox = null) => {
    if (!baseImg) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(baseImg, 0, 0, canvas.width, canvas.height);
    for (const b of boxes) {
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x, b.y, b.w, b.h);
    }
    if (previewBox) {
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(previewBox.x, previewBox.y, previewBox.w, previewBox.h);
    }
    undoBtn.disabled = boxes.length === 0;
    clearBtn.disabled = boxes.length === 0;
  };

  const getPos = (e) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height)
    };
  };

  canvas.addEventListener('pointerdown', (e) => {
    if (!baseImg) return;
    drawing = true;
    const p = getPos(e);
    startX = p.x; startY = p.y;
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!drawing) return;
    const p = getPos(e);
    redraw({ x: startX, y: startY, w: p.x - startX, h: p.y - startY });
  });

  canvas.addEventListener('pointerup', (e) => {
    if (!drawing) return;
    drawing = false;
    const p = getPos(e);
    const w = p.x - startX, h = p.y - startY;
    if (Math.abs(w) > 4 && Math.abs(h) > 4) {
      boxes.push({ x: startX, y: startY, w, h, color: container.querySelector('#red-color').value });
    }
    redraw();
  });

  container.querySelector('#red-file').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        baseImg = img; boxes = [];
        canvas.width = img.width; canvas.height = img.height;
        dlBtn.disabled = false;
        redraw();
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

  undoBtn.addEventListener('click', () => { boxes.pop(); redraw(); });
  clearBtn.addEventListener('click', () => { boxes = []; redraw(); });
  dlBtn.addEventListener('click', () => {
    const a = document.createElement('a');
    a.download = 'redacted-document.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  });
}
