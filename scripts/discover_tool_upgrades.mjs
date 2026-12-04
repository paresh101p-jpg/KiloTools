#!/usr/bin/env node
/**
 * Hourly GitHub Actions script:
 * Picks the oldest-updated tool from tools_catalog.json, uses Gemini API with
 * Google Search grounding to find ALL missing high-value competitor features,
 * and saves them to scripts/pending-upgrades.json so /kilotools shows them
 * in the startup popup (and never duplicates already-pending tools).
 */
import fs from 'fs';

const API_KEY = process.env.GEMINI_API_KEY;
if (!API_KEY) {
  console.log('GEMINI_API_KEY not set — skipping competitor feature discovery.');
  process.exit(0);
}

const CATALOG_FILE = 'tools_catalog.json';
const PENDING_FILE = 'scripts/pending-upgrades.json';

const catalog = JSON.parse(fs.readFileSync(CATALOG_FILE, 'utf8'));
const tools = (catalog.tools || []).slice().sort((a, b) => {
  const da = a.updatedAt || '1970-01-01';
  const db = b.updatedAt || '1970-01-01';
  return da.localeCompare(db);
});

let pendingData = { tools: [], checkedToday: {} };
if (fs.existsSync(PENDING_FILE)) {
  try {
    pendingData = JSON.parse(fs.readFileSync(PENDING_FILE, 'utf8'));
    if (!Array.isArray(pendingData.tools)) pendingData.tools = [];
    if (!pendingData.checkedToday || typeof pendingData.checkedToday !== 'object') pendingData.checkedToday = {};
  } catch {
    pendingData = { tools: [], checkedToday: {} };
  }
}

const today = new Date().toISOString().slice(0, 10);
// Prune old checkedToday entries
for (const k of Object.keys(pendingData.checkedToday)) {
  if (pendingData.checkedToday[k] !== today) delete pendingData.checkedToday[k];
}

const pendingSlugs = new Set(pendingData.tools.map(t => t.slug));

// Find oldest-updated tool not already pending and not already checked today
const target = tools.find(t => !pendingSlugs.has(t.slug) && pendingData.checkedToday[t.slug] !== today);

if (!target) {
  console.log('All tools either have pending upgrades or were already checked today.');
  fs.writeFileSync(PENDING_FILE, JSON.stringify(pendingData, null, 2));
  process.exit(0);
}

console.log(`Checking oldest tool: ${target.slug} (updatedAt: ${target.updatedAt || 'none'})`);

const existingFeatures = Array.isArray(target.features) && target.features.length
  ? target.features.join(', ')
  : (target.description || target.name);

const prompt = `You are a product & SEO analyst for KiloTools (100% client-side web utilities).
Tool: "${target.name}" (slug: ${target.slug}, category: ${target.category})
Current description/features: ${existingFeatures}

Search top competing websites for "${target.name}" and list ALL high-value, 100% client-side feasible features that competitors have but this tool is missing.
Return ONLY valid JSON in this exact format (no markdown, no explanation):
{"missingFeatures": ["Feature 1: short description", "Feature 2: short description"]}
If the tool already has all major competitor features, return:
{"missingFeatures": []}`;

const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${API_KEY}`;

try {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      tools: [{ google_search: {} }]
    })
  });

  if (!res.ok) {
    console.warn(`Gemini API error: ${res.status} ${await res.text()}`);
    fs.writeFileSync(PENDING_FILE, JSON.stringify(pendingData, null, 2));
    process.exit(0);
  }

  const data = await res.json();
  pendingData.checkedToday[target.slug] = today;
  const rawText = data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
  const jsonMatch = rawText.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    console.log('No JSON returned by Gemini.');
    fs.writeFileSync(PENDING_FILE, JSON.stringify(pendingData, null, 2));
    process.exit(0);
  }

  const parsed = JSON.parse(jsonMatch[0]);
  const missing = Array.isArray(parsed.missingFeatures) ? parsed.missingFeatures.filter(Boolean) : [];

  if (missing.length > 0) {
    pendingData.tools.push({
      slug: target.slug,
      name: target.name,
      category: target.category,
      updatedAt: target.updatedAt || null,
      missingFeatures: missing,
      discoveredAt: new Date().toISOString()
    });
    console.log(`Found ${missing.length} missing feature(s) for ${target.slug}:`, missing);
  } else {
    console.log(`No missing features found for ${target.slug}.`);
  }

  fs.writeFileSync(PENDING_FILE, JSON.stringify(pendingData, null, 2));
} catch (err) {
  console.warn('Discovery failed:', err.message);
  fs.writeFileSync(PENDING_FILE, JSON.stringify(pendingData, null, 2));
}
