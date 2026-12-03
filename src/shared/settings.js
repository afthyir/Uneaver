const UneaverSettings = (() => {
  const DEFAULTS = {
    enabled: true,
    sites: Object.fromEntries(UneaverSites.list.map((site) => [site.id, true])),
  };

  async function load() {
    const stored = await chrome.storage.sync.get(DEFAULTS);
    return {
      enabled: stored.enabled,
      sites: { ...DEFAULTS.sites, ...stored.sites },
    };
  }

  function save(settings) {
    return chrome.storage.sync.set(settings);
  }

  function onChange(callback) {
    chrome.storage.onChanged.addListener((_changes, area) => {
      if (area === "sync") load().then(callback);
    });
  }

  return { DEFAULTS, load, save, onChange };
})();
