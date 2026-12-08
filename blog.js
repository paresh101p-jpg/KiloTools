/*
 * Blog pages: hide broken OG thumbnails without inline event handlers, so the
 * site can run under a strict Content-Security-Policy (script-src 'self').
 */
(() => {
  const hide = (img) => {
    if (img && img.parentElement) img.parentElement.style.display = 'none';
  };
  document.addEventListener('error', (event) => {
    const img = event.target;
    if (img instanceof HTMLImageElement && img.hasAttribute('data-hide-on-error')) hide(img);
  }, true);
  document.querySelectorAll('img[data-hide-on-error]').forEach((img) => {
    if (img.complete && img.naturalWidth === 0) hide(img);
  });

  /*
   * "Open <tool>" CTA: if the reader arrived from that same tool page, go back
   * instead of pushing a duplicate history entry (keeps back navigation a
   * single step). Delegated listener keeps the markup CSP-safe.
   */
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-open-tool]');
    if (!link) return;
    const slug = link.getAttribute('data-open-tool');
    if (!slug) return;
    if (document.referrer.includes(`?tool=${slug}`)) {
      event.preventDefault();
      history.back();
    }
  });
})();
