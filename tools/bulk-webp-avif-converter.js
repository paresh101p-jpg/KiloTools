export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;">
      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
        <input id="img-files" type="file" accept="image/*" multiple class="btn-ghost" />
        <select id="img-format" class="btn-ghost">
          <option value="image/webp">WebP (Best for Web)</option>
          <option value="image/jpeg">JPEG</option>
          <option value="image/png">PNG</option>
        </select>
        <select id="img-maxw" class="btn-ghost">
          <option value="0">Original Width</option>
          <option value="1920">Max 1920px</option>
          <option value="1280">Max 1280px</option>
          <option value="800">Max 800px</option>
        </select>
      </div>
      <label style="font-size:0.86rem;">Quality: <strong id="img-q-val">80%</strong>
        <input id="img-q" type="range" min="10" max="100" value="80" style="width:100%" />
      </label>
      <div id="img-list" style="display:grid;gap:10px;"></div>
    </div>
  `;

  const fmtBytes = (b) => (b < 1024 ? `${b} B` : b < 1048576 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1048576).toFixed(2)} MB`);
  const escapeHtml = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let currentFiles = [];

  const processAll = () => {
    const list = container.querySelector('#img-list');
    list.innerHTML = '';
    const mime = container.querySelector('#img-format').value;
    const ext = mime.split('/')[1];
    const q = Number(container.querySelector('#img-q').value) / 100;
    const maxW = Number(container.querySelector('#img-maxw').value);

    currentFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          let w = img.width, h = img.height;
          if (maxW > 0 && w > maxW) {
            h = Math.round((h * maxW) / w);
            w = maxW;
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          canvas.getContext('2d').drawImage(img, 0, 0, w, h);
          canvas.toBlob((blob) => {
            if (!blob) return;
            const saved = Math.max(0, Math.round((1 - blob.size / file.size) * 100));
            const url = URL.createObjectURL(blob);
            const row = document.createElement('div');
            row.style.cssText = 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding:12px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);';
            row.innerHTML = `
              <div style="min-width:0;flex:1 1 200px;">
                <strong style="word-break:break-all;">${escapeHtml(file.name)}</strong><br/>
                <small style="color:var(--muted);">${fmtBytes(file.size)} &rarr; ${fmtBytes(blob.size)} (${saved}% saved)</small>
              </div>
              <a href="${url}" download="${escapeHtml(file.name.replace(/\.[^.]+$/, ''))}.${ext}" class="btn-primary" style="text-decoration:none;">Download .${ext}</a>
            `;
            list.appendChild(row);
          }, mime, q);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  };

  container.querySelector('#img-files').addEventListener('change', (e) => {
    currentFiles = Array.from(e.target.files || []);
    processAll();
  });
  container.querySelector('#img-q').addEventListener('input', (e) => {
    container.querySelector('#img-q-val').textContent = `${e.target.value}%`;
    if (currentFiles.length) processAll();
  });
  ['#img-format', '#img-maxw'].forEach((s) => {
    container.querySelector(s).addEventListener('change', () => {
      if (currentFiles.length) processAll();
    });
  });
}
