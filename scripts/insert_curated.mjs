/*
 * Insert generated curated entries into scripts/seo_content.mjs inside TOOL_CONTENT.
 * Reads curated_missing_output.mjs, parses entries, re-serializes with JSON.stringify
 * for safe escaping, and inserts before the closing `};` of TOOL_CONTENT.
 */
import fs from 'fs';

const seoSrc = fs.readFileSync('scripts/seo_content.mjs', 'utf8');
const rawEntries = fs.readFileSync('curated_missing_output.mjs', 'utf8');

// Remove comment header
let cleanEntries = rawEntries.replace(/\/\*[\s\S]*?\*\/\n/, '');

// Split into individual entry blocks
const entryBlocks = cleanEntries.split(/\n(?=  '[a-z0-9-]+': \{)/).filter(Boolean);
console.log('Parsed entry blocks:', entryBlocks.length);

function extractStringArray(block, fieldName) {
  const match = block.match(new RegExp(fieldName + ':\\s*\\[([\\s\\S]*?)\\]', 'm'));
  if (!match) return [];
  const inner = match[1];
  const items = [];
  const itemRegex = /'((?:[^'\\]|\\.)*)'/g;
  let m;
  while ((m = itemRegex.exec(inner)) !== null) {
    items.push(m[1]);
  }
  return items;
}

function extractPairArray(block, fieldName) {
  const match = block.match(new RegExp(fieldName + ':\\s*\\[([\\s\\S]*?)\\]', 'm'));
  if (!match) return [];
  const inner = match[1];
  const pairs = [];
  const pairRegex = /\['((?:[^'\\]|\\.)*)',\s*'((?:[^'\\]|\\.)*)'\]/g;
  let m;
  while ((m = pairRegex.exec(inner)) !== null) {
    pairs.push([m[1], m[2]]);
  }
  return pairs;
}

const parsed = entryBlocks.map(block => {
  const slugMatch = block.match(/^\s+'([a-z0-9-]+)'\s*:\s*\{/);
  const slug = slugMatch ? slugMatch[1] : 'unknown';
  const taglineMatch = block.match(/tagline:\s*'((?:[^'\\]|\\.)*)'/);
  const tagline = taglineMatch ? taglineMatch[1] : '';

  return {
    slug,
    tagline,
    intro: extractStringArray(block, 'intro'),
    features: extractPairArray(block, 'features'),
    steps: extractStringArray(block, 'steps'),
    faqs: extractPairArray(block, 'faqs'),
  };
});

function jsStr(s) {
  return JSON.stringify(String(s));
}

const formatted = parsed.map(p => {
  const lines = [];
  lines.push(`  '${p.slug}': {`);
  lines.push(`    tagline: ${jsStr(p.tagline)},`);
  lines.push(`    intro: [`);
  lines.push(p.intro.map(s => '      ' + jsStr(s)).join(',\n'));
  lines.push(`    ],`);
  lines.push(`    features: [`);
  lines.push(p.features.map(([h, t]) => '      [' + jsStr(h) + ', ' + jsStr(t) + ']').join(',\n'));
  lines.push(`    ],`);
  lines.push(`    steps: [`);
  lines.push(p.steps.map(s => '      ' + jsStr(s)).join(',\n'));
  lines.push(`    ],`);
  lines.push(`    faqs: [`);
  lines.push(p.faqs.map(([q, a]) => '      [' + jsStr(q) + ', ' + jsStr(a) + ']').join(',\n'));
  lines.push(`    ]`);
  lines.push(`  }`);
  return lines.join('\n');
}).join(',\n');

// Insert before closing `};` of TOOL_CONTENT
const lastEntryEnd = '  },\n};';
const idx = seoSrc.lastIndexOf(lastEntryEnd);
if (idx === -1) {
  console.error('Pattern "  },\n};" not found in seo_content.mjs');
  process.exit(1);
}

// Keep everything from `};` onwards (includes CORE_PAGES export etc.)
const after = seoSrc.slice(idx + '  },\n'.length);
const before = seoSrc.slice(0, idx + '  },\n'.length);
// Last entry needs trailing comma before closing `};`
const formattedWithComma = formatted.replace(/\n  }$/, '\n  },');
const result = before + formattedWithComma + '\n' + after;

fs.writeFileSync('scripts/seo_content.mjs', result, 'utf8');
console.log('Inserted entries:', parsed.length);
console.log('Written to scripts/seo_content.mjs');
