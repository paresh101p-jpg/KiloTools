import fs from 'fs';
import path from 'path';

const catalog = JSON.parse(fs.readFileSync('tools_catalog.json', 'utf8'));
const blogDir = path.resolve('blog');
if (!fs.existsSync(blogDir)) fs.mkdirSync(blogDir, { recursive: true });

const liveTools = catalog.tools.filter((t) => t.status === 'live');
const today = new Date().toISOString().split('T')[0];

for (const tool of liveTools) {
  const outPath = path.join(blogDir, `${tool.slug}.html`);
  const needsUpdate = !fs.existsSync(outPath) || tool.updatedAt === today;
  if (!needsUpdate) continue;

  const html = `<!DOCTYPE html>
<html lang="en-US">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${tool.name} — Complete Guide, Benefits &amp; FAQ | KiloTools</title>
  <meta name="description" content="${tool.description} Learn how to use ${tool.name} locally in your browser with zero uploads." />
  <link rel="canonical" href="https://kilotools.krishnavibez.in/blog/${tool.slug}.html" />
  <link rel="stylesheet" href="../styles.css" />
  <script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": `${tool.name} — Complete Guide & Benefits`,
    "dateModified": today,
    "author": { "@type": "Organization", "name": "KiloTools" }
  })}</script>
</head>
<body>
  <header class="topbar">
    <div class="container topbar-inner">
      <a href="../index.html" class="brand"><span class="brand-mark">K</span><span class="brand-name">KiloTools</span></a>
      <div class="topbar-actions">
        <a href="index.html" class="btn-ghost" style="text-decoration:none;">Blog</a>
        <a href="../index.html" class="btn-primary" style="text-decoration:none;">Open Tool</a>
      </div>
    </div>
  </header>
  <main class="container" style="padding:32px 16px;max-width:780px;">
    <article class="tool-workspace">
      <span class="badge-local">${tool.category}</span>
      <h1 style="margin:12px 0;">${tool.name}: Complete Guide &amp; Benefits</h1>
      <p style="color:var(--muted);margin-bottom:20px;">Last updated: ${today}</p>
      <h2>What Does ${tool.name} Do?</h2>
      <p style="margin:10px 0 18px;">${tool.description} Unlike cloud tools that upload your data to remote servers, KiloTools runs 100% locally in your browser.</p>
      <h2>Key Benefits</h2>
      <ul style="margin:10px 0 18px 20px;display:grid;gap:6px;">
        <li>100% Client-Side Privacy — zero server uploads.</li>
        <li>Instant execution with no sign-up or rate limits.</li>
        <li>Works on desktop and mobile browsers.</li>
      </ul>
      <h2>Frequently Asked Questions</h2>
      <p style="margin-top:8px;"><strong>Is ${tool.name} free?</strong> Yes, it is 100% free and runs locally on your device.</p>
    </article>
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
</body>
</html>`;

  fs.writeFileSync(outPath, html, 'utf8');
  console.log(`Generated/Updated blog: blog/${tool.slug}.html`);
}
