/*
 * JSON to TypeScript & Zod Converter
 * Convert any JSON payload into TypeScript interfaces/types or Zod schemas 100% client-side.
 */
export function mount(container) {
  container.innerHTML = `
    <style>
      .jz-wrap { display: flex; flex-direction: column; gap: 14px; }
      .jz-bar { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 12px; }
      .jz-bar label { font-size: .8rem; font-weight: 700; color: #334155; display: flex; align-items: center; gap: 6px; }
      .jz-bar input[type="text"], .jz-bar select { padding: 7px 10px; border: 1px solid #cbd5e1; border-radius: 9px; font: inherit; font-size: .85rem; background: #fff; }
      .jz-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
      @media (max-width: 780px) { .jz-grid { grid-template-columns: 1fr; } }
      .jz-box { display: flex; flex-direction: column; gap: 6px; }
      .jz-box textarea { width: 100%; min-height: 300px; padding: 12px; border: 1px solid #cbd5e1; border-radius: 12px; font-family: ui-monospace, monospace; font-size: .84rem; resize: vertical; background: #fff; }
      .jz-btns { display: flex; gap: 8px; flex-wrap: wrap; }
      .jz-btn { padding: 8px 14px; border-radius: 10px; border: 1px solid #cbd5e1; background: #f8fafc; font: inherit; font-size: .84rem; font-weight: 700; cursor: pointer; }
      .jz-btn.primary { background: #0f172a; color: #fff; border-color: #0f172a; }
      .jz-prog { display: none; width: 100%; background: #e2e8f0; border-radius: 999px; height: 7px; overflow: hidden; }
      .jz-prog.show { display: block; }
      .jz-prog i { display: block; height: 100%; width: 0%; background: #10b981; transition: width .15s; }
      .jz-status { font-size: .82rem; color: #475569; min-height: 18px; }
    </style>
    <div class="jz-wrap">
      <div class="jz-bar">
        <label>Root Name <input type="text" id="jzRoot" value="Root" style="width:120px" /></label>
        <label>Output
          <select id="jzMode">
            <option value="ts-interface">TypeScript Interface</option>
            <option value="ts-type">TypeScript Type</option>
            <option value="zod">Zod Schema</option>
          </select>
        </label>
        <label><input type="checkbox" id="jzExport" checked /> export</label>
        <div class="jz-btns" style="margin-left:auto">
          <button type="button" class="jz-btn" id="jzSample">Load Sample</button>
          <button type="button" class="jz-btn" id="jzCopy">Copy Output</button>
          <button type="button" class="jz-btn primary" id="jzDownload">Download .ts</button>
        </div>
      </div>
      <div class="jz-grid">
        <div class="jz-box">
          <label style="font-size:.82rem;font-weight:700;color:#334155">Input JSON</label>
          <textarea id="jzIn" placeholder='{"id": 1, "name": "Maya", "active": true}'></textarea>
        </div>
        <div class="jz-box">
          <label style="font-size:.82rem;font-weight:700;color:#334155">Generated TypeScript / Zod</label>
          <textarea id="jzOut" readonly></textarea>
        </div>
      </div>
      <div class="jz-prog" id="jzProg"><i id="jzBar"></i></div>
      <div class="jz-status" id="jzStatus">Paste JSON to convert instantly.</div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  const pascal = (s) => (s || 'Item').replace(/[^a-zA-Z0-9]+(.)/g, (_, c) => c.toUpperCase()).replace(/^[a-z]/, (c) => c.toUpperCase()).replace(/[^a-zA-Z0-9]/g, '') || 'Item';

  function toTs(val, name, mode, exp, defs) {
    if (val === null) return 'null';
    if (Array.isArray(val)) {
      if (!val.length) return 'unknown[]';
      const first = toTs(val[0], name + 'Item', mode, exp, defs);
      return first.includes(' ') || first.includes('|') ? `(${first})[]` : `${first}[]`;
    }
    if (typeof val === 'object') {
      const lines = Object.entries(val).map(([k, v]) => {
        const key = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : JSON.stringify(k);
        return `  ${key}: ${toTs(v, pascal(k), mode, exp, defs)};`;
      });
      const prefix = exp ? 'export ' : '';
      if (mode === 'ts-type') defs.push(`${prefix}type ${name} = {\n${lines.join('\n')}\n};`);
      else defs.push(`${prefix}interface ${name} {\n${lines.join('\n')}\n}`);
      return name;
    }
    return typeof val;
  }

  function toZod(val) {
    if (val === null) return 'z.null()';
    if (Array.isArray(val)) return val.length ? `z.array(${toZod(val[0])})` : 'z.array(z.unknown())';
    if (typeof val === 'object') {
      const entries = Object.entries(val).map(([k, v]) => {
        const key = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : JSON.stringify(k);
        return `  ${key}: ${toZod(v)}`;
      });
      return `z.object({\n${entries.join(',\n')}\n})`;
    }
    if (typeof val === 'string') return 'z.string()';
    if (typeof val === 'number') return 'z.number()';
    if (typeof val === 'boolean') return 'z.boolean()';
    return 'z.unknown()';
  }

  function convert() {
    const raw = $('jzIn').value.trim();
    if (!raw) { $('jzOut').value = ''; $('jzStatus').textContent = 'Paste JSON to convert instantly.'; return; }
    try {
      const data = JSON.parse(raw);
      const root = pascal($('jzRoot').value.trim() || 'Root');
      const mode = $('jzMode').value;
      const exp = $('jzExport').checked;
      if (mode === 'zod') {
        const prefix = exp ? 'export ' : '';
        $('jzOut').value = `import { z } from "zod";\n\n${prefix}const ${root}Schema = ${toZod(data)};\n\n${prefix}type ${root} = z.infer<typeof ${root}Schema>;`;
      } else {
        const defs = [];
        const res = toTs(data, root, mode, exp, defs);
        if (!defs.length) defs.push(`${exp ? 'export ' : ''}type ${root} = ${res};`);
        $('jzOut').value = defs.reverse().join('\n\n');
      }
      $('jzStatus').textContent = 'Converted successfully.';
    } catch (e) {
      $('jzStatus').textContent = 'Invalid JSON: ' + e.message;
    }
  }

  $('jzSample').onclick = () => {
    $('jzIn').value = JSON.stringify({
      id: 101,
      name: 'Tools Maya',
      active: true,
      tags: ['pdf', 'audio', 'dev'],
      meta: { version: 2, free: true }
    }, null, 2);
    convert();
  };

  $('jzCopy').onclick = async () => {
    if (!$('jzOut').value) return;
    await navigator.clipboard.writeText($('jzOut').value);
    $('jzStatus').textContent = 'Copied to clipboard!';
  };

  $('jzDownload').onclick = () => {
    if (!$('jzOut').value) return;
    $('jzProg').classList.add('show');
    $('jzBar').style.width = '50%';
    $('jzStatus').textContent = 'Preparing .ts file… 50%';
    setTimeout(() => {
      const blob = new Blob([$('jzOut').value], { type: 'text/typescript' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${($('jzRoot').value.trim() || 'types').toLowerCase()}.ts`;
      a.click();
      $('jzBar').style.width = '100%';
      $('jzStatus').textContent = 'Downloaded — 100%';
    }, 60);
  };

  $('jzIn').oninput = convert;
  $('jzRoot').oninput = convert;
  $('jzMode').onchange = convert;
  $('jzExport').onchange = convert;
}
