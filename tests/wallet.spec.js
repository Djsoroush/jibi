const { test, expect, ITEMS, bill } = require('./helpers');

const card = (id, n, day, am, o) => ({ id, t: 'card', n, a: 0, s: `2026-11-${day}`, e: 1, u: 'm', p: [0], am, ...o });
const CARDS = [card('b', 'Blue card', '26', { 0: 300, 1: 286.5 }), card('c', 'Travel card', '27', { 0: 100 }), card('d', 'Store card', '28', { 0: 50 })];
const big = page => page.locator('.wt b');
const type = async (page, s) => { for (const k of s) await page.click(`[data-key="${k}"]`); };
const wallet = async (open, items = [bill(), ...CARDS]) => { const r = await open({ data: { [ITEMS]: items } }); await r.page.click('.wtl'); return r; };

test('Home shows the total of this month’s cards and opens the wallet', async ({ open }) => {
  const { page } = await open({ data: { [ITEMS]: [bill(), ...CARDS] } });
  await expect(page.locator('.wtl')).toContainText('December cards');
  await expect(page.locator('.wtl')).toContainText('$286.50');
  await expect(page.locator('.wtl')).toContainText('2 to add');
  await page.click('.wtl');
  await expect(page.locator('.cc')).toHaveCount(3);
  await expect(page.locator('.wt')).toContainText('Tap a card to add');
  await expect(page.locator('.wt')).toContainText('$1,286.50 with all payments');
});

test('Home has no wallet tile without cards', async ({ open }) => {
  const { page } = await open({ data: { [ITEMS]: [bill()] } });
  await expect(page.locator('.wtl')).toHaveCount(0);
  await page.click('[data-v=pay]'); await page.click('[data-ph="2"]');
  await expect(page.locator('.we')).toContainText('Add each credit card once');
  await page.click('[data-wadd]');
  await expect(page.locator('[data-ft=card]')).toHaveAttribute('aria-pressed', 'true');
});

test('the keypad goes from card to card, and the total adds up', async ({ open }) => {
  const { page, saved } = await wallet(open);
  await page.click('.cc >> text=Travel card');
  await type(page, '99.505'); // a third decimal is not taken
  await expect(page.locator('#a-v')).toHaveText('$99.50');
  await expect(page.locator('#a-ok')).toHaveText('Next card');
  await page.click('#a-ok');
  await expect(page.locator('#a-n')).toHaveText('Store card');
  await page.keyboard.type('20,3'); await page.keyboard.press('Backspace'); await page.keyboard.type('25');
  await expect(page.locator('#a-ok')).toHaveText('Save');
  await page.keyboard.press('Enter');
  await expect(page.locator('#asheet')).toBeHidden();
  await expect(big(page)).toHaveText('$406.25');
  const s = await saved(ITEMS);
  expect(s.map(x => x.am && x.am[1])).toEqual([undefined, 286.5, 99.5, 20.25]);
  await page.reload(); await page.click('[data-v=home]'); await page.click('.wtl');
  await expect(big(page)).toHaveText('$406.25');
});

test('a card with nothing to pay gives no reminder, until it gets an amount', async ({ open }) => {
  const { page, saved } = await wallet(open, [card('c', 'Travel card', '27', { 0: 100 })]);
  await page.click('.cc'); await page.click('#a-ok');
  await expect(page.locator('.cc')).toContainText('Nothing to pay');
  await page.click('[data-v=home]');
  await expect(page.locator('.hero:visible')).toContainText('Jan 27');
  await page.click('.wtl'); await page.click('.cc');
  await expect(page.locator('#d-w')).toHaveText('Nothing to pay');
  await expect(page.locator('#df [data-pay]')).toHaveCount(0);
  await page.click('#df [data-am]'); await type(page, '45'); await page.click('#a-ok');
  await page.click('[data-v=home]');
  await expect(page.locator('.hero:visible')).toContainText('Dec 27');
  expect((await saved(ITEMS))[0].p).toEqual([0]);
  await page.click('[data-v=pay]'); await page.click('[data-ph="1"]');
  await expect(page.locator('#h-l li')).toHaveCount(1); // only the one really paid
});

test('earlier months keep their total, also after a card is deleted', async ({ open }) => {
  const { page } = await wallet(open);
  await page.click('[data-wm="-1"]');
  await expect(page.locator('.mn h2')).toHaveText('November');
  await expect(big(page)).toHaveText('$450');
  await expect(page.locator('.cl i')).toHaveCount(3);
  await page.click('.cc >> text=Travel card'); await page.click('[data-del=c]');
  await expect(big(page)).toHaveText('$450');
  await page.click('[data-wm="1"]');
  await expect(page.locator('.cc')).toHaveCount(2);
  await page.click('[data-wm="1"]');
  await expect(page.locator('.mn h2')).toHaveText('January 2027');
  await expect(big(page)).toHaveText('$0');
});

test('a card keeps its color when another one is deleted', async ({ open }) => {
  const { page } = await wallet(open);
  const color = () => page.locator('.cc', { hasText: 'Store card' }).getAttribute('style');
  const before = await color();
  await page.click('.cc >> text=Blue card'); await page.click('[data-del=b]');
  expect(await color()).toBe(before);
  await page.reload(); await page.click('[data-v=home]'); await page.click('.wtl');
  expect(await color()).toBe(before);
});

test('the wallet works in Persian and fits a small phone', async ({ open }) => {
  const { page } = await wallet(open, [...CARDS, card('e', 'A card with a very long name that goes on', '29', { 0: 1 })]);
  await page.setViewportSize({ width: 320, height: 568 });
  await page.click('#gear'); await page.click('#b-fa'); await page.click('#set-x');
  await expect(page.locator('[data-ph="2"]')).toHaveText('کارت‌ها');
  await page.click('.cc >> text=Travel card'); await type(page, '12.5');
  await expect(page.locator('#a-v')).toHaveText('$۱۲٫۵');
  expect(await page.evaluate(() => { const f = document.getElementById('af'); return [document.documentElement.scrollWidth - innerWidth, f.scrollHeight - f.clientHeight]; })).toEqual([0, 0]);
});

test('the ring on Home shows the amount and the days left', async ({ open }) => {
  const { page } = await open({ data: { [ITEMS]: [bill()] } });
  const ring = page.locator('.ring');
  await expect(ring).toContainText('$1,000'); await expect(ring).toContainText('5 days left');
  await expect(ring.locator('circle')).toHaveCount(2);
  await page.clock.setFixedTime(new Date('2026-12-31T10:00:00-05:00')); await page.reload();
  await expect(ring).toContainText('2 days late'); await expect(ring.locator('.r')).toBeVisible();
  await expect(ring.locator('circle')).toHaveCount(1);
});
