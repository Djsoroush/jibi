# How Jibi works

[Back to the main page](../README.md)

## Technical details

| | |
|---|---|
| Type | Static web app (Home Screen web app / PWA manifest) |
| Code | One `index.html`: HTML, CSS and plain JavaScript, no frameworks and no build step |
| Hosting | GitHub Pages, from the `main` branch, root folder |
| Storage | `localStorage` on the device: `mp-items-local` (payments), `jibi-past` (history of deleted payments) and `mp-prefs` (language, theme, red-alert days, alert time), `jibi-splits2` (splits), `jibi-groups` (groups), `jibi-learn` (corrected receipt names); receipt photos are in IndexedDB `jibi` |
| Offline | A service worker (`sw.js`) keeps the page and fonts in Cache Storage; the receipt reader is kept there after its first download. The network is tried first, so nobody gets stuck on an old version |
| Fonts | Manrope (English) and Vazirmatn (Persian), served by Jibi itself |
| Languages | English (left-to-right) and Persian (right-to-left); dates use the Gregorian calendar in both |

**Saved payment format** (one object per payment):

| Field | Meaning |
|---|---|
| `id` | Unique id |
| `t` | Type: `card`, `bill`, `inst`, `once` |
| `n` | Name |
| `a` | Fixed amount (0 for credit cards) |
| `s` | First due date of the current schedule (`YYYY-MM-DD`) |
| `e`, `u` | Repeat every `e` units; `u` is `w` (weeks) or `m` (months) |
| `c` | Number of payments (installments, optional for bills) |
| `p` | List of paid period numbers |
| `am` | Credit cards: statement amount per period number (0: nothing to pay, so no reminder) |
| `cl` | Credit cards: the card's color on the Cards page, 0 to 5 |
| `ap` | `true` if auto pay |
| `ap0` | Auto pay covers due dates from this day (missing: all of them) |
| `pd` | The day each period was really paid, per period number (missing for older payments) |
| `h` | Payments made before the schedule was changed: due date `d`, amount `a` and paid day `w` |
| `x` | `1` in `jibi-past`: a deleted payment, with only its `h` left |
| `md` | Day of the month to come back to after a short month (29 to 31) |

## Project structure

```
jibi/
├── index.html            the whole app
├── preview.html          test page for the next version (sample data, saves nothing)
├── sw.js                 opens Jibi without internet, and hands calendar files to the iPhone
├── manifest.webmanifest  Home Screen name, colors and icons
├── icon-180.png          iPhone Home Screen icon
├── icon-192.png          app icon
├── icon-512.png          large app icon
├── screenshots/          pictures for the README (sample data) and the posters
├── tests/                automatic browser tests, run by GitHub on every change
├── tools/                makes the README pictures and posters from the test page
├── docs/                 the user guide and this page
├── vendor/               receipt reader and fonts, served by Jibi itself (nothing is sent to other sites)
│   ├── fonts/            Manrope and Vazirmatn, with their licenses
│   ├── ocr/              Tesseract.js 5.1.1 + English and French fast text models
│   └── pdf/              PDF.js 3.11.174, reads text from PDF receipts
├── CHANGELOG.md          what changed, by date
└── README.md             the main page
```

## Development

- Edit `index.html` and open it in a browser to test. There's no build step.
- **Test page:** `preview.html` (https://djsoroush.github.io/jibi/preview.html) is the next version with sample data, for trying changes on a real phone before they go live. Nothing is saved there, and it never touches the real app's data. It's the same code as `index.html` with `const PREVIEW=true;`.
- **Tests:** `npm ci`, then `npx playwright install chromium` and `npm test`. They open the test page in a real browser, with saving turned on, and GitHub runs them on every change.
- **Receipt reader (Split):** photos are straightened, cropped to the paper and cleaned of shadows on the phone, then read with Tesseract. Screenshots (light or dark mode) and PDFs are detected and handled their own way; scanned PDFs are read like photos. If the numbers don't add up to the receipt total, a second reading method is tried automatically. Subtotal, total, tax and payment lines are recognized by their wording, also with a few misread letters, so they don't become items. One item can also be read again: only the part of the photo inside the yellow box is enlarged and read up to five times in different ways, and the most frequent result wins, with extra weight if it makes the receipt match its total. The box may be imprecise: the line that fits best is chosen, the other lines inside it are offered too, and if none is inside, the nearest one is read. A reader that stops answering is replaced by a new one. Corrected names, taxed items and items with a deposit are remembered in `jibi-learn`, by item name, and used for the next receipts. A store's layout is not remembered yet.
- Push to `main`; GitHub Pages publishes it automatically.
- **Pictures:** `npm run pictures` makes every README picture and both posters again from the test page, so they only show invented sample data. Run it whenever the design changes.
- Keep stored data backward-compatible: never rename the `localStorage` keys or the payment fields above without converting old data.
