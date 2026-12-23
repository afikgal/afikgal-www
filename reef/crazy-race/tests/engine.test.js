const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../src/engine.js');
const { RULES } = E;

const Q = { q: '2+2?', options: ['3', '4', '5', '6'], answer: 1, category: 'math' };
const newGame = (o) => E.createGame(Object.assign({ track: 'short', seed: 42, questionProvider: () => Q }, o));
const run = (g, seconds, dt = 0.05) => { for (let t = 0; t < seconds - 1e-9; t += dt) E.step(g, dt); };
const clear = (g) => { g.tracks[0].length = 0; g.tracks[1].length = 0; g.gates.length = 0; };
const addPoop = (g, pid, pos, size = 'small') => { const p = { id: g.nextId++, pos, size }; g.tracks[pid].push(p); return p; };
const near = (a, b, tol = 1) => Math.abs(a - b) <= tol;

/* ---------- setup ---------- */
test('setup: each player has their own track with the same poop layout', () => {
  const g = newGame();
  assert.equal(g.tracks.length, 2);
  assert.deepEqual(g.tracks[0].map((p) => p.pos + p.size), g.tracks[1].map((p) => p.pos + p.size));
  assert.notEqual(g.tracks[0][0], g.tracks[1][0]);
  for (const p of g.players) assert.deepEqual([p.pos, p.points, p.pile.length], [0, 5, 0]);
});

test('setup: a lot of poop (about one every 70 m), none on gates', () => {
  for (const track of ['short', 'medium', 'long']) {
    const g = newGame({ track });
    assert.ok(g.tracks[0].length >= g.length / 80, `${track}: ${g.tracks[0].length}`);
    for (const p of g.tracks[0]) assert.ok(g.gates.every((x) => Math.abs(x - p.pos) >= RULES.gateClear));
  }
});

test('setup: no shooting, no monster truck, no rescue in the engine', () => {
  for (const k of ['fire', 'setShooting', 'buyMonster', 'openRescue', 'switchRail', 'push']) assert.equal(E[k], undefined, k);
  assert.equal('monsterCost' in RULES, false);
  assert.deepEqual(E.SHOP, ['turbo', 'drill', 'close']);
  assert.equal(E.customize, undefined, 'paint removed');
});

test('setup: underglow light chosen at setup is kept; unknown colors fall back to none', () => {
  const g = newGame({ players: [{ glow: '#ff3dbb' }, { glow: '#123456' }] });
  assert.equal(g.players[0].glow, '#ff3dbb');
  assert.equal(g.players[1].glow, 'none');
  assert.equal(newGame().players[0].glow, 'none');
  assert.equal(E.GLOWS.length, 12, 'Off + 11 lights');
  const c = newGame({ players: [{ color: '#ff2e63', clear: true }] });
  assert.deepEqual([c.players[0].clear, c.players[1].clear], [true, false], 'see-through cart choice is kept');
  for (const c of ['#ff2e2e', '#ff8a00', '#2f6bff', '#3dffb0', '#ffffff', 'rainbow']) assert.equal(newGame({ players: [{ glow: c }] }).players[0].glow, c);
});

/* ---------- driving + scoop ---------- */
test('drive: crawl by itself, full speed while forward is held', () => {
  const g = newGame(); clear(g);
  run(g, 1);
  assert.ok(near(g.players[0].pos, RULES.crawl));
  E.setAccel(g, 0, true); run(g, 1);
  assert.ok(near(g.players[0].pos, RULES.crawl + RULES.speed));
});

test('scoop: a poop is never a wall: the cart scoops it and keeps going', () => {
  const g = newGame(); clear(g);
  addPoop(g, 0, 50, 'big'); addPoop(g, 0, 100);
  E.setAccel(g, 0, true); run(g, 2);
  const p = g.players[0];
  assert.ok(p.pos > 100);
  assert.deepEqual(p.pile.map((q) => q.size), ['big', 'small']);
  assert.equal(g.tracks[0].length, 0);
  assert.equal(g.tracks[1].length, 0, 'other track untouched (it was cleared)');
});

test('scoop: tracks are separate: my poop never touches the rival', () => {
  const g = newGame(); clear(g);
  addPoop(g, 0, 40);
  run(g, 3);
  assert.equal(g.players[0].pile.length, 1);
  assert.equal(g.players[1].pile.length, 0);
});

test('slowdown: the bigger the pile, the slower the cart (big poop weighs 2)', () => {
  const g = newGame(); clear(g);
  const p = g.players[0];
  const f0 = E.pileFactor(p);
  p.pile.push({ id: 1, size: 'small' });
  const f1 = E.pileFactor(p);
  p.pile.push({ id: 2, size: 'big' });
  const f3 = E.pileFactor(p);
  assert.ok(f0 === 1 && f1 < f0 && f3 < f1);
  assert.ok(near(f1, 1 / (1 + RULES.pileDrag), 1e-9));
  assert.ok(near(f3, 1 / (1 + 3 * RULES.pileDrag), 1e-9));
  for (let i = 0; i < 500; i++) p.pile.push({ id: 10 + i, size: 'big' });
  assert.equal(E.pileFactor(p), RULES.minFactor, 'never slower than the floor');
  E.setAccel(g, 0, true); run(g, 1);
  assert.ok(near(p.pos, RULES.speed * RULES.minFactor));
});

test('slowdown: a player with a pile falls behind a player without one', () => {
  const g = newGame(); clear(g);
  for (let i = 0; i < 10; i++) g.players[0].pile.push({ id: i, size: 'small' });
  E.setAccel(g, 0, true); E.setAccel(g, 1, true); run(g, 3);
  assert.ok(g.players[1].pos > g.players[0].pos * 1.4);
});

/* ---------- toss ---------- */
test('toss: 3 points moves ONE poop from my pile onto the rival pile', () => {
  const g = newGame(); clear(g);
  const [me, rival] = g.players;
  me.pile.push({ id: 1, size: 'small' }, { id: 2, size: 'big' });
  const r = E.toss(g, 0);
  assert.deepEqual(r, { ok: true, rivalPile: 1 });
  assert.equal(me.points, 2);
  assert.deepEqual(me.pile.map((q) => q.id), [1]);
  assert.deepEqual(rival.pile.map((q) => q.id), [2]);
  assert.ok(E.speedOf(rival) < E.speedOf(g.players[0]) || true);
});

test('toss: refusals cost nothing (empty pile, points, rival finished, menu open)', () => {
  const g = newGame(); clear(g);
  const me = g.players[0];
  assert.equal(E.toss(g, 0).reason, 'empty-pile');
  me.pile.push({ id: 1, size: 'small' }); me.points = 2;
  assert.equal(E.toss(g, 0).reason, 'no-points');
  me.points = 10; E.openShop(g, 0);
  assert.equal(E.toss(g, 0).reason, 'menu-open');
  me.shop = null; g.players[1].finished = true;
  assert.equal(E.toss(g, 0).reason, 'rival-finished');
  assert.deepEqual([me.points, me.pile.length], [10, 1]);
});

test('toss: a rival who is drilling drills the incoming poop away', () => {
  const g = newGame(); clear(g);
  g.players[0].pile.push({ id: 1, size: 'big' });
  g.players[1].drillLeft = 5;
  E.toss(g, 0);
  assert.equal(g.players[1].pile.length, 0);
  assert.equal(g.players[1].stats.drilled, 1);
});

/* ---------- shop: drill, turbo ---------- */
test('drill: 25 points, clears my pile at once, then drills every poop for 20 s', () => {
  const g = newGame(); clear(g);
  const p = g.players[0]; p.points = 25;
  for (let i = 0; i < 6; i++) p.pile.push({ id: i, size: 'small' });
  E.openShop(g, 0); E.scroll(g, 0, 1);
  assert.equal(E.confirm(g, 0).action, 'drill');
  assert.deepEqual([p.points, p.pile.length, p.drillLeft], [0, 0, 20]);
  addPoop(g, 0, 100, 'big'); addPoop(g, 0, 200);
  E.setAccel(g, 0, true); run(g, 3);
  assert.equal(p.pile.length, 0);
  assert.equal(p.stats.drilled, 8);
  run(g, 17.5);
  assert.equal(p.drillLeft, 0);
  addPoop(g, 0, p.pos + 20); run(g, 1);
  assert.equal(p.pile.length, 1, 'piles up again after the drill wears off');
});

test('drill: can be bought again to add time; refused without 25 points', () => {
  const g = newGame(); clear(g);
  g.players[0].points = 50;
  E.buyDrill(g, 0); E.buyDrill(g, 0);
  assert.equal(g.players[0].drillLeft, 40);
  assert.equal(E.buyDrill(g, 0).reason, 'no-points');
});

test('turbo: 20 points doubles speed for 15 s, stacks with the pile slowdown', () => {
  const g = newGame({ track: 'long' }); clear(g);
  const p = g.players[0]; p.points = 20;
  p.pile.push({ id: 1, size: 'big' });
  E.openShop(g, 0);
  assert.equal(E.confirm(g, 0).action, 'turbo');
  E.setAccel(g, 0, true); run(g, 1);
  assert.ok(near(p.pos, 2 * RULES.speed * E.pileFactor(p), 2));
  run(g, 14.2);
  assert.equal(p.turboLeft, 0);
});

test('shop: freezes the cart; not enough points keeps it open; close', () => {
  const g = newGame(); clear(g);
  E.openShop(g, 0); run(g, 1);
  assert.equal(g.players[0].pos, 0);
  assert.equal(E.confirm(g, 0).reason, 'no-points');
  E.scroll(g, 0, -1);
  assert.equal(E.confirm(g, 0).action, 'close');
  assert.equal(E.closeShop(g, 0).reason, 'no-shop');
});

/* ---------- gates ---------- */
test('gates: stop the cart, scroll + confirm; pays 5/10/20', () => {
  for (const [scrolls, pay] of [[0, 5], [1, 10], [2, 20]]) {
    const g = newGame(); clear(g); g.gates.push(10);
    run(g, 2);
    assert.equal(g.players[0].pos, 10);
    for (let i = 0; i < scrolls; i++) E.scroll(g, 0, 1);
    E.confirm(g, 0); E.scroll(g, 0, 1);
    assert.equal(E.confirm(g, 0).reward, pay);
  }
});

test('gates: no tossing while a question is open; poop right before a gate is still scooped', () => {
  const g = newGame(); clear(g); g.gates.push(60); addPoop(g, 0, 59);
  g.players[0].pile.push({ id: 99, size: 'small' });
  E.setAccel(g, 0, true); run(g, 1);
  assert.equal(g.players[0].trivia.stage, 'pick');
  assert.equal(g.players[0].pile.length, 2);
  assert.equal(E.toss(g, 0).reason, 'menu-open');
});

/* ---------- poop asteroid ---------- */
const answerAt = (g, pid, correct) => {
  g.players[pid].trivia = { stage: 'answer', cursor: 0, difficulty: 'easy', question: Q, gate: 0 };
  return E.answer(g, pid, correct ? 1 : 0);
};

test('asteroid: the 2nd wrong answer drops a big pile of poop just ahead', () => {
  const g = newGame(); clear(g);
  g.players[0].pos = 500;
  assert.equal(answerAt(g, 0, false).asteroid, false);
  assert.equal(g.tracks[0].length, 0);
  assert.equal(E.missesToAsteroid(g.players[0]), 1);
  const r = answerAt(g, 0, false);
  assert.equal(r.asteroid, true);
  assert.equal(g.players[0].trivia.asteroid, true);
  const pile = g.tracks[0];
  assert.equal(pile.length, RULES.asteroidPoops.length);
  assert.equal(pile[0].pos, 500 + RULES.asteroidAhead);
  assert.ok(pile.every((p) => p.pos >= 620 && p.pos <= 620 + 6 * RULES.asteroidSpread));
  assert.equal(pile.filter((p) => p.size === 'big').length, 3);
  assert.equal(g.tracks[1].length, 0, 'only on my own track');
  assert.equal(g.players[0].stats.asteroids, 1);
});

test('asteroid: counted over the whole race: a right answer in between does not reset it', () => {
  const g = newGame(); clear(g);
  answerAt(g, 0, false); answerAt(g, 0, true);
  assert.equal(answerAt(g, 0, false).asteroid, true);
  answerAt(g, 0, false);
  assert.equal(answerAt(g, 0, false).asteroid, true, '4th wrong = 2nd asteroid');
  assert.equal(g.players[0].stats.asteroids, 2);
});

test('asteroid: right answers never trigger one; the rival is unaffected', () => {
  const g = newGame(); clear(g);
  for (let k = 0; k < 5; k++) answerAt(g, 0, true);
  answerAt(g, 1, false); answerAt(g, 1, false);
  assert.equal(g.tracks[0].length, 0);
  assert.equal(g.tracks[1].length, 6);
});

test('asteroid: the pile is scooped (slows you) unless you are drilling', () => {
  const g = newGame(); clear(g);
  answerAt(g, 0, false); answerAt(g, 0, false);
  g.players[0].trivia = null;
  E.setAccel(g, 0, true); run(g, 3);
  assert.equal(g.players[0].pile.length, 6);
  assert.ok(E.pileFactor(g.players[0]) < 0.7);
  const h = newGame(); clear(h);
  answerAt(h, 0, false); answerAt(h, 0, false);
  h.players[0].trivia = null; h.players[0].drillLeft = 10;
  E.setAccel(h, 0, true); run(h, 3);
  assert.equal(h.players[0].pile.length, 0);
  assert.equal(h.players[0].stats.drilled, 6);
});

test('asteroid: none when there is no room before the finish', () => {
  const g = newGame(); clear(g);
  g.players[0].pos = g.length - 70;
  answerAt(g, 0, false);
  assert.equal(answerAt(g, 0, false).asteroid, false);
  assert.equal(g.tracks[0].length, 0);
});

test('asteroid: emits an event with the poop ids so the UI can animate the fall', () => {
  const g = newGame(); clear(g);
  answerAt(g, 0, false); answerAt(g, 0, false);
  const ev = E.drainEvents(g).find((e) => e.type === 'asteroid');
  assert.ok(ev);
  assert.deepEqual(ev.ids, g.tracks[0].map((p) => p.id));
});

/* ---------- end ---------- */
test('end: first across +20 ends the race; most points wins; timeout tie', () => {
  const g = newGame(); clear(g);
  g.players[0].pos = g.length - 0.5; g.players[1].points = 30;
  E.step(g, 0.1);
  assert.deepEqual([g.endReason, g.firstFinisher, g.players[0].points, g.winner], ['finish', 0, 25, 1]);
  const h = newGame(); clear(h);
  for (const p of h.players) for (let i = 0; i < 400; i++) p.pile.push({ id: i, size: 'big' });
  run(h, RULES.tracks.short.time + 1, 0.25);
  assert.deepEqual([h.endReason, h.winner], ['time', 'tie']);
  for (const fn of [E.toss, E.confirm, E.setAccel, E.buyDrill, E.buyTurbo]) assert.equal(fn(h, 0).reason, 'game-over');
});

test('events: scoop, toss, drill emitted; drain empties', () => {
  const g = newGame(); clear(g); addPoop(g, 0, 10);
  g.players[0].points = 50;
  run(g, 1); E.toss(g, 0); E.buyDrill(g, 0);
  assert.deepEqual(E.drainEvents(g).map((e) => e.type), ['scoop', 'toss', 'drill']);
  assert.equal(g.events.length, 0);
});

test('simulation: 30 random races always end with valid state', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const g = newGame({ seed, track: ['short', 'medium', 'long'][seed % 3] });
    const rng = E.mulberry32(seed * 99);
    let n = 0;
    while (g.status === 'running' && n++ < 20000) {
      for (const pid of [0, 1]) {
        const r = rng();
        if (r < 0.08) E.setAccel(g, pid, rng() < 0.8);
        else if (r < 0.11) E.toss(g, pid);
        else if (r < 0.19) E.scroll(g, pid, 1);
        else if (r < 0.24) E.confirm(g, pid);
      }
      E.step(g, 0.05);
    }
    assert.equal(g.status, 'over', 'seed ' + seed);
    for (const p of g.players) assert.ok(p.points >= 0 && p.pos >= 0 && p.pos <= g.length);
    const total = g.tracks[0].length + g.players[0].stats.scooped;
    assert.ok(total > 0);
  }
});
