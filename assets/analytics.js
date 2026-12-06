/* KiloTools — Google Analytics 4 loader (self-hosted, CSP-safe).
 * The measurement ID is shared with the krishnavibez.in property, so
 * kilotools.krishnavibez.in traffic appears under its own hostname dimension.
 * No inline script is used, so the strict script-src policy stays intact.
 */
(function () {
  var ID = 'G-M7W6128K1Z';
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
