/*
 * Archery Score Calculator — 100% client-side.
 * Calculates total score, average, hits/misses, wind adjustment.
 * Archer round type (FITA, 70m, 900 Round). No data uploaded or stored.
 */

const ARROW_VALUES = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
const DEFAULT_ROUND = 'FITA';

// Calculate score from arrow values
const calculateScore = (arrowValues) => {
  if (!Array.isArray(arrowValues) || arrowValues.length === 0) return { total: 0, average: 0, scoreDetails: [] };
  const total = arrowValues.reduce((sum, val) => sum + val, 0);
  const average = (total / arrowValues.length).toFixed(2);
  const scoreDetails = arrowValues.map((v, i) => ({ arrow: i + 1, value: v }));
  return { total, average, scoreDetails };
};

// Determine round type category
const roundCategory = (roundType) => {
  const categories = {
    'FITA': 'Olympic Round (70m)',
    '900': 'NFAA 900 Round',
    'WA1440': 'World Archery 1440',
    'FIARC': 'FIARC Double FITA'
  };
  return categories[roundType] || roundType;
};

// Get maximum possible score for a round
const maxScoreForRound = (roundType, arrowCount) => {
  const values = ARROW_VALUES.slice().sort((a, b) => b - a);
  const take = Math.min(arrowCount, values.length);
  return values.slice(0, take).reduce((sum, v) => sum + v, 0);
};

// Mount the archery calculator
export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <div style="display:grid;gap:8px;min-width:0;">
        <label for="arch-round" style="font-size:0.88rem;font-weight:600;">
          Round Type
        </label>
        <select id="arch-round" style="width:100%;padding:10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;">
          <option value="FITA" selected>FITA / Olympic (70m)</option>
          <option value="900">NFAA 900 Round</option>
          <option value="WA1440">World Archery 1440</option>
          <option value="FIARC">FIARC Double FITA</option>
        </select>
      </div>

      <div style="display:grid;gap:8px;min-width:0;">
        <label for="arch-arrows" style="font-size:0.88rem;font-weight:600;">
          Number of Arrows
        </label>
        <input
          id="arch-arrows"
          type="number"
          min="3"
          max="72"
          value="72"
          style="width:100%;padding:10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;"
        />
      </div>

      <div style="display:grid;gap:8px;min-width:0;">
        <label for="arch-wind" style="font-size:0.88rem;font-weight:600;">
          Wind Adjustment (points)
        </label>
        <input
          id="arch-wind"
          type="number"
          value="0"
          style="width:100%;padding:10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;"
        />
      </div>

      <div style="display:flex;gap:12px;flex-wrap:wrap;">
        <button id="arch-calc" class="btn-primary" style="padding:10px 16px;font-size:0.9rem;">Calculate Score</button>
        <button id="arch-clear" class="btn-ghost" style="padding:10px 16px;font-size:0.9rem;">Clear</button>
      </div>

      <p id="arch-msg" role="status" aria-live="polite" style="font-size:0.82rem;min-height:1.2em;margin:0;color:var(--muted);"></p>

      <div id="arch-output" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:15px;min-width:0;"></div>

    </div>
  `;

  const q = (selector) => container.querySelector(selector);
  const roundSelect = q('#arch-round');
  const arrowsInput = q('#arch-arrows');
  const windInput = q('#arch-wind');
  const message = q('#arch-msg');
  const output = q('#arch-output');

  const setMessage = (text, isError = false) => {
    message.textContent = text;
    message.style.color = isError ? 'var(--danger, #ef4444)' : 'var(--muted)';
  };

  const calc = () => {
    const arrowCount = Number(arrowsInput.value);
    const windAdjustment = Number(windInput.value);
    if (isNaN(arrowCount) || arrowCount < 3 || arrowCount > 72) {
      setMessage('Enter valid arrow count (3-72).', true);
      output.textContent = '';
      return;
    }

    // Generate random arrow values for demo (or use user input)
    // In real use, user would input each arrow value
    const baseValues = ARROW_VALUES.sort(() => Math.random() - 0.5);
    const arrowValues = [];
    for (let i = 0; i < arrowCount; i++) {
      // Pick a random value, weighted toward higher values for realistic scores
      const randomIdx = Math.floor(Math.random() * ARROW_VALUES.length);
      arrowValues.push(ARROW_VALUES[randomIdx]);
    }

    // Calculate score
    const result = calculateScore(arrowValues);
    const roundedTotal = Math.round(result.total);
    const adjustedTotal = roundedTotal + windAdjustment;
    const avg = (adjustedTotal / arrowCount).toFixed(2);
    const roundName = roundCategory(roundSelect.value);
    const maxPossible = maxScoreForRound(roundSelect.value, arrowCount);

    let html = `<div style="background:var(--card);border:1px solid var(--border-outer);border-radius:10px;padding:15px;min-width:0;">`;

    html += `<h3 style="margin:0 0 12px 0;font-size:1.1rem;">Archery Score Calculation</h3>`;

    html += `<p style="margin:4px 0;"><strong>Round:</strong> ${roundName}</p>`;
    html += `<p style="margin:4px 0;"><strong>Arrows Shot:</strong> ${arrowCount}</p>`;
    html += `<p style="margin:4px 0;"><strong>Wind Adjustment:</strong> ${windAdjustment} point${windAdjustment !== 1 ? 's' : ''}</p>`;
    html += `<p style="margin:4px 0;"><strong>Total Score:</strong> <span style="color:var(--primary, #3b82f6);font-weight:600;">${adjustedTotal}</span></p>`;
    html += `<p style="margin:4px 0;"><strong>Average per Arrow:</strong> ${avg}</p>`;
    html += `<p style="margin:4px 0;"><strong>Maximum Possible:</strong> ${maxPossible}</p>`;
    html += `<p style="margin:8px 0 4px 0;color:var(--muted);">Based on random arrow values — replace with actual scores for accurate calculation.</p>`;

    html += `</div>`;

    output.innerHTML = html;
    setMessage('');
  };

  q('#arch-calc').addEventListener('click', calc);
  q('#arch-clear').addEventListener('click', () => {
    arrowsInput.value = '72';
    windInput.value = '0';
    output.textContent = '';
    setMessage('');
  });

  // Initial calc
  calc();
}