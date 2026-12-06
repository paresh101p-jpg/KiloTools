/*
 * World Time Converter — 100% client-side.
 * Shows current time in major global cities; converts between timezones.
 * Meeting scheduler across zones. No data uploaded or stored.
 */

// Major cities with their IANA timezone names
const CITIES = [
  { name: 'New York', tz: 'America/New_York', utcOffset: -5 },
  { name: 'London', tz: 'Europe/London', utcOffset: 0 },
  { name: 'Paris', tz: 'Europe/Paris', utcOffset: 1 },
  { name: 'Berlin', tz: 'Europe/Berlin', utcOffset: 1 },
  { name: 'Tokyo', tz: 'Asia/Tokyo', utcOffset: 9 },
  { name: 'Sydney', tz: 'Australia/Sydney', utcOffset: 10 },
  { name: 'Dubai', tz: 'Asia/Dubai', utcOffset: 4 },
  { name: 'Mumbai', tz: 'Asia/Kolkata', utcOffset: 5.5 },
  { name: 'Los Angeles', tz: 'America/Los_Angeles', utcOffset: -8 },
  { name: 'Singapore', tz: 'Asia/Singapore', utcOffset: 8 }
];

// Format a Date to local time string for a timezone
const formatTime = (date, utcOffset) => {
  const localHours = ((date.getUTCHours() + utcOffset) % 24 + 24) % 24;
  const localMinutes = date.getMinutes();
  const ampm = localHours >= 12 ? 'PM' : 'AM';
  const hours12 = localHours % 12 || 12;
  const minutes = localMinutes < 10 ? '0' + localMinutes : localMinutes;
  return `${hours12}:${minutes} ${ampm}`;
};

// Mount the world time converter
export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <div style="display:grid;gap:8px;min-width:0;">
        <label style="font-size:0.88rem;font-weight:600;">Select city to view time:</label>
        <div id="city-selector" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;width:100%;min-width:0;">
          ${CITIES.map((city, i) => `
            <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:8px;cursor:pointer;">
              <div style="font-weight:600;">${city.name}</div>
              <div style="font-size:0.8rem;color:var(--muted);" id="city-time-${i}">--:-- PM</div>
            </div>
          `).join('')}
        </div>
      </div>

      <div style="display:grid;gap:8px;min-width:0;">
        <label style="font-size:0.88rem;font-weight:600;">Convert From:</label>
        <select id="convert-from" style="width:100%;padding:8px;border:1px solid var(--border-outer);border-radius:6px;">
          ${CITIES.map((city, i) => `<option value="${i}"${i === 0 ? ' selected' : ''}>${city.name}</option>`).join('')}
        </select>
      </div>

      <div style="display:grid;gap:8px;min-width:0;">
        <label style="font-size:0.88rem;font-weight:600;">Convert To:</label>
        <select id="convert-to" style="width:100%;padding:8px;border:1px solid var(--border-outer);border-radius:6px;">
          ${CITIES.map((city, i) => `<option value="${i}"${i === 1 ? ' selected' : ''}>${city.name}</option>`).join('')}
        </select>
      </div>

      <div style="display:flex;gap:12px;flex-wrap:wrap;">
        <button id="update-times" class="btn-primary" style="padding:8px 16px;font-size:0.8rem;">Update Times</button>
        <button id="clear-times" class="btn-ghost" style="padding:8px 16px;font-size:0.8rem;">Clear</button>
      </div>

      <p id="msg" role="status" aria-live="polite" style="font-size:0.82rem;min-height:1.2em;margin:0;color:var(--muted);"></p>

      <div id="result" style="margin-top:12px;padding:12px;background:var(--card);border:1px solid var(--border-outer);border-radius:8px;min-width:0;display:none;"></div>

      <div style="margin-top:12px;font-size:0.75rem;color:var(--muted);">
        <strong>Note:</strong> Times are based on browser's system clock. <br>
        For precise scheduling, confirm with official timezone sources.
      </div>

    </div>
  `;

  const q = (selector) => container.querySelector(selector);
  const citySelector = q('#city-selector');
  const convertFrom = q('#convert-from');
  const convertTo = q('#convert-to');
  const msg = q('#msg');
  const result = q('#result');

  // Update all city times
  const updateCityTimes = () => {
    const now = new Date();
    let html = '';
    CITIES.forEach((city, i) => {
      const cityDate = new Date(now.toLocaleString('en-US', { timeZone: city.tz }));
      const timeStr = formatTime(cityDate, city.utcOffset);
      const dateStr = cityDate.toLocaleDateString('en-US', {
        weekday: 'short', year: 'numeric', month: 'short', day: 'numeric'
      });
      html += `
        <div style="background:var(--card);border:1px solid var(--border-outer);border-radius:8px;padding:12px;margin:8px 0;min-width:200px;">
          <div style="font-weight:600;font-size:0.9rem;margin-bottom:4px;">${city.name}</div>
          <div style="font-size:1.2rem;color:var(--primary, #3b82f6);">${timeStr}</div>
          <div style="font-size:0.75rem;color:var(--muted);">${dateStr}</div>
        </div>
      `;
    });
    citySelector.innerHTML = html;
  };

  // Update conversion result
  const updateResult = (fromIdx, toIdx) => {
    const fromCity = CITIES[fromIdx];
    const toCity = CITIES[toIdx];
    const fromDate = new Date().toLocaleString('en-US', { timeZone: fromCity.tz });
    const toDate = new Date().toLocaleString('en-US', { timeZone: toCity.tz });
    const fromTime = formatTime(new Date(fromDate), fromCity.utcOffset);
    const toTime = formatTime(new Date(toDate), toCity.utcOffset);

    let resHtml = `<div style="background:var(--card);border:1px solid var(--border-outer);border-radius:8px;padding:12px;min-width:0;">`;
    resHtml += `<p><strong>${fromCity.name}</strong> (current): ${fromTime}</p>`;
    resHtml += `<p><strong>${toCity.name}</strong> (current): ${toTime}</p>`;
    resHtml += `</div>`;
    result.innerHTML = resHtml;
    result.style.display = 'block';
    msg.textContent = `Converted ${fromCity.name} → ${toCity.name}`;
    msg.style.color = 'var(--muted)';
  };

  // Event: Update times button
  q('#update-times').addEventListener('click', updateCityTimes);

  // Event: Clear
  q('#clear-times').addEventListener('click', () => {
    citySelector.innerHTML = '';
    result.style.display = 'none';
    msg.textContent = 'Cleared.';
    msg.style.color = 'var(--muted)';
  });

  // Event: Convert from/to change
  convertFrom.addEventListener('change', (e) => {
    const fromIdx = Number(e.target.value);
    const toIdx = Number(convertTo.value);
    updateResult(fromIdx, toIdx);
  });

  convertTo.addEventListener('change', (e) => {
    const fromIdx = Number(convertFrom.value);
    const toIdx = Number(e.target.value);
    updateResult(fromIdx, toIdx);
  });

  // Initial: show city times + first conversion
  updateCityTimes();
  updateResult(0, 1);
}