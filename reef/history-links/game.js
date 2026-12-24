// Game flow: questions, aiming, scoring, gold, shop, controls.
{
  const G = Golf, $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const stage = $('#stage'), canvas = $('#gl'), halves = $('#halves'), LETTERS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], WRONG_MAX = 4, HINTS = 2, SPEED = 1.3;
  const KEYS = [{ KeyA: 'left', KeyD: 'right', KeyW: 'up', KeyS: 'down', Space: 'go', KeyQ: 'cheat', KeyE: 'hint' }, { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', Enter: 'go', NumpadEnter: 'go', Slash: 'cheat', Period: 'hint' }];
  const KEYTEXT = ['W A S D, then Space', 'arrows, then Enter'], hasMouse = matchMedia('(any-pointer:fine)').matches, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let S, hole = null, holeNo = 0, course = [], mode = 'start', P = [], time = 0, firstIn = -1, layout = [], running = true, pr = 1, endT = 0;

  // ---- sound
  let ac = null, muted = false;
  const wake = () => { try { ac ??= new AudioContext(); ac.resume(); } catch { } };
  const tone = (f, t, type = 'sine', v = .15, at = 0, f2 = f) => { if (!ac || muted) return; const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(f2, n + t); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.0008, n + t); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + t); };
  const hiss = (t, v, fr) => { if (!ac || muted) return; const b = ac.createBuffer(1, ac.sampleRate * t, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = fr; g.gain.value = v; s.connect(q).connect(g).connect(ac.destination); s.start(); };
  const snd = { hit: () => { hiss(.09, .9, 2600); tone(420, .06, 'triangle', .3, 0, 160); }, putt: () => tone(620, .05, 'triangle', .22, 0, 300), land: () => hiss(.12, .3, 420), tree: () => hiss(.35, .5, 1500), splash: () => hiss(.7, .8, 750), cup: () => { tone(300, .06, 'square', .08); tone(210, .09, 'square', .07, .09); tone(784, .25, 'sine', .14, .22); tone(1047, .4, 'sine', .14, .34); }, good: () => tone(660, .1, 'sine', .08), bad: () => tone(150, .2, 'sawtooth', .06, 0, 100), buy: () => { tone(988, .08, 'square', .05); tone(1319, .25, 'square', .05, .08); } };

  // ---- setup
  const panel = p => `<section class="half ${p ? 'b' : 'a'}" id="h${p}" aria-label="Player ${p + 1}"><div><div class="hud"><b class="who"></b><span>Gold <b class="gold"></b></span><span>Strokes <b class="st"></b></span><span class="dw">To pin <b class="dist"></b></span></div></div><canvas class="map"></canvas><div class="toast" role="status"></div><div class="low"></div></section>`;
  halves.innerHTML = panel(0) + panel(1);
  const ui = [0, 1].map(p => { const r = $('#h' + p), q = s => r.querySelector(s); return { root: r, who: q('.who'), gold: q('.gold'), st: q('.st'), dist: q('.dist'), map: q('.map'), toast: q('.toast'), low: q('.low') }; });
  const deck = bank => { const a = bank.map((_, i) => i); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const decks = { kid: [], adult: [] }, banks = { kid: KID, adult: ADULT };
  const draw1 = lv => { if (!decks[lv].length) decks[lv] = deck(banks[lv]); return banks[lv][decks[lv].pop()]; };
  const fresh = (name, level, P_) => ({ name, level, look: { ...looks[P_] }, streak: 0, gold: G.PURSE, tier: 0, cheats: 0, card: [], missed: [] });
  const total = p => P[p].card.reduce((s, c) => s + c.s, 0);
  const trailing = p => total(p) > total(1 - p);
  const price = (p, base) => trailing(p) ? Math.round(base * .75) : base;
  const heldKeys = [{}, {}];

  // ---- ball design on the start screen
  const looks = Balls.DEFAULT.map(d => ({ ...d }));
  function ballUI(p) {
    const box = $('#ball' + p), d = looks[p], row = (k, label) => `<div class="sw" role="group" aria-label="${label} color"><b>${label}</b>${k === 'stripe' ? `<button type="button" class="none ${d.stripe ? '' : 'on'}" data-k="stripe" data-c="" aria-label="No stripe" aria-pressed="${!d.stripe}"></button>` : ''}${Balls.QUICK.map(([n, c]) => `<button type="button" style="--c:${c}" class="${d[k] === c ? 'on' : ''}" data-k="${k}" data-c="${c}" aria-label="${n}" aria-pressed="${d[k] === c}"></button>`).join('')}<label class="${d[k] && !Balls.QUICK.some(q => q[1] === d[k]) ? 'on' : ''}" title="Any color"><input type="color" id="${k}${p}" data-k="${k}" value="${d[k] || '#ffffff'}" aria-label="Any ${label.toLowerCase()} color"></label></div>`;
    box.innerHTML = `<canvas width="128" height="128" role="img" aria-label="Ball preview"></canvas>${row('main', 'Ball')}${row('stripe', 'Stripe')}`; Balls.preview(box.querySelector('canvas'), d);
  }
  function pick(p, k, c) {
    if (c && Balls.green(c)) { ballUI(p); $('#note' + p).textContent = 'Green balls get lost on the grass. Pick another color.'; return; }
    looks[p][k] = c || null; ballUI(p); clash(p); $('#ball' + p).querySelector(`[data-k=${k}].on, label.on input[data-k=${k}]`)?.focus({ preventScroll: true });
  }
  function clash(p) { const bad = Balls.alike(...looks); $('#note0').textContent = $('#note1').textContent = ''; if (bad) $('#note' + p).textContent = 'Too close to the other ball. Change the ball or stripe color.'; return bad; }
  [0, 1].forEach(p => { ballUI(p); const box = $('#ball' + p);
    box.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(p, b.dataset.k, b.dataset.c); });
    box.addEventListener('input', e => Balls.preview(box.querySelector('canvas'), { ...looks[p], [e.target.dataset.k]: e.target.value }));
    box.addEventListener('change', e => pick(p, e.target.dataset.k, e.target.value)); });

  function startGame(saved) {
    if (saved) { P = saved.P; holeNo = saved.hole; course = saved.course; } else { P = [0, 1].map(p => fresh($('#name' + p).value.trim() || 'Player ' + (p + 1), $('#adult' + p).checked ? 'adult' : 'kid', p)); holeNo = -1; course = G.drawCourse(); decks.kid = []; decks.adult = []; }
    P.forEach((q, p) => S.players[p].setBall(q.look));
    $('#start').hidden = $('#final').hidden = true; halves.hidden = false; document.activeElement?.blur(); holeNo < 0 ? proShop() : startHole();
  }
  function loadHole(n) { hole = G.makeHole(course[n]); hole.flag = n + 1; S.setHole(hole); bakeMap(); }
  function proShop() { // the first shop visit, before hole 1
    loadHole(0); mode = 'shop'; endT = 0; $('#where').textContent = 'Spend your gold before hole 1';
    P.forEach((q, p) => { Object.assign(q, { ball: Object.assign(G.newBall(hole), { gone: true }), strokes: 0, done: true, phase: 'shop', cur: 3, ready: false, last: null }); say(p, ''); S.aimMarks(p, null); });
    [0, 1].forEach(p => { shop(p); snapCam(p); }); layoutNow();
  }
  function startHole() {
    mode = 'play'; firstIn = -1; endT = 0; loadHole(holeNo);
    $('#where').textContent = `Hole ${holeNo + 1} of ${G.ROUND}: ${hole.name}, ${hole.year}. Par ${hole.par}, ${hole.length} yards`;
    P.forEach((q, p) => { Object.assign(q, { ball: G.newBall(hole), strokes: 0, hits: 0, done: false, holed: false, usedCheat: false, phase: '', ready: false, trailT: 0 }); if (p) q.ball.x = 1.4; else q.ball.x = -1.4; q.ball.y = hole.groundY(q.ball.x, 0); say(p, ''); ask(p); snapCam(p); });
    layoutNow();
  }
  const D = q => Math.hypot(hole.pin.x - q.ball.x, hole.pin.f - q.ball.f);
  const distText = d => d < 20 ? Math.round(d * 3) + ' ft' : Math.round(d) + ' yd';
  function say(p, big, small = '') { ui[p].toast.innerHTML = big ? esc(big) + (small ? `<small>${esc(small)}</small>` : '') : ''; }

  // ---- the question
  function ask(p) {
    const q = P[p]; if (q.strokes >= G.CAP) return finish(p, false);
    q.phase = 'ask'; q.q = draw1(q.level); q.used = new Set(); q.wrong = 0; q.hints = 0; q.cur = 0; q.timer = 0; aimSetup(p); q.power = 0; S.aimMarks(p, null); S.grassAt(p, q.ball);
    ui[p].low.className = 'low sheet ask';
    ui[p].low.innerHTML = `<p>${esc(q.q.q)}</p><p class="clue" hidden></p><div class="row"><div class="blanks" aria-label="Answer, ${q.q.a.length} letters">${[...q.q.a].map(() => '<i></i>').join('')}</div><div class="pips" role="img">${'<i></i>'.repeat(WRONG_MAX)}</div></div><div class="letters">${LETTERS.map(l => `<button type="button" data-l="${l}">${l}</button>`).join('')}<button type="button" class="hint" data-hint></button></div>`;
    if (q.streak >= 2) { q.used.add(hintLetter(q)); say(p, 'One letter free', 'This word starts with some help.'); } else say(p, q.streak ? 'Try another word' : '');
    paintAsk(p);
  }
  const missing = q => [...new Set(q.q.a)].filter(c => !q.used.has(c)), hintLetter = q => { const m = missing(q); return m[Math.random() * m.length | 0]; };
  function hint(p) { const q = P[p]; if (q.phase !== 'ask' || q.hints >= HINTS || (q.hints && missing(q).length < 2)) return; if (q.hints++) q.used.add(hintLetter(q)); snd.good(); paintAsk(p); }
  function told(p, ok) { // the answer, a one-line explanation, then a tap to go on
    const q = P[p]; q.phase = 'told'; q.timer = .45; q.hits = ok ? (q.hints ? 1 : 2) : 0; q.streak = ok ? 0 : q.streak + 1; if (!ok) q.missed.push(q.q);
    say(p, ok ? (q.hits === 2 ? 'Two hits' : 'One hit') : 'Not this time', ok ? (q.hits === 2 ? 'Solved with no hints' : 'Solved with a hint') : 'No stroke added. You get another word.'); paintAsk(p, !ok);
    ui[p].low.querySelector('.letters').outerHTML = `<div class="why"><p>${esc(q.q.why)}</p><button type="button" data-next>${ok ? (q.hits === 2 ? 'Take your two hits' : 'Take your hit') : 'Next question'}</button></div>`;
  }
  function next(p) { const q = P[p]; if (q.phase !== 'told' || q.timer > 0) return; q.hits ? aim(p) : ask(p); }
  function paintAsk(p, reveal) {
    const q = P[p], L = ui[p].low; [...L.querySelectorAll('.blanks i')].forEach((e, i) => { const c = q.q.a[i], on = q.used.has(c); e.textContent = on || reveal ? c : ''; e.className = !on && reveal ? 'miss' : ''; });
    const pips = L.querySelector('.pips');[...pips.children].forEach((e, i) => e.className = i < q.wrong ? 'x' : ''); pips.setAttribute('aria-label', `${WRONG_MAX - q.wrong} wrong letters left`);
    const hb = L.querySelector('.hint'); if (hb) { hb.textContent = ['Get a clue', 'Get a letter', 'No hints'][q.hints]; hb.disabled = q.hints >= HINTS || (q.hints > 0 && missing(q).length < 2); }
    const cl = L.querySelector('.clue'); if (cl.hidden && q.hints) { cl.hidden = false; cl.textContent = 'Clue: ' + q.q.clue; }
    [...L.querySelectorAll('[data-l]')].forEach((b, i) => { const u = q.used.has(LETTERS[i]); b.disabled = u || q.phase !== 'ask'; b.className = (u ? (q.q.a.includes(LETTERS[i]) ? 'ok' : 'no') : '') + (hasMouse && i === q.cur && q.phase === 'ask' ? ' cur' : ''); });
    hud(p);
  }
  function guess(p, l) {
    const q = P[p]; if (q.phase !== 'ask' || q.used.has(l)) return; q.used.add(l);
    if (q.q.a.includes(l)) { snd.good(); if ([...q.q.a].every(c => q.used.has(c))) return told(p, true); }
    else { q.wrong++; snd.bad(); if (q.wrong >= WRONG_MAX) return told(p, false); }
    paintAsk(p);
  }

  // ---- aiming
  function aimSetup(p) {
    const q = P[p], b = q.ball, su = hole.surface(b.x, b.f), d = D(q); q.putt = su === 'green' || (d < 5 && su === 'fairway');
    q.club = q.putt ? { name: 'Putter', max: Math.max(6, d * 1.9 + 2) } : G.pickClub(d, su); q.lie = su;
    const a = q.putt ? [hole.pin.x, hole.pin.f] : G.aimPoint(b, hole, q.club); q.base = q.heading = Math.atan2(a[0] - b.x, a[1] - b.f);
  }
  function aim(p) {
    const q = P[p]; if (q.strokes >= G.CAP) return finish(p, false);
    q.phase = 'aim'; q.power = 0; q.charge = 0; q.drag = null; const lie = { tee: 'on the tee', green: 'on the green', fairway: 'on the fairway', rough: 'in the rough', bunker: 'in the sand', water: '' }[q.lie];
    say(p, (q.putt ? 'Putt' : q.club.name) + (q.hints ? '' : q.hits > 1 ? ', first of 2 hits' : ', second hit'), `${distText(D(q))} to go, ${lie}`);
    const can = q.cheats > 0 && !q.usedCheat;
    ui[p].low.className = 'low aim'; ui[p].low.innerHTML = `<div><b></b><span></span></div>${can ? `<button type="button" data-cheat>Cheat: drop by the hole${hasMouse ? ' (' + (p ? '/' : 'Q') + ')' : ''}</button>` : ''}`;
    paintAim(p); hud(p);
  }
  function paintAim(p) {
    const q = P[p], L = ui[p].low, d = q.power * q.club.max;
    L.querySelector('b').textContent = q.power > .03 ? (q.putt ? 'Rolls ' + Math.round(d * 3) + ' ft' : 'Lands at ' + Math.round(d) + ' yd') : 'Drag back, let go to hit';
    L.querySelector('span').textContent = q.power > .03 ? (q.putt ? 'On flat ground. Slopes will bend it.' : 'It lands inside the circle, then rolls on.') : hasMouse ? (p ? 'Or turn with left and right, hold Enter for power' : 'Or turn with A and D, hold Space for power') : 'Pull left to go right, like a slingshot';
    const show = q.power > .03, dist = show ? d : q.putt ? Math.min(D(q), q.club.max) : Math.min(q.club.max, D(q)) * .5;
    S.aimMarks(p, q.ball, { putt: q.putt, heading: q.heading, dist: Math.max(.3, dist), spread: q.putt ? .13 : dist * G.BALLS[q.tier].spread });
  }
  function shoot(p) {
    const q = P[p]; if (q.phase !== 'aim' || q.power <= .03) { q.power = 0; if (q.phase === 'aim') paintAim(p); return; }
    q.strokes++; q.hits--; q.phase = 'fly'; q.dir = q.heading; q.still = 0; q.acc = 0; S.aimMarks(p, null); S.trailStart(p); say(p, ''); ui[p].low.className = 'low'; ui[p].low.innerHTML = '';
    const d = Math.max(.3, q.power * q.club.max); if (q.putt) { G.hitPutt(q.ball, q.heading, d, q.tier); snd.putt(); } else { G.hitFar(q.ball, q.heading, d, q.club.angle, q.tier); snd.hit(); } hud(p);
  }
  function cheat(p) {
    const q = P[p]; if (q.phase !== 'aim' || q.cheats < 1 || q.usedCheat) return;
    q.cheats--; q.usedCheat = true; q.strokes++; q.hits--; G.dropBeside(q.ball, hole); S.aimMarks(p, null); q.phase = 'land'; q.timer = 1.6; q.cut = true; snd.buy(); say(p, 'Nobody saw that', 'Dropped by the hole. Counts as one stroke.'); ui[p].low.className = 'low'; ui[p].low.innerHTML = ''; hud(p);
  }
  function landed(p, e) {
    const q = P[p]; q.phase = 'land'; q.timer = 1.3; hud(p);
    if (e === 'cup') { snd.cup(); return finish(p, true); }
    if (e === 'splash') { snd.splash(); q.strokes++; q.timer = 2.4; q.cut = true; say(p, 'In the water', 'One penalty stroke. Dropped on the bank.'); hud(p); }
    else if (e === 'out') { q.timer = 2.2; q.cut = true; say(p, 'Out of bounds', 'Play again from the same spot.'); }
    else { const s = hole.surface(q.ball.x, q.ball.f); say(p, { green: 'On the green', fairway: 'On the fairway', rough: 'In the rough', bunker: 'In the sand', tee: 'Still on the tee', water: '' }[s], distText(D(q)) + ' to go'); }
  }
  function finish(p, holed) {
    const q = P[p]; q.strokes = Math.min(q.strokes, G.CAP); q.done = true; q.holed = holed; q.phase = 'done'; S.aimMarks(p, null); if (holed) q.ball.gone = true;
    let pay = G.goldFor(q.strokes, hole.par, holed), extra = 0; if (holed && firstIn < 0) { firstIn = p; extra = G.FIRST; }
    q.gold += pay + extra; q.last = { pay, extra, name: G.scoreName(q.strokes, hole.par, holed) }; q.card.push({ s: q.strokes, g: pay + extra });
    say(p, q.last.name, `${q.strokes} strokes, plus ${pay + extra} gold`.replace(/^1 strokes/, '1 stroke')); ui[p].low.className = 'low'; ui[p].low.innerHTML = ''; hud(p);
    if (P[0].done && P[1].done) endT = 2.2;
  }

  // ---- between holes
  function holeOver() {
    if (holeNo === G.ROUND - 1) return final(); mode = 'shop'; P.forEach((q, p) => { q.phase = 'shop'; q.cur = 0; say(p, ''); }); [0, 1].forEach(shop);
  }
  const items = p => { const q = P[p]; return [
    { id: 't1', name: 'Better ball', note: 'Smaller landing circle, truer putts', cost: price(p, G.BALLS[1].price), off: q.tier >= 1, own: q.tier === 1 ? 'Yours' : 'Have better' },
    { id: 't2', name: 'Best ball', note: 'Tiny landing circle, truest putts', cost: price(p, G.BALLS[2].price), off: q.tier >= 2, own: 'Yours' },
    { id: 'ch', name: 'Cheat', note: `Drop by the hole for one stroke${q.cheats ? `. You have ${q.cheats}` : ''}`, cost: price(p, G.CHEAT) }]; };
  function shop(p) {
    const q = P[p], L = ui[p].low, nx = G.HOLES[course[holeNo + 1]]; L.className = 'low sheet card';
    L.innerHTML = `<div>${!q.last ? `<h3>Pro shop</h3><p>You start with ${G.PURSE} gold. Today: ${course.map(i => G.HOLES[i].name).join(', ')}.</p>` : `<h3>${esc(q.last.name)}</h3><p>${q.strokes} ${q.strokes === 1 ? 'stroke' : 'strokes'} on a par ${hole.par}. Plus ${q.last.pay} gold${q.last.extra ? ` and ${q.last.extra} for finishing first` : ''}.</p>`}</div><div class="shop">${items(p).map((i, n) => `<button type="button" data-buy="${i.id}" class="${hasMouse && q.cur === n ? 'cur' : ''}" ${i.off || q.gold < i.cost || q.ready ? 'disabled' : ''}>${i.name}<small>${i.note}</small><em>${i.off ? i.own : i.cost + ' gold'}</em></button>`).join('')}<button type="button" data-buy="go" class="ready ${hasMouse && q.cur === 3 ? 'cur' : ''}" ${q.ready ? 'disabled' : ''}>${q.ready ? 'Waiting for ' + esc(P[1 - p].name) : 'Ready for ' + esc(nx.name)}</button></div><p>${trailing(p) ? '25% off for you, since you have taken more strokes. ' : ''}Gold you spend no longer counts toward winning.</p>`;
    hud(p);
  }
  function buy(p, id) {
    const q = P[p]; if (mode !== 'shop' || q.ready) return;
    if (id === 'go') { q.ready = true; shop(p); if (P[1 - p].ready) { holeNo++; startHole(); } return; }
    const i = items(p).find(i => i.id === id); if (!i || i.off || q.gold < i.cost) return snd.bad();
    q.gold -= i.cost; if (id === 't1') q.tier = 1; else if (id === 't2') q.tier = 2; else q.cheats++; snd.buy(); shop(p);
  }
  function final() {
    mode = 'final'; halves.hidden = true; $('#final').hidden = false; const [a, b] = P, ta = total(0), tb = total(1), w = a.gold !== b.gold ? (a.gold > b.gold ? 0 : 1) : ta !== tb ? (ta < tb ? 0 : 1) : -1;
    $('#where').textContent = 'Three holes played'; $('#won').textContent = w < 0 ? 'A dead heat' : P[w].name + ' wins'; $('#how').textContent = w < 0 ? 'Same gold, same strokes.' : a.gold === b.gold ? 'Gold was level, so fewer strokes decided it.' : `Ahead by ${Math.abs(a.gold - b.gold)} gold.`;
    $('#sums').innerHTML = P.map((q, p) => `<div class="${p ? 'b' : ''}"><b>${esc(q.name)}</b><span class="num">${q.gold} gold</span>${total(p)} strokes</div>`).join('');
    const holes = course.map(i => G.HOLES[i]), par = holes.reduce((s, h) => s + h.par, 0);
    $('#table').innerHTML = `<tr><th scope="col">Hole</th>${holes.map(h => `<th scope="col">${h.name}</th>`).join('')}<th scope="col">Total</th></tr><tr><th scope="row">Par</th>${holes.map(h => `<td>${h.par}</td>`).join('')}<td>${par}</td></tr>` + P.map((q, p) => `<tr><th scope="row">${esc(q.name)}</th>${q.card.map((c, i) => `<td class="${c.s < holes[i].par ? 'u' : ''}">${c.s}</td>`).join('')}<td><b>${total(p)}</b></td></tr>`).join('');
    const m = [...new Map(P.flatMap(q => q.missed).map(q => [q.a, q])).values()]; $('#words').innerHTML = m.length ? `<h2>Words to learn</h2><ul>${m.map(q => `<li><b>${q.a}</b>: ${esc(q.q)} ${esc(q.why)}</li>`).join('')}</ul>` : '<h2>Nobody missed a word</h2>';
  }

  // ---- heads-up display and hole map
  function hud(p) { const q = P[p], u = ui[p]; u.who.textContent = q.name; u.gold.textContent = q.gold; u.st.textContent = q.strokes; u.dist.parentNode.hidden = q.phase === 'shop'; if (hole) u.dist.textContent = q.done ? 'in' : distText(D(q)); }
  let base = null, ms = 1; const MW = 78;
  function bakeMap() {
    const c = hole.core, x0 = c.x0 + 22, x1 = c.x1 - 22, f0 = -18, f1 = c.f1 - 28, w = MW * 2, h = Math.round(Math.min(2.6, (f1 - f0) / (x1 - x0)) * w); base = document.createElement('canvas'); base.width = w; base.height = h; const g = base.getContext('2d'), im = g.createImageData(w, h), col = { rough: [62, 98, 48], fairway: [112, 160, 74], green: [166, 212, 116], tee: [166, 212, 116], bunker: [226, 206, 158], water: [58, 112, 150] };
    base.k = (f1 - f0) / h; base.x0 = (x0 + x1) / 2 - w / 2 * base.k; base.f1 = f1; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = col[hole.surface(base.x0 + i * base.k, f1 - j * base.k)] || col.rough; im.data.set([...k, 255], (j * w + i) * 4); } g.putImageData(im, 0, 0);
    g.fillStyle = '#2c4a26'; for (const t of hole.trees) { g.beginPath(); g.arc((t.x - base.x0) / base.k, (f1 - t.f) / base.k, 2.2 / base.k * 1.3, 0, 7); g.fill(); }
    ui.forEach(u => { u.map.width = w; u.map.height = h; });
  }
  function drawMap(p) {
    const u = ui[p], g = u.map.getContext('2d'), q = P[p], X = x => (x - base.x0) / base.k, Y = f => (base.f1 - f) / base.k; g.drawImage(base, 0, 0);
    g.strokeStyle = '#fff'; g.fillStyle = '#c3261c'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(hole.pin.x), Y(hole.pin.f)); g.lineTo(X(hole.pin.x), Y(hole.pin.f) - 20); g.stroke(); g.beginPath(); g.moveTo(X(hole.pin.x), Y(hole.pin.f) - 22); g.lineTo(X(hole.pin.x) + 14, Y(hole.pin.f) - 16); g.lineTo(X(hole.pin.x), Y(hole.pin.f) - 10); g.fill();
    if (q.phase === 'aim' && !q.putt) { const d = q.power > .03 ? q.power * q.club.max : Math.min(q.club.max, D(q)) * .5, x = q.ball.x + Math.sin(q.heading) * d, f = q.ball.f + Math.cos(q.heading) * d; g.lineWidth = 2; g.beginPath(); g.moveTo(X(q.ball.x), Y(q.ball.f)); g.lineTo(X(x), Y(f)); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(X(x), Y(f), Math.max(3, d * G.BALLS[q.tier].spread / base.k), 0, 7); g.stroke(); }
    for (const o of [1 - p, p]) { const b = P[o].ball, k = P[o].look, r = o === p ? 6 : 4.5; if (b.gone) continue; for (const [c, s] of [['#10301f', r + 3.5], [k.stripe || (Balls.light(k.main) ? '#10301f' : '#fff'), r + 2], [k.main, r]]) { g.fillStyle = c; g.beginPath(); g.arc(X(b.x), Y(b.f), s, 0, 7); g.fill(); } }
  }

  // ---- camera
  function camFor(p) {
    const q = P[p], b = q.ball, d = D(q);
    if (q.phase === 'fly' && !q.putt) { const s = Math.sin(q.dir), c = Math.cos(q.dir), near = Math.min(1, d / 40), k = 6 + 5 * near; return { pos: [b.x - s * k, b.y + 2.6 + 2.6 * near, b.f - c * k], look: [b.x + s * 6, b.y - .2, b.f + c * 6], k: 5 }; }
    if (q.phase === 'done' || q.phase === 'shop') { const a = time * (calm ? 0 : .12) + p * 1.6, y = hole.groundY(hole.pin.x, hole.pin.f); return { pos: [hole.pin.x + Math.sin(a) * 13, y + 5, hole.pin.f - Math.cos(a) * 13], look: [hole.pin.x, y + .8, hole.pin.f], k: 1.6 }; }
    const h = q.heading ?? 0, s = Math.sin(h), c = Math.cos(h);
    if (q.putt) { const back = 1.9 + d * .22; return { pos: [b.x - s * back, b.y + .85 + d * .13, b.f - c * back], look: [b.x + s * d * .55, b.y, b.f + c * d * .55], k: 4 }; }
    const reach = q.phase === 'aim' ? q.power * q.club.max : 0, up = reach / 240; const back = 5.2 + up * 16, L = q.phase === 'aim' ? Math.min(26, Math.max(12, d * .6)) : Math.max(14, Math.min(60, d * .6));
    return { pos: [b.x - s * back, b.y + 2 + up * 11, b.f - c * back], look: [b.x + s * (L + reach * .25), b.y + .8, b.f + c * (L + reach * .25)], k: 4 };
  }
  function snapCam(p) { const c = camFor(p); S.moveCam(p, c.pos, c.look, 1); }

  // ---- loop
  function tick(dt) {
    time += dt;
    if (mode === 'start' || mode === 'final') { const a = calm ? .4 : .4 + Math.sin(time * .06) * .5, x = hole.pin.x, f = hole.pin.f - 62; S.moveCam(0, [x + Math.sin(a) * 58, 15, f - Math.cos(a) * 40], [x, 1, f + 42], 1); return; }
    P.forEach((q, p) => {
      const b = q.ball, held = heldKeys[p];
      if (q.phase === 'told') q.timer -= dt;
      else if (q.phase === 'land' && (q.timer -= dt) <= 0) { const cut = q.cut; q.cut = false; if (q.hits > 0) { aimSetup(p); S.grassAt(p, b); aim(p); } else ask(p); if (cut) snapCam(p); }
      else if (q.phase === 'aim') {
        const t = (held.right ? 1 : 0) - (held.left ? 1 : 0); if (t) { q.turn = Math.min(1, (q.turn || .15) + dt * 1.2); q.heading += t * dt * (q.putt ? .16 : .5) * q.turn; q.base = q.heading; paintAim(p); } else q.turn = 0;
        if (held.go) { q.charge += dt * (q.putt ? .42 : .5); const c = q.charge % 2; q.power = c > 1 ? 2 - c : c; paintAim(p); }
      } else if (q.phase === 'fly') {
        q.acc += Math.min(dt, .1) * (q.putt ? 1 : SPEED); let e = null; const h = 1 / 120;
        while (q.acc > h && b.mode !== 'rest') { q.acc -= h; e = G.step(b, hole, h); if (e === 'bounce') { if (b.t > .1) snd.land(); } else if (e === 'tree') { snd.tree(); say(p, 'Hit a tree'); } else if (e) break; }
        if ((q.trailT -= dt) < 0) { q.trailT = .035; if (!q.putt) S.trailAdd(p, b); }
        hud(p); if (e && e !== 'bounce' && e !== 'tree') landed(p, e);
      }
      S.placeBall(p, b, dt); const c = camFor(p); S.moveCam(p, c.pos, c.look, 1 - Math.exp(-c.k * dt));
    });
    if (endT > 0 && (endT -= dt) <= 0) holeOver();
  }
  function draw() {
    if (mode === 'start' || mode === 'final') { const r = stage.getBoundingClientRect(); return S.draw([{ p: 0, x: 0, y: 0, w: r.width, h: r.height }], time); }
    for (const v of layout) { const u = ui[v.p], low = u.low, sheet = low.classList.contains('sheet'), hide = sheet && low.offsetTop < (u.mapEnd || 0) + 6; if (u.map.hidden !== hide) u.map.hidden = hide; const want = sheet ? Math.min(low.offsetHeight, v.h * .75) * .5 : 0; v.lift = v.lift == null ? want : v.lift + (want - v.lift) * .12; }
    S.draw(layout, time); if (mode === 'play') [0, 1].forEach(drawMap);
  }
  function layoutNow() {
    const r = stage.getBoundingClientRect(); if (!r.width) return; stage.classList.toggle('stack', r.width < r.height * .85 || r.width < 560); S.resize(r.width, r.height, pr);
    layout = [0, 1].map(p => { const q = ui[p].root.getBoundingClientRect(); return { p, x: q.left - r.left, y: q.top - r.top, w: q.width, h: q.height }; });
    if (base) ui.forEach(u => { const mh = Math.max(70, Math.min(u.root.clientHeight * .42, base.height / 2)); u.map.style.top = u.root.querySelector('.hud').offsetHeight + 8 + 'px'; u.mapEnd = u.root.querySelector('.hud').offsetHeight + 8 + mh; u.map.style.height = mh + 'px'; u.map.style.width = mh * base.width / base.height + 'px'; });
  }
  let last = 0, slow = 0;
  function frame(t) {
    requestAnimationFrame(frame); if (!running) return; const dt = Math.min(.1, (t - last) / 1000 || .016); last = t; tick(dt); draw();
    if (dt > .034 && dt < .1) slow++; else slow = Math.max(0, slow - .5); if (slow > 45 && pr > .8) { pr = Math.max(.8, pr * .78); slow = 0; layoutNow(); } // fewer pixels if the device is struggling
  }

  // ---- controls
  halves.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; e.preventDefault(); wake(); const p = b.closest('.half').id === 'h1' ? 1 : 0; if (b.dataset.l) { P[p].cur = LETTERS.indexOf(b.dataset.l); guess(p, b.dataset.l); } else if ('hint' in b.dataset) hint(p); else if ('cheat' in b.dataset) cheat(p); });
  halves.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const p = b.closest('.half').id === 'h1' ? 1 : 0; b.blur(); if (b.dataset.buy) buy(p, b.dataset.buy); else if ('next' in b.dataset) next(p); else if (e.detail === 0 && 'hint' in b.dataset) hint(p); else if (e.detail === 0 && 'cheat' in b.dataset) cheat(p); else if (e.detail === 0 && b.dataset.l) guess(p, b.dataset.l); });
  const drags = new Map();
  canvas.addEventListener('pointerdown', e => { if (mode !== 'play') return; wake(); const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, v = layout.find(v => x >= v.x && x < v.x + v.w && y >= v.y && y < v.y + v.h); if (!v || P[v.p].phase !== 'aim' || [...drags.values()].some(d => d.p === v.p)) return; e.preventDefault(); canvas.setPointerCapture(e.pointerId); drags.set(e.pointerId, { p: v.p, x: e.clientX, y: e.clientY, h: P[v.p].heading, len: Math.max(110, Math.min(260, v.h * .42)), w: v.w }); });
  canvas.addEventListener('pointermove', e => { const d = drags.get(e.pointerId); if (!d) return; const q = P[d.p]; if (q.phase !== 'aim') return; q.power = G.clamp((e.clientY - d.y) / d.len, 0, 1); q.heading = d.h - (e.clientX - d.x) / d.w * (q.putt ? .7 : 1.3); paintAim(d.p); });
  canvas.addEventListener('pointerup', e => { const d = drags.get(e.pointerId); if (!d) return; drags.delete(e.pointerId); shoot(d.p); });
  canvas.addEventListener('pointercancel', e => { const d = drags.get(e.pointerId); if (!d) return; drags.delete(e.pointerId); if (P[d.p].phase === 'aim') { P[d.p].power = 0; paintAim(d.p); } });
  const find = c => { for (const p of [0, 1]) if (KEYS[p][c]) return [p, KEYS[p][c]]; };
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || (mode !== 'play' && mode !== 'shop')) return; const k = find(e.code); if (!k) return; if (document.activeElement?.id === 'mute' && k[1] === 'go') return; e.preventDefault(); wake(); const [p, a] = k, q = P[p];
    if (q.phase === 'ask') { const b = [...ui[p].low.querySelectorAll('[data-l]')], cols = Math.max(1, b.filter(x => x.offsetTop === b[0].offsetTop).length); const m = { left: -1, right: 1, up: -cols, down: cols }[a]; if (m) { const n = q.cur + m; if (n >= 0 && n < 26) q.cur = n; paintAsk(p); } else if (a === 'go' && !e.repeat) guess(p, LETTERS[q.cur]); else if (a === 'hint' && !e.repeat) hint(p); }
    else if (q.phase === 'told') { if (a === 'go' && !e.repeat) next(p); }
    else if (q.phase === 'shop') { if (a === 'up' || a === 'down') { q.cur = G.clamp(q.cur + (a === 'up' ? -1 : 1), 0, 3); if (!q.ready) shop(p); } else if (a === 'go' && !e.repeat) buy(p, ['t1', 't2', 'ch', 'go'][q.cur]); }
    else if (q.phase === 'aim' && !e.repeat) { if (a === 'cheat') return cheat(p); if (a === 'go') q.charge = 0; heldKeys[p][a] = true; }
  });
  addEventListener('keyup', e => { const k = find(e.code); if (!k || (mode !== 'play' && mode !== 'shop')) return; const [p, a] = k, was = heldKeys[p][a]; heldKeys[p][a] = false; if (document.activeElement?.id !== 'mute') e.preventDefault(); if (a === 'go' && was && P[p].phase === 'aim') shoot(p); });
  addEventListener('blur', () => { heldKeys.forEach((h, p) => { for (const k in h) h[k] = false; if (P[p]?.phase === 'aim') { P[p].power = 0; paintAim(p); } }); });
  $('#mute').onclick = e => { muted = !muted; e.target.textContent = muted ? 'Sound off' : 'Sound on'; e.target.setAttribute('aria-pressed', muted); e.target.blur(); };
  $('#setup').onsubmit = e => { e.preventDefault(); if (!S) return; if (clash(1)) return $('#note1').scrollIntoView({ block: 'center' }); wake(); startGame(); };
  $('#again').onclick = () => { $('#final').hidden = true; $('#start').hidden = false; mode = 'start'; $('#where').textContent = 'Two players, three holes, one screen'; };

  // ---- boot
  const boot = data => {
    const fail = m => { $('#msg').textContent = m; $('#msg').hidden = false; $('#go').textContent = 'Cannot start'; };
    if (typeof THREE === 'undefined') return fail('The 3D library did not load. Check the connection and reload.');
    pr = Math.min(devicePixelRatio || 1, 1.75);
    try { S = makeScene(canvas); } catch (e) { console.error(e); return fail('This browser cannot show 3D graphics. Try a recent Chrome, Edge or Safari.'); }
    hole = G.makeHole(2); S.setHole(hole); new ResizeObserver(layoutNow).observe(stage); layoutNow(); $('#go').disabled = false; $('#go').textContent = 'Tee off';
    if (data?.looks?.length === 2) { data.looks.forEach((d, p) => { looks[p] = d; ballUI(p); }); }
    if (data?.P?.every?.(q => q.look) && data?.P?.length === 2 && data.course?.length === G.ROUND && data.hole < G.ROUND) startGame(data);
    requestAnimationFrame(frame);
  };
  const hot = window.claude?.hot; // keep a game in progress if the page is updated
  hot?.snapshot?.(() => mode === 'play' || mode === 'shop' ? { looks, course, hole: mode === 'shop' ? holeNo + 1 : holeNo, P: P.map(q => { const back = mode === 'play' && q.done ? q.card.at(-1) : null; return { name: q.name, level: q.level, streak: 0, gold: q.gold - (back ? back.g : 0), tier: q.tier, cheats: q.cheats, card: back ? q.card.slice(0, -1) : q.card, missed: q.missed, look: q.look }; }) } : { looks });
  hot?.ready ? hot.ready(boot) : boot(hot?.data);
  window.golfDebug = { tick, draw, guess, hint, next, get course() { return course; }, set course(c) { course = c; }, shoot, cheat, buy, startHole, get P() { return P; }, get S() { return S; }, get hole() { return hole; }, get mode() { return mode; }, set holeNo(n) { holeNo = n; }, pause: () => { running = false; }, end: () => holeOver() };
}
