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

// URLs whose path carries no full date but were opened on 6 Dec and read as reporting the 5 Dec 2026 item they back
// (page date shown in the note). Any other undated URL fails the audit.
const CHECKED_BY_HAND = new Set([
  'https://www.kyivpost.com/post/92145', // Dec. 5, 2026 3:27 pm: 9th local ceasefire on Sat
  'https://www.aa.com.tr/en/russia-ukraine-war/zaporizhzhia-nuclear-plant-reconnected-to-power-grid-after-localized-ceasefire-iaea/4148847', // 05 Dec 2026: reconnected 1822GMT
  'https://www.arabnews.com/middle-east/irans-guards-say-five-tankers-catch-fire-in-hormuz-strait-3015317', // Dec 5, 2026 12:47 (AFP)
  'https://www.geo.tv/latest/694021-irans-guards-say-five-oil-tankers-explode-catch-fire-near-strait-of-hormuz', // Dec 06 PKT, Reuters: Sat statement + UKMTO
  'https://t.me/cherkaskaODA/26536', // post time 2026-12-05T07:28:46+00:00, Kaniv dam traffic halted
  'https://finance.yahoo.com/markets/crypto/articles/bitcoin-briefly-falls-below-41-181600450.html', // 5 Dec ~18:16 UTC: $40,906.74 early Sat
  'https://www.al-monitor.com/originals/2026/12/australian-south-african-nationals-among-eight-killed-pakistans-barricks-gold', // 5 Dec, Reuters: 8 killed
  'https://elnacional.com.do/mundo/caravana-machado-agredida-grupos-chavistas-via-peregrinacion_588042.html', // 5 Dec 12:51, EFE
  'https://www.arabnews.com/saudi-arabia/coalition-launches-military-operation-against-houthis-amid-escalating-hostilities-3015302', // Dec 5, 2026 07:39
  'https://www.army.mil/article/297291/army_carries_out_lawful_sentence_of_condemned_prisoner_nidal_hasan', // December 5, 2026: dead 1:17 p.m. CST
  'https://www.cbsnews.com/news/fort-hood-gunman-execution-firing-squad-today/', // Dec 5, 2026 8:44 PM EST
  'https://www.radiotamazuj.org/en/news/article/drone-strikes-kill-35-civilians-in-west-kordofan', // December 5, 2026: strikes on Friday
  'https://www.cbsnews.com/news/uk-spy-mi6-chief-blaise-metreweli-ai-risks/', // Dec 5, 2026 11:39 AM EST (CBS/AP)
  'https://www.formula1.com/en/latest/article/hadjar-storms-to-maiden-pole-position-in-abu-dhabi-from-antonelli-and-russell.srG9R9xWCP1eH8RNi216Q', // Dec 05, 2026 3:27pm UTC
  'https://www.the-race.com/formula-1/isack-hadjar-first-f1-pole-position-abu-dhabi-gp/', // 05 Dec 2026
  'https://www.aol.com/articles/kremlin-says-wants-europeans-clarify-130455000.html', // Sat, December 5, 2026 1:04 PM UTC (Reuters)
  'https://dailypioneer.com/world/russia-will-not-accept-ukraines-nato-membership-lavrov-tells-doha-forum', // 05 Dec 2026, 3:06 pm
  'https://www.jpost.com/middle-east/iran-news/article-917188', // DECEMBER 5, 2026 20:55
  'https://www.arabnews.com/middle-east/israel-ultra-orthodox-leaders-meet-on-eisenkot-coalition-proposal-3015369', // Dec 5, 2026 22:12 (AFP)
  'https://www.jpost.com/israel-news/politics-and-diplomacy/article-917198', // DECEMBER 5, 2026 19:18
  'https://www.arabnews.com/middle-east/hezbollah-vows-open-ended-protests-as-beirut-unrest-enters-5th-day-3015335', // Dec 5, 2026 16:37
  'https://www.arabnews.com/middle-east/heavy-rains-flood-12-gaza-displacement-camps-leaving-over-4000-palestinians-exposed-to-winter-storms-3015351', // Dec 5, 2026 19:22
  'https://www.arabnews.com/middle-east/irans-military-blames-friendly-fire-for-us-f-16-crash-mehr-retracts-claim-iran-downed-jet-3015288', // Dec 5, 2026 02:20 (Reuters)
  'https://unn.ua/en/news/up-to-3-groups-how-electricity-will-be-cut-off-on-saturday', // Dec 4 2026 18:29: Ukrenergo schedule for Sat 5 Dec
  'https://www.legit.ng/nigeria/1745069-30-killed-1000-houses-burnt-fresh-plateau-state-attack/', // 5 Dec 2026 6:59 PM
  'https://www.garoweonline.com/en/news/somalia/chaos-in-parliament-as-villa-somalia-pushes-election-law', // 5 Dec 2026 16:25: joint sitting Sat
  'https://horseedmedia.net/somalia-parliament-descends-into-chaos-as-hot-tea-incident-disrupts-debate-on-electoral-law-amendments/428400/', // 5 December 2026
  'https://www.bernama.com/en/world/news.php?id=2644012', // 05/12/2026 09:19 AM (Antara)
  'https://twz.com/space/new-details-on-chinas-orbital-missile-interceptor-test-from-americas-top-pacific-general', // 2026-12-05
  'https://breakingdefense.com/2026/12/hegseth-calls-1-5t-ask-an-absolute-requirement/', // December 05, 2026 5:25 pm
  'https://www.cbsnews.com/news/luigi-mangione-lawyers-seek-25-year-sentence-memo/', // December 5, 2026 12:58 PM EST
  'https://www.espn.com/soccer/report/_/gameId/401879213', // match 12:30, December 5, 2026 (PA)
  'https://www.skysports.com/football/chelsea-vs-liverpool/7350819799654841232', // Saturday 5 December 2026, 12:30pm
  'https://www.fcbarcelona.com/en/football/first-team/news/4619417/fc-barcelona-4-1-celta-vigo-relentless-leaders', // "on Saturday", image path 2026/12/05
  'https://www.goal.com/en-om/news/barcelona-player-ratings-vs-celta-vigo-raphinha-100th-goal/blt5385ad3c0205c2e0', // read 6 Dec, "on Saturday"
]);
const dated = (u) => /2026\/12\/0?5\b|20261205|2026\/1205\/|2026-12-05|05-december-2026|12\/5\/|05\/12\/2026|dec\/5\/|2026\/dec\/05|2026120500/.test(u);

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
  for (const u of s.urls || []) {
    if (!dated(u) && !CHECKED_BY_HAND.has(u)) fail.push(`${name}: url has no 5 Dec marker and is not in CHECKED_BY_HAND: ${u}`);
    if (u.startsWith('http:')) fail.push(`${name}: url is not https: ${u}`);
  }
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
