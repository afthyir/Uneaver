# Publishing Uneaver

The same code ships to every browser. Only the packaging and the store differ.

## Before you start

- Put the files at the root of the zip, with `manifest.json` at the top level and no wrapping folder:

  ```
  zip -r ../uneaver-store.zip . -x ".git/*" "*.DS_Store" "*.md" "LICENSE"
  ```

- Write a short privacy policy page. Uneaver collects nothing, and the only thing it stores is your switch settings in browser sync storage.
- Prepare 1280x800 screenshots of the panel and a short description. Each store lists the exact image sizes it wants on its form.
- Bump `version` in `manifest.json` for every new upload.

## Chrome Web Store

1. Register at the Chrome Web Store developer dashboard and pay the one-time registration fee.
2. Click **Add new item** and upload the zip.
3. Fill in the Store Listing, Privacy and Distribution tabs. On Privacy, state the single purpose (keeping short videos playing in background tabs), justify the host permissions, and declare that no user data is collected.
4. Click **Submit for Review**.

## Microsoft Edge Add-ons

1. Sign in to Partner Center with a Microsoft account and enrol in the Microsoft Edge program. There is no registration fee.
2. Choose **Create new extension** and upload the same zip.
3. Fill in Availability, Properties, Store listings and Privacy, then submit.

## Firefox (addons.mozilla.org)

1. Check the build first: `npx web-ext lint` from the project folder.
2. Sign in at the Add-on Developer Hub and choose **Submit a New Add-on**.
3. Pick **On this site** for a public listing, or **On your own** to get a signed file you host yourself.
4. Upload the zip. The code is not minified or generated, so no separate source upload is needed.
5. Fill in the listing and submit.

The Firefox keys in `manifest.json` (`id`, `strict_min_version` and `data_collection_permissions`) are required for this. Chromium browsers ignore them.

## Safari

Safari extensions ship inside a macOS or iOS app, sold through the App Store.

1. Join the Apple Developer Program.
2. On a Mac with Xcode, run:

   ```
   xcrun safari-web-extension-converter /path/to/uneaver --app-name Uneaver --bundle-identifier com.yourname.uneaver
   ```

3. Open the generated Xcode project, set your signing team and run it. In Safari, turn the extension on under Settings, then Extensions, and allow it on instagram.com, tiktok.com and youtube.com.
4. Test properly, especially that the page-level overrides work in Safari and on iPhone.
5. Archive the app, upload it to App Store Connect and submit it for review.

Apple also offers a web-based packager in App Store Connect that works without a Mac, but you still need the Developer Program.
