/*
 * Open Graph & Social Card Previewer — 100% client-side.
 * Previews link cards for X/Twitter, Facebook, LinkedIn, and Discord,
 * supports local image upload or image URL, and generates OG/Twitter meta tags.
 * Nothing ever leaves the browser.
 */

export function mount(container) {
  container.textContent = '';

  const wrap = document.createElement('div');
  wrap.className = 'tool-shell';
  wrap.style.cssText = 'width:100%;max-width:960px;margin:0 auto;display:flex;flex-direction:column;gap:16px;min-width:0;';

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:16px;width:100%;min-width:0;';

  // Left: Form inputs
  const form = document.createElement('div');
  form.style.cssText = 'display:flex;flex-direction:column;gap:10px;min-width:0;';

  const makeField = (labelText, placeholder, defaultVal = '', isTextarea = false) => {
    const box = document.createElement('div');
    box.style.cssText = 'display:flex;flex-direction:column;gap:4px;min-width:0;';
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    lbl.style.cssText = 'font-size:12px;font-weight:600;opacity:0.85;';
    const el = document.createElement(isTextarea ? 'textarea' : 'input');
    el.className = 'tool-input';
    if (!isTextarea) el.type = 'text';
    else el.rows = 3;
    el.placeholder = placeholder;
    el.value = defaultVal;
    el.style.cssText = 'width:100%;box-sizing:border-box;font-size:13px;';
    box.append(lbl, el);
    form.appendChild(box);
    return el;
  };

  const titleIn = makeField('OG Title (max 60 chars)', 'Your Page Title', 'Tools Maya — Free, Private Browser Utilities');
  const descIn = makeField('OG Description (max 155 chars)', 'Short compelling description...', '150+ fast, 100% client-side calculators, converters, and developer tools with zero ads or sign-up.', true);
  const urlIn = makeField('Canonical URL', 'https://example.com/page', 'https://toolsmaya.com');
  const siteIn = makeField('Site Name', 'Tools Maya', 'Tools Maya');
  const imgUrlIn = makeField('OG Image URL (1200×630 recommended)', 'https://example.com/og.png', '');

  // Local image upload
  const fileBox = document.createElement('div');
  fileBox.style.cssText = 'display:flex;flex-direction:column;gap:4px;';
  const fileLbl = document.createElement('label');
  fileLbl.textContent = 'Or Preview Local Image (100% offline):';
  fileLbl.style.cssText = 'font-size:12px;font-weight:600;opacity:0.85;';
  const fileIn = document.createElement('input');
  fileIn.type = 'file';
  fileIn.accept = 'image/*';
  fileIn.style.cssText = 'font-size:12px;';
  fileBox.append(fileLbl, fileIn);
  form.appendChild(fileBox);

  // Generated Meta Tags
  const codeHead = document.createElement('div');
  codeHead.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-top:6px;';
  const codeLbl = document.createElement('span');
  codeLbl.textContent = 'Generated Meta Tags';
  codeLbl.style.cssText = 'font-size:12px;font-weight:700;';
  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'btn-secondary';
  copyBtn.textContent = 'Copy HTML';
  copyBtn.style.cssText = 'padding:4px 10px;font-size:12px;border-radius:6px;cursor:pointer;';
  codeHead.append(codeLbl, copyBtn);

  const codeOut = document.createElement('textarea');
  codeOut.className = 'tool-input';
  codeOut.rows = 7;
  codeOut.readOnly = true;
  codeOut.style.cssText = 'width:100%;box-sizing:border-box;font-family:monospace;font-size:11px;line-height:1.4;';
  form.append(codeHead, codeOut);

  // Right: Live Previews
  const previewCol = document.createElement('div');
  previewCol.style.cssText = 'display:flex;flex-direction:column;gap:12px;min-width:0;';

  const tabs = document.createElement('div');
  tabs.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;';
  const platforms = ['X / Twitter', 'Facebook', 'LinkedIn', 'Discord'];
  let activePlatform = 'X / Twitter';

  const cardWrap = document.createElement('div');
  cardWrap.style.cssText = 'border:1px solid var(--border, #e2e8f0);border-radius:12px;overflow:hidden;background:var(--card-bg, #ffffff);color:var(--text, #0f172a);';

  const cardImgBox = document.createElement('div');
  cardImgBox.style.cssText = 'width:100%;aspect-ratio:1200/630;background:#1e293b;display:flex;align-items:center;justify-content:center;overflow:hidden;color:#94a3b8;font-size:13px;';
  const cardImg = document.createElement('img');
  cardImg.alt = 'OG Preview';
  cardImg.style.cssText = 'width:100%;height:100%;object-fit:cover;display:none;';
  const cardPlaceholder = document.createElement('span');
  cardPlaceholder.textContent = '1200 × 630 OG Image Preview';
  cardImgBox.append(cardImg, cardPlaceholder);

  const cardBody = document.createElement('div');
  cardBody.style.cssText = 'padding:12px 14px;display:flex;flex-direction:column;gap:4px;';
  const cardDomain = document.createElement('div');
  cardDomain.style.cssText = 'font-size:11px;text-transform:uppercase;opacity:0.65;letter-spacing:0.4px;';
  const cardTitle = document.createElement('div');
  cardTitle.style.cssText = 'font-size:15px;font-weight:700;line-height:1.3;';
  const cardDesc = document.createElement('div');
  cardDesc.style.cssText = 'font-size:13px;opacity:0.8;line-height:1.4;';
  cardBody.append(cardDomain, cardTitle, cardDesc);

  cardWrap.append(cardImgBox, cardBody);

  const tabBtns = platforms.map(p => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = p === activePlatform ? 'btn-primary' : 'btn-secondary';
    b.textContent = p;
    b.style.cssText = 'padding:6px 12px;font-size:12px;font-weight:600;border-radius:6px;cursor:pointer;';
    b.addEventListener('click', () => {
      activePlatform = p;
      tabBtns.forEach((btn, idx) => {
        btn.className = platforms[idx] === activePlatform ? 'btn-primary' : 'btn-secondary';
      });
      render();
    });
    tabs.appendChild(b);
    return b;
  });

  const hint = document.createElement('div');
  hint.style.cssText = 'font-size:12px;opacity:0.75;';
  previewCol.append(tabs, cardWrap, hint);

  let localImgDataUrl = '';

  const escAttr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const render = () => {
    const t = titleIn.value.trim() || 'Untitled Page';
    const d = descIn.value.trim() || 'No description provided.';
    const u = urlIn.value.trim() || 'https://example.com';
    const s = siteIn.value.trim() || 'Website';
    const imgSrc = localImgDataUrl || imgUrlIn.value.trim();

    let host = u;
    try { host = new URL(u).hostname; } catch {}

    cardDomain.textContent = activePlatform === 'LinkedIn' ? `${s} • ${host}` : host;
    cardTitle.textContent = t;
    cardDesc.textContent = activePlatform === 'X / Twitter' ? d.slice(0, 110) : d;

    if (imgSrc) {
      cardImg.src = imgSrc;
      cardImg.style.display = 'block';
      cardPlaceholder.style.display = 'none';
    } else {
      cardImg.style.display = 'none';
      cardPlaceholder.style.display = 'block';
    }

    hint.textContent = `Previewing ${activePlatform} card · Title: ${t.length}/60 chars · Desc: ${d.length}/155 chars`;

    const imgTag = imgUrlIn.value.trim() || 'https://example.com/og-image.png';
    codeOut.value = [
      `<meta property="og:type" content="website" />`,
      `<meta property="og:title" content="${escAttr(t)}" />`,
      `<meta property="og:description" content="${escAttr(d)}" />`,
      `<meta property="og:url" content="${escAttr(u)}" />`,
      `<meta property="og:site_name" content="${escAttr(s)}" />`,
      `<meta property="og:image" content="${escAttr(imgTag)}" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<meta name="twitter:title" content="${escAttr(t)}" />`,
      `<meta name="twitter:description" content="${escAttr(d)}" />`,
      `<meta name="twitter:image" content="${escAttr(imgTag)}" />`
    ].join('\n');
  };

  [titleIn, descIn, urlIn, siteIn, imgUrlIn].forEach(el => el.addEventListener('input', render));

  fileIn.addEventListener('change', () => {
    const f = fileIn.files && fileIn.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      localImgDataUrl = String(reader.result || '');
      render();
    };
    reader.readAsDataURL(f);
  });

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(codeOut.value);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy HTML'; }, 1500);
    } catch {
      codeOut.select();
    }
  });

  render();
  grid.append(form, previewCol);
  wrap.appendChild(grid);
  container.appendChild(wrap);

  if (window.MayaShare && typeof window.MayaShare.attach === 'function') {
    window.MayaShare.attach(wrap, { slug: 'og-image-preview', title: 'Open Graph & Social Card Previewer' });
  }
}
