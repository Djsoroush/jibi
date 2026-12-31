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

// Invented French receipts. Each row: name, price in cents, taxed.
const FRENCH = {
  'other words for subtotal, total and payment': [`        MARCHE EXEMPLE

TWININGS THE VERT     4.29
PAIN BLANC            3.49
SAVON VAISSELLE       5.00 FP

TOTAL PARTIEL        12.78
TPS                   0.25
TVQ                   0.50
NET A PAYER          13.53
COMPTANT             20.00
MONNAIE               6.47
4 ARTICLES`, [['TWININGS THE VERT', 429, false], ['PAIN BLANC', 349, false], ['SAVON VAISSELLE', 500, true]], [25, 50], 1353],
  'groceries with a discount and a bottle deposit': [`        EPICERIE EXEMPLE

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
2026-12-20 14:22`, [['LAIT 2L', 459, false], ['FROMAGE CHEDDAR', 599, false], ['EAU GAZEUSE', 349, true], ['PAIN CROUTE', 329, false]], [10, 17, 35], 1798],
  'a restaurant bill with a tip after the total': [`       RESTO EXEMPLE

2 POUTINE            23.90
1 SALADE CESAR       12.50
3 LIMONADE           11.25

SOUS-TOTAL           47.65
TPS                   2.38
TVQ                   4.75
TOTAL                54.78
POURBOIRE             8.22
TOTAL                63.00
20 DEC 2026`, [['POUTINE ×2', 2390, true], ['SALADE CESAR', 1250, true], ['LIMONADE ×3', 1125, true]], [238, 475, 822], 6300],
  'prices with a comma and the dollar sign after': [`      PHARMACIE EXEMPLE

SHAMPOING             6,99 $
DENTIFRICE            3,49 $
SAVON MAIN            4,29 $

SOUS-TOTAL           14,77 $
TPS                   0,74 $
TVQ                   1,47 $
TOTAL                16,98 $`, [['SHAMPOING', 699, true], ['DENTIFRICE', 349, true], ['SAVON MAIN', 429, true]], [74, 147], 1698],
};
for (const name in FRENCH)
  test(`reads a French receipt: ${name}`, async ({ open, browser }) => {
    const [text, items, extras, total] = FRENCH[name], { page } = await open({ tab: 'split' });
    await page.clock.resume();
    const pic = (await photo(browser, text)).buffer.toString('base64');
    const got = await page.evaluate(async b => {
      const { x } = await __jr.readReceipt(new File([Uint8Array.from(atob(b), c => c.charCodeAt(0))], 'r.png', { type: 'image/png' }));
      return [x.items.map(i => [i.n, i.p, i.tax]), x.extras.map(e => e.c), x.total];
    }, pic);
    expect(got).toEqual([items, extras, total]);
  });

test('a corrected name is remembered for the next receipt', async ({ open, browser }) => {
  const { page } = await open({ tab: 'split' });
  await page.clock.resume();
  const pic = await photo(browser);
  const readIt = async () => { await page.setInputFiles('#sp-file', pic); await page.click('#sp-rgo:not([disabled])', { timeout: 50000 }); };
  await readIt();
  await page.locator('[data-ed1]', { hasText: 'POMMES GALA' }).click();
  await page.locator('#v-split [data-ef=n]').fill('Gala apples');
  await page.click('[data-eok]');
  await page.reload(); await page.click('[data-v=split]');
  await readIt();
  await expect(page.locator('.fbody')).toContainText('Gala apples');
  await expect(page.locator('.fbody')).not.toContainText('POMMES');
});
