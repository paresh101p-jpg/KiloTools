import fs from 'fs';
import path from 'path';

const catalog = JSON.parse(fs.readFileSync('tools_catalog.json', 'utf8'));
const blogDir = path.resolve('blog');
if (!fs.existsSync(blogDir)) fs.mkdirSync(blogDir, { recursive: true });

const liveTools = catalog.tools.filter((t) => t.status === 'live');
const today = new Date().toISOString().split('T')[0];

// Rebuild one guide only:  node scripts/generate_blogs.mjs --slug=<slug>
// Without this flag every tool with updatedAt = today is regenerated.
const slugFlag = process.argv.find((arg) => arg.startsWith('--slug='));
const targetSlug = slugFlag ? slugFlag.slice('--slug='.length) : null;
const targetTools = targetSlug ? liveTools.filter((t) => t.slug === targetSlug) : liveTools;
if (targetSlug && targetTools.length === 0) {
  console.error(`No live tool with slug "${targetSlug}" in tools_catalog.json`);
  process.exit(1);
}

function makeTitle(name) {
  const s1 = ' Complete Guide, Benefits & FAQ';   // 33 chars
  const s2 = ' Complete Guide & FAQ';            // 23 chars
  const s3 = ' Guide | KiloTools';               // 18 chars
  const s4 = ' Complete Guide, Benefits & FAQ | KiloTools'; // 45 chars
  const c = [`${name}${s1}`, `${name}${s2}`, `${name}${s3}`, `${name}${s4}`];
  let title = c.find((x) => x.length >= 50 && x.length <= 60);
  if (!title) {
    // Truncate long names to fit the shortest useful suffix.
    let t = name.slice(0, 60 - s2.length);
    t = t.slice(0, t.lastIndexOf(' ')) || t;
    title = `${t}${s2}`;
    if (title.length < 50) {
      // Last resort: name + s4, but truncate name so total ≤ 60.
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

for (const tool of targetTools) {
  const outPath = path.join(blogDir, `${tool.slug}.html`);
  const needsUpdate = !fs.existsSync(outPath) || tool.updatedAt === today || process.argv.includes('--force');
  if (!needsUpdate) continue;

  // Optional per-tool feature list in tools_catalog.json keeps the guide in
  // sync with what the tool actually does (English only).
  const features = Array.isArray(tool.features) ? tool.features.filter(Boolean) : [];
  const featuresSection = features.length
    ? `
      <section>
        <h2>5. Key Features of ${tool.name}</h2>
        <ul style="margin:10px 0 0 20px;display:grid;gap:8px;">
          ${features.map((f) => `<li>${f}</li>`).join('\n          ')}
        </ul>
      </section>`
    : '';

  const faqs = [
    {
      q: `Is ${tool.name} completely free to use?`,
      a: `Yes, ${tool.name} on KiloTools is 100% free with no sign-up, no watermarks, and no daily usage limits.`
    },
    {
      q: `Does ${tool.name} upload my files or data to any server?`,
      a: `No. Everything runs 100% locally inside your web browser using client-side JavaScript. Your files and inputs never leave your device.`
    },
    {
      q: `Can I use ${tool.name} on my mobile phone?`,
      a: `Yes, KiloTools is fully responsive and works smoothly on Android, iOS, Windows, macOS, and Linux browsers.`
    },
    {
      q: `Why should I use ${tool.name} instead of an AI chatbot?`,
      a: `AI chatbots cannot directly process local files, render exact pixel canvases, or guarantee deterministic math without hallucinations. ${tool.name} gives instant, exact, verifiable results.`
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
    "headline": `${tool.name} — Complete Guide, Benefits & FAQ`,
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
    "url": `https://kilotools.krishnavibez.in/?tool=${tool.slug}`,
    "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" }
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://kilotools.krishnavibez.in/" },
      { "@type": "ListItem", "position": 2, "name": "Blog", "item": "https://kilotools.krishnavibez.in/blog/" },
      { "@type": "ListItem", "position": 3, "name": tool.name, "item": `https://kilotools.krishnavibez.in/blog/${tool.slug}` }
    ]
  };

  const others = liveTools.filter((t) => t.slug !== tool.slug);
  const sameCat = others.filter((t) => t.category === tool.category);
  const diffCat = others.filter((t) => t.category !== tool.category);
  const related = [...sameCat, ...diffCat].slice(0, 4);

  const CAT_COLORS = {
    'Developer & Security': ['#6366f1', '#8b5cf6'],
    'US Converters': ['#f59e0b', '#f97316'],
    'Image & Media': ['#ec4899', '#f43f5e'],
    'Privacy & PDF': ['#10b981', '#06b6d4'],
    'US Finance & Tax': ['#3b82f6', '#06b6d4'],
    'General Utilities': ['#8b5cf6', '#ec4899']
  };

  const relatedToolsHtml = related.map((t) => {
    const [c1, c2] = CAT_COLORS[t.category] || ['#6366f1', '#ec4899'];
    return `
    <a href="../?tool=${t.slug}" class="tool-card" style="text-decoration:none;color:inherit;--cat-color:${c1};--cat-color-2:${c2};">
      <div class="tool-card-top">
        <span style="display:inline-flex;align-items:center;gap:8px;">
          <span class="tool-icon-badge">${t.icon || ''}</span>
          <span>${t.category}</span>
        </span>
        <span class="badge-local">Ready</span>
      </div>
      <h3>${t.name}</h3>
      <p>${t.description}</p>
      <div class="use-tool-btn"><span>Use This Tool</span><span class="use-tool-arrow">&rarr;</span></div>
    </a>`;
  }).join('');

  const relatedBlogsHtml = related.map((t) => {
    const [c1, c2] = CAT_COLORS[t.category] || ['#6366f1', '#ec4899'];
    return `
    <a href="${t.slug}" class="tool-card" style="text-decoration:none;color:inherit;--cat-color:${c1};--cat-color-2:${c2};padding:0;overflow:hidden;display:flex;flex-direction:column;">
      <div style="width:100%;aspect-ratio:1200/630;overflow:hidden;background:#0f172a;border-bottom:1px solid var(--border-outer);">
        <img src="../assets/og/tool-${t.slug}.png" alt="${t.name}" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block;" data-hide-on-error />
      </div>
      <div style="padding:16px;display:flex;flex-direction:column;gap:8px;flex:1;">
        <div>
          <span class="cat-tab active" style="--cat-color:${c1};--cat-color-2:${c2};font-size:0.75rem;padding:4px 10px;display:inline-block;">${t.category}</span>
        </div>
        <h3 style="margin:2px 0;font-size:1.08rem;">${t.name}</h3>
        <p style="color:var(--muted);font-size:0.85rem;margin-bottom:8px;flex:1;">${t.description}</p>
        <span class="btn-primary" style="display:inline-flex;align-items:center;justify-content:space-between;margin-top:auto;"><span>Read Guide</span><span>&rarr;</span></span>
      </div>
    </a>`;
  }).join('');

  const html = `<!DOCTYPE html>
<html lang="en-US">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${makeTitle(tool.name)}</title>
  <meta name="description" content="${makeDescription(tool)}" />
  <link rel="canonical" href="https://kilotools.krishnavibez.in/blog/${tool.slug}" />
  <meta property="og:title" content="${makeTitle(tool.name)}" />
  <meta property="og:description" content="${makeDescription(tool)}" />
  <meta property="og:type" content="article" />
  <meta property="og:url" content="https://kilotools.krishnavibez.in/blog/${tool.slug}" />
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
        <a href="./" class="btn-ghost" style="text-decoration:none;">Blog</a>
        <a href="../about.html" class="btn-ghost" style="text-decoration:none;">About</a>
        <a href="../contact.html" class="btn-ghost" style="text-decoration:none;">Contact</a>
        <a href="../?tool=${tool.slug}" class="btn-primary" style="text-decoration:none;">Open Tool</a>
      </div>
    </div>
  </header>
  <main class="container" style="padding:32px 16px;max-width:820px;">
    <article class="tool-workspace" style="display:grid;gap:18px;">
      <div>
        <span class="badge-local">${tool.category}</span>
        <h1 style="margin:12px 0 6px;font-size:1.8rem;">${tool.name}: Complete Guide, Benefits &amp; Best Practices</h1>
        <p style="color:var(--muted);font-size:0.9rem;margin-bottom:14px;">Last updated: ${today} &middot; 100% Local-First Browser Utility</p>
        <a href="../?tool=${tool.slug}" class="btn-primary" style="display:inline-block;text-decoration:none;">Launch ${tool.name} &rarr;</a>
      </div>

      <section>
        <h2>1. What Does ${tool.name} Do?</h2>
        <p style="margin-top:8px;">${tool.description} Whether you are working on everyday US compliance, personal productivity, or quick technical conversions, ${tool.name} is engineered to deliver instant, accurate results directly in your browser without requiring any software installation or account creation.</p>
      </section>

      <section>
        <h2>2. Why Local-First Processing Matters</h2>
        <p style="margin-top:8px;">Most online tool websites upload your photos, documents, or inputs to remote cloud servers. That creates unnecessary privacy risks and slow waiting times. KiloTools executes ${tool.name} 100% client-side on your own device—meaning zero server uploads, zero data retention, and near-instant speed even on mobile connections.</p>
      </section>

      <section>
        <h2>3. Step-by-Step: How to Use ${tool.name}</h2>
        <ol style="margin:10px 0 0 20px;display:grid;gap:8px;">
          <li>Open <a href="../">KiloTools</a> and select <strong>${tool.name}</strong> from the ${tool.category} category.</li>
          <li>Provide your input or select your file directly from your phone or computer.</li>
          <li>Adjust any interactive sliders, presets, or options to match your exact requirement.</li>
          <li>Copy or download your final output immediately—no watermarks or sign-up gates.</li>
        </ol>
      </section>

      <section>
        <h2>4. KiloTools vs. Traditional Cloud Websites</h2>
        <p style="margin-top:8px;">Unlike ad-heavy cloud sites that throttle free users or lock downloads behind paywalls, ${tool.name} on KiloTools is built for speed, clarity, and privacy. You can also install KiloTools as a Progressive Web App (PWA) on Android, iOS, or Desktop for 1-tap access.</p>
      </section>
${featuresSection}
      <section>
        <h2>${features.length ? '6' : '5'}. Frequently Asked Questions (FAQ)</h2>
        <div style="display:grid;gap:12px;margin-top:10px;">
          ${faqs.map((f) => `<div><strong>${f.q}</strong><p style="color:var(--muted);margin-top:4px;">${f.a}</p></div>`).join('\n          ')}
        </div>
      </section>
    </article>

    <section style="margin-top:28px;">
      <h2 style="margin-bottom:12px;font-size:1.15rem;">Related Tools</h2>
      <div class="tools-grid">${relatedToolsHtml}</div>
    </section>

    <section style="margin-top:24px;">
      <h2 style="margin-bottom:12px;font-size:1.15rem;">Related Guides</h2>
      <div class="tools-grid">${relatedBlogsHtml}</div>
    </section>
  </main>
  <footer class="site-footer">
    <div class="container footer-inner">
      <span>&copy; 2026 KiloTools. 100% Local-First Browser Utilities.</span>
      <nav class="footer-links">
        <a href="../about.html">About</a>
        <a href="../privacy-policy.html">Privacy Policy</a>
        <a href="../terms.html">Terms</a>
        <a href="../contact.html">Contact</a>
      </nav>
    </div>
  </footer>
  <script src="../blog.js" defer></script>
</body>
</html>`;

  fs.writeFileSync(outPath, html, 'utf8');
  console.log(`Generated/Updated blog: blog/${tool.slug}.html`);
}

// Keep sitemap, feeds, static tool pages and head tags in sync after content changes.
await import('./build_seo.mjs');

