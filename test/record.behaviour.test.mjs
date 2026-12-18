// Browser behaviour of the record detail pattern (css .dk-record + dist/record.js) on showcase.html, headless.
// Playwright isn't a dakit dependency: it's found the same way scripts/shots.mjs
// finds it (PLAYWRIGHT_MODULE, then `playwright`). Without
// it, these tests skip instead of failing.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2' };

async function loadPlaywright() {
  const require = createRequire(import.meta.url);
  const candidates = process.env.PLAYWRIGHT_MODULE
    ? [process.env.PLAYWRIGHT_MODULE]
    : ['playwright'];
  for (const candidate of candidates) {
    try { return await import(pathToFileURL(require.resolve(candidate)).href); } catch { /* next */ }
  }
  return null;
}

let browser = null;
let server = null;
let base = '';
let skip = false;
const errors = [];

before(async () => {
  const pw = await loadPlaywright();
  if (!pw) { skip = 'Playwright not found (set PLAYWRIGHT_MODULE)'; return; }
  try { browser = await pw.chromium.launch({ headless: true }); } catch (error) { skip = `Chromium unavailable: ${error.message.split('\n')[0]}`; return; }
  server = createServer(async (req, res) => {
    try {
      const path = resolve(root, `.${decodeURIComponent(new URL(req.url, 'http://x').pathname)}`);
      if (!path.startsWith(root + sep)) throw new Error('outside');
      res.writeHead(200, { 'Content-Type': types[extname(path)] || 'application/octet-stream' });
      res.end(await readFile(path));
    } catch { res.writeHead(404).end(); }
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (browser) await browser.close();
  if (server) await new Promise((done) => server.close(done));
  assert.deepEqual(errors, [], 'no page errors');
});

async function open(t, viewport = { width: 1440, height: 900 }) {
  if (skip) { t.skip(skip); return null; }
  const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${base}/showcase.html?theme=light`);
  await page.waitForFunction(() => globalThis.dakitRecord && document.querySelector('#demo-record .dk-record'));
  return page;
}
const status = (page) => page.textContent('[data-demo-record-status]');

test('the head reads back, context, title, state; one primary, two secondary, the rest in More with danger last', async (t) => {
  const page = await open(t);
  if (!page) return;
  const g = await page.evaluate(() => {
    const record = document.querySelector('#demo-record .dk-record');
    const top = (sel) => record.querySelector(sel).getBoundingClientRect().top;
    const buttons = [...record.querySelectorAll('.dk-record__actions > .dk-button')];
    return {
      order: ['.dk-record__back', '.dk-record__context', '.dk-record__title', '.dk-record__state', '.dk-next'].map(top),
      primary: buttons.filter((b) => b.classList.contains('dk-button--primary')).map((b) => b.textContent),
      secondary: buttons.filter((b) => b.classList.contains('dk-button--secondary')).map((b) => b.textContent),
      rowDanger: record.querySelectorAll('.dk-record__actions > .dk-button--danger').length,
      menu: [...record.querySelectorAll('.dk-record__more .dk-menu__item')].map((b) => [b.textContent, b.classList.contains('dk-menu__item--danger')]),
      menuHidden: record.querySelector('.dk-record__more .dk-menu').hidden,
      badges: record.querySelectorAll('.dk-record__state .dk-badge').length,
      nextButtons: record.querySelectorAll('.dk-next .dk-button').length,
      nextPrimary: record.querySelectorAll('.dk-next .dk-button--primary').length,
      terms: [...record.querySelectorAll('.dk-dl dt')].map((d) => d.textContent),
    };
  });
  assert.deepEqual([...g.order].sort((a, b) => a - b), g.order, 'back, context, title, state, next step read top to bottom');
  assert.deepEqual(g.primary, ['Edit deal'], 'exactly one filled primary');
  assert.deepEqual(g.secondary, ['Log activity', 'Add person'], 'at most two secondary buttons');
  assert.equal(g.rowDanger, 0, 'no destructive button in the action row');
  assert.deepEqual(g.menu, [['Export', false], ['Delete deal', true]], 'overflow holds the rest, danger last');
  assert.equal(g.menuHidden, true);
  assert.equal(g.badges, 1, 'one status badge');
  assert.equal(g.nextButtons, 1, 'the next step carries one action');
  assert.equal(g.nextPrimary, 0, 'the next step does not add a second filled primary');
  assert.ok(!g.terms.includes('Payment timing'), 'an empty fact is dropped, not shown blank');
  await page.close();
});

test('the More menu opens on its trigger, moves with arrows, closes on Escape, an outside press and a choice', async (t) => {
  const page = await open(t);
  if (!page) return;
  const trigger = page.locator('#demo-record [data-dk-record-more]');
  const menu = page.locator('#demo-record .dk-record__more .dk-menu');
  await trigger.click();
  assert.equal(await menu.isVisible(), true);
  assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
  assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Export', 'focus lands on the first item');
  await page.keyboard.press('ArrowDown');
  assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Delete deal');
  await page.keyboard.press('ArrowDown');
  assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Export', 'arrows wrap');
  await page.keyboard.press('Escape');
  assert.equal(await menu.isVisible(), false);
  assert.equal(await page.evaluate(() => document.activeElement.hasAttribute('data-dk-record-more')), true, 'Escape returns focus to the trigger');
  await trigger.click();
  await page.locator('#demo-record .dk-record__title').click();
  assert.equal(await menu.isVisible(), false, 'an outside press closes it');
  await trigger.click();
  await page.locator('#demo-record .dk-menu__item--danger').click();
  assert.equal(await status(page), 'delete clicked', 'the item still runs its own handler');
  assert.equal(await menu.isVisible(), false, 'choosing an item closes the menu');
  await page.close();
});

test('a More menu on a short action row at the record\'s start stays inside the record', async (t) => {
  const page = await open(t, { width: 390, height: 844 });
  if (!page) return;
  const box = await page.evaluate(() => {
    const host = document.querySelector('#demo-record').parentNode;
    const record = dakitRecord.record({
      head: dakitRecord.head({ title: 'Short action row', more: [{ label: 'Skip this step for now' }, { label: 'Delete', danger: true }] }),
    });
    record.id = 'short-row';
    host.append(record);
    record.querySelector('[data-dk-record-more]').click();
    const menu = record.querySelector('.dk-menu').getBoundingClientRect();
    const frame = record.getBoundingClientRect();
    return { align: record.querySelector('.dk-menu').getAttribute('data-align'), left: menu.left - frame.left, right: frame.right - menu.right };
  });
  assert.equal(box.align, 'start');
  assert.ok(box.left >= 0, `menu starts inside the record (${box.left})`);
  assert.ok(box.right >= 0, `menu ends inside the record (${box.right})`);
  await page.close();
});

test('facts sit in a second column on a wide record and stack above the sections on a phone, with no sideways scroll', async (t) => {
  const page = await open(t, { width: 1920, height: 1000 });
  if (!page) return;
  const measure = () => page.evaluate(() => {
    const record = document.querySelector('#demo-record .dk-record');
    const box = (sel) => record.querySelector(sel).getBoundingClientRect();
    return {
      width: record.getBoundingClientRect().width, aside: box('.dk-record__aside'), main: box('.dk-record__main'),
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      summary: box('.dk-disclosure > summary').height,
    };
  });
  // The showcase column is narrower than the two-column threshold: widen the demo card to test it.
  await page.evaluate(() => { const card = document.getElementById('demo-record'); card.style.width = '1400px'; card.style.maxWidth = 'none'; });
  const wide = await measure();
  assert.ok(wide.width <= 896 + 24 + 320 + 1, `the record stops at measure + aside (${wide.width})`);
  assert.ok(wide.aside.left > wide.main.right, 'facts sit beside the sections');
  assert.ok(wide.main.width <= 897, 'the reading column stays within the measure');
  await page.evaluate(() => { const card = document.getElementById('demo-record'); card.style.width = ''; card.style.maxWidth = ''; });
  await page.setViewportSize({ width: 375, height: 844 });
  const phone = await measure();
  assert.ok(phone.aside.bottom <= phone.main.top, 'on a phone the facts come before the sections');
  assert.ok(phone.overflow <= 0, 'no horizontal overflow at 375px');
  assert.ok(phone.summary >= 44, 'a disclosure row is a 44px touch target');
  await page.close();
});

test('a disclosure is closed by default, names what is inside, and opens in place', async (t) => {
  const page = await open(t);
  if (!page) return;
  const first = page.locator('#demo-record .dk-disclosure').first();
  assert.equal(await first.evaluate((el) => el.open), false);
  assert.equal(await first.locator('.dk-disclosure__meta').textContent(), 'Last: reply received 16 Oct');
  await first.locator('summary').click();
  assert.equal(await first.evaluate((el) => el.open), true);
  assert.equal(await first.locator('.dk-disclosure__body').isVisible(), true);
  await page.close();
});

test('the DOM twins build the same anatomy without parsing markup', async (t) => {
  const page = await open(t);
  if (!page) return;
  const g = await page.evaluate(() => {
    const r = dakitRecord;
    const clicked = [];
    const select = document.createElement('select');
    const paged = r.head({ back: { label: 'Podcast', href: '#record' }, title: 'Synthetic episode', status: { label: 'Booked' } });
    const page = r.record({ head: paged });
    document.body.append(page);
    const chevron = page.querySelector('.dk-record__back svg').getBoundingClientRect();
    const neutral = getComputedStyle(page.querySelector('.dk-record__state .dk-badge')).backgroundColor;
    page.remove();
    const head = r.head({
      context: ['Podcast card'], status: { label: 'Parked', tone: 'info' }, facts: ['24 Mar'], controls: [select],
      secondary: [{ label: 'Resume', onClick: () => clicked.push('resume') }],
      more: [{ label: 'Delete card', danger: true, onClick: () => clicked.push('delete'), attrs: { 'data-x': '1' } }],
    });
    const next = r.next({ text: 'Record the interview', meta: 'Due 12 Dec', action: { label: 'Open task', variant: 'primary', onClick: () => clicked.push('task') } });
    const more = r.disclosure({ title: 'Links', meta: '2 of 3 added', body: document.createElement('p') });
    const facts = r.facts([['Guest', 'Mara'], ['Sent', '']]);
    const node = r.record({ head, next, aside: [r.section({ title: 'Details', body: facts }), more], main: [document.createElement('ul')] });
    document.body.append(node);
    node.querySelector('.dk-record__actions > .dk-button--secondary:not([data-dk-record-more])').click();
    node.querySelector('.dk-next .dk-button').click();
    node.querySelector('[data-dk-record-more]').click();
    const menuOpen = !node.querySelector('.dk-menu').hidden;
    node.querySelector('.dk-menu__item--danger').click();
    const out = {
      clicked, menuOpen, menuClosed: node.querySelector('.dk-menu').hidden,
      chevron: [chevron.width, chevron.height], neutral,
      noTitle: node.querySelector('.dk-record__title') === null,
      firstAction: node.querySelector('.dk-record__actions').firstElementChild.tagName,
      aside: node.classList.contains('dk-record--aside'),
      order: [...node.querySelector('.dk-record__body').children].map((c) => c.className),
      terms: [...node.querySelectorAll('dt')].map((d) => d.textContent),
      meta: node.querySelector('.dk-disclosure__meta').textContent,
      dataX: node.querySelector('.dk-menu__item--danger').getAttribute('data-x'),
      nextPrimary: node.querySelector('.dk-next .dk-button--primary') !== null,
    };
    node.remove();
    return out;
  });
  assert.deepEqual(g.clicked, ['resume', 'task', 'delete']);
  assert.deepEqual(g.chevron, [16, 16], 'the way back shows its chevron');
  assert.notEqual(g.neutral, 'rgba(0, 0, 0, 0)', 'a state with no tone keeps a neutral fill');
  assert.equal(g.menuOpen, true);
  assert.equal(g.menuClosed, true, 'choosing an item closes the menu');
  assert.equal(g.noTitle, true, 'a dialog record leaves the title to the dialog head');
  assert.equal(g.firstAction, 'SELECT', 'a state control leads the action row');
  assert.equal(g.aside, true);
  assert.deepEqual(g.order, ['dk-record__aside', 'dk-record__main'], 'facts come first in the DOM: the phone reading order');
  assert.deepEqual(g.terms, ['Guest'], 'an empty fact is dropped');
  assert.equal(g.meta, '2 of 3 added');
  assert.equal(g.dataX, '1');
  assert.equal(g.nextPrimary, true, 'with no head primary the next step carries it');
  await page.close();
});

test('the DOM twin builds a record beside its document, and a Document passed as `document` is not mistaken for one', async (t) => {
  const page = await open(t);
  if (!page) return;
  const built = await page.evaluate(() => {
    const paper = document.createElement('iframe');
    const beside = dakitRecord.record({ document, head: dakitRecord.head({ title: 'A' }), documentContent: paper, documentLabel: 'Invoice PDF' });
    const plain = dakitRecord.record({ document, head: dakitRecord.head({ title: 'B' }) });
    return {
      beside: [beside.className, beside.firstElementChild.className, beside.querySelector('.dk-record__document').getAttribute('aria-label'),
        beside.querySelector('.dk-record__column > .dk-record__head') !== null, beside.querySelector('.dk-record__document > iframe') !== null],
      plain: [plain.className, plain.firstElementChild.className],
    };
  });
  assert.deepEqual(built.beside, ['dk-record dk-record--document', 'dk-record__review', 'Invoice PDF', true, true]);
  assert.deepEqual(built.plain, ['dk-record', 'dk-record__head']);
  await page.close();
});

test('arrange() moves a destructive or third secondary action into the menu', async (t) => {
  const page = await open(t);
  if (!page) return;
  const slots = await page.evaluate(() => {
    const s = dakitRecord.arrange({
      primary: { label: 'A' },
      secondary: [{ label: 'B' }, { label: 'Kill', danger: true }, { label: 'C' }, { label: 'D' }],
      more: [{ label: 'Drop', danger: true }, { label: 'E' }],
    });
    return [s.primary.label, s.secondary.map((a) => a.label), s.more.map((a) => a.label)];
  });
  assert.deepEqual(slots, ['A', ['B', 'C'], ['D', 'E', 'Kill', 'Drop']]);
  await page.close();
});

test('a record checked against a document: the document beside it when wide, a two-column form, one column and no document on a phone', async (t) => {
  const page = await open(t, { width: 1680, height: 900 });
  if (!page) return;
  const read = () => page.evaluate(() => {
    const record = document.querySelector('#demo-record-review .dk-record');
    const box = (sel) => record.querySelector(sel).getBoundingClientRect();
    const fields = [...record.querySelectorAll('.dk-form-grid > .dk-field')].map((f) => f.getBoundingClientRect());
    return {
      doc: getComputedStyle(record.querySelector('.dk-record__document')).display,
      docLeft: box('.dk-record__document').left, columnRight: box('.dk-record__column').right,
      docHeight: box('.dk-record__document').height, viewport: innerHeight,
      wideSpans: Math.round(fields[0].width) === Math.round(box('.dk-form-grid').width),
      sameRow: fields[1].top === fields[2].top,
      flags: record.querySelectorAll('.dk-field__flag').length, hints: record.querySelectorAll('.dk-hint--warning').length,
      primary: record.querySelectorAll('.dk-button--primary').length,
      overflow: document.documentElement.scrollWidth > innerWidth,
    };
  });
  const wide = await read();
  assert.notEqual(wide.doc, 'none', 'the document column shows on a wide record');
  assert.ok(wide.docLeft >= wide.columnRight, 'the document sits beside the record');
  assert.ok(wide.docHeight <= wide.viewport, 'the document is never taller than the viewport');
  assert.ok(wide.wideSpans && wide.sameRow, 'a wide field takes the row, short fields sit two across');
  assert.deepEqual([wide.flags, wide.hints, wide.primary], [1, 1, 0], 'one flag, one hint, no filled button while a value is missing');
  await page.click('#demo-record-review [data-demo-review-go]');
  assert.equal(await page.evaluate(() => document.activeElement.hasAttribute('data-demo-review-first')), true, 'the band reaches the first missing value');
  await page.setViewportSize({ width: 390, height: 844 });
  const phone = await read();
  assert.equal(phone.doc, 'none', 'no document column on a phone');
  assert.equal(phone.sameRow, false, 'one column on a phone');
  assert.equal(phone.overflow, false);
  await page.close();
});
