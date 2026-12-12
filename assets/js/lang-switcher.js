/*! Lang Switcher — Tools Maya. Attaches change listeners to language <select>
   dropdowns on generated i18n pages without any inline event handlers. */
(function () {
  document.querySelectorAll('select[data-lang-switcher]').forEach(function (select) {
    select.addEventListener('change', function () {
      if (this.value) {
        location.href = this.value;
      }
    });
  });
})();
