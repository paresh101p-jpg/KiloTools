/*
 * SQL Formatter & Beautifier — 100% client-side.
 * Formats, beautifies, and minifies SQL queries with dialect options,
 * keyword casing, custom indentation, and file download.
 * Nothing ever leaves the browser.
 */

const KEYWORDS = new Set([
  'SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'NOT', 'IN', 'IS', 'NULL', 'AS',
  'JOIN', 'INNER', 'LEFT', 'RIGHT', 'FULL', 'OUTER', 'CROSS', 'ON', 'USING',
  'GROUP', 'BY', 'HAVING', 'ORDER', 'ASC', 'DESC', 'LIMIT', 'OFFSET', 'FETCH',
  'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE', 'ALTER',
  'DROP', 'TABLE', 'INDEX', 'VIEW', 'DATABASE', 'SCHEMA', 'IF', 'EXISTS',
  'PRIMARY', 'KEY', 'FOREIGN', 'REFERENCES', 'UNIQUE', 'DEFAULT', 'CHECK',
  'CONSTRAINT', 'UNION', 'ALL', 'DISTINCT', 'CASE', 'WHEN', 'THEN', 'ELSE',
  'END', 'CAST', 'CONVERT', 'COALESCE', 'COUNT', 'SUM', 'AVG', 'MIN', 'MAX',
  'BETWEEN', 'LIKE', 'ILIKE', 'SIMILAR', 'TO', 'WITH', 'RECURSIVE', 'RETURNING',
  'ON', 'CONFLICT', 'DO', 'NOTHING', 'TRUNCATE', 'EXPLAIN', 'ANALYZE', 'BEGIN',
  'COMMIT', 'ROLLBACK', 'TRANSACTION', 'GRANT', 'REVOKE', 'ASC', 'DESC'
]);

const NEWLINE_BEFORE = new Set([
  'SELECT', 'FROM', 'WHERE', 'GROUP BY', 'HAVING', 'ORDER BY', 'LIMIT',
  'OFFSET', 'UNION', 'UNION ALL', 'INTERSECT', 'EXCEPT', 'INNER JOIN',
  'LEFT JOIN', 'RIGHT JOIN', 'FULL JOIN', 'FULL OUTER JOIN', 'CROSS JOIN',
  'JOIN', 'ON', 'SET', 'VALUES', 'INTO', 'RETURNING', 'WITH'
]);

function tokenizeSql(sql) {
  const tokens = [];
  let i = 0;
  const n = sql.length;
  while (i < n) {
    const ch = sql[i];
    if (/\s/.test(ch)) {
      let j = i + 1;
      while (j < n && /\s/.test(sql[j])) j++;
      tokens.push({ type: 'ws', value: sql.slice(i, j) });
      i = j;
      continue;
    }
    // Single-line comment
    if (ch === '-' && sql[i + 1] === '-') {
      let j = i + 2;
      while (j < n && sql[j] !== '\n') j++;
      tokens.push({ type: 'comment', value: sql.slice(i, j) });
      i = j;
      continue;
    }
    // Block comment
    if (ch === '/' && sql[i + 1] === '*') {
      let j = i + 2;
      while (j < n && !(sql[j] === '*' && sql[j + 1] === '/')) j++;
      j = Math.min(n, j + 2);
      tokens.push({ type: 'comment', value: sql.slice(i, j) });
      i = j;
      continue;
    }
    // Quoted strings / identifiers
    if (ch === "'" || ch === '"' || ch === '`') {
      const q = ch;
      let j = i + 1;
      while (j < n) {
        if (sql[j] === '\\') { j += 2; continue; }
        if (sql[j] === q) {
          if (sql[j + 1] === q) { j += 2; continue; }
          j++;
          break;
        }
        j++;
      }
      tokens.push({ type: 'str', value: sql.slice(i, j) });
      i = j;
      continue;
    }
    // Punctuation
    if ('(),;'.includes(ch)) {
      tokens.push({ type: 'punc', value: ch });
      i++;
      continue;
    }
    // Operators
    if ('=<>!+-*/%|&~^'.includes(ch)) {
      let j = i + 1;
      while (j < n && '=<>!+-*/%|&~^'.includes(sql[j])) j++;
      tokens.push({ type: 'op', value: sql.slice(i, j) });
      i = j;
      continue;
    }
    // Word / number
    let j = i + 1;
    while (j < n && !/[\s(),;'\"`=<>!+\-*/%|&~^]/.test(sql[j])) j++;
    const word = sql.slice(i, j);
    const upper = word.toUpperCase();
    tokens.push({
      type: KEYWORDS.has(upper) ? 'kw' : 'word',
      value: word,
      upper
    });
    i = j;
  }
  return tokens;
}

function formatSql(sql, opts = {}) {
  const indentUnit = opts.indent || '  ';
  const kwCase = opts.kwCase || 'upper';
  const tokens = tokenizeSql(sql).filter(t => t.type !== 'ws');
  if (!tokens.length) return '';

  const applyCase = (tok) => {
    if (tok.type !== 'kw') return tok.value;
    if (kwCase === 'upper') return tok.upper;
    if (kwCase === 'lower') return tok.upper.toLowerCase();
    return tok.value;
  };

  let out = '';
  let depth = 0;
  let lineStart = true;

  const newline = (d = depth) => {
    out = out.replace(/[ \t]+$/, '');
    if (out.length && !out.endsWith('\n')) out += '\n';
    out += indentUnit.repeat(Math.max(0, d));
    lineStart = true;
  };

  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    const next = tokens[i + 1];
    const prev = tokens[i - 1];

    if (t.type === 'comment') {
      if (!lineStart) out += ' ';
      out += t.value;
      newline();
      continue;
    }

    if (t.type === 'punc' && t.value === ';') {
      out = out.replace(/[ \t]+$/, '') + ';';
      if (i < tokens.length - 1) {
        out += '\n\n';
        lineStart = true;
      }
      depth = 0;
      continue;
    }

    if (t.type === 'punc' && t.value === '(') {
      if (!lineStart && prev && prev.type === 'kw') out += ' ';
      out += '(';
      depth++;
      lineStart = false;
      continue;
    }

    if (t.type === 'punc' && t.value === ')') {
      depth = Math.max(0, depth - 1);
      out = out.replace(/[ \t]+$/, '') + ')';
      lineStart = false;
      continue;
    }

    if (t.type === 'punc' && t.value === ',') {
      out = out.replace(/[ \t]+$/, '') + ',';
      newline();
      continue;
    }

    // Check 2-word / 3-word clauses
    const two = (t.type === 'kw' && next && next.type === 'kw') ? `${t.upper} ${next.upper}` : '';
    const third = tokens[i + 2];
    const three = (two && third && third.type === 'kw') ? `${two} ${third.upper}` : '';

    if (three && NEWLINE_BEFORE.has(three)) {
      if (!lineStart) newline();
      out += `${applyCase(t)} ${applyCase(next)} ${applyCase(third)}`;
      i += 2;
      lineStart = false;
      continue;
    }

    if (two && NEWLINE_BEFORE.has(two)) {
      if (!lineStart) newline();
      out += `${applyCase(t)} ${applyCase(next)}`;
      i += 1;
      lineStart = false;
      continue;
    }

    if (t.type === 'kw' && NEWLINE_BEFORE.has(t.upper)) {
      if (!lineStart) newline();
      out += applyCase(t);
      lineStart = false;
      continue;
    }

    if (t.type === 'kw' && (t.upper === 'AND' || t.upper === 'OR') && depth === 0) {
      newline(depth + 1);
      out += applyCase(t);
      lineStart = false;
      continue;
    }

    if (!lineStart) out += ' ';
    out += applyCase(t);
    lineStart = false;
  }

  return out.trim();
}

function minifySql(sql) {
  const tokens = tokenizeSql(sql).filter(t => t.type !== 'comment');
  let out = '';
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.type === 'ws') {
      if (out && !out.endsWith(' ') && !out.endsWith('(') && !out.endsWith(',')) {
        out += ' ';
      }
      continue;
    }
    if (t.type === 'punc' && (t.value === ',' || t.value === ';' || t.value === ')')) {
      out = out.replace(/ +$/, '') + t.value;
      continue;
    }
    out += t.value;
  }
  return out.trim();
}

const SAMPLE_SQL = `SELECT u.id, u.full_name, u.email, COUNT(o.id) AS total_orders, COALESCE(SUM(o.total_amount), 0) AS lifetime_value FROM users u LEFT JOIN orders o ON o.user_id = u.id AND o.status = 'completed' WHERE u.created_at >= '2026-01-01' AND u.is_active = 1 GROUP BY u.id, u.full_name, u.email HAVING COUNT(o.id) > 0 ORDER BY lifetime_value DESC LIMIT 50;`;

export function mount(container) {
  container.textContent = '';

  const wrap = document.createElement('div');
  wrap.className = 'tool-shell';
  wrap.style.cssText = 'width:100%;max-width:960px;margin:0 auto;display:flex;flex-direction:column;gap:14px;min-width:0;';

  // Controls bar
  const controls = document.createElement('div');
  controls.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;width:100%;';

  const leftOpts = document.createElement('div');
  leftOpts.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;';

  const makeSelect = (labelText, options) => {
    const lbl = document.createElement('label');
    lbl.style.cssText = 'display:flex;align-items:center;gap:6px;font-size:13px;font-weight:600;';
    lbl.textContent = labelText;
    const sel = document.createElement('select');
    sel.className = 'tool-input';
    sel.style.cssText = 'width:auto;padding:6px 10px;font-size:13px;';
    options.forEach(([val, text]) => {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = text;
      sel.appendChild(opt);
    });
    lbl.appendChild(sel);
    return { lbl, sel };
  };

  const dialectCtl = makeSelect('Dialect:', [
    ['standard', 'Standard SQL'],
    ['postgres', 'PostgreSQL'],
    ['mysql', 'MySQL'],
    ['sqlite', 'SQLite']
  ]);
  const indentCtl = makeSelect('Indent:', [
    ['  ', '2 Spaces'],
    ['    ', '4 Spaces'],
    ['\t', 'Tab']
  ]);
  const caseCtl = makeSelect('Keywords:', [
    ['upper', 'UPPERCASE'],
    ['lower', 'lowercase'],
    ['preserve', 'Preserve']
  ]);

  leftOpts.append(dialectCtl.lbl, indentCtl.lbl, caseCtl.lbl);

  const btnGroup = document.createElement('div');
  btnGroup.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;';

  const makeBtn = (text, primary = false) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = primary ? 'btn-primary' : 'btn-secondary';
    b.textContent = text;
    b.style.cssText = 'padding:8px 14px;font-size:13px;font-weight:600;border-radius:8px;cursor:pointer;';
    return b;
  };

  const formatBtn = makeBtn('Format SQL', true);
  const minifyBtn = makeBtn('Minify');
  const sampleBtn = makeBtn('Load Sample');
  const clearBtn = makeBtn('Clear');

  btnGroup.append(formatBtn, minifyBtn, sampleBtn, clearBtn);
  controls.append(leftOpts, btnGroup);

  // Editors grid
  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;width:100%;min-width:0;';

  const makePane = (title, readOnly = false) => {
    const box = document.createElement('div');
    box.style.cssText = 'display:flex;flex-direction:column;gap:6px;min-width:0;';
    const head = document.createElement('div');
    head.style.cssText = 'display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:600;';
    const t = document.createElement('span');
    t.textContent = title;
    head.appendChild(t);
    const ta = document.createElement('textarea');
    ta.className = 'tool-input';
    ta.rows = 12;
    ta.readOnly = readOnly;
    ta.spellcheck = false;
    ta.style.cssText = 'width:100%;min-width:0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px;line-height:1.5;resize:vertical;box-sizing:border-box;';
    box.append(head, ta);
    return { box, head, ta };
  };

  const inPane = makePane('Input SQL');
  inPane.ta.placeholder = 'Paste your SQL query here...';
  const outPane = makePane('Formatted SQL', true);
  outPane.ta.placeholder = 'Formatted SQL will appear here...';

  const outActions = document.createElement('div');
  outActions.style.cssText = 'display:flex;gap:6px;';
  const copyBtn = makeBtn('Copy');
  copyBtn.style.padding = '4px 10px';
  copyBtn.style.fontSize = '12px';
  const dlBtn = makeBtn('Download .sql');
  dlBtn.style.padding = '4px 10px';
  dlBtn.style.fontSize = '12px';
  outActions.append(copyBtn, dlBtn);
  outPane.head.appendChild(outActions);

  grid.append(inPane.box, outPane.box);

  // Status bar
  const status = document.createElement('div');
  status.style.cssText = 'font-size:12px;opacity:0.8;display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;';
  const statsText = document.createElement('span');
  statsText.textContent = 'Ready — 100% client-side, nothing leaves your browser.';
  status.appendChild(statsText);

  const updateStats = (text) => {
    const lines = text ? text.split('\n').length : 0;
    const chars = text.length;
    const stmts = text ? text.split(';').filter(s => s.trim()).length : 0;
    statsText.textContent = `${lines} lines · ${chars} chars · ${stmts} statement(s)`;
  };

  const runFormat = () => {
    const val = inPane.ta.value;
    if (!val.trim()) { outPane.ta.value = ''; updateStats(''); return; }
    const res = formatSql(val, {
      dialect: dialectCtl.sel.value,
      indent: indentCtl.sel.value,
      kwCase: caseCtl.sel.value
    });
    outPane.ta.value = res;
    updateStats(res);
  };

  formatBtn.addEventListener('click', runFormat);
  minifyBtn.addEventListener('click', () => {
    const val = inPane.ta.value;
    if (!val.trim()) { outPane.ta.value = ''; updateStats(''); return; }
    const res = minifySql(val);
    outPane.ta.value = res;
    updateStats(res);
  });
  sampleBtn.addEventListener('click', () => {
    inPane.ta.value = SAMPLE_SQL;
    runFormat();
  });
  clearBtn.addEventListener('click', () => {
    inPane.ta.value = '';
    outPane.ta.value = '';
    updateStats('');
  });
  copyBtn.addEventListener('click', async () => {
    if (!outPane.ta.value) return;
    try {
      await navigator.clipboard.writeText(outPane.ta.value);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1500);
    } catch {
      outPane.ta.select();
    }
  });
  dlBtn.addEventListener('click', () => {
    if (!outPane.ta.value) return;
    const blob = new Blob([outPane.ta.value], { type: 'application/sql;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'formatted-query.sql';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  [dialectCtl.sel, indentCtl.sel, caseCtl.sel].forEach(s => s.addEventListener('change', () => {
    if (inPane.ta.value.trim()) runFormat();
  }));

  wrap.append(controls, grid, status);
  container.appendChild(wrap);

  if (window.MayaShare && typeof window.MayaShare.attach === 'function') {
    window.MayaShare.attach(wrap, { slug: 'sql-formatter', title: 'SQL Formatter & Beautifier' });
  }
}
