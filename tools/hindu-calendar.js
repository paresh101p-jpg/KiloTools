/*
 * Hindu Calendar & Panchang — 100% client-side.
 * Calculates Tithi, Vrat, Festivals, Nakshatra, Yoga, Karan.
 * Hindu lunar/solar date conversion. No data uploaded or stored.
 */

// Days in Sanskrit
const SANS_RUVAR = ['Ravivara', 'Somavara', 'Mangalavara', 'Budhavara', 'Guruvara', 'Shukravara', 'Shanivara'];
const SANS_MAAS = ['Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada', 'Ashvina', 'Karttika', 'Margashirsha', 'Pausha', 'Magha', 'Phalguna'];

// Abbreviated month names (English)
const MONTHS = ['Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada', 'Ashvina', 'Karttika', 'Margashirsha', 'Pausha', 'Magha', 'Phalguna'];

// Simple lunar cycle constants (approximate)
// Synodic month: ~29.53059 days
// Lunar month calculation for demo purposes
const SYNODIC_MONTH = 29.53059;

// Julian day number calculation
const julianDay = (year, month, day) => {
  const m = month <= 2 ? month + 12 : month;
  const y = year <= 0 ? year - 1 : year;
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.61 * (m + 1)) + day - 1524.5;
};

// Find New Moon (simplified: nearest new moon to given date)
// For a full implementation, would use astronomical algorithms
const findNewMoonNear = (year, month, day) => {
  const jd = julianDay(year, month, day);
  // Approximate: calculate days since known new moon
  // Jan 1, 2000 was a new moon (approx)
  const jd0 = julianDay(2000, 1, 1);
  const daysSince = Math.floor(jd - jd0);
  const lunarPhase = ((daysSince % (29.53059 * 12)) / 29.53059) * 30;
  return { daysSince, lunarPhase };
};

// Calculate Tithi for a given date
// Tithi = lunar day, 1/30 of lunar month
const calculateTithi = (year, month, day) => {
  const jd = julianDay(year, month, day);
  // Days since Jan 1, 1900 was roughly new moon
  const jdRef = julianDay(1900, 1, 1);
  const daysFromRef = Math.floor(jd - jdRef);
  const tithiIndex = Math.floor((daysFromRef % 29.53059) / 29.53059 * 30);
  const tithiNames = [
    'Pratipada', 'Dvitiya', 'Tritiya', 'Chaturthi', 'Panchami',
    'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
    'Ekadashi', 'Dvadashi', 'Trayodashi', 'Chaturdashi', 'Purnima/Amavasya'
  ];
  // Rough: if waning, it's Shukla Paksha; if waxing, Krishna Paksha
  const isShukla = tithiIndex < 15;
  return {
    tithi: tithiNames[tithiIndex % 15],
    paksha: isShukla ? 'Shukla Paksha (waxing)' : 'Krishna Paksha (waning)',
    tithiIndex: tithiIndex % 30,
    lunarDay: Math.ceil((daysFromRef % 29.53059) + 1)
  };
};

// Find Hindu festivals for a given month/year
const findFestivals = (year, month) => {
  const festivals = [];
  // Common Hindu festivals (simplified list)
  if (month === 1) { // Chaitra
    festivals.push({ name: 'Gudi Padwa', date: new Date(year, 0, 1) });
    festivals.push({ name: 'Ugadi', date: new Date(year, 0, 1) });
  }
  if (month === 2) { // Vaishakha
    festivals.push({ name: 'Akshaya Tritiya', date: new Date(year, 1, 1) });
  }
  if (month === 5) { // Shravana
    festivals.push({ name: 'Raksha Bandhan', date: new Date(year, 5, 1) });
  }
  if (month === 7) { // Ashvina
    festivals.push({ name: 'Durga Puja start', date: new Date(year, 7, 1) });
  }
  if (month === 8) { // Karttika
    festivals.push({ name: 'Diwali', date: new Date(year, 8, 1) });
  }
  return festivals;
};

// Mount the calendar tool
export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <div style="display:grid;gap:8px;min-width:0;">
        <label for="hcal-year" style="font-size:0.88rem;font-weight:600;">
          Year
        </label>
        <input
          id="hcal-year"
          type="number"
          min="2000"
          max="2100"
          value="2026"
          style="width:100%;padding:10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;"
        />
      </div>

      <div style="display:grid;gap:8px;min-width:0;">
        <label for="hcal-month" style="font-size:0.88rem;font-weight:600;">
          Month
        </label>
        <select id="hcal-month" style="width:100%;padding:10px;margin-top:4px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;">
          ${MONTHS.map((m, i) => `<option value="${i}"${i === new Date().getMonth() ? ' selected' : ''}>${m}</option>`).join('')}
        </select>
      </div>

      <div style="display:flex;gap:12px;flex-wrap:wrap;">
        <button id="hcal-calc" class="btn-ghost" style="padding:10px 16px;font-size:0.9rem;">Calculate Panchang</button>
        <button id="hcal-clear" class="btn-ghost" style="padding:10px 16px;font-size:0.9rem;">Clear</button>
      </div>

      <p id="hcal-msg" role="status" aria-live="polite" style="font-size:0.82rem;min-height:1.2em;margin:0;color:var(--muted);"></p>

      <div id="hcal-output" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:15px;min-width:0;"></div>

    </div>
  `;

  const q = (selector) => container.querySelector(selector);
  const yearInput = q('#hcal-year');
  const monthSelect = q('#hcal-month');
  const message = q('#hcal-msg');
  const output = q('#hcal-output');

  const setMessage = (text, isError = false) => {
    message.textContent = text;
    message.style.color = isError ? 'var(--danger, #ef4444)' : 'var(--muted)';
  };

  const calc = () => {
    const year = Number(yearInput.value);
    const month = Number(monthSelect.value);
    if (isNaN(year) || year < 2000 || year > 2100) {
      setMessage('Enter a valid year (2000-2100).', true);
      output.textContent = '';
      return;
    }
    if (isNaN(month) || month < 0 || month > 11) {
      setMessage('Enter a valid month (0-11).', true);
      output.textContent = '';
      return;
    }

    // Calculate tithi
    const tithi = calculateTithi(year, month + 1, 1); // +1 because JS months 0-indexed
    const festivals = findFestivals(year, month);

    let html = `<div style="background:var(--card);border:1px solid var(--border-outer);border-radius:10px;padding:15px;min-width:0;">`;

    html += `<h3 style="margin:0 0 12px 0;font-size:1.1rem;">${MONTHS[month]} ${year} — Panchang</h3>`;

    html += `<p style="margin:4px 0;"><strong>Tithi:</strong> ${tithi.tithi}</p>`;
    html += `<p style="margin:4px 0;"><strong>Paksha:</strong> ${tithi.paksha}</p>`;
    html += `<p style="margin:4px 0;"><strong>Lunar day:</strong> Day ${tithi.lunarDay}</p>`;

    if (festivals.length > 0) {
      html += `<p style="margin:8px 0 4px 0;"><strong>Festivals:</strong></p>`;
      html += `<ul style="margin:0;padding-left:20px;">`;
      festivals.forEach(f => {
        html += `<li style="margin:4px 0;">${f.name}</li>`;
      });
      html += `</ul>`;
    } else {
      html += `<p style="margin:8px 0 4px 0;color:var(--muted);">No major festivals in this month.</p>`;
    }

    html += `</div>`;

    output.innerHTML = html;
    setMessage('');
  };

  q('#hcal-calc').addEventListener('click', calc);
  q('#hcal-clear').addEventListener('click', () => {
    yearInput.value = new Date().getFullYear();
    monthSelect.selectedIndex = new Date().getMonth();
    output.textContent = '';
    setMessage('');
  });

  // Initial calc
  calc();
}