# Sigma Career Academy — Google Review App

A static, mobile-first web app that helps Sigma Career Academy (Sindhudurg) students
scan a QR code or tap a button to leave a Google review, with honest review
inspiration examples alongside.

No backend, no build step, no paid libraries — just HTML, CSS and vanilla JS.
The only external resources are Google Fonts and the `qrcode.js` library, both
loaded from a CDN at runtime.

## Files

```
index.html          Markup — header, QR/CTA panel, inspiration panel, admin modal
style.css            All styling: theme tokens, layout, animations, dark mode
script.js            App logic: rendering, search, filters, favorites, admin, PWA
manifest.json         PWA manifest
service-worker.js     Offline cache-first service worker
icons/                App icons (192, 512, apple-touch)
```

## Deploying to Netlify

1. Drag the whole `sigma-review-app` folder onto **Netlify Drop**
   (https://app.netlify.com/drop), or connect the folder as a Git repo and
   deploy with build command `none` and publish directory `.`
2. That's it — no environment variables, no build step required.

## Changing the Google review link

Two ways:

- **Admin panel (no redeploy needed):** tap the small ⚙ icon in the bottom-right
  corner of the page, log in with `sigma123`, paste the new review URL, and
  save. It's stored in the visitor's browser via LocalStorage and regenerates
  the QR code instantly.
- **Permanent default (recommended before first deploy):** open `script.js`
  and edit the `DEFAULT_REVIEW_URL` constant near the top of the file.

## Admin panel

Hidden ⚙ button, bottom-right corner → password `sigma123`.

From there you can:
- Change the Google review URL
- Upload a logo (replaces the placeholder "S" badge)
- Add / delete review examples
- Export all examples as JSON, or import a JSON file
- Reset examples back to the built-in defaults

All admin data is stored in the browser's LocalStorage — there is no shared
database, so changes made in the admin panel apply per-device/per-browser.
If you need the same content on every visitor's device, edit the
`DEFAULT_REVIEWS` array directly in `script.js` before deploying.

## Notes on the review examples

Per the brief, the app explicitly discourages copy-paste reviews. The banner
at the top of the inspiration panel and the "example review" label on every
card make clear these are prompts for a genuinely-worded review, not text to
paste verbatim into Google.

## Customizing icons

`icons/icon-192.png`, `icons/icon-512.png` and `icons/apple-touch-icon.png`
are simple placeholder badges (black circle, gold ring, red star). Swap them
for the academy's real logo at the same file names and dimensions — no other
changes needed.
