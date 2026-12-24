const fs = require('fs');
const { test, expect, ITEMS, bill } = require('./helpers');

// Opens the calendar sheet, saves the file and reads it back with a real calendar library.
const read = async (page, open) => {
  const ICAL = (await import('ical.js')).default;
  await open();
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('[data-calgo]')]);
  const text = fs.readFileSync(await d.path(), 'utf8');
  for (const l of text.split('\r\n')) expect(Buffer.byteLength(l)).toBeLessThanOrEqual(75);
  expect(text.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/);
  const events = new ICAL.Component(ICAL.parse(text)).getAllSubcomponents('vevent').map(v => new ICAL.Event(v));
  return { text, events, dates: (e, n) => {
    if (!e.isRecurring()) return [e.startDate.toString()];
    const it = e.iterator(), out = [];
    for (let x; out.length < n && (x = it.next());) out.push(x.toString());
    return out;
  } };
};
const one = page => async () => { await page.click('#v-pay [data-dt=a]'); await page.click('[data-cal=a]'); };

test('a monthly bill repeats, with two alerts at 9 in the morning, and shows no amount', async ({ open }) => {
  const { page } = await open({ tab: 'payments', data: { [ITEMS]: [bill()] } });
  const { text, events, dates } = await read(page, async () => { await one(page)(); await page.selectOption('#cal-d', '2'); });
  expect(events[0].summary).toBe('Rent is due');
  expect(dates(events[0], 3)).toEqual(['2026-12-29', '2027-01-29', '2027-03-29']); // February has its own event
  expect(text.match(/TRIGGER:.*/g).slice(0, 2).map(x => x.trim())).toEqual(['TRIGGER:-PT39H', 'TRIGGER:PT9H']); // 2 days before at 9:00, and on the day at 9:00
  expect(text).not.toContain('1000');
});

// The calendar must show the same dates as Jibi, also for short months, paid-ahead months and the last payment.
const cases = {
  'the 31st': [{ s: '2026-12-31' }, ['2026-12-31', '2027-01-31', '2027-02-28', '2027-03-31', '2027-04-30']],
  'the 30th': [{ s: '2026-12-30' }, ['2026-12-30', '2027-01-30', '2027-02-28', '2027-03-30', '2027-04-30']],
  '3 installments across February': [{ t: 'inst', s: '2027-01-30', c: 3 }, ['2027-01-30', '2027-02-28', '2027-03-30']],
  'starting in a short February': [{ s: '2026-12-30', p: [0, 1] }, ['2027-02-28', '2027-03-30', '2027-04-30']],
  'every 2 weeks': [{ s: '2026-12-11', e: 2, u: 'w' }, ['2026-12-25', '2027-01-08', '2027-01-22']],
  'the last 2 installments': [{ t: 'inst', s: '2026-10-15', c: 5, p: [0, 1, 2] }, ['2027-01-15', '2027-02-15']],
  'a month paid ahead': [{ s: '2026-12-28', p: [1] }, ['2026-12-28', '2027-02-28', '2027-03-28']],
  'one time': [{ t: 'once', s: '2027-01-05' }, ['2027-01-05']],
};
for (const name in cases)
  test(`calendar dates: ${name}`, async ({ open }) => {
    const [o, want] = cases[name], { page } = await open({ tab: 'payments', data: { [ITEMS]: [bill(o)] } });
    const { events, dates } = await read(page, one(page));
    const all = /^3 inst|last 2|one time/.test(name);
    const got = events.flatMap(e => dates(e, all ? 99 : want.length)).sort();
    expect(all ? got : got.slice(0, want.length)).toEqual(want);
  });

test('all payments go into one file, in Persian too', async ({ open }) => {
  const long = 'قبض برق, گاز; و اینترنت خانه با یک نام خیلی طولانی';
  const { page } = await open({ data: { [ITEMS]: [bill({ s: '2026-12-27' }), bill({ id: 'b', s: '2026-12-28', n: long }), bill({ id: 'c', t: 'once', s: '2026-12-01', p: [0] })] } });
  await page.click('#gear'); await page.click('#b-fa');
  const { events } = await read(page, () => page.click('#calall'));
  expect(events.map(e => e.summary)).toEqual(['سررسید Rent', 'سررسید ' + long]);
});

// Playwright has no real iPhone: these check that the file is offered the way an iPhone needs it.
const iphone = page => page.addInitScript(() => {
  Object.defineProperty(navigator, 'userAgent', { get: () => 'iPhone' });
  navigator.canShare = () => true; navigator.share = async () => { window.shared = 1; };
});

test('on an iPhone without the offline copy, the file itself is opened, not the share menu', async ({ page, open }) => {
  await iphone(page);
  await open({ tab: 'payments', data: { [ITEMS]: [bill()] } });
  await one(page)();
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('[data-calgo]')]);
  expect(d.url()).toMatch(/^blob:/);
  expect(await page.evaluate(() => window.shared)).toBeUndefined();
});

test('events from the test page are marked as a sample', async ({ open }) => {
  const { page } = await open({ file: 'preview.html', tab: 'payments' });
  const { events } = await read(page, async () => { await page.click('#v-pay [data-dt=s4]'); await page.click('[data-cal=s4]'); });
  expect(events[0].summary).toBe('SAMPLE: Bus pass is due');
});

test('a new payment can go to the calendar from the form, only when asked', async ({ open }) => {
  const { page, saved } = await open({ tab: 'payments' });
  const add = async (name, cal) => {
    await page.click('#fab');
    await expect(page.locator('#f-cal')).not.toBeChecked(); // off every time
    await page.fill('#f-n', name); await page.fill('#f-a', '50'); await page.fill('#f-d', '2027-01-15');
    if (cal) await page.check('#f-cal');
    await page.click('#f .addb');
    await expect(page.locator('#sheet')).toBeHidden();
  };
  await add('Water', false);
  await expect(page.locator('#calsheet')).toBeHidden();
  const { events } = await read(page, () => add('Power', true));
  expect(events.map(e => e.summary)).toEqual(['Power is due']);
  expect((await saved(ITEMS)).map(i => i.n)).toEqual(['Water', 'Power']); // saved even before the calendar is chosen
  await page.click('[data-calx]');
  await page.locator('#v-pay [data-dt]').first().click(); await page.click('[data-ed]');
  await expect(page.locator('#w-cal')).toBeHidden(); // a saved payment has the button on its own page
});

test('the alerts come at the chosen time, which is remembered', async ({ open }) => {
  const { page, saved } = await open({ tab: 'payments', data: { [ITEMS]: [bill()] } });
  const triggers = async () => (await read(page, async () => {})).text.match(/TRIGGER:.*/g).slice(0, 2).map(x => x.trim());
  await one(page)();
  await expect(page.locator('#cal-q')).toContainText('Alerts at 09:00');
  await expect(page.locator('#cal-t')).toBeHidden();
  await page.click('[data-calt]');
  await expect(page.locator('#cal-t')).toHaveValue('09:00');
  await page.fill('#cal-t', '20:30'); await page.locator('#cal-t').blur();
  expect(await triggers()).toEqual(['TRIGGER:-PT51H30M', 'TRIGGER:PT20H30M']); // 3 days before, and on the day
  await page.fill('#cal-t', ''); await page.locator('#cal-t').blur();
  await expect(page.locator('#cal-t')).toHaveValue('20:30'); // an empty time is not accepted
  await page.reload(); await one(page)();
  await expect(page.locator('#cal-q')).toContainText('Alerts at 20:30');
  await page.click('[data-calt]');
  await page.fill('#cal-t', '00:00'); await page.locator('#cal-t').blur();
  expect(await triggers()).toEqual(['TRIGGER:-PT72H', 'TRIGGER:PT0H']);
  expect((await saved('mp-prefs')).calT).toBe('00:00');
});

test('a damaged saved time falls back to 9 in the morning', async ({ open }) => {
  const { page } = await open({ tab: 'payments', data: { [ITEMS]: [bill()], 'mp-prefs': { tour: 1, calT: '"><img src=x>' } } });
  await one(page)();
  await expect(page.locator('#cal-t')).toHaveValue('09:00');
});

test('only computers and Android phones are told to open the downloaded file', async ({ page, open }) => {
  await open({ tab: 'payments', data: { [ITEMS]: [bill()] } });
  await one(page)();
  await expect(page.locator('#calsheet')).toContainText('Open the downloaded file');
  await iphone(page); await page.reload(); await one(page)();
  await expect(page.locator('#calsheet')).not.toContainText('Open the downloaded file');
  await expect(page.locator('[data-calsave]')).toBeVisible();
});
