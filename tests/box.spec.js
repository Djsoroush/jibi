// The yellow box on the photo: read one item again, or add one that is missing.
const { test, expect, photo } = require('./helpers');

const start = async (open, browser, files = 1) => {
  const o = await open({ tab: 'split' }), { page } = o;
  await page.clock.resume();
  const pic = await photo(browser);
  await page.setInputFiles('#sp-file', Array(files).fill(pic));
  await page.click('#sp-rgo:not([disabled])', { timeout: 50000 });
  await expect(page.locator('[data-ed1]')).toHaveCount(files * 4);
  return o;
};
const row = (page, n) => page.locator('[data-ed1]', { hasText: n });
const read = async page => { await page.click('[data-bx=r]'); await expect(page.locator('.rbr')).toBeVisible({ timeout: 40000 }); };

test('a wrong price is read again from the photo, next to the old one', async ({ open, browser }) => {
  const { page } = await start(open, browser);
  await expect(page.locator('#rcst')).toContainText('Adds up');
  await row(page, 'POMMES GALA').click();
  const right = await page.inputValue('#ie-p');
  await page.fill('#ie-p', '99.99'); await page.click('[data-eok]');
  await expect(page.locator('#rcst')).not.toContainText('Adds up');
  await row(page, 'POMMES GALA').click(); await page.click('[data-rag]');
  await read(page);
  await expect(page.locator('.rbr s')).toContainText('99.99');
  await expect(page.locator('.rbr')).toContainText(right);
  await page.click('[data-bx=u]');
  await expect(page.locator('.rbx')).toHaveCount(0);
  await expect(page.locator('#rcst')).toContainText('Adds up');
});

test('Keep old changes nothing', async ({ open, browser }) => {
  const { page } = await start(open, browser);
  await row(page, 'POMMES GALA').click(); await page.fill('#ie-p', '7.77'); await page.click('[data-rag]');
  await read(page);
  await page.click('.rbl [data-bx=x]');
  await expect(page.locator('.rbx')).toHaveCount(0);
  await expect(page.locator('#ie-p')).toHaveValue('7.77');
});

test('a missing item is added by dragging the box over it', async ({ open, browser }) => {
  const { page } = await start(open, browser);
  const n = await page.locator('[data-ed1]').count();
  await row(page, 'POMMES GALA').click();
  await page.click('[data-rag]');
  const want = await page.locator('.rbx .bx').boundingBox();
  await page.click('.rbh [data-bx=x]');
  await page.click('.ied [data-erm]');
  await expect(page.locator('[data-ed1]')).toHaveCount(n - 1);
  await page.click('[data-ragadd]');
  const bx = page.locator('.rbx .bx'), a = await bx.boundingBox();
  // the lower edge makes it taller, the middle moves it
  const h = await page.locator('.bx i[data-h=b]').boundingBox();
  await page.mouse.move(h.x + h.width / 2, h.y + h.height * .8); await page.mouse.down(); await page.mouse.move(h.x + h.width / 2, h.y + h.height * .8 + 40, { steps: 4 }); await page.mouse.up();
  expect((await bx.boundingBox()).height).toBeGreaterThan(a.height + 25);
  const b = await bx.boundingBox();
  await page.mouse.move(b.x + 20, b.y + b.height / 2); await page.mouse.down(); await page.mouse.move(b.x + 20, b.y + b.height / 2 - 25, { steps: 4 }); await page.mouse.up();
  expect((await bx.boundingBox()).y).toBeLessThan(b.y - 10);
  await page.click('.rbh [data-bx=x]');
  // a fresh box starts where the gap is
  await page.click('[data-ragadd]');
  const c = await bx.boundingBox(), P = await page.locator('.rbp').boundingBox();
  expect(c.y).toBeGreaterThan(P.y); expect(want.height).toBeGreaterThan(0);
  await read(page);
  await expect(page.locator('.rbr')).toContainText('POMMES GALA');
  await page.click('[data-bx=u]');
  await expect(page.locator('[data-ed1]')).toHaveCount(n);
  await expect(page.locator('#rcst')).toContainText('Adds up');
});

test('an empty part of the photo adds nothing', async ({ open, browser }) => {
  const { page } = await start(open, browser);
  const n = await page.locator('[data-ed1]').count();
  await page.click('[data-ragadd]');
  await page.locator('.rbx .bx').focus();
  for (let i = 0; i < 80; i++) await page.keyboard.press('ArrowUp');
  await page.click('[data-bx=r]');
  await expect(page.locator('.rbm.wn')).toBeVisible({ timeout: 40000 });
  await expect(page.locator('[data-bx=u]')).toHaveCount(0);
  await page.click('.rbh [data-bx=x]');
  await expect(page.locator('[data-ed1]')).toHaveCount(n);
});
