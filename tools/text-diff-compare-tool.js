/*
 * Text Diff & Side-by-Side Compare
 * Compare two texts line-by-line to highlight additions and removals 100% client-side.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .td-wrap { display: flex; flex-direction: column; gap: 14px; }
      .td-bar { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 12px; }
      .td-bar label { font-size: .82rem; font-weight: 700; color: #334155; display: flex; align-items: center; gap: 6px; cursor: pointer; }
      .td-btns { display: flex; gap: 8px; flex-wrap: wrap; margin-left: auto; }
      .td-btn { padding: 8px 14px; border-radius: 10px; border: 1px solid #cbd5e1; background: #f8fafc; font: inherit; font-size: .84rem; font-weight: 700; cursor: pointer; }
      .td-btn.primary { background: #0f172a; color: #fff; border-color: #0f172a; }
      .td-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
      @media (max-width: 780px) { .td-grid { grid-template-columns: 1fr; } }
      .td-box { display: flex; flex-direction: column; gap: 6px; }
      .td-box label { font-size: .82rem; font-weight: 700; color: #334155; }
      .td-box textarea { width: 100%; min-height: 200px; padding: 12px; border: 1px solid #cbd5e1; border-radius: 12px; font-family: ui-monospace, monospace; font-size: .84rem; resize: vertical; background: #fff; }
      .td-out { background: #0f172a; color: #e2e8f0; border-radius: 12px; padding: 12px; font-family: ui-monospace, monospace; font-size: .82rem; overflow-x: auto; max-height: 360px; overflow-y: auto; }
      .td-line { padding: 2px 8px; white-space: pre-wrap; word-break: break-word; border-radius: 4px; }
      .td-add { background: rgba(16, 185, 129, 0.22); color: #6ee7b7; }
      .td-rem { background: rgba(239, 68, 68, 0.22); color: #fca5a5; }
      .td-prog { display: none; width: 100%; background: #e2e8f0; border-radius: 999px; height: 7px; overflow: hidden; }
      .td-prog.show { display: block; }
      .td-prog i { display: block; height: 100%; width: 0%; background: #10b981; transition: width .15s; }
      .td-status { font-size: .82rem; color: #475569; min-height: 18px; }
    </style>
    <div class="td-wrap">
      <div class="td-bar">
        <label><input type="checkbox" id="tdTrim" /> Ignore Whitespace</label>
        <label><input type="checkbox" id="tdCase" /> Ignore Case</label>
        <div class="td-btns">
          <button type="button" class="td-btn" id="tdSample">Load Sample</button>
          <button type="button" class="td-btn" id="tdClear">Clear</button>
          <button type="button" class="td-btn primary" id="tdDownload">Download Diff (.txt)</button>
        </div>
      </div>
      <div class="td-grid">
        <div class="td-box">
          <label for="tdA">Original Text</label>
          <textarea id="tdA" placeholder="Paste original text here..."></textarea>
        </div>
        <div class="td-box">
          <label for="tdB">Modified Text</label>
          <textarea id="tdB" placeholder="Paste modified text here..."></textarea>
        </div>
      </div>
      <div class="td-prog" id="tdProg"><i id="tdBar"></i></div>
      <div class="td-status" id="tdStatus">Paste text in both boxes to see differences.</div>
      <div class="td-out" id="tdOut"></div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  let lastDiffText = '';

  function norm(s) {
    let out = s;
    if ($('tdTrim').checked) out = out.trim().replace(/\s+/g, ' ');
    if ($('tdCase').checked) out = out.toLowerCase();
    return out;
  }

  function computeDiff() {
    const aLines = $('tdA').value.split('\n');
    const bLines = $('tdB').value.split('\n');
    const out = $('tdOut');
    out.innerHTML = '';

    const n = aLines.length, m = bLines.length;
    const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        if (norm(aLines[i]) === norm(bLines[j])) dp[i][j] = dp[i + 1][j + 1] + 1;
        else dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }

    let i = 0, j = 0, added = 0, removed = 0;
    const report = [];
    while (i < n || j < m) {
      if (i < n && j < m && norm(aLines[i]) === norm(bLines[j])) {
        const div = document.createElement('div');
        div.className = 'td-line';
        div.textContent = '  ' + aLines[i];
        out.appendChild(div);
        report.push('  ' + aLines[i]);
        i++; j++;
      } else if (j < m && (i === n || dp[i][j + 1] >= dp[i + 1][j])) {
        const div = document.createElement('div');
        div.className = 'td-line td-add';
        div.textContent = '+ ' + bLines[j];
        out.appendChild(div);
        report.push('+ ' + bLines[j]);
        added++; j++;
      } else {
        const div = document.createElement('div');
        div.className = 'td-line td-rem';
        div.textContent = '- ' + aLines[i];
        out.appendChild(div);
        report.push('- ' + aLines[i]);
        removed++; i++;
      }
    }
    lastDiffText = report.join('\n');
    $('tdStatus').textContent = `+${added} added, -${removed} removed`;
  }

  $('tdSample').onclick = () => {
    $('tdA').value = 'Tools Maya\nFree online utilities\nNo login required\nFast & private';
    $('tdB').value = 'Tools Maya\nFree online browser utilities\nNo login or signup required\nFast & 100% private';
    computeDiff();
  };

  $('tdClear').onclick = () => {
    $('tdA').value = '';
    $('tdB').value = '';
    $('tdOut').innerHTML = '';
    lastDiffText = '';
    $('tdStatus').textContent = 'Cleared.';
  };

  $('tdDownload').onclick = () => {
    if (!lastDiffText) return;
    $('tdProg').classList.add('show');
    $('tdBar').style.width = '50%';
    $('tdStatus').textContent = 'Preparing diff report… 50%';
    setTimeout(() => {
      const blob = new Blob([lastDiffText], { type: 'text/plain' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'text-diff-report.txt';
      a.click();
      $('tdBar').style.width = '100%';
      $('tdStatus').textContent = 'Downloaded — 100%';
    }, 60);
  };

  $('tdA').oninput = computeDiff;
  $('tdB').oninput = computeDiff;
  $('tdTrim').onchange = computeDiff;
  $('tdCase').onchange = computeDiff;
}
