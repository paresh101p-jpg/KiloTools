#!/usr/bin/env node
import fs from 'node:fs';

const q = (process.argv[2] || '').toLowerCase().trim();
if (!q) {
  console.error('Usage: node scripts/check_dup.mjs "<keyword>"');
  process.exit(1);
}

const catalog = JSON.parse(fs.readFileSync('tools_catalog.json', 'utf8'));
const list = Array.isArray(catalog) ? catalog : (catalog.tools || []);
const matches = list.filter(t =>
  (t.slug && t.slug.toLowerCase().includes(q)) ||
  (t.name && t.name.toLowerCase().includes(q)) ||
  (t.title && t.title.toLowerCase().includes(q))
);

console.log(`Total tools: ${list.length} | Matches for "${q}": ${matches.length}`);
for (const m of matches) {
  console.log(`- ${m.slug}: ${m.name || m.title}`);
}
