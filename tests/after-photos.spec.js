const { test, expect, SPLITS } = require('./helpers');

const OLD = n => ({ id: 's' + n, name: '', mode: 'eq', people: [{ id: 'me', n: '' }, { id: 'a' + n, n: 'Ali' }], settled: {},
  receipts: [{ id: 'r' + n, store: 'Sample Store ' + n, date: '2026-12-0' + (n % 9 + 1), payer: 'me', ppl: ['me', 'a' + n], items: [{ id: 'i' + n, n: 'MILK', p: 500, w: {}, tax: false }], extras: [], files: [], total: 500 }] });
const PIC = { name: 'image.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64') };
const withSplits = (open, n) => open({ tab: 'split', data: { [SPLITS]: Array.from({ length: n }, (_, i) => OLD(i + 1)) } });

test('old splits stay off the page after the photos, behind one link with a search', async ({ open }) => {
  const { page } = await withSplits(open, 9);
  await page.setInputFiles('#sp-file', PIC);
  await expect(page.locator('#sp-read')).toBeVisible();
  await expect(page.locator('#sp-read')).not.toContainText('Sample Store');
  await page.click('[data-rpick]');
  await expect(page.locator('#ro-l li')).toHaveCount(9);
  await page.fill('#ro-q', 'store 7');
  await expect(page.locator('#ro-l li')).toHaveCount(1);
  await page.click('#ro-l [data-rto]');
  await expect(page.locator('.rto')).toContainText('Sample Store 7');
  await page.click('[data-rpick]');
  await page.click('#spsheet [data-rto=new]');
  await expect(page.locator('.rto')).toHaveCount(0);
});

test('a photo is replaced or deleted from its own sheet, and the last one leads back to the splits', async ({ open }) => {
  const { page } = await withSplits(open, 1);
  await page.setInputFiles('#sp-file', [PIC, PIC]);
  await expect(page.locator('#sp-rdl li')).toHaveCount(2);
  await page.locator('[data-rsh]').first().click();
  await page.setInputFiles('#spsheet [data-rrep]', { ...PIC, name: 'other.png' });
  await expect(page.locator('#sp-rdl li')).toHaveCount(2);
  await expect(page.locator('#sp-rdl li').first()).toContainText('other.png');
  await page.locator('[data-rsh]').first().click(); await page.click('[data-rdel]');
  await expect(page.locator('#sp-rdl li')).toHaveCount(1);
  await page.locator('[data-rsh]').first().click(); await page.click('[data-rdel]');
  await expect(page.locator('#sp-read')).toHaveCount(0);
  await expect(page.locator('[data-sp-open]')).toHaveCount(1);
});

test('the + button adds a photo and never replaces one', async ({ open }) => {
  const { page } = await withSplits(open, 1);
  await page.setInputFiles('#sp-file', PIC);
  const pick = page.waitForEvent('filechooser');
  await page.click('#fab');
  await (await pick).setFiles(PIC);
  await expect(page.locator('#sp-rdl li')).toHaveCount(2);
});

test('store names: misread "dépanneur", stray words, and names you corrected', async ({ open }) => {
  const { page } = await withSplits(open, 1);
  const store = l => page.evaluate(x => window.__jr.meta(x).store, l);
  expect(await store(['Denannieur Peel', 'LAIT 2L 4.59'])).toBe('Depanneur Peel');
  expect(await store(['View', 'Plomberie Exemple', 'Service 340.29'])).toBe('Plomberie Exemple');
  expect(await store(['View', '340.29'])).toBe('');
  await page.click('[data-sp-open]'); await page.click('[data-menu]'); await page.click('[data-mrc]'); await page.click('[data-rci]');
  await page.fill('[data-rf=store]', 'Sample Shop'); await page.locator('[data-rf=store]').press('Tab');
  expect(await store(['Sample Store', 'LAIT 2L 4.59'])).toBe('Sample Shop');
  expect(await store(['Costco', 'LAIT 2L 4.59'])).toBe('Costco');
});
