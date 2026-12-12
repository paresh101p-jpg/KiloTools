/*
 * Audio Trimmer & Cutter
 * Trim MP3, WAV, OGG, and M4A audio files 100% client-side using Web Audio API.
 * No upload, no watermark, no signup.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .at-wrap { display: flex; flex-direction: column; gap: 14px; }
      .at-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 14px; display: flex; flex-direction: column; gap: 12px; }
      .at-btns { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
      .at-btn { padding: 9px 14px; border-radius: 10px; border: 1px solid #cbd5e1; background: #f8fafc; font: inherit; font-size: .85rem; font-weight: 700; cursor: pointer; }
      .at-btn.primary { background: #0f172a; color: #fff; border-color: #0f172a; }
      .at-btn:disabled { opacity: .5; cursor: not-allowed; }
      .at-wave { width: 100%; height: 140px; background: #0f172a; border-radius: 10px; display: block; }
      .at-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; }
      .at-field { display: flex; flex-direction: column; gap: 4px; }
      .at-field label { font-size: .8rem; font-weight: 700; color: #334155; }
      .at-field input { padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 10px; font: inherit; }
      .at-prog { display: none; width: 100%; background: #e2e8f0; border-radius: 999px; height: 8px; overflow: hidden; }
      .at-prog.show { display: block; }
      .at-prog i { display: block; height: 100%; width: 0%; background: #10b981; transition: width .15s; }
      .at-status { font-size: .84rem; color: #475569; min-height: 18px; }
    </style>
    <div class="at-wrap">
      <div class="at-card">
        <div class="at-btns">
          <button type="button" class="at-btn primary" id="atPick">Choose Audio File</button>
          <button type="button" class="at-btn" id="atSample">Load Sample Tone</button>
          <button type="button" class="at-btn" id="atClear" style="display:none;color:#b91c1c;border-color:#fecaca;background:#fef2f2">✕ Clear</button>
          <input type="file" id="atFile" accept="audio/*" style="display:none" />
        </div>
        <canvas class="at-wave" id="atWave" width="800" height="140"></canvas>
        <div class="at-grid">
          <div class="at-field">
            <label for="atStart">Start Time (sec)</label>
            <input type="number" id="atStart" min="0" step="0.1" value="0" disabled />
          </div>
          <div class="at-field">
            <label for="atEnd">End Time (sec)</label>
            <input type="number" id="atEnd" min="0" step="0.1" value="0" disabled />
          </div>
          <div class="at-field">
            <label style="display:flex;align-items:center;gap:8px;margin-top:22px;cursor:pointer">
              <input type="checkbox" id="atFade" /> Smooth Fade In / Out (0.3s)
            </label>
          </div>
        </div>
        <div class="at-btns">
          <button type="button" class="at-btn" id="atPlay" disabled>▶ Play Selection</button>
          <button type="button" class="at-btn" id="atStop" disabled>■ Stop</button>
          <button type="button" class="at-btn primary" id="atExport" disabled>Download Trimmed WAV</button>
        </div>
        <div class="at-prog" id="atProg"><i id="atBar"></i></div>
        <div class="at-status" id="atStatus">Choose an audio file (MP3, WAV, M4A, OGG) or load a sample.</div>
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  const canvas = $('atWave');
  const ctx = canvas.getContext('2d');
  let audioCtx = null;

  function getAudioCtx() {
    if (audioCtx) return audioCtx;
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (typeof Ctor !== 'function') {
      setProgress(null, 'Audio playback is not supported in this browser. Trimming and export still work.');
      return null;
    }
    try {
      audioCtx = new Ctor();
    } catch (err) {
      audioCtx = null;
    }
    return audioCtx;
  }
  let audioBuffer = null;
  let sourceNode = null;

  function setProgress(pct, msg) {
    $('atProg').classList.toggle('show', pct !== null);
    if (pct !== null) $('atBar').style.width = `${pct}%`;
    if (msg !== undefined) $('atStatus').textContent = msg;
  }

  function drawWave() {
    const W = canvas.width, H = canvas.height;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, W, H);
    if (!audioBuffer) {
      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 15px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Waveform preview will appear here', W / 2, H / 2 + 5);
      return;
    }
    const data = audioBuffer.getChannelData(0);
    const step = Math.max(1, Math.floor(data.length / W));
    const amp = H / 2;
    const dur = audioBuffer.duration;
    const sSec = Math.max(0, Math.min(dur, parseFloat($('atStart').value) || 0));
    const eSec = Math.max(sSec, Math.min(dur, parseFloat($('atEnd').value) || dur));
    const sx = (sSec / dur) * W;
    const ex = (eSec / dur) * W;

    ctx.fillStyle = 'rgba(16, 185, 129, 0.22)';
    ctx.fillRect(sx, 0, Math.max(2, ex - sx), H);

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x < W; x++) {
      let min = 1, max = -1;
      for (let j = 0; j < step; j++) {
        const v = data[x * step + j] || 0;
        if (v < min) min = v;
        if (v > max) max = v;
      }
      ctx.moveTo(x, (1 + min) * amp);
      ctx.lineTo(x, (1 + max) * amp);
    }
    ctx.stroke();

    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx, 0); ctx.lineTo(sx, H);
    ctx.moveTo(ex, 0); ctx.lineTo(ex, H);
    ctx.stroke();
  }

  function loadBuffer(buf, label) {
    audioBuffer = buf;
    const dur = Number(buf.duration.toFixed(2));
    $('atStart').max = dur;
    $('atEnd').max = dur;
    $('atStart').value = 0;
    $('atEnd').value = dur;
    $('atStart').disabled = false;
    $('atEnd').disabled = false;
    $('atPlay').disabled = false;
    $('atStop').disabled = false;
    $('atExport').disabled = false;
    $('atClear').style.display = '';
    setProgress(null, `${label} (${dur}s, ${buf.sampleRate} Hz)`);
    drawWave();
  }

  $('atPick').onclick = () => $('atFile').click();
  $('atFile').onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setProgress(25, 'Decoding audio… 25%');
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const arr = await file.arrayBuffer();
      setProgress(65, 'Building waveform… 65%');
      const buf = await ctx.decodeAudioData(arr);
      setProgress(100, 'Ready!');
      loadBuffer(buf, file.name);
    } catch (err) {
      setProgress(null, 'Could not decode this audio file: ' + (err.message || err));
    }
  };

  $('atSample').onclick = () => {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const sr = ctx.sampleRate;
    const len = sr * 4;
    const buf = ctx.createBuffer(1, len, sr);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      ch[i] = Math.sin(2 * Math.PI * (220 + t * 110) * t) * 0.35;
    }
    loadBuffer(buf, 'Sample Tone (4s)');
  };

  $('atClear').onclick = () => {
    if (sourceNode) { try { sourceNode.stop(); } catch (_) {} sourceNode = null; }
    audioBuffer = null;
    $('atFile').value = '';
    $('atStart').disabled = true;
    $('atEnd').disabled = true;
    $('atPlay').disabled = true;
    $('atStop').disabled = true;
    $('atExport').disabled = true;
    $('atClear').style.display = 'none';
    setProgress(null, 'Cleared.');
    drawWave();
  };

  $('atStart').oninput = drawWave;
  $('atEnd').oninput = drawWave;

  $('atPlay').onclick = () => {
    if (!audioBuffer) return;
    if (sourceNode) { try { sourceNode.stop(); } catch (_) {} }
    const ctx = getAudioCtx();
    if (!ctx) return;
    const s = Math.max(0, parseFloat($('atStart').value) || 0);
    const e = Math.max(s + 0.05, Math.min(audioBuffer.duration, parseFloat($('atEnd').value) || audioBuffer.duration));
    sourceNode = ctx.createBufferSource();
    sourceNode.buffer = audioBuffer;
    sourceNode.connect(ctx.destination);
    sourceNode.start(0, s, e - s);
  };

  $('atStop').onclick = () => {
    if (sourceNode) { try { sourceNode.stop(); } catch (_) {} sourceNode = null; }
  };

  function encodeWav(buf, startSec, endSec, fade) {
    const sr = buf.sampleRate;
    const numCh = buf.numberOfChannels;
    const sIdx = Math.max(0, Math.floor(startSec * sr));
    const eIdx = Math.min(buf.length, Math.floor(endSec * sr));
    const len = Math.max(1, eIdx - sIdx);
    const dataLen = len * numCh * 2;
    const ab = new ArrayBuffer(44 + dataLen);
    const v = new DataView(ab);
    const str = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    str(0, 'RIFF'); v.setUint32(4, 36 + dataLen, true); str(8, 'WAVE');
    str(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
    v.setUint16(22, numCh, true); v.setUint32(24, sr, true);
    v.setUint32(28, sr * numCh * 2, true); v.setUint16(32, numCh * 2, true);
    v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, dataLen, true);

    const fadeSamples = fade ? Math.min(Math.floor(sr * 0.3), Math.floor(len / 3)) : 0;
    let off = 44;
    for (let i = 0; i < len; i++) {
      let gain = 1;
      if (fadeSamples > 0) {
        if (i < fadeSamples) gain = i / fadeSamples;
        else if (i > len - fadeSamples) gain = (len - i) / fadeSamples;
      }
      for (let c = 0; c < numCh; c++) {
        let sample = buf.getChannelData(c)[sIdx + i] * gain;
        sample = Math.max(-1, Math.min(1, sample));
        v.setInt16(off, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
        off += 2;
      }
    }
    return new Blob([ab], { type: 'audio/wav' });
  }

  $('atExport').onclick = () => {
    if (!audioBuffer) return;
    $('atExport').disabled = true;
    setProgress(30, 'Trimming audio… 30%');
    setTimeout(() => {
      const s = Math.max(0, parseFloat($('atStart').value) || 0);
      const e = Math.max(s + 0.05, Math.min(audioBuffer.duration, parseFloat($('atEnd').value) || audioBuffer.duration));
      setProgress(75, 'Encoding WAV… 75%');
      const blob = encodeWav(audioBuffer, s, e, $('atFade').checked);
      setProgress(100, 'Done — 100%');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `trimmed-audio-${s.toFixed(1)}s-${e.toFixed(1)}s.wav`;
      a.click();
      $('atExport').disabled = false;
    }, 60);
  };

  drawWave();
}
