/*
 * AI Image Prompt Generator — 100% client-side.
 * Builds ready-to-copy image prompts for Midjourney, DALL-E 3, Google Flow,
 * Stable Diffusion, Leonardo.ai and Flux. Style, lighting, camera, aspect
 * ratio and negative prompt controls — nothing is uploaded, no API key needed.
 * DOM APIs / textContent only; no innerHTML with user input.
 */

const GENERATORS = [
  { key: 'midjourney', label: 'Midjourney v6', suffix: ' --v 6 --style raw' },
  { key: 'dalle3', label: 'DALL-E 3', suffix: '' },
  { key: 'google-flow', label: 'Google Flow', suffix: '' },
  { key: 'stable-diffusion', label: 'Stable Diffusion XL', suffix: '' },
  { key: 'leonardo', label: 'Leonardo.ai', suffix: '' },
  { key: 'flux', label: 'Flux.1', suffix: '' }
];

const STYLES = [
  'Photorealistic', 'Cinematic', 'Anime', '3D Render', 'Watercolor',
  'Oil Painting', 'Cyberpunk', 'Studio Ghibli', 'Pixel Art', 'Minimalist',
  'Vintage', 'Neon Noir', 'Macro', 'Isometric', 'Sketch'
];

const LIGHTING = [
  'Natural daylight', 'Golden hour', 'Softbox studio', 'Neon',
  'Candlelight', 'Moonlight', 'Dramatic chiaroscuro', 'Backlit',
  'Overcast', 'Fluorescent', 'Volumetric fog', 'Sunset'
];

const CAMERA = [
  '35mm lens', '50mm lens', '85mm portrait lens', 'Wide angle 24mm',
  'Macro lens', 'Telephoto 200mm', 'Fisheye', 'Depth of field',
  'Bokeh', 'Shot on 35mm film', 'IMAX', 'Polaroid'
];

const ASPECTS = [
  { label: '1:1 (Square)', value: '1:1' },
  { label: '16:9 (Widescreen)', value: '16:9' },
  { label: '9:16 (Vertical)', value: '9:16' },
  { label: '4:3 (Standard)', value: '4:3' },
  { label: '3:2 (Photo)', value: '3:2' },
  { label: '2:1 (Cinema)', value: '2:1' }
];

function escHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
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

function downloadText(text, name, mime) {
  try {
    const url = URL.createObjectURL(new Blob([text], { type: mime || 'text/plain' }));
    const a = document.createElement('a');
    a.href = url; a.download = name; a.click();
    if (typeof URL.revokeObjectURL === 'function') URL.revokeObjectURL(url);
  } catch (_) { /* download blocked */ }
}

export function mount(container) {
  const saved = localStorage.getItem('aipg:state');
  let state = {
    generator: 'midjourney',
    subject: '',
    style: 'Photorealistic',
    lighting: 'Natural daylight',
    camera: '35mm lens',
    aspect: '1:1',
    extra: '',
    negative: '',
    version: 1
  };
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.version === 1) state = { ...state, ...parsed };
    } catch (_) { /* ignore bad saved state */ }
  }

  const opts = {
    generators: GENERATORS.map(g => `<option value="${escHtml(g.key)}">${escHtml(g.label)}</option>`).join(''),
    styles: STYLES.map(s => `<option>${escHtml(s)}</option>`).join(''),
    lighting: LIGHTING.map(l => `<option>${escHtml(l)}</option>`).join(''),
    camera: CAMERA.map(c => `<option>${escHtml(c)}</option>`).join(''),
    aspects: ASPECTS.map(a => `<option value="${escHtml(a.value)}">${escHtml(a.label)}</option>`).join('')
  };

  container.innerHTML = `
    <style>
      .aipg-wrap{display:grid;gap:14px;width:100%;min-width:0}
      .aipg-card{background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;box-sizing:border-box}
      .aipg-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;min-width:0}
      .aipg-col{flex:1 1 150px;min-width:0}
      .aipg-full{min-width:0}
      label{font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;}
      select,input,textarea{width:100%;min-width:0;padding:8px 10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;}
      select{cursor:pointer;}
      textarea{resize:vertical;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;}
      .aipg-btn{padding:8px 14px;font-size:0.86rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);cursor:pointer;min-width:0}
      .aipg-btn.primary{background:var(--accent);color:#fff;border-color:transparent}
      .aipg-btn.secondary{background:var(--bg);border-color:var(--border-outer)}
      .aipg-btn.danger{background:#fee2e2;color:#991b1b;border-color:#fecaca}
      .aipg-result{background:#0b1120;border:1px solid var(--border-outer);border-radius:10px;padding:12px 14px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.86rem;line-height:1.5;overflow:auto;white-space:pre-wrap;word-break:break-word;min-width:0;position:relative}
      .aipg-swatch{width:24px;height:24px;border:1px solid var(--border-outer);border-radius:4px;flex-shrink:0}
      .aipg-chip{padding:4px 8px;border-radius:999px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.75rem;cursor:pointer;font-family:ui-monospace,monospace;white-space:nowrap}
      .aipg-chip.active{background:var(--accent);color:#fff;border-color:transparent}
      .aipg-hint{font-size:0.78rem;color:var(--muted);margin-top:6px}
      .aipg-link{font-family:ui-monospace,monospace;font-size:0.8rem;word-break:break-all;background:var(--bg);border:1px solid var(--border-outer);border-radius:6px;padding:8px 10px;min-width:0}
      .aipg-empty{color:var(--muted);font-size:0.86rem;text-align:center;padding:26px 0;}
      @media (max-width:480px){.aipg-card{padding:12px}.aipg-row{flex-direction:column;align-items:stretch}}
    </style>
    <div class="aipg-wrap">
      <section class="aipg-card">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;line-height:1.55;">
          <strong>AI Image Prompt Generator</strong> — write ready-to-copy prompts for Midjourney, DALL-E 3,
          Google Flow, Stable Diffusion XL, Leonardo.ai and Flux. Pick a subject, style, lighting and camera,
          then copy the result. 100% local, no API key, nothing uploads.
        </p>
      </section>

      <section class="aipg-card">
        <div class="aipg-row">
          <div class="aipg-col">
            <label>AI generator</label>
            <select id="aipg-generator">${opts.generators}</select>
          </div>
          <div class="aipg-col">
            <label>Aspect ratio</label>
            <select id="aipg-aspect">${opts.aspects}</select>
          </div>
        </div>
        <div class="aipg-row" style="margin-top:10px;">
          <div class="aipg-col">
            <label>Subject / scene</label>
            <input id="aipg-subject" type="text" value="${escHtml(state.subject)}" placeholder="e.g. a futuristic city at night" />
          </div>
          <div class="aipg-col">
            <label>Style</label>
            <select id="aipg-style">${opts.styles}</select>
          </div>
        </div>
        <div class="aipg-row" style="margin-top:10px;">
          <div class="aipg-col">
            <label>Lighting</label>
            <select id="aipg-lighting">${opts.lighting}</select>
          </div>
          <div class="aipg-col">
            <label>Camera / lens</label>
            <select id="aipg-camera">${opts.camera}</select>
          </div>
        </div>
        <div class="aipg-row" style="margin-top:10px;">
          <div class="aipg-col">
            <label>Extra details</label>
            <input id="aipg-extra" type="text" value="${escHtml(state.extra)}" placeholder="e.g. ultra detailed, 8k" />
          </div>
          <div class="aipg-col">
            <label>Negative prompt</label>
            <input id="aipg-negative" type="text" value="${escHtml(state.negative)}" placeholder="e.g. blurry, low quality" />
          </div>
        </div>
        <div class="aipg-row" style="margin-top:12px;">
          <button id="aipg-gen" class="aipg-btn primary">Generate prompt</button>
          <button id="aipg-copy" class="aipg-btn secondary">Copy result</button>
          <button id="aipg-download" class="aipg-btn secondary">Download .txt</button>
          <button id="aipg-clear" class="aipg-btn danger">Clear</button>
        </div>
        <p class="aipg-hint">Tip: the subject field drives the prompt. Add specifics like "a cyberpunk street, rainy, neon signs, cinematic" for better results.</p>
      </section>

      <section class="aipg-card">
        <div id="aipg-result-out" class="aipg-result" style="display:none;"></div>
        <div id="aipg-empty" class="aipg-empty">Generate a prompt to see it here.</div>
      </section>

      <section class="aipg-card">
        <p style="margin:0 0 8px;color:var(--muted);font-size:0.86rem;">Share this exact prompt setup via link:</p>
        <div class="aipg-link" id="aipg-link-out">${location.origin}${location.pathname}</div>
        <div class="aipg-row" style="margin-top:10px;">
          <button id="aipg-link-copy" class="aipg-btn secondary">Copy link</button>
        </div>
        <p class="aipg-hint">Subject and settings are encoded in the URL hash — nothing is sent to a server.</p>
      </section>

      <section style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.82rem;line-height:1.5;">
          <strong>Privacy:</strong> 100% client-side. All prompt building happens in your browser — nothing is uploaded, nothing is stored on a server.
        </p>
      </section>
    </div>`;

  const q = (s) => container.querySelector(s);
  const genSel = q('#aipg-generator');
  const aspectSel = q('#aipg-aspect');
  const subjectIn = q('#aipg-subject');
  const styleIn = q('#aipg-style');
  const lightingIn = q('#aipg-lighting');
  const cameraIn = q('#aipg-camera');
  const extraIn = q('#aipg-extra');
  const negativeIn = q('#aipg-negative');
  const resultOut = q('#aipg-result-out');
  const emptyOut = q('#aipg-empty');
  const linkOut = q('#aipg-link-out');

  genSel.value = state.generator;
  aspectSel.value = state.aspect;
  styleIn.value = state.style;
  lightingIn.value = state.lighting;
  cameraIn.value = state.camera;
  extraIn.value = state.extra;
  negativeIn.value = state.negative;

  const buildPrompt = () => {
    const g = GENERATORS.find(x => x.key === genSel.value) || GENERATORS[0];
    const subject = subjectIn.value.trim();
    if (!subject) return null;
    const parts = [subject, styleIn.value, lightingIn.value, cameraIn.value, extraIn.value.trim()].filter(Boolean);
    let prompt = parts.join(', ');
    if (negativeIn.value.trim()) prompt += ' --no ' + negativeIn.value.trim();
    if (g.suffix) prompt += ' ' + g.suffix;
    prompt += ' --ar ' + aspectSel.value;
    return { generator: g.label, prompt };
  };

  const render = () => {
    const res = buildPrompt();
    if (!res) {
      resultOut.style.display = 'none';
      emptyOut.style.display = '';
      linkOut.textContent = location.origin + location.pathname;
      return;
    }
    emptyOut.style.display = 'none';
    resultOut.style.display = '';
    resultOut.textContent = res.prompt;
    const hash = '#gen=' + encodeURIComponent(genSel.value) +
      '&sub=' + encodeURIComponent(subjectIn.value) +
      '&sty=' + encodeURIComponent(styleIn.value) +
      '&lgt=' + encodeURIComponent(lightingIn.value) +
      '&cam=' + encodeURIComponent(cameraIn.value) +
      '&asp=' + encodeURIComponent(aspectSel.value) +
      '&ext=' + encodeURIComponent(extraIn.value) +
      '&neg=' + encodeURIComponent(negativeIn.value);
    linkOut.textContent = location.origin + location.pathname + hash;
  };

  const saveState = () => {
    localStorage.setItem('aipg:state', JSON.stringify({
      generator: genSel.value,
      aspect: aspectSel.value,
      style: styleIn.value,
      lighting: lightingIn.value,
      camera: cameraIn.value,
      extra: extraIn.value,
      negative: negativeIn.value,
      version: 1
    }));
  };

  const applyHash = () => {
    const hash = location.hash || '';
    const params = {};
    hash.slice(1).split('&').forEach((part) => {
      const eq = part.indexOf('=');
      if (eq > 0) params[part.slice(0, eq)] = decodeURIComponent(part.slice(eq + 1));
    });
    if (params.gen) genSel.value = params.gen;
    if (params.sub) subjectIn.value = params.sub;
    if (params.sty) styleIn.value = params.sty;
    if (params.lgt) lightingIn.value = params.lgt;
    if (params.cam) cameraIn.value = params.cam;
    if (params.asp) aspectSel.value = params.asp;
    if (params.ext) extraIn.value = params.ext;
    if (params.neg) negativeIn.value = params.neg;
  };

  const wired = () => {
    [genSel, aspectSel, subjectIn, styleIn, lightingIn, cameraIn, extraIn, negativeIn].forEach((el) => {
      const ev = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(ev, () => { render(); saveState(); });
    });
    q('#aipg-gen').onclick = () => { render(); saveState(); };
    q('#aipg-copy').onclick = () => {
      const res = buildPrompt();
      if (res) copyText(res.prompt, q('#aipg-copy'));
    };
    q('#aipg-download').onclick = () => {
      const res = buildPrompt();
      if (res) downloadText(res.prompt, 'ai-image-prompt.txt', 'text/plain');
    };
    q('#aipg-clear').onclick = () => {
      subjectIn.value = '';
      extraIn.value = '';
      negativeIn.value = '';
      render(); saveState();
    };
    q('#aipg-link-copy').onclick = () => copyText(linkOut.textContent, q('#aipg-link-copy'));
  };

  applyHash();
  wired();
  render();
}
