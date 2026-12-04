(() => {
  const CACHE_KEY = '__redmine_dark_ext_detected';
  const hostname = window.location.hostname;

  let cssApplied = false;
  let jsApplied = false;
  let detectedRedmine = false;
  let tempBgApplied = false;

  function readCache() {
    try {
      return window.localStorage.getItem(CACHE_KEY) === '1';
    } catch {
      return false;
    }
  }

  function writeCache(isRedmine) {
    try {
      if (isRedmine) {
        window.localStorage.setItem(CACHE_KEY, '1');
      } else {
        window.localStorage.removeItem(CACHE_KEY);
      }
    } catch {
      // Ignoruj błędy dostępu do localStorage
    }
  }

  function setTempDarkBg() {
    if (document.documentElement) {
      document.documentElement.style.backgroundColor = '#121212';
      tempBgApplied = true;
    }
  }

  function clearTempDarkBg() {
    if (tempBgApplied && document.documentElement) {
      document.documentElement.style.removeProperty('background-color');
      tempBgApplied = false;
    }
  }

  function detectRedmine() {
    // 1. Standardowy meta tag Redmine
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && /\bredmine\b/i.test(metaDesc.getAttribute('content') || '')) {
      return true;
    }

    // 2. Meta keywords charakterystyczne dla Redmine
    const metaKeywords = document.querySelector('meta[name="keywords"]');
    if (metaKeywords) {
      const kw = (metaKeywords.getAttribute('content') || '').toLowerCase();
      if (kw.includes('issue') && kw.includes('bug') && kw.includes('tracker')) {
        return true;
      }
    }

    // 3. Charakterystyczna struktura DOM Redmine
    const hasTopMenu = Boolean(document.getElementById('top-menu'));
    const hasHeader = Boolean(document.getElementById('header'));
    const hasWrapper = Boolean(document.getElementById('wrapper'));
    const hasMain = Boolean(document.getElementById('main'));

    if (hasWrapper && hasTopMenu && (hasHeader || hasMain)) {
      return true;
    }

    // 4. Klasy body: controller-* oraz action-* w połączeniu z elementami Redmine
    if (document.body) {
      const cls = document.body.className || '';
      const hasControllerAndAction = /\bcontroller-[\w-]+\b/.test(cls) && /\baction-[\w-]+\b/.test(cls);
      if (
        hasControllerAndAction &&
        (hasTopMenu || hasHeader || document.getElementById('quick-search') || document.getElementById('login-form'))
      ) {
        return true;
      }
    }

    // 5. Stopka Redmine
    const footer = document.getElementById('footer');
    if (footer) {
      if (footer.querySelector('a[href*="redmine.org"]') || /powered by redmine/i.test(footer.textContent || '')) {
        return true;
      }
    }

    return false;
  }

  function requestCss(detected) {
    if (cssApplied) return Promise.resolve(true);
    cssApplied = true;

    return new Promise((resolve) => {
      chrome.runtime.sendMessage(
        { type: 'APPLY_CSS', hostname, detected },
        (response) => {
          const applied = Boolean(!chrome.runtime.lastError && response?.applied);
          if (!applied) {
            cssApplied = false;
          }
          clearTempDarkBg();
          resolve(applied);
        }
      );
    });
  }

  function requestRemoveCss() {
    cssApplied = false;
    clearTempDarkBg();
    chrome.runtime.sendMessage({ type: 'REMOVE_CSS', hostname }, () => {
      void chrome.runtime.lastError;
    });
  }

  function requestJs(detected) {
    if (jsApplied) return;
    jsApplied = true;

    chrome.runtime.sendMessage(
      { type: 'APPLY_JS', hostname, detected },
      (response) => {
        if (chrome.runtime.lastError || !response?.applied) {
          jsApplied = false;
        }
      }
    );
  }

  // Szybka ścieżka na document_start, aby uniknąć białego błysku (FOUC) na znanych domenach Redmine
  if (readCache()) {
    setTempDarkBg();
    requestCss(true);
  }

  async function onDomReady() {
    detectedRedmine = detectRedmine();
    writeCache(detectedRedmine);

    if (detectedRedmine) {
      await requestCss(true);
      requestJs(true);
    } else {
      // Sprawdź, czy użytkownik wymusił domenę (force_on) w popupie
      const forcedApplied = await requestCss(false);
      if (forcedApplied) {
        requestJs(false);
      } else if (cssApplied) {
        requestRemoveCss();
      } else {
        clearTempDarkBg();
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onDomReady, { once: true });
  } else {
    onDomReady();
  }

  // Odpowiedź dla popupu z informacją, czy strona została automatycznie rozpoznana jako Redmine
  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message.type === 'GET_DETECTION_STATUS') {
      sendResponse({ detected: detectedRedmine });
    }
  });
})();
