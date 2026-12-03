(() => {
  function send(settings) {
    // a string, because objects don't survive the trip into the page
    const detail = JSON.stringify({ settings, catalog: UneaverSites.list });
    window.dispatchEvent(new CustomEvent("uneaver:config", { detail }));
  }

  function sendSaved() {
    UneaverSettings.load().then(send);
  }

  window.addEventListener("uneaver:request", sendSaved);
  sendSaved();
  UneaverSettings.onChange(send);
})();
