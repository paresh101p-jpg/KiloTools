/*
 * Fortnite Creative Island Code Validator — 100% client-side.
 * Validate and format Fortnite Creative island codes (12-12-12).
 * No uploads, no sign-up, no watermark.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .fic{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:1100px;margin:0 auto;color:#1f2937}
      .fic *{box-sizing:border-box}
      .fic h2{margin:0 0 6px;font-size:1.6rem;color:#111827}
      .fic .sub{margin:0 0 12px;color:#4b5563;line-height:1.5}
      .fic .pill{display:inline-block;background:#fef3c7;color:#92400e;border:1px solid #fcd34d;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;margin-bottom:10px}
      .fic .card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
      .fic .row{display:flex;flex-wrap:wrap;gap:12px}
      .fic .field{flex:1 1 260px;min-width:0}
      .fic label{display:block;font-weight:600;font-size:.88rem;margin-bottom:6px;color:#374151}
      .fic input[type="text"]{width:100%;padding:10px 12px;border:1px solid #d1d5db;border-radius:10px;font-size:1rem;min-width:0;background:#fff;font-variant-numeric:tabular-nums}
      .fic input:focus{outline:2px solid #2563eb;outline-offset:1px;border-color:#2563eb}
      .fic .btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
      .fic button{border:0;border-radius:10px;padding:10px 16px;font-weight:700;font-size:.92rem;cursor:pointer}
      .fic .primary{background:#2563eb;color:#fff}.fic .primary:hover{background:#1d4ed8}
      .fic .secondary{background:#e5e7eb;color:#1f2937}.fic .secondary:hover{background:#d1d5db}
      .fic button:disabled{opacity:.55;cursor:not-allowed}
      .fic .status{margin-top:10px;padding:10px 12px;border-radius:10px;font-size:.9rem;display:none}
      .fic .status.show{display:block}.fic .status.info{background:#eff6ff;color:#1e40af;border:1px solid #bfdbfe}
      .fic .status.ok{background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0}
      .fic .status.error{background:#fef2f2;color:#991b1b;border:1px solid #fecaca}
      .fic .result{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-top:12px}
      .fic .resultrow{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0}
      .fic .resultrow:last-child{border-bottom:none}
      .fic .resultlabel{color:#6b7280;font-size:.9rem}
      .fic .resultvalue{font-weight:700;color:#111827;font-variant-numeric:tabular-nums}
      .fic .codebox{display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid #e2e8f0;border-radius:10px;background:#fff;margin-top:10px}
      .fic .code{font-size:1.15rem;font-weight:800;color:#111827;letter-spacing:.06em;flex:1}
      .fic .copybtn{border:1px solid #d1d5db;background:#fff;color:#374151;border-radius:8px;padding:6px 10px;font-size:.85rem;cursor:pointer;white-space:nowrap}
      .fic .copybtn:hover{background:#f3f4f6}
      .fic .copied{color:#065f46}
      .fic .example{font-size:.82rem;color:#6b7280;margin-top:4px}
      .fic .small{font-size:.8rem;color:#6b7280;line-height:1.5;margin-top:8px}
      @media (max-width:640px){.fic h2{font-size:1.35rem}.fic .card{padding:12px}}
    </style>
    <div class="fic">
      <span class="pill">100% Private · Runs in your browser</span>
      <h2>Fortnite Island Code Validator</h2>
      <p class="sub">Validate and format Fortnite Creative island codes. Enter a code like 1234-5678-9012 and check if it is valid.</p>

      <div class="card">
        <div class="row">
          <div class="field"><label for="ficCode">Island code</label><input id="ficCode" type="text" placeholder="1234-5678-9012" maxlength="14" /></div>
          <div class="field" style="flex:0 0 150px;display:flex;flex-direction:column;justify-content:flex-end"><label style="visibility:hidden">x</label><button id="ficCheck" class="primary">Validate</button></div>
        </div>
        <div id="ficStatus" class="status" role="status" aria-live="polite"></div>
      </div>

      <div class="result" id="ficResult" style="display:none">
        <div class="resultrow"><span class="resultlabel">Raw input</span><span class="resultvalue" id="ficOutRaw">—</span></div>
        <div class="resultrow"><span class="resultlabel">Formatted code</span><span class="resultvalue" id="ficOutFormatted">—</span></div>
        <div class="resultrow"><span class="resultlabel">Valid</span><span class="resultvalue" id="ficOutValid">—</span></div>
      </div>

      <div class="codebox" id="ficCodeBox" style="display:none">
        <span class="code" id="ficCodeDisplay">—</span>
        <button class="copybtn" id="ficCopy">Copy</button>
      </div>

      <div class="example">Format: XXXX-XXXX-XXXX (12 digits separated by hyphens). Island codes are used in Fortnite Creative to join published islands.</div>
      <div class="small">This tool only checks the code format — it does not verify whether an island exists or is published in Fortnite Creative.</div>
    </div>
  `;

  const input = document.getElementById('ficCode');
  const btnCheck = document.getElementById('ficCheck');
  const status = document.getElementById('ficStatus');
  const result = document.getElementById('ficResult');
  const outRaw = document.getElementById('ficOutRaw');
  const outFormatted = document.getElementById('ficOutFormatted');
  const outValid = document.getElementById('ficOutValid');
  const codeBox = document.getElementById('ficCodeBox');
  const codeDisplay = document.getElementById('ficCodeDisplay');
  const btnCopy = document.getElementById('ficCopy');

  function setStatus(msg, kind) {
    status.textContent = msg || '';
    status.className = 'status show ' + (kind || 'info');
  }
  function clearStatus() {
    status.textContent = '';
    status.className = 'status';
  }
  function formatCode(raw) {
    const digits = raw.replace(/\D/g, '');
    const groups = [];
    for (let i = 0; i < digits.length; i += 4) {
      groups.push(digits.slice(i, i + 4));
    }
    return groups.join('-');
  }
  function isValid(raw) {
    const digits = raw.replace(/\D/g, '');
    return digits.length === 12;
  }
  function check() {
    const raw = input.value.trim();
    const formatted = formatCode(raw);
    const valid = isValid(raw);

    outRaw.textContent = raw || '(empty)';
    outFormatted.textContent = formatted;
    outValid.textContent = valid ? 'Yes' : 'No';
    outValid.className = 'resultvalue' + (valid ? ' ok-valid' : '');

    if (valid) {
      codeBox.style.display = 'flex';
      codeDisplay.textContent = formatted;
      setStatus('Valid island code format.', 'ok');
    } else {
      codeBox.style.display = 'none';
      setStatus(raw ? 'Invalid format — needs 12 digits.' : 'Enter an island code.', raw ? 'error' : 'info');
    }
    result.style.display = 'block';
  }
  btnCheck.addEventListener('click', check);
  input.addEventListener('input', check);
  input.addEventListener('keypress', function(e) { if (e.key === 'Enter') check(); });

  btnCopy.addEventListener('click', function() {
    navigator.clipboard.writeText(codeDisplay.textContent).then(function() {
      const prev = btnCopy.textContent;
      btnCopy.textContent = 'Copied!';
      btnCopy.classList.add('copied');
      setTimeout(function() { btnCopy.textContent = prev; btnCopy.classList.remove('copied'); }, 1200);
    });
  });

  check();
}