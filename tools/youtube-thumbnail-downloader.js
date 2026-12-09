/*
 * YouTube Thumbnail Downloader — 100% client-side.
 * Paste a YouTube URL, extract the video ID, preview all available thumbnail
 * qualities (maxres, high, medium, standard, default) and download the one you
 * want. Nothing is uploaded, no API key, no sign-up.
 * DOM APIs / textContent only; no innerHTML with user input.
 */

const QUALITIES = [
  { key: 'maxresdefault', label: 'Max Resolution (1280x720)', note: 'Best quality, not available on every video' },
  { key: 'hqdefault', label: 'High Quality (480x360)', note: 'Available on most videos' },
  { key: 'mqdefault', label: 'Medium Quality (320x180)', note: 'Smaller file size' },
  { key: 'sddefault', label: 'Standard Definition (640x480)', note: 'Fallback when maxres is missing' },
  { key: 'default', label: 'Default (120x90)', note: 'Smallest thumbnail' }
];

function escHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function extractVideoId(url) {
  const u = String(url || '').trim();
  if (!u) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/)([A-Za-z0-9_-]{11})/,
    /youtube\.com\/watch\?.*v=([A-Za-z0-9_-]{11})/
  ];
  for (const re of patterns) {
    const m = u.match(re);
    if (m) return m[1];
  }
  return null;
}

function thumbnailUrl(videoId, quality) {
  return `https://img.youtube.com/vi/${escHtml(videoId)}/${quality}.jpg`;
}

function copyText(text, btn) {
  const old = btn.textContent;
  try {
    navigator.clipboard.writeText(text).then(() => {
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = old; }, 900);
    }).catch(() => {});
  } catch (_) { /* fall through */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = old; }, 900);
  } catch (_) { /* clipboard blocked */ }
}

function downloadUrl(url, name) {
  try {
    const a = document.createElement('a');
    a.href = url; a.download = name; a.click();
  } catch (_) { /* download blocked */ }
}

export function mount(container) {
  const saved = localStorage.getItem('ytd:state');
  let state = { url: '', quality: 'maxresdefault', version: 1 };
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.version === 1) state = { ...state, ...parsed };
    } catch (_) { /* ignore bad saved state */ }
  }

  const qualityOpts = QUALITIES.map(q => `<option value="${escHtml(q.key)}">${escHtml(q.label)}</option>`).join('');

  container.innerHTML = `
    <style>
      .ytd-wrap{display:grid;gap:14px;width:100%;min-width:0}
      .ytd-card{background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;box-sizing:border-box}
      .ytd-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;min-width:0}
      .ytd-col{flex:1 1 200px;min-width:0}
      label{font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;}
      input,select{width:100%;min-width:0;padding:8px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;}
      select{cursor:pointer;}
      .ytd-btn{padding:8px 14px;font-size:0.86rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;min-width:0}
      .ytd-btn.primary{background:var(--accent);color:#fff;border-color:transparent}
      .ytd-btn.secondary{background:var(--bg);border-color:var(--border-outer)}
      .ytd-btn.danger{background:#fee2e2;color:#991b1b;border-color:#fecaca}
      .ytd-thumb{width:100%;max-width:480px;border:1px solid var(--border-outer);border-radius:10px;background:#0b1120;display:block;margin:10px auto 0;min-width:0}
      .ytd-empty{color:var(--muted);font-size:0.86rem;text-align:center;padding:30px 0;}
      .ytd-hint{font-size:0.78rem;color:var(--muted);margin-top:6px}
      .ytd-qual{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-top:10px;min-width:0}
      .ytd-qcard{border:1px solid var(--border-outer);border-radius:8px;padding:8px;background:var(--bg);min-width:0;cursor:pointer}
      .ytd-qcard.selected{border-color:var(--accent);background:var(--surface)}
      .ytd-qcard img{width:100%;height:auto;border-radius:4px;display:block;min-width:0}
      .ytd-qname{font-size:0.78rem;color:var(--muted);margin-top:6px;min-width:0}
      .ytd-qname b{color:var(--text);display:block;font-size:0.82rem}
      .ytd-link{font-family:ui-monospace,monospace;font-size:0.8rem;word-break:break-all;background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;padding:8px 10px;min-width:0}
      @media (max-width:480px){.ytd-card{padding:12px}}
    </style>
    <div class="ytd-wrap">
      <section class="ytd-card">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;line-height:1.55;">
          <strong>YouTube Thumbnail Downloader</strong> — paste any YouTube video URL and download its thumbnail
          in every available quality. No API key, no sign-up, nothing uploads.
        </p>
      </section>

      <section class="ytd-card">
        <div class="ytd-row">
          <div class="ytd-col">
            <label>YouTube video URL</label>
            <input id="ytd-url" type="text" value="${escHtml(state.url)}" placeholder="https://www.youtube.com/watch?v=..." />
          </div>
          <div class="ytd-col" style="min-width:120px;">
            <label>Quality</label>
            <select id="ytd-quality">${qualityOpts}</select>
          </div>
        </div>
        <div class="ytd-row" style="margin-top:10px;">
          <button id="ytd-fetch" class="ytd-btn primary">Fetch thumbnails</button>
          <button id="ytd-clear" class="ytd-btn danger">Clear</button>
        </div>
        <p class="ytd-hint">Supports youtube.com/watch, youtu.be, youtube.com/embed and youtube.com/v links.</p>
      </section>

      <section class="ytd-card">
        <div id="ytd-preview-out" style="display:none;min-width:0;">
          <img id="ytd-thumb" class="ytd-thumb" alt="YouTube thumbnail" />
          <div class="ytd-row" style="margin-top:10px;">
            <button id="ytd-copy" class="ytd-btn secondary">Copy link</button>
            <button id="ytd-download" class="ytd-btn primary">Download image</button>
          </div>
          <p id="ytd-url-out" class="ytd-link" style="margin-top:10px;word-break:break-all;"></p>
          <p class="ytd-hint">The thumbnail is served directly from YouTube's image servers.</p>
        </div>
        <div id="ytd-empty" class="ytd-empty">Paste a YouTube URL and tap Fetch thumbnails.</div>
      </section>

      <section class="ytd-card">
        <p style="margin:0 0 8px;color:var(--muted);font-size:0.86rem;">All qualities for this video:</p>
        <div id="ytd-qualities" class="ytd-qual"></div>
      </section>

      <section style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.82rem;line-height:1.5;">
          <strong>Privacy:</strong> 100% client-side. The video ID is read from your input and thumbnails load
          directly from YouTube — nothing is uploaded or stored on a server.
        </p>
      </section>
    </div>`;

  const q = (s) => container.querySelector(s);
  const urlIn = q('#ytd-url');
  const qualitySel = q('#ytd-quality');
  const fetchBtn = q('#ytd-fetch');
  const clearBtn = q('#ytd-clear');
  const previewOut = q('#ytd-preview-out');
  const emptyOut = q('#ytd-empty');
  const thumbImg = q('#ytd-thumb');
  const copyBtn = q('#ytd-copy');
  const downloadBtn = q('#ytd-download');
  const urlOut = q('#ytd-url-out');
  const qualContainer = q('#ytd-qualities');

  urlIn.value = state.url;
  qualitySel.value = state.quality;

  const saveState = () => {
    localStorage.setItem('ytd:state', JSON.stringify({ url: urlIn.value, quality: qualitySel.value, version: 1 }));
  };

  const renderQualities = (videoId) => {
    qualContainer.innerHTML = '';
    QUALITIES.forEach((qa) => {
      const card = document.createElement('div');
      card.className = 'ytd-qcard' + (qa.key === qualitySel.value ? ' selected' : '');
      const img = document.createElement('img');
      img.src = thumbnailUrl(videoId, qa.key);
      img.alt = qa.label;
      img.loading = 'lazy';
      img.onerror = () => { img.style.display = 'none'; };
      card.appendChild(img);
      const name = document.createElement('div');
      name.className = 'ytd-qname';
      name.innerHTML = '<b>' + escHtml(qa.label) + '</b>' + escHtml(qa.note);
      card.appendChild(name);
      card.onclick = () => {
        qualitySel.value = qa.key;
        saveState();
        applyQuality(videoId);
        QUALITIES.forEach(() => {}); // refresh handled by applyQuality
        Array.from(qualContainer.children).forEach((c) => c.classList.remove('selected'));
        card.classList.add('selected');
      };
      qualContainer.appendChild(card);
    });
  };

  const applyQuality = (videoId) => {
    const qa = qualitySel.value;
    thumbImg.src = thumbnailUrl(videoId, qa);
    thumbImg.alt = 'YouTube thumbnail ' + qa;
    const url = thumbnailUrl(videoId, qa);
    urlOut.textContent = url;
    downloadBtn.onclick = () => downloadUrl(url, 'youtube-thumbnail-' + qa + '.jpg');
    copyBtn.onclick = () => copyText(url, copyBtn);
  };

  const fetchThumbnails = () => {
    const vid = extractVideoId(urlIn.value);
    if (!vid) {
      previewOut.style.display = 'none';
      emptyOut.style.display = '';
      return;
    }
    emptyOut.style.display = 'none';
    previewOut.style.display = '';
    thumbImg.src = thumbnailUrl(vid, qualitySel.value);
    thumbImg.alt = 'YouTube thumbnail';
    applyQuality(vid);
    renderQualities(vid);
    saveState();
  };

  const clearAll = () => {
    urlIn.value = '';
    previewOut.style.display = 'none';
    emptyOut.style.display = '';
    saveState();
  };

  fetchBtn.onclick = () => { fetchThumbnails(); };
  urlIn.addEventListener('input', () => { saveState(); });
  qualitySel.addEventListener('change', () => { saveState(); });
  clearBtn.onclick = clearAll;
}
