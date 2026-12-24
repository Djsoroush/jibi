const { test, expect } = require('./helpers');

// An invented receipt, drawn by the test itself.
const RECEIPT = `        SAMPLE MARKET

LAIT 2L               4.59
PAIN BLE ENTIER       3.99
CHIPS NATURE          4.29 FP
POMMES GALA           5.12

SOUS-TOTAL           17.99
TPS 5%                0.21
TVQ 9.975%            0.43
TOTAL                18.63
2026-12-20 14:22`;
const photo = async browser => {
  const p = await browser.newPage({ viewport: { width: 600, height: 800 } });
  await p.setContent(`<body style="margin:0;background:#555"><pre style="margin:40px;padding:30px;background:#fff;font:22px/1.5 monospace">${RECEIPT}</pre>`);
  const buffer = await p.screenshot(); await p.close();
  return { name: 'r.png', mimeType: 'image/png', buffer };
};

test('reads a receipt photo on the device, and sends it nowhere', async ({ open, browser }) => {
  const { page, hosts } = await open({ tab: 'split' });
  await page.clock.resume();
  await page.setInputFiles('#sp-file', await photo(browser));
  await page.click('#sp-rgo:not([disabled])', { timeout: 50000 });
  await expect(page.locator('.rch')).toContainText('$18.63');
  await expect(page.locator('.rch')).toContainText('Adds up');
  for (const x of ['LAIT', 'PAIN', 'CHIPS', 'POMMES']) await expect(page.locator('.fbody')).toContainText(x);
  expect([...hosts].filter(h => h !== 'localhost')).toEqual(['fonts.googleapis.com']);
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
