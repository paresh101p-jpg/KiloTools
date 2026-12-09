/**
 * Markdown to HTML Converter — 100% client-side.
 * Convert Markdown to clean, semantic HTML with live safe DOM preview, raw HTML output, and .html/.md download.
 */

function createEl(tag, styles, text) {
  const el = document.createElement(tag);
  if (styles) el.style.cssText = styles;
  if (text !== undefined) el.textContent = text;
  return el;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function appendInlineNodes(parent, text) {
  // Parse inline **bold**, *italic*, `code`, [label](url) safely into DOM nodes
  const tokenRe = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let m;
  while ((m = tokenRe.exec(text)) !== null) {
    if (m.index > last) {
      parent.appendChild(document.createTextNode(text.slice(last, m.index)));
    }
    const tok = m[0];
    if (tok.startsWith('**') && tok.endsWith('**')) {
      const strong = document.createElement('strong');
      strong.textContent = tok.slice(2, -2);
      parent.appendChild(strong);
    } else if (tok.startsWith('*') && tok.endsWith('*')) {
      const em = document.createElement('em');
      em.textContent = tok.slice(1, -1);
      parent.appendChild(em);
    } else if (tok.startsWith('`') && tok.endsWith('`')) {
      const code = createEl('code', 'padding:2px 5px;border-radius:4px;background:var(--border-outer);font-size:0.88em;', tok.slice(1, -1));
      parent.appendChild(code);
    } else if (tok.startsWith('[')) {
      const lm = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(tok);
      if (lm) {
        const a = document.createElement('a');
        a.textContent = lm[1];
        const href = lm[2].trim();
        if (/^https?:\/\//i.test(href) || href.startsWith('/') || href.startsWith('#')) {
          a.href = href;
        } else {
          a.href = '#';
        }
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        parent.appendChild(a);
      } else {
        parent.appendChild(document.createTextNode(tok));
      }
    }
    last = tokenRe.lastIndex;
  }
  if (last < text.length) {
    parent.appendChild(document.createTextNode(text.slice(last)));
  }
}

function inlineToHtml(text) {
  let out = escapeHtml(text);
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
    const safe = /^https?:\/\//i.test(url.trim()) || url.trim().startsWith('/') || url.trim().startsWith('#') ? escapeHtml(url.trim()) : '#';
    return `<a href="${safe}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  });
  return out;
}

function parseMarkdown(md) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const frag = document.createDocumentFragment();
  const htmlLines = [];

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.trim().startsWith('```')) {
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      const codeText = codeLines.join('\n');
      const pre = createEl('pre', 'padding:10px;border-radius:8px;background:var(--bg);border:1px solid var(--border-outer);overflow-x:auto;font-size:0.84rem;');
      const codeEl = document.createElement('code');
      codeEl.textContent = codeText;
      pre.appendChild(codeEl);
      frag.appendChild(pre);
      htmlLines.push(`<pre><code>${escapeHtml(codeText)}</code></pre>`);
      i++;
      continue;
    }

    // Horizontal rule
    if (/^\s*([-*_])\1{2,}\s*$/.test(line)) {
      frag.appendChild(document.createElement('hr'));
      htmlLines.push('<hr>');
      i++;
      continue;
    }

    // Heading
    const hm = /^(#{1,6})\s+(.*)$/.exec(line);
    if (hm) {
      const lvl = hm[1].length;
      const h = document.createElement('h' + lvl);
      h.style.margin = '10px 0 6px';
      appendInlineNodes(h, hm[2]);
      frag.appendChild(h);
      htmlLines.push(`<h${lvl}>${inlineToHtml(hm[2])}</h${lvl}>`);
      i++;
      continue;
    }

    // Blockquote
    if (line.trim().startsWith('> ')) {
      const qText = line.trim().slice(2);
      const bq = createEl('blockquote', 'margin:8px 0;padding:6px 12px;border-left:3px solid var(--accent, #2563eb);color:var(--muted);');
      appendInlineNodes(bq, qText);
      frag.appendChild(bq);
      htmlLines.push(`<blockquote><p>${inlineToHtml(qText)}</p></blockquote>`);
      i++;
      continue;
    }

    // Unordered list
    if (/^\s*[-*+]\s+/.test(line)) {
      const ul = document.createElement('ul');
      ul.style.paddingLeft = '20px';
      const itemsHtml = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        const itemText = lines[i].replace(/^\s*[-*+]\s+/, '');
        const li = document.createElement('li');
        appendInlineNodes(li, itemText);
        ul.appendChild(li);
        itemsHtml.push(`  <li>${inlineToHtml(itemText)}</li>`);
        i++;
      }
      frag.appendChild(ul);
      htmlLines.push(`<ul>\n${itemsHtml.join('\n')}\n</ul>`);
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const ol = document.createElement('ol');
      ol.style.paddingLeft = '20px';
      const itemsHtml = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        const itemText = lines[i].replace(/^\s*\d+\.\s+/, '');
        const li = document.createElement('li');
        appendInlineNodes(li, itemText);
        ol.appendChild(li);
        itemsHtml.push(`  <li>${inlineToHtml(itemText)}</li>`);
        i++;
      }
      frag.appendChild(ol);
      htmlLines.push(`<ol>\n${itemsHtml.join('\n')}\n</ol>`);
      continue;
    }

    // Blank line
    if (!line.trim()) {
      i++;
      continue;
    }

    // Paragraph
    const p = createEl('p', 'margin:6px 0;line-height:1.6;');
    appendInlineNodes(p, line);
    frag.appendChild(p);
    htmlLines.push(`<p>${inlineToHtml(line)}</p>`);
    i++;
  }

  return { frag, html: htmlLines.join('\n') };
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const SAMPLE_MD = `# Welcome to Markdown to HTML

Convert **clean Markdown** into *semantic HTML* 100% locally in your browser.

## Key Features
- Instant live preview
- Zero server uploads
- Copy-ready HTML output

> Privacy first: your text never leaves your device.

\`\`\`js
console.log("Hello, Tools Maya!");
\`\`\`

Learn more at [Tools Maya](https://kilotools.krishnavibez.in).`;

export function mount(root) {
  root.replaceChildren();

  let activeTab = 'preview'; // 'preview' | 'html'

  const wrap = createEl('div', 'display:flex;flex-direction:column;gap:12px;width:100%;box-sizing:border-box;');

  // Toolbar
  const toolbar = createEl('div', 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;');
  const leftBtns = createEl('div', 'display:flex;flex-wrap:wrap;gap:8px;');
  const sampleBtn = createEl('button', 'padding:7px 12px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.82rem;font-weight:600;cursor:pointer;', 'Load Sample');
  sampleBtn.type = 'button';
  const clearBtn = createEl('button', 'padding:7px 12px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.82rem;font-weight:600;cursor:pointer;', 'Clear');
  clearBtn.type = 'button';
  leftBtns.appendChild(sampleBtn);
  leftBtns.appendChild(clearBtn);

  const statsEl = createEl('span', 'font-size:0.8rem;color:var(--muted);', '');
  toolbar.appendChild(leftBtns);
  toolbar.appendChild(statsEl);
  wrap.appendChild(toolbar);

  // Split Grid
  const grid = createEl('div', 'display:flex;flex-wrap:wrap;gap:14px;width:100%;align-items:stretch;');

  const editorCol = createEl('div', 'flex:1 1 280px;min-width:0;display:flex;flex-direction:column;gap:6px;');
  editorCol.appendChild(createEl('div', 'font-size:0.8rem;font-weight:700;color:var(--muted);', 'Markdown Input'));
  const textarea = createEl('textarea', 'width:100%;min-height:320px;padding:12px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-family:monospace;font-size:0.86rem;line-height:1.5;resize:vertical;box-sizing:border-box;');
  textarea.value = SAMPLE_MD;
  editorCol.appendChild(textarea);

  const outCol = createEl('div', 'flex:1 1 280px;min-width:0;display:flex;flex-direction:column;gap:8px;');
  const tabRow = createEl('div', 'display:flex;gap:8px;align-items:center;');
  const prevTabBtn = createEl('button', 'padding:6px 12px;border-radius:7px;border:1px solid var(--border-outer);font-size:0.8rem;font-weight:600;cursor:pointer;', 'Live Preview');
  prevTabBtn.type = 'button';
  const htmlTabBtn = createEl('button', 'padding:6px 12px;border-radius:7px;border:1px solid var(--border-outer);font-size:0.8rem;font-weight:600;cursor:pointer;', 'Raw HTML');
  htmlTabBtn.type = 'button';
  tabRow.appendChild(prevTabBtn);
  tabRow.appendChild(htmlTabBtn);
  outCol.appendChild(tabRow);

  const previewPane = createEl('div', 'min-height:280px;padding:14px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);overflow-y:auto;box-sizing:border-box;');
  const htmlPane = createEl('pre', 'margin:0;min-height:280px;padding:14px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);font-size:0.8rem;overflow:auto;white-space:pre-wrap;word-break:break-all;box-sizing:border-box;display:none;');
  outCol.appendChild(previewPane);
  outCol.appendChild(htmlPane);

  const exportRow = createEl('div', 'display:flex;flex-wrap:wrap;gap:8px;');
  const copyHtmlBtn = createEl('button', 'flex:1 1 110px;padding:9px 12px;border-radius:8px;border:none;background:var(--accent, #2563eb);color:#fff;font-weight:700;cursor:pointer;font-size:0.84rem;', 'Copy HTML');
  copyHtmlBtn.type = 'button';
  const dlHtmlBtn = createEl('button', 'flex:1 1 110px;padding:9px 12px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.84rem;', 'Download .html');
  dlHtmlBtn.type = 'button';
  const dlMdBtn = createEl('button', 'flex:1 1 110px;padding:9px 12px;border-radius:8px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-weight:600;cursor:pointer;font-size:0.84rem;', 'Download .md');
  dlMdBtn.type = 'button';
  exportRow.appendChild(copyHtmlBtn);
  exportRow.appendChild(dlHtmlBtn);
  exportRow.appendChild(dlMdBtn);
  outCol.appendChild(exportRow);

  grid.appendChild(editorCol);
  grid.appendChild(outCol);
  wrap.appendChild(grid);
  root.appendChild(wrap);

  let currentHtml = '';

  function updateTabs() {
    prevTabBtn.style.background = activeTab === 'preview' ? 'var(--accent, #2563eb)' : 'var(--bg)';
    prevTabBtn.style.color = activeTab === 'preview' ? '#fff' : 'var(--text)';
    htmlTabBtn.style.background = activeTab === 'html' ? 'var(--accent, #2563eb)' : 'var(--bg)';
    htmlTabBtn.style.color = activeTab === 'html' ? '#fff' : 'var(--text)';
    previewPane.style.display = activeTab === 'preview' ? 'block' : 'none';
    htmlPane.style.display = activeTab === 'html' ? 'block' : 'none';
  }

  function render() {
    const md = textarea.value;
    const words = md.trim() ? md.trim().split(/\s+/).length : 0;
    statsEl.textContent = `${words} words · ${md.length} chars`;
    const { frag, html } = parseMarkdown(md);
    currentHtml = html;
    previewPane.replaceChildren(frag);
    htmlPane.textContent = html;
  }

  prevTabBtn.addEventListener('click', () => { activeTab = 'preview'; updateTabs(); });
  htmlTabBtn.addEventListener('click', () => { activeTab = 'html'; updateTabs(); });
  textarea.addEventListener('input', render);
  sampleBtn.addEventListener('click', () => { textarea.value = SAMPLE_MD; render(); });
  clearBtn.addEventListener('click', () => { textarea.value = ''; render(); });

  copyHtmlBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(currentHtml).then(() => {
      copyHtmlBtn.textContent = 'Copied!';
      setTimeout(() => { copyHtmlBtn.textContent = 'Copy HTML'; }, 1500);
    });
  });

  dlHtmlBtn.addEventListener('click', () => {
    const doc = `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n<title>Converted Markdown</title>\n</head>\n<body>\n${currentHtml}\n</body>\n</html>\n`;
    downloadBlob(new Blob([doc], { type: 'text/html' }), 'converted.html');
  });

  dlMdBtn.addEventListener('click', () => {
    downloadBlob(new Blob([textarea.value], { type: 'text/markdown' }), 'document.md');
  });

  updateTabs();
  render();
}
