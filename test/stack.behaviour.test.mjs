// Computed layout of .dk-stack (dist/dakit.css), headless.
// Playwright is found the same way scripts/shots.mjs finds it
// (PLAYWRIGHT_MODULE, then `playwright`, then ~/git/dataops). Without it,
// these tests skip instead of failing.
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
    : ['playwright', join(homedir(), 'git/dataops/node_modules/playwright/index.mjs')];
  for (const candidate of candidates) {
    try { return await import(pathToFileURL(require.resolve(candidate)).href); } catch { /* next */ }
  }
  return null;
}

let browser = null;
let server = null;
let base = '';
let skip = false;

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
});

test('a plain .dk-stack nested in a modified one keeps its own gap-block step', async (t) => {
  if (skip) { t.skip(skip); return; }
  const page = await browser.newPage();
  await page.goto(`${base}/test/fixtures/stack.html`);
  const gaps = await page.evaluate(() => Object.fromEntries(
    [...document.querySelectorAll('[data-id]')].map((el) => [el.dataset.id, getComputedStyle(el).rowGap]),
  ));
  await page.close();
  assert.deepEqual(gaps, {
    plain: '16px',
    tight: '8px',
    'plain-in-tight': '16px',
    'plain-in-section': '16px',
    'tight-in-plain': '8px',
    custom: '4px',
  });
});
