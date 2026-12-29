const { test, expect } = require('./helpers');

const read = (page, l) => page.evaluate(x => { const r = window.__jr.parseLines(x); return [r.items.map(i => [i.n, i.p]), r.total]; }, l);

test('a weight line explains the item above it, and is never an item', async ({ open }) => {
  const { page } = await open({ tab: 'split' });
  const app = ['Return eligible until Thu, Jan 07', 'Tomato, Roma, Sold in singles, 0.10 -', '0.14 KG $2.68', '0.635kg x $4.23/kg', 'Qty 1', 'Write a review + Add',
    'Return eligible until Thu, Jan 07', 'Banana, Sold in singles, 0.15 - 0.23 KG $2.60', '1.517kg x $1.72/kg', 'Qty 1', 'Shopped', 'Sample Ketchup, 1 L Bottle $4.97', 'Flavor: Tomato $5.77', 'Size: 1 L', '$0.80 from savings'];
  expect(await read(page, app)).toEqual([[['Tomato, Roma', 268], ['Banana', 260], ['Sample Ketchup, 1 L Bottle', 497]], null]);
  // the price between the two halves of the size
  expect(await read(page, ['Tomato, Roma, Sold in singles, 0.10-', '$2.68', '0.14 KG', '0.635kg x $4.23/kg'])).toEqual([[['Tomato, Roma', 268]], null]);
  // on paper: under the price, before the price, and with the price on the same line
  expect(await read(page, ['TOMATE ROMA 2.68', '0.635 kg @ $4.23/kg', 'BANANES', '1.517 kg @ $1.72/kg', '2.60', 'POMMES', '0.500 kg @ $4.00/kg 2.00', 'TOTAL 7.28']))
    .toEqual([[['TOMATE ROMA', 268], ['BANANES', 260], ['POMMES', 200]], 728]);
});

test('weight x price points at a misread price when there is no total', async ({ open }) => {
  const { page } = await open({ tab: 'split' });
  const why = l => page.evaluate(x => window.__jr.parseLines(x).items[0].why || '', l);
  expect(await why(['BANANES 2.80', '1.517 kg @ $1.72/kg'])).toBe('price');
  expect(await why(['BANANES 2.60', '1.517 kg @ $1.72/kg'])).toBe('');
});

test('an order from a store app is read from a screenshot, and each item shows its own line', async ({ open, browser }) => {
  const { page } = await open({ tab: 'split' });
  await page.clock.resume();
  const p = await browser.newPage({ viewport: { width: 393, height: 700 }, deviceScaleFactor: 3 });
  const item = (n, w, c) => `<p>Return eligible until Thu, Jan 07</p><div style="display:flex;margin:14px 0 40px"><i style="width:80px"></i><span style="flex:1;font-size:13px">${n}<br>${w}<br>Qty 1</span><b style="font-size:17px;color:#000">${c}</b></div><u>Write a review</u>`;
  await p.setContent(`<body style="margin:20px 30px;font:15px/1.7 Arial;color:#444;background:#fff">${item('Tomato, Roma, Sold in singles, 0.10 - 0.14 KG', '0.635kg x $4.23/kg', '$2.68')}${item('Banana, Sold in singles, 0.15 - 0.23 KG', '1.517kg x $1.72/kg', '$2.60')}`);
  const buffer = await p.screenshot(); await p.close();
  await page.setInputFiles('#sp-file', { name: 'image.png', mimeType: 'image/png', buffer });
  await page.click('#sp-rgo:not([disabled])', { timeout: 50000 });
  await expect(page.locator('.fbody')).toContainText('Tomato, Roma'); await expect(page.locator('.fbody')).toContainText('$2.68');
  await expect(page.locator('.fbody')).not.toContainText('4.23'); await expect(page.locator('.fbody')).not.toContainText('1.72');
  await page.locator('[data-ed1]', { hasText: 'Banana' }).click();
  await expect(page.locator('.stp1 i').first()).toBeVisible();
});
