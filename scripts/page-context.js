/**
 * Własne skrypty JS uruchamiane w głównym kontekście strony Redmine (world: MAIN).
 * Masz tutaj bezpośredni dostęp do obiektów strony, np. window.jQuery, window.$,
 * zmiennych globalnych pluginów Redmine itp.
 */
(() => {
  if (window.__redmineDarkPageContextLoaded) return;
  window.__redmineDarkPageContextLoaded = true;

  // Tutaj możesz dopisywać skrypty wymagające dostępu do window strony Redmine.
  // Przykład:
  // if (typeof window.jQuery === 'function') {
  //   console.log('[Redmine Dark] jQuery version:', window.jQuery.fn.jquery);
  // }
})();
