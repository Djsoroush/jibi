const { test, expect, SPLITS, item, receipt } = require('./helpers');

const ME = { id: 'me', n: '' }, ALI = { id: 'ali', n: 'Ali' }, SARA = { id: 'sara', n: 'Sara' };
const split = o => ({ id: 'g', mode: 'eq', name: 'Trip', people: [ME, ALI], settled: {}, receipts: [receipt('r', 'Market', 'me', ['me', 'ali'], [item('i', 'Food', 2000)])], ...o });
const addWine = async page => {
  await page.click('[data-fback]'); await page.click('[data-fback]');
  await page.click('[data-additem]'); await page.fill('#ie-n', 'Wine'); await page.fill('#ie-p', '60');
  await page.click('[data-eok]'); await page.click('[data-rcnext]'); await page.click('[data-step=sum]');
};

test('a "Paid back" tick does not cover a bigger amount', async ({ open }) => {
  const { page, saved } = await open({ tab: 'split', data: { [SPLITS]: [split()] } });
  await page.click('[data-sp-open=g]');
  await page.locator('.stk').click();
  await expect(page.locator('.rs1')).toHaveClass(/st/);
  expect((await saved(SPLITS))[0].settled).toEqual({ 'ali>me': 1000 });
  await addWine(page);
  await expect(page.locator('.rs1')).toContainText('$40.00');
  await expect(page.locator('.rs1 input')).not.toBeChecked();
  await expect(page.locator('.rs1')).toContainText('You ticked $10.00 as paid back');
  await page.click('[data-sp-back]');
  await expect(page.locator('.spc')).toContainText('$40.00 to collect');
});

test('ticks saved by older versions still count', async ({ open }) => {
  const { page } = await open({ tab: 'split', data: { [SPLITS]: [split({ settled: { 'ali>me': true } })] } });
  await expect(page.locator('.spc')).toContainText('All settled');
});

const giftShop = () => split({ people: [ME, ALI, SARA], receipts: [
  receipt('r1', 'Market', 'me', ['me', 'ali', 'sara'], [item('i', 'Food', 3000)]),
  receipt('r2', 'Gift shop', 'ali', ['me', 'sara'], [item('j', 'Gift', 4000)])] });
const openMove = async page => {
  await page.click('[data-sp-open=g]'); await page.click('[data-fback]'); await page.click('[data-fback]');
  await page.click('[data-rc=r2]'); await page.click('[data-menu]'); await page.click('[data-mmv]');
};

test('moving a receipt to a new split keeps the person who paid', async ({ open }) => {
  const { page } = await open({ tab: 'split', data: { [SPLITS]: [giftShop()] } });
  await openMove(page);
  await page.click('[data-mvnew]');
  await page.click('[data-rcnext]'); await page.click('[data-step=sum]');
  await expect(page.locator('.rs1')).toHaveText([/You pay Ali\s*\$20\.00/, /Sara pays Ali\s*\$20\.00/]);
});

test('moving a receipt to another split does not add a friend twice', async ({ open }) => {
  const other = split({ id: 'h', name: 'Dinner', people: [ME, { id: 'x9', n: 'ali' }], receipts: [receipt('r3', 'Pizza', 'me', ['me', 'x9'], [item('k', 'Pizza', 2000)])] });
  const { page, saved } = await open({ tab: 'split', data: { [SPLITS]: [giftShop(), other] } });
  await openMove(page);
  await page.click('[data-mvto=h]');
  const h = (await saved(SPLITS)).find(s => s.id === 'h');
  expect(h.people.map(p => p.id)).toEqual(['me', 'x9', 'sara']);
  expect(h.receipts[1].payer).toBe('x9');
});

test('every cent is shared, and the shares add up to the receipt', async ({ open }) => {
  const three = split({ people: [ME, ALI, SARA], receipts: [receipt('r', 'Market', 'me', ['me', 'ali', 'sara'], [item('i', 'Food', 1000)])] });
  const { page } = await open({ tab: 'split', data: { [SPLITS]: [three] } });
  await page.click('[data-sp-open=g]');
  const cents = (await page.locator('.rs1 b, .own span:last-child').allTextContents()).map(x => Math.round(x.replace('$', '') * 100));
  expect(cents.reduce((a, b) => a + b)).toBe(1000);
  expect(Math.max(...cents) - Math.min(...cents)).toBe(1);
});
