// Items that are only mine, typed receipts, one receipt's own options, and putting splits together.
const { test, expect, SPLITS, item, receipt } = require('./helpers');

const ME = { id: 'me', n: '' }, ALI = { id: 'ali', n: 'Ali' };
const R = (o = {}) => ({ ...receipt('r', 'Market', 'me', ['me', 'ali'], [item('i', 'Bread', 1000), { ...item('j', 'Razor', 3000), tax: true }, { ...item('k', 'Soap', 1000), tax: true }]),
  extras: [{ id: 'x', n: 'Tax', c: 600, m: 'tax' }], total: 5600, ...o });
const split = (o = {}) => ({ id: 'g', mode: 'eq', name: '', people: [ME, ALI], settled: {}, receipts: [R()], ...o });
const pic = page => page.locator('#shpic canvas').getAttribute('aria-label');
const go = async (open, list) => { const o = await open({ tab: 'split', data: { [SPLITS]: list } }); await o.page.click('[data-sp-open=g]'); return o; };
const own = async (page, ...n) => { await page.click('[data-menu]'); await page.click('[data-mown]'); for (const x of n) await page.locator('[data-ownt]', { hasText: x }).click(); await page.click('#spsheet .addb'); };

for (const mode of ['eq', 'it']) test(`an item that is only mine leaves the split with its tax, and is not in the picture (${mode})`, async ({ open }) => {
  const g = split({ mode }); g.receipts[0].items.forEach(i => i.w = { me: 1, ali: 1 });
  const { page, saved } = await go(open, [g]);
  await expect(page.locator('.rs1')).toContainText('$28.00');
  await own(page, 'Razor');
  // 10 + 10 + a quarter of the tax
  await expect(page.locator('.rs1')).toContainText('$10.75');
  await expect(page.locator('#v-split')).toContainText('Only mine: 1 item, $34.50');
  await expect(page.locator('.ptiles')).not.toContainText('Razor');
  for (const b of ['[data-shall]', '[data-pop="ali>me"]']) {
    await page.click(b); if (b != '[data-shall]') await page.click('[data-shp=ali]');
    const said = await pic(page);
    expect(said).toContain('$10.75'); expect(said).not.toMatch(/Razor|34\.50|56\.00|only|own/i);
    await page.click('#spsheet [data-shx]');
  }
  await page.reload(); expect((await saved(SPLITS))[0].receipts[0].items[1].own).toBe(1);
  // the receipt itself still adds up
  await page.click('[data-v=split]'); await page.click('[data-sp-open=g]'); await page.click('[data-menu]'); await page.click('[data-mrc]');
  await expect(page.locator('#rcst')).toContainText('Adds up');
  await page.locator('[data-ed1]', { hasText: 'Razor' }).click(); await page.locator('#ie-o').uncheck(); await page.click('[data-eok]');
  expect((await saved(SPLITS))[0].receipts[0].items[1].own).toBeUndefined();
});

for (const mode of ['eq', 'it']) test(`my own item that a friend paid for is still owed, without its name (${mode})`, async ({ open }) => {
  const g = split({ mode }); g.receipts[0].payer = 'ali'; g.receipts[0].items.forEach(i => i.w = { me: 1, ali: 1 });
  const { page } = await go(open, [g]);
  await own(page, 'Razor');
  await expect(page.locator('.rs1')).toContainText(/You pay Ali\s*\$45\.25/); // 10.75 + 30 + its tax 4.50
  await page.click('[data-shall]');
  const said = await pic(page); expect(said).not.toContain('Razor'); expect(said).toContain('$34.50'); expect(said).toContain('$56.00');
});

test('when every item is only mine, nobody owes anything', async ({ open }) => {
  const { page } = await go(open, [split()]);
  await own(page, 'Bread', 'Razor', 'Soap');
  await expect(page.locator('#v-split')).toContainText('Nobody owes anything');
});

test('a receipt is typed in from Settle up with one name and one price', async ({ open }) => {
  const { page, saved } = await go(open, [split()]);
  await page.click('[data-addrc]'); await page.click('[data-ahand]');
  await page.click('[data-tygo]'); await expect(page.locator('#ty-n')).toBeVisible(); // nothing typed yet
  await page.fill('#ty-n', 'Hotel'); await page.fill('#ty-p', '40'); await page.click('[data-tygo]');
  await expect(page.locator('.ptiles')).toContainText('Hotel');
  await expect(page.locator('.rs1')).toContainText('$48.00');
  expect((await saved(SPLITS))[0].receipts[1]).toMatchObject({ store: 'Hotel', total: 4000, payer: 'me' });
});

test('every receipt of a split has its own options', async ({ open }) => {
  const { page, saved } = await go(open, [split({ receipts: [R(), { ...receipt('q', '', 'me', ['me', 'ali'], [item('z', 'Taxi', 2000)]), total: null }] })]);
  await expect(page.locator('.ptiles')).toContainText('Taxi'); // its only item is its name
  await page.click('.pex[data-ropt=q]');
  await page.fill('[data-rf=store]', 'Airport taxi'); await page.press('[data-rf=store]', 'Enter');
  await page.fill('[data-rf=total]', '30'); await page.press('[data-rf=total]', 'Enter');
  await page.click('[data-rpay=ali]');
  await page.click('#spsheet .addb');
  await expect(page.locator('.ptiles')).toContainText(/Airport taxi\s*\$30\.00/);
  await expect(page.locator('.rs1')).toContainText('$13.00'); // 28 - 15
  await page.click('.pex[data-ropt=r]'); await page.click('[data-rit]');
  await page.locator('[data-ed1]', { hasText: 'Soap' }).click(); await page.fill('#ie-n', 'Shampoo'); await page.click('[data-eok]');
  await page.click('[data-rcnext]'); await expect(page.locator('.ptiles')).toBeVisible(); // straight back to Settle up
  await page.click('.pex[data-ropt=q]'); await page.click('[data-rcdel]');
  await expect(page.locator('.ptiles')).not.toContainText('Airport taxi');
  await page.click('#undo');
  await expect(page.locator('.ptiles')).toContainText('Airport taxi');
  expect((await saved(SPLITS))[0].receipts).toHaveLength(2);
});

test('splits are put together from the list, with their people and paid back amounts, and Undo brings them back', async ({ open }) => {
  const h = split({ id: 'h', mode: 'it', people: [ME, { id: 'a2', n: 'ali' }, { id: 's', n: 'Sara' }], settled: { 'a2>me': 500 },
    receipts: [receipt('p', 'Pizza', 'me', ['me', 'a2', 's'], [{ ...item('y', 'Pizza', 3000), w: { me: 1, a2: 1, s: 1 } }])] });
  const { page, saved } = await open({ tab: 'split', data: { [SPLITS]: [split(), h] } });
  await page.click('[data-mgopen]');
  await expect(page.locator('[data-mggo]')).toBeDisabled();
  await page.click('[data-mgt=g]'); await page.click('[data-mgt=h]'); await page.click('[data-mggo]');
  await expect(page.locator('.rs1')).toHaveText([/Ali pays you\s*\$33\.00/, /Sara pays you\s*\$10\.00/, /Ali pays you\s*\$5\.00/]);
  const s = await saved(SPLITS); expect(s).toHaveLength(1); expect(s[0].people.map(p => p.id)).toEqual(['me', 'ali', 's']);
  await page.click('#undo');
  await expect(page.locator('[data-sp-open]')).toHaveCount(2);
});

test('another split is added from inside a split', async ({ open }) => {
  const { page } = await open({ tab: 'split', data: { [SPLITS]: [split(), split({ id: 'h', receipts: [receipt('p', 'Pizza', 'ali', ['me', 'ali'], [item('y', 'Pizza', 2000)])] })] } });
  await page.click('[data-sp-open=g]'); await page.click('[data-addrc]'); await page.click('[data-amg]');
  await page.click('[data-mgt=h]'); await page.click('[data-mggo]');
  await expect(page.locator('.rs1')).toContainText(/Ali pays you\s*\$18\.00/);
});
