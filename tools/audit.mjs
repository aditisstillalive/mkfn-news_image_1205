// audit.mjs — renders page/index.html in headless Chromium (network blocked) and checks the page against the brief:
//   * no text cut short (OVERFLOW) and a list of every text that shrank below its preferred size (SHRUNK)
//   * no text under a pill, tag or other text (COLLISIONS from ink.js)
//   * every story, also-item, timeline event and number has src and urls 1:1, and every url carries 2026/12/05,
//     20261205 or another 5 Dec marker, or is listed below as checked by hand
//   * every CONFIRMED item names 2+ outlets; illustrated stories without a location get no pin
// Exits 1 on any failure. usage: node tools/audit.mjs
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { resolve } from 'node:path';

const require = createRequire(resolve(homedir(), '.makefun/tools/package.json'));
const { chromium } = require('playwright');
const exe = process.env.MKFN_CHROME || resolve(homedir(), '.cache/ms-playwright/chromium-1223/chrome-linux64/chrome');
const browser = await chromium.launch({ executablePath: exe });
const page = await browser.newPage({ viewport: { width: 1024, height: 1024 } });
const errors = [];
page.on('pageerror', (e) => errors.push('page error: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
await page.route('**/*', (route) => (route.request().url().startsWith('file:') ? route.continue() : route.abort()));
await page.goto('file://' + resolve('page/index.html'));
await page.waitForFunction(() => window.RENDERED === true, null, { timeout: 10000 }).catch(() => errors.push('page never rendered'));
const r = await page.evaluate(() => ({ day: window.DAY, overflow: window.OVERFLOW, shrunk: window.SHRUNK, collisions: window.COLLISIONS }));
await browser.close();

// URLs whose path carries no date but were opened and read as 5 Dec 2026 items
const CHECKED_BY_HAND = new Set([
  'https://www.kyivpost.com/post/92145',
  'https://tass.com/economy/2230189',
  'https://www.aa.com.tr/en/russia-ukraine-war/zaporizhzhia-nuclear-plant-reconnected-to-power-grid-after-localized-ceasefire-iaea/4148847',
  'https://www.arabnews.com/middle-east/irans-guards-say-five-tankers-catch-fire-in-hormuz-strait-3015317',
]);
const dated = (u) => /2026\/12\/0?5\b|20261205|2026-12-05|05-december-2026|12\/5\/|05\/12\/2026|dec\/5\/|2026\/dec\/05|2026120500/.test(u);

const fail = [...errors];
const warn = [];
const items = [
  ...r.day.stories.map((s) => ['story #' + s.n, s]),
  ...r.day.also.map((s, i) => ['also #' + (r.day.stories.length + 1 + i), s]),
  ...r.day.timeline.map((s) => ['timeline ' + s.t, s]),
  ...r.day.numbers.map((s) => ['number ' + s.v, s]),
  ...r.day.stories.filter((s) => s.fig).map((s) => ['fig of #' + s.n, s.fig]),
];
for (const [name, s] of items) {
  if (!Array.isArray(s.src) || !Array.isArray(s.urls) || s.src.length !== s.urls.length || !s.src.length) fail.push(`${name}: src (${s.src?.length}) and urls (${s.urls?.length}) are not 1:1`);
  if (s.conf === 'CONFIRMED' && s.src.length < 2) fail.push(`${name}: CONFIRMED with ${s.src.length} outlet`);
  for (const u of s.urls || []) if (!dated(u) && !CHECKED_BY_HAND.has(u)) warn.push(`${name}: url has no 5 Dec marker: ${u}`);
}
for (const s of r.day.stories) if ((s.lat === undefined) !== (s.lon === undefined)) fail.push(`story #${s.n}: half a location`);
if (r.overflow.length) fail.push(...r.overflow.map((o) => 'overflow: ' + o));
if (r.collisions.length) fail.push(...r.collisions.map((c) => 'collision: ' + c));

console.log(`stories ${r.day.stories.length} + also ${r.day.also.length} = ${r.day.stories.length + r.day.also.length}; pins ${r.day.stories.filter((s) => s.lat !== undefined).length}`);
console.log(r.shrunk.length ? `shrunk below preferred size (${r.shrunk.length}): ${r.shrunk.join(' | ')}` : 'shrunk: none');
for (const w of warn) console.log('WARN ' + w);
for (const f of fail) console.log('FAIL ' + f);
console.log(fail.length ? `audit: ${fail.length} failure(s)` : 'audit: ok');
process.exit(fail.length ? 1 : 0);
