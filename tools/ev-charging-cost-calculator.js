/*
 * EV Charging Cost Calculator — 100% client-side.
 * Estimates EV charging cost per charge, per month, per year, and gas-equivalent savings.
 * Home vs public charging comparison, multiple electricity rates, trip cost estimator.
 * No uploads, no sign-up, everything runs locally in your browser.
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

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:16px;width:100%;min-width:0;">

      <!-- About -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <p style="margin:0 0 8px;color:var(--muted);font-size:0.88rem;">EV charging cost estimator · Home vs public charging · Gas-equivalent savings · All calculations run locally, nothing uploaded.</p>
      </section>

      <!-- Inputs -->
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:18px;min-width:0;">
        <h3 style="margin:0 0 14px;font-size:1.05rem;display:flex;align-items:center;gap:8px;">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          Charging Details
        </h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;min-width:0;">
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Battery Size (kWh)</label>
            <input id="ev-battery" type="number" min="1" step="1" value="75" style="${inputStyle}" />
          </div>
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
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Charges Per Month</label>
            <input id="ev-charges-month" type="number" min="0" step="1" value="4" style="${inputStyle}" />
          </div>
          <div>
            <label style="font-size:0.82rem;color:var(--muted);display:block;margin-bottom:4px;">Miles Per Charge (est.)</label>
            <input id="ev-miles-charge" type="number" min="0" step="10" value="250" style="${inputStyle}" />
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
        <div style="display:flex;gap:10px;min-width:0;">
          <div style="flex:1;background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">Gas Equivalent Cost</div>
            <div style="font-size:1.6rem;font-weight:700;" id="res-gas-cost">$0</div>
          </div>
          <div style="flex:1;background:var(--bg);border:1px solid var(--border-outer);border-radius:8px;padding:12px;">
            <div style="font-size:0.8rem;color:var(--muted);">EV vs Gas Savings</div>
            <div style="font-size:1.6rem;font-weight:700;color:#10b981;" id="res-ev-savings">$0</div>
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

  function compute() {
    const battery = Number(q('#ev-battery').value) || 0;
    const chargeFrom = Number(q('#ev-charge-from').value) || 0;
    const chargeTo = Number(q('#ev-charge-to').value) || 0;
    const efficiency = Number(q('#ev-efficiency').value) || 90;
    const homeRate = Number(q('#ev-home-rate').value) || DEFAULT_HOME_RATE;
    const publicRate = Number(q('#ev-public-rate').value) || DEFAULT_PUBLIC_RATE;
    const chargesMonth = Number(q('#ev-charges-month').value) || 0;
    const milesCharge = Number(q('#ev-miles-charge').value) || 0;
    const gasPrice = Number(q('#ev-gas-price').value) || DEFAULT_GAS_PRICE;
    const gasMpg = Number(q('#ev-gas-mpg').value) || DEFAULT_GAS_MPG;

    const chargePct = Math.max(0, Math.min(100, chargeTo - chargeFrom));
    const kwhNeeded = (battery * (chargePct / 100)) / (efficiency / 100);

    const homeCost = kwhNeeded * homeRate;
    const publicCost = kwhNeeded * publicRate;
    const monthlyHome = homeCost * chargesMonth;
    const monthlyPublic = publicCost * chargesMonth;
    const monthlySavings = monthlyPublic - monthlyHome;

    // Gas equivalent: same miles, gas car cost
    const gallonsNeeded = milesCharge / gasMpg;
    const gasCost = gallonsNeeded * gasPrice;
    const evVsGasSavings = gasCost - homeCost;

    return {
      kwhNeeded, homeCost, publicCost, monthlyHome, monthlyPublic,
      monthlySavings, gasCost, evVsGasSavings, chargePct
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

    const savings = r.evVsGasSavings > 0 ? 'save' : 'spend more';
    q('#ev-status').textContent =
      'Per charge: ' + money(r.homeCost) + ' home vs ' + money(r.publicCost) + ' public · ' +
      'Monthly home charging: ' + money(r.monthlyHome) + ' · ' +
      'EV vs gas: you ' + savings + ' ' + money(Math.abs(r.evVsGasSavings)) + ' per charge.';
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
    const txt = `EV Charging Cost: Battery ${q('#ev-battery').value} kWh, ${q('#ev-charge-from').value}%→${q('#ev-charge-to').value}%, ${num2(r.kwhNeeded)} kWh needed. Home: ${money(r.homeCost)}, Public: ${money(r.publicCost)}. Monthly home: ${money(r.monthlyHome)}. Gas equivalent: ${money(r.gasCost)}, EV saves ${money(Math.abs(r.evVsGasSavings))} per charge.`;
    navigator.clipboard.writeText(txt).then(() => {
      q('#ev-status').textContent = 'Results copied to clipboard.';
    });
  });

  q('#btn-reset').addEventListener('click', () => {
    q('#ev-battery').value = '75';
    q('#ev-charge-from').value = '20';
    q('#ev-charge-to').value = '80';
    q('#ev-efficiency').value = '90';
    q('#ev-home-rate').value = DEFAULT_HOME_RATE;
    q('#ev-public-rate').value = DEFAULT_PUBLIC_RATE;
    q('#ev-charges-month').value = '4';
    q('#ev-miles-charge').value = '250';
    q('#ev-gas-price').value = DEFAULT_GAS_PRICE;
    q('#ev-gas-mpg').value = DEFAULT_GAS_MPG;
    runAll();
    q('#ev-status').textContent = '';
  });

  runAll();
}
