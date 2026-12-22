<p align="center">
  <img src="icon-512.png" width="120" alt="Jibi icon: a paid receipt with a blue check mark on yellow">
</p>

<h1 align="center">Jibi · جیبی</h1>

<p align="center">
  A simple, private payment reminder for credit cards, bills and installments.<br>
  English and فارسی · made for iPhone · no account, no server.
</p>

<p align="center">
  <b>Open the app:</b> <a href="https://djsoroush.github.io/jibi/">djsoroush.github.io/jibi</a>
</p>

---

## Screenshots

<p align="center">
  <img src="screenshots/home.png" width="230" alt="Home: next payment, days left and the next 7 days">
  <img src="screenshots/calendar.png" width="230" alt="Calendar with colored dots on due days">
  <img src="screenshots/payments.png" width="230" alt="Payments: month total by type and the full list">
</p>
<p align="center">
  <img src="screenshots/split.png" width="230" alt="Split: scan a receipt, saved groups and splits">
  <img src="screenshots/add-payment.png" width="230" alt="Add payment form with repeat schedule and Auto pay switch">
  <img src="screenshots/home-farsi.png" width="230" alt="Home screen in Persian, right to left">
</p>
<p align="center">
  <img src="screenshots/home-light.png" width="230" alt="Home screen in light mode">
</p>

| Screen | What it shows |
|---|---|
| Home | Next payment with days left, the next 7 days, one later payment |
| Calendar | Colored dot per payment type; tap a day for its list |
| Payments | Left to pay this month by type, filters, every payment |
| Split | Scan a receipt, choose who had what, settle up |
| Add payment | Type picker, repeat every N weeks/months, number of payments, Auto pay |
| فارسی | Full Persian interface, right to left |
| Light mode | Dark is the default; choose Dark, Light or Auto in Settings |

*Screenshots use sample data, not real payments.*

---

## Contents

1. [What Jibi does](#what-jibi-does)
2. [Privacy and safety](#privacy-and-safety)
3. [Install on iPhone](#install-on-iphone)
4. [How to use it](#how-to-use-it)
5. [Backup and restore](#backup-and-restore)
6. [How updates work](#how-updates-work)
7. [Technical details](#technical-details)
8. [Project structure](#project-structure)
9. [Development](#development)
10. [Changelog](#changelog)

---

## What Jibi does

Jibi (جیبی, "pocket" in Persian) keeps every payment deadline in one place, so nothing is missed.

**Four payment types, each with its own color**

| Type | Color | Notes |
|---|---|---|
| Credit card | Blue | Repeats every month on the same day. The amount is entered for each statement and counts only for that due date. |
| Bill | Orange | Repeats every N weeks or months. Can be ongoing or have a fixed number of payments. |
| Installment | Purple | Repeats every N weeks or months with a set number of payments; shows a progress bar and the last payment date. |
| One-time | Green | A single payment on one date. |

**Main features**

- **Home**: the next payment you pay by hand, with days left and a **Mark as paid** button, then the next 7 days and one later payment.
- **Calendar**: colored dots by type on each due day; tap a day for its list, or see the whole month.
- **Payments**: left to pay this month by type (switch months with ‹ ›), filters for each type, and every payment. Tap one to edit or delete it.
- **Split**: photograph a receipt (or use a PDF, pasted text or typing) and share the cost in three steps: check the receipt, who had what, settle up. Receipts are read on the phone. Groups of friends can be saved.
- **Repeat schedules**: every 1, 2, 3… weeks or months.
- **Auto pay** switch for each payment: marked paid automatically on the due date, never shown in red, still counted in totals.
- **Credit card statements**: tap **Add amount** to enter each month's statement balance. Each amount belongs only to its own due date and is never carried over to the next month; a card without an amount counts as $0 until you add it, so monthly totals stay correct.
- **Red alerts**: choose how many days before a deadline a payment turns red (1, 2, 3, 5 or 7 days).
- **English / فارسی** switch with full right-to-left layout.
- **Phone-first**: bottom tab bar, big touch targets, no pinch or double-tap zoom.
- **Dark by default**, with Dark, Light and Auto in Settings.

## Privacy and safety

- **Your data never leaves your phone.** Payments are saved in the browser storage of the device you use (the Home Screen app). Nothing is sent to GitHub, a server or anyone else.
- **This repository holds only the empty app code.** Anyone who opens the link sees a blank app, never your list.
- **No accounts, no tracking, no analytics, no cookies.**
- **HTTPS** is enforced by GitHub Pages, so the app can't be changed on its way to your phone.
- The only outside request is to **Google Fonts** (for the Manrope and Vazirmatn fonts). It never includes your data.
- **Never enter card numbers, account numbers or passwords.** Jibi doesn't need them; a name like "CIBC Visa" is enough.
- Commits use GitHub's private `noreply` email address.

## Install on iPhone

1. Open **https://djsoroush.github.io/jibi/** in **Safari**.
2. Tap **Share** → **Add to Home Screen** → **Add**.
3. Open **Jibi** from the yellow receipt icon.

Always open Jibi from the Home Screen icon: that copy is where your list is saved. Deleting the icon deletes its data, so keep a backup.

## How to use it

**Add a payment:** tap the yellow **+** button, pick a type, then fill in:

- **Name**, e.g. "CIBC Visa", "Rent", "Best Buy laptop".
- **Amount** (not needed for credit cards).
- **Next due date**: for credit cards, use the *Payment due date* on the statement, not the statement date.
- **Repeats every** N weeks or months (bills and installments).
- **Payments left** (installments) or **Number of payments** (bills; leave empty if ongoing).
- **Auto pay** if the payment is taken automatically.

**Credit cards each month:** when the statement arrives, tap **Add amount** on that card's due date and enter the statement balance. The amount counts only for that month. Paying the full statement balance avoids interest.

**Mark as paid:** tap **Mark as paid** on any payment you pay by hand. Tap again to undo.

**Edit or delete:** tap a payment, then **Edit** or **Delete** (a 6-second **Undo** appears after deleting).

## Backup and restore

Your list lives only on your phone, so back it up now and then:

- **Settings** → **Back up my data** saves payments, splits and groups in a file called `jibi-backup-YYYY-MM-DD.json` (save it to Files or iCloud Drive). Receipt photos are not included.
- **Restore from backup** loads that file, e.g. on a new phone.

## How updates work

- The app loads its newest version from GitHub each time you open it, so updates arrive automatically (GitHub Pages can take up to about 10 minutes).
- Your saved list is stored separately from the app code, so updates never erase it. Every change keeps old data compatible.
- Jibi needs an internet connection to open (no offline mode yet).

## Technical details

| | |
|---|---|
| Type | Static web app (Home Screen web app / PWA manifest) |
| Code | One `index.html`: HTML, CSS and plain JavaScript, no frameworks and no build step |
| Hosting | GitHub Pages, from the `main` branch, root folder |
| Storage | `localStorage` on the device: `mp-items-local` (payments) and `mp-prefs` (language, theme, red-alert days), `jibi-splits2` (splits), `jibi-groups` (groups), `jibi-learn` (corrected receipt names); receipt photos are in IndexedDB `jibi` |
| Fonts | Manrope (English) and Vazirmatn (Persian) from Google Fonts |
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
| `am` | Credit cards: statement amount per period number |
| `ap` | `true` if auto pay |

## Project structure

```
jibi/
├── index.html            the whole app
├── preview.html          test page for the next version (sample data, saves nothing)
├── manifest.webmanifest  Home Screen name, colors and icons
├── icon-180.png          iPhone Home Screen icon
├── icon-192.png          app icon
├── icon-512.png          large app icon
├── screenshots/          app screenshots for this README (sample data)
├── vendor/               receipt reader, served by Jibi itself (nothing is sent to other sites)
│   ├── ocr/              Tesseract.js 5.1.1 + English and French fast text models
│   └── pdf/              PDF.js 3.11.174, reads text from PDF receipts
└── README.md             this file
```

## Development

- Edit `index.html` and open it in a browser to test. There's no build step.
- **Test page:** `preview.html` (https://djsoroush.github.io/jibi/preview.html) is the next version with sample data, for trying changes on a real phone before they go live. Nothing is saved there, and it never touches the real app's data. It's the same code as `index.html` with `const PREVIEW=true;`.
- **Receipt reader (Split):** photos are straightened, cropped to the paper and cleaned of shadows on the phone, then read with Tesseract. Screenshots (light or dark mode) and PDFs are detected and handled their own way; scanned PDFs are read like photos. If the numbers don't add up to the receipt total, a second reading method is tried automatically.
- Push to `main`; GitHub Pages publishes it automatically.
- Screenshots are taken in preview mode (sample data) at 390×844, 2× scale, with headless Chrome. Retake them whenever the design changes.
- Keep stored data backward-compatible: never rename the `localStorage` keys or the payment fields above without converting old data.

## Changelog

**2026-12-22**
- New icon and logo: a paid receipt with a blue check mark on yellow.
- New design for every screen, dark by default, with a Settings sheet.
- Split: read receipts on the phone, share costs, save groups.
- Backup includes splits and groups; old receipt photos can be deleted.
- Fixed: editing a payment that repeats every N weeks no longer changes it to months.

**2026-12-19**
- Credit card amounts now count only for their own due date (no carry-over estimates); README screenshots added.
- Chart: month switcher (‹ ›) and paid vs. left to pay (center amount, faded paid parts, progress bar).
- Auto pay switch for each payment.
- Credit cards: amount entered per statement, with ≈ estimates from the last amount.
- A color for each payment type everywhere.
- New Home screen: next-payment card, quick totals, "By type" chart, one "Coming up" entry per payment.
- Logo and name in the header; red Home icon; zoom disabled on phones.
- First version: cards, bills, installments and one-time payments; repeat every N weeks or months; calendar; sticky closest-deadline bar; English/Persian; backup and restore; pocket app icon.
