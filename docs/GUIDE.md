# How to use Jibi

[Back to the main page](../README.md) · [Open the app](https://djsoroush.github.io/jibi/)

## Install on iPhone

1. Open **https://djsoroush.github.io/jibi/** in **Safari**.
2. Tap **Share** → **Add to Home Screen** → **Add**.
3. Open **Jibi** from the yellow receipt icon.

Always open Jibi from the Home Screen icon: that copy is where your list is saved. Deleting the icon deletes its data, so keep a backup.

## Payment types

| Type | Color | How it works |
|---|---|---|
| Credit card | Blue | Every month on the same day. You add each statement's amount, and it counts only for that due date. |
| Bill | Orange | Every N weeks or months, ongoing or for a set number of payments. |
| Installment | Purple | Every N weeks or months, with a progress bar and the last payment date. |
| One-time | Green | A single payment on one date. |

Turn on **Auto pay** for payments taken automatically: they're marked paid on the due date.

## How to use it

**Add a payment:** tap the yellow **+** button, pick a type, then fill in:

- **Name**, e.g. "Everyday credit card", "Rent", "New laptop".
- **Amount** (not needed for credit cards).
- **Next due date**: for credit cards, use the *Payment due date* on the statement, not the statement date.
- **Repeats every** N weeks or months (bills and installments).
- **Payments left** (installments) or **Number of payments** (bills; leave empty if ongoing).
- **Auto pay** if the payment is taken automatically. It covers due dates from the day you turn it on, so a late payment stays late.

**Credit cards each month:** when the statement arrives, open **Payments**, then **Cards**. All your cards for the month are there, so you add each card only once. Tap a card and type the statement balance; the keypad then goes to the next card without an amount. The page shows the total of your cards, and a smaller line shows the total with all your other payments. Use the arrows to see other months. If you didn't use a card, tap **Nothing to pay**, and Jibi won't remind you about it that month. An amount counts only for that month. Paying the full statement balance avoids interest.

**This month's cards on Home:** the box under your next payment shows the total of this month's cards, and how many still need an amount. Tap it to open **Cards**.

**See a whole month:** in **Payments**, **To pay** shows one ring with the amount left in the middle and a color for each payment type. In **Calendar**, a day with payments has a ring in their colors; tap it to see them.

**Mark as paid:** tap **Mark as paid** on any payment you pay by hand. In **Cards**, tap the card first. A paid card gets a check mark and stays in the month's total. To undo, open the payment and tap **Mark as not paid**.

**See past payments:** in **Payments**, tap **History**. Search by name, filter by type, or tap the calendar button to go to a date: you see what was paid that day, or the closest payments before and after. Tap a payment to see its total, average and every past amount. You can correct the day it was paid there too. Payments marked as paid before this feature was added show their due date.

**Get an alert (optional):** turn on **Add to my calendar** while adding a payment, tap the same button on a saved one, or add all of them in **Settings**. Choose how many days before (1 to 7); a second alert comes on the due date. Alerts come at 09:00 unless you tap **Change**. An iPhone shows the event and asks you to confirm; on a computer or an Android phone, open the downloaded file to add it. Some calendars, like Google's, may use their own alert settings. The calendar doesn't follow Jibi, so if you change or delete a payment, or pay it early, update it there too.

**Edit or delete:** tap a payment, then **Edit** or **Delete** (a 6-second **Undo** appears after deleting). Editing keeps your paid history. A deleted payment stays in **History**, marked *Deleted*; tap it there to delete its history too.

## Split a receipt

1. In **Split**, take a photo, or choose photos, screenshots or a PDF. You can add several receipts to one split. Tap a photo in the list to see, replace or delete it. A new split starts by itself; **Add to an old split** puts the receipt in an earlier one.
2. Check the list. The ring closes when the items match the total on the receipt; if not, it shows how much is missing or too much. Tap an item to fix it: Jibi remembers a corrected item or store name, and whether an item is taxed, for your next receipts.
   - **Read an item again:** tap the item, then **Find it on the photo**. Move the yellow box over the item, or pull its edges, and tap **Read again**. The box doesn't have to be exact. You see the old and the new result, and choose one; if the box covers another item too, you can tap that one instead.
   - **Add a missing item:** tap **+**, move the box over the item and tap **Read again**. You can also type it in.
3. Choose who is splitting, then share equally or tap who had what.
4. **Settle up**: tap a person, then tap what they paid for. Jibi shows who pays whom, with the fewest payments or person to person. Share the result as a picture and choose what it shows.

**More options:**
- **Only mine:** tap **Leave out my own items** and choose the items you don't want to share. They leave the split with their part of the tax, and the picture doesn't show their names.
- **Add another receipt:** take a photo, choose a file, or choose **Type it in** and enter a name and an amount.
- **Change one receipt:** in **Settle up**, tap **⋯** beside it for its name, date, total, who paid and its items.
- **Put together:** beside your list of splits, choose the ones to join. The same name counts as one person, and **Undo** brings the splits back.

## Backup and restore

Your list lives only on your phone, so back it up now and then:

- **Settings** → **Back up my data** saves payments, their history, splits and groups in a file called `jibi-backup-YYYY-MM-DD.json` (save it to Files or iCloud Drive). Receipt photos are not included.
- **Restore from backup** loads that file, e.g. on a new phone. The whole file is checked first; if it's damaged, nothing changes.
- **Settings** → **Delete old receipt photos** frees space; the splits and their totals stay.

## Privacy and safety

- **Your data never leaves your phone.** Payments are saved in the browser storage of the device you use (the Home Screen app). Nothing is sent to GitHub, a server or anyone else.
- **Calendar reminders are your choice.** The calendar file is made on your phone and has no amounts. If your calendar syncs with iCloud or Google, the payment's name goes there too.
- **This repository holds only the empty app code.** Anyone who opens the link sees a blank app, never your list.
- **No accounts, no tracking, no analytics, no cookies.**
- **HTTPS** is enforced by GitHub Pages, so the app can't be changed on its way to your phone.
- **No requests to other sites.** The fonts and the receipt reader are part of Jibi itself.
- **Jibi can't see your calendar.** It only makes a file, and you confirm each time.
- **Never enter card numbers, account numbers or passwords.** Jibi doesn't need them; a name like "Everyday credit card" is enough.
- Commits use GitHub's private `noreply` email address.

## How updates work

- With internet, Jibi opens its newest version each time, so updates arrive automatically (GitHub Pages can take up to about 10 minutes).
- Without internet, or when the connection takes more than 3 seconds, it opens the copy saved on your phone. The first visit from the Home Screen icon needs internet, to save that copy.
- Your saved list is stored separately from the app code, so updates never erase it. Every change keeps old data compatible.

## Share it

Posters: [English](../screenshots/poster.jpg) · [فارسی](../screenshots/poster-fa.jpg)

<p align="center">
  <a href="../screenshots/poster.jpg"><img src="../screenshots/poster.jpg" width="320" alt="Jibi poster in English"></a>
  <a href="../screenshots/poster-fa.jpg"><img src="../screenshots/poster-fa.jpg" width="320" alt="Jibi poster in Persian"></a>
</p>
