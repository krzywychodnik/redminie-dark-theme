const DEFAULT_SETTINGS = {
  globalEnabled: true,
  customJsEnabled: true,
  siteOverrides: {} // { [hostname]: 'force_on' | 'force_off' }
};

async function getSettings() {
  const stored = await chrome.storage.local.get(DEFAULT_SETTINGS);
  return {
    globalEnabled: stored.globalEnabled ?? true,
    customJsEnabled: stored.customJsEnabled ?? true,
    siteOverrides: stored.siteOverrides ?? {}
  };
}

function shouldApplyForHost(settings, hostname, detected) {
  if (!settings.globalEnabled) return false;
  const override = settings.siteOverrides[hostname];
  if (override === 'force_off') return false;
  if (override === 'force_on') return true;
  return Boolean(detected);
}

async function insertDarkCss(tabId) {
  try {
    await chrome.scripting.insertCSS({
      target: { tabId },
      files: ['styles/dark-redmine.css']
    });
    return true;
  } catch (err) {
    // Restricted URLs (chrome://, edge://, about:, etc.)
    return false;
  }
}

async function removeDarkCss(tabId) {
  try {
    await chrome.scripting.removeCSS({
      target: { tabId },
      files: ['styles/dark-redmine.css']
    });
    return true;
  } catch (err) {
    return false;
  }
}

async function injectCustomScripts(tabId) {
  try {
    // 1. Skrypt w izolowanym środowisku rozszerzenia (dostęp do DOM)
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ['scripts/custom.js'],
      world: 'ISOLATED'
    });

    // 2. Skrypt w kontekście samej strony (dostęp do window, jQuery Redmine itp.)
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ['scripts/page-context.js'],
      world: 'MAIN'
    });
    return true;
  } catch (err) {
    return false;
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  (async () => {
    const settings = await getSettings();

    if (message.type === 'APPLY_CSS' && sender.tab?.id != null) {
      const apply = shouldApplyForHost(settings, message.hostname, message.detected);
      if (apply) {
        const ok = await insertDarkCss(sender.tab.id);
        sendResponse({ applied: ok });
      } else {
        sendResponse({ applied: false });
      }
      return;
    }

    if (message.type === 'REMOVE_CSS' && sender.tab?.id != null) {
      await removeDarkCss(sender.tab.id);
      sendResponse({ removed: true });
      return;
    }

    if (message.type === 'APPLY_JS' && sender.tab?.id != null) {
      const apply =
        settings.customJsEnabled &&
        shouldApplyForHost(settings, message.hostname, message.detected);
      if (apply) {
        const ok = await injectCustomScripts(sender.tab.id);
        sendResponse({ applied: ok });
      } else {
        sendResponse({ applied: false });
      }
      return;
    }

    if (message.type === 'GET_POPUP_STATE') {
      const { tabId, hostname } = message;
      let detected = false;
      try {
        const res = await chrome.tabs.sendMessage(tabId, { type: 'GET_DETECTION_STATUS' });
        detected = Boolean(res?.detected);
      } catch {
        detected = false;
      }

      const active = shouldApplyForHost(settings, hostname, detected);
      sendResponse({
        settings,
        detected,
        active,
        override: settings.siteOverrides[hostname] || 'auto'
      });
      return;
    }

    if (message.type === 'SET_GLOBAL_ENABLED') {
      settings.globalEnabled = Boolean(message.enabled);
      await chrome.storage.local.set({ globalEnabled: settings.globalEnabled });

      if (message.tabId != null) {
        const active = shouldApplyForHost(settings, message.hostname, message.detected);
        if (active) {
          await insertDarkCss(message.tabId);
        } else {
          await removeDarkCss(message.tabId);
        }
      }
      sendResponse({ ok: true });
      return;
    }

    if (message.type === 'SET_CUSTOM_JS_ENABLED') {
      settings.customJsEnabled = Boolean(message.enabled);
      await chrome.storage.local.set({ customJsEnabled: settings.customJsEnabled });
      sendResponse({ ok: true });
      return;
    }

    if (message.type === 'SET_SITE_OVERRIDE') {
      const { hostname, mode, tabId, detected } = message;
      const nextOverrides = { ...settings.siteOverrides };
      if (mode === 'auto') {
        delete nextOverrides[hostname];
      } else {
        nextOverrides[hostname] = mode; // 'force_on' | 'force_off'
      }
      settings.siteOverrides = nextOverrides;
      await chrome.storage.local.set({ siteOverrides: nextOverrides });

      if (tabId != null) {
        const active = shouldApplyForHost(settings, hostname, detected);
        if (active) {
          await insertDarkCss(tabId);
          if (settings.customJsEnabled) {
            await injectCustomScripts(tabId);
          }
        } else {
          await removeDarkCss(tabId);
        }
      }
      sendResponse({ ok: true });
      return;
    }
  })();

  return true; // keep message channel open for async response
});
