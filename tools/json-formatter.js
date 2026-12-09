/*
 * JSON Formatter, Tree Viewer, JSONPath Query & Converter — 100% client-side.
 * Formats, minifies and validates JSON with syntax coloring, sort keys, search,
 * collapsible tree view, JSONPath queries, JSON→CSV/XML/YAML/TypeScript
 * conversion, file upload/download, and size stats.
 * Nothing ever leaves the browser.
 */
const esc = (t) => { const d = document.createElement('div'); d.textContent = t; return d.innerHTML; };

function renderJsonText(text, root) {
  let i = 0, n = text.length;
  const out = document.createDocumentFragment();
  const push = (html, cls) => { const s = document.createElement('span'); if (cls) s.className = cls; s.innerHTML = html; out.appendChild(s); };
  while (i < n) {
    const ch = text[i];
    if ('{}[],:'.includes(ch)) { push(esc(ch), 'json-punc'); i++; continue; }
    if (ch === '"') {
      const start = i; i++;
      while (i < n && text[i] !== '"') { if (text[i] === '\\') i += 2; else i++; }
      i++; push(esc(text.slice(start, i)), 'json-str'); continue;
    }
    if (ch === 't' && text.startsWith('true', i)) { push('true', 'json-bool'); i += 4; continue; }
    if (ch === 'f' && text.startsWith('false', i)) { push('false', 'json-bool'); i += 5; continue; }
    if (ch === 'n' && text.startsWith('null', i)) { push('null', 'json-null'); i += 4; continue; }
    if (ch === '-' || (ch >= '0' && ch <= '9')) {
      const start = i; i++; while (i < n && /[-0-9.eE+]/.test(text[i])) i++;
      push(esc(text.slice(start, i)), 'json-num'); continue;
    }
    push(esc(ch)); i++;
  }
  root.appendChild(out);
}

function sortKeysDeep(v) {
  if (Array.isArray(v)) return v.map(sortKeysDeep);
  if (v && typeof v === 'object') {
    const o = {}; for (const k of Object.keys(v).sort()) o[k] = sortKeysDeep(v[k]); return o;
  }
  return v;
}

function stats(raw, parsed) {
  const bytes = new Blob([raw]).size;
  const lines = raw ? raw.split(/\r?\n/).length : 0;
  let keys = 0, depth = 0;
  const walk = (v, d) => { depth = Math.max(depth, d); if (Array.isArray(v)) v.forEach(x => walk(x, d + 1)); else if (v && typeof v === 'object') { const ks = Object.keys(v); keys += ks.length; ks.forEach(k => walk(v[k], d + 1)); } };
  if (parsed !== undefined) walk(parsed, 0);
  return { bytes, lines, keys, depth };
}

function copyText(text, btn) {
  navigator.clipboard.writeText(text).then(() => {
    const old = btn.textContent; btn.textContent = 'Copied!';
    setTimeout(() => { btn.textContent = old; }, 900);
  }).catch(() => {});
}

function downloadText(text, name, mime) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: mime || 'application/json' }));
  a.download = name; a.click(); URL.revokeObjectURL(a.href);
}

/* ------------------------------------------------------------------ */
/* JSONPath (safe subset: keys, indexes, wildcards, recursion, filters) */
/* ------------------------------------------------------------------ */
function resolvePath(item, path) {
  let cur = item, rest = String(path || '');
  while (rest) {
    let m;
    if ((m = /^\.([A-Za-z_$][\w$]*)/.exec(rest))) { cur = cur == null ? undefined : cur[m[1]]; rest = rest.slice(m[0].length); }
    else if ((m = /^\[(\d+)\]/.exec(rest))) { cur = Array.isArray(cur) ? cur[Number(m[1])] : undefined; rest = rest.slice(m[0].length); }
    else if ((m = /^\[(['"])(.*?)\1\]/.exec(rest))) { cur = cur == null ? undefined : cur[m[2]]; rest = rest.slice(m[0].length); }
    else break;
  }
  return cur;
}

function evalFilter(item, rawExpr) {
  const expr = String(rawExpr || '').trim();
  const m = /^@([\w.$[\]'"]*)\s*(==|!=|>=|<=|>|<|=~)\s*([\s\S]+)$/.exec(expr);
  if (!m) {
    if (expr.startsWith('@')) {
      const v = resolvePath(item, expr.slice(1));
      return v !== undefined && v !== null && v !== false && v !== '';
    }
    throw new Error(`Unsupported filter "${expr}" — use @.field == value`);
  }
  const actual = resolvePath(item, m[1]);
  const op = m[2];
  let expected = m[3].trim();
  if (op === '=~') {
    const re = /^\/(.*)\/([a-z]*)$/.exec(expected);
    if (!re) throw new Error('Regex filters look like =~ /pattern/i');
    return new RegExp(re[1], re[2]).test(String(actual));
  }
  if (/^(['"]).*\1$/.test(expected)) expected = expected.slice(1, -1);
  else if (expected === 'true') expected = true;
  else if (expected === 'false') expected = false;
  else if (expected === 'null') expected = null;
  else if (expected.trim() !== '' && !isNaN(Number(expected))) expected = Number(expected);
  switch (op) {
    case '==': return actual == expected;
    case '!=': return actual != expected;
    case '>': return Number(actual) > Number(expected);
    case '>=': return Number(actual) >= Number(expected);
    case '<': return Number(actual) < Number(expected);
    case '<=': return Number(actual) <= Number(expected);
    default: return false;
  }
}

function bracketEnd(path, start) {
  let depth = 0, quote = '';
  for (let i = start; i < path.length; i++) {
    const ch = path[i];
    if (quote) { if (ch === quote && path[i - 1] !== '\\') quote = ''; continue; }
    if (ch === '"' || ch === "'") { quote = ch; continue; }
    if (ch === '[') depth++;
    else if (ch === ']') { depth--; if (depth === 0) return i; }
  }
  throw new Error('Unclosed [ bracket in JSONPath');
}

function collectRecursive(value, key, acc) {
  if (value == null || typeof value !== 'object') return;
  if (Array.isArray(value)) { value.forEach((v) => collectRecursive(v, key, acc)); return; }
  for (const [k, v] of Object.entries(value)) {
    if (key === '*' || k === key) acc.push(v);
    collectRecursive(v, key, acc);
  }
}

function jsonPath(data, rawExpr) {
  let expr = String(rawExpr || '').trim();
  if (!expr) { expr = '$'; }
  if (expr[0] !== '$') expr = '$' + (/^[.[]/.test(expr) ? '' : '.') + expr;
  const steps = [];
  let i = 1;
  while (i < expr.length) {
    if (expr.startsWith('..', i)) {
      i += 2;
      const m = /^([A-Za-z_$][\w$-]*|\*)/.exec(expr.slice(i));
      if (!m) throw new Error('Recursive descent needs a key or *');
      steps.push({ type: 'recursive', key: m[1] }); i += m[1].length;
    } else if (expr[i] === '.') {
      i++;
      const m = /^([A-Za-z_$][\w$-]*|\*)/.exec(expr.slice(i));
      if (!m) throw new Error(`Missing property name near "${expr.slice(i, i + 12)}"`);
      steps.push({ type: 'key', key: m[1] }); i += m[1].length;
    } else if (expr[i] === '[') {
      const end = bracketEnd(expr, i);
      const inner = expr.slice(i + 1, end).trim();
      i = end + 1;
      if (inner === '*') steps.push({ type: 'wildcard' });
      else if (/^-?\d+$/.test(inner)) steps.push({ type: 'index', index: Number(inner) });
      else if (inner.startsWith('?')) steps.push({ type: 'filter', expr: inner.replace(/^\?\s*\(([\s\S]*)\)\s*$/, '$1') });
      else if (/^(['"]).*\1$/.test(inner)) steps.push({ type: 'key', key: inner.slice(1, -1) });
      else throw new Error(`Unsupported bracket expression [${inner}]`);
    } else if (expr[i] === '*') { steps.push({ type: 'wildcard' }); i++; }
    else throw new Error(`Unexpected character "${expr[i]}" in JSONPath`);
  }

  let current = [data];
  for (const step of steps) {
    const next = [];
    for (const value of current) {
      if (step.type === 'key') {
        if (step.key === '*') {
          if (Array.isArray(value)) next.push(...value);
          else if (value && typeof value === 'object') next.push(...Object.values(value));
        } else if (value && typeof value === 'object' && step.key in value) next.push(value[step.key]);
      } else if (step.type === 'index') {
        if (Array.isArray(value)) {
          const idx = step.index < 0 ? value.length + step.index : step.index;
          if (idx >= 0 && idx < value.length) next.push(value[idx]);
        }
      } else if (step.type === 'wildcard') {
        if (Array.isArray(value)) next.push(...value);
        else if (value && typeof value === 'object') next.push(...Object.values(value));
      } else if (step.type === 'recursive') {
        collectRecursive(value, step.key, next);
      } else if (step.type === 'filter') {
        if (Array.isArray(value)) value.forEach((item) => { if (evalFilter(item, step.expr)) next.push(item); });
        else if (value && typeof value === 'object') Object.values(value).forEach((item) => { if (evalFilter(item, step.expr)) next.push(item); });
      }
    }
    current = next;
  }
  return current;
}

/* ------------------------------------------------------------------ */
/* Converters                                                          */
/* ------------------------------------------------------------------ */
function csvCell(v) {
  if (v === null || v === undefined) return '';
  let s = typeof v === 'object' ? JSON.stringify(v) : String(v);
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function toCSV(data) {
  let source = data;
  // Common shape: { "items": [ {...}, {...} ] } — use the single array as rows.
  if (!Array.isArray(source) && source && typeof source === 'object') {
    const arrayKeys = Object.keys(source).filter((k) => Array.isArray(source[k]));
    if (arrayKeys.length === 1) source = source[arrayKeys[0]];
  }
  if (Array.isArray(source) && source.length && source.every((row) => Array.isArray(row))) {
    return source.map((row) => row.map(csvCell).join(',')).join('\n');
  }
  const rows = Array.isArray(source) ? source : [source];
  const flat = rows.map((r) => (r && typeof r === 'object' && !Array.isArray(r)) ? r : { value: r });
  const keys = [];
  for (const row of flat) for (const k of Object.keys(row)) if (!keys.includes(k)) keys.push(k);
  if (!keys.length) keys.push('value');
  const lines = [keys.map(csvCell).join(',')];
  for (const row of flat) lines.push(keys.map((k) => csvCell(row[k])).join(','));
  return lines.join('\n');
}

function escXml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

function xmlName(key) {
  let n = String(key).replace(/[^\w.\-:]/g, '_');
  if (!n || /^\d/.test(n)) n = '_' + n;
  return n || 'item';
}

function toXML(data) {
  const lines = ['<?xml version="1.0" encoding="UTF-8"?>'];
  const build = (name, value, indent) => {
    const pad = '  '.repeat(indent);
    if (Array.isArray(value)) { value.forEach((item) => build(name, item, indent)); return; }
    if (value && typeof value === 'object') {
      lines.push(`${pad}<${name}>`);
      for (const [k, v] of Object.entries(value)) build(xmlName(k), v, indent + 1);
      lines.push(`${pad}</${name}>`);
      return;
    }
    const scalar = value === null ? '' : escXml(value);
    lines.push(`${pad}<${name}>${scalar}</${name}>`);
  };
  build('root', data, 0);
  return lines.join('\n');
}

function yamlScalar(v) {
  if (v === null) return 'null';
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  const s = String(v);
  if (s === '') return "''";
  if (/^(true|false|null|~|yes|no|on|off|-?\d+(\.\d+)?([eE][+-]?\d+)?)$/i.test(s) || /[:#\-?[\]{}&*!|>'"%@`,]/.test(s) || /^\s|\s$/.test(s) || s.includes('\n')) {
    return JSON.stringify(s);
  }
  return s;
}

function toYAML(data) {
  const lines = [];
  const emit = (value, indent) => {
    const pad = '  '.repeat(indent);
    if (Array.isArray(value)) {
      if (!value.length) { lines.push(pad + '[]'); return; }
      for (const item of value) {
        if (item && typeof item === 'object') {
          if (!Object.keys(item).length) { lines.push(pad + '- {}'); continue; }
          lines.push(pad + '-');
          emit(item, indent + 1);
        } else lines.push(pad + '- ' + yamlScalar(item));
      }
      return;
    }
    if (value && typeof value === 'object') {
      const keys = Object.keys(value);
      if (!keys.length) { lines.push(pad + '{}'); return; }
      for (const k of keys) {
        const v = value[k];
        if (v && typeof v === 'object') {
          if (!Object.keys(v).length) { lines.push(pad + k + ': ' + (Array.isArray(v) ? '[]' : '{}')); continue; }
          lines.push(pad + k + ':');
          emit(v, indent + 1);
        } else lines.push(pad + k + ': ' + yamlScalar(v));
      }
      return;
    }
    lines.push(pad + yamlScalar(value));
  };
  emit(data, 0);
  return lines.join('\n');
}

function tsName(key) {
  const parts = String(key || '').split(/[^A-Za-z0-9]+/).filter(Boolean).map((p) => p[0].toUpperCase() + p.slice(1));
  return parts.join('') || 'Nested';
}

function toTypeScript(data) {
  const defs = new Map();
  const used = new Set();
  const unique = (base) => {
    let name = base || 'Nested', i = 2;
    while (used.has(name)) { name = base + i; i++; }
    used.add(name);
    return name;
  };
  const typeOf = (v, hint) => {
    if (v === null) return 'unknown';
    if (Array.isArray(v)) {
      if (!v.length) return 'unknown[]';
      const types = [...new Set(v.map((x) => typeOf(x, hint + 'Item')))];
      return types.length > 1 ? `(${types.join(' | ')})[]` : `${types[0]}[]`;
    }
    if (typeof v === 'object') {
      const name = unique(tsName(hint));
      build(name, v);
      return name;
    }
    return typeof v;
  };
  const build = (name, obj) => {
    if (defs.has(name)) return;
    defs.set(name, []);
    const props = defs.get(name);
    for (const [k, v] of Object.entries(obj)) {
      const key = /^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k);
      props.push(`  ${key}: ${typeOf(v, k)};`);
    }
  };
  const blocks = () => [...defs.entries()].map(([n, p]) => `export interface ${n} {\n${p.join('\n')}\n}`);
  if (Array.isArray(data)) {
    const types = [...new Set(data.map((x) => typeOf(x, 'RootItem')))];
    const root = types.length > 1 ? `(${types.join(' | ')})[]` : `${types[0] || 'unknown'}[]`;
    return [`export type Root = ${root};`, ...blocks()].join('\n\n');
  }
  if (data && typeof data === 'object') {
    const rootName = unique('Root');
    build(rootName, data);
    return blocks().join('\n\n');
  }
  return `export type Root = ${typeof data};`;
}

/* ------------------------------------------------------------------ */
/* Tool UI                                                             */
/* ------------------------------------------------------------------ */
export function mount(container) {
  container.innerHTML = `
    <style>
      .jf-wrap{display:grid;gap:14px;width:100%;min-width:0}
      .jf-card{background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;box-sizing:border-box}
      .jf-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:0}
      .jf-tab{padding:8px 14px;border-radius:999px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.84rem;cursor:pointer;min-width:0}
      .jf-tab.active{background:var(--accent);color:var(--accent-text, #fff);border-color:transparent}
      .jf-panel{display:none;margin-top:12px;min-width:0}
      .jf-panel.active{display:block}
      .jf-pre{margin:0;padding:14px 16px;border-radius:10px;background:#0b1120;color:#e2e8f0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.82rem;line-height:1.5;overflow:auto;white-space:pre-wrap;word-break:break-word;min-width:0;max-height:55vh}
      .jf-tree{max-height:55vh;overflow:auto;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.8rem;line-height:1.6;border:1px solid var(--border-outer);border-radius:10px;padding:10px;background:var(--bg);min-width:0}
      .jf-tree details{margin-left:10px;min-width:0}
      .jf-tree summary{cursor:pointer;word-break:break-word}
      .jf-tree .jf-leaf{margin-left:10px;word-break:break-word}
      .jf-key{color:#93c5fd}
      .jf-count{color:var(--muted);font-size:0.75rem}
      .jf-chip{padding:5px 10px;border-radius:999px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.76rem;cursor:pointer;font-family:ui-monospace,monospace}
      .json-str{color:#86efac}.json-num{color:#fbbf24}.json-bool{color:#93c5fd}.json-null{color:#f472b6}.json-punc{color:#94a3b8}
      @media (max-width:480px){.jf-card{padding:12px}.jf-tab{padding:7px 11px;font-size:0.8rem}}
    </style>
    <div class="jf-wrap">
      <section class="jf-card">
        <p style="margin:0;color:var(--muted);font-size:0.88rem;line-height:1.5;"><strong>JSON Formatter, Tree Viewer, JSONPath &amp; Converter</strong> — format, minify, validate, sort keys, search, explore as a collapsible tree, run JSONPath queries, and convert to CSV, XML, YAML or TypeScript. 100% local in your browser; your JSON never leaves your device.</p>
      </section>
      <section class="jf-card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
          <h3 style="margin:0;font-size:1.05rem;">Input JSON</h3>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <label class="btn-ghost" style="padding:7px 12px;font-size:0.82rem;cursor:pointer;margin:0;">Upload<input id="json-file" type="file" accept=".json,application/json,text/plain" style="display:none;"></label>
            <button id="json-sample" class="btn-ghost" style="padding:7px 12px;font-size:0.82rem;">Sample</button>
          </div>
        </div>
        <textarea id="json-input" rows="9" placeholder="Paste JSON here..." style="width:100%;min-width:0;padding:10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:0.85rem;box-sizing:border-box;resize:vertical;"></textarea>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;align-items:center;">
          <button id="json-format" class="btn-primary" style="padding:8px 14px;font-size:0.88rem;">Format</button>
          <button id="json-minify" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Minify</button>
          <label style="font-size:0.82rem;color:var(--muted);display:inline-flex;align-items:center;gap:6px;"><input id="json-sort" type="checkbox"> Sort keys</label>
          <select id="json-indent" style="padding:7px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.82rem;max-width:100%;">
            <option value="2">2 spaces</option><option value="4">4 spaces</option><option value="tab">Tab</option>
          </select>
          <button id="json-clear" class="btn-ghost" style="padding:8px 14px;font-size:0.88rem;">Clear</button>
        </div>
        <p id="json-error" style="margin:8px 0 0;color:#ef4444;font-size:0.85rem;display:none;word-break:break-word;"></p>
      </section>
      <div id="json-stats" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:10px;min-width:0;">
        ${[['Chars', 'json-char-count', '0'], ['Bytes', 'json-bytes', '0'], ['Lines', 'json-lines', '0'], ['Keys', 'json-keys', '0'], ['Depth', 'json-depth', '0'], ['Valid', 'json-valid', '—']].map(([l, id, v]) => `<div style="background:var(--surface);border:1px solid var(--border-outer);border-radius:10px;padding:8px 12px;min-width:0;"><div style="font-size:0.75rem;color:var(--muted);">${l}</div><div id="${id}" style="font-size:1rem;font-weight:700;min-width:0;${id === 'json-valid' ? 'color:var(--muted);' : ''}">${v}</div></div>`).join('')}
      </div>

      <section class="jf-card">
        <div class="jf-tabs" role="tablist" aria-label="JSON tools">
          <button class="jf-tab active" data-tab="format" role="tab" aria-selected="true">Format</button>
          <button class="jf-tab" data-tab="tree" role="tab" aria-selected="false">Tree</button>
          <button class="jf-tab" data-tab="query" role="tab" aria-selected="false">JSONPath</button>
          <button class="jf-tab" data-tab="convert" role="tab" aria-selected="false">Convert</button>
        </div>

        <div class="jf-panel active" data-panel="format">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
              <input id="json-search" type="text" placeholder="Search in output..." style="padding:6px 10px;font-size:0.82rem;border:1px solid var(--border-outer);border-radius:6px;background:var(--bg);color:var(--text);min-width:0;width:160px;max-width:100%;">
              <button id="json-copy" class="btn-ghost" style="padding:6px 10px;font-size:0.82rem;">Copy</button>
              <button id="json-download" class="btn-ghost" style="padding:6px 10px;font-size:0.82rem;">Download</button>
            </div>
          </div>
          <div id="json-search-info" style="display:none;padding:0 0 8px;font-size:0.78rem;color:var(--muted);"></div>
          <pre id="json-output" class="jf-pre"></pre>
        </div>

        <div class="jf-panel" data-panel="tree">
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px;">
            <button id="json-tree-expand" class="btn-ghost" style="padding:6px 10px;font-size:0.82rem;">Expand all</button>
            <button id="json-tree-collapse" class="btn-ghost" style="padding:6px 10px;font-size:0.82rem;">Collapse all</button>
            <button id="json-tree-copy" class="btn-ghost" style="padding:6px 10px;font-size:0.82rem;">Copy JSON</button>
            <span id="json-tree-info" class="jf-count"></span>
          </div>
          <div id="json-tree" class="jf-tree"></div>
        </div>

        <div class="jf-panel" data-panel="query">
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:8px;">
            <input id="json-path" type="text" placeholder="$.items[?(@.price < 10)].name" style="flex:1 1 220px;min-width:0;padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-family:ui-monospace,monospace;font-size:0.84rem;box-sizing:border-box;">
            <button id="json-query-run" class="btn-primary" style="padding:8px 14px;font-size:0.86rem;">Run</button>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
            <button class="jf-chip" data-path="$.tools[*].slug">$.tools[*].slug</button>
            <button class="jf-chip" data-path="$..name">$..name</button>
            <button class="jf-chip" data-path="$.tools[0]">$.tools[0]</button>
          </div>
          <div id="json-query-info" class="jf-count" style="margin-bottom:6px;"></div>
          <pre id="json-query-out" class="jf-pre">Run a JSONPath query to see matches here.</pre>
        </div>

        <div class="jf-panel" data-panel="convert">
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px;">
            <select id="json-target" style="padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.84rem;max-width:100%;">
              <option value="csv">CSV</option>
              <option value="xml">XML</option>
              <option value="yaml">YAML</option>
              <option value="ts">TypeScript</option>
            </select>
            <button id="json-convert-run" class="btn-primary" style="padding:8px 14px;font-size:0.86rem;">Convert</button>
            <button id="json-convert-copy" class="btn-ghost" style="padding:6px 10px;font-size:0.82rem;">Copy</button>
            <button id="json-convert-download" class="btn-ghost" style="padding:6px 10px;font-size:0.82rem;">Download</button>
          </div>
          <div id="json-convert-info" class="jf-count" style="margin-bottom:6px;"></div>
          <pre id="json-convert-out" class="jf-pre">Choose a format and press Convert.</pre>
        </div>
      </section>

      <section style="background:var(--bg);border:1px solid var(--border-outer);border-radius:12px;padding:14px;min-width:0;">
        <p style="margin:0;color:var(--muted);font-size:0.82rem;line-height:1.5;"><strong>Privacy:</strong> 100% client-side. JSON is parsed in memory only; nothing is sent to any server. Refreshing clears it.</p>
      </section>
    </div>`;

  const q = (s) => container.querySelector(s);
  const input = q('#json-input'), err = q('#json-error'), out = q('#json-output');
  const searchInput = q('#json-search'), searchInfo = q('#json-search-info');
  const set = (id, v) => { const e = q('#' + id); if (e) e.textContent = String(v); };
  let timer = null, lastText = '', lastParsed, convertText = '', queryText = '';

  const setValid = (state) => {
    const el = q('#json-valid');
    if (!el) return;
    if (state === true) { el.textContent = 'Valid'; el.style.color = '#10b981'; }
    else if (state === false) { el.textContent = 'Invalid'; el.style.color = '#ef4444'; }
    else { el.textContent = '—'; el.style.color = 'var(--muted)'; }
  };

  const updateStats = (raw, parsed) => {
    const s = stats(raw, parsed);
    set('json-char-count', raw.length); set('json-bytes', s.bytes); set('json-lines', raw ? s.lines : 0);
    set('json-keys', parsed !== undefined ? s.keys : 0); set('json-depth', parsed !== undefined ? s.depth : 0);
  };

  const showError = (msg) => {
    err.textContent = msg; err.style.display = '';
  };
  const clearError = () => { err.style.display = 'none'; };

  const applySearch = () => {
    const needle = (searchInput.value || '').toLowerCase();
    if (!lastText) { searchInfo.style.display = 'none'; return; }
    if (!needle) { out.innerHTML = ''; renderJsonText(lastText, out); searchInfo.style.display = 'none'; return; }
    const lines = lastText.split('\n');
    const matched = lines.filter((l) => l.toLowerCase().includes(needle));
    searchInfo.style.display = '';
    searchInfo.textContent = `${matched.length} of ${lines.length} lines match "${searchInput.value}"`;
    out.innerHTML = '';
    renderJsonText(matched.join('\n') || '(no matches)', out);
  };

  const showOutput = (text, parsed) => {
    lastText = text; lastParsed = parsed;
    out.innerHTML = ''; renderJsonText(text, out);
    clearError(); setValid(true); updateStats(text, parsed);
    applySearch();
  };

  const parseRaw = () => {
    const raw = input.value || '';
    if (!raw.trim()) { reset(); return null; }
    try { return JSON.parse(raw); }
    catch (e) {
      showError('Invalid JSON: ' + (e.message || 'syntax error'));
      out.innerHTML = ''; lastText = ''; lastParsed = undefined;
      setValid(false); updateStats(raw, undefined);
      return undefined;
    }
  };

  const reset = () => {
    out.innerHTML = ''; lastText = ''; lastParsed = undefined; treeRendered = false;
    clearError(); searchInfo.style.display = 'none'; searchInput.value = '';
    q('#json-tree').innerHTML = ''; q('#json-tree-info').textContent = '';
    set('json-valid', '—'); q('#json-valid').style.color = 'var(--muted)';
    q('#json-query-out').textContent = 'Run a JSONPath query to see matches here.';
    q('#json-query-info').textContent = '';
    setValid(null); updateStats(input.value, undefined);
  };

  const process = (action) => {
    const parsed = parseRaw();
    if (parsed === null || parsed === undefined) return;
    const val = q('#json-sort').checked ? sortKeysDeep(parsed) : parsed;
    if (action === 'minify') { showOutput(JSON.stringify(val), val); return; }
    const ind = q('#json-indent').value;
    showOutput(JSON.stringify(val, null, ind === 'tab' ? '\t' : Number(ind)), val);
  };

  /* ---------------- tabs ---------------- */
  const tabs = [...container.querySelectorAll('.jf-tab')];
  const panels = [...container.querySelectorAll('.jf-panel')];
  const activate = (name) => {
    tabs.forEach((t) => { const on = t.dataset.tab === name; t.classList.toggle('active', on); t.setAttribute('aria-selected', String(on)); });
    panels.forEach((p) => p.classList.toggle('active', p.dataset.panel === name));
    if (name === 'tree') renderTree();
  };
  tabs.forEach((t) => { t.onclick = () => activate(t.dataset.tab); });

  /* ---------------- tree ---------------- */
  const treeEl = q('#json-tree'), treeInfo = q('#json-tree-info');
  let treeRendered = false;

  const renderTree = (force) => {
    if (!force && treeRendered && lastParsed !== undefined) return;
    const parsed = parseRaw();
    treeEl.innerHTML = '';
    treeInfo.textContent = '';
    if (parsed === null || parsed === undefined) { treeRendered = false; return; }
    lastParsed = parsed;
    treeRendered = true;

    let nodes = 0;
    const MAX = 2500;
    const label = (v) => {
      if (v === null) return ['null', 'json-null'];
      if (Array.isArray(v)) return [`[ ${v.length} item${v.length === 1 ? '' : 's'} ]`, 'json-punc'];
      if (typeof v === 'object') { const k = Object.keys(v); return [`{ ${k.length} key${k.length === 1 ? '' : 's'} }`, 'json-punc']; }
      if (typeof v === 'string') return [JSON.stringify(v.length > 100 ? v.slice(0, 100) + '…' : v), 'json-str'];
      if (typeof v === 'number') return [String(v), 'json-num'];
      if (typeof v === 'boolean') return [String(v), 'json-bool'];
      return [String(v), ''];
    };
    const build = (value, key, depth) => {
      if (nodes++ > MAX) return null;
      const row = document.createElement('div');
      if (value !== null && typeof value === 'object') {
        const details = document.createElement('details');
        if (depth < 2) details.open = true;
        const summary = document.createElement('summary');
        const k = document.createElement('span'); k.className = 'jf-key'; k.textContent = key === undefined ? '$' : String(key) + ': ';
        const [txt, cls] = label(value);
        const t = document.createElement('span'); if (cls) t.className = cls; t.textContent = txt + ' ';
        const count = document.createElement('span'); count.className = 'jf-count'; count.textContent = key === undefined ? 'root' : '';
        summary.append(k, t, count);
        details.appendChild(summary);
        const entries = Array.isArray(value) ? value.map((v, i) => [i, v]) : Object.entries(value);
        for (const [childKey, child] of entries) {
          if (nodes > MAX) {
            const more = document.createElement('div');
            more.className = 'jf-leaf jf-count';
            more.textContent = `… ${entries.length} entries; tree truncated at ${MAX} nodes`;
            details.appendChild(more);
            break;
          }
          const childRow = build(child, childKey, depth + 1);
          if (childRow) details.appendChild(childRow);
        }
        row.appendChild(details);
      } else {
        row.className = 'jf-leaf';
        const k = document.createElement('span'); k.className = 'jf-key'; k.textContent = String(key) + ': ';
        const [txt, cls] = label(value);
        const v = document.createElement('span'); if (cls) v.className = cls; v.textContent = txt;
        row.append(k, v);
      }
      return row;
    };
    const root = build(parsed, undefined, 0);
    if (root) treeEl.appendChild(root);
    treeInfo.textContent = `${nodes > MAX ? `Showing first ${MAX} of ` : ''}${stats('', parsed).keys} keys · depth ${stats('', parsed).depth}`;
  };

  q('#json-tree-expand').onclick = () => { treeEl.querySelectorAll('details').forEach((d) => { d.open = true; }); };
  q('#json-tree-collapse').onclick = () => { treeEl.querySelectorAll('details').forEach((d) => { d.open = false; }); };
  q('#json-tree-copy').onclick = () => { const p = parseRaw(); if (p === null || p === undefined) return; copyText(JSON.stringify(p, null, 2), q('#json-tree-copy')); };

  /* ---------------- JSONPath ---------------- */
  const pathInput = q('#json-path'), queryOut = q('#json-query-out'), queryInfo = q('#json-query-info');
  const runQuery = () => {
    const parsed = parseRaw();
    if (parsed === null || parsed === undefined) { queryOut.textContent = 'Fix the JSON input first.'; queryInfo.textContent = ''; return; }
    try {
      if (!pathInput.value.trim()) pathInput.value = '$';
      const matches = jsonPath(parsed, pathInput.value);
      queryText = JSON.stringify(matches.length === 1 ? matches[0] : matches, null, 2);
      queryOut.innerHTML = ''; renderJsonText(queryText, queryOut);
      queryInfo.textContent = `${matches.length} match${matches.length === 1 ? '' : 'es'} for ${pathInput.value.trim()}`;
    } catch (e) {
      queryText = '';
      queryOut.textContent = 'JSONPath error: ' + (e.message || 'invalid expression');
      queryInfo.textContent = '';
    }
  };
  q('#json-query-run').onclick = runQuery;
  pathInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); runQuery(); } });
  container.querySelectorAll('.jf-chip').forEach((chip) => {
    chip.onclick = () => { pathInput.value = chip.dataset.path; runQuery(); };
  });

  /* ---------------- Convert ---------------- */
  const target = q('#json-target'), convertOut = q('#json-convert-out'), convertInfo = q('#json-convert-info');
  const runConvert = () => {
    const parsed = parseRaw();
    if (parsed === null || parsed === undefined) { convertOut.textContent = 'Fix the JSON input first.'; convertInfo.textContent = ''; convertText = ''; return; }
    const kind = target.value;
    try {
      if (kind === 'csv') convertText = toCSV(parsed);
      else if (kind === 'xml') convertText = toXML(parsed);
      else if (kind === 'yaml') convertText = toYAML(parsed);
      else convertText = toTypeScript(parsed);
      convertOut.textContent = convertText || '(empty output)';
      const ext = { csv: 'csv', xml: 'xml', yaml: 'yaml', ts: 'ts' }[kind];
      convertInfo.textContent = `${kind.toUpperCase()} · ${convertText.split('\n').length} lines · ${new Blob([convertText]).size} bytes (.${ext})`;
    } catch (e) {
      convertText = '';
      convertOut.textContent = 'Conversion failed: ' + (e.message || 'unknown error');
      convertInfo.textContent = '';
    }
  };
  q('#json-convert-run').onclick = runConvert;
  target.onchange = () => { if (convertText) runConvert(); };
  q('#json-convert-copy').onclick = () => { if (convertText) copyText(convertText, q('#json-convert-copy')); };
  q('#json-convert-download').onclick = () => {
    if (!convertText) return;
    const kind = target.value;
    const mime = { csv: 'text/csv', xml: 'application/xml', yaml: 'text/yaml', ts: 'text/typescript' }[kind];
    const ext = { csv: 'csv', xml: 'xml', yaml: 'yaml', ts: 'ts' }[kind];
    downloadText(convertText, `converted.${ext}`, mime);
  };

  /* ---------------- wiring ---------------- */
  q('#json-format').onclick = () => process('format');
  q('#json-minify').onclick = () => process('minify');
  q('#json-sort').onchange = () => { if (input.value.trim()) process('format'); };
  q('#json-indent').onchange = () => { if (input.value.trim() && lastText) process('format'); };
  q('#json-clear').onclick = () => { input.value = ''; reset(); };
  q('#json-copy').onclick = () => copyText(lastText || out.textContent || '', q('#json-copy'));
  q('#json-download').onclick = () => { if (lastText) downloadText(lastText, 'formatted.json'); };
  searchInput.addEventListener('input', applySearch);
  q('#json-file').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => { input.value = String(r.result || ''); process('format'); };
    r.readAsText(f); e.target.value = '';
  });

  const sample = {
    name: 'Tools Maya',
    version: 1,
    live: true,
    categories: ['Developer & Security', 'US Finance & Tax'],
    tools: [
      { slug: 'json-formatter', price: 0, features: ['format', 'minify', 'tree view', 'jsonpath', 'convert'] },
      { slug: 'base64', price: 0, features: ['encode', 'decode', 'file support'] }
    ],
    meta: { updatedAt: '2026-12-07', private: true, owner: null }
  };
  q('#json-sample').onclick = () => { input.value = JSON.stringify(sample, null, 2); process('format'); };

  input.addEventListener('input', () => {
    treeRendered = false;
    updateStats(input.value, undefined);
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => { if (input.value.trim()) process('format'); else reset(); }, 450);
  });
}
