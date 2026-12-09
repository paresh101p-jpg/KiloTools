/*
 * GitHub Feature Monitor for Tools Maya
 * - Checks GitHub commits hourly for new features per tool
 * - FIFO order: oldest tool checked first
 * - Feature fingerprint: skips already-known features (no duplicate builds)
 * - Only suggests if a NEW feature is actually found
 * - Token-efficient: max 10 tools per run, stops early if nothing new
 */

const fs = require('fs');
const { execSync } = require('child_process');

const ROOT = process.cwd();
const CATALOG = `${ROOT}/tools_catalog.json`;
const STATE_FILE = `${ROOT}/scripts/feature-state.json`;
const MAX_TOOLS_PER_RUN = 10;

// Feature-related keywords in commit messages
const FEATURE_KEYWORDS = [
  'feat', 'feature', 'add', 'new', 'enhance', 'implement', 'support',
  'कैलकुलेटर', 'नया', 'फीचर', 'जोड़ा'
];

function loadCatalog() {
  return JSON.parse(fs.readFileSync(CATALOG, 'utf8')).tools;
}

function loadState() {
  if (!fs.existsSync(STATE_FILE)) return {};
  return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
}

function saveState(state) {
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
}

function getLastCommitForTool(toolSlug) {
  try {
    const out = execSync(
      `git log --format=%H -1 -- tools/${toolSlug}.js`,
      { encoding: 'utf8', cwd: ROOT }
    ).trim();
    return out || null;
  } catch (e) {
    return null;
  }
}

function getCommitsSince(toolSlug, sinceSha) {
  try {
    const range = sinceSha ? `${sinceSha}..HEAD` : 'HEAD';
    const out = execSync(
      `git log --oneline ${range} -- tools/${toolSlug}.js`,
      { encoding: 'utf8', cwd: ROOT }
    ).trim();
    return out ? out.split('\n') : [];
  } catch (e) {
    return [];
  }
}

function isFeatureCommit(message) {
  const lower = message.toLowerCase();
  return FEATURE_KEYWORDS.some(k => lower.includes(k.toLowerCase()));
}

function extractFeatureName(message) {
  // Take first 60 chars of commit message as feature hint
  return message.split(' ').slice(1, 6).join(' ').trim();
}

function main() {
  const tools = loadCatalog();
  const state = loadState();

  // Sort FIFO: oldest created tool first (use id or updatedAt as proxy)
  const sorted = [...tools].sort((a, b) => (a.id || 0) - (b.id || 0));

  const newFeatures = [];
  let checked = 0;

  for (const tool of sorted) {
    if (checked >= MAX_TOOLS_PER_RUN) break;
    if (tool.status !== 'live') continue;

    checked++;
    const slug = tool.slug;
    const lastCommit = getLastCommitForTool(slug);
    const prevState = state[slug] || { lastCheckedCommit: null, knownFeatures: [] };

    const commits = getCommitsSince(slug, prevState.lastCheckedCommit);
    let foundNew = false;

    for (const commit of commits) {
      const msg = commit.trim();
      if (!msg) continue;
      if (isFeatureCommit(msg)) {
        const featureHint = extractFeatureName(msg);
        // Dedup: skip if already known
        if (!prevState.knownFeatures.includes(featureHint)) {
          newFeatures.push({
            tool: tool.name,
            slug,
            feature: featureHint,
            commit: msg
          });
          prevState.knownFeatures.push(featureHint);
          foundNew = true;
        }
      }
    }

    // Update state even if no new feature (so we don't re-check old commits)
    if (lastCommit) {
      prevState.lastCheckedCommit = lastCommit;
    }
    state[slug] = prevState;
  }

  saveState(state);

  // Output result for the skill to read
  const result = {
    checkedCount: checked,
    newFeatures,
    timestamp: new Date().toISOString()
  };
  console.log(JSON.stringify(result, null, 2));
  return result;
}

main();
