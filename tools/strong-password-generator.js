/*
 * Strong Password, Passphrase & PIN Generator — 100% client-side.
 * Randomness comes from crypto.getRandomValues() with rejection sampling, so
 * every character and word is uniformly distributed (no modulo bias).
 * Entropy and crack-time numbers are shown so users can see WHY a password is
 * strong instead of trusting a vague label.
 */

const SETS = {
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lower: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.?/'
};

const AMBIGUOUS = /[0O1lI]/g;

const BASE_WORDS = [
  'amber', 'anchor', 'apricot', 'aurora', 'basil', 'beacon', 'birch', 'bison', 'blossom', 'breeze',
  'bronze', 'cactus', 'canyon', 'caramel', 'cedar', 'cello', 'cherry', 'cinder', 'citrus', 'clover',
  'cobalt', 'comet', 'copper', 'coral', 'cosmos', 'cotton', 'crimson', 'crystal', 'cypress', 'dahlia',
  'daisy', 'dawn', 'delta', 'denim', 'dolphin', 'dragon', 'dune', 'eagle', 'ember', 'emerald',
  'falcon', 'fennel', 'fern', 'fjord', 'flint', 'forest', 'fossil', 'fox', 'frost', 'galaxy',
  'garden', 'ginger', 'glacier', 'glade', 'granite', 'grape', 'grove', 'harbor', 'hazel', 'heron',
  'hickory', 'honey', 'horizon', 'indigo', 'iris', 'island', 'ivory', 'jade', 'jasmine', 'jasper',
  'jungle', 'juniper', 'kestrel', 'kite', 'koala', 'lagoon', 'lantern', 'larch', 'lava', 'lemon',
  'lilac', 'linen', 'lobster', 'lotus', 'lunar', 'lynx', 'magnet', 'mango', 'maple', 'marble',
  'meadow', 'mesa', 'meteor', 'mint', 'mist', 'moss', 'mustard', 'nebula', 'nectar', 'nickel',
  'night', 'north', 'nutmeg', 'oasis', 'ocean', 'olive', 'onyx', 'opal', 'orbit', 'orchid',
  'otter', 'panda', 'papaya', 'pebble', 'pepper', 'petal', 'pine', 'pixel', 'plum', 'polar',
  'poppy', 'prairie', 'prism', 'quartz', 'quill', 'rain', 'raven', 'reef', 'ridge', 'river',
  'robin', 'rosemary', 'ruby', 'rust', 'saffron', 'sage', 'salmon', 'sand', 'sapphire', 'scarlet',
  'shadow', 'silver', 'sky', 'slate', 'snow', 'solar', 'sparrow', 'spruce', 'star', 'steel',
  'stone', 'storm', 'summit', 'sunset', 'swift', 'teak', 'thistle', 'thunder', 'timber', 'topaz',
  'tulip', 'tundra', 'turmeric', 'valley', 'velvet', 'violet', 'walnut', 'willow', 'wind', 'winter',
  'wolf', 'wren', 'yarrow', 'zenith', 'zephyr', 'zinc'
];

// Everyday nouns and nature words, so phrases stay easy to picture and type.
const EXTRA_WORDS = [
  'acorn', 'alpine', 'antler', 'arrow', 'aspen', 'atlas', 'autumn', 'badge', 'bamboo', 'banner',
  'barley', 'basin', 'bay', 'bead', 'beam', 'bean', 'bear', 'beaver', 'beetle', 'bell',
  'berry', 'biscuit', 'blade', 'blanket', 'bloom', 'bluebell', 'boat', 'bolt', 'bonfire', 'bottle',
  'boulder', 'bouquet', 'bowl', 'box', 'bramble', 'branch', 'brass', 'bread', 'brick', 'bridge',
  'brook', 'broom', 'brush', 'bubble', 'bucket', 'bulb', 'bunny', 'burrow', 'butter', 'button',
  'cabin', 'cable', 'camel', 'candle', 'canoe', 'canvas', 'cape', 'carrot', 'castle', 'cave',
  'chalk', 'charm', 'cheese', 'chest', 'chili', 'chimney', 'chip', 'chocolate', 'choir', 'circus',
  'clay', 'cliff', 'cloak', 'clock', 'cloud', 'clown', 'coal', 'coast', 'cobra', 'cocoa',
  'coffee', 'coin', 'compass', 'cookie', 'cork', 'corn', 'cottage', 'couch', 'cougar', 'crab',
  'cradle', 'crane', 'crate', 'crayon', 'cream', 'creek', 'crest', 'cricket', 'crown', 'cube',
  'cup', 'curtain', 'cushion', 'dagger', 'dancer', 'dandelion', 'dart', 'deer', 'desk', 'dew',
  'diamond', 'diary', 'dice', 'dish', 'dock', 'doctor', 'dog', 'doll', 'dollar', 'donkey',
  'door', 'dove', 'drum', 'duck', 'dusk', 'dust', 'earth', 'easel', 'echo', 'egg',
  'elk', 'elm', 'engine', 'envelope', 'eraser', 'feather', 'fence', 'ferry', 'fiddle', 'field',
  'fig', 'finch', 'fire', 'fish', 'flag', 'flame', 'flannel', 'flax', 'fleet', 'flute',
  'foam', 'fog', 'fork', 'fountain', 'frame', 'frog', 'fruit', 'fur', 'gable', 'gander',
  'gate', 'gecko', 'gem', 'giant', 'gift', 'giraffe', 'glass', 'globe', 'glove', 'goat',
  'gold', 'goose', 'gorilla', 'gown', 'grain', 'grass', 'gravel', 'green', 'grill', 'guitar',
  'gull', 'gum', 'gust', 'hammer', 'hamster', 'hand', 'harp', 'hat', 'hawk', 'hay',
  'heart', 'hedge', 'hen', 'hill', 'hinge', 'hive', 'hoof', 'hook', 'hoop', 'horse',
  'hose', 'hotel', 'house', 'hut', 'ice', 'ink', 'iron', 'ivy', 'jam', 'jar',
  'jeans', 'jelly', 'jewel', 'jigsaw', 'jug', 'juice', 'kettle', 'key', 'kid', 'king',
  'kiwi', 'knee', 'knife', 'knight', 'knot', 'lace', 'ladder', 'ladybug', 'lake', 'lamb',
  'lamp', 'land', 'leaf', 'ledge', 'leek', 'leg', 'lens', 'leopard', 'lettuce', 'lid',
  'light', 'lily', 'lime', 'lion', 'lip', 'lizard', 'llama', 'lock', 'log', 'lorry',
  'mail', 'mane', 'mantle', 'mask', 'mast', 'mat', 'melon', 'milk', 'mill', 'mitten',
  'mole', 'monkey', 'moon', 'moose', 'mop', 'moth', 'motor', 'mountain', 'mouse', 'mouth',
  'mud', 'mug', 'mule', 'mushroom', 'nail', 'napkin', 'necklace', 'needle', 'nest', 'net',
  'nettle', 'noodle', 'nose', 'note', 'nurse', 'oak', 'oar', 'oat', 'onion', 'orange',
  'orb', 'ostrich', 'oven', 'owl', 'ox', 'oyster', 'paddle', 'page', 'pail', 'paint',
  'palm', 'pancake', 'pane', 'pansy', 'panther', 'parcel', 'park', 'parrot', 'pasta', 'path',
  'peach', 'peanut', 'pear', 'pelican', 'pen', 'pencil', 'penny', 'perch', 'piano', 'pickle',
  'pie', 'pig', 'pigeon', 'pile', 'pillow', 'pilot', 'pin', 'pipe', 'pistachio', 'pit',
  'pizza', 'plank', 'plant', 'plate', 'pocket', 'pod', 'pole', 'pond', 'pony', 'pool',
  'popcorn', 'post', 'pot', 'potato', 'powder', 'prawn', 'pretzel', 'prince', 'prize', 'pudding',
  'puffin', 'pumpkin', 'puppy', 'purse', 'puzzle', 'quail', 'quiche', 'quilt', 'rabbit', 'raccoon',
  'racket', 'radio', 'radish', 'raft', 'rail', 'rake', 'ram', 'ranch', 'rat', 'rattle',
  'razor', 'ribbon', 'rice', 'ring', 'ripple', 'road', 'roast', 'robe', 'rock', 'rocket',
  'roof', 'root', 'rope', 'rose', 'row', 'rug', 'ruler', 'sail', 'salad', 'sandal',
  'saucer', 'sausage', 'scale', 'scarf', 'school', 'scissors', 'scooter', 'screen', 'scroll', 'seal',
  'seed', 'shark', 'sheep', 'shelf', 'shell', 'shield', 'ship', 'shirt', 'shoe', 'shop',
  'shrimp', 'shrub', 'silk', 'singer', 'sink', 'skate', 'sketch', 'ski', 'skirt', 'skull',
  'sled', 'sleet', 'slipper', 'slope', 'slug', 'snail', 'snake', 'soap', 'sock', 'sofa',
  'soup', 'spade', 'spider', 'spoon', 'spring', 'sprout', 'square', 'squid', 'squirrel', 'stable',
  'stack', 'stair', 'stamp', 'steak', 'steam', 'stem', 'stick', 'sting', 'stool', 'stove',
  'straw', 'stream', 'string', 'submarine', 'sugar', 'suitcase', 'sun', 'swan', 'sweater', 'sword',
  'table', 'tail', 'tap', 'tape', 'tea', 'teacher', 'tent', 'tiger', 'toast', 'toe',
  'tomato', 'tongue', 'tool', 'tooth', 'torch', 'tortoise', 'tower', 'toy', 'train', 'trap',
  'tray', 'tree', 'triangle', 'trout', 'truck', 'trumpet', 'trunk', 'tub', 'turkey', 'turtle',
  'twig', 'umbrella', 'uncle', 'van', 'vase', 'veil', 'vine', 'violin', 'volcano', 'wagon',
  'waist', 'wall', 'wallet', 'wand', 'wasp', 'watch', 'watermelon', 'wave', 'wax', 'whale',
  'wheat', 'wheel', 'whisker', 'whistle', 'wig', 'window', 'wing', 'wire', 'wish', 'wood',
  'wool', 'worm', 'yacht', 'yarn', 'yawn', 'zebra', 'zipper', 'zoo'
];

const WORDS = [...BASE_WORDS, ...EXTRA_WORDS];

const MODES = [
  { id: 'password', label: 'Password' },
  { id: 'passphrase', label: 'Passphrase' },
  { id: 'pin', label: 'PIN' }
];

const sepOptions = [
  { v: '-', label: 'Dash ( - )' },
  { v: '.', label: 'Dot ( . )' },
  { v: '_', label: 'Underscore ( _ )' },
  { v: ' ', label: 'Space' },
  { v: '', label: 'None' }
];

const inputStyle =
  'width:100%;padding:10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

const randomInt = (max) => {
  if (max <= 0) return 0;
  if (max === 1) return 0;
  const limit = Math.floor(4294967296 / max) * max;
  const buf = new Uint32Array(1);
  let value = 0;
  do {
    crypto.getRandomValues(buf);
    value = buf[0];
  } while (value >= limit);
  return value % max;
};

const pick = (chars) => chars[randomInt(chars.length)];

const YEAR = 31557600;
const AGE_OF_UNIVERSE = 13.8e9;

// Formats a number of seconds into the largest readable unit.
const fmtNumber = (seconds) => {
  if (!Number.isFinite(seconds)) return 'practically forever';
  if (seconds < 1) return 'less than a second';
  if (seconds / YEAR >= AGE_OF_UNIVERSE) return 'longer than the age of the universe';

  const units = [
    { s: 1, one: 'second', many: 'seconds' },
    { s: 60, one: 'minute', many: 'minutes' },
    { s: 3600, one: 'hour', many: 'hours' },
    { s: 86400, one: 'day', many: 'days' },
    { s: 604800, one: 'week', many: 'weeks' },
    { s: 2629800, one: 'month', many: 'months' },
    { s: YEAR, one: 'year', many: 'years' },
    { s: YEAR * 1e3, one: 'thousand years', many: 'thousand years' },
    { s: YEAR * 1e6, one: 'million years', many: 'million years' },
    { s: YEAR * 1e9, one: 'billion years', many: 'billion years' }
  ];

  let unit = units[0];
  for (const u of units) if (seconds >= u.s) unit = u;

  const value = seconds / unit.s;
  const rounded = value >= 10 ? Math.round(value) : Number(value.toFixed(1));
  const label = rounded === 1 ? unit.one : unit.many;
  return `${rounded.toLocaleString('en-US')} ${label}`;
};

// 10^10 guesses/second ≈ a modern GPU cracking fast hashes offline.
const crackTime = (bits) => {
  const guesses = Math.pow(2, Math.min(bits, 1024)) / 2;
  return fmtNumber(guesses / 1e10);
};

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <div style="display:flex;flex-wrap:wrap;gap:8px;min-width:0;">
        ${MODES.map(
          (m) =>
            `<button type="button" class="cat-tab ${m.id === 'password' ? 'active' : ''}" data-mode="${m.id}">${m.label}</button>`
        ).join('')}
      </div>

      <div style="display:grid;gap:10px;min-width:0;">
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:stretch;min-width:0;">
          <output id="pw-out" style="flex:1 1 220px;min-width:0;display:flex;align-items:center;padding:14px 12px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:1.15rem;line-height:1.45;overflow-wrap:anywhere;word-break:break-all;min-height:52px;box-sizing:border-box;"></output>
          <button id="pw-copy" class="btn-primary" type="button" style="flex:0 0 auto;">Copy</button>
          <button id="pw-share" class="btn-ghost" type="button" style="flex:0 0 auto;">Share</button>
          <button id="pw-print" class="btn-ghost" type="button" style="flex:0 0 auto;">Print</button>
          <button id="pw-gen" class="btn-ghost" type="button" style="flex:0 0 auto;">Regenerate</button>
        </div>

        <div style="display:grid;gap:6px;min-width:0;">
          <div style="display:flex;justify-content:space-between;gap:10px;font-size:0.8rem;color:var(--muted);flex-wrap:wrap;">
            <span id="pw-strength-label">Strength</span>
            <span id="pw-entropy"></span>
          </div>
          <div style="height:8px;border-radius:999px;background:rgba(127,127,127,0.18);overflow:hidden;min-width:0;">
            <div id="pw-bar" style="height:100%;width:0%;border-radius:999px;background:#ef4444;transition:width 0.25s ease;"></div>
          </div>
          <small id="pw-crack" style="font-size:0.78rem;color:var(--muted);"></small>
        </div>
      </div>

      <div id="pw-settings" style="display:grid;gap:14px;min-width:0;">

        <div id="pw-pass-settings" style="display:grid;gap:12px;min-width:0;">
          <label style="font-size:0.85rem;">Length: <strong id="pw-len-val">16</strong> characters
            <input id="pw-len" type="range" min="8" max="128" step="1" value="16" style="width:100%;margin-top:6px;" />
          </label>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;font-size:0.85rem;min-width:0;">
            <label style="display:flex;gap:8px;align-items:center;"><input id="pw-upper" type="checkbox" checked /> Uppercase (A-Z)</label>
            <label style="display:flex;gap:8px;align-items:center;"><input id="pw-lower" type="checkbox" checked /> Lowercase (a-z)</label>
            <label style="display:flex;gap:8px;align-items:center;"><input id="pw-num" type="checkbox" checked /> Numbers (0-9)</label>
            <label style="display:flex;gap:8px;align-items:center;"><input id="pw-sym" type="checkbox" checked /> Symbols (!@#$)</label>
            <label style="display:flex;gap:8px;align-items:center;"><input id="pw-ambig" type="checkbox" /> Exclude look-alikes (0O1lI)</label>
            <label style="display:flex;gap:8px;align-items:center;"><input id="pw-once" type="checkbox" /> Every box at least once</label>
          </div>
        </div>

        <div id="pw-phrase-settings" class="hidden" style="display:grid;gap:12px;min-width:0;">
          <label style="font-size:0.85rem;">Words: <strong id="pw-words-val">6</strong>
            <input id="pw-words" type="range" min="3" max="12" step="1" value="6" style="width:100%;margin-top:6px;" />
          </label>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;min-width:0;">
            <label style="font-size:0.85rem;">Separator
              <select id="pw-sep" style="${inputStyle}">
                ${sepOptions.map((o) => `<option value="${o.v}">${o.label}</option>`).join('')}
              </select>
            </label>
            <label style="display:flex;gap:8px;align-items:center;font-size:0.85rem;margin-top:22px;"><input id="pw-cap" type="checkbox" checked /> Capitalize words</label>
            <label style="display:flex;gap:8px;align-items:center;font-size:0.85rem;margin-top:22px;"><input id="pw-phrase-num" type="checkbox" checked /> Add a number</label>
          </div>
          <small style="font-size:0.75rem;color:var(--muted);">${WORDS.length} common words — easy to remember, hard to crack.</small>
        </div>

        <div id="pw-pin-settings" class="hidden" style="display:grid;gap:12px;min-width:0;">
          <label style="font-size:0.85rem;">Digits: <strong id="pw-pin-val">6</strong>
            <input id="pw-pin-len" type="range" min="4" max="12" step="1" value="6" style="width:100%;margin-top:6px;" />
          </label>
          <small style="font-size:0.75rem;color:var(--muted);">PINs are only for device locks. A 6-digit PIN has ~20 bits of entropy — never use one for an online account.</small>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;min-width:0;">
          <label style="font-size:0.85rem;">How many?
            <select id="pw-count" style="${inputStyle}">
              <option value="1">1 password</option>
              <option value="5">5 at once</option>
              <option value="10">10 at once</option>
              <option value="25">25 at once</option>
              <option value="50">50 at once</option>
            </select>
          </label>
        </div>
      </div>

      <div id="pw-bulk-wrap" class="hidden" style="display:grid;gap:8px;min-width:0;">
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
          <strong style="font-size:0.9rem;">Batch list</strong>
          <button id="pw-copy-all" class="btn-ghost btn-sm" type="button">Copy all</button>
          <button id="pw-download" class="btn-ghost btn-sm" type="button">Download .txt</button>
        </div>
        <ol id="pw-bulk-list" style="display:grid;gap:6px;margin:0;padding:0;list-style:none;min-width:0;"></ol>
      </div>

      <div id="pw-history-wrap" class="hidden" style="display:grid;gap:6px;min-width:0;">
        <strong style="font-size:0.85rem;">Recently generated (this tab only)</strong>
        <div id="pw-history" style="display:flex;flex-wrap:wrap;gap:6px;min-width:0;"></div>
        <small style="font-size:0.74rem;color:var(--muted);">Nothing is saved to a server, a cookie or localStorage.</small>
      </div>

      <p id="pw-status" role="status" style="font-size:0.8rem;min-height:1.1em;margin:0;color:var(--muted);"></p>

      <div style="display:flex;flex-wrap:wrap;gap:6px;">
        <span class="badge-local">Crypto-grade RNG</span>
        <span class="badge-local">Offline</span>
        <span class="badge-local">No ads or limits</span>
      </div>
    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const out = q('#pw-out');
  const status = q('#pw-status');
  const bar = q('#pw-bar');
  const strengthLabel = q('#pw-strength-label');
  const entropyEl = q('#pw-entropy');
  const crackEl = q('#pw-crack');
  const bulkWrap = q('#pw-bulk-wrap');
  const bulkList = q('#pw-bulk-list');
  const historyWrap = q('#pw-history-wrap');
  const history = q('#pw-history');

  let mode = 'password';
  let current = [];
  let recent = [];
  let timer = null;

  const settings = () => {
    const checked = (id) => Boolean(q(`#${id}`).checked);
    return {
      mode,
      length: Number(q('#pw-len').value),
      upper: checked('pw-upper'),
      lower: checked('pw-lower'),
      numbers: checked('pw-num'),
      symbols: checked('pw-sym'),
      ambiguous: checked('pw-ambig'),
      once: checked('pw-once'),
      words: Number(q('#pw-words').value),
      separator: q('#pw-sep').value,
      capitalize: checked('pw-cap'),
      phraseNumber: checked('pw-phrase-num'),
      pinLength: Number(q('#pw-pin-len').value),
      count: Number(q('#pw-count').value)
    };
  };

  const poolFor = (s) => {
    let pool = '';
    if (s.upper) pool += SETS.upper;
    if (s.lower) pool += SETS.lower;
    if (s.numbers) pool += SETS.numbers;
    if (s.symbols) pool += SETS.symbols;
    if (s.ambiguous) pool = pool.replace(AMBIGUOUS, '');
    return pool;
  };

  const makePassword = (s) => {
    const pool = poolFor(s);
    if (!pool) return '';
    const len = s.length;
    const chars = [];

    // Guarantee one character from each enabled set before filling the rest.
    if (s.once) {
      const group = (set) => (s.ambiguous ? set.replace(AMBIGUOUS, '') : set);
      const groups = [];
      if (s.upper) groups.push(group(SETS.upper));
      if (s.lower) groups.push(group(SETS.lower));
      if (s.numbers) groups.push(group(SETS.numbers));
      if (s.symbols) groups.push(group(SETS.symbols));
      groups.forEach((g) => {
        const usable = g || pool;
        if (chars.length < len) chars.push(pick(usable));
      });
      // shuffle the guaranteed characters into random positions later
    }

    while (chars.length < len) chars.push(pick(pool));

    // Fisher-Yates with crypto randomness
    for (let i = chars.length - 1; i > 0; i -= 1) {
      const j = randomInt(i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    return chars.join('');
  };

  const makePassphrase = (s) => {
    const words = [];
    for (let i = 0; i < s.words; i += 1) {
      let w = WORDS[randomInt(WORDS.length)];
      if (s.capitalize) w = w.charAt(0).toUpperCase() + w.slice(1);
      words.push(w);
    }
    let out = words.join(s.separator);
    if (s.phraseNumber) out += `${s.separator}${randomInt(10)}`;
    return out;
  };

  const makePin = (s) => {
    let out = '';
    for (let i = 0; i < s.pinLength; i += 1) out += SETS.numbers[randomInt(10)];
    return out;
  };

  const entropyFor = (s) => {
    if (s.mode === 'passphrase') {
      let bits = s.words * Math.log2(WORDS.length);
      if (s.capitalize) bits += s.words;
      if (s.phraseNumber) bits += Math.log2(10);
      return bits;
    }
    if (s.mode === 'pin') return s.pinLength * Math.log2(10);
    const pool = poolFor(s);
    if (!pool.length) return 0;
    return s.length * Math.log2(pool.length);
  };

  const strength = (bits) => {
    if (bits < 35) return { label: 'Very weak', pct: 18, color: '#ef4444' };
    if (bits < 55) return { label: 'Weak', pct: 36, color: '#f97316' };
    if (bits < 75) return { label: 'Good', pct: 58, color: '#eab308' };
    if (bits < 100) return { label: 'Strong', pct: 78, color: '#22c55e' };
    return { label: 'Very strong', pct: 100, color: '#10b981' };
  };

  const setOutput = (values) => {
    current = values;
    if (!values.length) {
      out.textContent = 'Pick at least one character type';
      bar.style.width = '0%';
      strengthLabel.textContent = 'No characters selected';
      entropyEl.textContent = '';
      crackEl.textContent = '';
      bulkWrap.classList.add('hidden');
      return;
    }

    out.textContent = values[0];

    const s = settings();
    const bits = entropyFor(s);
    const st = strength(bits);
    bar.style.width = `${st.pct}%`;
    bar.style.background = st.color;
    strengthLabel.textContent = `${st.label} · ${bits.toFixed(0)} bits of entropy`;
    entropyEl.textContent = `${values[0].length} chars`;
    crackEl.textContent = `Offline attack estimate: ${crackTime(bits)} at 10 billion guesses/second.`;

    if (values.length > 1) {
      bulkWrap.classList.remove('hidden');
      bulkList.innerHTML = '';
      values.forEach((value) => {
        const li = document.createElement('li');
        li.style.cssText =
          'display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;padding:8px 10px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);min-width:0;';
        const code = document.createElement('code');
        code.style.cssText = 'font-size:0.82rem;overflow-wrap:anywhere;word-break:break-all;min-width:0;flex:1 1 160px;';
        code.textContent = value;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-ghost btn-sm';
        btn.textContent = 'Copy';
        btn.addEventListener('click', () => copyText(value, btn));
        li.append(code, btn);
        bulkList.appendChild(li);
      });
    } else {
      bulkWrap.classList.add('hidden');
      bulkList.innerHTML = '';
    }

    if (values.length === 1) {
      recent = [values[0], ...recent.filter((r) => r !== values[0])].slice(0, 5);
      renderHistory();
    }
  };

  const renderHistory = () => {
    history.innerHTML = '';
    if (!recent.length) {
      historyWrap.classList.add('hidden');
      return;
    }
    historyWrap.classList.remove('hidden');
    recent.forEach((value) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'cat-tab';
      chip.style.cssText = 'font-family:ui-monospace,monospace;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
      chip.textContent = value;
      chip.title = 'Copy this password';
      chip.addEventListener('click', () => copyText(value, chip));
      history.appendChild(chip);
    });
  };

  const copyText = async (text, button) => {
    try {
      if (navigator.clipboard && window.isSecureContext !== false) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement('textarea');
        area.value = text;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        area.remove();
      }
      status.style.color = 'var(--badge-text, #065f46)';
      status.textContent = 'Copied to clipboard.';
      if (button) {
        const old = button.textContent;
        button.textContent = 'Copied';
        setTimeout(() => {
          button.textContent = old;
        }, 1200);
      }
    } catch (err) {
      status.style.color = '#ef4444';
      status.textContent = 'Copy blocked by the browser — select the text and press Ctrl+C.';
    }
  };

  const printPassword = () => {
    if (!current.length) return;
    const s = settings();
    const html = `
<!DOCTYPE html><html><head><meta charset="utf-8"><title>Print - KiloTools Password</title>
<style>body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:24px;color:#111;}h2{margin:0 0 8px;font-size:1.1rem;}code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;display:block;padding:14px;border:1px solid #e5e7eb;border-radius:8px;background:#f8fafc;word-break:break-all;white-space:pre-wrap;font-size:1rem;}p{font-size:0.85rem;color:#475569;margin:6px 0;}@media print{body{padding:0;}code{border:none;background:transparent;font-size:11pt;}}</style></head>
<body><h2>KiloTools — ${s.mode === 'password' ? 'Password' : s.mode === 'passphrase' ? 'Passphrase' : 'PIN'}</h2><code>${current.join('\n')}</code><p>Generated locally in your browser — nothing is saved or shared.</p><script>window.print();setTimeout(()=>window.close(),500);</script></body></html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const win = window.open(url, '', 'width=600,height=400');
    if (!win) return;
    win.addEventListener('load', () => URL.revokeObjectURL(url), { once: true });
  };

  const sharePassword = async () => {
    if (!current.length) return;
    const text = current.join('\n');
    if (navigator.share) {
      try {
        await navigator.share({ title: 'KiloTools Generated Password', text });
        status.style.color = 'var(--badge-text, #065f46)';
        status.textContent = 'Shared.';
        return;
      } catch (err) {
        // user cancelled or share failed — fall through to copy fallback
      }
    }
    // Fallback: copy to clipboard if Web Share is unavailable
    copyText(text);
  };

  const generate = () => {
    const s = settings();
    if (s.mode === 'passphrase') {
      setOutput(Array.from({ length: s.count }, () => makePassphrase(s)));
    } else if (s.mode === 'pin') {
      setOutput(Array.from({ length: s.count }, () => makePin(s)));
    } else {
      const pool = poolFor(s);
      if (!pool) {
        setOutput([]);
        return;
      }
      setOutput(Array.from({ length: s.count }, () => makePassword(s)));
    }
    status.textContent = '';
    status.style.color = 'var(--muted)';
  };

  const scheduleGenerate = () => {
    clearTimeout(timer);
    timer = setTimeout(generate, 40);
  };

  const syncMode = () => {
    q('#pw-pass-settings').classList.toggle('hidden', mode !== 'password');
    q('#pw-phrase-settings').classList.toggle('hidden', mode !== 'passphrase');
    q('#pw-pin-settings').classList.toggle('hidden', mode !== 'pin');
    container.querySelectorAll('button[data-mode]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mode === mode);
    });
  };

  q('#pw-len').addEventListener('input', (e) => {
    q('#pw-len-val').textContent = e.target.value;
  });
  q('#pw-words').addEventListener('input', (e) => {
    q('#pw-words-val').textContent = e.target.value;
  });
  q('#pw-pin-len').addEventListener('input', (e) => {
    q('#pw-pin-val').textContent = e.target.value;
  });

  container.addEventListener('input', (e) => {
    if (e.target.matches('input[type="range"]')) scheduleGenerate();
  });
  container.addEventListener('change', (e) => {
    if (e.target.matches('select, input[type="checkbox"]')) scheduleGenerate();
  });

  container.querySelectorAll('button[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      mode = btn.dataset.mode;
      syncMode();
      generate();
    });
  });

  q('#pw-gen').addEventListener('click', generate);
  q('#pw-copy').addEventListener('click', () => {
    if (current.length) copyText(current[0]);
  });
  q('#pw-print').addEventListener('click', printPassword);
  q('#pw-share').addEventListener('click', sharePassword);
  q('#pw-copy-all').addEventListener('click', () => {
    if (current.length) copyText(current.join('\n'));
  });
  q('#pw-download').addEventListener('click', () => {
    if (!current.length) return;
    const blob = new Blob([current.join('\n') + '\n'], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kilotools-${mode}-${current.length}-passwords.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  });

  syncMode();
  generate();
}
