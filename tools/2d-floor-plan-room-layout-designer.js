export function mount(root) {
  root.textContent = '';

  const state = {
    unit: 'ft',
    gridSize: 20,
    items: [
      { id: 1, type: 'room', label: 'Living Room', x: 40, y: 40, w: 180, h: 140, color: '#1e3a5f' },
      { id: 2, type: 'room', label: 'Bedroom', x: 220, y: 40, w: 140, h: 140, color: '#1e3a4c' },
      { id: 3, type: 'furniture', label: 'Sofa', x: 60, y: 70, w: 80, h: 36, color: '#38bdf8' },
      { id: 4, type: 'door', label: 'Door', x: 180, y: 174, w: 36, h: 12, color: '#f59e0b' }
    ],
    selectedId: 1,
    nextId: 5,
    drag: null
  };

  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:flex;flex-direction:column;gap:14px;font-family:system-ui,-apple-system,sans-serif;color:#f8fafc;';

  // Toolbar
  const toolbar = document.createElement('div');
  toolbar.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:#0f172a;padding:12px;border-radius:10px;border:1px solid #334155;';

  const mkBtn = (text, bg = '#1e293b', fg = '#f8fafc') => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    b.style.cssText = `padding:8px 12px;border-radius:8px;border:1px solid #334155;background:${bg};color:${fg};font-weight:600;font-size:13px;cursor:pointer;`;
    return b;
  };

  const addRoomBtn = mkBtn('+ Add Room', '#38bdf8', '#0f172a');
  const addDoorBtn = mkBtn('+ Door');
  const addWinBtn = mkBtn('+ Window');
  const addFurnBtn = mkBtn('+ Furniture');
  const unitBtn = mkBtn('Unit: ft');
  const delBtn = mkBtn('Delete Selected', '#7f1d1d', '#fecaca');
  const exportPngBtn = mkBtn('Export PNG (No Watermark)', '#10b981', '#052e16');
  const exportSvgBtn = mkBtn('Export SVG', '#6366f1', '#ffffff');

  toolbar.append(addRoomBtn, addDoorBtn, addWinBtn, addFurnBtn, unitBtn, delBtn, exportPngBtn, exportSvgBtn);

  // Progress bar
  const progWrap = document.createElement('div');
  progWrap.style.cssText = 'display:none;background:#0f172a;border:1px solid #334155;border-radius:8px;padding:8px 12px;';
  const progText = document.createElement('div');
  progText.style.cssText = 'font-size:12px;color:#38bdf8;margin-bottom:4px;';
  const progTrack = document.createElement('div');
  progTrack.style.cssText = 'height:6px;background:#1e293b;border-radius:999px;overflow:hidden;';
  const progFill = document.createElement('div');
  progFill.style.cssText = 'height:100%;width:0%;background:#38bdf8;transition:width 0.15s;';
  progTrack.appendChild(progFill);
  progWrap.append(progText, progTrack);

  // Selected item inspector
  const inspector = document.createElement('div');
  inspector.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;background:#0f172a;padding:10px 12px;border-radius:10px;border:1px solid #334155;font-size:13px;';

  const labelInput = document.createElement('input');
  labelInput.type = 'text';
  labelInput.placeholder = 'Label';
  labelInput.style.cssText = 'padding:6px 8px;border-radius:6px;border:1px solid #334155;background:#1e293b;color:#f8fafc;width:130px;';

  const wInput = document.createElement('input');
  wInput.type = 'number';
  wInput.min = '1';
  wInput.step = '0.5';
  wInput.style.cssText = 'padding:6px 8px;border-radius:6px;border:1px solid #334155;background:#1e293b;color:#f8fafc;width:75px;';

  const hInput = document.createElement('input');
  hInput.type = 'number';
  hInput.min = '1';
  hInput.step = '0.5';
  hInput.style.cssText = 'padding:6px 8px;border-radius:6px;border:1px solid #334155;background:#1e293b;color:#f8fafc;width:75px;';

  const areaBadge = document.createElement('span');
  areaBadge.style.cssText = 'margin-left:auto;color:#38bdf8;font-weight:700;';

  const lbl1 = document.createElement('span');
  lbl1.textContent = 'Name:';
  const lbl2 = document.createElement('span');
  lbl2.textContent = 'W:';
  const lbl3 = document.createElement('span');
  lbl3.textContent = 'L:';
  inspector.append(lbl1, labelInput, lbl2, wInput, lbl3, hInput, areaBadge);

  // Canvas container
  const canvasBox = document.createElement('div');
  canvasBox.style.cssText = 'overflow-x:auto;background:#0b1220;border:1px solid #334155;border-radius:10px;padding:8px;';
  const canvas = document.createElement('canvas');
  canvas.width = 760;
  canvas.height = 440;
  canvas.style.cssText = 'display:block;background:#0f172a;border-radius:6px;cursor:grab;touch-action:none;max-width:100%;';
  canvasBox.appendChild(canvas);

  wrap.append(toolbar, progWrap, inspector, canvasBox);
  root.appendChild(wrap);

  const pxPerUnit = 20;

  function updateInspector() {
    const item = state.items.find((i) => i.id === state.selectedId);
    if (item) {
      labelInput.value = item.label;
      wInput.value = (item.w / pxPerUnit).toFixed(1);
      hInput.value = (item.h / pxPerUnit).toFixed(1);
    }
    const totalSq = state.items
      .filter((i) => i.type === 'room')
      .reduce((acc, r) => acc + (r.w / pxPerUnit) * (r.h / pxPerUnit), 0);
    const unitLabel = state.unit === 'ft' ? 'sq ft' : 'sq m';
    areaBadge.textContent = `Total Room Area: ${totalSq.toFixed(1)} ${unitLabel}`;
  }

  function draw() {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Grid
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let x = 0; x <= canvas.width; x += state.gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y <= canvas.height; y += state.gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // Draw rooms first, then furniture/doors
    const ordered = [
      ...state.items.filter((i) => i.type === 'room'),
      ...state.items.filter((i) => i.type !== 'room')
    ];

    for (const item of ordered) {
      ctx.fillStyle = item.color;
      ctx.fillRect(item.x, item.y, item.w, item.h);

      ctx.strokeStyle = item.id === state.selectedId ? '#38bdf8' : '#64748b';
      ctx.lineWidth = item.id === state.selectedId ? 2.5 : 1.5;
      ctx.strokeRect(item.x, item.y, item.w, item.h);

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const dimText = item.type === 'room'
        ? `${item.label} (${(item.w / pxPerUnit).toFixed(0)}×${(item.h / pxPerUnit).toFixed(0)} ${state.unit})`
        : item.label;
      ctx.fillText(dimText, item.x + item.w / 2, item.y + item.h / 2, Math.max(20, item.w - 8));
    }
    updateInspector();
  }

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  }

  function onDown(e) {
    const pos = getPos(e);
    for (let i = state.items.length - 1; i >= 0; i--) {
      const it = state.items[i];
      if (pos.x >= it.x && pos.x <= it.x + it.w && pos.y >= it.y && pos.y <= it.y + it.h) {
        state.selectedId = it.id;
        state.drag = { id: it.id, ox: pos.x - it.x, oy: pos.y - it.y };
        draw();
        return;
      }
    }
  }

  function onMove(e) {
    if (!state.drag) return;
    e.preventDefault();
    const pos = getPos(e);
    const it = state.items.find((i) => i.id === state.drag.id);
    if (!it) return;
    const snap = (v) => Math.round(v / 10) * 10;
    it.x = Math.max(0, Math.min(canvas.width - it.w, snap(pos.x - state.drag.ox)));
    it.y = Math.max(0, Math.min(canvas.height - it.h, snap(pos.y - state.drag.oy)));
    draw();
  }

  function onUp() {
    state.drag = null;
  }

  canvas.addEventListener('mousedown', onDown);
  canvas.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);
  canvas.addEventListener('touchstart', onDown, { passive: false });
  canvas.addEventListener('touchmove', onMove, { passive: false });
  window.addEventListener('touchend', onUp);

  addRoomBtn.addEventListener('click', () => {
    const id = state.nextId++;
    state.items.push({ id, type: 'room', label: `Room ${id}`, x: 60, y: 60, w: 140, h: 120, color: '#1e3a5f' });
    state.selectedId = id;
    draw();
  });

  addDoorBtn.addEventListener('click', () => {
    const id = state.nextId++;
    state.items.push({ id, type: 'door', label: 'Door', x: 100, y: 100, w: 40, h: 12, color: '#f59e0b' });
    state.selectedId = id;
    draw();
  });

  addWinBtn.addEventListener('click', () => {
    const id = state.nextId++;
    state.items.push({ id, type: 'window', label: 'Window', x: 120, y: 40, w: 50, h: 10, color: '#38bdf8' });
    state.selectedId = id;
    draw();
  });

  addFurnBtn.addEventListener('click', () => {
    const id = state.nextId++;
    state.items.push({ id, type: 'furniture', label: 'Table', x: 140, y: 120, w: 60, h: 40, color: '#6366f1' });
    state.selectedId = id;
    draw();
  });

  unitBtn.addEventListener('click', () => {
    state.unit = state.unit === 'ft' ? 'm' : 'ft';
    unitBtn.textContent = `Unit: ${state.unit}`;
    draw();
  });

  delBtn.addEventListener('click', () => {
    if (!state.selectedId) return;
    state.items = state.items.filter((i) => i.id !== state.selectedId);
    state.selectedId = state.items[0]?.id || null;
    draw();
  });

  labelInput.addEventListener('input', () => {
    const it = state.items.find((i) => i.id === state.selectedId);
    if (it) {
      it.label = labelInput.value;
      draw();
    }
  });

  wInput.addEventListener('input', () => {
    const it = state.items.find((i) => i.id === state.selectedId);
    const val = parseFloat(wInput.value);
    if (it && val > 0) {
      it.w = Math.round(val * pxPerUnit);
      draw();
    }
  });

  hInput.addEventListener('input', () => {
    const it = state.items.find((i) => i.id === state.selectedId);
    const val = parseFloat(hInput.value);
    if (it && val > 0) {
      it.h = Math.round(val * pxPerUnit);
      draw();
    }
  });

  function runProgressExport(label, fn) {
    progWrap.style.display = 'block';
    let pct = 0;
    const timer = setInterval(() => {
      pct = Math.min(100, pct + 25);
      progText.textContent = `${label} ${pct}%`;
      progFill.style.width = `${pct}%`;
      if (pct >= 100) {
        clearInterval(timer);
        fn();
        setTimeout(() => { progWrap.style.display = 'none'; }, 800);
      }
    }, 60);
  }

  exportPngBtn.addEventListener('click', () => {
    runProgressExport('Exporting PNG...', () => {
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = 'floor-plan-toolsmaya.png';
      a.click();
    });
  });

  exportSvgBtn.addEventListener('click', () => {
    runProgressExport('Exporting SVG...', () => {
      const rects = state.items.map((it) =>
        `<rect x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" fill="${it.color}" stroke="#64748b" stroke-width="1.5"/>` +
        `<text x="${it.x + it.w / 2}" y="${it.y + it.h / 2}" fill="#f8fafc" font-size="12" font-family="sans-serif" text-anchor="middle" dominant-baseline="middle">${it.label}</text>`
      ).join('');
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${canvas.width}" height="${canvas.height}" style="background:#0f172a">${rects}</svg>`;
      const blob = new Blob([svg], { type: 'image/svg+xml' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'floor-plan-toolsmaya.svg';
      a.click();
    });
  });

  draw();
}
