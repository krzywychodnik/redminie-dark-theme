/**
 * Własne skrypty JS uruchamiane na każdej wykrytej stronie Redmine
 * (środowisko ISOLATED: pełny dostęp do DOM + API rozszerzenia chrome.*).
 *
 * Dodaj tutaj własny kod — wykona się automatycznie po załadowaniu DOM.
 */
(() => {
  if (window.__redmineDarkCustomJsLoaded) return;
  window.__redmineDarkCustomJsLoaded = true;

  // Tutaj możesz dopisywać własne funkcje modyfikujące DOM Redmine.
  // Przykład:
  // console.log('[Redmine Dark] Custom JS aktywny na:', window.location.href);
})();
