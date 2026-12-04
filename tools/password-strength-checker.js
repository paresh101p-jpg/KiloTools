/*
 * Password Strength Checker — 100% client-side.
 * Checks password strength locally: entropy, length, charset mix, common
 * patterns. Nothing is sent anywhere — your password never leaves the page.
 */

const inputStyle = 'width:100%;padding:12px;margin-top:8px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.95rem;box-sizing:border-box;font-family:inherit;';
const smallBtn = 'padding:9px 16px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.85rem;font-weight:700;cursor:pointer;';
const toggleRow = 'display:flex;align-items:center;gap:10px;margin-top:8px;font-size:0.88rem;';
const barTrack = 'height:6px;background:var(--bg);border:1px solid var(--border-outer);border-radius:4px;overflow:hidden;margin-top:6px;';
const barFill = 'height:100%;width:0%;transition:width .25s,background .25s;';

const LEVELS = [
  { label: 'बहुत कमज़ोर', color: 'var(--danger)' },
  { label: 'कमज़ोर', color: '#e8944a' },
  { label: 'मध्यम', color: 'var(--warning)' },
  { label: 'मज़बूत', color: '#4caf74' },
  { label: 'बहुत मज़बूत', color: 'var(--success)' },
];

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">पासवर्ड स्ट्रेंथ चेकर</h3>
        <p style="margin:0 0 12px;font-size:0.86rem;color:var(--muted);">पासवर्ड डालें, तुरंत स्ट्रेंथ स्कोर देखें। पासवर्ड कभी पेज से बाहर नहीं जाता।</p>
        <div style="position:relative;">
          <input type="password" id="psw-password" placeholder="पासवर्ड डालें…" style="${inputStyle}"/>
          <button type="button" id="psw-toggle" style="position:absolute;right:10px;top:50%;transform:translateY(-50%);${smallBtn}">दिखाएं</button>
        </div>
        <div style="${toggleRow}">
          <input type="checkbox" id="psw-entropy" checked style="width:18px;height:18px;accent-color:var(--primary);cursor:pointer;"/>
          <label style="margin:0;cursor:pointer;">एन्ट्रॉपी स्कोर दिखाएं</label>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">स्ट्रेंथ मीटर</h3>
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
          <div style="font-size:0.85rem;color:var(--muted);width:70px;">स्ट्रेंथ</div>
          <div style="${barTrack}"><div id="psw-bar" style="${barFill}"></div></div>
          <span id="psw-level" style="font-weight:800;">—</span>
        </div>
        <div id="psw-score" style="font-size:0.8rem;color:var(--muted);margin-bottom:8px;"></div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          <div id="psw-checks" style="flex:1;min-width:140px;font-size:0.78rem;color:var(--muted);line-height:1.6;"></div>
        </div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 10px;font-size:1.05rem;">सुधार के सुझाव</h3>
        <div id="psw-tips" style="font-size:0.8rem;color:var(--muted);line-height:1.6;"></div>
      </section>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);

  // toggle show/hide
  const toggle = $('psw-toggle');
  const pwd = $('psw-password');
  let showing = false;
  toggle.addEventListener('click', () => {
    showing = !showing;
    pwd.type = showing ? 'text' : 'password';
    toggle.textContent = showing ? 'छिपाएं' : 'दिखाएं';
  });

  const COMMON = [
    'password','123456','123456789','qwerty','abc123','monkey','dragon',
    'master','login','welcome','admin','letmein','football','iloveyou',
    'starwars','access','hello','charlie','robert','thomas','hockey',
    'ranger','daniel','buster','robert','soccer','harley','batman',
    'andrew','tigger','sunshine','jordan','harry','matthew','gandhi',
    'india','delhi','mumbai','password123','admin123','12345678',
    '1234567890','qwertyuiop','asdfghjkl','zxcvbnm','1q2w3e4r',
  ];

  const seqUp = 'abcdefghijklmnopqrstuvwxyz';
  const seqDown = seqUp.split('').reverse().join('');
  const numSeq = '0123456789';
  const numSeqRev = numSeq.split('').reverse().join('');
  const kbRows = ['qwertyuiop','asdfghjkl','zxcvbnm'];

  function hasLower(p){ return /[a-z]/.test(p); }
  function hasUpper(p){ return /[A-Z]/.test(p); }
  function hasDigit(p){ return /[0-9]/.test(p); }
  function hasSymbol(p){ return /[^a-zA-Z0-9]/.test(p); }

  function entropy(p) {
    let pool = 0;
    if (hasLower(p)) pool += 26;
    if (hasUpper(p)) pool += 26;
    if (hasDigit(p)) pool += 10;
    if (hasSymbol(p)) pool += 32; // printable symbols approx
    if (pool === 0) return 0;
    return p.length * Math.log2(pool);
  }

  function isSequential(p) {
    const pl = p.toLowerCase();
    for (let i = 0; i < pl.length - 2; i++) {
      const a = pl.charCodeAt(i), b = pl.charCodeAt(i+1), c = pl.charCodeAt(i+2);
      if (Math.abs(b - a) === 1 && Math.abs(c - b) === 1) return true;
    }
    // keyboard rows
    for (const row of kbRows) {
      for (let i = 0; i < pl.length - 2; i++) {
        const sub = pl.slice(i, i+3);
        if (row.includes(sub) || row.split('').reverse().join('').includes(sub)) return true;
      }
    }
    return false;
  }

  function repeatedCount(p) {
    let max = 1, cur = 1;
    for (let i = 1; i < p.length; i++) {
      if (p[i] === p[i-1]) { cur++; max = Math.max(max, cur); } else cur = 1;
    }
    return max;
  }

  function commonMatch(p) {
    const pl = p.toLowerCase();
    for (const c of COMMON) if (pl.includes(c) || c.includes(pl)) return c;
    return null;
  }

  function analyze(p) {
    if (!p || p.length === 0) return null;
    const checks = [];
    if (p.length >= 8) checks.push({ ok: true, txt: 'कम से कम 8 कैरेक्टर' });
    else checks.push({ ok: false, txt: 'कम से कम 8 कैरेक्टर जोड़ें' });
    if (hasLower(p)) checks.push({ ok: true, txt: 'लोअरकेस अक्षर' });
    else checks.push({ ok: false, txt: 'लोअरकेस अक्षर जोड़ें' });
    if (hasUpper(p)) checks.push({ ok: true, txt: 'अपरकेस अक्षर' });
    else checks.push({ ok: false, txt: 'अपरकेस अक्षर जोड़ें' });
    if (hasDigit(p)) checks.push({ ok: true, txt: 'अंक' });
    else checks.push({ ok: false, txt: 'अंक जोड़ें' });
    if (hasSymbol(p)) checks.push({ ok: true, txt: 'विशेष कैरेक्टर' });
    else checks.push({ ok: false, txt: 'विशेष कैरेक्टर जोड़ें' });
    if (!isSequential(p)) checks.push({ ok: true, txt: 'कोई क्रमबद्ध अनुक्रम नहीं' });
    else checks.push({ ok: false, txt: 'क्रमबद्ध / कीबोर्ड अनुक्रम से बचें' });
    if (repeatedCount(p) < 3) checks.push({ ok: true, txt: 'बार-बार दोहराया कैरेक्टर नहीं' });
    else checks.push({ ok: false, txt: 'एक ही कैरेक्टर बार-बार न दोहराएं' });
    if (!commonMatch(p)) checks.push({ ok: true, txt: 'सामान्य पासवर्ड नहीं' });
    else checks.push({ ok: false, txt: 'सामान्य / अनुमान लगाने योग्य पासवर्ड से बचें' });

    const ent = entropy(p);
    let score = 0;
    if (p.length >= 8) score += 1;
    if (hasLower(p) && hasUpper(p)) score += 1;
    if (hasDigit(p)) score += 1;
    if (hasSymbol(p)) score += 1;
    if (p.length >= 12) score += 1;
    if (!isSequential(p) && repeatedCount(p) < 3 && !commonMatch(p)) score += 1;
    score = Math.min(5, Math.max(0, score));

    const level = LEVELS[Math.min(4, score)];

    const tips = [];
    if (p.length < 8) tips.push('लंबाई 8+ कैरेक्टर रखें।');
    if (!hasLower(p)) tips.push('लोअरकेस अक्षर शामिल करें।');
    if (!hasUpper(p)) tips.push('अपरकेस अक्षर शामिल करें।');
    if (!hasDigit(p)) tips.push('अंक शामिल करें।');
    if (!hasSymbol(p)) tips.push('विशेष कैरेक्टर (!@#$%…) शामिल करें।');
    if (isSequential(p)) tips.push('क्रमबद्ध अनुक्रम (abc, 123, qwerty) से बचें।');
    if (repeatedCount(p) >= 3) tips.push('एक ही कैरेक्टर बार-बार न दोहराएं।');
    if (commonMatch(p)) tips.push('सामान्य पासवर्ड (password, 123456…) का उपयोग न करें।');
    if (tips.length === 0) tips.push('यह पासवर्ड मज़बूत लगता है। इसे किसी के साथ शेयर न करें।');

    return { checks, score, level, ent, tips };
  }

  function render(res) {
    if (!res) {
      $('psw-bar').style.width = '0%';
      $('psw-bar').style.background = 'var(--bg)';
      $('psw-level').textContent = '—';
      $('psw-score').textContent = '';
      $('psw-checks').innerHTML = '';
      $('psw-tips').innerHTML = '';
      return;
    }
    const pct = (res.score / 5) * 100;
    $('psw-bar').style.width = pct + '%';
    $('psw-bar').style.background = res.level.color;
    $('psw-level').textContent = res.level.label;
    $('psw-level').style.color = res.level.color;
    const entTxt = $('psw-entropy').checked ? ` • एन्ट्रॉपी: ${Math.round(res.ent)} बिट्स` : '';
    $('psw-score').textContent = `स्कोर ${res.score}/5${entTxt}`;

    $('psw-checks').innerHTML = res.checks.map(c =>
      `<div style="margin:2px 0;"><span style="color:${c.ok?'var(--success)':'var(--danger)'};">${c.ok?'✔':'✖'}</span> ${c.txt}</div>`
    ).join('');

    $('psw-tips').innerHTML = res.tips.map(t => `<div style="margin:3px 0;">• ${t}</div>`).join('');
  }

  pwd.addEventListener('input', () => render(analyze(pwd.value)));
  $('psw-entropy').addEventListener('change', () => render(analyze(pwd.value)));

  render(null);
}
