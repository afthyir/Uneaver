(() => {
  const PAUSE_GRACE_MS = 1500;

  let enabled = false;
  let switches = {};
  let catalog = [];
  let lastInput = 0;

  function hostMatches(site, hostname) {
    return site.hosts.some(
      (host) => hostname === host || hostname.endsWith("." + host)
    );
  }

  function pathMatches(site, pathname) {
    const under = (prefix) =>
      pathname === prefix || pathname.startsWith(prefix + "/");

    if (site.onlyPaths && !site.onlyPaths.some(under)) return false;
    if (site.skipPaths && site.skipPaths.some(under)) return false;
    return true;
  }

  // checked on every call, because single-page sites change address without reloading
  function shouldKeepAlive() {
    if (!enabled) return false;

    const site = catalog.find(
      (entry) =>
        hostMatches(entry, location.hostname) &&
        pathMatches(entry, location.pathname)
    );
    return Boolean(site) && switches[site.id] !== false;
  }

  window.addEventListener("uneaver:config", (event) => {
    try {
      const config = JSON.parse(event.detail);
      catalog = config.catalog;
      enabled = config.settings.enabled;
      switches = config.settings.sites;
    } catch (error) {
      console.warn("Uneaver: could not read settings", error);
    }
  });
  window.dispatchEvent(new CustomEvent("uneaver:request"));

  const realHidden = Object.getOwnPropertyDescriptor(Document.prototype, "hidden").get;

  function fakeProperty(name, value) {
    const original = Object.getOwnPropertyDescriptor(Document.prototype, name);
    if (!original || !original.get) return;

    Object.defineProperty(Document.prototype, name, {
      configurable: true,
      enumerable: original.enumerable,
      get() {
        return shouldKeepAlive() ? value : original.get.call(this);
      },
    });
  }

  fakeProperty("hidden", false);
  fakeProperty("webkitHidden", false);
  fakeProperty("visibilityState", "visible");
  fakeProperty("webkitVisibilityState", "visible");

  const realHasFocus = Document.prototype.hasFocus;
  Document.prototype.hasFocus = function () {
    return shouldKeepAlive() ? true : realHasFocus.call(this);
  };

  function stopIfActive(event) {
    if (shouldKeepAlive()) event.stopImmediatePropagation();
  }

  for (const name of ["visibilitychange", "webkitvisibilitychange"]) {
    window.addEventListener(name, stopIfActive, true);
    document.addEventListener(name, stopIfActive, true);
  }

  // blur also fires on inputs, so only catch the window's own
  window.addEventListener(
    "blur",
    (event) => {
      if (event.target === window) stopIfActive(event);
    },
    true
  );

  for (const name of ["pointerdown", "mousedown", "touchstart", "keydown"]) {
    window.addEventListener(
      name,
      (event) => {
        if (event.isTrusted) lastInput = Date.now();
      },
      { capture: true, passive: true }
    );
  }

  document.addEventListener(
    "pause",
    (event) => {
      const video = event.target;
      if (!(video instanceof HTMLMediaElement)) return;
      if (!shouldKeepAlive() || !realHidden.call(document)) return;
      if (video.ended) return;
      if (Date.now() - lastInput < PAUSE_GRACE_MS) return;

      video.play().catch(() => {});
    },
    true
  );
})();
