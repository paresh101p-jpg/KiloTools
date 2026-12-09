/* Tools Maya — Google Analytics 4 loader (self-hosted, CSP-safe).
 * Dedicated Tools Maya GA4 property (G-92DVV1X949) — not shared with
 * krishnavibez.in or ainews.krishnavibez.in. Kilotools traffic now
 * appears under its own property.
 * No inline script is used, so the strict script-src policy stays intact.
 */
(function () {
  var ID = 'G-92DVV1X949';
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
