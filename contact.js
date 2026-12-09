/*
 * Contact page: turn the form into a prefilled email draft. Kept in an
 * external file so the site can use script-src 'self' without unsafe-inline.
 */
(() => {
  const form = document.getElementById('contact-form');
  if (!form) return;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = document.getElementById('c-name').value.trim();
    const topic = document.getElementById('c-topic').value;
    const msg = document.getElementById('c-msg').value.trim();
    const subject = encodeURIComponent('[Tools Maya] ' + topic + ' — ' + name);
    const body = encodeURIComponent('Name: ' + name + '\nTopic: ' + topic + '\n\n' + msg);
    window.location.href = 'mailto:support@krishnavibez.in?subject=' + subject + '&body=' + body;
  });
})();
