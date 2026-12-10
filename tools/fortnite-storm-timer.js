/*
 * Fortnite Storm Circle Timer — 100% client-side.
 * Countdown timer for Fortnite storm phases with a reference table.
 * Timings vary by match; user sets their own countdown.
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  const PHASES = [
    { name: 'Storm Circle 1', minutes: 3, seconds: 0, damage: '1 per sec' },
    { name: 'Storm Circle 2', minutes: 2, seconds: 30, damage: '1 per sec' },
    { name: 'Storm Circle 3', minutes: 2, seconds: 0, damage: '2 per sec' },
    { name: 'Storm Circle 4', minutes: 1, seconds: 30, damage: '2 per sec' },
    { name: 'Storm Circle 5', minutes: 1, seconds: 0, damage: '5 per sec' },
    { name: 'Storm Circle 6', minutes: 0, seconds: 45, damage: '5 per sec' },
    { name: 'Storm Circle 7 (Final)', minutes: 0, seconds: 35, damage: '10 per sec' },
  ];

  container.innerHTML = `
    <style>
      .fst{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .fst *{box-sizing:border-box}
      .fst h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .fst .sub{margin:0 0 12px;color:#4b5563;line-height:1.5}
      .fst .pill{display:inline-block;background:#fef3c7;color:#92400e;border:1px solid #fcd34d;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .fst .warn{background:#fef2f2;border:1px solid #fecaca;color:#991b1b;padding:10px 12px;border-radius:10px;font-size:.86rem;margin-bottom:14px;line-height:1.5}
      .fst .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .fst .row{display:flex;flex-wrap:wrap;gap:12px}
      .fst .field{flex:1 1 200px;min-width:0}
      .fst label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .fst input[type="number"],.fst select{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:.95rem;min-width:0;background:#fff}
      .fst input:focus,.fst select:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .fst .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .fst button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .fst .primary{background:#2563eb;color:#fff}.fst .primary:hover{background:#1d4ed8}
      .fst .secondary{background:#e5e7eb;color:#1f2937}.fst .secondary:hover{background:#d1d5db}
      .fst .success{background:#16a34a;color:#fff}.fst .success:hover{background:#15803d}
      .fst .danger{background:#dc2626;color:#fff}.fst .danger:hover{background:#b91c1c}
      .fst button:disabled{opacity:.55;cursor:not-allowed}
      .fst .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .fst .status.show{display:block}.fst .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .fst .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .fst .timer{font-variant-numeric:tabular-nums;font-size:3rem;font-weight:800;color:#111827;line-height:1}
      .fst .timerlabel{font-size:.9rem;color:#6b7280;margin-top:6px}
      .fst .phasegrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;margin-top:12px}
      .fst .phase{border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;background:#fff;font-size:.9rem}
      .fst .phasename{font-weight:700;color:#111827}
      .fst .phasedesc{font-size:.84rem;color:#6b7280;margin-top:2px}
      .fst .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      .fst .hidden{display:none}
      @media (max-width:640px){.fst h2{font-size:1.35rem}.fst .card{padding:12px}.fst .timer{font-size:2rem}}
    </style>
    <div class="fst">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Fortnite Storm Circle Timer</h2>
      <p class="sub">Set a countdown for any Fortnite storm circle phase. Includes a reference of typical phase durations and storm damage.</p>

      <div class="warn"><strong>Timings vary by match.</strong> Fortnite storm timings change between modes and updates. Use this as a reference and set your own countdown. Nothing is read from the game live.</div>

      <div class="card">
        <div class="row">
          <div class="field"><label for="fstPhase">Storm phase (preset)</label><select id="fstPhase"></select></div>
          <div class="field"><label for="fstMinutes">Minutes</label><input id="fstMinutes" type="number" min="0" value="0" /></div>
          <div class="field"><label for="fstSeconds">Seconds</label><input id="fstSeconds" type="number" min="0" max="59" value="30" /></div>
          <div class="field" style="flex:0 0 170px;display:flex;flex-direction:column;justify-content:flex-end;gap:8px">
            <button id="fstStart" class="primary">Start</button>
            <button id="fstStop" class="danger hidden">Stop</button>
            <button id="fstReset" class="secondary">Reset</button>
          </div>
        </div>
        <div id="fstStatus" class="status" role="status" aria-live="polite"></div>
      </div>

      <div class="card" style="text-align:center">
        <div class="timer" id="fstTimer">00:00</div>
        <div class="timerlabel" id="fstTimerLabel">Storm circle timer</div>
      </div>

      <div class="card">
        <h3 style="margin:0 0 8px;font-size:1rem;color:#374151">Typical storm phase reference</h3>
        <div class="phasegrid" id="fstPhaseGrid"></div>
      </div>

      <div class="small">Storm damage and phase durations are approximate and differ by Fortnite mode (Battle Royale, Zero Build, Ranked, etc.). Check in-game for exact values.</div>
    </div>
  `;

  const phaseSelect = document.getElementById('fstPhase');
  const minInput = document.getElementById('fstMinutes');
  const secInput = document.getElementById('fstSeconds');
  const btnStart = document.getElementById('fstStart');
  const btnStop = document.getElementById('fstStop');
  const btnReset = document.getElementById('fstReset');
  const status = document.getElementById('fstStatus');
  const timerEl = document.getElementById('fstTimer');
  const timerLabel = document.getElementById('fstTimerLabel');
  const phaseGrid = document.getElementById('fstPhaseGrid');

  let totalSeconds = 0;
  let remaining = 0;
  let interval = null;
  let running = false;

  function setStatus(msg, kind) {
    status.textContent = msg || '';
    status.className = 'status show ' + (kind || 'info');
  }
  function clearStatus() {
    status.textContent = '';
    status.className = 'status';
  }
  function renderPhases() {
    phaseGrid.innerHTML = '';
    PHASES.forEach(function(p) {
      const el = document.createElement('div');
      el.className = 'phase';
      el.innerHTML = '<div class="phasename">' + p.name + '</div><div class="phasedesc">' + p.minutes + 'm ' + p.seconds + 's · ' + p.damage + '</div>';
      el.addEventListener('click', function() {
        minInput.value = p.minutes;
        secInput.value = p.seconds;
        updateFromInputs();
        setStatus('Preset loaded: ' + p.name, 'info');
      });
      phaseGrid.appendChild(el);
    });
  }
  function format(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }
  function updateDisplay() {
    timerEl.textContent = format(remaining);
    timerLabel.textContent = running ? 'Storm circle time remaining' : 'Storm circle timer';
  }
  function updateFromInputs() {
    const m = Math.max(0, parseInt(minInput.value, 10) || 0);
    const s = Math.max(0, Math.min(59, parseInt(secInput.value, 10) || 0));
    totalSeconds = m * 60 + s;
    remaining = totalSeconds;
    if (!running) updateDisplay();
    setStatus('Timer set to ' + format(totalSeconds), 'info');
  }
  function start() {
    if (running) return;
    if (remaining <= 0) {
      updateFromInputs();
      if (remaining <= 0) { setStatus('Set a time greater than 0.', 'info'); return; }
    }
    running = true;
    btnStart.classList.add('hidden');
    btnStop.classList.remove('hidden');
    setStatus('Timer running.', 'ok');
    interval = setInterval(function() {
      remaining -= 1;
      updateDisplay();
      if (remaining <= 0) {
        clearInterval(interval);
        interval = null;
        running = false;
        btnStart.classList.remove('hidden');
        btnStop.classList.add('hidden');
        timerEl.textContent = '00:00';
        timerEl.style.color = '#dc2626';
        setStatus('Storm circle time is up!', 'ok');
        try { document.getElementById('fstTimer').focus(); } catch(e) {}
      }
    }, 1000);
  }
  function stop() {
    if (!running) return;
    clearInterval(interval);
    interval = null;
    running = false;
    btnStart.classList.remove('hidden');
    btnStop.classList.add('hidden');
    timerEl.style.color = '#111827';
    setStatus('Timer stopped.', 'info');
    updateDisplay();
  }
  function reset() {
    stop();
    remaining = totalSeconds;
    updateDisplay();
    setStatus('Timer reset.', 'info');
  }

  phaseSelect.innerHTML = PHASES.map(function(p) {
    return '<option value="' + p.minutes + ',' + p.seconds + '">' + p.name + '</option>';
  }).join('');

  phaseSelect.addEventListener('change', function() {
    const parts = phaseSelect.value.split(',').map(Number);
    minInput.value = parts[0];
    secInput.value = parts[1];
    updateFromInputs();
  });
  minInput.addEventListener('change', updateFromInputs);
  secInput.addEventListener('change', updateFromInputs);
  btnStart.addEventListener('click', start);
  btnStop.addEventListener('click', stop);
  btnReset.addEventListener('click', reset);

  renderPhases();
  updateFromInputs();
}