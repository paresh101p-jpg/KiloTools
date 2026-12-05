/*
 * Discount Calculator — 100% client-side.
 * Compute sale price and savings from original price, discount percent or
 * flat amount. Works for single or multiple items. No server, no ads,
 * everything runs in the browser.
 */

const inputStyle = 'width:100%;padding:11px;margin-top:8px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.95rem;box-sizing:border-box;font-family:inherit;';
const selectStyle = 'width:100%;padding:10px;margin-top:8px;border:1px solid var(--border-outer);border-radius:10px;background:var(--bg);color:var(--text);font-size:0.9rem;box-sizing:border-box;font-family:inherit;';
const smallBtn = 'padding:9px 16px;border-radius:10px;border:1px solid var(--border-outer);background:var(--bg);color:var(--text);font-size:0.85rem;font-weight:700;cursor:pointer;';
const bigBtn = 'width:100%;padding:14px;border-radius:12px;border:none;background:var(--primary);color:var(--on-primary);font-size:1rem;font-weight:800;cursor:pointer;';

export function mount(container) {
  container.innerHTML = `
    <div style="display:grid;gap:14px;width:100%;min-width:0;">
      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Discount Calculator</h3>
        <p style="margin:0 0 12px;font-size:0.86rem;color:var(--muted);">Enter the original price and discount to see the sale price and savings instantly.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;">
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">Original price ($)</label>
            <input type="number" id="dc-price" placeholder="e.g. 1000" style="${inputStyle}"/>
          </div>
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">Discount type</label>
            <select id="dc-type" style="${selectStyle}">
              <option value="percent">Percentage (%)</option>
              <option value="flat">Amount ($)</option>
            </select>
          </div>
          <div>
            <label style="font-size:0.8rem;opacity:0.8;">Discount value</label>
            <input type="number" id="dc-value" placeholder="e.g. 20" style="${inputStyle}"/>
          </div>
        </div>
        <div style="margin-top:10px;">
          <label style="font-size:0.8rem;opacity:0.8;">Number of items</label>
          <input type="number" id="dc-qty" value="1" min="1" style="${inputStyle}"/>
        </div>
        <button type="button" id="dc-calc" style="${bigBtn}">Calculate</button>
        <div id="dc-note" style="margin-top:8px;font-size:0.78rem;color:var(--muted);"></div>
      </section>

      <section style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;min-width:0;">
        <h3 style="margin:0 0 12px;font-size:1.05rem;">Result</h3>
        <div id="dc-result" style="display:grid;gap:8px;font-size:0.9rem;"></div>
        <div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--border-outer);display:flex;justify-content:space-between;font-size:0.85rem;">
          <span style="color:var(--muted);">Total to pay</span>
          <span id="dc-total" style="font-weight:800;">₹0</span>
        </div>
      </section>
    </div>
  `;

  const $ = (id) => container.querySelector('#' + id);
  const fmt = (v) => v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function calc() {
    const price = parseFloat($('dc-price').value) || 0;
    const type = $('dc-type').value;
    const value = parseFloat($('dc-value').value) || 0;
    const qty = parseInt($('dc-qty').value, 10) || 1;
    if (price < 0 || value < 0 || qty < 1) {
      $('dc-note').textContent = 'Enter valid numbers.';
      $('dc-note').style.color = 'var(--danger)';
      $('dc-result').innerHTML = '';
      $('dc-total').textContent = '$0';
      return;
    }
    $('dc-note').textContent = '';

    let discountPerItem = 0;
    if (type === 'percent') {
      discountPerItem = price * (value / 100);
    } else {
      discountPerItem = value;
    }
    if (discountPerItem > price) discountPerItem = price;
    const salePerItem = price - discountPerItem;
    const totalOriginal = price * qty;
    const totalDiscount = discountPerItem * qty;
    const totalPay = salePerItem * qty;
    const savedPct = totalOriginal > 0 ? ((totalDiscount / totalOriginal) * 100).toFixed(0) : 0;

    $('dc-result').innerHTML = `
      <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border-outer);">
        <span style="color:var(--muted);">Original price (per item)</span>
        <span>$${fmt(price)}</span>
      </div>
      <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border-outer);">
        <span style="color:var(--muted);">Discount (per item)</span>
        <span style="color:var(--danger);">−$${fmt(discountPerItem)}</span>
      </div>
      <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border-outer);">
        <span style="color:var(--muted);">Sale price (per item)</span>
        <span style="font-weight:700;">$${fmt(salePerItem)}</span>
      </div>
      <div style="display:flex;justify-content:space-between;padding:8px 0;">
        <span style="color:var(--muted);">Total savings (${qty} items)</span>
        <span style="color:var(--success); font-weight:700;">₹${fmt(totalDiscount)} (−${savedPct}%)</span>
      </div>
    `;
    $('dc-total').textContent = '$' + fmt(totalPay);
  }

  $('dc-calc').addEventListener('click', calc);
  ['dc-price','dc-value','dc-qty'].forEach((id) => $(id).addEventListener('input', calc));
  $('dc-type').addEventListener('change', calc);

  calc();
}
