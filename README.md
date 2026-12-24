<p align="center">
  <img src="screenshots/banner.jpg" alt="Jibi: Never miss a payment. Reminders for cards, bills and installments, and easy bill splitting with friends." width="100%">
</p>

<p align="center">
  A simple, private reminder for credit cards, bills and installments, with receipt splitting built in.<br>
  <b>Open the app: <a href="https://djsoroush.github.io/jibi/">djsoroush.github.io/jibi</a></b>
</p>

<p align="center">
  <img alt="iPhone Home Screen app" src="https://img.shields.io/badge/iPhone-Home%20Screen%20app-FFD84A?style=flat-square">
  <img alt="Free" src="https://img.shields.io/badge/cost-free-101418?style=flat-square">
  <img alt="English and Persian" src="https://img.shields.io/badge/English-%D9%81%D8%A7%D8%B1%D8%B3%DB%8C-3D7BFF?style=flat-square">
  <img alt="No framework" src="https://img.shields.io/badge/vanilla-HTML%20%C2%B7%20CSS%20%C2%B7%20JS-EDEDF2?style=flat-square">
</p>

---

## 💡 Why Jibi

Jibi (جیبی, "pocket" in Persian) keeps every payment date in one place. Open it and the next payment is right on top, with the days left. No account, no ads, and your data stays on your phone.

## 📱 A quick look

<p align="center"><img src="screenshots/screens.jpg" alt="Home, Calendar, Payments, Split and Settle up screens" width="100%"></p>
<p align="center"><img src="screenshots/more.jpg" alt="Welcome tour, Add a payment, the Persian version and light mode" width="85%"></p>

<sub><b>Every name and amount in these pictures is invented.</b> Jibi has no server and no accounts: what you enter stays on your own phone, and nobody else can see it, not even me.</sub>

## ✨ Features

**Never miss a date**
- **Home:** your next payment with days left, the next 7 days, and one later payment
- **Red alert:** a payment turns red 1, 2, 3, 5 or 7 days before it's due; you choose
- **Calendar:** colored dots on due days; tap a day to see its payments
- **Payments:** what's left to pay this month, by type, and your full list
- **Calendar reminders (optional):** add one payment or all of them to your phone's own calendar, with an alert some days before and on the due date, at the time you choose
- **Works without internet:** after the first visit, Jibi opens and saves changes on the metro or in airplane mode

**Four kinds of payment**

| Type | Color | How it works |
|---|---|---|
| Credit card | Blue | Every month on the same day. You add each statement's amount, and it counts only for that due date. |
| Bill | Orange | Every N weeks or months, ongoing or for a set number of payments. |
| Installment | Purple | Every N weeks or months, with a progress bar and the last payment date. |
| One-time | Green | A single payment on one date. |

Turn on **Auto pay** for payments taken automatically: they're marked paid on the due date.

**Split a receipt**
- Take one photo or several, or use a PDF, pasted text or typing
- Tap who had what, and Jibi works out who pays whom
- Save groups of friends for next time
- Receipts are read on the phone, even without internet; the photo isn't sent anywhere

**Look and feel**
- Dark by default, with Light and Auto in Settings
- English and فارسی, with a full right-to-left layout
- A short **welcome tour** the first time; replay it from **Settings**

## 📲 Install on iPhone

1. Open **https://djsoroush.github.io/jibi/** in **Safari**.
2. Tap **Share** → **Add to Home Screen** → **Add**.
3. Open **Jibi** from the yellow receipt icon.

Always open Jibi from the Home Screen icon: that copy is where your list is saved. Deleting the icon deletes its data, so keep a backup.

## 👆 How to use it

**Add a payment:** tap the yellow **+** button, pick a type, then fill in:

- **Name**, e.g. "Everyday credit card", "Rent", "New laptop".
- **Amount** (not needed for credit cards).
- **Next due date**: for credit cards, use the *Payment due date* on the statement, not the statement date.
- **Repeats every** N weeks or months (bills and installments).
- **Payments left** (installments) or **Number of payments** (bills; leave empty if ongoing).
- **Auto pay** if the payment is taken automatically. It covers due dates from the day you turn it on, so a late payment stays late.

**Credit cards each month:** when the statement arrives, tap **Add amount** on that card's due date and enter the statement balance. The amount counts only for that month. Paying the full statement balance avoids interest.

**Mark as paid:** tap **Mark as paid** on any payment you pay by hand. Tap again to undo.

**Get an alert (optional):** turn on **Add to my calendar** while adding a payment, tap the same button on a saved one, or add all of them in **Settings**. Choose how many days before (1 to 7); a second alert comes on the due date. Alerts come at 09:00 unless you tap **Change**. An iPhone shows the event and asks you to confirm; on a computer or an Android phone, open the downloaded file to add it. Some calendars, like Google's, may use their own alert settings. The calendar doesn't follow Jibi, so if you change or delete a payment, or pay it early, update it there too.

**Edit or delete:** tap a payment, then **Edit** or **Delete** (a 6-second **Undo** appears after deleting). Editing keeps your paid history.

## 💾 Backup and restore

Your list lives only on your phone, so back it up now and then:

- **Settings** → **Back up my data** saves payments, splits and groups in a file called `jibi-backup-YYYY-MM-DD.json` (save it to Files or iCloud Drive). Receipt photos are not included.
- **Restore from backup** loads that file, e.g. on a new phone. The whole file is checked first; if it's damaged, nothing changes.
- **Settings** → **Delete old receipt photos** frees space; the splits and their totals stay.

## 🔒 Privacy and safety

- **Your data never leaves your phone.** Payments are saved in the browser storage of the device you use (the Home Screen app). Nothing is sent to GitHub, a server or anyone else.
- **Calendar reminders are your choice.** The calendar file is made on your phone and has no amounts. If your calendar syncs with iCloud or Google, the payment's name goes there too.
- **This repository holds only the empty app code.** Anyone who opens the link sees a blank app, never your list.
- **No accounts, no tracking, no analytics, no cookies.**
- **HTTPS** is enforced by GitHub Pages, so the app can't be changed on its way to your phone.
- **No requests to other sites.** The fonts and the receipt reader are part of Jibi itself.
- **Jibi can't see your calendar.** It only makes a file, and you confirm each time.
- **Never enter card numbers, account numbers or passwords.** Jibi doesn't need them; a name like "Everyday credit card" is enough.
- Commits use GitHub's private `noreply` email address.

## 🔄 How updates work

- With internet, Jibi opens its newest version each time, so updates arrive automatically (GitHub Pages can take up to about 10 minutes).
- Without internet, or when the connection takes more than 3 seconds, it opens the copy saved on your phone. The first visit from the Home Screen icon needs internet, to save that copy.
- Your saved list is stored separately from the app code, so updates never erase it. Every change keeps old data compatible.

## 🖼️ Share it

Posters: [English](screenshots/poster.jpg) · [فارسی](screenshots/poster-fa.jpg)

<p align="center">
  <a href="screenshots/poster.jpg"><img src="screenshots/poster.jpg" width="320" alt="Jibi poster in English"></a>
  <a href="screenshots/poster-fa.jpg"><img src="screenshots/poster-fa.jpg" width="320" alt="Jibi poster in Persian"></a>
</p>

## 🛠️ Technical details

| | |
|---|---|
| Type | Static web app (Home Screen web app / PWA manifest) |
| Code | One `index.html`: HTML, CSS and plain JavaScript, no frameworks and no build step |
| Hosting | GitHub Pages, from the `main` branch, root folder |
| Storage | `localStorage` on the device: `mp-items-local` (payments) and `mp-prefs` (language, theme, red-alert days, alert time), `jibi-splits2` (splits), `jibi-groups` (groups), `jibi-learn` (corrected receipt names); receipt photos are in IndexedDB `jibi` |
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
| `am` | Credit cards: statement amount per period number |
| `ap` | `true` if auto pay |
| `ap0` | Auto pay covers due dates from this day (missing: all of them) |
| `h` | Payments made before the schedule was changed: date `d` and amount `a` |
| `md` | Day of the month to come back to after a short month (29 to 31) |

## 📁 Project structure

```
jibi/
├── index.html            the whole app
├── preview.html          test page for the next version (sample data, saves nothing)
├── sw.js                 opens Jibi without internet, and hands calendar files to the iPhone
├── manifest.webmanifest  Home Screen name, colors and icons
├── icon-180.png          iPhone Home Screen icon
├── icon-192.png          app icon
├── icon-512.png          large app icon
├── screenshots/          pictures for this README (sample data) and the posters
├── tests/                automatic browser tests, run by GitHub on every change
├── tools/                makes the README pictures and posters from the test page
├── vendor/               receipt reader and fonts, served by Jibi itself (nothing is sent to other sites)
│   ├── fonts/            Manrope and Vazirmatn, with their licenses
│   ├── ocr/              Tesseract.js 5.1.1 + English and French fast text models
│   └── pdf/              PDF.js 3.11.174, reads text from PDF receipts
└── README.md             this file
```

## 🧪 Development

- Edit `index.html` and open it in a browser to test. There's no build step.
- **Test page:** `preview.html` (https://djsoroush.github.io/jibi/preview.html) is the next version with sample data, for trying changes on a real phone before they go live. Nothing is saved there, and it never touches the real app's data. It's the same code as `index.html` with `const PREVIEW=true;`.
- **Tests:** `npm ci`, then `npx playwright install chromium` and `npm test`. They open the test page in a real browser, with saving turned on, and GitHub runs them on every change.
- **Receipt reader (Split):** photos are straightened, cropped to the paper and cleaned of shadows on the phone, then read with Tesseract. Screenshots (light or dark mode) and PDFs are detected and handled their own way; scanned PDFs are read like photos. If the numbers don't add up to the receipt total, a second reading method is tried automatically.
- Push to `main`; GitHub Pages publishes it automatically.
- **Pictures:** `npm run pictures` makes every README picture and both posters again from the test page, so they only show invented sample data. Run it whenever the design changes.
- Keep stored data backward-compatible: never rename the `localStorage` keys or the payment fields above without converting old data.

## 📝 Changelog

**2026-12-24**
- Jibi opens without internet, and reads receipts without it too.
- New, optional: add payments to your phone's calendar and get alerts at the time you choose, also while adding a payment.
- On an iPhone, "Add to calendar" opens the calendar instead of the share menu.
- The fonts are part of Jibi, so it no longer contacts Google.
- On an iPhone, the date, time and menu boxes line up with the other fields.
- The countdown moves on by itself when the app stays open for days.
- Editing a payment keeps its paid history, and a payment due on the 31st stays on the 31st.
- Turning on auto pay no longer marks late payments as paid.
- Split: a "Paid back" tick only covers the amount it was given for, and moving a receipt keeps the person who paid.
- Backup files are checked before they're used, and Jibi warns you if the phone's storage is full.
- A receipt photo that gets stuck no longer blocks the next one.
- Automatic tests, and clearly invented sample data everywhere.

**2026-12-22**
- Welcome tour in English and Persian, also in Settings.
- New icon and logo: a paid receipt with a blue check mark on yellow.
- New design for every screen, dark by default, with a Settings sheet.
- Split: read receipts on the phone, share costs, save groups.
- Backup includes splits and groups; old receipt photos can be deleted.
- Fixed: editing a payment that repeats every N weeks no longer changes it to months.

**2026-12-19**
- Credit card amounts now count only for their own due date (no carry-over estimates); first README pictures.
- Chart: month switcher (‹ ›) and paid vs. left to pay (center amount, faded paid parts, progress bar).
- Auto pay switch for each payment.
- Credit cards: amount entered per statement, with ≈ estimates from the last amount.
- A color for each payment type everywhere.
- New Home screen: next-payment card, quick totals, "By type" chart, one "Coming up" entry per payment.
- Logo and name in the header; red Home icon; zoom disabled on phones.
- First version: cards, bills, installments and one-time payments; repeat every N weeks or months; calendar; sticky closest-deadline bar; English/Persian; backup and restore; pocket app icon.
