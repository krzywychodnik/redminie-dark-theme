document.addEventListener('DOMContentLoaded', async () => {
  const statusBadge = document.getElementById('status-badge');
  const hostnameEl = document.getElementById('hostname');
  const detectedEl = document.getElementById('detected');
  const toggleGlobal = document.getElementById('toggle-global');
  const toggleJs = document.getElementById('toggle-js');
  const modeButtons = Array.from(document.querySelectorAll('.mode-btn'));

  let currentTabId = null;
  let currentHostname = null;
  let isDetected = false;

  async function refreshState() {
    if (currentTabId == null || !currentHostname) {
      statusBadge.textContent = 'Nieaktywny';
      statusBadge.classList.remove('active');
      hostnameEl.textContent = 'Strona systemowa';
      detectedEl.textContent = 'Nie';
      modeButtons.forEach((btn) => {
        btn.disabled = true;
      });
      return;
    }

    const state = await chrome.runtime.sendMessage({
      type: 'GET_POPUP_STATE',
      tabId: currentTabId,
      hostname: currentHostname
    });

    if (!state) return;

    isDetected = Boolean(state.detected);
    hostnameEl.textContent = currentHostname;
    detectedEl.textContent = isDetected ? 'Tak' : 'Nie';

    toggleGlobal.checked = Boolean(state.settings.globalEnabled);
    toggleJs.checked = Boolean(state.settings.customJsEnabled);

    if (state.active) {
      statusBadge.textContent = 'Aktywny';
      statusBadge.classList.add('active');
    } else {
      statusBadge.textContent = 'Nieaktywny';
      statusBadge.classList.remove('active');
    }

    modeButtons.forEach((btn) => {
      btn.disabled = false;
      btn.classList.toggle('selected', btn.dataset.mode === state.override);
    });
  }

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab && tab.id != null && tab.url) {
    try {
      const url = new URL(tab.url);
      if (url.protocol === 'http:' || url.protocol === 'https:') {
        currentTabId = tab.id;
        currentHostname = url.hostname;
      }
    } catch {
      // Nieprawidłowy URL
    }
  }

  await refreshState();

  toggleGlobal.addEventListener('change', async () => {
    await chrome.runtime.sendMessage({
      type: 'SET_GLOBAL_ENABLED',
      enabled: toggleGlobal.checked,
      tabId: currentTabId,
      hostname: currentHostname,
      detected: isDetected
    });
    await refreshState();
  });

  toggleJs.addEventListener('change', async () => {
    await chrome.runtime.sendMessage({
      type: 'SET_CUSTOM_JS_ENABLED',
      enabled: toggleJs.checked
    });
    await refreshState();
  });

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!currentHostname) return;
      await chrome.runtime.sendMessage({
        type: 'SET_SITE_OVERRIDE',
        hostname: currentHostname,
        mode: btn.dataset.mode,
        tabId: currentTabId,
        detected: isDetected
      });
      await refreshState();
    });
  });
});
