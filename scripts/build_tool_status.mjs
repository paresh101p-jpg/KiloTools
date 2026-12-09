#!/usr/bin/env node
/**
 * Build tool-status.json — the single shared source of truth for Beta tools.
 *
 * A tool is Beta when:
 *   - its tools_catalog.json status is not "live", or
 *   - .github/bug_tracker.json still has an open bug for its file/slug.
 *
 * The website reads this file to show the Beta badge, and the Tools Maya skill
 * reads it so suggestion popups can label the same tools as BETA.
 *
 * Usage: node scripts/build_tool_status.mjs
 */
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const SEVERITY_RANK = { critical: 4, high: 3, medium: 2, low: 1 };

export function buildToolStatus(root = process.cwd()) {
  const catalogPath = path.join(root, 'tools_catalog.json');
  const trackerPath = path.join(root, '.github', 'bug_tracker.json');
  const outPath = path.join(root, 'tool-status.json');

  const catalog = fs.existsSync(catalogPath)
    ? JSON.parse(fs.readFileSync(catalogPath, 'utf8'))
    : { tools: [] };
  const tracker = fs.existsSync(trackerPath)
    ? JSON.parse(fs.readFileSync(trackerPath, 'utf8'))
    : { bugs: [] };

  const openBugs = (tracker.bugs || []).filter((b) => b.status !== 'fixed');
  const bySlug = new Map();
  for (const bug of openBugs) {
    const file = (bug.file || '').replace(/\\/g, '/');
    const match = file.match(/^tools\/([^/]+)\.js$/);
    if (!match) continue;
    const slug = match[1];
    if (!bySlug.has(slug)) bySlug.set(slug, []);
    bySlug.get(slug).push({
      type: bug.type || 'tool',
      severity: bug.severity || 'medium',
      title: bug.title || 'Reported issue',
      rule: bug.rule || ''
    });
  }

  const tools = {};
  for (const tool of catalog.tools || []) {
    // Pending tools are not public yet, so they are not Beta either.
    if (tool.status === 'pending') continue;
    const bugs = bySlug.get(tool.slug) || [];
    const notLive = tool.status !== 'live';
    if (!notLive && bugs.length === 0) continue;
    bugs.sort((a, b) => (SEVERITY_RANK[b.severity] || 0) - (SEVERITY_RANK[a.severity] || 0));
    tools[tool.slug] = {
      name: tool.name,
      category: tool.category,
      status: tool.status,
      beta: true,
      reason: notLive ? `Status: ${tool.status}` : `${bugs.length} open issue(s)`,
      issues: bugs.map((b) => `${b.severity.toUpperCase()}: ${b.title}`).slice(0, 3)
    };
  }

  const payload = {
    generatedAt: new Date().toISOString(),
    count: Object.keys(tools).length,
    tools
  };
  fs.writeFileSync(outPath, `${JSON.stringify(payload, null, 2)}\n`);
  return payload;
}

const isCli = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isCli) {
  const status = buildToolStatus();
  console.log(`tool-status.json: ${status.count} Beta tool(s)`);
  for (const [slug, info] of Object.entries(status.tools)) {
    console.log(`- BETA ${slug}: ${info.reason}`);
  }
}
