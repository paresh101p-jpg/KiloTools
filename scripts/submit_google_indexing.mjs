#!/usr/bin/env node
/*
 * Submit all sitemap URLs to Google Indexing API.
 * Requires GOOGLE_SERVICE_ACCOUNT_JSON env var with service account key JSON.
 * Free tier: ~200 URLs/day per project (no cost).
 */
import fs from 'fs';
import { google } from 'googleapis';

const SITE = 'https://kilotools.krishnavibez.in';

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
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);

console.log(`Submitting ${urls.length} URL(s) to Google Indexing API…`);

let submitted = 0;
let failed = 0;

(async () => {
  for (const url of urls) {
    try {
      await indexing.urlNotifications.publish({
        requestBody: { url, type: 'URL_UPDATED' }
      });
      console.log('Google: submitted', url);
      submitted++;
    } catch (e) {
      console.warn('Google: failed for', url, e.message);
      failed++;
    }
  }
  console.log(`Done: ${submitted} submitted, ${failed} failed.`);
})();
