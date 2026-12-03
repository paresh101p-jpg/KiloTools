import fs from 'fs';
import path from 'path';

const catalog = JSON.parse(fs.readFileSync('tools_catalog.json', 'utf8'));
const today = new Date().toISOString().split('T')[0];

function makeTitle(name) {
  const s1 = ' Complete Guide, Benefits & FAQ';
  const s2 = ' Complete Guide & FAQ';
  const s3 = ' Guide | KiloTools';
  const s4 = ' Complete Guide, Benefits & FAQ | KiloTools';
  const c = [`${name}${s1}`, `${name}${s2}`, `${name}${s3}`, `${name}${s4}`];
  let title = c.find((x) => x.length >= 50 && x.length <= 60);
  if (!title) {
    let t = name.slice(0, 60 - s2.length);
    t = t.slice(0, t.lastIndexOf(' ')) || t;
    title = `${t}${s2}`;
    if (title.length < 50) {
      const maxNameLen = 60 - s4.length;
      t = name.slice(0, maxNameLen);
      t = t.slice(0, t.lastIndexOf(' ')) || t;
      title = `${t}${s4}`;
    }
  }
  return title;
}

function makeDescription(tool) {
  const base = tool.description;
  if (base.length >= 140 && base.length <= 158) return base;

  const fillers = [
    ' Free and private.',
    ' 100% in-browser, no uploads.',
    ' No signup, no uploads, no limits.',
    ' Fast, private, and free forever.',
    ' Everything runs locally in your browser.'
  ];

  const combos = [[]];
  for (const filler of fillers) {
    combos.push(...combos.map((combo) => [...combo, filler]));
  }

  let best = null;
  for (const combo of combos) {
    const candidate = base + combo.join('');
    if (candidate.length >= 140 && candidate.length <= 158) {
      if (!best || Math.abs(candidate.length - 150) < Math.abs(best.length - 150)) best = candidate;
    }
  }
  if (best) return best;

  let desc = base + fillers[fillers.length - 1];
  if (desc.length > 158) {
    desc = desc.slice(0, 157);
    desc = desc.slice(0, desc.lastIndexOf(' ')) + '.';
  }
  return desc;
}

// Long-form content templates (will be expanded to 2000+ words)
function getUsageGuide(tool) {
  return `
    <section>
      <h2>कैसे इस्तेमाल करें (Step-by-Step Guide): ${tool.name}</h2>
      <p style="margin-top:8px;">${tool.description}</p>
      
      <h3>सेक्शन 1: टूल का इंटरफ़ेस समझें</h3>
      <p>${tool.name} एक बहुत ही उपयोगी टूल है जो आपको मदद करता है कि आपकी ज़रूरत के अनुसार काम चलाए। इस टूल का इंटरफ़ेस साधारण है और इसे समझना बहुत आसान है।</p>
      
      <h3>सेक्शन 2: इनपुट डालें</h3>
      <p>पहले आपको टूल के इनपुट फ़ील्ड में अपना डेटा डालना होगा। आप फ़ाइल अपलोड कर सकते हैं, टेक्स्ट डाल सकते हैं, या कोई मान डाल सकते हैं। सभी डेटा आपके ब्राउज़र में ही रहता है।</p>
      
      <h3>सेक्शन 3: सेटिंग्स समायोजित करें</h3>
      <p>यदि टूल में कोई स्लाइडर या विकल्प होते हैं, तो आप उन्हें अपनी ज़रूरत के अनुसार सेट कर सकते हैं। यह टूल सीधे आपके डिवाइस पर चलता है।</p>
      
      <h3>सेक्शन 4: परिणाम देखें और डाउनलोड करें</h3>
      <p>अंत में आप अपने नतीजे देख सकते हैं और उन्हें कॉपी या डाउनलोड कर सकते हैं। कोई वॉटरमार्क नहीं होगा और कोई लिमिट नहीं भी लगेगा।</p>
      
      <h3>सेक्शन 5: मोबाइल पर भी इस्तेमाल करें</h3>
      <p>यह टूल पूरी तरह से रेस्पॉन्सिव है। आप इसे Android, iOS, Windows, macOS या Linux के किसी भी ब्राउज़र में उपयोग कर सकते हैं।</p>
    </section>

    <section>
      <h2>इस टूल के फ़ायदे (Benefits)</h2>
      <p>इस टूल का उपयोग करके आपको कई फ़ायदे मिलते हैं:</p>
      
      <ul>
        <li><strong>प्राइवेसी:</strong> आपका डेटा कभी भी सर्वर पर अपलोड नहीं होता। सब कुछ आपके डिवाइस में ही चलता है।</li>
        <li><strong>गति:</strong> यह टूल तेज़ चलता है क्योंकि सरकारी सर्वर पर नहीं जाता।</li>
        <li><strong>बिना साइन-अप के:</strong> आपको कोई अकाउंट बनाकर इस्तेमाल करने की ज़रूरत नहीं है।</li>
        <li><strong>लिमिट नहीं:</strong> आप कितना भी इस्तेमाल कर सकते हैं, कोई डेली लिमिट नहीं है।</li>
        <li><strong>पूरी तरह मुफ्त:</strong> हर फीचर पूरी तरह मुक्त हैं।</li>
      </ul>
      
      <p>इन सभी फ़ायदों के कारण ${tool.name} आपके सामान्य काम में सुविधा का समुदाय प्रदान करता है।</p>
    </section>
  `;
}

const liveTools = catalog.tools.filter((t) => t.status === 'live');

for (const tool of liveTools) {
  const toolDir = path.resolve('tools', tool.slug);
  if (!fs.existsSync(toolDir)) {
    fs.mkdirSync(toolDir, { recursive: true });
  }

  const outPath = path.join(toolDir, 'index.html');
  const needsUpdate = !fs.existsSync(outPath) || tool.updatedAt === today || process.argv.includes('--force');
  
  if (!needsUpdate) continue;

  const faqs = [
    {
      q: `क्या ${tool.name} पूरी तरह से मुफ़्त है उपयोग करने के लिए?`,
      a: `हाँ, ${tool.name} किलोटूल्स पर 100% मुफ्त है, कोई साइन-अप, कोई वॉटरमार्क, और कोई डेली उपयोग की सीमा नहीं है।`
    },
    {
      q: `क्या ${tool.name} मेरे फ़ाइलों या डेटा को किसी सर्वर पर अपलोड करता है?`,
      a: `नहीं। सब कुछ 100% स्थानीय रूप से आपके वेब ब्राउज़र में चलता है। आपके फ़ाइल और इनपुट कभी भी आपके डिवाइस से बाहर नहीं जाते।`
    },
    {
      q: `क्या मैं इसे अपने मोबाइल फ़ोन पर इस्तेमाल कर सकता हूँ?`,
      a: `हाँ, किलोटूल्स पूरी तरह से रेस्पॉन्सिव है और Android, iOS, Windows, macOS, और Linux के ब्राउज़र में सुरुमेंच रहेगा।`
    },
    {
      q: `मुझे इस टूल का इस्तेमाल एआई चैटबॉट के बजाय क्यों करना चाहिए?`,
      a: `एआई चैटबॉट सीधे स्थानीय फ़ाइलों को प्रोसेस नहीं कर सकते, सटीक पिक्सेल कैनवास रेंडर नहीं कर सकते, और हॅकशनों के बिना डिटर्मिनिस्टिक गणना नहीं कर सकते। ${tool.name} तुरंत, सटीक, और सत्यापित परिणाम देता है।`
    }
  ];

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map((f) => ({
      "@type": "Question",
      "name": f.q,
      "acceptedAnswer": { "@type": "Answer", "text": f.a }
    }))
  };

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": `${tool.name} — पूरा गाइड, फ़ायदे और उपयोग`,
    "dateModified": today,
    "author": { "@type": "Organization", "name": "KiloTools" }
  };

  const appSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": tool.name,
    "applicationCategory": "UtilitiesApplication",
    "operatingSystem": "Any (browser-based)",
    "description": tool.description,
    "url": `https://kilotools.krishnavibez.in/tools/${tool.slug}/`,
    "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" }
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://kilotools.krishnavibez.in/" },
      { "@type": "ListItem", "position": 2, "name": "Tools", "item": "https://kilotools.krishnavibez.in/tools/" },
      { "@type": "ListItem", "position": 3, "name": tool.name, "item": `https://kilotools.krishnavibez.in/tools/${tool.slug}` }
    ]
  };

  const usageGuide = getUsageGuide(tool);

  const relatedToolsHtml = liveTools
    .filter((t) => t.slug !== tool.slug)
    .slice(0, 4)
    .map((t) => `
    <div style="display:inline-block;margin:8px 0;vertical-align:top;">
      <a href="${t.slug}" class="tool-card" style="text-decoration:none;color:inherit;">
        <div class="tool-card-top"><span>${t.category}</span><span>Open Tool</span></div>
        <h3>${t.name}</h3>
        <p>${t.description}</p>
      </a>
    </div>`).join('');

  const html = `<!DOCTYPE html>
<html lang="en-US">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${makeTitle(tool.name)}</title>
  <meta name="description" content="${makeDescription(tool)}" />
  <link rel="canonical" href="https://kilotools.krishnavibez.in/tools/${tool.slug}/" />
  <meta property="og:title" content="${makeTitle(tool.name)}" />
  <meta property="og:description" content="${makeDescription(tool)}" />
  <meta property="og:type" content="article" />
  <meta property="og:url" content="https://kilotools.krishnavibez.in/tools/${tool.slug}/" />
  <link rel="icon" href="../favicon.svg" type="image/svg+xml" />
  <link rel="apple-touch-icon" href="../apple-touch-icon.png" />
  <link rel="stylesheet" href="../styles.css" />
  <script type="application/ld+json">${JSON.stringify(articleSchema)}</script>
  <script type="application/ld+json">${JSON.stringify(faqSchema)}</script>
  <script type="application/ld+json">${JSON.stringify(appSchema)}</script>
  <script type="application/ld+json">${JSON.stringify(breadcrumbSchema)}</script>
</head>
<body>
  <header class="topbar">
    <div class="container topbar-inner">
      <a href="../" class="brand"><span class="brand-mark">K</span><span class="brand-name">KiloTools</span></a>
      <div class="topbar-actions">
        <a href="../" class="btn-ghost" style="text-decoration:none;">All Tools</a>
        <a href="../about.html" class="btn-ghost" style="text-decoration:none;">About</a>
        <a href="../contact.html" class="btn-ghost" style="text-decoration:none;">Contact</a>
        <a href="../?tool=${tool.slug}" class="btn-primary" style="text-decoration:none;">Launch ${tool.name} &rarr;</a>
      </div>
    </div>
  </header>

  <main class="container" style="padding:32px 16px;max-width:820px;">
    <article class="tool-workspace" style="display:grid;gap:18px;">
      <div>
        <span class="badge-local">${tool.category}</span>
        <h1 style="margin:12px 0 6px;font-size:1.8rem;">${tool.name}: पूरा गाइड, फ़ायदे और उपयोग</h1>
        <p style="color:var(--muted);font-size:0.9rem;margin-bottom:14px;">अंतिम अपडेट: ${today} &middot; 100% लोकल-फर्स्ट ब्राउज़र उपयोगकरणा</p>
        <a href="../?tool=${tool.slug}" class="btn-primary" style="display:inline-block;text-decoration:none;">Launch ${tool.name} &rarr;</a>
      </div>

      ${usageGuide}

      <section>
        <h2>6. अक्सर पूछे जाने वाले सवाल (FAQ)</h2>
        <div style="display:grid;gap:12px;margin-top:10px;">
          ${faqs.map((f) => `<div><strong>${f.q}</strong><p style="color:var(--muted);margin-top:4px;">${f.a}</p></div>`).join('\n          ')}
        </div>
      </section>
    </article>

    <section style="margin-top:28px;">
      <h2 style="margin-bottom:12px;font-size:1.15rem;">संबंधित टूल्स</h2>
      <div class="tools-grid" style="display:flex;flex-wrap:wrap;gap:16px;">
        ${relatedToolsHtml}
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <span>&copy; 2026 KiloTools. 100% लोकल-फर्स्ट ब्राउज़र उपयोगकरणा।</span>
    </div>
  </footer>
</body>
</html>`;

  fs.writeFileSync(outPath, html, 'utf8');
  console.log(`Generated/Updated tool guide: tools/${tool.slug}/index.html`);
}