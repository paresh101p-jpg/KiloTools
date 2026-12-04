#!/usr/bin/env node
import { execSync } from 'node:child_process';
import fs from 'node:fs';

function run(cmd) {
  try {
    return execSync(cmd, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  } catch (e) {
    return (e.stdout || '') + (e.stderr || '') || e.message;
  }
}

const audit = run('node scripts/audit_site.mjs');
const seo = run('node scripts/verify_seo.mjs');
let betaInfo = 'none';
try {
  const s = JSON.parse(fs.readFileSync('tool-status.json', 'utf8'));
  const keys = Object.keys(s.tools || {});
  betaInfo = `${s.count ?? keys.length} (${keys.join(', ') || 'none'})`;
} catch {}

console.log('=== AUDIT ===\n' + audit);
console.log('=== SEO ===\n' + seo);
console.log('=== BETA ===\n' + betaInfo);
