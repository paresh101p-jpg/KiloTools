/*
 * Minecraft Server Connection Helper — 100% client-side.
 * Validate and format Minecraft server addresses, save favorites locally.
 * Browsers cannot ping game ports directly, so live status is not checked.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .msv{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .msv *{box-sizing:border-box}
      .msv h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .msv .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .msv .pill{display:inline-block;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .msv .notice{background:#fef3c7;border:1px solid #f59e0b;border-radius:10px;padding:10px 14px;margin-bottom:14px;font-size:.9rem;color:#92400e}
      .msv .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .msv .row{display:flex;flex-wrap:wrap;gap:10px}
      .msv .field{flex:1 1 200px;min-width:0}
      .msv label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .msv input[type=\"text\"],.msv input[type=\"number\"],.msv select{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .msv input:focus,.msv select:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .msv .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .msv button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .msv .primary{background:#2563eb;color:#fff}.msv .primary:hover{background:#1d4ed8}
      .msv .secondary{background:#e5e7eb;color:#1f2937}.msv .secondary:hover{background:#d1d5db}
      .msv .ghost{background:#fff;color:#b91c1c;border:1px solid #fecaca}
      .msv button:disabled{opacity:.55;cursor:not-allowed}
      .msv .meta{font-size:.86rem;color:#4b5563;margin-top:8px;word-break:break-word}
      .msv .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .msv .status.show{display:block}.msv .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .msv .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .msv .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-top:12px}
      .msv .resultrow{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0}
      .msv .resultrow:last-child{border-bottom:none}
      .msv .resultlabel{color:#6b7280;font-size:.9rem}
      .msv .resultvalue{font-weight:700;color:#111827;word-break:break-all}
      .msv .fav{display:flex;align-items:center;justify-content:space-between;padding:8px 10px;border:1px solid #e5e7eb;border-radius:8px;background:#fff;margin-bottom:6px}
      .msv .fav .addr{font-weight:700;color:#111827}
      .msv .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      @media (max-width:640px){.msv h2{font-size:1.35rem}.msv .card{padding:12px}}
    </style>
    <div class=\"msv\">
      <span class=\"pill\">100% Private · Runs in your browser</span>
      <h2>Minecraft Server Status</h2>
      <p class=\"sub\">Save and format Minecraft server addresses. Browsers cannot ping game ports directly, so live status isn't checked client-side — add servers manually and connect with one click.</p>

      <div class=\"notice\"><strong>Privacy note:</strong> Tools Maya never contacts game servers. Server status is recorded by you, not fetched live.</div>

      <div class=\"card\">
        <div class=\"row\">
          <div class=\"field\"><label for=\"msvAddr\">Server address</label><input id=\"msvAddr\" type=\"text\" placeholder=\"play.example.com\" /></div>
          <div class=\"field\"><label for=\"msvPort\">Port</label><input id=\"msvPort\" type=\"number\" min=\"1\" max=\"65535\" value=\"25565\" /></div>
          <div class=\"field\" style=\"flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end\"><label style=\"visibility:hidden\">x</label><button id=\"msvAdd\" class=\"primary\">Add server</button></div>
        </div>
        <div id=\"msvStatus\" class=\"status\" role=\"status\" aria-live=\"polite\"></div>
      </div>

      <div class=\"card result\" id=\"msvResult\" style=\"display:none\">
        <div class=\"resultrow\"><span class=\"resultlabel\">Address</span><span class=\"resultvalue\" id=\"msvOutAddr\">—</span></div>
        <div class=\"resultrow\"><span class=\"resultlabel\">Port</span><span class=\"resultvalue\" id=\"msvOutPort\">—</span></div>
        <div class=\"resultrow\"><span class=\"resultlabel\">Direct connect</span><span class=\"resultvalue\" id=\"msvOutConnect\">—</span></div>
      </div>

      <div class=\"card\">
        <div style=\"font-weight:700;margin-bottom:8px\">Saved servers (localStorage only)</div>
        <div id=\"msvFavs\"></div>
        <div class=\"meta\">Favorites are stored only in your browser. Clearing site data removes them.</div>
      </div>

      <div class=\"small\">Default Minecraft port is 25565. Direct connect works with compatible launchers that support the minecraft:// URI scheme.</div>
    </div>
  `;

  const addrInput = document.getElementById('msvAddr');
  const portInput = document.getElementById('msvPort');
  const btnAdd = document.getElementById('msvAdd');
  const status = document.getElementById('msvStatus');
  const result = document.getElementById('msvResult');
  const outAddr = document.getElementById('msvOutAddr');
  const outPort = document.getElementById('msvOutPort');
  const outConnect = document.getElementById('msvOutConnect');
  const favs = document.getElementById('msvFavs');

  function setStatus(msg, kind) {
    status.textContent = msg || '';
    status.className = 'status show ' + (kind || 'info');
  }
  function clearStatus() {
    status.textContent = '';
    status.className = 'status';
  }
  function loadFavs() {
    try { return JSON.parse(localStorage.getItem('msv_favs') || '[]'); } catch (e) { return []; }
  }
  function saveFavs(list) {
    try { localStorage.setItem('msv_favs', JSON.stringify(list)); } catch (e) {}
    renderFavs(list);
  }
  function renderFavs(list) {
    favs.innerHTML = '';
    if (list.length === 0) {
      favs.innerHTML = '<div class=\"meta\">No saved servers yet.</div>';
      return;
    }
    list.forEach(function(f, i) {
      const el = document.createElement('div');
      el.className = 'fav';
      el.innerHTML = '<span class=\"addr\">' + escapeHtml(f.addr) + ':' + f.port + '</span>' +
        '<button class=\"ghost\" data-i=\"' + i + '\">Remove</button>';
      el.querySelector('button').addEventListener('click', function() {
        list.splice(i, 1);
        saveFavs(list);
      });
      favs.appendChild(el);
    });
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>\"]/g, function(c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;' }[c];
    });
  }
  function add() {
    const addr = addrInput.value.trim();
    const port = Math.max(1, Math.min(65535, parseInt(portInput.value, 10) || 25565));
    if (!addr) {
      setStatus('Enter a server address.', 'info');
      return;
    }
    const list = loadFavs();
    if (list.some(function(f) { return f.addr.toLowerCase() === addr.toLowerCase() && f.port === port; })) {
      setStatus('Server already saved.', 'info');
      return;
    }
    list.push({ addr: addr, port: port });
    saveFavs(list);
    outAddr.textContent = addr;
    outPort.textContent = port;
    outConnect.textContent = addr + ':' + port;
    result.style.display = 'block';
    addrInput.value = '';
    setStatus('Server saved.', 'ok');
  }

  btnAdd.addEventListener('click', add);
  addrInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') add(); });
  portInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') add(); });

  renderFavs(loadFavs());
}
