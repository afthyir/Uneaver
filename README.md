## This extension is under review by Chrome, Firefox and Opera.
Once they are accepted the links will be in the README.md!

# Uneaver

Keeps Instagram Reels, TikTok and YouTube Shorts playing when you switch tabs, minimise the window or click away.

Uneaver is a small, dependency-free browser extension. There is no build step, no tracking and no network access. Everything runs locally in your browser.

## Features

- Videos keep playing in the background on Instagram, TikTok and YouTube Shorts
- A panel with a switch for each platform, plus one master switch
- Turn a platform off and it pauses exactly like it normally does
- Settings sync across your devices through your browser account
- Follows your system light or dark theme

## Install

Chrome, Edge, Brave and other Chromium browsers:

1. Download or clone this repository.
2. Open `chrome://extensions` and switch on **Developer mode**.
3. Choose **Load unpacked** and select the project folder.
4. Pin Uneaver to your toolbar and click it to open the panel.

Firefox 140 or newer: open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on** and pick `manifest.json`.

Safari needs the extension wrapped in an app first. See [PUBLISHING.md](PUBLISHING.md).

## How it works

Websites pause video when a tab is hidden. They find out by reading the Page Visibility API and by listening for window focus events. Uneaver runs inside the page before the site's own code and does three things while a platform is switched on:

1. Makes `document.hidden`, `document.visibilityState` and `document.hasFocus()` report that the page is visible and focused.
2. Stops `visibilitychange` and window `blur` events from reaching the site.
3. As a safety net, resumes any video that pauses on its own while the tab is hidden. A pause within a moment of your own click or key press is treated as your choice and left alone.

On YouTube only Shorts are affected. Regular videos behave normally.

## Project structure

```
Uneaver/
  manifest.json            Extension manifest (Manifest V3)
  icons/                   Toolbar and store icons
  src/
    content/
      keepalive.js         Runs in the page, keeps videos playing
      bridge.js            Passes saved settings into the page
    popup/
      popup.html           Panel markup
      popup.css            Panel styles
      popup.js             Panel behaviour
    shared/
      settings.js          Loading and saving settings
  PUBLISHING.md            Steps for each browser store
```

## Adding a platform

1. Add its address to `host_permissions` and both `matches` lists in `manifest.json`.
2. Add a default to `UneaverSettings.DEFAULTS` in `src/shared/settings.js`.
3. Teach `detectSite` and `isActive` in `src/content/keepalive.js` about it.
4. Add an entry to `SITES` and an icon to `ICONS` in `src/popup/popup.js`.

## Known limitations

- Pausing with a hardware media key while the tab is in the background will be undone, because the browser reports it like any other automatic pause.
- Sites change their code often. If a platform starts pausing again, please open an issue.
- Keeping video playing in hidden tabs uses a little more battery and data.

## Contributing

Issues and pull requests are welcome. Keep the code plain and readable, comment the why rather than the what, and avoid adding dependencies.

## License

MIT. See [LICENSE](LICENSE).
