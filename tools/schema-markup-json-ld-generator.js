/*
 * Schema Markup & JSON-LD Generator
 * Generate valid JSON-LD structured data for Article, Product, FAQPage, and LocalBusiness.
 * 100% client-side, no upload, no signup.
 */
export function mount(container) {
  const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD', 'JPY', 'AED', 'SGD', 'CHF', 'CNY', 'SAR'];

  container.innerHTML = `
    <style>
      .sm-wrap { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; align-items: start; }
      @media (max-width: 820px) { .sm-wrap { grid-template-columns: 1fr; } }
      .sm-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 14px; display: flex; flex-direction: column; gap: 10px; }
      .sm-field { display: flex; flex-direction: column; gap: 4px; }
      .sm-field label { font-size: .8rem; font-weight: 700; color: #334155; }
      .sm-field input, .sm-field select, .sm-field textarea { padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 10px; font: inherit; font-size: .85rem; background: #fff; width: 100%; }
      .sm-btns { display: flex; gap: 8px; flex-wrap: wrap; }
      .sm-btn { padding: 8px 14px; border-radius: 10px; border: 1px solid #cbd5e1; background: #f8fafc; font: inherit; font-size: .84rem; font-weight: 700; cursor: pointer; }
      .sm-btn.primary { background: #0f172a; color: #fff; border-color: #0f172a; }
      .sm-out { width: 100%; min-height: 320px; padding: 12px; border-radius: 12px; background: #0f172a; color: #e2e8f0; font-family: ui-monospace, monospace; font-size: .8rem; border: none; resize: vertical; }
      .sm-prog { display: none; width: 100%; background: #e2e8f0; border-radius: 999px; height: 7px; overflow: hidden; }
      .sm-prog.show { display: block; }
      .sm-prog i { display: block; height: 100%; width: 0%; background: #10b981; transition: width .15s; }
      .sm-status { font-size: .82rem; color: #475569; min-height: 18px; }
    </style>
    <div class="sm-wrap">
      <div class="sm-card">
        <div class="sm-field">
          <label for="smType">Schema Type</label>
          <select id="smType">
            <option value="Article">Article / Blog Post</option>
            <option value="Product">Product (with Price &amp; Currency)</option>
            <option value="FAQPage">FAQPage</option>
            <option value="LocalBusiness">LocalBusiness</option>
          </select>
        </div>
        <div id="smFields" style="display:flex;flex-direction:column;gap:10px"></div>
      </div>
      <div class="sm-card">
        <div class="sm-btns">
          <button type="button" class="sm-btn" id="smCopy">Copy JSON-LD</button>
          <button type="button" class="sm-btn primary" id="smDownload">Download .json</button>
        </div>
        <textarea class="sm-out" id="smOut" readonly></textarea>
        <div class="sm-prog" id="smProg"><i id="smBar"></i></div>
        <div class="sm-status" id="smStatus">Edit fields to generate JSON-LD schema.</div>
      </div>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);

  function renderFields() {
    const t = $('smType').value;
    const box = $('smFields');
    if (t === 'Article') {
      box.innerHTML = `
        <div class="sm-field"><label>Headline</label><input id="f1" value="How to Optimize Core Web Vitals" /></div>
        <div class="sm-field"><label>Author Name</label><input id="f2" value="Tools Maya Editorial" /></div>
        <div class="sm-field"><label>URL</label><input id="f3" value="https://toolsmaya.com/blog/example" /></div>
        <div class="sm-field"><label>Date Published</label><input id="f4" type="date" value="2026-12-12" /></div>
      `;
    } else if (t === 'Product') {
      box.innerHTML = `
        <div class="sm-field"><label>Product Name</label><input id="f1" value="Wireless Noise-Canceling Headphones" /></div>
        <div class="sm-field"><label>Brand</label><input id="f2" value="AudioPro" /></div>
        <div class="sm-field"><label>Price</label><input id="f3" type="number" step="0.01" value="149.99" /></div>
        <div class="sm-field"><label>Currency</label><select id="f4">${CURRENCIES.map((c) => `<option value="${c}">${c}</option>`).join('')}</select></div>
      `;
    } else if (t === 'FAQPage') {
      box.innerHTML = `
        <div class="sm-field"><label>Question 1</label><input id="f1" value="Is this tool free to use?" /></div>
        <div class="sm-field"><label>Answer 1</label><textarea id="f2" rows="2">Yes, it is 100% free and runs locally in your browser.</textarea></div>
        <div class="sm-field"><label>Question 2</label><input id="f3" value="Do you store my data?" /></div>
        <div class="sm-field"><label>Answer 2</label><textarea id="f4" rows="2">No, nothing is ever uploaded to any server.</textarea></div>
      `;
    } else {
      box.innerHTML = `
        <div class="sm-field"><label>Business Name</label><input id="f1" value="Maya Digital Studio" /></div>
        <div class="sm-field"><label>Phone</label><input id="f2" value="+1-555-0199" /></div>
        <div class="sm-field"><label>City &amp; Country</label><input id="f3" value="Austin, USA" /></div>
        <div class="sm-field"><label>Website URL</label><input id="f4" value="https://toolsmaya.com" /></div>
      `;
    }
    box.querySelectorAll('input, select, textarea').forEach((el) => {
      el.oninput = buildSchema;
      el.onchange = buildSchema;
    });
    buildSchema();
  }

  function buildSchema() {
    const t = $('smType').value;
    const v = (id) => ($(id)?.value || '').trim();
    let obj;
    if (t === 'Article') {
      obj = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: v('f1'),
        author: { '@type': 'Person', name: v('f2') },
        mainEntityOfPage: { '@type': 'WebPage', '@id': v('f3') },
        datePublished: v('f4')
      };
    } else if (t === 'Product') {
      obj = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: v('f1'),
        brand: { '@type': 'Brand', name: v('f2') },
        offers: {
          '@type': 'Offer',
          price: v('f3'),
          priceCurrency: v('f4') || 'USD',
          availability: 'https://schema.org/InStock'
        }
      };
    } else if (t === 'FAQPage') {
      obj = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          { '@type': 'Question', name: v('f1'), acceptedAnswer: { '@type': 'Answer', text: v('f2') } },
          { '@type': 'Question', name: v('f3'), acceptedAnswer: { '@type': 'Answer', text: v('f4') } }
        ]
      };
    } else {
      obj = {
        '@context': 'https://schema.org',
        '@type': 'LocalBusiness',
        name: v('f1'),
        telephone: v('f2'),
        address: { '@type': 'PostalAddress', addressLocality: v('f3') },
        url: v('f4')
      };
    }
    $('smOut').value = `<script type="application/ld+json">\n${JSON.stringify(obj, null, 2)}\n</script>`;
  }

  $('smCopy').onclick = async () => {
    await navigator.clipboard.writeText($('smOut').value);
    $('smStatus').textContent = 'Copied JSON-LD to clipboard!';
  };

  $('smDownload').onclick = () => {
    $('smProg').classList.add('show');
    $('smBar').style.width = '50%';
    $('smStatus').textContent = 'Preparing .json file… 50%';
    setTimeout(() => {
      const blob = new Blob([$('smOut').value], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `schema-${$('smType').value.toLowerCase()}.json`;
      a.click();
      $('smBar').style.width = '100%';
      $('smStatus').textContent = 'Downloaded — 100%';
    }, 60);
  };

  $('smType').onchange = renderFields;
  renderFields();
}
