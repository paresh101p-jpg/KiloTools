/*
 * PDF Splitter & Page Extractor
 * Split PDFs by page range or extract selected pages 100% client-side.
 * Includes HD page previews, Preview modal, Skip/Unskip, Delete, and live % progress.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .ps-wrap { display: flex; flex-direction: column; gap: 14px; }
      .ps-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 14px; display: flex; flex-direction: column; gap: 12px; }
      .ps-btns { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
      .ps-btn { padding: 9px 14px; border-radius: 10px; border: 1px solid #cbd5e1; background: #f8fafc; font: inherit; font-size: .85rem; font-weight: 700; cursor: pointer; }
      .ps-btn.primary { background: #0f172a; color: #fff; border-color: #0f172a; }
      .ps-btn:disabled { opacity: .5; cursor: not-allowed; }
      .ps-row { display: flex; gap: 10px; flex-wrap: wrap; align-items: flex-end; }
      .ps-field { display: flex; flex-direction: column; gap: 4px; flex: 1 1 200px; }
      .ps-field label { font-size: .8rem; font-weight: 700; color: #334155; }
      .ps-field input, .ps-field select { padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 10px; font: inherit; background: #fff; }
      .ps-prog { display: none; width: 100%; background: #e2e8f0; border-radius: 999px; height: 8px; overflow: hidden; }
      .ps-prog.show { display: block; }
      .ps-prog i { display: block; height: 100%; width: 0%; background: #10b981; transition: width .15s; }
      .ps-status { font-size: .84rem; color: #475569; min-height: 18px; }
      .ps-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 12px; }
      .ps-pcard { background: #fff; border: 1.5px solid #cbd5e1; border-radius: 12px; padding: 10px; display: flex; flex-direction: column; gap: 8px; }
      .ps-pcard.skipped { opacity: .48; border-style: dashed; }
      .ps-pcard canvas { width: 100%; height: auto; border-radius: 8px; border: 1px solid #e2e8f0; background: #f8fafc; }
      .ps-pmeta { font-size: .78rem; font-weight: 700; color: #334155; display: flex; justify-content: space-between; }
      .ps-pact { display: flex; gap: 4px; flex-wrap: wrap; }
      .ps-pact button { flex: 1; padding: 5px 6px; font-size: .74rem; border-radius: 7px; border: 1px solid #cbd5e1; background: #f8fafc; cursor: pointer; font-weight: 600; }
      .ps-modal { position: fixed; inset: 0; background: rgba(15,23,42,.75); display: none; align-items: center; justify-content: center; z-index: 9999; padding: 16px; }
      .ps-modal.show { display: flex; }
      .ps-mbox { background: #fff; border-radius: 14px; padding: 14px; max-width: 92vw; max-height: 90vh; display: flex; flex-direction: column; gap: 10px; overflow: auto; }
      .ps-mbox canvas { max-width: 100%; height: auto; border: 1px solid #e2e8f0; border-radius: 8px; }
    </style>
    <div class="ps-wrap">
      <div class="ps-card">
        <div class="ps-btns">
          <button type="button" class="ps-btn primary" id="psPick">Choose PDF File</button>
          <button type="button" class="ps-btn" id="psClear" style="display:none;color:#b91c1c;border-color:#fecaca;background:#fef2f2">✕ Clear</button>
          <input type="file" id="psFile" accept="application/pdf,.pdf" style="display:none" />
        </div>
        <div class="ps-row" id="psControls" style="display:none">
          <div class="ps-field">
            <label for="psRange">Page Range (optional, e.g. 1-3, 5, 7-9)</label>
            <input type="text" id="psRange" placeholder="Leave blank to use selected cards below" />
          </div>
          <button type="button" class="ps-btn primary" id="psExtract">Download Extracted PDF</button>
        </div>
        <div class="ps-prog" id="psProg"><i id="psBar"></i></div>
        <div class="ps-status" id="psStatus">Choose a PDF file to preview pages and extract/split locally.</div>
      </div>
      <div class="ps-grid" id="psGrid"></div>
    </div>
    <div class="ps-modal" id="psModal">
      <div class="ps-mbox">
        <div class="ps-btns" style="justify-content:space-between">
          <strong id="psMTitle">Page Preview</strong>
          <button type="button" class="ps-btn" id="psMClose">Close</button>
        </div>
        <canvas id="psMCanvas"></canvas>
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  let pdfBytes = null;
  let pdfDoc = null;
  let pages = [];

  function setProgress(pct, msg) {
    $('psProg').classList.toggle('show', pct !== null);
    if (pct !== null) $('psBar').style.width = `${pct}%`;
    if (msg !== undefined) $('psStatus').textContent = msg;
  }

  async function ensureLibs() {
    if (!window.pdfjsLib) {
      await new Promise((res, rej) => {
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js';
        s.onload = res; s.onerror = rej;
        document.head.appendChild(s);
      });
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
    }
    if (!window.PDFLib) {
      await new Promise((res, rej) => {
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js';
        s.onload = res; s.onerror = rej;
        document.head.appendChild(s);
      });
    }
  }

  function renderGrid() {
    const grid = $('psGrid');
    grid.innerHTML = '';
    pages.forEach((p, idx) => {
      if (p.deleted) return;
      const card = document.createElement('div');
      card.className = `ps-pcard ${p.skipped ? 'skipped' : ''}`;
      const cv = document.createElement('canvas');
      cv.width = p.thumb.width;
      cv.height = p.thumb.height;
      cv.getContext('2d').drawImage(p.thumb, 0, 0);
      card.appendChild(cv);

      const meta = document.createElement('div');
      meta.className = 'ps-pmeta';
      meta.textContent = `Page ${p.pageNo}`;
      card.appendChild(meta);

      const act = document.createElement('div');
      act.className = 'ps-pact';
      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.textContent = 'Preview';
      prevBtn.onclick = async () => {
        $('psMTitle').textContent = `Page ${p.pageNo} (HD)`;
        $('psModal').classList.add('show');
        const page = await pdfDoc.getPage(p.pageNo);
        const vp = page.getViewport({ scale: 2.0 });
        const mc = $('psMCanvas');
        mc.width = vp.width; mc.height = vp.height;
        await page.render({ canvasContext: mc.getContext('2d'), viewport: vp }).promise;
      };

      const skipBtn = document.createElement('button');
      skipBtn.type = 'button';
      skipBtn.textContent = p.skipped ? 'Unskip' : 'Skip';
      skipBtn.onclick = () => { p.skipped = !p.skipped; renderGrid(); };

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.textContent = 'Delete';
      delBtn.style.color = '#b91c1c';
      delBtn.onclick = () => { p.deleted = true; renderGrid(); };

      act.append(prevBtn, skipBtn, delBtn);
      card.appendChild(act);
      grid.appendChild(card);
    });
  }

  $('psMClose').onclick = () => $('psModal').classList.remove('show');
  $('psPick').onclick = () => $('psFile').click();

  $('psFile').onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setProgress(10, 'Loading PDF libraries… 10%');
    try {
      await ensureLibs();
      pdfBytes = new Uint8Array(await file.arrayBuffer());
      pdfDoc = await window.pdfjsLib.getDocument({ data: pdfBytes.slice() }).promise;
      pages = [];
      for (let i = 1; i <= pdfDoc.numPages; i++) {
        setProgress(Math.round((i / pdfDoc.numPages) * 90), `Rendering page ${i} of ${pdfDoc.numPages}…`);
        const page = await pdfDoc.getPage(i);
        const vp = page.getViewport({ scale: 0.6 });
        const c = document.createElement('canvas');
        c.width = vp.width; c.height = vp.height;
        await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
        pages.push({ pageNo: i, thumb: c, skipped: false, deleted: false });
      }
      $('psControls').style.display = '';
      $('psClear').style.display = '';
      setProgress(100, `Ready — ${pdfDoc.numPages} pages loaded.`);
      renderGrid();
    } catch (err) {
      setProgress(null, 'Error loading PDF: ' + (err.message || err));
    }
  };

  $('psClear').onclick = () => {
    pdfBytes = null; pdfDoc = null; pages = [];
    $('psFile').value = '';
    $('psRange').value = '';
    $('psControls').style.display = 'none';
    $('psClear').style.display = 'none';
    $('psGrid').innerHTML = '';
    setProgress(null, 'Cleared.');
  };

  function parseRange(str, max) {
    const set = new Set();
    str.split(',').map((s) => s.trim()).filter(Boolean).forEach((part) => {
      if (part.includes('-')) {
        const [a, b] = part.split('-').map((n) => parseInt(n, 10));
        if (a >= 1 && b >= a) for (let i = a; i <= Math.min(b, max); i++) set.add(i);
      } else {
        const n = parseInt(part, 10);
        if (n >= 1 && n <= max) set.add(n);
      }
    });
    return [...set].sort((a, b) => a - b);
  }

  $('psExtract').onclick = async () => {
    if (!pdfBytes || !pdfDoc) return;
    const rangeStr = $('psRange').value.trim();
    const targetPages = rangeStr
      ? parseRange(rangeStr, pdfDoc.numPages)
      : pages.filter((p) => !p.deleted && !p.skipped).map((p) => p.pageNo);
    if (!targetPages.length) { setProgress(null, 'No pages selected to extract.'); return; }

    $('psExtract').disabled = true;
    setProgress(25, 'Extracting pages… 25%');
    try {
      const src = await window.PDFLib.PDFDocument.load(pdfBytes);
      const out = await window.PDFLib.PDFDocument.create();
      const copied = await out.copyPages(src, targetPages.map((n) => n - 1));
      copied.forEach((p) => out.addPage(p));
      setProgress(85, 'Saving PDF… 85%');
      const bytes = await out.save();
      setProgress(100, `Done — extracted ${targetPages.length} page(s)!`);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
      a.download = `extracted-${targetPages.length}-pages.pdf`;
      a.click();
    } catch (err) {
      setProgress(null, 'Failed to extract: ' + (err.message || err));
    } finally {
      $('psExtract').disabled = false;
    }
  };
}
