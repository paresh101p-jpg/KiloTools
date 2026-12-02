export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;">
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button id="pw-mode-pass" class="cat-tab active">Password</button>
        <button id="pw-mode-phrase" class="cat-tab">Passphrase</button>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <input id="pw-out" type="text" readonly style="flex:1 1 200px;min-width:0;padding:10px;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);font-family:monospace;font-size:1rem;" />
        <button id="pw-gen" class="btn-primary">Generate</button>
        <button id="pw-copy" class="btn-ghost">Copy</button>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:0.82rem;color:var(--muted);">
        <span id="pw-strength">Strength: Very Strong</span>
        <span id="pw-copied"></span>
      </div>
      <label style="font-size:0.88rem;">Length: <strong id="pw-len-val">16</strong>
        <input id="pw-len" type="range" min="8" max="64" value="16" style="width:100%" />
      </label>
      <div id="pw-opts" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;font-size:0.85rem;">
        <label><input id="pw-upper" type="checkbox" checked /> Uppercase (A-Z)</label>
        <label><input id="pw-lower" type="checkbox" checked /> Lowercase (a-z)</label>
        <label><input id="pw-num" type="checkbox" checked /> Numbers (0-9)</label>
        <label><input id="pw-sym" type="checkbox" checked /> Symbols (!@#$)</label>
        <label><input id="pw-ambig" type="checkbox" /> Exclude Ambiguous (0O1lI)</label>
      </div>
    </div>
  `;

  const words = ['amber','bridge','canyon','delta','eagle','forest','granite','harbor','indigo','jasper','knight','lantern','meadow','nebula','oak','prism','quartz','river','summit','timber','umbra','valley','willow','zenith'];
  let mode = 'password';

  const getPool = () => {
    let pool = '';
    if (container.querySelector('#pw-upper').checked) pool += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (container.querySelector('#pw-lower').checked) pool += 'abcdefghijklmnopqrstuvwxyz';
    if (container.querySelector('#pw-num').checked) pool += '0123456789';
    if (container.querySelector('#pw-sym').checked) pool += '!@#$%^&*_-+=?';
    if (container.querySelector('#pw-ambig').checked) pool = pool.replace(/[0O1lI]/g, '');
    return pool || 'abcdefghijklmnopqrstuvwxyz';
  };

  const gen = () => {
    const len = Number(container.querySelector('#pw-len').value);
    container.querySelector('#pw-len-val').textContent = mode === 'phrase' ? `${Math.max(4, Math.min(10, Math.round(len / 4)))} words` : len;
    let out = '';
    if (mode === 'phrase') {
      const wc = Math.max(4, Math.min(10, Math.round(len / 4)));
      const arr = new Uint32Array(wc);
      crypto.getRandomValues(arr);
      out = Array.from(arr, (n) => words[n % words.length]).join('-');
    } else {
      const pool = getPool();
      const arr = new Uint32Array(len);
      crypto.getRandomValues(arr);
      out = Array.from(arr, (n) => pool[n % pool.length]).join('');
    }
    container.querySelector('#pw-out').value = out;
    const score = out.length >= 16 ? 'Very Strong' : out.length >= 12 ? 'Strong' : 'Fair';
    container.querySelector('#pw-strength').textContent = `Strength: ${score}`;
  };

  container.querySelector('#pw-mode-pass').onclick = (e) => {
    mode = 'password';
    e.target.classList.add('active');
    container.querySelector('#pw-mode-phrase').classList.remove('active');
    container.querySelector('#pw-opts').style.display = 'grid';
    gen();
  };
  container.querySelector('#pw-mode-phrase').onclick = (e) => {
    mode = 'phrase';
    e.target.classList.add('active');
    container.querySelector('#pw-mode-pass').classList.remove('active');
    container.querySelector('#pw-opts').style.display = 'none';
    gen();
  };

  ['#pw-len', '#pw-upper', '#pw-lower', '#pw-num', '#pw-sym', '#pw-ambig'].forEach((s) => {
    container.querySelector(s).addEventListener('input', gen);
  });
  container.querySelector('#pw-gen').addEventListener('click', gen);
  container.querySelector('#pw-copy').addEventListener('click', () => {
    navigator.clipboard?.writeText(container.querySelector('#pw-out').value);
    container.querySelector('#pw-copied').textContent = 'Copied!';
    setTimeout(() => (container.querySelector('#pw-copied').textContent = ''), 1500);
  });
  gen();
}
