// Makes the README pictures and the posters from the test page (preview.html), so they only ever show the invented sample data.
// Run it with: npm run pictures (it needs internet, for the fonts)
const { chromium } = require('@playwright/test');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = n => path.join(root, 'screenshots', n);
const URL0 = 'http://localhost:8123/preview.html';
const data = (f, type) => `data:${type};base64,${fs.readFileSync(path.join(root, f)).toString('base64')}`;
const ICON = data('icon-512.png', 'image/png'), QR = data('tools/qr.svg', 'image/svg+xml');

const FONTS = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;700;800&family=Vazirmatn:wght@400;600;700;800&display=block">';
const CSS = `*{box-sizing:border-box;margin:0}body{background:#ffd84a;color:#101418;font-family:Manrope,Vazirmatn,sans-serif;position:relative;overflow:hidden}
.ph{--w:300px;width:var(--w);background:#000;border-radius:calc(var(--w)*.155);padding:calc(var(--w)*.032);border:1px solid #2b333c;box-shadow:0 calc(var(--w)*.05) calc(var(--w)*.11) rgba(60,45,0,.35);position:relative;flex:none}
.ph>div{border-radius:calc(var(--w)*.125);overflow:hidden;background:var(--top);padding-top:calc(var(--w)*.125)}
.ph img{display:block;width:100%}.ph i{position:absolute;top:calc(var(--w)*.062);left:36%;width:28%;height:calc(var(--w)*.075);background:#000;border-radius:99px}
.lg{display:flex;align-items:center;gap:16px;font-weight:800}.lg img{border:3px solid #101418}.lg small{font-weight:700;opacity:.5}
b.bl{color:#3d7bff;font-weight:800}`;
const phone = (s, w, st = '') => `<div class="ph" style="--w:${w}px;--top:${s.top};${st}"><div><img src="${s.src}"></div><i></i></div>`;

const RECEIPT = `        EPICERIE EXEMPLE

LAIT 2L               4.59
FROMAGE CHEDDAR       7.99
RABAIS                2.00-
EAU GAZEUSE           3.49 FP
CONSIGNE              0.10
PAIN CROUTE           3.29

SOUS-TOTAL           17.46
TPS 5%                0.17
TVQ 9.975%            0.35
TOTAL                17.98
2026-12-20 14:22`;

(async () => {
  const server = spawn(process.execPath, [path.join(root, 'tests/server.js')], { stdio: 'ignore' });
  const browser = await chromium.launch(process.env.PLAYWRIGHT_CHROMIUM ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM } : {});
  try {
    await new Promise(r => setTimeout(r, 800));
    const screen = async (day, { lang = 'en', theme = 'dark', tab = 'home' }, act) => {
      const page = await browser.newPage({ viewport: { width: 390, height: 825 }, deviceScaleFactor: 2, locale: 'en-CA', timezoneId: 'America/Toronto' });
      await page.clock.install({ time: new Date(`2026-12-${day}T10:00:00-05:00`) });
      await page.addInitScript(p => localStorage.setItem('mp-prefs', JSON.stringify(p)), { lang, th: theme, rem: 3, seg: 'inst' });
      await page.goto(tab === 'tour' ? URL0 : `${URL0}#${tab}`);
      await page.addStyleTag({ content: '#pv{display:none!important}' }); // each picture carries its own "invented sample data" line instead
      if (act) await act(page);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(900);
      const png = await page.screenshot();
      const top = await page.evaluate(async u => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 1; const x = c.getContext('2d'); x.drawImage(i, -4, -4); return `rgb(${[...x.getImageData(0, 0, 1, 1).data].slice(0, 3)})`; }, 'data:image/png;base64,' + png.toString('base64'));
      await page.close();
      return { src: 'data:image/png;base64,' + png.toString('base64'), top };
    };
    const make = async (name, w, h, html, dir = 'ltr') => {
      const page = await browser.newPage({ viewport: { width: w, height: h } });
      await page.setContent(`<!DOCTYPE html><html dir="${dir}"><head>${FONTS}<style>${CSS}</style></head><body style="width:${w}px;height:${h}px">${html}</body></html>`, { waitUntil: 'networkidle' });
      const ok = await page.evaluate(async () => { const l = await Promise.all([document.fonts.load('800 20px Manrope', 'Jibi'), document.fonts.load('800 20px Vazirmatn', 'جیبی')]); await document.fonts.ready; return l.every(x => x.length); });
      if (!ok) throw new Error('The fonts did not load');
      await page.screenshot({ path: out(name), type: 'jpeg', quality: 86 });
      await page.close();
    };
    const NOTE = 'Screens show invented sample data. Your real data stays on your phone.';
    const row = (list, w, cap) => `<div style="display:flex;justify-content:space-between;padding:56px 62px 0;direction:ltr">${list.map(([s, t]) => `<div style="text-align:center;width:${w}px">${phone(s, w)}<p style="font-size:${cap}px;font-weight:800;margin-top:22px">${t}</p></div>`).join('')}</div>
      <p style="position:absolute;bottom:20px;inset-inline:0;text-align:center;font-size:${Math.round(cap * .66)}px;font-weight:700;opacity:.65">${NOTE}</p>`;

    const home = await screen(23, {}), split = await screen(23, { tab: 'split' });
    await make('screens.jpg', 2640, 1035, row([[home, 'Home'], [await screen(23, {}, p => p.click('.wtl')), 'Cards'], [await screen(23, { tab: 'calendar' }, p => p.click('[data-day="2026-12-26"]')), 'Calendar'], [await screen(23, { tab: 'payments' }), 'Payments'],
      [await screen(23, { tab: 'payments' }, p => p.click('[data-ph="1"]')), 'History'], [split, 'Split']], 378, 30));
    await make('more.jpg', 1800, 1042, row([[await screen(23, { tab: 'tour' }, p => p.clock.runFor(5600)), 'Welcome tour'], [await screen(23, {}, p => p.click('#fab')), 'Add a payment'],
      [await screen(23, { lang: 'fa' }), 'فارسی'], [await screen(23, { theme: 'light' }), 'Light mode']], 380, 30));

    // One invented French receipt, from the photo to who pays whom
    const rp = await browser.newPage({ viewport: { width: 390, height: 825 }, deviceScaleFactor: 2 });
    await rp.setContent(`<body style="margin:0;background:#4b4f55"><pre style="margin:92px 14px;padding:26px 16px;background:#fdfdfb;font:15.5px/1.75 monospace;transform:rotate(-1deg)">${RECEIPT}</pre>`);
    const buffer = await rp.screenshot(); await rp.close();
    const read = async (p, to) => {
      await p.clock.resume(); await p.setInputFiles('#sp-file', { name: 'receipt.png', mimeType: 'image/png', buffer });
      await p.click('#sp-rgo:not([disabled])', { timeout: 60000 }); await p.click('[data-xtog]');
      if (to === 'read') return;
      await p.click('[data-rcnext]'); await p.click('[data-grp="0"]'); await p.click('[data-mode=it]');
      for (const [who, what] of [['You', 'LAIT'], ['Ali', 'EAU'], ['Sara', 'PAIN']]) { await p.locator('[data-brush]', { hasText: who }).click(); await p.locator('[data-tap]', { hasText: what }).click(); }
      await p.click('[data-eqrest]');
      if (to === 'settle') await p.click('#v-split [data-step=sum]');
    };
    const S = to => screen(23, { tab: 'split' }, p => read(p, to));
    await make('split.jpg', 1800, 1042, row([[{ src: 'data:image/png;base64,' + buffer.toString('base64'), top: '#4b4f55' }, '1. Take a photo'], [await S('read'), '2. Jibi reads it'],
      [await S('who'), '3. Tap who had what'], [await S('settle'), '4. Settle up']], 380, 30));

    await make('banner.jpg', 1600, 760, `<div style="position:absolute;left:96px;top:150px"><div class="lg" style="font-size:56px"><img src="${ICON}" width="92" style="border-radius:24px">Jibi <small style="font-size:42px">جیبی</small></div>
      <h1 style="font-size:98px;line-height:1.08;letter-spacing:-3px;font-weight:800;margin-top:40px">Never miss<br>a <b class="bl">payment.</b></h1><p style="font-size:29px;line-height:1.45;font-weight:600;opacity:.75;margin-top:28px">Reminders for cards, bills and installments.<br>Easy bill splitting with friends.</p>
      <p style="font-size:20px;font-weight:700;opacity:.6;margin-top:24px">${NOTE}</p></div>
      ${phone(split, 340, 'position:absolute;left:850px;top:168px;transform:rotate(-6deg)')}${phone(home, 340, 'position:absolute;left:1180px;top:98px;transform:rotate(4deg)')}`);

    const I = { t: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>', r: '<path d="M6 3h12v18l-2-2-2 2-2-2-2 2-2-2-2 2zM9 8h6M9 12h6"/>', l: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3M12 15v2"/>' };
    const poster = async (name, fa, x) => {
      const h = await screen(22, { lang: x.lang }), s = await screen(22, { lang: x.lang, tab: 'split' });
      const a = phone(s, 356, `position:absolute;top:0;${fa ? 'left:606px;transform:rotate(5deg)' : 'left:282px;transform:rotate(-5deg)'}`), b = phone(h, 356, `position:absolute;top:-26px;${fa ? 'left:284px;transform:rotate(-4deg)' : 'left:602px;transform:rotate(4deg)'}`);
      await make(name, 1240, 1754, `<div style="padding-top:84px;text-align:center"><div class="lg" style="justify-content:center;font-size:56px"><img src="${ICON}" width="90" style="border-radius:24px">${x.logo}</div>
        <h1 style="font-size:${x.hs}px;letter-spacing:${fa ? 0 : -3}px;line-height:1.3;font-weight:800;margin-top:26px">${x.h}</h1><p style="font-size:30px;line-height:1.6;font-weight:600;opacity:.75;margin-top:6px">${x.p}</p></div>
        <div style="position:absolute;top:${fa ? 505 : 485}px;left:0;width:1240px;direction:ltr">${a}${b}</div>
        <div style="position:absolute;top:1318px;inset-inline:84px;display:grid;grid-template-columns:repeat(3,1fr);gap:22px">${x.c.map(([i, t, d]) => `<div style="background:#ffefb0;border-radius:28px;padding:24px 26px;height:${fa ? 218 : 212}px"><svg width="54" height="54" viewBox="-6 -6 36 36" style="background:#101418;border-radius:14px" fill="none" stroke="#ffd84a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${I[i]}</svg><h2 style="font-size:27px;font-weight:800;margin-top:12px">${t}</h2><p style="font-size:20px;line-height:1.55;font-weight:600;opacity:.75;margin-top:4px">${d}</p></div>`).join('')}</div>
        <div style="position:absolute;bottom:0;width:1240px;height:190px;background:#101418;color:#fff;display:flex;align-items:center;gap:34px;padding:0 84px"><div style="background:#fff;border-radius:18px;padding:12px;width:136px;height:136px"><img src="${QR}" width="112" height="112"></div>
        <div style="flex:1"><p style="color:#ffd84a;font-size:${fa ? 20 : 18}px;font-weight:800;letter-spacing:${fa ? 0 : 2}px">${x.how}</p><p dir="ltr" style="font-size:40px;font-weight:700;color:#8b97a3;text-align:${fa ? 'right' : 'left'}">djsoroush.github.io/<span style="color:#fff">jibi</span></p><p style="font-size:18px;font-weight:600;color:#a0abb6">${x.note}</p></div>
        <div style="text-align:end"><p style="font-size:54px;line-height:1.25;font-weight:800;color:#ffd84a">${x.free}</p><p style="font-size:18px;font-weight:600;color:#a0abb6">${x.free2}</p></div></div>`, fa ? 'rtl' : 'ltr');
    };
    await poster('poster.jpg', false, { lang: 'en', logo: 'Jibi <small style="font-size:42px">جیبی</small>', hs: 98, h: 'Never miss a <b class="bl">payment.</b>', p: 'Reminders for cards, bills and installments. Easy bill splitting with friends.',
      c: [['t', 'Always on time', 'A countdown and a red alert before every due date.'], ['r', 'Split receipts', 'Snap a receipt, tap who had what. Jibi does the math.'], ['l', 'Totally private', 'No account. Your data never leaves your phone.']],
      how: 'OPEN IN SAFARI · ADD TO HOME SCREEN', note: 'For iPhone · English &amp; فارسی · Screens show invented sample data', free: 'Free.', free2: 'No ads. No sign-up.' });
    await poster('poster-fa.jpg', true, { lang: 'fa', logo: 'جیبی <small style="font-size:42px">Jibi</small>', hs: 78, h: 'قسط و قبض، <b class="bl">همیشه سر وقت.</b>', p: 'یادآور کارت اعتباری، قبض و قسط.<br>دنگ خریدها با دوستان هم در چند ثانیه حساب می‌شود.',
      c: [['t', 'یادآوری به‌موقع', 'چند روز مانده به سررسید، پرداخت قرمز می‌شود تا یادتان نرود.'], ['r', 'دنگ با یک عکس', 'از رسید عکس بگیرید و سهم هر نفر را مشخص کنید؛ بقیه‌اش با جیبی.'], ['l', 'حریم خصوصی کامل', 'بدون ثبت‌نام. اطلاعاتتان فقط روی گوشی خودتان می‌ماند.']],
      how: 'لینک را در سافاری باز کنید و Add to Home Screen را بزنید', note: 'برای آیفون · فارسی و English · داده‌های تصویر ساختگی است', free: 'رایگان', free2: 'بدون تبلیغ و بدون ثبت‌نام' });
  } finally { await browser.close(); server.kill(); }
})();
