// End-to-end tests: real Chromium driving the real page. Run: node --test tests/e2e.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const SHOTS = path.join(__dirname, 'screens');
fs.mkdirSync(SHOTS, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml' };

let server, base, browser;
test.before(async () => {
  server = http.createServer((req, res) => {
    const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]) === '/' ? 'index.html' : decodeURIComponent(req.url.split('?')[0]));
    if (!p.startsWith(ROOT) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' });
    fs.createReadStream(p).pipe(res);
  });
  await new Promise((r) => server.listen(0, r));
  base = 'http://127.0.0.1:' + server.address().port + '/';
  browser = await chromium.launch();
});
test.after(async () => { await browser.close(); server.close(); });

async function open(opts) {
  const ctx = await browser.newContext(Object.assign({ viewport: { width: 1280, height: 860 } }, opts));
  const page = await ctx.newPage();
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
  await page.goto(base);
  return { page, ctx, errors };
}
const start = (page, cfg) => page.evaluate((c) => { window.__CR.configure(c); window.__CR.startRace(); }, Object.assign({ seed: 1234 }, cfg));
const G = (page, fn) => page.evaluate(fn);

const clean = (page) => page.evaluate(() => { const g = window.__CR.game; g.tracks[0].length = 0; g.tracks[1].length = 0; g.gates.length = 0; });
const addPoop = (page, pid, pos, size) => page.evaluate(([pid, pos, size]) => {
  const g = window.__CR.game; g.tracks[pid].push({ id: g.nextId++, pos, size });
}, [pid, pos, size || 'small']);
const fillPile = (page, pid, n, size) => page.evaluate(([pid, n, size]) => {
  const p = window.__CR.game.players[pid]; for (let k = 0; k < n; k++) p.pile.push({ id: 9000 + pid * 500 + k, size });
}, [pid, n, size || 'small']);
const P = (page, i) => page.evaluate((i) => JSON.parse(JSON.stringify(window.__CR.game.players[i])), i);
const set = (page, fn) => page.evaluate(fn);
const waitText = (page, sel, re) => page.waitForFunction(([s, r]) => new RegExp(r).test(document.querySelector(s).textContent), [sel, re.source], { timeout: 3000 });
const hold = async (page, key, ms) => { await page.keyboard.down(key); await page.waitForTimeout(ms); await page.keyboard.up(key); };
const detail = (page, id) => page.evaluate((id) => {
  const c = document.getElementById(id), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, s = new Set();
  for (let k = 0; k < d.length; k += 4 * 97) s.add(d[k] + ',' + d[k + 1] + ',' + d[k + 2]);
  return s.size;
}, id);

test('setup: one cart preview per player, new key legend, no monster or pause', async () => {
  const { page, ctx, errors } = await open();
  await page.waitForFunction(() => [...document.querySelectorAll('.prev img')].every((i) => i.complete && i.naturalWidth > 0));
  assert.equal(await page.locator('.prev img').count(), 2);
  await page.click('.sw button[data-p="0"][data-c="#39ff14"]');
  assert.ok(decodeURIComponent(await page.getAttribute('#pr0', 'src')).includes('#39ff14'));
  const text = await page.textContent('#setup');
  for (const k of ['speed up', 'toss poop at rival', 'shop', 'choose', 'Drill 25 points']) assert.ok(text.includes(k), k);
  for (const k of ['4x4', 'Monster', 'shoot']) assert.ok(!text.includes(k), 'still mentions ' + k);
  assert.equal(await page.locator('#pauseBtn, #pauseOverlay').count(), 0);
  await page.screenshot({ path: path.join(SHOTS, 'setup.png'), fullPage: true });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('setup: pick a light under the cart; preview shows it; the race uses it', async () => {
  const { page, ctx, errors } = await open();
  assert.equal(await page.locator('#setupCards .glows button').count(), 24, '12 choices per player');
  assert.equal(await page.$eval('#ug0', (el) => getComputedStyle(el).display), 'none', 'off by default');
  await page.click('.glows button[data-p="0"][data-g="#ff3dbb"]');
  await page.click('.glows button[data-p="1"][data-g="rainbow"]');
  assert.match(await page.$eval('#ug1', (el) => el.style.animation), /huespin/);
  assert.equal(await page.getAttribute('.glows button[data-p="0"][data-g="#ff3dbb"]', 'aria-pressed'), 'true');
  assert.equal(await page.$eval('#ug0', (el) => getComputedStyle(el).backgroundColor), 'rgb(255, 61, 187)');
  await page.screenshot({ path: path.join(SHOTS, 'setup-glow.png') });
  await page.click('#startBtn');
  assert.deepEqual(await G(page, () => window.__CR.game.players.map((p) => p.glow)), ['#ff3dbb', 'rainbow']);
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(SHOTS, 'race-glow.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('setup: see-through cart colors make the cart body glassy in the preview and the race', async () => {
  const { page, ctx, errors } = await open();
  assert.equal(await page.locator('#setupCards .sw.clear button').count(), 16, '8 see-through colors per player');
  await page.click('.sw.clear button[data-p="0"][data-c="#00bbf9"]');
  await page.click('.sw.clear button[data-p="1"][data-c="#ffffff"]');
  assert.equal(await page.getAttribute('.sw.clear button[data-p="0"][data-c="#00bbf9"]', 'aria-pressed'), 'true');
  assert.equal(await page.getAttribute('.sw:not(.clear) button[data-p="0"][data-c="#00bbf9"]', 'aria-pressed'), 'false', 'solid swatch of the same hue is not selected');
  assert.ok(decodeURIComponent(await page.getAttribute('#pr0', 'src')).includes('fill-opacity:0.42'));
  await page.screenshot({ path: path.join(SHOTS, 'setup-clear.png') });
  await page.click('#startBtn');
  assert.deepEqual(await G(page, () => window.__CR.game.players.map((p) => [p.color, p.clear])), [['#00bbf9', true], ['#ffffff', true]]);
  assert.deepEqual(await G(page, () => ['#ffffff', '#d9dde6', '#00bbf9', '#30343f'].map(window.__CR.inkOn)), ['#111', '#111', '#fff', '#fff'], 'tags stay readable on light carts');
  await page.keyboard.down('w'); await page.waitForTimeout(700); await page.keyboard.up('w');
  await page.screenshot({ path: path.join(SHOTS, 'race-clear.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('setup: picking a solid color again turns see-through off', async () => {
  const { page, ctx } = await open();
  await page.click('.sw.clear button[data-p="0"][data-c="#ff2e63"]');
  await page.click('.sw:not(.clear) button[data-p="0"][data-c="#ff2e63"]');
  assert.equal((await G(page, () => window.__CR.setup)).players[0].clear, false);
  assert.ok(!decodeURIComponent(await page.getAttribute('#pr0', 'src')).includes('fill-opacity'));
  await ctx.close();
});

test('track, name and color carry into the race', async () => {
  const { page, ctx } = await open();
  await page.fill('#name0', 'Maya');
  await page.click('#trackPick button[data-t="medium"]');
  await page.click('.sw button[data-p="1"][data-c="#ff6b35"]');
  await page.click('#startBtn');
  assert.deepEqual(await G(page, () => { const g = window.__CR.game; return [g.length, g.players[0].name, g.players[1].color]; }), [5000, 'Maya', '#ff6b35']);
  await ctx.close();
});

test('split screen: two canvases, each with its own track; W drives only P1', async () => {
  const { page, ctx, errors } = await open();
  await start(page); await clean(page);
  assert.equal(await page.locator('canvas').count(), 2);
  await page.waitForTimeout(400);
  const crawl = (await P(page, 0)).pos;
  assert.ok(crawl > 6 && crawl < 30, 'crawls ' + crawl);
  await hold(page, 'w', 600);
  const a = await P(page, 0), b = await P(page, 1);
  assert.ok(a.pos > b.pos + 25, `P1 ${a.pos} vs P2 ${b.pos}`);
  assert.ok(await detail(page, 'cv0') > 40 && await detail(page, 'cv1') > 40);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('scoop: poop hit is pushed in a pile, the track is cleared, speed drops', async () => {
  const { page, ctx } = await open();
  await start(page); await clean(page);
  await addPoop(page, 0, 40); await addPoop(page, 0, 60, 'big');
  await addPoop(page, 1, 500);
  await hold(page, 'w', 900);
  const p = await P(page, 0);
  assert.deepEqual(p.pile.map((q) => q.size), ['small', 'big']);
  assert.equal(await G(page, () => window.__CR.game.tracks[0].length), 0);
  assert.equal(await G(page, () => window.__CR.game.tracks[1].length), 1, 'P2 track untouched');
  await waitText(page, '#pile0', /^2$/);
  const spd = await page.textContent('#spd0');
  assert.ok(parseInt(spd) < 100, spd);
  await ctx.close();
});

test('a heavy pile makes the cart much slower than an empty one', async () => {
  const { page, ctx } = await open();
  await start(page); await clean(page);
  await fillPile(page, 0, 12);
  await page.keyboard.down('w'); await page.keyboard.down('ArrowUp');
  await page.waitForTimeout(1200);
  await page.keyboard.up('w'); await page.keyboard.up('ArrowUp');
  const a = await P(page, 0), b = await P(page, 1);
  assert.ok(b.pos > a.pos * 1.5, `P1 ${a.pos} vs P2 ${b.pos}`);
  await page.screenshot({ path: path.join(SHOTS, 'pile.png') });
  await ctx.close();
});

test('A tosses one poop from my pile onto the rival pile for 3 points; ← for P2', async () => {
  const { page, ctx } = await open();
  await start(page); await clean(page);
  await fillPile(page, 0, 3); await fillPile(page, 1, 1);
  await set(page, () => { window.__CR.game.players[1].points = 3; });
  await page.keyboard.press('a');
  let a = await P(page, 0), b = await P(page, 1);
  assert.deepEqual([a.points, a.pile.length, b.pile.length], [2, 2, 2]);
  await waitText(page, '#toast1', /Incoming poop/);
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(SHOTS, 'toss.png') });
  await page.keyboard.press('ArrowLeft');
  a = await P(page, 0); b = await P(page, 1);
  assert.deepEqual([b.points, b.pile.length, a.pile.length], [0, 1, 3]);
  await ctx.close();
});

test('toss refusals: empty scoop, not enough points', async () => {
  const { page, ctx } = await open();
  await start(page); await clean(page);
  await page.keyboard.press('a');
  await waitText(page, '#toast0', /scoop is empty/);
  await fillPile(page, 0, 1);
  await set(page, () => { window.__CR.game.players[0].points = 2; });
  await page.keyboard.press('a');
  await waitText(page, '#toast0', /Not enough points/);
  assert.equal((await P(page, 0)).pile.length, 1);
  await ctx.close();
});

test('no shooting: D and → do nothing in a race, and arrows never scroll the page', async () => {
  const { page, ctx } = await open({ viewport: { width: 1280, height: 500 } });
  await start(page); await clean(page);
  await addPoop(page, 0, 300);
  const before = await G(page, () => JSON.stringify(window.__CR.game.tracks[0]));
  await hold(page, 'd', 300); await hold(page, 'ArrowRight', 300);
  assert.equal(await G(page, () => JSON.stringify(window.__CR.game.tracks[0])), before);
  assert.equal(await G(page, () => window.__CR.game.players.some((p) => p.shop || p.trivia)), false);
  assert.equal(await page.evaluate(() => window.scrollY), 0);
  await ctx.close();
});

test('trivia gates blink black and cyan; passed gates stay dark', async () => {
  const { page, ctx } = await open();
  await start(page); await clean(page);
  const looks = await G(page, () => [0, 0.2, 0.34, 0.5, 0.7].map((t) => window.__CR.gateLook(t, false).fill));
  assert.deepEqual([...new Set(looks)].sort(), ['#000000', '#00f5d4']);
  assert.equal(await G(page, () => window.__CR.gateLook(0, true).fill), '#000000');
  await set(page, () => window.__CR.game.gates.push(140));
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(SHOTS, 'gate-a.png') });
  await page.waitForTimeout(340);
  await page.screenshot({ path: path.join(SHOTS, 'gate-b.png') });
  await ctx.close();
});

test('trivia gate: cart stops, W scrolls, Q picks Hard then the right answer: +20', async () => {
  const { page, ctx } = await open();
  await start(page); await clean(page);
  await set(page, () => window.__CR.game.gates.push(30));
  await hold(page, 'w', 900);
  let p = await P(page, 0);
  assert.deepEqual([p.pos, p.trivia.stage], [30, 'pick']);
  await page.keyboard.press('w'); await page.keyboard.press('d');
  await page.keyboard.press('q');
  p = await P(page, 0);
  assert.equal(p.trivia.difficulty, 'hard');
  for (let k = 0; k < p.trivia.question.answer; k++) await page.keyboard.press('w');
  await page.waitForSelector('#menu0 button.cur');
  await page.screenshot({ path: path.join(SHOTS, 'trivia.png') });
  await page.keyboard.press('q');
  assert.equal((await P(page, 0)).points, 25);
  await waitText(page, '#menu0', /Correct! \+20/);
  await ctx.close();
});

test('P2 trivia with arrows + Enter; wrong pays 0', async () => {
  const { page, ctx } = await open();
  await start(page); await clean(page);
  await set(page, () => window.__CR.game.gates.push(20));
  await hold(page, 'ArrowUp', 800);
  await page.keyboard.press('ArrowLeft');
  assert.equal((await P(page, 1)).trivia.cursor, 2);
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  const a = (await P(page, 1)).trivia.question.answer;
  for (let k = 0; k < (a + 1) % 4; k++) await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  assert.equal((await P(page, 1)).points, 5);
  await waitText(page, '#menu1', /Not quite/);
  await ctx.close();
});

test('two wrong answers call down a poop asteroid in front of the cart', async () => {
  const { page, ctx, errors } = await open();
  await start(page); await clean(page);
  await set(page, () => window.__CR.game.gates.push(20, 40));
  const wrongAnswer = async () => {
    await page.keyboard.press('q');                                   // pick Easy
    const a = (await P(page, 0)).trivia.question.answer;
    for (let k = 0; k < (a + 1) % 4; k++) await page.keyboard.press('w');
    await page.keyboard.press('q');
  };
  await hold(page, 'w', 600);
  await wrongAnswer();
  await waitText(page, '#menu0', /One more wrong answer brings a poop asteroid/);
  assert.equal(await G(page, () => window.__CR.game.tracks[0].length), 0);
  await page.waitForFunction(() => window.__CR.game.players[0].trivia && window.__CR.game.players[0].trivia.stage === 'pick', null, { timeout: 4000 });
  await wrongAnswer();
  await waitText(page, '#menu0', /POOP ASTEROID incoming/);
  const track = await G(page, () => window.__CR.game.tracks[0].map((p) => p.pos));
  assert.equal(track.length, 6);
  assert.ok(track[0] >= 40 + 100, 'lands ahead of the cart: ' + track[0]);
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(SHOTS, 'asteroid-fall.png') });
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(SHOTS, 'asteroid-landed.png') });
  assert.equal((await P(page, 0)).stats.asteroids, 1);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('S opens the shop with Turbo and Drill (no Paint); S again closes it; ↓ for P2', async () => {
  const { page, ctx } = await open();
  await start(page); await clean(page);
  await page.keyboard.press('s');
  await waitText(page, '#menu0', /Drill · 25 points/);
  const txt = await page.textContent('#menu0');
  assert.ok(/Turbo engine · 20 points/.test(txt) && !/Paint/.test(txt) && !/4x4/.test(txt));
  await page.keyboard.press('s');
  assert.equal((await P(page, 0)).shop, null);
  await page.keyboard.press('ArrowDown');
  assert.ok((await P(page, 1)).shop);
  await ctx.close();
});

test('shop → Drill (25): pile drilled away at once, then poop is drilled for 20 s', async () => {
  const { page, ctx } = await open();
  await start(page); await clean(page);
  await set(page, () => { window.__CR.game.players[0].points = 25; });
  await fillPile(page, 0, 8);
  await page.keyboard.press('s'); await page.keyboard.press('w'); await page.keyboard.press('q');
  let p = await P(page, 0);
  assert.deepEqual([p.points, p.pile.length, p.drillLeft > 19], [0, 0, true]);
  await waitText(page, '#dri0', /^\d+s$/);
  const x = p.pos;
  await addPoop(page, 0, x + 40); await addPoop(page, 0, x + 80, 'big');
  await hold(page, 'w', 900);
  p = await P(page, 0);
  assert.equal(p.pile.length, 0);
  assert.equal(p.stats.drilled, 10);
  await page.keyboard.down('w'); await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(SHOTS, 'drill.png') });
  await page.keyboard.up('w');
  await ctx.close();
});

test('shop → Turbo (20): double speed, timer shown', async () => {
  const { page, ctx } = await open();
  await start(page); await clean(page);
  await set(page, () => { window.__CR.game.players[0].points = 20; });
  await page.keyboard.press('s'); await page.keyboard.press('q');
  const p = await P(page, 0);
  assert.deepEqual([p.points, p.turboLeft > 14], [0, true]);
  await waitText(page, '#tur0', /^\d+s$/);
  await waitText(page, '#spd0', /^200%$/);
  await ctx.close();
});

test('menu options can be clicked with the mouse', async () => {
  const { page, ctx } = await open();
  await start(page); await clean(page);
  await set(page, () => window.__CR.game.gates.push(10));
  await page.waitForTimeout(800);
  await page.click('#menu0 button[data-o="1"]');
  assert.equal((await P(page, 0)).trivia.difficulty, 'medium');
  await ctx.close();
});

test('full race ends on results screen; race again restarts', async () => {
  const { page, ctx, errors } = await open();
  await start(page, { track: 'short' });
  await clean(page);
  await set(page, () => { const g = window.__CR.game; g.players[1].points = 99; g.players[0].accel = true; });
  await G(page, () => window.__CR.advance(40));
  await page.waitForSelector('#over:not([hidden])');
  assert.match(await page.textContent('#overTitle'), /Player 2 wins!/);
  assert.match(await page.textContent('#overBoard'), /Poop scooped/);
  await page.screenshot({ path: path.join(SHOTS, 'results.png'), fullPage: true });
  await page.click('#againBtn');
  assert.equal(await G(page, () => window.__CR.game.status), 'running');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('real race snapshot renders both tracks with lots of poop', async () => {
  const { page, ctx, errors } = await open();
  await start(page);
  await page.keyboard.down('w'); await page.keyboard.down('ArrowUp');
  await page.waitForTimeout(2500);
  await page.keyboard.up('w'); await page.keyboard.up('ArrowUp');
  assert.ok((await P(page, 0)).pile.length > 0, 'scooped some poop on a real track');
  await page.screenshot({ path: path.join(SHOTS, 'race.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('phone width: no sideways scrolling', async () => {
  const { page, ctx, errors } = await open({ viewport: { width: 380, height: 800 } });
  const wide = () => page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  assert.equal(await wide(), false);
  await start(page); await page.waitForTimeout(300);
  assert.equal(await wide(), false);
  await page.screenshot({ path: path.join(SHOTS, 'phone.png'), fullPage: true });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('dark theme draws without errors', async () => {
  const { page, ctx, errors } = await open({ colorScheme: 'dark' });
  await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
  await start(page);
  await set(page, () => { const p = window.__CR.game.players[0]; p.glow = '#00e5ff'; p.headlights = true; });
  await hold(page, 'w', 1500);
  await page.screenshot({ path: path.join(SHOTS, 'dark.png') });
  assert.deepEqual(errors, []);
  await ctx.close();
});
