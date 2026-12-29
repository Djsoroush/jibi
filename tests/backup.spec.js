const fs = require('fs');
const { test, expect, ITEMS, SPLITS, GROUPS, bill, item, receipt } = require('./helpers');

const file = x => ({ name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(typeof x === 'string' ? x : JSON.stringify(x)) });
const split = { id: 'g', mode: 'eq', name: 'Trip', people: [{ id: 'me', n: '' }, { id: 'ali', n: 'Ali' }], settled: { 'ali>me': 1000 }, receipts: [receipt('r', 'Market', 'me', ['me', 'ali'], [item('i', 'Food', 2000)])] };

const bad = {
  'an empty record': { items: [null] },
  'a payment without a date': { items: [{ id: 'x', t: 'bill', n: 'A' }] },
  'an impossible date': { items: [bill({ s: '2026-02-31' })] },
  'an unknown payment type': { items: [bill({ t: 'bill"><img src=x onerror=window.hacked=1>' })] },
  'an empty group': { items: [], groups: [null] },
  'a broken split': { items: [], splits: [{ id: 'q', people: [], receipts: [null] }] },
  'splits that are not a list': { items: [], splits: 'x' },
  'half a file': '{"items":[',
  'another kind of file': [1, 2],
};
for (const name in bad)
  test(`a backup with ${name} is refused and changes nothing`, async ({ open }) => {
    const { page, saved } = await open({ data: { [ITEMS]: [bill()], [SPLITS]: [split] } });
    page.on('dialog', d => d.accept());
    await page.setInputFiles('#rs', file(bad[name]));
    await expect(page.locator('#note')).toContainText('Nothing was changed');
    expect(await saved(ITEMS)).toEqual([bill()]);
    expect(await saved(SPLITS)).toEqual([split]);
    await page.reload();
    await expect(page.locator('.hero:visible')).toContainText('Rent');
    expect(await page.evaluate(() => window.hacked)).toBeUndefined();
  });

test('a backup restores to exactly the same data', async ({ open }) => {
  const items = [bill({ h: [{ d: '2026-10-01', a: 950 }], md: 31, am: { 0: 900 }, ap: true, ap0: '2026-12-01' }),
    bill({ id: 'b', t: 'card', n: { en: 'Card', fa: 'کارت' }, a: 0, am: { 1: 20.5 }, p: [0], cl: 3 })], groups = [{ id: 'g1', n: 'Friends', m: ['Ali'] }];
  const { page, saved } = await open({ data: { [ITEMS]: items, [SPLITS]: [split], [GROUPS]: groups } });
  await page.click('#gear');
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('#bk')]);
  const text = fs.readFileSync(await d.path(), 'utf8');
  await page.evaluate(() => ['mp-items-local', 'jibi-splits2', 'jibi-groups'].forEach(k => localStorage.removeItem(k)));
  await page.reload();
  await page.setInputFiles('#rs', file(text));
  await expect(page.locator('#toast')).toContainText('Backup restored');
  expect(await saved(ITEMS)).toEqual(items);
  expect(await saved(SPLITS)).toEqual([split]);
  expect(await saved(GROUPS)).toEqual(groups);
});

test('one damaged record does not stop the app, and the original is put aside', async ({ open }) => {
  const { page, saved } = await open({ data: { [ITEMS]: [null, bill()] } });
  await expect(page.locator('.hero:visible')).toContainText('Rent');
  expect(await saved(ITEMS + '-damaged')).toEqual([null, bill()]);
});

test('unreadable storage does not stop the app', async ({ open }) => {
  const { page } = await open({ raw: { [ITEMS]: '{oops', 'mp-prefs': '{"lang":"xx","th":7,"tour":1}' } });
  await expect(page.locator('#empty')).toBeVisible();
});
