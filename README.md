# Uneaver

Keeps videos playing when you switch tabs, minimise the window or click away.

Uneaver is a small browser extension with no dependencies, no build step, no tracking and no network access. Everything runs locally in your browser.

## Supported sites

Instagram Reels, TikTok, YouTube, YouTube Shorts, X, Facebook, Threads, Reddit, Snapchat Spotlight, Pinterest, LinkedIn and Twitch.

The popup shows Instagram Reels, TikTok and YouTube up front and tucks the rest under "Show more". If you open the popup while you are on one of the hidden sites, it moves to the top of the list by itself.

## Features

- Videos keep playing in the background on every site above
- A switch for each site, plus a master switch
- Turn a site off and it pauses like it normally does
- YouTube and YouTube Shorts are separate switches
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

Websites pause video when a tab is hidden. They find out by reading the Page Visibility API and by listening for window focus events. Uneaver runs inside the page before the site's own code and does three things while a site is switched on:

1. Makes `document.hidden`, `document.visibilityState` and `document.hasFocus()` report that the page is visible and focused.
2. Stops `visibilitychange` and window `blur` events from reaching the site.
3. As a safety net, resumes any video that pauses on its own while the tab is hidden. A pause within a moment of your own click or key press is treated as your choice and left alone.

## Project structure

```
Uneaver/
  manifest.json            Extension manifest (Manifest V3)
  icons/                   Toolbar and store icons
  scripts/
    check-manifest.js      Checks that manifest.json covers every site
  src/
    content/
      keepalive.js         Runs in the page, keeps videos playing
      bridge.js            Passes saved settings into the page
    popup/
      popup.html           Panel markup
      popup.css            Panel styles
      popup.js             Panel behaviour
      icons.js             Icon shapes for each site
    shared/
      sites.js             The list of supported sites
      settings.js          Loading and saving settings
  PUBLISHING.md            Steps for each browser store
```

## Adding a site

1. Add an entry to the list in `src/shared/sites.js`. Give it an id, a name, a short description and its hosts. Use `onlyPaths` or `skipPaths` if it only applies to part of a site. Set `primary: true` to keep it in the main list.
2. Add its icon to `src/popup/icons.js`, using the same id.
3. Add its address to `host_permissions` and both `matches` lists in `manifest.json`, then run `node scripts/check-manifest.js` to confirm nothing is missing.

## Known limitations

- Pausing with a hardware media key while the tab is in the background will be undone, because the browser reports it like any other automatic pause.
- Sites change their code often. If one starts pausing again, please open an [issue](https://github.com/afthyir/Uneaver/issues).
- Not every site pauses hidden tabs in the first place, so on some of them you may notice no difference.
- Keeping video playing in hidden tabs uses a little more battery and data.

## Contributing

Issues and pull requests are welcome. Keep the code plain and readable, comment the why rather than the what, and avoid adding dependencies.

## License

MIT. See [LICENSE](LICENSE).
