/* KiloTools — Google Analytics 4 loader (self-hosted, CSP-safe).
 * Dedicated KiloTools GA4 property (G-JTZNZ3MFRE) — not shared with
 * krishnavibez.in or ainews.krishnavibez.in. Kilotools traffic now
 * appears under its own property.
 * No inline script is used, so the strict script-src policy stays intact.
 */
(function () {
  var ID = 'G-JTZNZ3MFRE';
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = window.gtag || gtag;
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(s);
  gtag('js', new Date());
  gtag('config', ID, { anonymize_ip: true, send_page_view: true });
})();
