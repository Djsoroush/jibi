const base = require('@playwright/test');

// Every test fails if the page throws an error. Google Fonts is blocked, so the tests work without internet.
const test = base.test.extend({
  open: async ({ page }, use) => {
    const errors = [], hosts = new Set();
    page.on('pageerror', e => errors.push(e.message));
    page.on('request', r => { if (/^http/.test(r.url())) hosts.add(new URL(r.url()).hostname); });
    await page.route(/googleapis|gstatic/, r => r.abort());
    await use(async ({ date = '2026-12-24', data = {}, tab = 'home', file = 'app.html', raw = {} } = {}) => {
      await page.clock.install({ time: new Date(date + 'T10:00:00-05:00') });
      const all = { 'mp-prefs': JSON.stringify({ tour: 1, lang: 'en', rem: 3, seg: 'bill', th: 'dark' }), ...raw };
      for (const k in data) all[k] = JSON.stringify(data[k]);
      await page.addInitScript(v => {
        if (localStorage.getItem('test-ready')) return;
        localStorage.setItem('test-ready', '1');
        for (const k in v) localStorage.setItem(k, v[k]);
      }, all);
      await page.goto(`/${file}#${tab}`);
      return { page, errors, hosts, saved: k => page.evaluate(x => JSON.parse(localStorage.getItem(x)), k) };
    });
    base.expect(errors).toEqual([]);
  },
});

const ITEMS = 'mp-items-local', SPLITS = 'jibi-splits2', GROUPS = 'jibi-groups';
const bill = o => ({ id: 'a', t: 'bill', n: 'Rent', a: 1000, s: '2026-12-29', e: 1, u: 'm', p: [], ...o });
const item = (id, n, p) => ({ id, n, p, w: {}, tax: false });
const receipt = (id, store, payer, ppl, items) =>
  ({ id, ck: 1, store, date: '2026-12-08', payer, ppl, items, extras: [], files: [], total: items.reduce((s, i) => s + i.p, 0) });
const edit = async (page, id = 'a') => { await page.click(`#v-pay [data-dt=${id}]`); await page.click(`[data-ed=${id}]`); };
const save = page => page.click('#f .addb');

module.exports = { test, expect: base.expect, ITEMS, SPLITS, GROUPS, bill, item, receipt, edit, save };
