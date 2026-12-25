const fs = require('fs');
const { test, expect, ITEMS, bill, edit, save } = require('./helpers');

const PAST = 'jibi-past';
const rent = o => bill({ s: '2026-09-29', p: [0, 1, 2], pd: { 1: '2026-10-27', 2: '2026-11-28' }, ...o });
const card = { id: 'b', t: 'card', n: 'Blue card', a: 0, s: '2026-11-05', e: 1, u: 'm', p: [0, 1], am: { 0: 300, 1: 250.5 }, pd: { 1: '2026-12-02' } };
const hist = page => page.click('[data-ph="1"]');
const list = page => page.locator('#h-l');

test('marking as paid saves the day, and undoing it removes the day', async ({ open }) => {
  const { page, saved } = await open({ data: { [ITEMS]: [bill()] } });
  await page.click('.hero:visible .go');
  expect((await saved(ITEMS))[0]).toMatchObject({ p: [0], pd: { 0: '2026-12-24' } });
  await page.click('[data-v=pay]'); await hist(page);
  await expect(list(page)).toContainText('December 2026');
  await expect(list(page)).toContainText('Paid Dec 24');
  await page.click('#h-l [data-dt]');
  await page.click('#df .go');
  expect(await saved(ITEMS)).toEqual([bill()]);
  await expect(page.locator('#v-pay')).toContainText('Nothing paid yet');
});

test('history lists every month, and an older payment shows its due date', async ({ open }) => {
  const { page } = await open({ tab: 'payments', data: { [ITEMS]: [rent(), card] } });
  await hist(page);
  await expect(page.locator('#h-l h2')).toHaveText(['December 2026', 'November 2026', 'October 2026', 'September 2026']);
  await expect(list(page)).toContainText('$1,300 paid');
  await expect(list(page)).toContainText('Due Sep 29');
  await expect(list(page)).toContainText('Paid Dec 2');
  await page.fill('#h-q', 'BLUE');
  await expect(page.locator('#h-l li')).toHaveCount(2);
  await expect(page.locator('#h-q')).toBeFocused();
  await page.click('[data-hf=bill]');
  await expect(list(page)).toContainText('No past payments found');
  await page.fill('#h-q', '');
  await expect(page.locator('#h-l li')).toHaveCount(3);
});

test('a date shows what was paid that day, or the closest payments', async ({ open }) => {
  const { page } = await open({ tab: 'payments', data: { [ITEMS]: [rent(), card] } });
  await hist(page);
  await page.fill('#h-d', '2026-10-27');
  await expect(page.locator('#h-l h2')).toHaveText(['Tuesday, October 27, 2026']);
  await expect(page.locator('#h-l li')).toHaveCount(1);
  await page.fill('#h-d', '2026-11-20');
  await expect(list(page)).toContainText('Nothing paid on this day');
  await expect(page.locator('#h-l h2')).toHaveText(['Friday, November 20, 2026', 'Just before', 'Just after']);
  await expect(list(page)).toContainText('Due Nov 5');
  await expect(list(page)).toContainText('Paid Nov 28');
  await page.click('[data-hc]');
  await expect(page.locator('#h-l h2')).toHaveCount(4);
});

test('a payment shows its own history, and the paid day can be corrected', async ({ open }) => {
  const { page, saved } = await open({ tab: 'payments', data: { [ITEMS]: [card] } });
  await hist(page);
  await page.click('#h-l [data-i="1"]');
  await expect(page.locator('#df')).toContainText('$550.50');
  await expect(page.locator('#df')).toContainText('$275.25');
  await expect(page.locator('#df')).toContainText('$49.50 less than the time before');
  await page.fill('#d-pd', '2026-12-04');
  await expect(page.locator('#d-w')).toHaveText('Paid Dec 4');
  await expect(page.locator('#df [data-hr="1"]')).toHaveText('Paid Dec 4');
  expect((await saved(ITEMS))[0].pd).toEqual({ 1: '2026-12-04' });
  await page.fill('#d-pd', '2027-01-04'); // not a day in the future
  expect((await saved(ITEMS))[0].pd).toEqual({ 1: '2026-12-04' });
});

test('deleting a payment keeps its history until that is deleted too', async ({ open }) => {
  const { page, saved } = await open({ tab: 'payments', data: { [ITEMS]: [rent()] } });
  const del = async () => { await page.click('#v-pay [data-dt=a]'); await page.click('[data-del=a]'); };
  await del();
  await expect(page.locator('#toast')).toContainText('Its history stays');
  await page.click('#undo');
  expect(await saved(ITEMS)).toEqual([rent()]);
  expect(await saved(PAST)).toEqual([]);
  await del();
  expect(await saved(ITEMS)).toEqual([]);
  await page.reload(); await hist(page);
  await expect(page.locator('#h-l li')).toHaveCount(3);
  await expect(list(page)).toContainText('Paid Nov 28, Deleted');
  await page.click('[data-v=cal]'); await page.click('[data-cm="-1"]');
  await expect(page.locator('#v-cal .ls')).toContainText('Due Nov 29, paid Nov 28');
  await page.click('#v-cal .ls [data-dt]');
  await expect(page.locator('#df [data-ed]')).toHaveCount(0);
  await page.click('[data-hx]');
  expect(await saved(PAST)).toEqual([]);
  await page.click('#undo');
  expect(await saved(PAST)).toHaveLength(1);
});

test('a payment that was never paid leaves no history', async ({ open }) => {
  const { page, saved } = await open({ tab: 'payments', data: { [ITEMS]: [bill()] } });
  await page.click('#v-pay [data-dt=a]'); await page.click('[data-del=a]');
  await expect(page.locator('#toast')).toHaveText(/Rent deleted\s*Undo/);
  expect(await saved(PAST)).toBeNull();
});

test('paid days stay when a payment is edited', async ({ open }) => {
  const { page, saved } = await open({ tab: 'payments', data: { [ITEMS]: [rent()] } });
  await edit(page); await page.fill('#f-n', 'Home'); await save(page);
  expect((await saved(ITEMS))[0].pd).toEqual(rent().pd);
  await edit(page); await page.fill('#f-d', '2027-01-10'); await save(page);
  expect((await saved(ITEMS))[0].h).toEqual([{ d: '2026-09-29', a: 1000 }, { d: '2026-10-29', a: 1000, w: '2026-10-27' }, { d: '2026-11-29', a: 1000, w: '2026-11-28' }]);
  await hist(page);
  await expect(page.locator('#h-l li')).toHaveCount(3);
});

test('the calendar goes back to the first payment', async ({ open }) => {
  const { page } = await open({ tab: 'calendar', data: { [ITEMS]: [rent({ s: '2025-10-29' })] } });
  for (let i = 0; i < 14; i++) await page.click('[data-cm="-1"]');
  await expect(page.locator('#v-cal .mh h2')).toHaveText('October 2025');
  await expect(page.locator('#v-cal .ls')).toContainText('Rent');
  await expect(page.locator('[data-cm="-1"]')).toBeDisabled();
});

test('a backup keeps the history of deleted payments, and an older backup leaves it alone', async ({ open }) => {
  const past = [{ id: 'z', t: 'bill', n: 'Old plan', a: 0, s: '2026-01-05', e: 1, u: 'm', p: [], h: [{ d: '2026-05-05', a: 55, w: '2026-05-04' }], x: 1 }];
  const { page, saved } = await open({ data: { [ITEMS]: [rent()], [PAST]: past } });
  page.on('dialog', d => d.accept());
  await page.click('#gear');
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('#bk')]);
  const all = JSON.parse(fs.readFileSync(await d.path(), 'utf8'));
  const put = async x => { await page.setInputFiles('#rs', { name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(x)) }); };
  await put({ ...all, past: [] });
  await expect.poll(() => saved(PAST)).toEqual([]);
  await put(all);
  await expect.poll(() => saved(PAST)).toEqual(past);
  expect(await saved(ITEMS)).toEqual([rent()]);
  await put({ app: 'jibi', v: 2, items: [bill()] });
  await expect.poll(() => saved(ITEMS)).toEqual([bill()]);
  expect(await saved(PAST)).toEqual(past);
  await put({ ...all, past: [{ id: 'z' }] });
  await expect(page.locator('#note')).toContainText('Nothing was changed');
  expect(await saved(PAST)).toEqual(past);
});
