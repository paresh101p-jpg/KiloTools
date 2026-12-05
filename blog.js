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
})();
