export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:12px;max-width:480px;">
      <label>Length: <span id="pw-len-val">16</span>
        <input id="pw-len" type="range" min="8" max="64" value="16" style="width:100%" />
      </label>
      <div style="display:flex;gap:8px;">
        <input id="pw-out" type="text" readonly style="flex:1;padding:10px;border:1px solid var(--border);border-radius:6px;background:var(--bg);color:var(--text);font-family:monospace;" />
        <button id="pw-gen" class="btn-primary">Generate</button>
        <button id="pw-copy" class="btn-ghost">Copy</button>
      </div>
    </div>
  `;

  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*_-+=';
  const gen = () => {
    const len = Number(container.querySelector('#pw-len').value);
    container.querySelector('#pw-len-val').textContent = len;
    const arr = new Uint32Array(len);
    crypto.getRandomValues(arr);
    container.querySelector('#pw-out').value = Array.from(arr, (n) => chars[n % chars.length]).join('');
  };

  container.querySelector('#pw-len').addEventListener('input', gen);
  container.querySelector('#pw-gen').addEventListener('click', gen);
  container.querySelector('#pw-copy').addEventListener('click', () => {
    navigator.clipboard?.writeText(container.querySelector('#pw-out').value);
  });
  gen();
}
