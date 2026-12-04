/*
 * Text to Speech — 100% client-side (Web Speech API).
 * Type text and listen in the browser's built-in voice. Voice select,
 * rate, pitch and volume controls with play / pause / stop.
 * No server, no uploads, no ads, mobile-first.
 */

const inputStyle = 'width:100%;padding:11px;margin-top:8px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.95rem;box-sizing:border-box;font-family:inherit;';
const selectStyle = 'width:100%;padding:10px;margin-top:8px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;font-family:inherit;';
const smallBtn = 'padding:9px 16px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.85rem;font-weight:700;cursor:pointer;';
const bigBtn = 'width:100%;padding:14px;border-radius:12px;border:none;background:var(--primary);color:var(--on-primary);font-size:1rem;font-weight:800;cursor:pointer;';
const rangeStyle = 'width:100%;margin-top:8px;accent-color:var(--primary);';
const toggleRow = 'display:flex;align-items:center;gap:10px;margin-top:8px;font-size:0.88rem;';

let synth = null;
let voices = [];

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">टेक्स्ट से स्पीच</h3>
        <p style="margin:0 0 12px;font-size:0.86rem;color:var(--muted);">टेक्स्ट टाइप करें और ब्राउज़र की बिल्ट-इन वॉइस में सुनें। पूरी तरह लोकल।</p>
        <textarea id="tts-text" placeholder="यहां टेक्स्ट डालें…" rows="4" style="${inputStyle};resize:vertical;"></textarea>
        <div style="${toggleRow}">
          <input type="checkbox" id="tts-highlight" checked style="width:18px;height:18px;accent-color:var(--primary);cursor:pointer;"/>
          <label style="margin:0;cursor:pointer;">बोलते समय शब्द हाइलाइट करें</label>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">वॉइस सेटिंग्स</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;">
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">वॉइस</label>
            <select id="tts-voice" style="${selectStyle}"></select>
          </div>
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">स्पीड</label>
            <input type="range" id="tts-rate" min="0.5" max="2" step="0.1" value="1" style="${rangeStyle}"/>
            <div style="font-size:0.72rem;opacity:0.6;text-align:right;" id="tts-rate-val">1.0×</div>
          </div>
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">पिच</label>
            <input type="range" id="tts-pitch" min="0" max="2" step="0.1" value="1" style="${rangeStyle}"/>
            <div style="font-size:0.72rem;opacity:0.6;text-align:right;" id="tts-pitch-val">1.0</div>
          </div>
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">वॉल्यूम</label>
            <input type="range" id="tts-volume" min="0" max="1" step="0.1" value="1" style="${rangeStyle}"/>
            <div style="font-size:0.72rem;opacity:0.6;text-align:right;" id="tts-volume-val">100%</div>
          </div>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">कंट्रोल</h3>
        <div style="display:flex;gap:8px;">
          <button type="button" id="tts-play" style="${bigBtn}">प्ले</button>
        </div>
        <div style="display:flex;gap:8px;margin-top:8px;">
          <button type="button" id="tts-pause" style="${smallBtn}" disabled>पॉज़</button>
          <button type="button" id="tts-stop" style="${smallBtn}" disabled>स्टॉप</button>
        </div>
        <div id="tts-status" style="margin-top:8px;font-size:0.78rem;color:var(--muted);"></div>
      </section>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  let paused = false;
  let utterance = null;

  function initSpeech() {
    if (!('speechSynthesis' in window)) {
      $('tts-status').textContent = 'इस ब्राउज़र में स्पीच सिंथेसिस सपोर्ट नहीं है।';
      $('tts-status').style.color = 'var(--danger)';
      $('tts-play').disabled = true;
      return;
    }
    synth = window.speechSynthesis;
    loadVoices();
    if (synth.onvoiceschanged !== undefined) {
      synth.onvoiceschanged = loadVoices;
    }
  }

  function loadVoices() {
    voices = synth.getVoices();
    const sel = $('tts-voice');
    sel.innerHTML = '';
    // prefer Hindi/Indian voices first, then rest
    const ordered = [...voices].sort((a, b) => {
      const ha = (a.lang || '').startsWith('hi') ? 0 : 1;
      const hb = (b.lang || '').startsWith('hi') ? 0 : 1;
      if (ha !== hb) return ha - hb;
      return (a.name || '').localeCompare(b.name || '');
    });
    ordered.forEach((v) => {
      const o = document.createElement('option');
      o.value = v.name;
      o.textContent = `${v.name} (${v.lang})`;
      o.setAttribute('data-lang', v.lang);
      sel.appendChild(o);
    });
    if (voices.length === 0) {
      $('tts-status').textContent = 'कोई वॉइस नहीं मिली।';
      $('tts-status').style.color = 'var(--danger)';
    }
  }

  function stopUtterance() {
    if (synth) { synth.cancel(); }
    utterance = null;
    paused = false;
    updateButtons();
    $('tts-status').textContent = '';
  }

  function updateButtons() {
    const speaking = synth && synth.speaking;
    const pend = synth && synth.pending;
    $('tts-play').disabled = !speaking && !pend && !paused ? false : (speaking || pend);
    $('tts-pause').disabled = !speaking || paused;
    $('tts-stop').disabled = !speaking && !pend && !paused;
    // allow resume if paused
    if (paused) {
      $('tts-play').disabled = false;
      $('tts-play').textContent = 'रिज्यूम करें';
    } else {
      $('tts-play').disabled = !speaking && !pend;
      $('tts-play').textContent = 'प्ले';
    }
  }

  function speak() {
    const text = $('tts-text').value.trim();
    if (!text) {
      $('tts-status').textContent = 'पहले टेक्स्ट डालें।';
      $('tts-status').style.color = 'var(--danger)';
      return;
    }
    if (paused && utterance) {
      // resume
      paused = false;
      synth.resume();
      updateButtons();
      $('tts-status').textContent = 'बोल रहा है…';
      $('tts-status').style.color = 'var(--success)';
      return;
    }
    stopUtterance();
    utterance = new SpeechSynthesisUtterance(text);
    const sel = $('tts-voice');
    const v = voices.find((x) => x.name === sel.value) || voices[0];
    if (v) utterance.voice = v;
    utterance.rate = parseFloat($('tts-rate').value);
    utterance.pitch = parseFloat($('tts-pitch').value);
    utterance.volume = parseFloat($('tts-volume').value);
    utterance.lang = sel.options[sel.selectedIndex]?.getAttribute('data-lang') || (v ? v.lang : 'en-US');
    utterance.onstart = () => {
      paused = false;
      $('tts-status').textContent = 'बोल रहा है…';
      $('tts-status').style.color = 'var(--success)';
      updateButtons();
    };
    utterance.onend = () => {
      utterance = null;
      paused = false;
      $('tts-status').textContent = 'खत्म हुआ।';
      $('tts-status').style.color = 'var(--muted)';
      updateButtons();
    };
    utterance.onerror = (e) => {
      utterance = null;
      paused = false;
      $('tts-status').textContent = 'स्पीच एरर: ' + (e.error || 'unknown');
      $('tts-status').style.color = 'var(--danger)';
      updateButtons();
    };
    synth.speak(utterance);
    updateButtons();
  }

  $('tts-play').addEventListener('click', speak);
  $('tts-pause').addEventListener('click', () => {
    if (synth && synth.speaking && !paused) {
      synth.pause();
      paused = true;
      $('tts-status').textContent = 'पॉज़ किया गया।';
      $('tts-status').style.color = 'var(--muted)';
      updateButtons();
    }
  });
  $('tts-stop').addEventListener('click', stopUtterance);

  ['tts-rate','tts-pitch','tts-volume'].forEach((id) => {
    $(id).addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      const disp = id === 'tts-volume' ? Math.round(val * 100) + '%' : id === 'tts-rate' ? val.toFixed(1) + '×' : val.toFixed(1);
      $(id + '-val').textContent = disp;
      if (utterance) {
        if (id === 'tts-rate') utterance.rate = val;
        if (id === 'tts-pitch') utterance.pitch = val;
        if (id === 'tts-volume') utterance.volume = val;
      }
    });
  });

  // highlight current word (simple)
  const textArea = $('tts-text');
  const highlightCb = $('tts-highlight');

  initSpeech();
}
