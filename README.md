<p align="center">
  <a href="https://djsoroush.github.io/jibi/"><img src="screenshots/banner.jpg" alt="Jibi: never miss a payment. Reminders for cards, bills and installments, and easy bill splitting with friends." width="100%"></a>
</p>

<h3 align="center">Every payment in one place, and shared receipts split from a photo. All of it stays on your phone.</h3>

<p align="center">
  <a href="https://djsoroush.github.io/jibi/"><b>📱 Open the app: djsoroush.github.io/jibi</b></a><br>
  English and فارسی · iPhone, Android and computer · free, no ads, no sign-up<br>
  <sub>Just looking? The <a href="https://djsoroush.github.io/jibi/preview.html">test page</a> is filled with sample data.</sub>
</p>

<p align="center">
  <a href="https://github.com/Djsoroush/jibi/actions/workflows/tests.yml"><img alt="Tests" src="https://github.com/Djsoroush/jibi/actions/workflows/tests.yml/badge.svg?branch=main"></a>
  <img alt="Works without internet" src="https://img.shields.io/badge/works-without%20internet-1F9D55">
  <img alt="No framework" src="https://img.shields.io/badge/stack-HTML%20·%20CSS%20·%20JS-15171C">
</p>

## Why I built it

I wanted to **manage all my payments in one place and know my total for each month**: credit cards, bills,
installments and one-time payments.

Then there was a second problem. My friends and I often buy things together, and **splitting the receipts was always
the hard part**. Each store has its own receipt, with taxes, deposits, discounts and tips to share fairly.

Jibi (جیبی, “pocket” in Persian) solves both. I use it for my own shared purchases, and I have shared it with a friend.

## Three things that make it different

### 🧾 It turns a receipt photo into “who pays whom”

This is the feature I’m most proud of. Take a photo, tap who had what, and Jibi does the math.

<p align="center"><img src="screenshots/split.jpg" alt="An invented French receipt: the photo, the items Jibi read, who had what, and who pays whom" width="100%"></p>

- **Made for Quebec receipts, in French and English.** It recognizes TPS and TVQ, bottle deposits (*consigne*),
  discounts (*rabais*) and tips.
- **Fair to the cent.** Tax goes to the people who bought taxed items, a deposit follows its bottle, and a discount
  lowers the price of its own item.
- **Different people can pay for different things.** Tap a person, then what they paid for. Settle with the fewest
  payments or person to person, then send each friend a picture with only their part.
- **Your own items stay private.** Mark them as only yours: they leave the split with their part of the tax, and their
  names are not in the picture you send.
- **It checks its own work.** Jibi compares the items with the printed total. If they don’t match, it reads the photo
  again another way and marks what you should check.
- **You can point at a mistake.** Move a box roughly over one item on the photo, and Jibi reads only that part again and
  shows the old and the new result.
- **It learns from you.** Correct a name, or mark an item as taxed, and Jibi remembers it for the next purchase.

### 🔒 The AI runs on your phone, not on a server

The text on the photo is read by [Tesseract](https://github.com/naptha/tesseract.js), a neural network that runs inside
the browser. Jibi’s own code then works out what each line means. **The photo is never uploaded**, there is no account,
and each receipt costs nothing to read.

### ✈️ It works without internet

After the first visit, Jibi opens, saves changes and reads receipts **on the metro or in airplane mode**. If you want
alerts, it can also add a payment to your phone’s own calendar, at the time you choose.

## What it looks like

<p align="center"><img src="screenshots/screens.jpg" alt="Home, Cards, Calendar, Payments, History and Split screens" width="100%"></p>

<details>
<summary><b>See more pictures</b>: welcome tour, adding a payment, Persian and light mode</summary>
<br>
<p align="center"><img src="screenshots/more.jpg" alt="Welcome tour, Add a payment, the Persian version and light mode" width="100%"></p>
</details>

<sub>Every name and amount in these pictures is invented.</sub>

**Main features:** the next payment with days left, red alerts before a due date, all credit cards on one page with
their total for the month, monthly totals by type, a calendar,
a searchable payment history that can jump to any date, auto pay, installment progress, saved groups of friends, backup and restore, and a full right-to-left Persian version.
[See the user guide](docs/GUIDE.md).

## How it works

```mermaid
flowchart LR
    A["📷 Photo or PDF"] --> B["🧹 Prepare<br/>straighten, crop,<br/>remove shadows"]
    B --> C["🔤 Read<br/>Tesseract, on the phone"]
    C --> D["🧠 Understand<br/>items, taxes, deposits,<br/>discounts, tip"]
    D --> E["✅ Check<br/>does it match the total?"]
    E -->|no| B
    E -->|yes| F["🤝 Split<br/>who pays whom"]
```

| Choice | Why |
|---|---|
| **No server** | Payments and receipts are private, so they never leave the phone. Hosting is free too. |
| **Plain HTML, CSS and JavaScript** | One file, with nothing to install or compile. |
| **Money counted in cents when splitting** | The shares always add up to the exact total. |
| **A test page before a release** | I try new features on a real iPhone, with sample data, before they go live. |
| **Automatic tests in a real browser** | GitHub runs more than 100 of them on every change: dates, splits, backups, offline use and French receipts. |

**Built with:** HTML, CSS, JavaScript, Tesseract.js, PDF.js, Service Worker, Playwright and GitHub Actions.
More detail: [how Jibi works](docs/TECHNICAL.md) · [changelog](CHANGELOG.md).

## My part

I decided what Jibi should do and how it should look, chose between the options, and tested it on my own iPhone. My
tests changed the product: for example, the first calendar button opened the wrong menu on a real iPhone, so it was
rebuilt.

## What I learned

**Reading the text is only half of the job.** Most of my receipts are in French, and every store has its own format.
Recognizing them correctly was the hardest part of Jibi. The app has to understand each line, check the result, and
**learn from every correction, so it makes fewer mistakes on the next purchase**.

## Focused on purpose

Jibi does two things well: it keeps payments on time and splits receipts fairly. It doesn’t connect to banks, so
nobody has to share a bank password.

**Next:** remembering the format of each store, so a second receipt from the same place is read even better.

## License

[MIT](LICENSE). The receipt reader and the fonts in `vendor` are other people’s work and
[keep their own licenses](vendor/README.md).
