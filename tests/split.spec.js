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

// Two things bought by two people, shared by three.
const MONA = { id: 'mona', n: 'Mona' }, HAMID = { id: 'h', n: 'Hamid' };
const dinner = (o = {}, r = {}) => split({ mode: 'it', people: [ME, MONA, HAMID], receipts: [{ ...receipt('r', 'Dinner', 'me', ['me', 'mona', 'h'],
  [{ ...item('i', 'Cake', 2499), w: { me: 1, mona: 1, h: 1 } }, { ...item('j', 'Drinks', 1695), w: { me: 1, mona: 1, h: 1 } }]), ...r }], ...o });

test('tap a person, then what they paid for; each pair settles on its own', async ({ open }) => {
  const { page, saved } = await open({ tab: 'split', data: { [SPLITS]: [dinner()] } });
  await page.click('[data-sp-open=g]');
  await expect(page.locator('.rs1')).toHaveText([/Mona pays you\s*\$13\.98/, /Hamid pays you\s*\$13\.98/]);
  await page.click('[data-payi="r|i"]'); await page.click('[data-pay=mona]'); await page.click('[data-payi="r|j"]');
  const three = [/Hamid pays you\s*\$8\.33/, /Hamid pays Mona\s*\$5\.65/, /Mona pays you\s*\$2\.68/];
  await expect(page.locator('.rs1')).toHaveText(three);
  await expect(page.locator('.own')).toHaveText([/Your own share\s*Paid \$24\.99, to get back \$11\.01\s*\$13\.98/, /Mona’s own share\s*Paid \$16\.95, to get back \$2\.97\s*\$13\.98/]);
  await page.click('[data-pop="mona>me"]');
  await expect(page.locator('.rs1 .prl')).toHaveText(/Cake 1\/3\s*\$8\.33\s*Minus what Mona paid for you\s*Drinks 1\/3\s*−\$5\.65/);
  await page.locator('.stk').first().click(); // Hamid pays right away; nothing else moves
  await expect(page.locator('.rs1').first()).toHaveClass(/st/);
  await expect(page.locator('.rs1 b')).toHaveText(['$8.33', '$5.65', '$2.68']);
  expect((await saved(SPLITS))[0].receipts[0].items.map(i => i.by)).toEqual(['me', 'mona']);
  await page.reload();
  await page.click('[data-sp-open=g]');
  await expect(page.locator('.rs1 b')).toHaveText(['$8.33', '$5.65', '$2.68']);
  await expect(page.locator('.rs1').first()).toHaveClass(/st/);
});

test('one person paid for everything: one tap', async ({ open }) => {
  const { page } = await open({ tab: 'split', data: { [SPLITS]: [dinner()] } });
  await page.click('[data-sp-open=g]'); await page.click('[data-pay=mona]');
  await expect(page.locator('.rs1')).toHaveText([/You pay Mona\s*\$13\.98/, /Hamid pays Mona\s*\$13\.98/]);
});

test('what nobody tapped belongs to the selected person', async ({ open }) => {
  const { page } = await open({ tab: 'split', data: { [SPLITS]: [dinner({ mode: 'eq' })] } });
  await page.click('[data-sp-open=g]'); await page.click('[data-payi="r|i"]'); await page.click('[data-pay=mona]');
  await expect(page.locator('.rs1 b')).toHaveText(['$8.33', '$5.65', '$2.68']);
});

test('with several receipts, tap a person and then a receipt or one of its items', async ({ open }) => {
  const s = split({ people: [ME, ALI, SARA], receipts: [receipt('r1', 'Market', 'me', ['me', 'ali', 'sara'], [item('i', 'Food', 3000), item('k', 'Soap', 600)]), receipt('r2', 'Shop', 'me', ['me', 'ali', 'sara'], [item('j', 'Gift', 900)])] });
  const { page } = await open({ tab: 'split', data: { [SPLITS]: [s] } });
  await page.click('[data-sp-open=g]');
  await page.click('[data-pay=ali]'); await page.click('[data-payr=r2]');
  await expect(page.locator('.rs1')).toHaveText([/Sara pays you\s*\$12\.00/, /Ali pays you\s*\$9\.00/, /Sara pays Ali\s*\$3\.00/]);
  await page.click('[data-pop=rr1]'); await page.click('[data-payi="r1|k"]');
  await expect(page.locator('.rs1')).toHaveText([/Sara pays you\s*\$10\.00/, /Ali pays you\s*\$5\.00/, /Sara pays Ali\s*\$5\.00/]);
});

test('tax and tip follow the items, and every cent has an owner', async ({ open }) => {
  for (const mode of ['eq', 'it']) {
    const s = dinner({ mode }, { extras: [{ id: 'x', n: 'Tax', c: 629, m: 'prop' }, { id: 'y', n: 'Tip', c: 701, m: 'equal' }, { id: 'z', n: 'Coupon', c: -101, m: 'prop' }], total: 5423 });
    s.receipts[0].items[0].by = 'me'; s.receipts[0].items[1].by = 'mona';
    const { page } = await open({ tab: 'split', data: { [SPLITS]: [s] } });
    const g = await page.evaluate(s => { const G = gcompute(s); return { ...G, rs: G.rs.map(r => r.owed) }; }, s);
    expect(g.paid.me + g.paid.mona).toBe(5423);
    expect(g.share.me + g.share.mona + g.share.h).toBe(5423);
    for (const p of ['me', 'mona', 'h']) // the payments give everyone exactly what they are owed
      expect(g.tr.reduce((a, x) => a + (x.t === p ? x.a : x.f === p ? -x.a : 0), 0)).toBe(g.net[p]);
    for (const x of g.tr) // the lines on a card add up to its amount
      expect(g.rs[0].reduce((a, o) => a + (o.id === x.f && o.by === x.t ? o.c : o.id === x.t && o.by === x.f ? -o.c : 0), 0)).toBe(x.a);
  }
});

test('removing the person who paid for an item gives it back to the main payer', async ({ open }) => {
  const s = dinner(); s.receipts[0].items[1].by = 'mona';
  const { page, saved } = await open({ tab: 'split', data: { [SPLITS]: [s] } });
  await page.click('[data-sp-open=g]'); await page.click('[data-fback]');
  await page.click('[data-rmq=mona]');
  expect((await saved(SPLITS))[0].receipts[0].items[1].by).toBeUndefined();
  await page.click('[data-step=sum]');
  await expect(page.locator('.rs1')).toHaveText([/Hamid pays you\s*\$20\.96/]);
});

test('joining two receipts keeps who paid for each', async ({ open }) => {
  const two = split({ mode: 'eq', receipts: [receipt('r1', 'Market', 'me', ['me', 'ali'], [item('i', 'Food', 3000)]), receipt('r2', 'Shop', 'ali', ['me', 'ali'], [item('j', 'Gift', 1000)])] });
  const { page } = await open({ tab: 'split', data: { [SPLITS]: [two] } });
  await page.click('[data-sp-open=g]');
  await expect(page.locator('.rs1')).toHaveText([/Ali pays you\s*\$10\.00/]);
  await page.click('[data-fback]'); await page.click('[data-fback]');
  await page.click('[data-rc=r2]'); await page.click('[data-menu]'); await page.click('[data-mmv]'); await page.click('[data-join=r1]');
  await page.click('[data-rcnext]'); await page.click('[data-step=sum]');
  await expect(page.locator('.rs1')).toHaveText([/Ali pays you\s*\$10\.00/]);
});
