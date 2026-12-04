#!/usr/bin/env node
/**
 * Hourly GitHub Actions script:
 * Picks the oldest-updated tool from tools_catalog.json, uses Gemini API with
 * Google Search grounding to find ALL missing high-value competitor features,
 * and saves them to scripts/pending-upgrades.json so /kilotools shows them
 * in the startup popup (and never duplicates already-pending tools).
 */
import fs from 'fs';
import { google } from 'googleapis';

const API_KEY = process.env.GEMINI_API_KEY;
if (!API_KEY) {
  console.log('GEMINI_API_KEY not set — skipping competitor feature discovery.');
  process.exit(0);
}

const CATALOG_FILE = 'tools_catalog.json';
const PENDING_FILE = 'scripts/pending-upgrades.json';
const SITE_URL = 'https://kilotools.krishnavibez.in/';

async function getRealTrafficMap() {
  const map = {};
  const saJson = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (!saJson) return map;
  try {
    const tmpFile = '/tmp/gcp-sa-gsc.json';
    fs.writeFileSync(tmpFile, saJson, { mode: 0o600 });
    const auth = new google.auth.GoogleAuth({
      keyFile: tmpFile,
      scopes: ['https://www.googleapis.com/auth/webmasters.readonly']
    });
    const sc = google.searchconsole({ version: 'v1', auth });
    const end = new Date().toISOString().slice(0, 10);
    const start = new Date(Date.now() - 28 * 86400000).toISOString().slice(0, 10);
    const res = await sc.searchanalytics.query({
      siteUrl: SITE_URL,
      requestBody: { startDate: start, endDate: end, dimensions: ['page'], rowLimit: 1000 }
    });
    for (const row of res.data.rows || []) {
      const page = row.keys?.[0] || '';
      const m = page.match(/[?&]tool=([a-z0-9-]+)|\/blog\/([a-z0-9-]+)/i);
      const slug = m?.[1] || m?.[2];
      if (!slug) continue;
      if (!map[slug]) map[slug] = { clicks: 0, impressions: 0 };
      map[slug].clicks += row.clicks || 0;
      map[slug].impressions += row.impressions || 0;
    }
    console.log(`Loaded GSC real traffic for ${Object.keys(map).length} tool(s).`);
  } catch (e) {
    console.warn('GSC traffic fetch skipped:', e.message);
  }
  return map;
}

const trafficMap = await getRealTrafficMap();
const catalog = JSON.parse(fs.readFileSync(CATALOG_FILE, 'utf8'));
const tools = (catalog.tools || []).slice().sort((a, b) => {
  const ta = trafficMap[a.slug] || { clicks: 0, impressions: 0 };
  const tb = trafficMap[b.slug] || { clicks: 0, impressions: 0 };
  if (tb.clicks !== ta.clicks) return tb.clicks - ta.clicks;
  if (tb.impressions !== ta.impressions) return tb.impressions - ta.impressions;
  return (a.updatedAt || '1970-01-01').localeCompare(b.updatedAt || '1970-01-01');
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
      contents: [{ parts: [{ text: prompt }] }]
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
