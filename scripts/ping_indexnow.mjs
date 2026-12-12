#!/usr/bin/env node
/*
 * Submit every URL in sitemap.xml to IndexNow.
 *
 * IndexNow is the instant-indexing protocol used by Bing, Yandex, Seznam and
 * Naver: one POST reaches all of them. Google does not support IndexNow, so it
 * picks pages up from sitemap.xml (already declared in robots.txt).
 *
 * Deploy first, then run:
 *   node scripts/ping_indexnow.mjs
 *   node scripts/ping_indexnow.mjs https://toolsmaya.com/blog/new.html
 */
import fs from 'fs';

const SITE = 'https://toolsmaya.com';
const HOST = 'toolsmaya.com';
const KEY = '8f3c1d7a9b2e4f6c8a1d3e5b7c9f0a2d';
const KEY_FILE = `${KEY}.txt`;

const STATE_FILE = 'scripts/indexnow-submitted.json';
const forceAll = process.argv.includes('--all');
const fromArgs = process.argv.slice(2).filter((a) => a.startsWith('http'));

// Parse <url> blocks with <loc> and optional <lastmod> from sitemap.xml
const sitemapXml = fs.readFileSync('sitemap.xml', 'utf8');
const sitemapEntries = [...sitemapXml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => {
  const block = m[1];
  const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1];
  const lastmod = block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1] || '';
  return { loc, lastmod };
}).filter((e) => e.loc);

let prevState = {};
if (fs.existsSync(STATE_FILE)) {
  try {
    prevState = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
  } catch {
    prevState = {};
  }
}

let urlList;
if (fromArgs.length > 0) {
  urlList = [...new Set(fromArgs)];
} else if (forceAll) {
  urlList = sitemapEntries.map((e) => e.loc);
} else {
  urlList = sitemapEntries
    .filter((e) => prevState[e.loc] !== (e.lastmod || '1'))
    .map((e) => e.loc);
}

if (!fs.existsSync(KEY_FILE)) {
  console.error(`Missing key file ${KEY_FILE}. Run: node scripts/build_seo.mjs`);
  process.exit(1);
}

if (urlList.length === 0) {
  console.log('IndexNow: No new or updated URLs to submit.');
  process.exit(0);
}

console.log(`Submitting ${urlList.length} new/updated URL(s) to IndexNow…`);
const BATCH_SIZE = 10000;
let allOk = true;
for (let i = 0; i < urlList.length; i += BATCH_SIZE) {
  const batch = urlList.slice(i, i + BATCH_SIZE);
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: `${SITE}/${KEY_FILE}`,
      urlList: batch
    })
  });

  const text = await res.text();
  // 200 = accepted, 202 = accepted (key validation pending)
  if (res.ok) {
    console.log(`IndexNow batch ${Math.floor(i / BATCH_SIZE) + 1} accepted (HTTP ${res.status}).`);
  } else {
    console.error(`IndexNow rejected (HTTP ${res.status}): ${text.slice(0, 300)}`);
    allOk = false;
    process.exitCode = 1;
  }
}

if (allOk) {
  for (const e of sitemapEntries) {
    if (urlList.includes(e.loc)) {
      prevState[e.loc] = e.lastmod || '1';
    }
  }
  fs.writeFileSync(STATE_FILE, JSON.stringify(prevState, null, 2));
  console.log(`Saved ${Object.keys(prevState).length} tracked URL(s) to ${STATE_FILE}.`);
}
