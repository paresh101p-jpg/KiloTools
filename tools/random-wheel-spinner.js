/*
 * Random Wheel Spinner — 100% client-side.
 * Spin a colorful wheel to pick a random winner from any list. Supports
 * weights, elimination mode, sound, confetti, history and saved lists.
 * No uploads, no sign-up, everything runs locally on the device.
 */

const inputStyle = 'width:100%;padding:11px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.95rem;box-sizing:border-box;font-family:inherit;';
const smallBtn = 'padding:9px 14px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.82rem;font-weight:700;cursor:pointer;';
const bigBtn = 'width:100%;padding:16px;border-radius:12px;border:none;background:linear-gradient(135deg,var(--cat-color,#6366f1),var(--cat-color-2,#ec4899));color:#fff;font-size:1.08rem;font-weight:900;letter-spacing:0.5px;cursor:pointer;';
const card = 'background:var(--surface);border:1px solid var(--border-outer);border-radius:16px;padding:16px;min-width:0;';
const chipBtn = 'display:inline-flex;align-items:center;gap:6px;padding:8px 12px;border-radius:999px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.8rem;font-weight:700;cursor:pointer;';

const PALETTE = [
  '#6366f1', '#ec4899', '#f59e0b', '#10b981', '#06b6d4',
  '#8b5cf6', '#ef4444', '#84cc16', '#f97316', '#14b8a6',
  '#3b82f6', '#d946ef', '#eab308', '#22c55e', '#0ea5e9'
];

const DEFAULT_ENTRIES = [
  { text: 'Pizza', weight: 1 },
  { text: 'Sushi', weight: 1 },
  { text: 'Burger', weight: 1 },
  { text: 'Tacos', weight: 1 },
  { text: 'Salad', weight: 1 },
  { text: 'Pasta', weight: 1 }
];

const STORAGE_KEY = 'kilotools_wheel_entries_v1';

function parseEntries(raw) {
  const lines = String(raw).split('\n');
  const out = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    let text = trimmed;
    let weight = 1;
    const m = trimmed.match(/^(.*?)\s*(?:\|{1,2}|\*)\s*(\d+(?:\.\d+)?)\s*$/);
    if (m && m[1].trim()) {
      text = m[1].trim();
      weight = Math.max(0.1, Math.min(50, parseFloat(m[2]) || 1));
    }
    out.push({ text: text.slice(0, 80), weight });
    if (out.length >= 200) break;
  }
  return out;
}

function entryColor(i) {
  return PALETTE[i % PALETTE.length];
}

function formatEntries(entries) {
  return entries.map((e) => (e.weight !== 1 ? `${e.text} | ${e.weight}` : e.text)).join('\n');
}

function rgba(hex, a) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!m) return `rgba(99,102,241,${a})`;
  return `rgba(${parseInt(m[1], 16)},${parseInt(m[2], 16)},${parseInt(m[3], 16)},${a})`;
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">

      <section style="${card}">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;">
          <h3 style="margin:0;font-size:1.05rem;">🎡 Spin the Wheel</h3>
          <span id="wheel-count" style="font-size:0.78rem;color:var(--muted);font-weight:700;">0 entries</span>
        </div>

        <div style="position:relative;width:100%;max-width:420px;margin:0 auto;">
          <div style="position:relative;width:100%;aspect-ratio:1/1;">
            <canvas id="wheel-canvas" role="img" aria-label="Spinning prize wheel" style="width:100%;height:100%;display:block;border-radius:50%;box-shadow:0 18px 40px -14px rgba(15,23,42,0.45);touch-action:manipulation;"></canvas>
            <div id="wheel-pointer" aria-hidden="true" style="position:absolute;top:50%;right:-6px;transform:translateY(-50%);width:0;height:0;border-top:16px solid transparent;border-bottom:16px solid transparent;border-right:30px solid var(--cat-color,#6366f1);filter:drop-shadow(0 2px 3px rgba(0,0,0,0.35));z-index:2;"></div>
            <button type="button" id="wheel-center" aria-label="Spin the wheel" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:24%;aspect-ratio:1/1;border-radius:50%;border:4px solid #fff;background:radial-gradient(circle at 35% 30%,var(--cat-color-2,#ec4899),var(--cat-color,#6366f1));color:#fff;font-weight:900;font-size:clamp(0.7rem,2.6vw,1rem);cursor:pointer;z-index:3;box-shadow:0 8px 20px rgba(15,23,42,0.35);">SPIN</button>
            <canvas id="wheel-confetti" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4;"></canvas>
          </div>
        </div>

        <div id="wheel-winner" aria-live="polite" style="margin-top:14px;min-height:58px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center;background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:12px;">
          <span id="wheel-winner-label" style="font-size:0.8rem;color:var(--muted);font-weight:700;letter-spacing:1px;text-transform:uppercase;">Ready to spin</span>
          <span id="wheel-winner-name" style="font-size:1.55rem;font-weight:900;line-height:1.2;word-break:break-word;">—</span>
          <div id="wheel-winner-actions" style="display:none;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:2px;">
            <button type="button" id="wheel-copy-winner" style="${chipBtn}">📋 Copy</button>
            <button type="button" id="wheel-remove-winner" style="${chipBtn}">➖ Remove</button>
          </div>
        </div>

        <button type="button" id="wheel-spin" style="${bigBtn} margin-top:12px;">🎲 SPIN THE WHEEL</button>

        <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:10px;">
          <button type="button" id="wheel-sound" style="${chipBtn}">🔊 Sound: On</button>
          <button type="button" id="wheel-shuffle" style="${chipBtn}">🔀 Shuffle</button>
          <button type="button" id="wheel-sort" style="${chipBtn}">🔤 Sort A–Z</button>
          <button type="button" id="wheel-reset" style="${chipBtn}">↺ Reset</button>
        </div>
      </section>

      <section style="${card}">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;">
          <h3 style="margin:0;font-size:1.05rem;">Entries</h3>
          <label style="display:flex;align-items:center;gap:8px;font-size:0.82rem;font-weight:700;cursor:pointer;">
            <input type="checkbox" id="wheel-eliminate" style="width:18px;height:18px;accent-color:var(--cat-color,#6366f1);cursor:pointer;" />
            Eliminate winner
          </label>
        </div>
        <label for="wheel-input" style="font-size:0.8rem;color:var(--muted);">One name or option per line. Add a weight with <code>| number</code> (e.g. <code>Alice | 2</code>).</label>
        <textarea id="wheel-input" rows="8" spellcheck="false" style="${inputStyle} margin-top:8px;resize:vertical;min-height:150px;line-height:1.5;"></textarea>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;">
          <button type="button" id="wheel-apply" style="${chipBtn}">✅ Update Wheel</button>
          <button type="button" id="wheel-copy-list" style="${chipBtn}">📋 Copy List</button>
          <button type="button" id="wheel-clear" style="${chipBtn}">🗑️ Clear All</button>
        </div>
        <p id="wheel-note" style="margin:8px 0 0;font-size:0.78rem;color:var(--muted);"></p>
      </section>

      <section style="${card}">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;">
          <h3 style="margin:0;font-size:1.05rem;">🏆 Winner History</h3>
          <button type="button" id="wheel-clear-history" style="${smallBtn}">Clear History</button>
        </div>
        <div id="wheel-history" style="display:flex;flex-wrap:wrap;gap:8px;max-height:160px;overflow-y:auto;padding:8px;background:var(--bg);border:1px solid var(--border-outer);border-radius:10px;"></div>
      </section>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  const canvas = $('wheel-canvas');
  const ctx = canvas.getContext('2d');
  const confettiCanvas = $('wheel-confetti');
  const cctx = confettiCanvas.getContext('2d');

  let entries = [];
  let rotation = 0;             // radians
  let spinning = false;
  let soundOn = true;
  let audioCtx = null;
  let lastTick = 0;
  let history = [];
  let dpr = Math.min(window.devicePixelRatio || 1, 3);
  let cancelCurrentSpin = null;

  /* ---------- persistence ---------- */

  function saveEntries() {
    try {
      localStorage.setItem(STORAGE_KEY, formatEntries(entries));
    } catch {
      /* private mode — ignore */
    }
  }

  function loadEntries() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw && raw.trim()) return parseEntries(raw);
    } catch {
      /* ignore */
    }
    return DEFAULT_ENTRIES.map((e) => ({ ...e }));
  }

  /* ---------- drawing ---------- */

  function sizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    const rect = canvas.getBoundingClientRect();
    const size = Math.max(180, Math.round(rect.width || 320));
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    confettiCanvas.width = canvas.width;
    confettiCanvas.height = canvas.height;
    drawWheel();
  }

  function sliceAngles() {
    const total = entries.reduce((s, e) => s + (e.weight || 1), 0) || 1;
    let acc = 0;
    return entries.map((e) => {
      const start = (acc / total) * Math.PI * 2;
      acc += e.weight || 1;
      const end = (acc / total) * Math.PI * 2;
      return { start, end, mid: (start + end) / 2, angle: end - start };
    });
  }

  function drawWheel() {
    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2;
    const radius = Math.min(W, H) / 2 - 4 * dpr;

    ctx.clearRect(0, 0, W, H);

    // outer ring
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 2 * dpr, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    if (entries.length === 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = '#e2e8f0';
      ctx.fill();
      ctx.fillStyle = '#475569';
      ctx.font = `700 ${Math.round(14 * dpr)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Add entries to spin', cx, cy);
      return;
    }

    const angles = sliceAngles();
    const palette = entries.map((_, i) => entryColor(i));

    angles.forEach((a, i) => {
      const start = a.start + rotation;
      const end = a.end + rotation;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, start, end);
      ctx.closePath();
      ctx.fillStyle = palette[i];
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = Math.max(1, 1.5 * dpr);
      ctx.stroke();

      // text label
      if (a.angle > 0.045 && entries.length <= 80) {
        const mid = a.mid + rotation;
        const fontSize = Math.max(9 * dpr, Math.min(17 * dpr, (a.angle * radius) * 0.42));
        ctx.save();
        ctx.translate(cx + Math.cos(mid) * radius * 0.62, cy + Math.sin(mid) * radius * 0.62);
        ctx.rotate(mid);
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#ffffff';
        ctx.font = `800 ${Math.round(fontSize)}px -apple-system, "Segoe UI", Roboto, sans-serif`;
        ctx.shadowColor = 'rgba(0,0,0,0.35)';
        ctx.shadowBlur = 3 * dpr;
        let label = entries[i].text;
        const maxChars = Math.max(4, Math.floor((radius * 0.5) / (fontSize * 0.5)));
        if (label.length > maxChars) label = label.slice(0, maxChars - 1) + '…';
        ctx.fillText(label, radius * 0.86, 0);
        ctx.restore();
      }
    });

    // hub ring
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.09, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fill();
  }

  /* ---------- sound ---------- */

  function tick() {
    if (!soundOn) return;
    const now = performance.now();
    if (now - lastTick < 45) return;
    lastTick = now;
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = new AC();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'square';
      osc.frequency.value = 1150;
      gain.gain.setValueAtTime(0.045, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.045);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.05);
    } catch {
      /* audio blocked — ignore */
    }
  }

  function fanfare() {
    if (!soundOn) return;
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = new AC();
      }
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const t0 = audioCtx.currentTime + i * 0.12;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(0.14, t0 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.35);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.4);
      });
    } catch {
      /* ignore */
    }
  }

  /* ---------- confetti ---------- */

  let confetti = [];
  let confettiRaf = null;

  function burstConfetti() {
    confetti = [];
    const count = 140;
    for (let i = 0; i < count; i++) {
      confetti.push({
        x: canvas.width / 2,
        y: canvas.height / 2,
        vx: (Math.random() - 0.5) * canvas.width * 0.018,
        vy: (Math.random() - 0.9) * canvas.width * 0.018,
        size: (4 + Math.random() * 7) * dpr,
        color: entryColor(i),
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.3,
        life: 1
      });
    }
    if (confettiRaf) cancelAnimationFrame(confettiRaf);
    const start = performance.now();
    const run = (t) => {
      const elapsed = t - start;
      cctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      confetti.forEach((p) => {
        p.x += p.vx * dpr;
        p.y += p.vy * dpr;
        p.vy += 0.32 * dpr;
        p.vx *= 0.995;
        p.rot += p.vr;
        p.life = Math.max(0, 1 - elapsed / 2600);
        cctx.save();
        cctx.globalAlpha = p.life;
        cctx.translate(p.x, p.y);
        cctx.rotate(p.rot);
        cctx.fillStyle = p.color;
        cctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        cctx.restore();
      });
      if (elapsed < 2600) {
        confettiRaf = requestAnimationFrame(run);
      } else {
        cctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      }
    };
    confettiRaf = requestAnimationFrame(run);
  }

  /* ---------- winner ---------- */

  function pickWinnerIndex() {
    const total = entries.reduce((s, e) => s + (e.weight || 1), 0);
    let r = Math.random() * total;
    for (let i = 0; i < entries.length; i++) {
      r -= entries[i].weight || 1;
      if (r <= 0) return i;
    }
    return entries.length - 1;
  }

  function showWinner(name) {
    $('wheel-winner-label').textContent = '🎉 Winner';
    $('wheel-winner-name').textContent = name;
    $('wheel-winner-actions').style.display = 'flex';
  }

  function renderHistory() {
    const box = $('wheel-history');
    box.innerHTML = '';
    if (!history.length) {
      box.textContent = 'No winners yet — spin the wheel!';
      box.style.color = 'var(--muted)';
      return;
    }
    box.style.color = 'var(--text)';
    [...history].reverse().forEach((h) => {
      const chip = document.createElement('span');
      chip.textContent = h.name;
      chip.title = new Date(h.at).toLocaleString();
      chip.style.cssText = 'display:inline-flex;align-items:center;padding:6px 11px;border-radius:999px;background:var(--surface-variant);border:1px solid var(--border-outer);font-size:0.82rem;font-weight:700;';
      box.appendChild(chip);
    });
  }

  function finishSpin(idx, startRot, targetRot, duration) {
    const startTime = performance.now();
    let lastAngle = startRot;
    let finished = false;
    let fallbackTimer = null;

    const finalize = () => {
      if (finished) return;
      finished = true;
      cancelCurrentSpin = null;
      if (fallbackTimer) clearTimeout(fallbackTimer);
      rotation = ((targetRot % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      drawWheel();
      spinning = false;
      $('wheel-spin').style.opacity = '1';
      $('wheel-center').disabled = false;
      updateCount();

      const winner = entries[idx];
      if (winner) {
        showWinner(winner.text);
        history = [...history, { name: winner.text, at: Date.now() }].slice(-100);
        renderHistory();
        burstConfetti();
        fanfare();
        if ($('wheel-eliminate').checked) {
          entries = entries.filter((_, i) => i !== idx);
          $('wheel-input').value = formatEntries(entries);
          updateCount();
          saveEntries();
          setTimeout(() => { if (!spinning) drawWheel(); }, 900);
        }
      }
    };

    const animate = (now) => {
      if (finished) return;
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      rotation = startRot + (targetRot - startRot) * eased;
      drawWheel();

      // tick when crossing a slice boundary
      const angles = sliceAngles();
      for (const a of angles) {
        const boundary = a.start + rotation;
        if (Math.floor((lastAngle - boundary) / (Math.PI * 2)) !== Math.floor((rotation - boundary) / (Math.PI * 2))) {
          tick();
          break;
        }
      }
      lastAngle = rotation;

      if (t < 1) requestAnimationFrame(animate);
      else finalize();
    };

    // Timers still run when a background tab throttles animation frames, so the
    // spin always resolves and never stays stuck on "Spinning…".
    fallbackTimer = setTimeout(finalize, duration + 150);
    cancelCurrentSpin = () => {
      if (finished) return;
      finished = true;
      if (fallbackTimer) clearTimeout(fallbackTimer);
    };
    requestAnimationFrame(animate);
  }

  function spin() {
    if (spinning) return;
    if (entries.length < 2) {
      $('wheel-note').textContent = 'Add at least 2 entries to spin.';
      $('wheel-note').style.color = 'var(--warning, #f59e0b)';
      return;
    }
    $('wheel-note').textContent = '';
    spinning = true;
    $('wheel-spin').disabled = true;
    $('wheel-spin').style.opacity = '0.65';
    $('wheel-center').disabled = true;
    $('wheel-winner-label').textContent = 'Spinning…';
    $('wheel-winner-name').textContent = '—';
    $('wheel-winner-actions').style.display = 'none';

    const idx = pickWinnerIndex();
    const angles = sliceAngles();
    const targetSlice = angles[idx];
    // random point inside the winning slice
    const point = targetSlice.start + Math.random() * targetSlice.angle;
    const targetMod = ((Math.PI * 2 - point) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    const currentMod = ((rotation % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    let delta = targetMod - currentMod;
    if (delta < 0) delta += Math.PI * 2;
    const fullSpins = 5 + Math.random() * 2.5;
    const startRot = rotation;
    const targetRot = rotation + fullSpins * Math.PI * 2 + delta;
    const duration = 4200 + Math.random() * 900;

    finishSpin(idx, startRot, targetRot, duration);
  }

  /* ---------- UI wiring ---------- */

  function updateCount() {
    const n = entries.length;
    $('wheel-count').textContent = n === 1 ? '1 entry' : `${n} entries`;
    $('wheel-spin').disabled = spinning || n < 2;
    $('wheel-spin').style.opacity = spinning || n < 2 ? '0.65' : '1';
  }

  function applyEntries() {
    if (spinning) {
      // Updating the list cancels a spin that is still animating, instead of
      // silently ignoring the edit.
      if (cancelCurrentSpin) cancelCurrentSpin();
      cancelCurrentSpin = null;
      spinning = false;
      $('wheel-center').disabled = false;
      $('wheel-spin').style.opacity = '1';
      $('wheel-winner-label').textContent = 'Ready to spin';
      $('wheel-winner-name').textContent = '—';
      $('wheel-winner-actions').style.display = 'none';
    }
    const parsed = parseEntries($('wheel-input').value);
    if (parsed.length === 0) {
      $('wheel-note').textContent = 'Enter at least 2 entries to build a wheel.';
      $('wheel-note').style.color = 'var(--warning, #f59e0b)';
      return;
    }
    entries = parsed;
    $('wheel-note').textContent = parsed.length < 2
      ? 'Add one more entry to be able to spin.'
      : `Wheel ready with ${parsed.length} entries.`;
    $('wheel-note').style.color = 'var(--muted)';
    rotation = 0;
    updateCount();
    saveEntries();
    drawWheel();
  }

  function setEntries(next) {
    entries = next;
    $('wheel-input').value = formatEntries(entries);
    updateCount();
    saveEntries();
    rotation = 0;
    drawWheel();
  }

  $('wheel-spin').addEventListener('click', spin);
  $('wheel-center').addEventListener('click', spin);

  $('wheel-apply').addEventListener('click', applyEntries);
  $('wheel-input').addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') applyEntries();
  });

  $('wheel-sound').addEventListener('click', () => {
    soundOn = !soundOn;
    $('wheel-sound').textContent = soundOn ? '🔊 Sound: On' : '🔇 Sound: Off';
  });

  $('wheel-shuffle').addEventListener('click', () => {
    if (spinning) return;
    const next = [...entries];
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    setEntries(next);
  });

  $('wheel-sort').addEventListener('click', () => {
    if (spinning) return;
    setEntries([...entries].sort((a, b) => a.text.localeCompare(b.text, undefined, { sensitivity: 'base' })));
  });

  $('wheel-reset').addEventListener('click', () => {
    if (spinning) return;
    setEntries(DEFAULT_ENTRIES.map((e) => ({ ...e })));
    $('wheel-winner-label').textContent = 'Ready to spin';
    $('wheel-winner-name').textContent = '—';
    $('wheel-winner-actions').style.display = 'none';
    $('wheel-note').textContent = 'Wheel reset to the sample list.';
  });

  $('wheel-clear').addEventListener('click', () => {
    if (spinning) return;
    setEntries([]);
    $('wheel-note').textContent = 'List cleared. Add your own entries above.';
  });

  $('wheel-copy-list').addEventListener('click', () => {
    const text = formatEntries(entries);
    if (!text) return;
    navigator.clipboard?.writeText(text).then(() => {
      const btn = $('wheel-copy-list');
      const old = btn.textContent;
      btn.textContent = '✅ Copied!';
      setTimeout(() => { btn.textContent = old; }, 1400);
    }).catch(() => {});
  });

  $('wheel-copy-winner').addEventListener('click', () => {
    const name = $('wheel-winner-name').textContent;
    if (!name || name === '—') return;
    navigator.clipboard?.writeText(`🎉 Winner: ${name}`).then(() => {
      const btn = $('wheel-copy-winner');
      btn.textContent = '✅ Copied!';
      setTimeout(() => { btn.textContent = '📋 Copy'; }, 1400);
    }).catch(() => {});
  });

  $('wheel-remove-winner').addEventListener('click', () => {
    if (spinning) return;
    const name = $('wheel-winner-name').textContent;
    const idx = entries.findIndex((e) => e.text === name);
    if (idx >= 0) {
      const next = entries.filter((_, i) => i !== idx);
      setEntries(next);
      $('wheel-note').textContent = `Removed “${name}” from the wheel.`;
    }
  });

  $('wheel-clear-history').addEventListener('click', () => {
    history = [];
    renderHistory();
  });

  // resize handling
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { if (!spinning) sizeCanvas(); }, 120);
  });

  /* ---------- init ---------- */

  entries = loadEntries();
  $('wheel-input').value = formatEntries(entries);
  updateCount();
  renderHistory();
  sizeCanvas();
  // draw after layout settles (fonts/rounding)
  requestAnimationFrame(() => { sizeCanvas(); });
}
