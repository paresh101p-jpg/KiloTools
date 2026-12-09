#!/usr/bin/env node
/**
 * Tools Maya full-site audit: website bugs, security bugs, tool bugs + SEO checks.
 * Writes/merges findings into .github/bug_tracker.json so every run can show
 * open bugs BEFORE new tool/upgrade suggestions.
 *
 * Usage: node scripts/audit_site.mjs [--json] [--ci]
 *   --json  print the tracker JSON only
 *   --ci    exit 1 when any critical/high bug is open
 */
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { execFileSync } from 'child_process';
import { runToolTests } from './run_tool_tests.mjs';
import { buildToolStatus } from './build_tool_status.mjs';

const root = process.cwd();
const trackerPath = path.join(root, '.github', 'bug_tracker.json');
const now = new Date().toISOString();
const findings = [];
// Only audit what actually ships: folders listed in firebase.json hosting.ignore
// (e.g. prototypes/**) are dev-only mockups and are skipped, so their inline
// scripts can never be reported as a live security bug.
let deployIgnoredDirs = [];
try {
  const fbConfig = JSON.parse(fs.readFileSync(path.join(root, 'firebase.json'), 'utf8'));
  deployIgnoredDirs = (fbConfig.hosting?.ignore || [])
    .filter((entry) => /^[A-Za-z0-9_.-]+\/\*\*$/.test(entry))
    .map((entry) => entry.split('/')[0]);
} catch {}
// scripts/ stays in the scan: it is dev tooling (never deployed) but a secret
// leaked there is still a repo risk, so it keeps the secret/eval checks.
const skipDirs = new Set([
  '.git',
  '.firebase',
  'node_modules',
  '.github',
  ...deployIgnoredDirs.filter((dir) => dir !== 'scripts')
]);

function walk(dir, ext, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') && entry.isDirectory()) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!skipDirs.has(entry.name)) walk(full, ext, acc);
    } else if (ext.some((e) => entry.name.endsWith(e))) {
      acc.push(full);
    }
  }
  return acc;
}

const rel = (p) => path.relative(root, p).split(path.sep).join('/');
const add = (type, severity, rule, title, file, evidence, fix) => {
  findings.push({ type, severity, rule, title, file: file || '', evidence: evidence || '', fix: fix || '' });
};

/* 1. JavaScript syntax --------------------------------------------------- */
const jsFiles = [
  path.join(root, 'app.js'),
  path.join(root, 'sw.js'),
  ...walk(path.join(root, 'tools'), ['.js']),
  ...walk(path.join(root, 'scripts'), ['.mjs', '.js'])
];
for (const file of jsFiles) {
  try {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  } catch (err) {
    add('tool', 'critical', 'js-syntax', `Syntax error in ${rel(file)}`, rel(file), String(err.stderr || err.message).slice(0, 400), 'Fix the syntax error so the module loads.');
  }
}

/* 2. JSON validity ------------------------------------------------------- */
const jsonFiles = ['tools_catalog.json', 'firebase.json', '.firebaserc', 'manifest.webmanifest', 'repomix.config.json'];
const jsonData = {};
for (const name of jsonFiles) {
  const full = path.join(root, name);
  if (!fs.existsSync(full)) continue;
  try {
    jsonData[name] = JSON.parse(fs.readFileSync(full, 'utf8'));
  } catch (err) {
    add('website', 'high', 'json-invalid', `${name} is not valid JSON`, name, err.message, 'Repair the JSON syntax.');
  }
}

/* 3. Catalog + asset consistency ---------------------------------------- */
const catalog = jsonData['tools_catalog.json'];
const sitemap = fs.existsSync(path.join(root, 'sitemap.xml')) ? fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8') : '';
if (catalog) {
  const ids = new Set();
  const slugs = new Set();
  for (const tool of catalog.tools || []) {
    if (ids.has(tool.id)) add('tool', 'high', 'catalog-duplicate-id', `Duplicate tool id ${tool.id}`, 'tools_catalog.json', tool.slug, 'Give every tool a unique id.');
    ids.add(tool.id);
    if (slugs.has(tool.slug)) add('tool', 'high', 'catalog-duplicate-slug', `Duplicate tool slug ${tool.slug}`, 'tools_catalog.json', tool.slug, 'Give every tool a unique slug.');
    slugs.add(tool.slug);

    if (!(catalog.categories || []).includes(tool.category)) {
      add('website', 'low', 'catalog-category', `Unknown category "${tool.category}"`, 'tools_catalog.json', tool.slug, 'Use a category listed in catalog.categories.');
    }
    if (tool.status === 'live' && !tool.icon) add('website', 'low', 'catalog-icon', `Tool "${tool.name}" has no icon`, 'tools_catalog.json', tool.slug, 'Add an inline SVG icon.');

    if (tool.status === 'live') {
      const toolFile = path.join(root, 'tools', `${tool.slug}.js`);
      if (!fs.existsSync(toolFile)) add('tool', 'critical', 'tool-missing-file', `Live tool "${tool.name}" has no module`, `tools/${tool.slug}.js`, 'Catalog says live but the file is missing.', 'Create the tool module or set status to pending.');
      const blogFile = path.join(root, 'blog', `${tool.slug}.html`);
      if (!fs.existsSync(blogFile)) add('website', 'medium', 'blog-missing', `No guide page for "${tool.name}"`, `blog/${tool.slug}.html`, 'Generated blog page missing.', 'Run node scripts/generate_blogs.mjs.');
      // Tools open via /?tool=<slug> (not separate indexable pages), so the
      // sitemap only needs the matching blog guide.
      if (sitemap && !sitemap.includes(`blog/${tool.slug}.html`) && !sitemap.includes(`blog/${tool.slug}`)) add('website', 'low', 'sitemap-blog', `Guide "${tool.name}" missing from sitemap`, 'sitemap.xml', tool.slug, 'Regenerate sitemap.xml.');
    }
  }
}

/* 4. Internal links ------------------------------------------------------ */
const htmlFiles = walk(root, ['.html']);
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const links = [...html.matchAll(/(?:href|src)=["']([^"']+)["']/g)].map((m) => m[1]);
  for (const link of links) {
    if (/^(https?:|\/\/|mailto:|tel:|#|data:|javascript:)/i.test(link) || link.includes('${')) continue;
    const clean = link.split('#')[0].split('?')[0];
    if (!clean) continue;
    const target = clean.startsWith('/') ? path.join(root, clean) : path.resolve(path.dirname(file), clean);
    const targetExists = fs.existsSync(target) || fs.existsSync(target + '.html');
    if (!targetExists) {
      add('website', 'medium', 'broken-link', `Broken link "${link}"`, rel(file), `Target not found: ${rel(target)}`, 'Fix or remove the link.');
    }
  }
}

/* 5. Security checks ----------------------------------------------------- */
const firebase = jsonData['firebase.json'];
if (firebase) {
  const headerNames = new Set();
  for (const block of firebase.hosting?.headers || []) {
    for (const h of block.headers || []) headerNames.add(String(h.key).toLowerCase());
  }
  const required = [
    ['x-content-type-options', 'nosniff'],
    ['x-frame-options', 'frame protection'],
    ['referrer-policy', 'referrer leakage control'],
    ['permissions-policy', 'device permission lockdown'],
    ['content-security-policy', 'XSS / injection protection']
  ];
  for (const [key, why] of required) {
    if (!headerNames.has(key)) {
      const severity = key === 'content-security-policy' ? 'high' : 'medium';
      add('security', severity, `header-${key}`, `Missing ${key} security header`, 'firebase.json', `No "${key}" header (${why}).`, `Add the ${key} header to hosting.headers.`);
    }
  }
  const cspBlock = (firebase.hosting?.headers || []).flatMap((b) => b.headers || []).find((h) => String(h.key).toLowerCase() === 'content-security-policy');
  if (cspBlock && /unsafe-eval/.test(String(cspBlock.value))) {
    add('security', 'high', 'csp-unsafe-eval', 'CSP allows unsafe-eval', 'firebase.json', cspBlock.value, "Remove 'unsafe-eval' from script-src.");
  }

  // Every outbound host a shipped tool calls must be allowed by connect-src,
  // otherwise the browser blocks the request and the tool silently fails.
  if (cspBlock) {
    const connectMatch = String(cspBlock.value).match(/connect-src([^;]*)/i);
    const connect = connectMatch ? connectMatch[1].trim().split(/\s+/) : [];
    const allowsAnyHttps = connect.includes('https:') || connect.includes('*');
    for (const file of walk(path.join(root, 'tools'), ['.js'])) {
      const relFile = rel(file);
      if (relFile.startsWith('tools/vendor/')) continue;
      const body = fs.readFileSync(file, 'utf8');
      const origins = new Set();
      for (const m of body.matchAll(/(?:fetch|XMLHttpRequest|WebSocket|EventSource)\s*\(\s*[`'"](https?:\/\/[^`'"/)]+)/g)) {
        try { origins.add(new URL(m[1]).origin); } catch {}
      }
      for (const m of body.matchAll(/(?:API_BASE|API_URL|ENDPOINT)\s*=\s*[`'"](https?:\/\/[^`'"/)]+)/g)) {
        try { origins.add(new URL(m[1]).origin); } catch {}
      }
      for (const origin of origins) {
        const host = origin.replace(/^https?:\/\//, '');
        if (allowsAnyHttps || connect.includes(origin) || connect.includes(host)) continue;
        add('security', 'high', 'csp-connect-blocked', `CSP connect-src blocks ${host}`, 'firebase.json', `${relFile} calls ${origin}, which connect-src does not allow.`, `Add ${host} (or https:) to connect-src.`);
      }
      if (/fetch\(\s*(?!['"`.\/]|https?:)[A-Za-z_$][\w$.]*\s*[,)]/.test(body) && !allowsAnyHttps) {
        add('security', 'medium', 'csp-connect-dynamic', `Dynamic fetch target in ${relFile}`, relFile, 'fetch() receives a runtime URL.', "Allow https: in connect-src or restrict the tool.");
      }
    }
  }
}

const secretPatterns = [
  ['google-api-key', /AIza[0-9A-Za-z_-]{35}/],
  ['private-key', /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  ['github-token', /\bghp_[0-9A-Za-z]{36}\b/],
  ['openai-key', /\bsk-[A-Za-z0-9]{20,}\b/],
  ['hardcoded-secret', /(?:api[_-]?key|secret|password|passwd)\s*[:=]\s*["'][^"'\s]{8,}["']/i]
];
const textFiles = walk(root, ['.js', '.mjs', '.html', '.json', '.yml', '.yaml', '.md', '.txt'])
  .filter((f) => !rel(f).startsWith('tools/vendor/'));
for (const file of textFiles) {
  const body = fs.readFileSync(file, 'utf8');
  for (const [rule, pattern] of secretPatterns) {
    const match = body.match(pattern);
    if (match) add('security', 'critical', rule, `Possible ${rule.replace(/-/g, ' ')} in ${rel(file)}`, rel(file), match[0].slice(0, 8) + '…', 'Remove the secret from source and rotate it.');
  }
}

for (const file of [path.join(root, 'app.js'), ...walk(path.join(root, 'tools'), ['.js']), ...walk(path.join(root, 'scripts'), ['.mjs'])]) {
  const relFile = rel(file);
  // run_tool_tests.mjs is a dev-only jsdom harness, not shipped page code.
  if (!fs.existsSync(file) || relFile === 'scripts/audit_site.mjs' || relFile === 'scripts/run_tool_tests.mjs' || relFile.startsWith('tools/vendor/')) continue;
  const body = fs.readFileSync(file, 'utf8');
  if (/\beval\s*\(/.test(body)) add('security', 'high', 'eval-usage', `eval() used in ${rel(file)}`, rel(file), 'eval executes arbitrary strings.', 'Replace eval with explicit logic.');
  if (/new\s+Function\s*\(/.test(body)) add('security', 'high', 'new-function', `new Function() used in ${rel(file)}`, rel(file), 'Dynamic code execution.', 'Remove dynamic code construction.');
  if (/document\.write\s*\(/.test(body)) add('security', 'medium', 'document-write', `document.write() used in ${rel(file)}`, rel(file), 'Can enable script injection.', 'Use DOM APIs instead.');
}

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  for (const match of html.matchAll(/<a\b[^>]*target=["']_blank["'][^>]*>/gi)) {
    if (!/rel=["'][^"']*noopener/i.test(match[0])) {
      add('security', 'low', 'target-blank', 'target="_blank" without rel=noopener', rel(file), match[0].slice(0, 120), 'Add rel="noopener noreferrer".');
    }
  }
  for (const match of html.matchAll(/<(?:script|link|img)[^>]+(?:src|href)=["'](http:\/\/[^"']+)["']/gi)) {
    add('security', 'medium', 'mixed-content', `Insecure http:// asset in ${rel(file)}`, rel(file), match[1], 'Use https:// or a local asset.');
  }
}

/* 5b. Strict CSP and English-only content -------------------------------- */
const cspValue = String(
  (firebase?.hosting?.headers || [])
    .flatMap((b) => b.headers || [])
    .find((h) => String(h.key).toLowerCase() === 'content-security-policy')?.value || ''
);
const allowsInlineScripts = /script-src[^;]*'unsafe-inline'/.test(cspValue);
if (allowsInlineScripts) {
  add('security', 'medium', 'csp-unsafe-inline', "CSP allows inline scripts", 'firebase.json', cspValue, "Remove 'unsafe-inline' from script-src and move inline code to .js files.");
}
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const relFile = rel(file);
  for (const match of html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>/gi)) {
    if (/application\/ld\+json/i.test(match[1])) continue;
    add('security', 'high', 'inline-script', `Inline script in ${relFile}`, relFile, match[0].slice(0, 120), 'Move the script to an external .js file so script-src can stay self-only.');
  }
  for (const match of html.matchAll(/\son([a-z]+)=["']/gi)) {
    add('security', 'medium', 'inline-handler', `Inline ${match[1]} handler in ${relFile}`, relFile, match[0].trim(), 'Attach the listener with addEventListener instead of an inline handler.');
  }
}
const devanagari = /[\u0900-\u097F]/;
for (const file of walk(root, ['.js', '.mjs', '.html', '.json', '.xml', '.txt'])) {
  const relFile = rel(file);
  if (relFile.startsWith('scripts/') || relFile.startsWith('prototypes/') || relFile.startsWith('tools/vendor/')) continue;
  if (devanagari.test(fs.readFileSync(file, 'utf8'))) {
    add('website', 'medium', 'non-english-text', `Devanagari text in ${relFile}`, relFile, 'Public pages and tools must be 100% English.', 'Translate the visitor-facing text to English.');
  }
}

/* 6. Blog SEO ----------------------------------------------------------- */
for (const file of htmlFiles.filter((f) => rel(f).startsWith('blog/') && !rel(f).endsWith('index.html'))) {
  const html = fs.readFileSync(file, 'utf8');
  const title = (html.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '';
  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
  const plainTitle = title.replace(/&amp;/g, '&');
  if (plainTitle.length < 50 || plainTitle.length > 60) {
    add('website', 'low', 'seo-title-length', `Title length ${plainTitle.length} (need 50-60)`, rel(file), plainTitle, 'Rewrite the title to 50-60 characters.');
  }
  if (desc.length < 140 || desc.length > 160) {
    add('website', 'low', 'seo-desc-length', `Meta description length ${desc.length} (need 140-160)`, rel(file), desc.slice(0, 80) + '…', 'Rewrite the description to 140-160 characters.');
  }
  if (!/rel="canonical"/.test(html)) add('website', 'medium', 'seo-canonical', 'Missing canonical tag', rel(file), '', 'Add a canonical URL.');
  if (!/BreadcrumbList/.test(html)) add('website', 'low', 'seo-breadcrumb', 'Missing BreadcrumbList schema', rel(file), '', 'Add BreadcrumbList JSON-LD.');
  if (!/SoftwareApplication/.test(html)) add('website', 'low', 'seo-app-schema', 'Missing SoftwareApplication schema', rel(file), '', 'Add SoftwareApplication JSON-LD.');
  for (const block of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(block[1]);
    } catch (err) {
      add('website', 'medium', 'seo-schema-invalid', 'Invalid JSON-LD block', rel(file), err.message, 'Fix the structured data JSON.');
    }
  }
}

/* 7. PWA + favicon ------------------------------------------------------ */
const manifest = jsonData['manifest.webmanifest'];
if (manifest && (!Array.isArray(manifest.icons) || manifest.icons.length === 0)) {
  add('website', 'medium', 'pwa-icons', 'Manifest has no icons (install prompt will not fire)', 'manifest.webmanifest', JSON.stringify(manifest).slice(0, 120), 'Add 192px and 512px icons.');
}
if (htmlFiles.length && !htmlFiles.some((f) => /rel="icon"/.test(fs.readFileSync(f, 'utf8')))) {
  add('website', 'low', 'favicon-missing', 'No favicon declared (browser requests /favicon.ico → 404)', 'index.html', '', 'Add <link rel="icon" href="/favicon.svg">.');
}

/* 8. Mobile overflow heuristics ---------------------------------------- */
for (const file of [...walk(path.join(root, 'tools'), ['.js']), path.join(root, 'styles.css')]) {
  if (!fs.existsSync(file) || rel(file).startsWith('tools/vendor/')) continue;
  const body = fs.readFileSync(file, 'utf8');
  for (const match of body.matchAll(/(?<!max-)(?<!min-)width:\s*(\d{3,4})px/g)) {
    const px = Number(match[1]);
    if (px >= 360) add('tool', 'low', 'fixed-width', `Fixed ${px}px width in ${rel(file)}`, rel(file), match[0], 'Use width:100% / max-width so 360px phones do not overflow.');
  }
}

/* 9. Functional tool tests (jsdom mount + interaction + calculations) --- */
// Every run auto-tests every non-pending tool. Failed tests become tool bugs,
// which buildToolStatus() below turns into Beta badges for users.
const functionalTests = await runToolTests({ quiet: true });
for (const finding of functionalTests.findings) {
  add(finding.type, finding.severity, finding.rule, finding.title, finding.file, finding.evidence, finding.fix);
}

/* 10. Merge into tracker ------------------------------------------------- */
let tracker = { version: 1, bugs: [] };
if (fs.existsSync(trackerPath)) {
  try {
    tracker = JSON.parse(fs.readFileSync(trackerPath, 'utf8'));
    if (!Array.isArray(tracker.bugs)) tracker.bugs = [];
  } catch {
    tracker = { version: 1, bugs: [] };
  }
}

const hash = (input) => crypto.createHash('sha1').update(input).digest('hex').slice(0, 12);
const existing = new Map(tracker.bugs.map((b) => [b.id, b]));
const seen = new Set();
const typeOrder = { security: 0, website: 1, tool: 2 };
const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };

for (const finding of findings) {
  const id = hash(`${finding.type}|${finding.rule}|${finding.file}`);
  seen.add(id);
  const prev = existing.get(id);
  if (prev) {
    Object.assign(prev, finding, { id, lastSeenAt: now });
    if (prev.status === 'fixed') {
      prev.status = 'open';
      delete prev.fixedAt;
      prev.reopenedAt = now;
    }
  } else {
    tracker.bugs.push({ ...finding, id, status: 'open', foundAt: now, lastSeenAt: now });
  }
}

for (const bug of tracker.bugs) {
  if (!seen.has(bug.id) && bug.status === 'open') {
    bug.status = 'fixed';
    bug.fixedAt = now;
  }
}

tracker.bugs.sort(
  (a, b) =>
    (typeOrder[a.type] ?? 9) - (typeOrder[b.type] ?? 9) ||
    (severityOrder[a.severity] ?? 9) - (severityOrder[b.severity] ?? 9) ||
    a.title.localeCompare(b.title)
);

const open = tracker.bugs.filter((b) => b.status === 'open');
tracker.version = 1;
tracker.updatedAt = now;
tracker.summary = {
  open: open.length,
  security: open.filter((b) => b.type === 'security').length,
  website: open.filter((b) => b.type === 'website').length,
  tool: open.filter((b) => b.type === 'tool').length,
  critical: open.filter((b) => b.severity === 'critical').length,
  high: open.filter((b) => b.severity === 'high').length
};
tracker.lastAuditFiles = { js: jsFiles.length, html: htmlFiles.length };
tracker.lastFunctionalTests = functionalTests.summary;

fs.mkdirSync(path.dirname(trackerPath), { recursive: true });
fs.writeFileSync(trackerPath, `${JSON.stringify(tracker, null, 2)}\n`);

// Keep the public Beta list in sync with open bugs + catalog status.
const toolStatus = buildToolStatus(root);

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(tracker, null, 2));
} else {
  const icon = { critical: '🔴', high: '🟠', medium: '🟡', low: '⚪' };
  console.log(`Tools Maya audit — ${now}`);
  console.log(`Open bugs: ${tracker.summary.open} (security ${tracker.summary.security}, website ${tracker.summary.website}, tool ${tracker.summary.tool})`);
  console.log(`Functional tests: ${functionalTests.summary.tested} tested, ${functionalTests.summary.mounted} mounted, ${functionalTests.summary.failures} failure(s)`);
  console.log(`Beta tools: ${toolStatus.count}${toolStatus.count ? ` — ${Object.keys(toolStatus.tools).join(', ')}` : ''}`);
  if (!open.length) console.log('✅ No open bugs.');
  for (const bug of open) {
    console.log(`${icon[bug.severity] || '•'} [${bug.type.toUpperCase()}] ${bug.title} — ${bug.file}`);
  }
  const fixed = tracker.bugs.filter((b) => b.status === 'fixed').length;
  if (fixed) console.log(`\nAuto-closed ${fixed} previously open item(s).`);
  console.log('\nTracker: .github/bug_tracker.json');
}

if (process.argv.includes('--ci') && open.some((b) => b.severity === 'critical' || b.severity === 'high')) {
  process.exit(1);
}

// jsdom leaves timers/handles open after the mount tests, so node would hang
// instead of exiting. That made hourly automation stack up audit processes.
process.exit(0);
