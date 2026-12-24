const { spawn } = require('child_process'), path = require('path');
const { test, expect, ITEMS, bill, photo } = require('./helpers');

// Each test has its own server, so "no internet" is real: the server is stopped.
test.use({ serviceWorkers: 'allow' });
const net = test.extend({
  site: async ({ page }, use, info) => {
    const port = 8200 + info.workerIndex, url = `http://localhost:${port}/`;
    let p;
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const site = {
      url,
      on: async (env = {}) => {
        p = spawn(process.execPath, [path.join(__dirname, 'server.js')], { env: { ...process.env, PORT: port, ...env } });
        await expect.poll(() => fetch(url + 'icon-192.png').then(r => r.ok, () => false)).toBe(true);
      },
      off: async () => { p.kill('SIGKILL'); await expect.poll(() => fetch(url).then(() => 1, () => 0)).toBe(0); },
      freeze: () => p.kill('SIGSTOP'), // the connection opens, but nothing ever arrives
      // First visit: wait until the copy is on the phone.
      visit: async (at = '#home', items = [bill()]) => {
        await page.addInitScript(v => {
          if (localStorage.getItem('test-ready')) return;
          localStorage.setItem('test-ready', '1');
          for (const k in v) localStorage.setItem(k, JSON.stringify(v[k]));
        }, { 'mp-prefs': { tour: 1, lang: 'en', rem: 3, seg: 'bill', th: 'dark' }, [ITEMS]: items });
        await page.goto(url + at);
        await page.evaluate(() => navigator.serviceWorker.ready.then(() => 1));
        await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
      },
    };
    await site.on();
    await use(site);
    p.kill('SIGKILL');
    expect(errors).toEqual([]);
  },
});

net('opens without internet, with the same list and fonts, and saves changes', async ({ page, site }) => {
  await site.visit('#payments');
  await site.off();
  await page.goto(site.url + '#home');
  await page.reload();
  await expect(page.locator('#v-home')).toContainText('Rent');
  expect(await page.evaluate(() => Promise.all([document.fonts.load('800 20px Manrope', 'Jibi'), document.fonts.load('800 20px Vazirmatn', 'جیبی')]).then(l => l.map(x => x.length)))).toEqual([1, 1]);
  await page.evaluate(() => { location.hash = '#payments'; });
  await page.reload();
  await page.click('#v-pay [data-dt=a]');
  await page.click('[data-ed=a]');
  await page.fill('#f-n', 'New rent');
  await page.click('#f .addb');
  await page.reload();
  await expect(page.locator('#v-pay')).toContainText('New rent');
});

net('gets a new version by itself when the internet is back, and keeps it', async ({ page, site }) => {
  await site.visit();
  await site.off();
  await page.reload();
  await expect(page).toHaveTitle('Jibi');
  await site.on({ TITLE: 'Newer' });
  await page.reload();
  await expect(page).toHaveTitle('Newer');
  await site.off();
  await page.reload();
  await expect(page).toHaveTitle('Newer');
});

net('opens the copy when the connection is too slow', async ({ page, site }) => {
  await site.visit();
  site.freeze();
  await page.goto(site.url + 'index.html#payments', { timeout: 15000 });
  await page.reload({ timeout: 15000 });
  await expect(page.locator('#v-pay')).toContainText('Rent');
});

net('a page that arrives only in part never replaces the good copy', async ({ page, site }) => {
  await site.visit();
  await site.off();
  await site.on({ CUT: 1 });
  await page.reload();
  await expect(page.locator('#v-home')).toContainText('Rent');
  await site.off();
  await page.reload();
  await expect(page.locator('#v-home')).toContainText('Rent');
});

net('the test page and the real app keep separate copies', async ({ page, site }) => {
  await site.visit();
  await page.goto(site.url + 'preview.html#home');
  await expect(page.locator('#pv')).toBeVisible();
  await expect.poll(() => page.evaluate(() => caches.keys())).toContain('jibi-test-1');
  await expect.poll(() => page.evaluate(async () => (await (await caches.open('jibi-test-1')).keys()).length)).toBe(5);
  await site.off();
  await page.reload();
  await expect(page.locator('#pv')).toBeVisible();
  await page.goto(site.url + '#home');
  await expect(page.locator('#pv')).toBeHidden();
  await expect(page.locator('#v-home')).toContainText('Rent');
});

const read = page => expect(page.locator('.rd.ok')).toContainText('$18.63', { timeout: 50000 });

net('reads receipts without internet once the reader was used', async ({ page, site, browser }) => {
  await site.visit('#split');
  const pic = await photo(browser), p = await browser.newPage();
  await p.setContent(`<img style="width:600px" src="data:image/png;base64,${pic.buffer.toString('base64')}">`);
  const pdf = { name: 'r.pdf', mimeType: 'application/pdf', buffer: await p.pdf() };
  await p.close();
  await page.setInputFiles('#sp-file', pic);
  await read(page);
  await expect.poll(() => page.evaluate(async () => (await (await caches.open('jibi-reader-1')).keys()).length)).toBe(5);
  await site.off();
  for (const f of [pic, pdf]) {
    await page.goto(site.url + '#split');
    await page.reload();
    await page.setInputFiles('#sp-file', f);
    await read(page);
  }
});

net('says so when the reader still needs internet, then reads by itself', async ({ page, site, browser }) => {
  await site.visit('#split');
  await site.off();
  await page.setInputFiles('#sp-file', await photo(browser));
  await expect(page.locator('.rd.fail')).toContainText('needs internet the first time');
  await site.on();
  await page.evaluate(() => dispatchEvent(new Event('online')));
  await read(page);
});

net('an iPhone gets the calendar file from an address on the phone itself, also without internet', async ({ page, site }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'userAgent', { get: () => 'iPhone' }));
  await site.visit('#payments');
  await site.off();
  await page.reload();
  await page.click('#v-pay [data-dt=a]'); await page.click('[data-cal=a]');
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('[data-calgo]')]);
  expect(d.url()).toMatch(/\/calendar\/jibi-\w+\.ics$/);
  expect(d.suggestedFilename()).toBe('jibi-reminders.ics');
  expect(require('fs').readFileSync(await d.path(), 'utf8')).toContain('SUMMARY:Rent is due');
  await expect(page.locator('#calsheet')).toBeVisible(); // Jibi stays open behind it
});
