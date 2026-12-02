(() => {
  const PAUSE_GRACE_MS = 1500;

  const site = getSite(location.hostname);
  if (!site) return;

  let enabled = true;
  let lastInput = 0;

  function getSite(host) {
    if (host.endsWith("instagram.com")) return "instagram";
    if (host.endsWith("tiktok.com")) return "tiktok";
    if (host.endsWith("youtube.com")) return "youtube";
    return null;
  }

  function shouldKeepAlive() {
    if (!enabled) return false;
    if (site === "youtube") return location.pathname.startsWith("/shorts");
    return true;
  }

  window.addEventListener("uneaver:config", (event) => {
    try {
      const settings = JSON.parse(event.detail);
      enabled = settings.enabled && settings.sites[site] !== false;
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
