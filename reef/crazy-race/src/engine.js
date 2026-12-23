/* Crazy Race — pure game engine. No DOM. Works in browser (window.CREngine) and Node (require).
 *
 * Each player races on their OWN track (same poop layout for both, so it is fair).
 * Every cart has a scoop on the front: poop it reaches is scooped onto a pile it pushes forward.
 * The bigger the pile, the slower the cart.
 * Controls (per player; the UI maps keys to these):
 *   forward (hold)  speed up (setAccel); without it the cart crawls
 *   left            toss one poop from your pile onto the rival's pile (3 points)
 *   right           nothing
 *   back            open / close the shop (turbo, drill)
 *   confirm         choose in a menu; otherwise opens the shop
 * In a menu, forward / right move the cursor on, left moves it back.
 * Trivia gates stop the cart and open a question. Every second wrong answer calls down a
 * poop asteroid: a big pile of poop lands on the track just ahead of that player.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CREngine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const RULES = Object.freeze({
    startPoints: 5,
    tossCost: 3,
    turboCost: 20,
    turboDuration: 15,
    turboFactor: 2,
    drillCost: 25,
    drillDuration: 20,
    finishBonus: 20,
    rewards: Object.freeze({ easy: 5, medium: 10, hard: 20 }),
    speed: 110,               // full speed (holding forward), track units per second
    crawl: 30,                // speed without forward
    weight: Object.freeze({ small: 1, big: 2 }),
    pileDrag: 0.06,           // speed factor = 1 / (1 + pileDrag * pile weight)
    minFactor: 0.2,           // never slower than this share of normal speed
    bigChance: 0.35,
    poopSpacing: Object.freeze({ min: 45, max: 90 }),
    gateStart: 400,
    gateSpacing: 450,
    gateClear: 40,
    startClear: 150,
    endClear: 100,
    feedbackTime: 1.5,
    asteroidEvery: 2,         // every 2nd wrong answer (counted over the whole race)
    asteroidAhead: 120,       // lands this far in front of the cart
    asteroidPoops: Object.freeze(['big', 'big', 'big', 'small', 'small', 'small']),
    asteroidSpread: 6,        // spacing between the poops of one asteroid pile
    tracks: Object.freeze({
      short: Object.freeze({ length: 3000, time: 120, label: 'Short (2 min)' }),
      medium: Object.freeze({ length: 5000, time: 210, label: 'Medium (3.5 min)' }),
      long: Object.freeze({ length: 7500, time: 300, label: 'Long (5 min)' }),
    }),
  });

  const LEVELS = ['easy', 'medium', 'hard'];
  const SHOP = ['turbo', 'drill', 'close'];
  // Underglow lights. 'rainbow' cycles through every color while racing.
  const GLOWS = ['none', '#00e5ff', '#ff3dbb', '#7dff3a', '#ffcc00', '#a25bff', '#ff2e2e', '#ff8a00', '#2f6bff', '#3dffb0', '#ffffff', 'rainbow'];
  const HEX = /^#[0-9a-fA-F]{6}$/;

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function generateGates(length) {
    const out = [];
    for (let p = RULES.gateStart; p < length - RULES.endClear; p += RULES.gateSpacing) out.push(p);
    return out;
  }

  function generateLayout(length, gates, rng) {
    const out = [];
    let pos = RULES.startClear + rng() * 40;
    while (pos < length - RULES.endClear) {
      const near = gates.find((g) => Math.abs(g - pos) < RULES.gateClear);
      if (near != null) pos = near + RULES.gateClear;
      if (pos < length - RULES.endClear) out.push({ pos: Math.round(pos), size: rng() < RULES.bigChance ? 'big' : 'small' });
      pos += RULES.poopSpacing.min + rng() * (RULES.poopSpacing.max - RULES.poopSpacing.min);
    }
    return out;
  }

  function makePlayer(id, cfg) {
    cfg = cfg || {};
    return {
      id,
      name: cfg.name || 'Player ' + (id + 1),
      pos: 0,
      points: RULES.startPoints,
      pile: [],                // poops being pushed by the scoop: [{id, size}]
      drillLeft: 0,
      turboLeft: 0,
      color: HEX.test(cfg.color || '') ? cfg.color : (id === 0 ? '#ff2e63' : '#00bbf9'),
      clear: !!cfg.clear,                                       // see-through (glass) cart body
      glow: GLOWS.indexOf(cfg.glow) >= 0 ? cfg.glow : 'none',   // underglow light, chosen on the setup page
      headlights: false,
      accel: false,
      nextGate: 0,
      trivia: null,
      shop: null,
      finished: false,
      stats: { correct: 0, wrong: 0, scooped: 0, tossed: 0, received: 0, drilled: 0, turbos: 0, drills: 0, maxPile: 0, asteroids: 0 },
    };
  }

  /** opts: { track, seed, players:[cfg,cfg], questionProvider(pid, difficulty) } */
  function createGame(opts) {
    opts = opts || {};
    const trackKey = RULES.tracks[opts.track] ? opts.track : 'short';
    const track = RULES.tracks[trackKey];
    const seed = opts.seed == null ? (Date.now() & 0xffffffff) : opts.seed;
    const rng = mulberry32(seed);
    const gates = generateGates(track.length);
    const layout = generateLayout(track.length, gates, rng);
    let nextId = 1;
    const tracks = [0, 1].map(() => layout.map((p) => ({ id: nextId++, pos: p.pos, size: p.size })));
    return {
      trackKey, length: track.length, timeLeft: track.time, timeTotal: track.time,
      seed, status: 'running', winner: null, endReason: null, firstFinisher: null,
      players: [0, 1].map((i) => makePlayer(i, (opts.players || [])[i])),
      tracks, gates, events: [], nextId,
      questionProvider: opts.questionProvider || null,
    };
  }

  const emit = (g, type, data) => g.events.push(Object.assign({ type }, data));
  const fail = (reason) => ({ ok: false, reason });
  const inMenu = (p) => !!(p.trivia || p.shop);

  const pileWeight = (p) => p.pile.reduce((s, q) => s + RULES.weight[q.size], 0);
  function pileFactor(p) {
    return Math.max(RULES.minFactor, 1 / (1 + RULES.pileDrag * pileWeight(p)));
  }
  function speedOf(p) {
    return (p.accel ? RULES.speed : RULES.crawl) * pileFactor(p) * (p.turboLeft > 0 ? RULES.turboFactor : 1);
  }

  function addToPile(g, p, poop, from) {
    if (p.drillLeft > 0) {
      p.stats.drilled++;
      emit(g, 'drill-hit', { pid: p.id, poopId: poop.id, from });
      return;
    }
    p.pile.push({ id: poop.id, size: poop.size });
    p.stats.maxPile = Math.max(p.stats.maxPile, p.pile.length);
  }

  function movePlayer(g, pid, dt) {
    const p = g.players[pid];
    if (p.finished || inMenu(p)) return;
    const from = p.pos;
    let to = from + speedOf(p) * dt;
    const gate = g.gates[p.nextGate];
    let atGate = false;
    if (gate != null && to >= gate) { to = gate; atGate = true; }
    const track = g.tracks[pid];
    for (let i = track.length - 1; i >= 0; i--) {
      const poop = track[i];
      if (poop.pos >= from - 0.001 && poop.pos <= to) {
        track.splice(i, 1);
        p.stats.scooped++;
        addToPile(g, p, poop, 'track');
        emit(g, 'scoop', { pid, poopId: poop.id, pos: poop.pos, size: poop.size, drilled: p.drillLeft > 0 });
      }
    }
    if (atGate) {
      p.nextGate++;
      p.trivia = { stage: 'pick', cursor: 0, gate };
      emit(g, 'gate', { pid, pos: gate });
    }
    p.pos = to;
  }

  function finish(g, reason) {
    g.status = 'over';
    g.endReason = reason;
    const [a, b] = g.players;
    g.winner = a.points === b.points ? 'tie' : (a.points > b.points ? 0 : 1);
    emit(g, 'over', { reason, winner: g.winner });
  }

  function step(g, dt) {
    if (g.status !== 'running') return g;
    dt = Math.max(0, Math.min(dt, 0.25));
    g.timeLeft = Math.max(0, g.timeLeft - dt);
    for (const p of g.players) {
      if (p.drillLeft > 0) { p.drillLeft = Math.max(0, p.drillLeft - dt); if (!p.drillLeft) emit(g, 'drill-end', { pid: p.id }); }
      if (p.turboLeft > 0) { p.turboLeft = Math.max(0, p.turboLeft - dt); if (!p.turboLeft) emit(g, 'turbo-end', { pid: p.id }); }
      if (p.trivia && p.trivia.stage === 'feedback') {
        p.trivia.feedbackLeft -= dt;
        if (p.trivia.feedbackLeft <= 0) p.trivia = null;
      }
    }
    movePlayer(g, 0, dt);
    movePlayer(g, 1, dt);
    const crossed = g.players.filter((p) => !p.finished && p.pos >= g.length).sort((x, y) => y.pos - x.pos);
    for (const p of crossed) {
      p.finished = true;
      p.pos = g.length;
      if (g.firstFinisher === null) {
        g.firstFinisher = p.id;
        p.points += RULES.finishBonus;
        emit(g, 'finish', { pid: p.id, bonus: RULES.finishBonus });
      }
    }
    if (g.firstFinisher !== null) finish(g, 'finish');
    else if (g.timeLeft <= 0) finish(g, 'time');
    return g;
  }

  /* ---------- inputs ---------- */
  function guard(g, pid) {
    if (g.status !== 'running') return fail('game-over');
    if (!g.players[pid]) return fail('bad-player');
    return null;
  }

  function setAccel(g, pid, on) {
    const e = guard(g, pid); if (e) return e;
    g.players[pid].accel = !!on;
    return { ok: true };
  }

  // Move the top poop of my pile onto the rival's pile.
  function toss(g, pid) {
    const e = guard(g, pid); if (e) return e;
    const p = g.players[pid];
    const rival = g.players[1 - pid];
    if (inMenu(p)) return fail('menu-open');
    if (rival.finished) return fail('rival-finished');
    if (!p.pile.length) return fail('empty-pile');
    if (p.points < RULES.tossCost) return fail('no-points');
    const poop = p.pile.pop();
    p.points -= RULES.tossCost;
    p.stats.tossed++;
    rival.stats.received++;
    addToPile(g, rival, poop, 'toss');
    emit(g, 'toss', { pid, to: rival.id, poopId: poop.id, size: poop.size, drilled: rival.drillLeft > 0 });
    return { ok: true, rivalPile: rival.pile.length };
  }

  function buyTurbo(g, pid) {
    const e = guard(g, pid); if (e) return e;
    const p = g.players[pid];
    if (p.points < RULES.turboCost) return fail('no-points');
    p.points -= RULES.turboCost;
    p.turboLeft += RULES.turboDuration;
    p.stats.turbos++;
    emit(g, 'turbo', { pid });
    return { ok: true, turboLeft: p.turboLeft };
  }

  // Drill away the pile now, then drill every poop met for drillDuration seconds.
  function buyDrill(g, pid) {
    const e = guard(g, pid); if (e) return e;
    const p = g.players[pid];
    if (p.points < RULES.drillCost) return fail('no-points');
    p.points -= RULES.drillCost;
    const cleared = p.pile.length;
    p.stats.drilled += cleared;
    p.pile = [];
    p.drillLeft += RULES.drillDuration;
    p.stats.drills++;
    emit(g, 'drill', { pid, cleared });
    return { ok: true, cleared, drillLeft: p.drillLeft };
  }

  /* ---------- menus: trivia gates and shop ---------- */
  function menuSize(p) {
    if (p.shop) return SHOP.length;
    if (p.trivia && p.trivia.stage === 'pick') return LEVELS.length;
    if (p.trivia && p.trivia.stage === 'answer') return p.trivia.question.options.length;
    return 0;
  }

  function scroll(g, pid, dir) {
    const e = guard(g, pid); if (e) return e;
    const p = g.players[pid];
    const n = menuSize(p);
    if (!n) return fail('no-menu');
    const m = p.shop || p.trivia;
    m.cursor = (m.cursor + (dir < 0 ? n - 1 : 1)) % n;
    return { ok: true, cursor: m.cursor };
  }

  function openShop(g, pid) {
    const e = guard(g, pid); if (e) return e;
    const p = g.players[pid];
    if (inMenu(p)) return fail('menu-open');
    p.shop = { cursor: 0 };
    return { ok: true };
  }

  function closeShop(g, pid) {
    const e = guard(g, pid); if (e) return e;
    const p = g.players[pid];
    if (!p.shop) return fail('no-shop');
    p.shop = null;
    return { ok: true };
  }

  function pickDifficulty(g, pid, difficulty, question) {
    const e = guard(g, pid); if (e) return e;
    const p = g.players[pid];
    if (!p.trivia || p.trivia.stage !== 'pick') return fail('not-picking');
    if (!RULES.rewards[difficulty]) return fail('bad-difficulty');
    const q = question || (g.questionProvider && g.questionProvider(pid, difficulty));
    if (!q) return fail('no-question');
    p.trivia = { stage: 'answer', cursor: 0, difficulty, question: q, gate: p.trivia.gate };
    return { ok: true, question: q };
  }

  // A big pile of poop crashes onto the player's track just ahead of them.
  function poopAsteroid(g, pid) {
    const p = g.players[pid];
    const base = Math.round(Math.min(p.pos + RULES.asteroidAhead, g.length - 60));
    if (base < p.pos + 20) return null;                        // too close to the finish: no room to land
    const ids = RULES.asteroidPoops.map((size, k) => {
      const poop = { id: g.nextId++, pos: base + k * RULES.asteroidSpread, size, heap: k };   // heap: slot in the stacked pile (for drawing)
      g.tracks[pid].push(poop);
      return poop.id;
    });
    p.stats.asteroids++;
    emit(g, 'asteroid', { pid, pos: base, ids });
    return { pos: base, ids };
  }

  function answer(g, pid, index) {
    const e = guard(g, pid); if (e) return e;
    const p = g.players[pid];
    if (!p.trivia || p.trivia.stage !== 'answer') return fail('not-answering');
    const q = p.trivia.question;
    if (!(index >= 0 && index < q.options.length)) return fail('bad-index');
    const correct = index === q.answer;
    const reward = correct ? RULES.rewards[p.trivia.difficulty] : 0;
    p.points += reward;
    if (correct) p.stats.correct++; else p.stats.wrong++;
    const asteroid = !correct && p.stats.wrong % RULES.asteroidEvery === 0 ? poopAsteroid(g, pid) : null;
    p.trivia = { stage: 'feedback', difficulty: p.trivia.difficulty, question: q, chosen: index, correct, reward, feedbackLeft: RULES.feedbackTime, gate: p.trivia.gate, asteroid: !!asteroid };
    emit(g, 'answer', { pid, correct, reward });
    return { ok: true, correct, reward, asteroid: !!asteroid };
  }

  // How many more wrong answers until the next poop asteroid.
  function missesToAsteroid(p) { return RULES.asteroidEvery - (p.stats.wrong % RULES.asteroidEvery); }

  function confirm(g, pid) {
    const e = guard(g, pid); if (e) return e;
    const p = g.players[pid];
    if (p.trivia) {
      if (p.trivia.stage === 'pick') return Object.assign(pickDifficulty(g, pid, LEVELS[p.trivia.cursor]), { action: 'pick' });
      if (p.trivia.stage === 'answer') return Object.assign(answer(g, pid, p.trivia.cursor), { action: 'answer' });
      return fail('wait');
    }
    if (!p.shop) return Object.assign(openShop(g, pid), { action: 'open-shop' });
    const item = SHOP[p.shop.cursor];
    if (item === 'close') { p.shop = null; return { ok: true, action: 'close' }; }
    if (item === 'turbo' || item === 'drill') {
      const r = item === 'turbo' ? buyTurbo(g, pid) : buyDrill(g, pid);
      if (r.ok) p.shop = null;
      return Object.assign(r, { action: item });
    }
    return fail('bad-item');
  }

  function drainEvents(g) { const ev = g.events; g.events = []; return ev; }

  return {
    RULES, LEVELS, SHOP, GLOWS, mulberry32, generateGates, generateLayout, createGame, step,
    setAccel, toss, buyTurbo, buyDrill, scroll, confirm, openShop, closeShop,
    pickDifficulty, answer, poopAsteroid, missesToAsteroid, inMenu, pileWeight, pileFactor, speedOf, drainEvents,
  };
});
