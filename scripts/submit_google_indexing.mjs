#!/usr/bin/env node
/*
 * Submit only NEW sitemap URLs to Google Indexing API.
 * Tracks previously submitted URLs in scripts/submitted-urls.json so
 * only actually-new URLs are submitted (saves daily quota).
 *
 * Requires GOOGLE_SERVICE_ACCOUNT_JSON env var with service account key JSON.
 * Free tier: ~200 URLs/day per project (no cost).
 */
import fs from 'fs';
import path from 'path';
import { google } from 'googleapis';

const SITE = 'https://kilotools.krishnavibez.in';
const SUBMITTED_FILE = 'scripts/submitted-urls.json';

const saJson = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
if (!saJson) {
  console.warn('GOOGLE_SERVICE_ACCOUNT_JSON not set — skipping Google Indexing API submission.');
  process.exit(0);
}

// Write service account key to a temp file
const tmpFile = '/tmp/gcp-sa-kilotools.json';
fs.writeFileSync(tmpFile, saJson, { mode: 0o600 });

const auth = new google.auth.GoogleAuth({
  keyFile: tmpFile,
  scopes: ['https://www.googleapis.com/auth/indexing']
});

const indexing = google.indexing({ version: 'v3', auth });

const sitemap = fs.readFileSync('sitemap.xml', 'utf8');
const currentUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);

// Load previously submitted URLs
let submittedUrls = new Set();
if (fs.existsSync(SUBMITTED_FILE)) {
  try {
    const data = JSON.parse(fs.readFileSync(SUBMITTED_FILE, 'utf8'));
    submittedUrls = new Set(data.urls || []);
  } catch {
    submittedUrls = new Set();
  }
}

// Find only new URLs
const newUrls = currentUrls.filter(url => !submittedUrls.has(url));

console.log(`Sitemap has ${currentUrls.length} URLs, ${newUrls.length} are new.`);

if (newUrls.length === 0) {
  console.log('No new URLs to submit.');
  process.exit(0);
}

let submitted = 0;
let failed = 0;

(async () => {
  for (const url of newUrls) {
    try {
      await indexing.urlNotifications.publish({
        requestBody: { url, type: 'URL_UPDATED' }
      });
      console.log('Google: submitted', url);
      submittedUrls.add(url);
      submitted++;
    } catch (e) {
      console.warn('Google: failed for', url, e.message);
      failed++;
    }
  }

  // Save updated submitted URLs so next run knows what was already done
  fs.writeFileSync(SUBMITTED_FILE, JSON.stringify({
    urls: [...submittedUrls],
    lastUpdated: new Date().toISOString()
  }, null, 2));

  console.log(`Done: ${submitted} submitted, ${failed} failed. Total tracked: ${submittedUrls.size}.`);
})();
