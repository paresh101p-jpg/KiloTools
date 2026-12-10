/*
 * Pokemon GO CP Calculator — 100% client-side.
 * Calculate CP and HP from base stats, IVs, and level using the official formula.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  // CPM table for levels 1-51 (including half levels)
  const CPM = {
    1:0.0939999967813492,1.5:0.135137431323528,2:0.166397869586945,2.5:0.192650913238525,
    3:0.215732470154762,3.5:0.236572655026622,4:0.255720049142838,4.5:0.273530378937721,
    5:0.290249884128571,5.5:0.306057378649712,6:0.321087598800659,6.5:0.335445031523705,
    7:0.349212676286697,7.5:0.362457737326622,8:0.375235587358475,8.5:0.387592411085168,
    9:0.399567276239395,9.5:0.411193549517251,10:0.422500014305115,10.5:0.432926413410414,
    11:0.443107545375824,11.5:0.453059953871985,12:0.46279838681221,12.5:0.472336078062653,
    13:0.481684952974319,13.5:0.490855810232461,14:0.499858438968658,14.5:0.508701756596565,
    15:0.517393946647644,15.5:0.525942511856556,16:0.534354329109192,16.5:0.542635761201382,
    17:0.550792694091797,17.5:0.558830599300563,18:0.566754519939423,18.5:0.574569147080183,
    19:0.582278907299042,19.5:0.589887911919504,20:0.597400009632111,20.5:0.604817814648151,
    21:0.61215728521347,21.5:0.61940411105752,22:0.626567125320435,22.5:0.633644536137581,
    23:0.6406529545784,23.5:0.647576426148414,24:0.654435634613037,24.5:0.661214806154229,
    25:0.667934000492096,25.5:0.67457753717902,26:0.681164920330048,26.5:0.687680648639674,
    27:0.694143652915955,27.5:0.700538673381824,28:0.706884205341339,28.5:0.713164996355623,
    29:0.719399094581604,29.5:0.725571552986145,30:0.731700003147125,30.5:0.734741017222405,
    31:0.737769484519958,31.5:0.740785579737136,32:0.743789434432983,32.5:0.746781208702482,
    33:0.749761044979095,33.5:0.752729105305821,34:0.75568550825119,34.5:0.758630370209851,
    35:0.761563837528229,35.5:0.764486065255226,36:0.767397165298462,36.5:0.77029727397159,
    37:0.773186504840851,37.5:0.776064945942412,38:0.778932750225067,38.5:0.781790064808426,
    39:0.784636974334717,39.5:0.787473608513275,40:0.790300011634827,40.5:0.792803950958808,
    41:0.795300006866455,41.5:0.797800015060388,42:0.800300002098083,42.5:0.802799995217031,
    43:0.805299997329711,43.5:0.807800005877419,44:0.81029999256134,44.5:0.812799985780264,
    45:0.815299987792968,45.5:0.817799989794686,46:0.820299983024597,46.5:0.822799984431109,
    47:0.825299978256225,47.5:0.827799980228615,48:0.830299973487854,48.5:0.832799975420115,
    49:0.835299968719482,49.5:0.837799970743985,50:0.840299964904785,50.5:0.842799965013419,
    51:0.845299959182739
  };

  function getCPM(level){ return CPM[level] || null; }

  container.innerHTML = `
    <style>
      .pgc{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .pgc *{box-sizing:border-box}
      .pgc h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .pgc .sub{margin:0 0 16px;color:#4b5563;line-height:1.5}
      .pgc .pill{display:inline-block;background:#fef3c7;color:#92400e;border:1px solid #fcd34d;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .pgc .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .pgc .row{display:flex;flex-wrap:wrap;gap:12px}
      .pgc .field{flex:1 1 160px;min-width:0}
      .pgc label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .pgc input[type="number"],.pgc select{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .pgc input:focus,.pgc select:focus{outline:2px solid #eab308;outline-offset:1px;border-color:#eab308}
      .pgc .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .pgc button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .pgc .primary{background:#eab308;color:#422006}.pgc .primary:hover{background:#ca8a04}
      .pgc .ghost{background:#fff;color:#b91c1c;border:1px solid #fecaca}
      .pgc .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .pgc .status.show{display:block}.pgc .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .pgc .status.err{background:#fef2f2;color:#991b1b;border:1px solid #fecaca}
      .pgc .grid2{display:grid;grid-template-columns:1fr 1fr;gap:14px}
      .pgc .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px}
      .pgc .result h3{margin:0 0 10px;font-size:1rem;color:#111827}
      .pgc .stat{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0;font-size:.95rem;gap:10px}
      .pgc .stat:last-child{border-bottom:none}
      .pgc .k{color:#6b7280;font-weight:600}
      .pgc .v{font-weight:800;color:#111827;font-variant-numeric:tabular-nums;text-align:right}
      .pgc .big{font-size:1.35rem;color:#a16207}
      .pgc .note{font-size:.84rem;color:#4b5563;line-height:1.6;margin-top:10px;background:#fffbeb;border:1px solid #fde68a;padding:10px 12px;border-radius:10px}
      .pgc .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      @media (max-width:800px){.pgc .grid2{grid-template-columns:1fr}}
      @media (max-width:640px){.pgc h2{font-size:1.35rem}.pgc .card{padding:12px}}
    </style>
    <div class="pgc">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Pokémon GO CP Calculator</h2>
      <p class="sub">Calculate Pokémon GO CP and HP from base stats, IVs, and Pokémon level using the official CP formula. No uploads, no sign-up.</p>

      <div class="card">
        <div class="row">
          <div class="field"><label for="pgcBaseAtk">Base Attack</label><input id="pgcBaseAtk" type="number" min="1" value="250" step="1" /></div>
          <div class="field"><label for="pgcBaseDef">Base Defense</label><input id="pgcBaseDef" type="number" min="1" value="200" step="1" /></div>
          <div class="field"><label for="pgcBaseSta">Base Stamina (HP)</label><input id="pgcBaseSta" type="number" min="1" value="200" step="1" /></div>
        </div>
        <div class="row" style="margin-top:10px">
          <div class="field"><label for="pgcIvAtk">Attack IV (0-15)</label><input id="pgcIvAtk" type="number" min="0" max="15" value="15" step="1" /></div>
          <div class="field"><label for="pgcIvDef">Defense IV (0-15)</label><input id="pgcIvDef" type="number" min="0" max="15" value="15" step="1" /></div>
          <div class="field"><label for="pgcIvSta">Stamina IV (0-15)</label><input id="pgcIvSta" type="number" min="0" max="15" value="15" step="1" /></div>
          <div class="field"><label for="pgcLevel">Pokémon Level (1-51)</label><input id="pgcLevel" type="number" min="1" max="51" value="40" step="0.5" /></div>
        </div>
        <div class="btns">
          <button id="pgcCalc" class="primary">Calculate CP</button>
          <button id="pgcMax" class="ghost" type="button">Set Perfect IVs</button>
        </div>
        <div id="pgcStatus" class="status" role="status" aria-live="polite"></div>
      </div>

      <div class="grid2">
        <div class="result">
          <h3>⚡ Result</h3>
          <div class="stat"><span class="k">Combat Power (CP)</span><span class="v big" id="pgcOutCp">—</span></div>
          <div class="stat"><span class="k">HP</span><span class="v big" id="pgcOutHp">—</span></div>
          <div class="stat"><span class="k">Level CPM</span><span class="v" id="pgcOutCpm">—</span></div>
          <div class="stat"><span class="k">IV Total</span><span class="v" id="pgcOutIv">—</span></div>
        </div>
        <div class="result">
          <h3>📌 Details</h3>
          <div class="stat"><span class="k">IV %</span><span class="v" id="pgcOutIvPct">—</span></div>
          <div class="stat"><span class="k">Attack (Base+IV)</span><span class="v" id="pgcOutAtk">—</span></div>
          <div class="stat"><span class="k">Defense (Base+IV)</span><span class="v" id="pgcOutDef">—</span></div>
          <div class="stat"><span class="k">Stamina (Base+IV)</span><span class="v" id="pgcOutSta">—</span></div>
          <div class="note" id="pgcNote">Enter base stats and IVs to calculate CP.</div>
        </div>
      </div>
      <div class="small">Formula: CP = floor((BaseAtk+AtkIV) × sqrt(BaseDef+DefIV) × sqrt(BaseSta+StaIV) × CPM² / 10), minimum 10. HP = floor((BaseSta+StaIV) × CPM), minimum 10. CPM is based on Pokémon level.</div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  const baseAtk = $('pgcBaseAtk'), baseDef = $('pgcBaseDef'), baseSta = $('pgcBaseSta');
  const ivAtk = $('pgcIvAtk'), ivDef = $('pgcIvDef'), ivSta = $('pgcIvSta'), levelIn = $('pgcLevel');
  const status = $('pgcStatus');
  const outCp = $('pgcOutCp'), outHp = $('pgcOutHp'), outCpm = $('pgcOutCpm'), outIv = $('pgcOutIv');
  const outIvPct = $('pgcOutIvPct'), outAtk = $('pgcOutAtk'), outDef = $('pgcOutDef'), outSta = $('pgcOutSta'), note = $('pgcNote');

  function showStatus(msg, kind){ status.textContent=msg; status.className='status show '+(kind||'ok'); }
  function clearStatus(){ status.textContent=''; status.className='status'; }
  function r(n,d){ const p=Math.pow(10,d); return Math.round(n*p)/p; }

  function calc(){
    clearStatus();
    const ba=+baseAtk.value, bd=+baseDef.value, bs=+baseSta.value;
    const ia=+ivAtk.value, idf=+ivDef.value, is=+ivSta.value;
    const lvl=+levelIn.value;
    const nums=[ba,bd,bs,ia,idf,is,lvl];
    if(nums.some(v=>!Number.isFinite(v))){ showStatus('Enter valid numbers in all fields.', 'err'); return; }
    if(ba<1||bd<1||bs<1){ showStatus('Base stats must be at least 1.', 'err'); return; }
    if(ia<0||ia>15||idf<0||idf>15||is<0||is>15){ showStatus('IVs must be between 0 and 15.', 'err'); return; }
    if(lvl<1||lvl>51){ showStatus('Level must be between 1 and 51.', 'err'); return; }
    const cpm = getCPM(lvl);
    if(!cpm){ showStatus('Use a valid level step (1, 1.5, 2 ... 51).', 'err'); return; }

    const atk = ba + ia;
    const def = bd + idf;
    const sta = bs + is;
    const cp = Math.max(10, Math.floor((atk * Math.sqrt(def) * Math.sqrt(sta) * cpm * cpm) / 10));
    const hp = Math.max(10, Math.floor(sta * cpm));
    const ivTotal = ia + idf + is;
    const ivPct = (ivTotal / 45) * 100;

    outCp.textContent = String(cp);
    outHp.textContent = String(hp);
    outCpm.textContent = String(r(cpm, 6));
    outIv.textContent = ivTotal + ' / 45';
    outIvPct.textContent = r(ivPct,2).toFixed(2) + '%';
    outAtk.textContent = String(atk);
    outDef.textContent = String(def);
    outSta.textContent = String(sta);
    note.textContent = `Level ${lvl} CP is ${cp} with ${hp} HP (IV ${ivTotal}/45 = ${r(ivPct,1).toFixed(1)}%). Change level/IVs to compare power-ups.`;
    showStatus(`Calculated CP: ${cp} | HP: ${hp}`, 'ok');
  }

  container.querySelector('#pgcCalc').addEventListener('click', calc);
  container.querySelector('#pgcMax').addEventListener('click', () => { ivAtk.value=15; ivDef.value=15; ivSta.value=15; calc(); });
  [baseAtk,baseDef,baseSta,ivAtk,ivDef,ivSta,levelIn].forEach(el=>el.addEventListener('input', calc));
  calc();
}
