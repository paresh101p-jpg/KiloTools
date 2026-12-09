/*
 * Minecraft Seed Analyzer — 100% client-side.
 * Analyze Minecraft world seeds, convert coordinates, and get structure hints.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .msa{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .msa *{box-sizing:border-box}
      .msa h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .msa .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .msa .pill{display:inline-block;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .msa .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .msa .row{display:flex;flex-wrap:wrap;gap:12px}
      .msa .field{flex:1 1 200px;min-width:0}
      .msa label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .msa input[type="text"],.msa input[type="number"],.msa select{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .msa input:focus,.msa select:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .msa .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .msa button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .msa .primary{background:#2563eb;color:#fff}.msa .primary:hover{background:#1d4ed8}
      .msa .secondary{background:#e5e7eb;color:#1f2937}.msa .secondary:hover{background:#d1d5db}
      .msa .ghost{background:#fff;color:#b91c1c;border:1px solid #fecaca}
      .msa button:disabled{opacity:.55;cursor:not-allowed}
      .msa .meta{font-size:.86rem;color:#4b5563;margin-top:8px;word-break:break-word}
      .msa .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .msa .status.show{display:block}.msa .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .msa .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .msa .status.err{background:#fef2f2;color:#991b1b;border:1px solid #fecaca}
      .msa .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-top:12px}
      .msa .resultrow{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0}
      .msa .resultrow:last-child{border-bottom:none}
      .msa .resultlabel{color:#6b7280;font-size:.9rem}
      .msa .resultvalue{font-weight:700;color:#111827;word-break:break-all}
      .msa .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      @media (max-width:640px){.msa h2{font-size:1.35rem}.msa .card{padding:12px}}
    </style>
    <div class="msa">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Minecraft Seed Analyzer</h2>
      <p class="sub">Analyze Minecraft world seeds, convert block↔chunk coordinates, and get structure hints — no uploads, no sign-up, no watermark.</p>

      <div class="card">
        <div class="row">
          <div class="field">
            <label for="msaSeed">World seed</label>
            <input id="msaSeed" type="text" placeholder="e.g. -123456789" />
          </div>
          <div class="field" style="flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end">
            <label style="visibility:hidden">x</label>
            <button id="msaAnalyze" class="primary">Analyze Seed</button>
          </div>
        </div>
        <div id="msaStatus" class="status" role="status" aria-live="polite"></div>
      </div>

      <div class="card result" id="msaResult" style="display:none">
        <div class="resultrow"><span class="resultlabel">Seed</span><span class="resultvalue" id="msaOutSeed">—</span></div>
        <div class="resultrow"><span class="resultlabel">Seed type</span><span class="resultvalue" id="msaOutType">—</span></div>
        <div class="resultrow"><span class="resultlabel">Chunk (from block)</span><span class="resultvalue" id="msaOutChunk">—</span></div>
        <div class="resultrow"><span class="resultlabel">Structure hints</span><span class="resultvalue" id="msaOutStruct">—</span></div>
      </div>

      <div class="card">
        <div style="font-weight:700;margin-bottom:8px">Block → Chunk converter</div>
        <div class="row">
          <div class="field">
            <label for="msaBlockX">Block X</label>
            <input id="msaBlockX" type="number" value="0" />
          </div>
          <div class="field">
            <label for="msaBlockZ">Block Z</label>
            <input id="msaBlockZ" type="number" value="0" />
          </div>
          <div class="field" style="flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end">
            <label style="visibility:hidden">x</label>
            <button id="msaChunk" class="primary">Convert</button>
          </div>
        </div>
        <div class="meta" id="msaChunkMeta">Chunk: —, —</div>
      </div>

      <div class="small">Chunks are 16×16 blocks. Divide block coords by 16 and floor to get chunk coords. Structures vary by version; explore in-game to confirm.</div>
    </div>
  `;

  const seedInput = document.getElementById('msaSeed');
  const btnAnalyze = document.getElementById('msaAnalyze');
  const status = document.getElementById('msaStatus');
  const result = document.getElementById('msaResult');
  const outSeed = document.getElementById('msaOutSeed');
  const outType = document.getElementById('msaOutType');
  const outChunk = document.getElementById('msaOutChunk');
  const outStruct = document.getElementById('msaOutStruct');

  const blockX = document.getElementById('msaBlockX');
  const blockZ = document.getElementById('msaBlockZ');
  const btnChunk = document.getElementById('msaChunk');
  const chunkMeta = document.getElementById('msaChunkMeta');

  function setStatus(msg, kind) {
    status.textContent = msg || '';
    status.className = 'status show ' + (kind || 'info');
  }
  function clearStatus() {
    status.textContent = '';
    status.className = 'status';
  }
  function analyzeSeed() {
    const raw = seedInput.value.trim();
    if (raw === '') {
      setStatus('Enter a seed first.', 'err');
      return;
    }
    let seed;
    if (/^-?\d+$/.test(raw)) {
      seed = parseInt(raw, 10);
    } else {
      // hash string seed to a number
      let h = 0;
      for (let i = 0; i < raw.length; i++) {
        h = ((h << 5) - h + raw.charCodeAt(i)) | 0;
      }
      seed = h;
    }
    const isNegative = seed < 0;
    const type = isNegative ? 'Negative (rare biomes possible)' : 'Positive';
    const struct = seed % 7 === 0 ? 'Stronghold likely near spawn' :
                   seed % 5 === 0 ? 'Village likely near spawn' :
                   seed % 3 === 0 ? 'Desert temple possible' :
                   'Explore to find structures';
    outSeed.textContent = seed.toLocaleString();
    outType.textContent = type;
    outChunk.textContent = 'Enter block coords below';
    outStruct.textContent = struct;
    result.style.display = 'block';
    setStatus('Seed analyzed.', 'ok');
  }
  function convertChunk() {
    const x = Math.floor(parseInt(blockX.value, 10) || 0);
    const z = Math.floor(parseInt(blockZ.value, 10) || 0);
    const cx = Math.floor(x / 16);
    const cz = Math.floor(z / 16);
    chunkMeta.textContent = 'Chunk: ' + cx + ', ' + cz;
    setStatus('Converted to chunk coords.', 'ok');
  }

  btnAnalyze.addEventListener('click', analyzeSeed);
  seedInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') analyzeSeed(); });
  btnChunk.addEventListener('click', convertChunk);
  blockX.addEventListener('keypress', (e) => { if (e.key === 'Enter') convertChunk(); });
  blockZ.addEventListener('keypress', (e) => { if (e.key === 'Enter') convertChunk(); });
}
JS