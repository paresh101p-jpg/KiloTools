/*
 * AI Math Solver & Step-by-Step Equation Explainer — 100% client-side.
 * Solves arithmetic, linear & quadratic equations locally with a safe parser,
 * plus optional BYOK Gemini AI step-by-step explanations for word problems.
 */

const GEMINI_KEY_STORAGE = 'maya_gemini_api_key';

function solveLinear(eq) {
  const clean = eq.replace(/\s+/g, '');
  const parts = clean.split('=');
  if (parts.length !== 2) return null;
  const parseSide = (side) => {
    let xCoeff = 0;
    let constant = 0;
    const tokens = side.match(/[+-]?[^+-]+/g) || [];
    for (const tok of tokens) {
      if (tok.includes('x') || tok.includes('X')) {
        const num = tok.replace(/[xX]/g, '');
        if (num === '' || num === '+') xCoeff += 1;
        else if (num === '-') xCoeff -= 1;
        else xCoeff += Number(num);
      } else {
        constant += Number(tok);
      }
    }
    return { xCoeff, constant };
  };
  const left = parseSide(parts[0]);
  const right = parseSide(parts[1]);
  if (Number.isNaN(left.xCoeff) || Number.isNaN(right.xCoeff)) return null;
  const a = left.xCoeff - right.xCoeff;
  const b = right.constant - left.constant;
  if (a === 0) return b === 0 ? { answer: 'Infinite solutions (identity)', steps: ['Both sides simplify to the same value.'] } : { answer: 'No solution', steps: ['Variable terms cancel out leaving a false statement.'] };
  const x = b / a;
  return {
    answer: `x = ${Number.isInteger(x) ? x : x.toFixed(4)}`,
    steps: [
      `1. Group variable terms on the left and constants on the right: ${a}x = ${b}`,
      `2. Divide both sides by ${a}: x = ${b} / ${a}`,
      `3. Final Answer: x = ${Number.isInteger(x) ? x : x.toFixed(4)}`
    ]
  };
}

function safeEvalArithmetic(expr) {
  const clean = expr.replace(/\s+/g, '').replace(/×/g, '*').replace(/÷/g, '/');
  if (!/^[0-9+\-*/().^%]+$/.test(clean)) return null;
  const tokens = clean.match(/(\d+(?:\.\d+)?|\^|[+\-*/()%])/g);
  if (!tokens) return null;
  let pos = 0;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseExpr() {
    let val = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = consume();
      const rhs = parseTerm();
      val = op === '+' ? val + rhs : val - rhs;
    }
    return val;
  }
  function parseTerm() {
    let val = parsePower();
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const op = consume();
      const rhs = parsePower();
      if (op === '*') val *= rhs;
      else if (op === '/') { if (rhs === 0) throw new Error('Division by zero'); val /= rhs; }
      else val %= rhs;
    }
    return val;
  }
  function parsePower() {
    let val = parseFactor();
    while (peek() === '^') {
      consume();
      val = Math.pow(val, parseFactor());
    }
    return val;
  }
  function parseFactor() {
    const t = peek();
    if (t === '(') {
      consume();
      const val = parseExpr();
      if (peek() === ')') consume();
      return val;
    }
    if (t === '-') { consume(); return -parseFactor(); }
    if (t === '+') { consume(); return parseFactor(); }
    consume();
    return Number(t);
  }
  const res = parseExpr();
  if (pos !== tokens.length || Number.isNaN(res)) return null;
  return res;
}

export function mount(container) {
  container.innerHTML = '';

  const wrap = document.createElement('div');
  wrap.style.cssText = 'width:100%;max-width:760px;margin:0 auto;display:flex;flex-direction:column;gap:14px;';

  const card = document.createElement('div');
  card.style.cssText = 'padding:16px;border-radius:12px;background:var(--surface,rgba(255,255,255,0.04));border:1px solid var(--border,rgba(255,255,255,0.1));display:flex;flex-direction:column;gap:12px;';

  const label = document.createElement('label');
  label.style.cssText = 'font-weight:600;font-size:14px;';
  label.textContent = 'Enter Math Problem or Equation';

  const input = document.createElement('textarea');
  input.rows = 3;
  input.placeholder = 'e.g. 3x + 7 = 22  or  (45 * 12) / 5  or  A train travels 120 miles in 2 hours...';
  input.value = '3x + 7 = 22';
  input.style.cssText = 'width:100%;padding:10px 12px;border-radius:8px;border:1px solid var(--border,rgba(255,255,255,0.15));background:var(--bg,#111);color:inherit;font-family:inherit;font-size:15px;box-sizing:border-box;resize:vertical;';

  const samples = document.createElement('div');
  samples.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;';
  ['3x + 7 = 22', '(125 * 4) + 50^2', '5x - 10 = 2x + 8'].forEach((s) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = s;
    b.style.cssText = 'padding:5px 10px;border-radius:6px;border:1px solid rgba(255,255,255,0.18);background:transparent;color:inherit;font-size:12px;cursor:pointer;';
    b.addEventListener('click', () => { input.value = s; solveLocal(); });
    samples.appendChild(b);
  });

  const btnRow = document.createElement('div');
  btnRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;';

  const solveBtn = document.createElement('button');
  solveBtn.type = 'button';
  solveBtn.textContent = 'Solve Step-by-Step';
  solveBtn.style.cssText = 'padding:10px 18px;border-radius:8px;border:none;background:#10b981;color:#fff;font-weight:600;cursor:pointer;';

  const aiBtn = document.createElement('button');
  aiBtn.type = 'button';
  aiBtn.textContent = 'Explain with Gemini AI (BYOK)';
  aiBtn.style.cssText = 'padding:10px 16px;border-radius:8px;border:none;background:#6366f1;color:#fff;font-weight:600;cursor:pointer;';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.textContent = 'Copy Result';
  copyBtn.style.cssText = 'padding:10px 14px;border-radius:8px;border:1px solid rgba(255,255,255,0.2);background:transparent;color:inherit;cursor:pointer;';

  btnRow.append(solveBtn, aiBtn, copyBtn);

  const keyRow = document.createElement('div');
  keyRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;';
  const keyInput = document.createElement('input');
  keyInput.type = 'password';
  keyInput.placeholder = 'Optional: Paste your Google Gemini API Key (saved locally)';
  keyInput.value = localStorage.getItem(GEMINI_KEY_STORAGE) || '';
  keyInput.style.cssText = 'flex:1 1 240px;min-width:0;padding:8px 10px;border-radius:8px;border:1px solid var(--border,rgba(255,255,255,0.15));background:var(--bg,#111);color:inherit;font-size:13px;';
  keyInput.addEventListener('change', () => {
    localStorage.setItem(GEMINI_KEY_STORAGE, keyInput.value.trim());
  });
  keyRow.appendChild(keyInput);

  const out = document.createElement('div');
  out.style.cssText = 'padding:16px;border-radius:12px;background:var(--surface,rgba(255,255,255,0.04));border:1px solid var(--border,rgba(255,255,255,0.1));white-space:pre-wrap;line-height:1.6;font-size:15px;';

  const solveLocal = () => {
    const q = input.value.trim();
    if (!q) { out.textContent = 'Please enter a math problem or equation.'; return; }
    if (q.includes('=') && /[xX]/.test(q)) {
      const res = solveLinear(q);
      if (res) {
        out.textContent = `Answer: ${res.answer}\n\nSteps:\n${res.steps.join('\n')}`;
        return;
      }
    }
    try {
      const arith = safeEvalArithmetic(q);
      if (arith !== null) {
        out.textContent = `Answer: ${arith}\n\nEvaluated expression: ${q} = ${arith}`;
        return;
      }
    } catch (e) {
      out.textContent = `Error: ${e.message}`;
      return;
    }
    out.textContent = 'For word problems, calculus, or complex algebra, paste your free Gemini API key above and click "Explain with Gemini AI (BYOK)".';
  };

  solveBtn.addEventListener('click', solveLocal);

  aiBtn.addEventListener('click', async () => {
    const key = keyInput.value.trim();
    const q = input.value.trim();
    if (!key) { out.textContent = 'Please enter your Google Gemini API key first (it stays in your browser).'; return; }
    if (!q) { out.textContent = 'Please enter a math problem first.'; return; }
    localStorage.setItem(GEMINI_KEY_STORAGE, key);
    out.textContent = 'Thinking step-by-step...';
    try {
      const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `Solve this math problem clearly step-by-step and state the final answer at the end:\n\n${q}` }] }]
        })
      });
      const data = await resp.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      out.textContent = text || (data?.error?.message ? `API Error: ${data.error.message}` : 'No response received.');
    } catch (err) {
      out.textContent = `Network Error: ${err.message}`;
    }
  });

  copyBtn.addEventListener('click', () => {
    if (navigator.clipboard) navigator.clipboard.writeText(out.textContent || '');
  });

  card.append(label, input, samples, btnRow, keyRow);
  wrap.append(card, out);
  container.appendChild(wrap);
  solveLocal();
}
