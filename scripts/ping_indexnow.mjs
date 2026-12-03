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
 *   node scripts/ping_indexnow.mjs https://kilotools.krishnavibez.in/blog/new.html
 */
import fs from 'fs';

const SITE = 'https://kilotools.krishnavibez.in';
const HOST = 'kilotools.krishnavibez.in';
const KEY = '8f3c1d7a9b2e4f6c8a1d3e5b7c9f0a2d';
const KEY_FILE = `${KEY}.txt`;

const fromArgs = process.argv.slice(2).filter((a) => a.startsWith('http'));
const fromSitemap = [...fs.readFileSync('sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const urlList = [...new Set([...fromArgs, ...fromSitemap])];

if (!fs.existsSync(KEY_FILE)) {
  console.error(`Missing key file ${KEY_FILE}. Run: node scripts/build_seo.mjs`);
  process.exit(1);
}

console.log(`Submitting ${urlList.length} URL(s) to IndexNow…`);
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: HOST,
    key: KEY,
    keyLocation: `${SITE}/${KEY_FILE}`,
    urlList
  })
});

const text = await res.text();
// 200 = accepted, 202 = accepted (key validation pending)
if (res.ok) {
  console.log(`IndexNow accepted (HTTP ${res.status}). Bing, Yandex, Seznam and Naver will crawl shortly.`);
} else {
  console.error(`IndexNow rejected (HTTP ${res.status}): ${text.slice(0, 300)}`);
  process.exitCode = 1;
}
