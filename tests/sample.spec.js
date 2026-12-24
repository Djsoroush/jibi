const { test, expect } = require('./helpers');

test('the test page says its data is invented, and saves nothing', async ({ open }) => {
  const { page } = await open({ file: 'preview.html' });
  await expect(page.locator('#pv')).toContainText('SAMPLE DATA');
  await expect(page.locator('#pv')).toContainText('invented');
  await page.click('.hero:visible .go');
  expect(await page.evaluate(() => localStorage.getItem('mp-items-local'))).toBeNull();
});

test('the sample uses no real bank or store names', async ({ open }) => {
  const { page } = await open({ file: 'preview.html' });
  let all = '';
  for (const v of ['home', 'cal', 'pay', 'split']) { await page.click(`[data-v=${v}]`); all += await page.locator('.app').innerText(); }
  expect(all).not.toMatch(/cibc|costco|walmart|rogers|stm|spotify|best buy|fairstone/i);
});

test('a new person starts with an empty app', async ({ open }) => {
  const { page } = await open();
  await expect(page.locator('#pv')).toBeHidden();
  await expect(page.locator('#empty')).toBeVisible();
});

test('Persian is right to left', async ({ open }) => {
  const { page } = await open({ file: 'preview.html' });
  await page.click('#gear'); await page.click('#b-fa');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('#pv')).toContainText('ساختگی');
});
