const { test, expect, ITEMS, SPLITS, bill, item, receipt } = require('./helpers');

const list = [
  bill(),
  bill({ id: 'b', t: 'inst', n: 'Laptop', a: 100, s: '2026-10-30', c: 12, p: [0, 1] }),
  bill({ id: 'c', t: 'card', n: 'Travel card', a: 0, s: '2026-12-31', am: {} }),
];

test('the next 7 days are colored cards that can be paid, opened and filled in', async ({ open }) => {
  const { page, saved } = await open({ data: { [ITEMS]: list } });
  await expect(page.locator('.stk2 .pcd')).toHaveCount(2);
  await page.click('.stk2 [data-pay=b]');
  await expect(page.locator('.stk2 .pcd')).toHaveCount(1);
  expect((await saved(ITEMS)).find(x => x.id == 'b').p).toEqual([0, 1, 2]);
  await page.click('.stk2 .adda');
  await expect(page.locator('#asheet')).toBeVisible();
  await page.click('#a-x');
  await page.click('.stk2 .pcm');
  await expect(page.locator('#dsheet .dc')).toContainText('Travel card');
});

test('the calendar puts one piece of ring around a day for each payment', async ({ open }) => {
  const { page } = await open({ tab: 'calendar', data: { [ITEMS]: [...list, bill({ id: 'd', n: 'Phone', s: '2026-12-30' })] } });
  await expect(page.locator('[data-day="2026-12-30"] circle')).toHaveCount(2);
  await expect(page.locator('[data-day="2026-12-29"] circle')).toHaveCount(1);
  await expect(page.locator('[data-day="2026-12-28"] circle')).toHaveCount(0);
  await page.click('[data-day="2026-12-30"]');
  await expect(page.locator('#v-cal .pcd')).toHaveCount(2);
});

test('To pay shows what is left of the month in a ring, by type', async ({ open }) => {
  const { page } = await open({ tab: 'payments', data: { [ITEMS]: list } });
  await expect(page.locator('.big b')).toHaveText('$1,100');
  await expect(page.locator('.big circle')).toHaveCount(2);
  await expect(page.locator('#v-pay .sgp i')).toHaveCount(12);
  await expect(page.locator('#v-pay .sgp i.on')).toHaveCount(2);
});

test('the form shows the card you are making', async ({ open }) => {
  const { page } = await open();
  await page.click('#fab'); await page.click('[data-ft=bill]');
  await page.fill('#f-n', 'Internet'); await page.fill('#f-a', '65'); await page.fill('#f-d', '2027-01-05');
  await expect(page.locator('#fpv')).toContainText('Internet');
  await expect(page.locator('#fpv')).toContainText('$65');
  await expect(page.locator('#fpv')).toContainText('Due Jan 5');
});

test('long names and amounts fit a small phone, in both languages and both themes', async ({ open }) => {
  const name = 'A very long name for a payment that repeats every month', big = 1234567.89;
  const g = { id: 'g', mode: 'it', name, people: [{ id: 'me', n: '' }, { id: 'x', n: 'Ali' }], settled: {},
    receipts: [receipt('r', 'Shop', 'me', ['me', 'x'], [{ ...item('i', 'Milk', 12345678), w: { x: 1 } }])] };
  const { page } = await open({ data: { [SPLITS]: [g], [ITEMS]: [bill({ n: name, a: big }), bill({ id: 'b', n: name, a: big, s: '2026-12-30' }), bill({ id: 'c', t: 'inst', n: name, a: big, s: '2026-12-30', c: 40 })] } });
  await page.setViewportSize({ width: 320, height: 640 });
  for (const [lang, th] of [['en', 'dark'], ['fa', 'light']]) {
    await page.click('#gear'); await page.click('#b-' + lang); await page.click(`[data-th=${th}]`); await page.click('#set-x');
    for (const v of ['home', 'cal', 'pay', 'split']) {
      await page.click(`.nav-b [data-v=${v}]`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${v} ${lang}`).toBe(320);
      const cut = await page.evaluate(() => [...document.querySelectorAll('.pcd,.big,.spc,.hero,.rw')].filter(e => e.offsetParent && e.scrollWidth > e.clientWidth + 1).map(e => e.className));
      expect(cut, `${v} ${lang}`).toEqual([]);
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/s-${lang}-${v}.png` });
    }
  }
});
