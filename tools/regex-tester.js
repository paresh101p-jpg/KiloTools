/*
 * Regex Tester & Debugger — 100% client-side.
 * Tests JavaScript regular expressions with live match highlighting,
 * capture group inspection, flags (g, i, m, s, u), presets, and replace mode.
 * Nothing ever leaves the browser.
 */

const PRESETS = [
  { label: 'Email', pattern: '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}', flags: 'g', sample: 'Contact us at hello@toolsmaya.com or support@example.org.' },
  { label: 'URL', pattern: 'https?:\\/\\/[\\w.-]+(?:\\.[\\w\\.-]+)+[\\w\\-._~:/?#[\\]@!$&\'()*+,;=.]*', flags: 'g', sample: 'Visit https://toolsmaya.com/blog/ or http://example.org/test?a=1.' },
  { label: 'IPv4', pattern: '\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b', flags: 'g', sample: 'Server IPs: 192.168.1.1 and 10.0.0.254 (invalid: 999.1.1).' },
  { label: 'Date (YYYY-MM-DD)', pattern: '(\\d{4})-(\\d{2})-(\\d{2})', flags: 'g', sample: 'Events on 2026-12-09 and 2027-01-15.' },
  { label: 'Hex Color', pattern: '#(?:[0-9a-fA-F]{3}){1,2}\\b', flags: 'gi', sample: 'Colors: #fff, #0f172a, #3b82f6.' }
];

export function mount(container) {
  container.textContent = '';

  const wrap = document.createElement('div');
  wrap.className = 'tool-shell';
  wrap.style.cssText = 'width:100%;max-width:920px;margin:0 auto;display:flex;flex-direction:column;gap:14px;min-width:0;';

  // Pattern + flags row
  const patRow = document.createElement('div');
  patRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;width:100%;';

  const patInput = document.createElement('input');
  patInput.type = 'text';
  patInput.className = 'tool-input';
  patInput.value = PRESETS[0].pattern;
  patInput.placeholder = 'Enter regex pattern (without /.../)';
  patInput.style.cssText = 'flex:1;min-width:200px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:14px;';

  const flagsInput = document.createElement('input');
  flagsInput.type = 'text';
  flagsInput.className = 'tool-input';
  flagsInput.value = 'g';
  flagsInput.placeholder = 'flags (gimsu)';
  flagsInput.style.cssText = 'width:90px;font-family:monospace;font-size:14px;text-align:center;';

  patRow.append(patInput, flagsInput);

  // Presets
  const presetsRow = document.createElement('div');
  presetsRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;';
  const pLbl = document.createElement('span');
  pLbl.textContent = 'Presets:';
  pLbl.style.cssText = 'font-size:12px;font-weight:600;opacity:0.8;';
  presetsRow.appendChild(pLbl);

  PRESETS.forEach(p => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn-secondary';
    b.textContent = p.label;
    b.style.cssText = 'padding:5px 10px;font-size:12px;border-radius:6px;cursor:pointer;';
    b.addEventListener('click', () => {
      patInput.value = p.pattern;
      flagsInput.value = p.flags;
      testIn.value = p.sample;
      run();
    });
    presetsRow.appendChild(b);
  });

  // Test string
  const testLbl = document.createElement('label');
  testLbl.textContent = 'Test String';
  testLbl.style.cssText = 'font-size:13px;font-weight:600;';
  const testIn = document.createElement('textarea');
  testIn.className = 'tool-input';
  testIn.rows = 5;
  testIn.value = PRESETS[0].sample;
  testIn.placeholder = 'Paste text to test against your regex...';
  testIn.style.cssText = 'width:100%;box-sizing:border-box;font-family:monospace;font-size:13px;';

  // Highlighted preview
  const hlLbl = document.createElement('div');
  hlLbl.textContent = 'Highlighted Matches';
  hlLbl.style.cssText = 'font-size:13px;font-weight:600;';
  const hlBox = document.createElement('div');
  hlBox.style.cssText = 'padding:12px;border-radius:8px;border:1px solid var(--border, #e2e8f0);font-family:monospace;font-size:13px;white-space:pre-wrap;word-break:break-word;line-height:1.6;';

  // Matches & groups list
  const matchesLbl = document.createElement('div');
  matchesLbl.textContent = 'Matches & Capture Groups';
  matchesLbl.style.cssText = 'font-size:13px;font-weight:600;';
  const matchesList = document.createElement('div');
  matchesList.style.cssText = 'display:flex;flex-direction:column;gap:6px;font-family:monospace;font-size:12px;';

  // Replace mode
  const repRow = document.createElement('div');
  repRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;';
  const repIn = document.createElement('input');
  repIn.type = 'text';
  repIn.className = 'tool-input';
  repIn.placeholder = 'Replacement string (optional, e.g. [$1])';
  repIn.style.cssText = 'flex:1;min-width:200px;font-family:monospace;font-size:13px;';
  const repOut = document.createElement('div');
  repOut.style.cssText = 'padding:10px 12px;border-radius:8px;border:1px solid var(--border, #e2e8f0);font-family:monospace;font-size:13px;white-space:pre-wrap;word-break:break-word;display:none;';
  repRow.append(repIn);

  const status = document.createElement('div');
  status.style.cssText = 'font-size:12px;font-weight:600;';

  const run = () => {
    hlBox.textContent = '';
    matchesList.textContent = '';
    const pat = patInput.value;
    const fl = flagsInput.value.replace(/[^gimsuy]/g, '');
    const text = testIn.value;

    if (!pat) {
      hlBox.textContent = text;
      status.textContent = 'Enter a regex pattern.';
      status.style.color = '';
      repOut.style.display = 'none';
      return;
    }

    let re;
    try {
      re = new RegExp(pat, fl);
    } catch (err) {
      hlBox.textContent = text;
      status.textContent = `Invalid Regex: ${err.message}`;
      status.style.color = '#dc2626';
      repOut.style.display = 'none';
      return;
    }

    const matches = [];
    if (fl.includes('g')) {
      let m;
      let guard = 0;
      while ((m = re.exec(text)) !== null && guard < 500) {
        guard++;
        matches.push({ index: m.index, text: m[0], groups: m.slice(1) });
        if (m[0].length === 0) re.lastIndex++;
      }
    } else {
      const m = re.exec(text);
      if (m) matches.push({ index: m.index, text: m[0], groups: m.slice(1) });
    }

    status.style.color = '';
    status.textContent = `${matches.length} match(es) found.`;

    // Build highlighted nodes safely
    let cursor = 0;
    matches.forEach((m, idx) => {
      if (m.index > cursor) {
        hlBox.appendChild(document.createTextNode(text.slice(cursor, m.index)));
      }
      const mark = document.createElement('mark');
      mark.textContent = m.text;
      mark.style.cssText = 'background:#fde047;color:#0f172a;padding:1px 2px;border-radius:3px;';
      hlBox.appendChild(mark);
      cursor = m.index + m.text.length;

      const item = document.createElement('div');
      item.style.cssText = 'padding:6px 10px;border-radius:6px;border:1px solid var(--border, #e2e8f0);';
      const grpText = m.groups.length ? ` | Groups: [${m.groups.map(g => g === undefined ? 'undefined' : JSON.stringify(g)).join(', ')}]` : '';
      item.textContent = `#${idx + 1} @ index ${m.index}: ${JSON.stringify(m.text)}${grpText}`;
      matchesList.appendChild(item);
    });
    if (cursor < text.length) {
      hlBox.appendChild(document.createTextNode(text.slice(cursor)));
    }

    if (repIn.value) {
      repOut.style.display = 'block';
      repOut.textContent = 'Replaced: ' + text.replace(new RegExp(pat, fl), repIn.value);
    } else {
      repOut.style.display = 'none';
    }
  };

  [patInput, flagsInput, testIn, repIn].forEach(el => el.addEventListener('input', run));
  run();

  wrap.append(patRow, presetsRow, status, testLbl, testIn, hlLbl, hlBox, matchesLbl, matchesList, repRow, repOut);
  container.appendChild(wrap);

  if (window.MayaShare && typeof window.MayaShare.attach === 'function') {
    window.MayaShare.attach(wrap, { slug: 'regex-tester', title: 'Regex Tester & Debugger' });
  }
}
