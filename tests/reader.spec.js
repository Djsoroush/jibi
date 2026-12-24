const { test, expect, photo } = require('./helpers');

test('reads a receipt photo on the device, and sends it nowhere', async ({ open, browser }) => {
  const { page, hosts } = await open({ tab: 'split' });
  await page.clock.resume();
  await page.setInputFiles('#sp-file', await photo(browser));
  await page.click('#sp-rgo:not([disabled])', { timeout: 50000 });
  await expect(page.locator('.rch')).toContainText('$18.63');
  await expect(page.locator('.rch')).toContainText('Adds up');
  for (const x of ['LAIT', 'PAIN', 'CHIPS', 'POMMES']) await expect(page.locator('.fbody')).toContainText(x);
  expect([...hosts].filter(h => h !== 'localhost')).toEqual([]);
});

test('one photo that gets stuck does not block the next one', async ({ page, open, browser }) => {
  await page.route('**/ocr/tesseract.min.js', async route => { // the first reader never answers
    const r = await route.fetch();
    await route.fulfill({ response: r, body: await r.text() + `
      ;(() => { const make = Tesseract.createWorker; let n = 0;
        window.Tesseract = { ...Tesseract, createWorker: async (...a) => {
          const w = await make(...a);
          return n++ ? w : { ...w, recognize: () => { window.asked = 1; return new Promise(() => {}); } };
        } }; })();` });
  });
  await open({ tab: 'split' });
  const pic = await photo(browser);
  await page.setInputFiles('#sp-file', pic);
  await expect.poll(() => page.evaluate(() => window.asked), { timeout: 20000 }).toBe(1);
  await page.clock.runFor(91000);
  await expect(page.locator('.rd.fail')).toBeVisible();
  await page.setInputFiles('[data-files=more]:not([capture])', pic);
  await page.clock.resume();
  await expect(page.locator('.rd.ok')).toBeVisible({ timeout: 50000 });
});

test('an interrupted first download is explained, and starts again with the internet', async ({ page, open, browser }) => {
  await page.route('**/lang/fra*', r => r.abort());
  await open({ tab: 'split' });
  await page.clock.resume();
  await page.setInputFiles('#sp-file', await photo(browser));
  await expect(page.locator('.rd.fail')).toContainText('needs internet the first time', { timeout: 20000 });
  await page.unroute('**/lang/fra*');
  await page.evaluate(() => dispatchEvent(new Event('online')));
  await expect(page.locator('.rd.ok')).toBeVisible({ timeout: 50000 });
});
