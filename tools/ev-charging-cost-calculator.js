/*
 * EV Charging Cost Calculator — 100% client-side.
 * Estimates EV charging cost per charge, per month, per year, and gas-equivalent savings.
 * Home vs public charging comparison, EV model presets, charging time estimator,
 * solar panel integration, multi-rate tier & TOU pricing. All calculations run locally.
 */

const inputStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';
const selectStyle = 'width:100%;padding:10px;margin-top:6px;border:1px solid var(--border-outer);border-radius:8px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;';

function money(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n || 0);
}

function num2(n) {
  return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n || 0);
}

// Average US residential electricity rate: ~$0.16/kWh (2026 estimate).
// Public charging: ~$0.35-$0.50/kWh depending on network.
const DEFAULT_HOME_RATE = 0.16;
const DEFAULT_PUBLIC_RATE = 0.40;

// Average gas price: ~$3.40/gallon (2026 estimate).
const DEFAULT_GAS_PRICE = 3.40;
const DEFAULT_GAS_MPG = 30;

// EV model presets: kWh battery, miles per kWh (real-world range), typical charge speed kW (Level 2 / DC fast).
const EV_MODELS = [
  { slug: 'custom', name: 'Custom / Manual', kwh: 75, miPerKwh: 3.3, level2Kw: 11, dcFastKw: 150 },
  { slug: 'tesla-model-3', name: 'Tesla Model 3', kwh: 60, miPerKwh: 4.0, level2Kw: 11, dcFastKw: 250 },
  { slug: 'tesla-model-y', name: 'Tesla Model Y', kwh: 75, miPerKwh: 3.7, level2Kw: 11, dcFastKw: 250 },
  { slug: 'hyundai-ioniq-5', name: 'Hyundai Ioniq 5', kwh: 77, miPerKwh: 3.4, level2Kw: 11, dcFastKw: 350 },
  { slug: 'kia-ev6', name: 'Kia EV6', kwh: 77, miPerKwh: 3.4, level2Kw: 11, dcFastKw: 350 },
  { slug: 'ford-mustang-mach-e', name: 'Ford Mustang Mach-E', kwh: 91, miPerKwh: 3.1, level2Kw: 11, dcFastKw: 150 },
  { slug: 'vw-id4', name: 'VW ID.4', kwh: 77, miPerKwh: 3.3, level2Kw: 11, dcFastKw: 135 },
  { slug: 'chevy-bolt-ev', name: 'Chevy Bolt EV', kwh: 65, miPerKwh: 3.9, level2Kw: 11, dcFastKw: 55 },
  { slug: 'nissan-leaf', name: 'Nissan Leaf', kwh: 40, miPerKwh: 3.5, level2Kw: 6.6, dcFastKw: 50 },
  { slug: 'rivian-r1t', name: 'Rivian R1T', kwh: 135, miPerKwh: 2.4, level2Kw: 11, dcFastKw: 220 },
  { slug: 'lucid-air', name: 'Lucid Air', kwh: 118, miPerKwh: 4.6, level2Kw: 19.2, dcFastKw: 300 },
  { slug: 'bmw-i4', name: 'BMW i4', kwh: 84, miPerKwh: 3.5, level2Kw: 11, dcFastKw: 200 }
];

function formatTime(totalMinutes) {
  const h = Math.floor(totalMinutes / 60);
  const m = Math.round(totalMinutes % 60);
  if (h > 0) return h + 'h ' + m + 'm';
  return m + ' min';
}

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- About -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <p style="margin:0 0 8px;color:var(--muted);font-size:0.88rem;">EV charging cost estimator · Home vs public charging · EV model presets · Charging time · Solar savings · TOU tier pricing · All calculations run locally.</p>
      </section>

      <!-- EV Model Selector -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/></svg>
          EV Model & Battery
        </h3>
        <div style="display:flex;gap:10px;align-items:flex-end;min-width:0;">
          <label style="font-size:0.82rem;color:var(--muted);margin:0;white-space:nowrap;">Select EV model</label>
          <select id="ev-model" style="${selectStyle};flex:1;min-width:0;"></select>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-top:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Battery Size (kWh)</label>
            <input id="ev-battery" type="number" min="1" step="1" value="75" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Range per kWh (mi/kWh)</label>
            <input id="ev-range" type="number" min="0.1" step="0.1" value="3.3" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Level 2 Charger (kW)</label>
            <input id="ev-level2-kw" type="number" min="0" step="0.1" value="11" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">DC Fast Charger (kW)</label>
            <input id="ev-dc-kw" type="number" min="0" step="0.1" value="150" style="${inputStyle}" />
          </div>
        </div>
      </section>

      <!-- Charging Details -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          Charging Details
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Charge From (%)</label>
            <input id="ev-charge-from" type="number" min="0" max="100" step="1" value="20" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Charge To (%)</label>
            <input id="ev-charge-to" type="number" min="0" max="100" step="1" value="80" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Charging Efficiency (%)</label>
            <input id="ev-efficiency" type="number" min="50" max="100" step="1" value="90" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Charges Per Month</label>
            <input id="ev-charges-month" type="number" min="0" step="1" value="4" style="${inputStyle}" />
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-top:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Home Electricity Rate ($/kWh)</label>
            <input id="ev-home-rate" type="number" min="0" step="0.01" value="${DEFAULT_HOME_RATE}" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Public Charging Rate ($/kWh)</label>
            <input id="ev-public-rate" type="number" min="0" step="0.01" value="${DEFAULT_PUBLIC_RATE}" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Miles Per Charge (est.)</label>
            <input id="ev-miles-charge" type="number" min="0" step="10" value="250" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Days Charged Per Year</label>
            <input id="ev-days-year" type="number" min="0" step="1" value="365" style="${inputStyle}" />
          </div>
        </div>
      </section>

      <!-- Solar Panel Integration -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.69 6.31a2 2 0 0 0 1.79 1.3l4.26 1.77a2 2 0 0 0 1.32 0l4.26-1.77a2 2 0 0 0 1.79-1.3L22 2z"/><path d="M3 13h18v-2H3z"/></svg>
          Solar Panel Integration
        </h3>
        <div style="display:flex;align-items:center;gap:8px;min-width:0;">
          <input id="ev-solar-enabled" type="checkbox" style="width:16px;height:16px;cursor:pointer;" />
          <label style="font-size:0.82rem;color:var(--muted);margin:0;cursor:pointer;">I charge using home solar panels</label>
        </div>
        <div id="ev-solar-options" style="display:none;margin-top:10px;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Solar Offset (%)</label>
            <input id="ev-solar-offset" type="number" min="0" max="100" step="1" value="50" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Excess Solar Credit ($/kWh)</label>
            <input id="ev-solar-credit" type="number" min="0" step="0.01" value="0.08" style="${inputStyle}" />
          </div>
        </div>
      </section>

      <!-- Multi-Rate Tier & TOU Pricing -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
          TOU & Tiered Pricing
        </h3>
        <div style="display:flex;align-items:center;gap:8px;min-width:0;">
          <input id="ev-tou-enabled" type="checkbox" style="width:16px;height:16px;cursor:pointer;" />
          <label style="font-size:0.82rem;color:var(--muted);margin:0;cursor:pointer;">Use Time-of-Use (TOU) rates instead of flat home rate</label>
        </div>
        <div id="ev-tou-options" style="display:none;margin-top:10px;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Off-Peak Rate ($/kWh)</label>
            <input id="ev-tou-offpeak" type="number" min="0" step="0.01" value="0.10" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Mid-Peak Rate ($/kWh)</label>
            <input id="ev-tou-midpeak" type="number" min="0" step="0.01" value="0.16" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Peak Rate ($/kWh)</label>
            <input id="ev-tou-peak" type="number" min="0" step="0.01" value="0.30" style="${inputStyle}" />
          </div>
          <div style="display:flex;align-items:end;gap:8px;min-width:0;">
            <input id="ev-tou-night" type="checkbox" style="width:16px;height:16px;cursor:pointer;" />
            <label style="font-size:0.82rem;color:var(--muted);margin:0;cursor:pointer;">Charge mostly at night (off-peak)</label>
          </div>
        </div>
      </section>

      <!-- Gas Comparison -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="1" width="18" height="18" rx="2" ry="2"/><path d="M9 11l3 3L22 4"/></svg>
          Gas Equivalent
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Gas Price ($/gallon)</label>
            <input id="ev-gas-price" type="number" min="0" step="0.01" value="${DEFAULT_GAS_PRICE}" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Gas Car MPG</label>
            <input id="ev-gas-mpg" type="number" min="1" step="1" value="${DEFAULT_GAS_MPG}" style="${inputStyle}" />
          </div>
        </div>
      </section>

      <!-- Results -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
          Results
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:14px;min-width:0;">
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Energy per Charge</div>
            <div style="font-size:1.35rem;font-weight:700;" id="res-kwh">0 kWh</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Home Charging Cost</div>
            <div style="font-size:1.35rem;font-weight:700;color:#10b981;" id="res-home-cost">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Public Charging Cost</div>
            <div style="font-size:1.35rem;font-weight:700;color:#ef4444;" id="res-public-cost">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Monthly Home Cost</div>
            <div style="font-size:1.35rem;font-weight:700;" id="res-monthly-home">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Monthly Public Cost</div>
            <div style="font-size:1.35rem;font-weight:700;" id="res-monthly-public">$0</div>
          </div>
          <div style="background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Monthly Savings (Home)</div>
            <div style="font-size:1.35rem;font-weight:700;color:#10b981;" id="res-monthly-savings">$0</div>
          </div>
        </div>
        <div style="display:flex;gap:10px;margin-bottom:14px;min-width:0;">
          <div style="flex:1;background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Gas Equivalent Cost</div>
            <div style="font-size:1.6rem;font-weight:700;" id="res-gas-cost">$0</div>
          </div>
          <div style="flex:1;background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">EV vs Gas Savings</div>
            <div style="font-size:1.6rem;font-weight:700;color:#10b981;" id="res-ev-savings">$0</div>
          </div>
          <div style="flex:1;background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Charging Time (L2)</div>
            <div style="font-size:1.35rem;font-weight:700;color:#6366f1;" id="res-charge-time-l2">0 min</div>
          </div>
          <div style="flex:1;background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Charging Time (DC)</div>
            <div style="font-size:1.35rem;font-weight:700;color:#6366f1;" id="res-charge-time-dc">0 min</div>
          </div>
        </div>
        <div style="display:flex;gap:10px;margin-top:10px;min-width:0;">
          <button id="btn-copy" class="btn-ghost btn-sm">Copy Results</button>
          <button id="btn-reset" class="btn-ghost btn-sm">Clear</button>
        </div>
        <p id="ev-status" style="font-size:0.8rem;color:var(--muted);margin-top:10px;min-height:1.2em;"></p>
      </section>

    </div>
  `;

  const q = (sel) => container.querySelector(sel);
  const modelSelect = q('#ev-model');
  const solarBox = q('#ev-solar-options');
  const touBox = q('#ev-tou-options');

  // Populate EV model presets
  EV_MODELS.forEach(m => {
    const o = document.createElement('option');
    o.value = m.slug;
    o.textContent = m.name;
    o.dataset.kwh = m.kwh;
    o.dataset.range = m.miPerKwh;
    o.dataset.level2 = m.level2Kw;
    o.dataset.dc = m.dcFastKw;
    modelSelect.appendChild(o);
  });

  function applyModelPreset() {
    const opt = modelSelect.options[modelSelect.selectedIndex];
    if (!opt || opt.value === 'custom') return;
    q('#ev-battery').value = opt.dataset.kwh;
    q('#ev-range').value = opt.dataset.range;
    q('#ev-level2-kw').value = opt.dataset.level2;
    q('#ev-dc-kw').value = opt.dataset.dc;
    runAll();
  }

  modelSelect.addEventListener('change', applyModelPreset);
  [q('#ev-battery'), q('#ev-range'), q('#ev-level2-kw'), q('#ev-dc-kw')].forEach(inp => {
    inp.addEventListener('change', () => { modelSelect.value = 'custom'; });
  });

  q('#ev-solar-enabled').addEventListener('change', () => {
    solarBox.style.display = q('#ev-solar-enabled').checked ? 'grid' : 'none';
    runAll();
  });
  q('#ev-tou-enabled').addEventListener('change', () => {
    touBox.style.display = q('#ev-tou-enabled').checked ? 'grid' : 'none';
    runAll();
  });

  function compute() {
    const battery = Number(q('#ev-battery').value) || 0;
    const chargeFrom = Number(q('#ev-charge-from').value) || 0;
    const chargeTo = Number(q('#ev-charge-to').value) || 0;
    const efficiency = Number(q('#ev-efficiency').value) || 90;
    const chargesMonth = Number(q('#ev-charges-month').value) || 0;
    const daysYear = Number(q('#ev-days-year').value) || 365;
    const milesCharge = Number(q('#ev-miles-charge').value) || 0;
    const miPerKwh = Number(q('#ev-range').value) || 3.3;
    const level2Kw = Number(q('#ev-level2-kw').value) || 11;
    const dcKw = Number(q('#ev-dc-kw').value) || 150;
    const homeRate = Number(q('#ev-home-rate').value) || DEFAULT_HOME_RATE;
    const publicRate = Number(q('#ev-public-rate').value) || DEFAULT_PUBLIC_RATE;
    const gasPrice = Number(q('#ev-gas-price').value) || DEFAULT_GAS_PRICE;
    const gasMpg = Number(q('#ev-gas-mpg').value) || DEFAULT_GAS_MPG;

    const solarEnabled = q('#ev-solar-enabled').checked;
    const solarOffset = solarEnabled ? Math.max(0, Math.min(100, Number(q('#ev-solar-offset').value) || 0)) / 100 : 0;
    const solarCredit = solarEnabled ? Number(q('#ev-solar-credit').value) || 0 : 0;

    const touEnabled = q('#ev-tou-enabled').checked;
    const touOffPeak = touEnabled ? Number(q('#ev-tou-offpeak').value) || 0 : homeRate;
    const touMidPeak = touEnabled ? Number(q('#ev-tou-midpeak').value) || 0 : homeRate;
    const touPeak = touEnabled ? Number(q('#ev-tou-peak').value) || 0 : homeRate;
    const chargeNight = touEnabled && q('#ev-tou-night').checked;

    const chargePct = Math.max(0, Math.min(100, chargeTo - chargeFrom));
    const kwhNeeded = (battery * (chargePct / 100)) / (efficiency / 100);

    // Effective home rate after solar offset and credit
    let effectiveHomeRate = homeRate;
    if (solarEnabled) {
      effectiveHomeRate = homeRate * (1 - solarOffset) - solarCredit * solarOffset;
      if (effectiveHomeRate < 0) effectiveHomeRate = 0;
    }

    // TOU effective rate: blend based on charging time preference
    let touEffectiveRate = homeRate;
    if (touEnabled) {
      if (chargeNight) {
        touEffectiveRate = touOffPeak;
      } else {
        // Weighted blend: 40% off-peak, 35% mid-peak, 25% peak
        touEffectiveRate = touOffPeak * 0.4 + touMidPeak * 0.35 + touPeak * 0.25;
      }
    }

    const homeChargeRate = touEnabled ? touEffectiveRate : effectiveHomeRate;

    const homeCost = kwhNeeded * homeChargeRate;
    const publicCost = kwhNeeded * publicRate;
    const monthlyHome = homeCost * chargesMonth;
    const monthlyPublic = publicCost * chargesMonth;
    const monthlySavings = monthlyPublic - monthlyHome;
    const yearlyHome = monthlyHome * 12;
    const yearlyPublic = monthlyPublic * 12;

    // Gas equivalent: same miles per charge
    const gallonsNeeded = milesCharge / gasMpg;
    const gasCost = gallonsNeeded * gasPrice;
    const evVsGasSavings = gasCost - homeCost;

    // Charging time estimates (minutes), accounting for efficiency losses
    const energyToAddKwh = battery * (chargePct / 100);
    const chargeTimeL2 = level2Kw > 0 ? (energyToAddKwh / level2Kw) * 60 : 0;
    const chargeTimeDc = dcKw > 0 ? (energyToAddKwh / dcKw) * 60 : 0;

    return {
      kwhNeeded, homeCost, publicCost, monthlyHome, monthlyPublic,
      monthlySavings, yearlyHome, yearlyPublic, gasCost, evVsGasSavings,
      chargePct, chargeTimeL2, chargeTimeDc, effectiveHomeRate, touEffectiveRate,
      homeChargeRate, solarEnabled, solarOffset, touEnabled
    };
  }

  function render(r) {
    q('#res-kwh').textContent = num2(r.kwhNeeded) + ' kWh';
    q('#res-home-cost').textContent = money(r.homeCost);
    q('#res-public-cost').textContent = money(r.publicCost);
    q('#res-monthly-home').textContent = money(r.monthlyHome);
    q('#res-monthly-public').textContent = money(r.monthlyPublic);
    q('#res-monthly-savings').textContent = money(r.monthlySavings);
    q('#res-gas-cost').textContent = money(r.gasCost);
    q('#res-ev-savings').textContent = money(r.evVsGasSavings);
    q('#res-charge-time-l2').textContent = formatTime(r.chargeTimeL2);
    q('#res-charge-time-dc').textContent = formatTime(r.chargeTimeDc);

    const savings = r.evVsGasSavings > 0 ? 'save' : 'spend more';
    let rateNote = '';
    if (r.touEnabled) rateNote = ' (TOU: ' + num2(r.touEffectiveRate) + '/kWh)';
    else if (r.solarEnabled) rateNote = ' (solar offset: ' + Math.round(r.solarOffset * 100) + '%)';
    q('#ev-status').textContent =
      'Per charge: ' + money(r.homeCost) + ' home vs ' + money(r.publicCost) + ' public · ' +
      'Monthly home charging: ' + money(r.monthlyHome) + ' · ' +
      'EV vs gas: you ' + savings + ' ' + money(Math.abs(r.evVsGasSavings)) + ' per charge.' + rateNote;
  }

  function runAll() {
    render(compute());
  }

  const inputs = container.querySelectorAll('input, select');
  inputs.forEach((inp) => {
    inp.addEventListener('input', runAll);
    inp.addEventListener('change', runAll);
  });

  q('#btn-copy').addEventListener('click', () => {
    const r = compute();
    const txt = `EV Charging Cost: ${q('#ev-model').options[q('#ev-model').selectedIndex].text}, Battery ${q('#ev-battery').value} kWh, ${q('#ev-charge-from').value}%→${q('#ev-charge-to').value}%, ${num2(r.kwhNeeded)} kWh needed. Home: ${money(r.homeCost)}, Public: ${money(r.publicCost)}. Monthly home: ${money(r.monthlyHome)}. Charge time L2: ${formatTime(r.chargeTimeL2)}, DC: ${formatTime(r.chargeTimeDc)}. Gas equivalent: ${money(r.gasCost)}, EV saves ${money(Math.abs(r.evVsGasSavings))} per charge.`;
    navigator.clipboard.writeText(txt).then(() => {
      q('#ev-status').textContent = 'Results copied to clipboard.';
    });
  });

  q('#btn-reset').addEventListener('click', () => {
    q('#ev-model').value = 'custom';
    q('#ev-battery').value = '75';
    q('#ev-range').value = '3.3';
    q('#ev-level2-kw').value = '11';
    q('#ev-dc-kw').value = '150';
    q('#ev-charge-from').value = '20';
    q('#ev-charge-to').value = '80';
    q('#ev-efficiency').value = '90';
    q('#ev-charges-month').value = '4';
    q('#ev-days-year').value = '365';
    q('#ev-home-rate').value = DEFAULT_HOME_RATE;
    q('#ev-public-rate').value = DEFAULT_PUBLIC_RATE;
    q('#ev-miles-charge').value = '250';
    q('#ev-solar-enabled').checked = false;
    q('#ev-solar-offset').value = '50';
    q('#ev-solar-credit').value = '0.08';
    solarBox.style.display = 'none';
    q('#ev-tou-enabled').checked = false;
    q('#ev-tou-offpeak').value = '0.10';
    q('#ev-tou-midpeak').value = '0.16';
    q('#ev-tou-peak').value = '0.30';
    q('#ev-tou-night').checked = false;
    touBox.style.display = 'none';
    q('#ev-gas-price').value = DEFAULT_GAS_PRICE;
    q('#ev-gas-mpg').value = DEFAULT_GAS_MPG;
    runAll();
    q('#ev-status').textContent = '';
  });

  runAll();
}
