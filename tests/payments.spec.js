const { test, expect, ITEMS, bill, edit, save } = require('./helpers');

const ring = page => page.locator('#homeMain .ring');
const laptop = o => bill({ t: 'inst', n: 'Laptop', a: 100, s: '2026-08-15', c: 12, p: [0, 1, 2, 3, 4], ...o });

test('the countdown moves on when the app stays open for days', async ({ open }) => {
  const { page } = await open({ data: { [ITEMS]: [bill()] } });
  await expect(ring(page)).toContainText('5');
  await page.clock.setSystemTime(new Date('2026-12-30T10:00:00-05:00'));
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await page.clock.runFor(1000);
  await expect(page.locator('#h1')).toHaveText('Wed, December 30');
  await expect(ring(page)).toContainText('Late');
});

test('a new day never interrupts typing', async ({ open }) => {
  const { page } = await open({ data: { [ITEMS]: [bill()] } });
  await page.click('#fab');
  await page.fill('#f-n', 'Phone plan');
  await page.clock.setSystemTime(new Date('2026-12-25T10:00:00-05:00'));
  await page.clock.runFor(61000);
  await expect(page.locator('#h1')).toHaveText('Thu, December 24');
  await expect(page.locator('#f-n')).toHaveValue('Phone plan');
  await page.click('#f-x');
  await page.clock.runFor(1000);
  await expect(page.locator('#h1')).toHaveText('Fri, December 25');
});

test('renaming a payment keeps its paid history', async ({ open }) => {
  const { page, saved } = await open({ tab: 'payments', data: { [ITEMS]: [laptop()] } });
  await edit(page);
  await expect(page.locator('#f-c')).toHaveValue('7');
  await page.fill('#f-n', 'My laptop');
  await save(page);
  await expect(page.locator('#v-pay .ls')).toContainText('5 of 12 paid');
  await expect(page.locator('#v-pay .cd')).toContainText('$100 paid of $100');
  expect(await saved(ITEMS)).toEqual([laptop({ n: 'My laptop' })]);
});

test('a new amount counts from now on, not for months already paid', async ({ open }) => {
  const { page } = await open({ tab: 'payments', data: { [ITEMS]: [bill({ s: '2026-11-01', p: [0, 1] })] } });
  await edit(page);
  await page.fill('#f-a', '1100');
  await save(page);
  await expect(page.locator('#v-pay .cd')).toContainText('$1,000 paid of $1,000');
  await page.click('[data-pm="1"]');
  await expect(page.locator('#v-pay .cd')).toContainText('$1,100');
});

test('a new due date keeps what was already paid', async ({ open }) => {
  const { page, saved } = await open({ tab: 'payments', data: { [ITEMS]: [laptop()] } });
  await edit(page);
  await page.fill('#f-d', '2027-01-20');
  await save(page);
  await expect(page.locator('#v-pay .ls')).toContainText('5 of 12 paid');
  await expect(page.locator('#v-pay .ls')).toContainText('Next: Jan 20');
  await expect(page.locator('#v-pay .cd')).toContainText('$100 paid of $100');
  const [x] = await saved(ITEMS);
  expect(x).toMatchObject({ s: '2027-01-20', c: 7, p: [] });
  expect(x.h).toHaveLength(5);
  await page.click('[data-v=cal]');
  await page.click('[data-day="2026-12-15"]');
  await expect(page.locator('#v-cal .stk2')).toContainText('Laptop');
  await page.click('#v-cal .stk2 [data-dt]');
  await expect(page.locator('#df')).toContainText('5 of 12 paid');
});

test('editing after a skipped payment does not lose an installment', async ({ open }) => {
  const { page, saved } = await open({ tab: 'payments', data: { [ITEMS]: [laptop({ s: '2026-10-15', c: 6, p: [0, 2] })] } });
  await edit(page);
  await expect(page.locator('#f-c')).toHaveValue('4');
  await save(page);
  expect((await saved(ITEMS))[0]).toMatchObject({ s: '2026-10-15', c: 6, p: [0, 2] });
});

test('fewer or more payments left changes only what is left', async ({ open }) => {
  const { page, saved } = await open({ tab: 'payments', data: { [ITEMS]: [laptop()] } });
  await edit(page);
  await page.fill('#f-c', '3');
  await save(page);
  expect((await saved(ITEMS))[0].c).toBe(8);
  await expect(page.locator('#v-pay .ls')).toContainText('5 of 8 paid');
});

test('a finished installment can still be renamed', async ({ open }) => {
  const { page, saved } = await open({ tab: 'payments', data: { [ITEMS]: [laptop({ c: 5 })] } });
  await edit(page);
  await page.fill('#f-n', 'Old laptop');
  await save(page);
  expect((await saved(ITEMS))[0]).toMatchObject({ n: 'Old laptop', c: 5, p: [0, 1, 2, 3, 4] });
});

for (const [what, change] of [['amount', p => p.fill('#f-a', '1100')], ['interval', p => p.fill('#f-e', '2')]])
  test(`a payment due on the 31st stays on the 31st after a February edit (${what})`, async ({ open }) => {
    const { page } = await open({ date: '2027-02-10', tab: 'payments', data: { [ITEMS]: [bill({ s: '2026-12-31', p: [0, 1] })] } });
    await edit(page);
    await expect(page.locator('#f-d')).toHaveValue('2027-02-28');
    await change(page);
    await save(page);
    await page.click('[data-v=cal]');
    await page.click('[data-cm="1"]');
    if (what === 'interval') await page.click('[data-cm="1"]');
    await expect(page.locator('#v-cal .ls')).toContainText(what === 'interval' ? 'Apr 30' : 'Mar 31');
    if (what === 'interval') {
      for (let i = 0; i < 4; i++) await page.click('[data-cm="1"]');
      await expect(page.locator('#v-cal .ls')).toContainText('Aug 31');
    }
  });

test('turning on auto pay leaves a late payment late', async ({ open }) => {
  const { page, saved } = await open({ tab: 'payments', data: { [ITEMS]: [bill({ n: 'Power', s: '2026-11-20' })] } });
  await edit(page);
  await page.check('#f-ap');
  await save(page);
  await page.click('[data-v=home]');
  await expect(page.locator('.hero:visible')).toContainText('Nov 20');
  await expect(ring(page)).toContainText('Late');
  await page.click('.hero:visible .go');
  await page.click('.hero:visible .go'); // December 20 was late too
  await expect(page.locator('.hero:visible')).toContainText('Jan 20');
  await expect(page.locator('.hero:visible')).toContainText('Paid automatically');
  expect((await saved(ITEMS))[0]).toMatchObject({ ap: true, ap0: '2026-12-24', p: [0, 1] });
});

test('turning off auto pay keeps past payments paid', async ({ open }) => {
  const { page } = await open({ tab: 'payments', data: { [ITEMS]: [bill({ s: '2026-10-01', ap: true })] } });
  await edit(page);
  await page.uncheck('#f-ap');
  await save(page);
  await page.click('[data-v=home]');
  await expect(page.locator('.hero:visible')).toContainText('Jan 1');
});

test('a full phone shows a warning, and saves again when there is room', async ({ open }) => {
  const { page, saved } = await open({ data: { [ITEMS]: [] } });
  await page.evaluate(() => {
    for (const [k, n] of [['x', 1e6], ['y', 1e3], ['z', 8]]) try { for (let i = 0; ; i++) localStorage.setItem(k + i, 'x'.repeat(n)); } catch (e) {}
  });
  const add = async n => { await page.click('#fab'); await page.fill('#f-n', n); await page.fill('#f-a', '50'); await save(page); };
  await add('Phone plan');
  await expect(page.locator('#note')).toContainText('storage is full');
  expect(await saved(ITEMS)).toEqual([]);
  await page.evaluate(() => Object.keys(localStorage).filter(k => /^[xyz]\d/.test(k)).forEach(k => localStorage.removeItem(k)));
  await add('Gym');
  await expect(page.locator('#note')).toBeHidden();
  expect(await saved(ITEMS)).toHaveLength(2);
});
