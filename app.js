const PAGE_SIZE = 12;

// Hide broken preview tiles without inline event handlers, so the CSP can run
// with script-src 'self' (no 'unsafe-inline').
const hideBrokenPreview = (img) => {
  if (img && img.parentElement) img.parentElement.style.display = 'none';
};
document.addEventListener('error', (event) => {
  const img = event.target;
  if (img instanceof HTMLImageElement && img.hasAttribute('data-hide-on-error')) hideBrokenPreview(img);
}, true);
document.querySelectorAll('img[data-hide-on-error]').forEach((img) => {
  if (img.complete && img.naturalWidth === 0) hideBrokenPreview(img);
});
let catalog = { categories: [], tools: [] };
let activeCategory = 'All';
let activeSort = 'latest';
let searchQuery = '';
let currentPage = 1;
let activeToolSlug = null;
let bootComplete = false;
let toolHistoryDepth = 0;
let deferredPrompt = null;
const THEME_KEY = 'toolsmaya_theme';

function applyTheme(theme) {
  if (theme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
}
// Slug -> status entry from tool-status.json (shared Beta source of truth).
let betaInfo = new Map();

// A user report marks the tool Beta for 24h only, so a fixed tool does not
// stay Beta forever on that visitor's device.
const LOCAL_ISSUE_TTL_MS = 24 * 60 * 60 * 1000;
const localIssueSlugs = () => {
  const now = Date.now();
  const fresh = JSON.parse(localStorage.getItem('toolsmaya_issues') || '[]').filter((i) => {
    const at = Date.parse(i.at || 0);
    return Number.isFinite(at) && now - at < LOCAL_ISSUE_TTL_MS;
  });
  return new Set(fresh.map((i) => i.slug));
};

function isToolBeta(tool) {
  return tool.status !== 'live' || betaInfo.has(tool.slug) || localIssueSlugs().has(tool.slug);
}

function isToolVisible(tool) {
  return tool.status === 'live' || betaInfo.has(tool.slug) || localIssueSlugs().has(tool.slug);
}

function isMobileDevice() {
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && window.innerWidth < 900);
}

async function loadToolStatus() {
  try {
    const res = await fetch('tool-status.json', { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    betaInfo = new Map(Object.entries(data.tools || {}));
  } catch {
    // The file is optional; local reports still mark a tool Beta.
  }
}

const CAT_COLORS = {
  'Developer & Security': '#7379d6',
  'US Converters': '#cf945f',
  'Image & Media': '#c983b3',
  'Privacy & PDF': '#6bbf9b',
  'US Finance & Tax': '#6d9deb',
  'General Utilities': '#9f7aea',
  'Gaming & Fun': '#7ccf8a',
  'Health & Fitness': '#10b981'
};
const CAT_COLORS_2 = {
  'Developer & Security': '#9f8ff2',
  'US Converters': '#e0a86d',
  'Image & Media': '#d88fc0',
  'Privacy & PDF': '#8ed6b8',
  'US Finance & Tax': '#8bb0f0',
  'General Utilities': '#b49df0',
  'Gaming & Fun': '#8ede9b',
  'Health & Fitness': '#34d399'
};

// Deterministic emoji per category (no lookup table to maintain for 100+ cats).
const CAT_EMOJI_POOL = [
  '🚀','💼','📊','🎨','📱','💻','🔒','💰','📄','🖼️','🎮','🎓','🏥','✈️','🏠','🍕',
  '👗','💄','💍','📸','🎵','📦','⚖️','🏦','💳','📈','₿','💾','🧮','🔬','💊','🐾','🌱',
  '🌤️','☀️','🔌','🔧','⏰','📧','🌐','🔍','🌈','🔤','📁','🗓️','🏏','🃏','🎭','🎁',
  '🛒','🏪','🍽️','🎒','🎯','🏅','🎯','🔥','⭐','💎','🎪','🧩','⚡','🛠️','📡','📶'
];
const getCatEmoji = (cat) => {
  let h = 0;
  for (let i = 0; i < cat.length; i++) h = ((h << 5) - h + cat.charCodeAt(i)) | 0;
  return CAT_EMOJI_POOL[Math.abs(h) % CAT_EMOJI_POOL.length];
};
const toolCountByCat = (cat) =>
  catalog.tools.filter((t) => isToolVisible(t) && t.category === cat).length;
const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const getCatColor = (cat) => CAT_COLORS[cat] || '#6366f1';
const getCatColor2 = (cat) => CAT_COLORS_2[cat] || '#ec4899';

const el = (id) => document.getElementById(id);

const SITE_URL = 'https://toolsmaya.com/';
const DEFAULT_TITLE = 'Free PDF, Image & Finance Tools — No Uploads | Tools Maya';
const DEFAULT_DESC = 'Convert PDFs and images, calculate US taxes and loans, format code and more — free browser tools that never upload your files. No sign-up, no limits.';

function setMetaTag(selector, attr, value) {
  let tag = document.head.querySelector(selector);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, selector.split('"')[1]);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', value);
}

function trackPageView(title, path) {
  if (!bootComplete) return;
  if (typeof window.gtag !== 'function') return;
  window.gtag('event', 'page_view', {
    page_title: title,
    page_location: `${SITE_URL.replace(/\/$/, '')}${path}`,
    page_path: path
  });
}

function applyToolMeta(tool) {
  const toolUrl = `${SITE_URL}tools/${tool.slug}`;
  document.title = `${tool.name} — Free Local Tool | Tools Maya`;
  setMetaTag('meta[name="description"]', 'name', `${tool.description} Runs 100% in your browser with zero uploads.`);
  const canonical = document.head.querySelector('link[rel="canonical"]');
  if (canonical) canonical.href = toolUrl;
  setMetaTag('meta[property="og:title"]', 'property', tool.name);
  setMetaTag('meta[property="og:description"]', 'property', tool.description);
  setMetaTag('meta[property="og:url"]', 'property', toolUrl);
  setMetaTag('meta[property="og:image"]', 'property', `${SITE_URL}assets/og/tool-${tool.slug}.png`);
  injectToolJsonLd(tool, toolUrl);
}

function resetMeta() {
  document.title = DEFAULT_TITLE;
  setMetaTag('meta[name="description"]', 'name', DEFAULT_DESC);
  const canonical = document.head.querySelector('link[rel="canonical"]');
  if (canonical) canonical.href = SITE_URL;
  setMetaTag('meta[property="og:title"]', 'property', DEFAULT_TITLE);
  setMetaTag('meta[property="og:description"]', 'property', DEFAULT_DESC);
  setMetaTag('meta[property="og:url"]', 'property', SITE_URL);
}

function injectToolJsonLd(tool, url) {
  const existing = document.head.querySelector('script[type="application/ld+json"][data-tool-jsonld]');
  if (existing) existing.remove();
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': SITE_URL },
      { '@type': 'ListItem', 'position': 2, 'name': tool.category, 'item': SITE_URL + '?category=' + encodeURIComponent(tool.category) },
      { '@type': 'ListItem', 'position': 3, 'name': tool.name, 'item': url }
    ]
  };
  const app = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    'name': tool.name,
    'applicationCategory': tool.category,
    'description': tool.description,
    'url': url,
    'offers': { '@type': 'Offer', 'price': '0', 'priceCurrency': 'USD', 'availability': 'https://schema.org/InStock' },
    'author': { '@type': 'Organization', 'name': 'Tools Maya' },
    'keywords': (tool.name + ' ' + tool.category + ' free online tool').toLowerCase()
  };
  const faq = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': 'Is ' + tool.name + ' free to use?',
        'acceptedAnswer': { '@type': 'Answer', 'text': 'Yes. ' + tool.name + ' is 100% free and runs entirely in your browser with no uploads, no sign-up, and no limits.' }
      },
      {
        '@type': 'Question',
        'name': 'Does ' + tool.name + ' send my data to a server?',
        'acceptedAnswer': { '@type': 'Answer', 'text': 'No. Everything is processed locally in your browser. Nothing is uploaded, stored, or shared with any server.' }
      }
    ]
  };
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.dataset.toolJsonld = '1';
  script.textContent = JSON.stringify([breadcrumb, app, faq]);
  document.head.appendChild(script);
}

async function init() {
  const [res] = await Promise.all([fetch('tools_catalog.json', { cache: 'no-store' }), loadToolStatus()]);
  catalog = await res.json();

  const liveCount = catalog.tools.filter((t) => t.status === 'live').length;
  if (el('search-tool-count')) el('search-tool-count').textContent = `${liveCount} Tools`;
  if (el('search-input')) el('search-input').placeholder = 'Search tools (e.g. password, fraction, PDF, passport)...';

  renderCategories();
  renderGrid();
  renderHomeLatestBlogs();
  bindEvents();

  const params = new URLSearchParams(window.location.search);
  const targetSlug = params.get('tool');
  if (targetSlug) {
    const match = catalog.tools.find((t) => t.slug === targetSlug && isToolVisible(t));
    if (match) {
      history.replaceState({ slug: match.slug, depth: 0 }, '', `?tool=${match.slug}`);
      openTool(match, false);
    }
  }
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme) applyTheme(savedTheme);
  bootComplete = true;
}

function bindEvents() {
  el('search-input').addEventListener('input', (e) => {
    searchQuery = e.target.value.trim().toLowerCase();
    currentPage = 1;
    renderGrid();

    const drop = el('search-dropdown');
    if (!searchQuery) {
      drop.classList.add('hidden');
      return;
    }
    const matches = catalog.tools
      .filter((t) => isToolVisible(t) && (t.name.toLowerCase().includes(searchQuery) || t.category.toLowerCase().includes(searchQuery)))
      .slice(0, 10);
    drop.innerHTML = matches.length
      ? ''
      : '<div style="padding:10px 14px;font-size:0.85rem;color:var(--muted);">No tools found</div>';
    matches.forEach((t) => {
      const item = document.createElement('div');
      item.style.cssText = 'padding:10px 14px;cursor:pointer;border-bottom:1px solid var(--border-outer);font-size:0.88rem;';
      item.textContent = t.name;
      item.onclick = () => {
        drop.classList.add('hidden');
        el('search-input').value = '';
        searchQuery = '';
        openTool(t);
      };
      drop.appendChild(item);
    });
    drop.classList.remove('hidden');
  });

  const gSearch = el('global-search');
  const gResults = el('global-search-results');
  gSearch?.addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    if (!q) {
      gResults.classList.add('hidden');
      return;
    }
    const matches = catalog.tools
      .filter((t) => isToolVisible(t) && (t.name.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)))
      .slice(0, 10);
    gResults.innerHTML = matches.length
      ? ''
      : '<div style="padding:10px;font-size:0.82rem;color:var(--muted);">No tools found</div>';
    matches.forEach((t) => {
      const item = document.createElement('div');
      item.style.cssText = 'padding:9px 12px;cursor:pointer;border-bottom:1px solid var(--border-outer);font-size:0.84rem;';
      item.textContent = t.name;
      item.onclick = () => {
        gResults.classList.add('hidden');
        gSearch.value = '';
        openTool(t);
      };
      gResults.appendChild(item);
    });
    gResults.classList.remove('hidden');
  });

  el('back-btn').addEventListener('click', showDirectory);
  el('home-link').addEventListener('click', (e) => {
    e.preventDefault();
    showDirectory();
  });



  el('theme-toggle').addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const nextTheme = isDark ? '' : 'dark';
    applyTheme(nextTheme);
    localStorage.setItem(THEME_KEY, nextTheme);
  });

  el('report-issue-btn').addEventListener('click', () => {
    logIssue(activeToolSlug, 'User reported layout/functional issue');
    markActiveToolBeta('User report — fix in progress');
    el('report-status').textContent = 'Bug logged. This tool is marked Beta until it is fixed. Thank you!';
  });

  window.addEventListener('error', (e) => {
    if (!activeToolSlug) return;
    logIssue(activeToolSlug, e.message);
    markActiveToolBeta('Runtime error detected — fix in progress');
  });

  window.addEventListener('popstate', (e) => {
    const slug = new URLSearchParams(window.location.search).get('tool');
    if (slug) {
      const match = catalog.tools.find((t) => t.slug === slug && isToolVisible(t));
      if (match) {
        toolHistoryDepth = (e.state && typeof e.state.depth === 'number') ? e.state.depth : 0;
        return openTool(match, false);
      }
    }
    toolHistoryDepth = 0;
    showDirectory(false);
  });

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }

  const isStandaloneApp = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
  if (isStandaloneApp) el('install-btn')?.classList.add('hidden');

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    el('install-btn')?.classList.remove('hidden');
  });

  el('install-btn')?.addEventListener('click', async () => {
    if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone) {
      alert('Tools Maya is already installed.');
      return;
    }
    if (deferredPrompt) {
      try {
        deferredPrompt.prompt();
        await deferredPrompt.userChoice;
      } catch {}
      deferredPrompt = null;
      el('install-btn')?.classList.add('hidden');
      return;
    }
    if (isMobileDevice()) {
      alert('To install on mobile:\n1. Open the browser menu (⋮)\n2. Tap "Add to Home screen" or "Install app"\n3. Confirm');
    } else {
      alert('To install on desktop:\n1. Open the browser menu (⋮)\n2. Choose "Install app" or "Install this site as an app"\n3. Confirm');
    }
  });
}

function markActiveToolBeta(reason) {
  const slug = activeToolSlug;
  if (!slug) return;
  const badge = el('tool-badge');
  if (badge) {
    badge.textContent = 'Beta';
    badge.style.background = 'rgba(245,158,11,0.18)';
    badge.style.color = '#b45309';
    badge.title = `Beta: ${reason}`;
  }
  // Refresh the grid and related cards so the Beta label shows immediately.
  const current = catalog.tools.find((t) => t.slug === slug);
  if (current) renderRelatedTools(current);
  renderGrid();
}

function logIssue(slug, message) {
  const issues = JSON.parse(localStorage.getItem('toolsmaya_issues') || '[]');
  issues.push({
    slug,
    message,
    viewport: `${window.innerWidth}x${window.innerHeight}`,
    at: new Date().toISOString()
  });
  localStorage.setItem('toolsmaya_issues', JSON.stringify(issues));
}

let showAllCategories = false;
let viewCategories = false; // show ALL categories as cards instead of the tools grid

function bumpCatUsage(cat) {
  if (!cat || cat === 'All') return;
  const counts = JSON.parse(localStorage.getItem('toolsmaya_cat_clicks') || '{}');
  counts[cat] = (counts[cat] || 0) + 1;
  localStorage.setItem('toolsmaya_cat_clicks', JSON.stringify(counts));
}

function bumpToolUsage(slug) {
  if (!slug) return;
  const counts = JSON.parse(localStorage.getItem('toolsmaya_tool_clicks') || '{}');
  counts[slug] = (counts[slug] || 0) + 1;
  localStorage.setItem('toolsmaya_tool_clicks', JSON.stringify(counts));
}

function renderCategories() {
  const wrap = el('category-tabs');
  const cards = el('category-cards');
  wrap.innerHTML = '';
  if (cards) cards.innerHTML = '';
  const counts = JSON.parse(localStorage.getItem('toolsmaya_cat_clicks') || '{}');

  // ---- View: ALL categories as cards (best UI) ----
  if (viewCategories) {
    el('tools-grid').style.display = 'none';
    el('pagination').style.display = 'none';
    const hdr = el('category-header');
    if (hdr) hdr.classList.add('hidden');
    if (cards) cards.classList.remove('hidden');

    const allCats = [...(catalog.categories || [])].filter(
      (c) => c && c !== 'All' && (toolCountByCat(c) || 0) > 0
    );
    allCats.sort((a, b) => {
      const ca = toolCountByCat(a) || 0;
      const cb = toolCountByCat(b) || 0;
      if (cb !== ca) return cb - ca;
      return a.localeCompare(b);
    });
    if (allCats.length === 0) {
      cards.innerHTML = '<div class="empty-cats">No tools in any category yet. New tools are being added soon.</div>';
    } else {
      allCats.forEach((cat) => cards.appendChild(createCategoryCard(cat)));
    }
    return;
  }

  // ---- Default: chips row + tools grid ----
  if (cards) cards.classList.add('hidden');
  el('tools-grid').style.display = '';
  el('pagination').style.display = '';
  const hdr = el('category-header');
  if (hdr) hdr.classList.add('hidden');

  const addChip = (cat, label, active, sort) => {
    const btn = document.createElement('button');
    btn.className = `cat-tab ${active ? 'active' : ''}`;
    btn.textContent = label;
    if (cat) {
      btn.style.setProperty('--cat-color', getCatColor(cat));
      btn.style.setProperty('--cat-color-2', getCatColor2(cat));
    }
    btn.onclick = () => {
      if (cat) bumpCatUsage(cat);
      viewCategories = false;
      activeSort = sort || 'popular';
      activeCategory = cat || 'All';
      currentPage = 1;
      renderCategories();
      renderGrid();
    };
    wrap.appendChild(btn);
  };

  const uniqueCats = [...new Set(catalog.tools.filter((t) => isToolVisible(t)).map((t) => t.category))];
  uniqueCats.sort((a, b) => (counts[b] || 0) - (counts[a] || 0));

  addChip('All', 'All', activeCategory === 'All' && activeSort === 'popular', 'popular');
  addChip(null, 'Latest', activeSort === 'latest', 'latest');
  addChip(null, 'Top Trending Tools', activeSort === 'trending', 'trending');

  uniqueCats.slice(0, 4).forEach((cat) => {
    addChip(cat, cat, cat === activeCategory, 'popular');
  });

  // "View All Categories" card view at the end of the category list.
  if (uniqueCats.length > 0) {
    const allBtn = document.createElement('button');
    allBtn.className = 'cat-tab view-all-btn';
    allBtn.textContent = `📂 View All Categories (${uniqueCats.length})`;
    allBtn.title = 'Browse every category as cards';
    allBtn.onclick = () => {
      viewCategories = true;
      activeCategory = 'All';
      activeSort = 'popular';
      currentPage = 1;
      renderCategories();
      renderGrid();
    };
    wrap.appendChild(allBtn);
  }
}

function createCategoryCard(cat) {
  const count = toolCountByCat(cat);
  const c1 = getCatColor(cat);
  const c2 = getCatColor2(cat);
  const card = document.createElement('div');
  card.className = 'category-card';
  card.style.setProperty('--cat-color', c1);
  card.style.setProperty('--cat-color-2', c2);
  card.innerHTML = `
    <div class="cc-badge">${getCatEmoji(cat)}</div>
    <h3>${escapeHtml(cat)}</h3>
    <p class="cc-count">${count} tool${count !== 1 ? 's' : ''}</p>
  `;
  card.onclick = () => {
    bumpCatUsage(cat);
    viewCategories = false;
    activeCategory = cat;
    activeSort = 'popular';
    currentPage = 1;
    renderCategories();
    renderGrid();
  };
  return card;
}

function getFilteredTools() {
  let filtered = catalog.tools.filter((t) => {
    if (!isToolVisible(t)) return false;
    const isBeta = isToolBeta(t);
    const matchCat =
      activeCategory === 'All' ||
      (activeCategory === 'Beta' ? isBeta : t.category === activeCategory);
    const matchSearch =
      !searchQuery ||
      t.name.toLowerCase().includes(searchQuery) ||
      t.description.toLowerCase().includes(searchQuery);
    return matchCat && matchSearch;
  });

  const clicks = JSON.parse(localStorage.getItem('toolsmaya_tool_clicks') || '{}');

  if (activeSort === 'latest') {
    const indexMap = new Map(catalog.tools.map((t, i) => [t.slug, i]));
    filtered.sort((a, b) => {
      const dateDiff = new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0);
      if (dateDiff !== 0) return dateDiff;
      return (indexMap.get(b.slug) ?? 0) - (indexMap.get(a.slug) ?? 0);
    });
  } else {
    filtered.sort((a, b) => (clicks[b.slug] || 0) - (clicks[a.slug] || 0));
  }

  return filtered;
}

function createToolCard(tool, issueSlugs) {
  const isBeta = isToolBeta(tool);
  const card = document.createElement('div');
  card.className = `tool-card ${tool.status === 'pending' ? 'pending' : ''}`;
  card.style.setProperty('--cat-color', getCatColor(tool.category));
  card.style.setProperty('--cat-color-2', getCatColor2(tool.category));
  card.innerHTML = `
      <div class="tc-top">
        <span class="tc-ico">${tool.icon || ''}</span>
        <span class="tc-tags">
          ${isBeta ? '<span class="tc-chip beta">Beta</span>' : ''}
          <span class="tc-chip">${tool.category}</span>
        </span>
        <span class="tc-open" style="margin-left:auto;white-space:nowrap;">Open <span class="tc-arrow">&rarr;</span></span>
      </div>
      <h3>${tool.name}</h3>
      <p>${tool.description}</p>
    `;
  if (isToolVisible(tool)) {
    card.onclick = () => openTool(tool);
  }
  return card;
}

function renderHomeLatestBlogs() {
  const wrap = el('home-latest-blogs');
  if (!wrap) return;
  const indexMap = new Map(catalog.tools.map((t, i) => [t.slug, i]));
  const latest = catalog.tools
    .filter((t) => isToolVisible(t))
    .sort((a, b) => {
      const dateDiff = new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0);
      if (dateDiff !== 0) return dateDiff;
      return (indexMap.get(b.slug) ?? 0) - (indexMap.get(a.slug) ?? 0);
    })
    .slice(0, 4);

  wrap.innerHTML = '';
  latest.forEach((t) => {
    const c1 = getCatColor(t.category);
    const c2 = getCatColor2(t.category);
    const card = document.createElement('a');
    card.href = `blog/${t.slug}`;
    card.className = 'tool-card';
    card.style.cssText = `text-decoration:none;color:inherit;--cat-color:${c1};--cat-color-2:${c2};padding:0;overflow:hidden;display:flex;flex-direction:column;`;
    card.innerHTML = `
      <div style="width:100%;aspect-ratio:1200/630;overflow:hidden;background:#0f172a;border-bottom:1px solid var(--border-outer);">
        <img src="assets/og/tool-${t.slug}.png" alt="${t.name}" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block;" data-hide-on-error />
      </div>
      <div style="padding:14px;display:flex;flex-direction:column;gap:6px;flex:1;">
        <div>
          <span class="cat-tab active" style="--cat-color:${c1};--cat-color-2:${c2};font-size:0.72rem;padding:3px 9px;display:inline-block;">${t.category}</span>
        </div>
        <h3 style="margin:2px 0;font-size:1rem;">${t.name}</h3>
        <p style="font-size:0.82rem;margin-bottom:6px;flex:1;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${t.description}</p>
        <span class="btn-primary btn-sm" style="display:inline-flex;align-items:center;justify-content:space-between;margin-top:auto;"><span>Read Guide</span><span>&rarr;</span></span>
      </div>
    `;
    wrap.appendChild(card);
  });
}

function renderGrid() {
  // Category cards view owns the screen; nothing to render in the tools grid.
  if (viewCategories) {
    el('tools-grid').innerHTML = '';
    el('pagination').innerHTML = '';
    return;
  }

  const filtered = getFilteredTools();
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const start = (currentPage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(start, start + PAGE_SIZE);

  // Category header when viewing a single category's tools.
  const header = el('category-header');
  const hTitle = el('category-header-title');
  const hCount = el('category-header-count');
  if (activeCategory && activeCategory !== 'All') {
    header.classList.remove('hidden');
    hTitle.textContent = activeCategory;
    hCount.textContent = `${filtered.length} tool${filtered.length !== 1 ? 's' : ''}`;
    el('back-to-categories').onclick = () => {
      viewCategories = true;
      activeCategory = 'All';
      activeSort = 'popular';
      currentPage = 1;
      renderCategories();
      renderGrid();
    };
  } else {
    header.classList.add('hidden');
  }

  const grid = el('tools-grid');
  grid.innerHTML = '';

  // Empty state for a category that has no tools yet.
  if (activeCategory && activeCategory !== 'All' && filtered.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    empty.style.cssText = 'grid-column:1/-1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:40px 12px;color:var(--muted);';
    empty.innerHTML = `
      <div style="font-size:2.4rem;margin-bottom:10px;">📭</div>
      <p style="margin:0 0 8px;font-size:1rem;font-weight:600;color:var(--text);">No tools in <b>${escapeHtml(activeCategory)}</b> yet.</p>
      <p style="margin:0;font-size:0.88rem;">Add the first tool in this category, or browse <b>${escapeHtml(activeCategory)}</b> guides on the blog.</p>
    `;
    grid.appendChild(empty);
    el('pagination').innerHTML = '';
    return;
  }

  const loggedIssues = JSON.parse(localStorage.getItem('toolsmaya_issues') || '[]');
  const issueSlugs = new Set(loggedIssues.map((i) => i.slug));

  pageItems.forEach((tool) => {
    grid.appendChild(createToolCard(tool, issueSlugs));
  });

  renderPagination(totalPages);
}

function renderPagination(totalPages) {
  const wrap = el('pagination');
  wrap.innerHTML = '';
  if (totalPages <= 1) return;

  const makeBtn = (label, page, isActive = false, isDisabled = false) => {
    const btn = document.createElement('button');
    btn.className = `cat-tab ${isActive ? 'active' : ''}`;
    btn.textContent = label;
    btn.disabled = isDisabled;
    if (!isDisabled) {
      btn.onclick = () => {
        currentPage = page;
        renderGrid();
      };
    }
    return btn;
  };

  if (currentPage > 1) {
    wrap.appendChild(makeBtn('‹ Prev', currentPage - 1));
  }

  let start = 1;
  let end = Math.min(9, totalPages);
  if (currentPage > 9) {
    const block = Math.floor((currentPage - 6) / 10);
    start = block * 10 + 6;
    end = Math.min(totalPages, start + 9);
  }

  for (let i = start; i <= end; i++) {
    wrap.appendChild(makeBtn(String(i), i, i === currentPage));
  }

  if (currentPage < totalPages) {
    wrap.appendChild(makeBtn('Next ›', currentPage + 1));
  }
}

function loadToolViews(slug, el) {
  const cached = sessionStorage.getItem('tm_views_' + slug);
  if (cached !== null) {
    el.textContent = `👁 ${Number(cached).toLocaleString()} views`;
    return;
  }
  fetch(`https://api.counterapi.dev/v1/toolsmaya/${encodeURIComponent(slug)}`)
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      if (d && typeof d.count === 'number') {
        sessionStorage.setItem('tm_views_' + slug, String(d.count));
        el.textContent = `👁 ${d.count.toLocaleString()} views`;
      }
    })
    .catch(() => {});
}

async function openTool(tool, push = true) {
  fetch(`https://api.counterapi.dev/v1/toolsmaya/${encodeURIComponent(tool.slug)}/up`)
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      if (d && typeof d.count === 'number') {
        sessionStorage.setItem('tm_views_' + tool.slug, String(d.count));
        document.querySelectorAll(`.tc-views[data-slug="${tool.slug}"]`).forEach((el) => {
          el.textContent = `👁 ${d.count.toLocaleString()} views`;
        });
      }
    })
    .catch(() => {});
  if (push) {
    toolHistoryDepth++;
    history.pushState({ slug: tool.slug, depth: toolHistoryDepth }, '', `?tool=${tool.slug}`);
  }
  bumpCatUsage(tool.category);
  bumpToolUsage(tool.slug);
  activeToolSlug = tool.slug;
  applyToolMeta(tool);
  trackPageView(`${tool.name} — Tools Maya tool`, `/?tool=${tool.slug}`);
  el('directory-view').classList.add('hidden');
  const toolView = el('tool-view');
  toolView.classList.remove('hidden');
  toolView.style.setProperty('--cat-color', getCatColor(tool.category));
  toolView.style.setProperty('--cat-color-2', getCatColor2(tool.category));
  const beta = isToolBeta(tool);
  const badge = el('tool-badge');
  if (badge) {
    badge.textContent = beta ? 'Beta' : 'Runs Locally';
    badge.style.background = beta ? 'rgba(245,158,11,0.18)' : '';
    badge.style.color = beta ? '#b45309' : '';
    const info = betaInfo.get(tool.slug);
    badge.title = beta
      ? `Beta: ${info ? info.reason : 'issue reported, fix in progress'}`
      : 'Tool runs locally in your browser';
  }
  el('active-tool-title').textContent = tool.name;
  el('active-tool-desc').textContent = tool.description;
  const guideLink = el('tool-guide-link');
  if (guideLink) {
    guideLink.href = `blog/${tool.slug}`;
    guideLink.setAttribute('aria-label', `How to use ${tool.name} — read the guide`);
  }
  const bmBtn = el('tool-bookmark-btn');
  if (bmBtn) {
    const BM_KEY = 'toolsmaya_bookmarks';
    const getBm = () => { try { return JSON.parse(localStorage.getItem(BM_KEY) || '[]'); } catch { return []; } };
    const syncBm = () => {
      const saved = getBm().includes(tool.slug);
      bmBtn.textContent = saved ? '★ Bookmarked' : '☆ Bookmark';
      bmBtn.setAttribute('aria-pressed', saved ? 'true' : 'false');
    };
    syncBm();
    bmBtn.onclick = () => {
      const list = getBm();
      const idx = list.indexOf(tool.slug);
      if (idx >= 0) list.splice(idx, 1);
      else list.push(tool.slug);
      try { localStorage.setItem(BM_KEY, JSON.stringify(list)); } catch {}
      syncBm();
    };
  }
  el('report-status').textContent = '';
  renderRelatedTools(tool);

  const workspace = el('tool-workspace');
  workspace.innerHTML = '<p>Loading tool...</p>';

  try {
    const mod = await import(`./tools/${tool.slug}.js`);
    workspace.innerHTML = '';
    mod.mount(workspace);
    attachShareAndEmbed(tool, workspace);
  } catch (err) {
    workspace.innerHTML = '<p>Failed to load tool.</p>';
    logIssue(tool.slug, err.message);
  }

  if (new URLSearchParams(location.search).get('embed') === '1') {
    document.querySelectorAll('header, footer, #back-btn, .related-section').forEach(n => { n.style.display = 'none'; });
  }

window.scrollTo({ top: 0, behavior: 'smooth' });
}

function attachShareAndEmbed(tool, workspace) {
  const params = new URLSearchParams(location.search);
  const rawState = params.get('s');
  if (rawState) {
    const restoreState = () => {
      try {
        const vals = JSON.parse(decodeURIComponent(escape(atob(rawState))));
        const fields = workspace.querySelectorAll('input, select, textarea');
        fields.forEach((f, i) => {
          if (vals[i] === undefined) return;
          if (f.type === 'checkbox' || f.type === 'radio') f.checked = Boolean(vals[i]);
          else f.value = vals[i];
          f.dispatchEvent(new Event('input', { bubbles: true }));
          f.dispatchEvent(new Event('change', { bubbles: true }));
        });
      } catch {}
    };
    restoreState();
    requestAnimationFrame(restoreState);
  }

  const bar = document.createElement('div');
  bar.className = 'maya-share-bar';

  const uniformBtnStyle = (bg, color, border) =>
    `height:44px;padding:4px 6px;font-size:0.74rem;font-weight:700;line-height:1.15;text-align:center;border-radius:10px;display:inline-flex;align-items:center;justify-content:center;gap:4px;white-space:normal;width:100%;box-sizing:border-box;cursor:pointer;text-decoration:none;background:var(--card-bg,#ffffff);color:${color};border:2px solid ${border};box-shadow:0 1px 3px rgba(0,0,0,0.06);transition:transform 0.15s ease,opacity 0.15s ease;`;

  const shareBtn = document.createElement('button');
  shareBtn.type = 'button';
  shareBtn.style.cssText = uniformBtnStyle('rgba(79,70,229,0.14)', '#3730a3', '#4f46e5');
  shareBtn.textContent = '🔗 Copy Result Link';
  shareBtn.onclick = async () => {
    let url = `${location.origin}/?tool=${tool.slug}`;
    try {
      const vals = [...workspace.querySelectorAll('input, select, textarea')].map(f =>
        (f.type === 'checkbox' || f.type === 'radio') ? f.checked : f.value
      );
      const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(vals))));
      url = `${location.origin}/?tool=${tool.slug}&s=${encodeURIComponent(encoded)}`;
    } catch {}
    let copied = false;
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(url);
        copied = true;
      } catch {}
    }
    if (!copied) {
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      try { copied = document.execCommand('copy'); } catch {}
      ta.remove();
    }
    shareBtn.textContent = copied ? '✅ Link Copied!' : '❌ Copy Failed';
    setTimeout(() => { shareBtn.textContent = '🔗 Copy Result Link'; }, 2000);
  };

  const shareToolBtn = document.createElement('button');
  shareToolBtn.type = 'button';
  shareToolBtn.style.cssText = uniformBtnStyle('rgba(2,132,199,0.14)', '#075985', '#0284c7');
  shareToolBtn.textContent = '📤 Share';
  shareToolBtn.onclick = async () => {
    const url = `${location.origin}/?tool=${tool.slug}`;
    if (navigator.share) {
      try { await navigator.share({ title: tool.name, url }); return; } catch {}
    }
    navigator.clipboard?.writeText(url);
    shareToolBtn.textContent = '✅ Shared Link Copied!';
    setTimeout(() => { shareToolBtn.textContent = '📤 Share'; }, 2000);
  };

  const suggestBtn = document.createElement('button');
  suggestBtn.type = 'button';
  suggestBtn.style.cssText = uniformBtnStyle('rgba(124,58,237,0.14)', '#5b21b6', '#7c3aed');
  suggestBtn.textContent = '💡 Suggest Tool';
  suggestBtn.onclick = () => openSuggestModal(tool);

  const guideLink = document.getElementById('tool-guide-link');
  const bookmarkBtn = document.getElementById('tool-bookmark-btn');
  const reportBtn = document.getElementById('report-issue-btn');
  const reportStatus = document.getElementById('report-status');

  if (guideLink) {
    guideLink.style.cssText = uniformBtnStyle('rgba(5,150,105,0.14)', '#065f46', '#059669');
    guideLink.textContent = '📖 How to Work';
  }
  if (bookmarkBtn) {
    bookmarkBtn.style.cssText = uniformBtnStyle('rgba(217,119,6,0.14)', '#92400e', '#d97706');
    if (bookmarkBtn.textContent.includes('☆')) bookmarkBtn.textContent = '⭐ Bookmark';
  }
  if (reportBtn) {
    reportBtn.style.cssText = uniformBtnStyle('rgba(225,29,72,0.14)', '#9f1239', '#e11d48');
    reportBtn.textContent = '🐞 Report Bug';
    reportBtn.onclick = () => openReportModal(tool);
  }

  [guideLink, shareBtn, bookmarkBtn, shareToolBtn, reportBtn, suggestBtn, reportStatus].forEach((el) => {
    if (el) bar.appendChild(el);
  });
  workspace.appendChild(bar);
}

function openSuggestModal(tool) {
  const existing = document.getElementById('maya-suggest-modal');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'maya-suggest-modal';
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.65);backdrop-filter:blur(4px);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;';

  const card = document.createElement('div');
  card.style.cssText = 'background:var(--bg,#111827);color:var(--text,#f9fafb);border:1px solid var(--border,rgba(255,255,255,0.15));border-radius:16px;max-width:460px;width:100%;padding:22px;box-shadow:0 20px 50px rgba(0,0,0,0.4);';

  const header = document.createElement('div');
  header.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;';
  const title = document.createElement('h3');
  title.textContent = '💡 Suggest a Tool';
  title.style.cssText = 'margin:0;font-size:1.15rem;font-weight:700;';
  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.textContent = '✕';
  closeBtn.style.cssText = 'background:transparent;border:none;color:var(--text,#f9fafb);font-size:1.2rem;cursor:pointer;padding:4px 8px;';
  closeBtn.onclick = () => overlay.remove();
  header.append(title, closeBtn);

  const tabs = document.createElement('div');
  tabs.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px;';
  const tabThis = document.createElement('button');
  tabThis.type = 'button';
  tabThis.textContent = 'Suggest This Tool';
  const tabNew = document.createElement('button');
  tabNew.type = 'button';
  tabNew.textContent = 'Suggest New Tool';

  let mode = 'this';
  const nameInput = document.createElement('input');
  nameInput.type = 'text';
  nameInput.style.cssText = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(128,128,128,0.3));background:var(--card-bg,rgba(255,255,255,0.05));color:var(--text,#f9fafb);font-size:0.92rem;margin-bottom:12px;';

  const descInput = document.createElement('textarea');
  descInput.rows = 4;
  descInput.style.cssText = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(128,128,128,0.3));background:var(--card-bg,rgba(255,255,255,0.05));color:var(--text,#f9fafb);font-size:0.92rem;margin-bottom:12px;resize:vertical;';

  const emailInput = document.createElement('input');
  emailInput.type = 'email';
  emailInput.placeholder = 'Your email (optional, for reply)';
  emailInput.style.cssText = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(128,128,128,0.3));background:var(--card-bg,rgba(255,255,255,0.05));color:var(--text,#f9fafb);font-size:0.92rem;margin-bottom:14px;';

  const statusMsg = document.createElement('div');
  statusMsg.style.cssText = 'font-size:0.88rem;margin-bottom:10px;min-height:20px;font-weight:600;';

  const syncTabs = () => {
    const activeStyle = 'padding:9px 10px;border-radius:10px;font-size:0.85rem;font-weight:700;cursor:pointer;background:#7c3aed;color:#fff;border:1.5px solid #8b5cf6;';
    const idleStyle = 'padding:9px 10px;border-radius:10px;font-size:0.85rem;font-weight:600;cursor:pointer;background:transparent;color:var(--text,#f9fafb);border:1.5px solid var(--border,rgba(128,128,128,0.3));';
    tabThis.style.cssText = mode === 'this' ? activeStyle : idleStyle;
    tabNew.style.cssText = mode === 'new' ? activeStyle : idleStyle;
    if (mode === 'this') {
      nameInput.value = tool.name || '';
      nameInput.readOnly = true;
      nameInput.style.opacity = '0.8';
      descInput.placeholder = 'What should be fixed or added to this tool?';
    } else {
      nameInput.value = '';
      nameInput.readOnly = false;
      nameInput.style.opacity = '1';
      nameInput.placeholder = 'Enter new tool name...';
      descInput.placeholder = 'Describe what kind of tool you want and its features...';
    }
  };

  tabThis.onclick = () => { mode = 'this'; syncTabs(); };
  tabNew.onclick = () => { mode = 'new'; syncTabs(); };
  tabs.append(tabThis, tabNew);
  syncTabs();

  const submitBtn = document.createElement('button');
  submitBtn.type = 'button';
  submitBtn.textContent = 'Submit Suggestion';
  submitBtn.style.cssText = 'width:100%;padding:11px;border-radius:10px;border:none;background:#7c3aed;color:#fff;font-size:0.95rem;font-weight:700;cursor:pointer;';

  submitBtn.onclick = async () => {
    const tName = nameInput.value.trim();
    const details = descInput.value.trim();
    const userEmail = emailInput.value.trim();
    if (!tName || !details) {
      statusMsg.style.color = '#f43f5e';
      statusMsg.textContent = 'Please fill in both Tool Name and Details.';
      return;
    }
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';
    statusMsg.textContent = '';

    const typeLabel = mode === 'new' ? 'NEW TOOL SUGGESTION' : 'EXISTING TOOL UPDATE / FIX';
    const subject = `[Tools Maya] ${mode === 'new' ? 'New Tool' : 'Update Tool'}: ${tName}`;

    try {
      const payload = {
        _subject: subject,
        _template: 'table',
        type: typeLabel,
        tool_name: tName,
        page_url: location.href,
        email: userEmail || 'Not provided',
        message: details
      };

      const res = await fetch('https://formsubmit.co/ajax/Paresh101p@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      statusMsg.style.color = '#10b981';
      statusMsg.textContent = '✅ Submit ho gaya! Thank you for your suggestion.';
      submitBtn.textContent = 'Submitted ✓';
      setTimeout(() => overlay.remove(), 1800);
    } catch (err) {
      statusMsg.style.color = '#f43f5e';
      statusMsg.textContent = 'Could not send right now. Please try again.';
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Suggestion';
    }
  };

  card.append(header, tabs, nameInput, descInput, emailInput, statusMsg, submitBtn);
  overlay.appendChild(card);
  overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
  document.body.appendChild(overlay);
}

function openReportModal(tool) {
  const existing = document.getElementById('maya-report-modal');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'maya-report-modal';
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.65);backdrop-filter:blur(4px);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;';

  const card = document.createElement('div');
  card.style.cssText = 'background:var(--bg,#111827);color:var(--text,#f9fafb);border:1px solid var(--border,rgba(255,255,255,0.15));border-radius:16px;max-width:460px;width:100%;padding:22px;box-shadow:0 20px 50px rgba(0,0,0,0.4);';

  const header = document.createElement('div');
  header.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;';
  const title = document.createElement('h3');
  title.textContent = '🐞 Report Bug / Layout Issue';
  title.style.cssText = 'margin:0;font-size:1.15rem;font-weight:700;';
  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.textContent = '✕';
  closeBtn.style.cssText = 'background:transparent;border:none;color:var(--text,#f9fafb);font-size:1.2rem;cursor:pointer;padding:4px 8px;';
  closeBtn.onclick = () => overlay.remove();
  header.append(title, closeBtn);

  const nameInput = document.createElement('input');
  nameInput.type = 'text';
  nameInput.value = tool.name || '';
  nameInput.readOnly = true;
  nameInput.style.cssText = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(128,128,128,0.3));background:var(--card-bg,rgba(255,255,255,0.05));color:var(--text,#f9fafb);font-size:0.92rem;margin-bottom:12px;opacity:0.8;';

  const descInput = document.createElement('textarea');
  descInput.rows = 4;
  descInput.placeholder = 'Describe the bug or layout issue in this tool...';
  descInput.style.cssText = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(128,128,128,0.3));background:var(--card-bg,rgba(255,255,255,0.05));color:var(--text,#f9fafb);font-size:0.92rem;margin-bottom:12px;resize:vertical;';

  const emailInput = document.createElement('input');
  emailInput.type = 'email';
  emailInput.placeholder = 'Your email (optional, for reply)';
  emailInput.style.cssText = 'width:100%;box-sizing:border-box;padding:10px 12px;border-radius:10px;border:1px solid var(--border,rgba(128,128,128,0.3));background:var(--card-bg,rgba(255,255,255,0.05));color:var(--text,#f9fafb);font-size:0.92rem;margin-bottom:14px;';

  const statusMsg = document.createElement('div');
  statusMsg.style.cssText = 'font-size:0.88rem;margin-bottom:10px;min-height:20px;font-weight:600;';

  const submitBtn = document.createElement('button');
  submitBtn.type = 'button';
  submitBtn.textContent = 'Submit Bug Report';
  submitBtn.style.cssText = 'width:100%;padding:11px;border-radius:10px;border:none;background:#e11d48;color:#fff;font-size:0.95rem;font-weight:700;cursor:pointer;';

  submitBtn.onclick = async () => {
    const details = descInput.value.trim();
    const userEmail = emailInput.value.trim();
    if (!details) {
      statusMsg.style.color = '#f43f5e';
      statusMsg.textContent = 'Please describe the bug or issue.';
      return;
    }
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';
    statusMsg.textContent = '';

    try {
      const res = await fetch('https://formsubmit.co/ajax/Paresh101p@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          _subject: `[Tools Maya] Bug Report: ${tool.name}`,
          _template: 'table',
          type: 'BUG / LAYOUT ISSUE REPORT',
          tool_name: tool.name,
          page_url: location.href,
          email: userEmail || 'Not provided',
          message: details
        })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      statusMsg.style.color = '#10b981';
      statusMsg.textContent = '✅ Bug report submit ho gaya! Thank you.';
      submitBtn.textContent = 'Submitted ✓';
      setTimeout(() => overlay.remove(), 1800);
    } catch {
      statusMsg.style.color = '#f43f5e';
      statusMsg.textContent = 'Could not send right now. Please try again.';
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Bug Report';
    }
  };

  card.append(header, nameInput, descInput, emailInput, statusMsg, submitBtn);
  overlay.appendChild(card);
  overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
  document.body.appendChild(overlay);
}

function renderRelatedTools(current) {
  const others = catalog.tools.filter((t) => isToolVisible(t) && t.slug !== current.slug);
  const sameCat = others.filter((t) => t.category === current.category);
  const diffCat = others.filter((t) => t.category !== current.category);
  const picks = [...sameCat, ...diffCat].slice(0, 4);

  const grid = el('related-tools-grid');
  grid.innerHTML = '';
  const loggedIssues = JSON.parse(localStorage.getItem('toolsmaya_issues') || '[]');
  const issueSlugs = new Set(loggedIssues.map((i) => i.slug));
  picks.forEach((t) => {
    grid.appendChild(createToolCard(t, issueSlugs));
  });
}

function showDirectory(push = true) {
  const cameFromTool = Boolean(activeToolSlug);
  if (push && window.location.search) {
    if (toolHistoryDepth > 0) {
      history.go(-toolHistoryDepth);
      return;
    }
    history.replaceState({}, '', window.location.pathname);
  }
  toolHistoryDepth = 0;
  activeToolSlug = null;
  viewCategories = false;
  activeCategory = 'All';
  activeSort = 'popular';
  currentPage = 1;
  resetMeta();
  if (cameFromTool) trackPageView(DEFAULT_TITLE, '/');
  el('tool-view').classList.add('hidden');
  el('directory-view').classList.remove('hidden');
}

init();

// Backward-compatible alias for older tools referencing KiloShare
if (typeof window !== 'undefined' && window.MayaShare && !window.KiloShare) {
  window.KiloShare = window.MayaShare;
}

// Load shared Free AI Key Bar across all pages
if (!window.ToolsMayaAI && !document.querySelector('script[src*="ai-provider.js"]')) { const s = document.createElement('script'); s.src = '/ai-provider.js'; s.defer = true; document.head.appendChild(s); }

