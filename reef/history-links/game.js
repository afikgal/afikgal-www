// Screens, controls and the game loop. On two computers each runs its own player and shows the other in a small window.
// On one computer (T.mode 'solo' or 'duo') `me` follows T.turn, the player at the keyboard.
{
  const G = Golf, M = Match, $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), num = v => Number(v) || 0;
  const stage = $('#stage'), canvas = $('#gl'), halves = $('#halves'), LETTERS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], SPEED = 1.3, SEND_EVERY = 66;
  const hasMouse = matchMedia('(any-pointer:fine)').matches, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const banks = { kid: { h: KID, g: KID_GEO }, adult: { h: ADULT, g: ADULT_GEO } }, word = q => banks[q.word.lv][q.word.t][q.word.i];
  let S, hole = null, holeKey = '', T = null, me = 0, code = '', token = '', origin = 'new', link = 'off', time = 0, layout = [], running = true, pr = 1, endT = 0, doneT = 0, shopCur = 3, viewKey = '', panelKey = '', fxSeen = [0, 0], dirty = false, sentAt = 0, shown = [null, null], wasFly = [false, false], grassKey = ['', ''];
  const held = {};
  const P = () => T.players;
  const live = () => !!T && T.phase !== 'lobby';
  const mine = () => live() && T.phase === 'play'; // is a hole being played?
  const local = () => !!T?.mode, seat = () => { if (local()) me = T.turn; };
  // After holing out, the other player's view takes over the whole screen.
  const viewP = () => !local() && T.phase === 'play' && P()[me].done && doneT > 2.2 ? 1 - me : me;
  const peeking = () => live() && !local() && T.phase === 'play' && viewP() === me;

  // ---- sound
  let ac = null, muted = false;
  const wake = () => { try { ac ??= new AudioContext(); ac.resume(); } catch { } };
  const tone = (f, t, type = 'sine', v = .15, at = 0, f2 = f) => { if (!ac || muted) return; const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(f2, n + t); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.0008, n + t); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + t); };
  const hiss = (t, v, fr) => { if (!ac || muted) return; const b = ac.createBuffer(1, ac.sampleRate * t, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = fr; g.gain.value = v; s.connect(q).connect(g).connect(ac.destination); s.start(); };
  const snd = { hit: () => { hiss(.09, .9, 2600); tone(420, .06, 'triangle', .3, 0, 160); }, putt: () => tone(620, .05, 'triangle', .22, 0, 300), land: () => hiss(.12, .3, 420), tree: () => hiss(.35, .5, 1500), splash: () => hiss(.7, .8, 750), cup: () => { tone(300, .06, 'square', .08); tone(210, .09, 'square', .07, .09); tone(784, .25, 'sine', .14, .22); tone(1047, .4, 'sine', .14, .34); }, good: () => tone(660, .1, 'sine', .08), bad: () => tone(150, .2, 'sawtooth', .06, 0, 100), buy: () => { tone(988, .08, 'square', .05); tone(1319, .25, 'square', .05, .08); } };

  // ---- panel
  halves.innerHTML = `<section class="half" id="h0"><div><div class="hud"><b class="who"></b><span>Gold <b class="gold"></b></span><span>Strokes <b class="st"></b></span><span class="dw">To pin <b class="dist"></b></span><span class="them"></span></div></div><div class="peek" aria-label="The other player" hidden><div class="frame"></div><p class="pname"></p><p class="pstat"></p><div class="pblanks"></div></div><canvas class="map"></canvas><div class="toast" role="status"></div><div class="low"></div></section>`;
  const ui = (() => { const r = $('#h0'), q = s => r.querySelector(s); return { root: r, who: q('.who'), gold: q('.gold'), st: q('.st'), dist: q('.dist'), them: q('.them'), peek: q('.peek'), frame: q('.frame'), pname: q('.pname'), pstat: q('.pstat'), pblanks: q('.pblanks'), map: q('.map'), toast: q('.toast'), low: q('.low') }; })();

  let looks = [{ ...Balls.DEFAULT[0] }, { ...Balls.DEFAULT[1] }];
  // ---- ball design on the start screen
  function ballUI(p) {
    const box = $('#ball' + p), d = looks[p];
    const row = (k, label) => `<div class="sw" role="group" aria-label="${label}"><b>${label}</b>${Balls.QUICK.map(([n, c]) => `<button type="button" style="--c:${c}" class="${d[k] === c ? 'on' : ''}" data-k="${k}" data-c="${c}" aria-label="${n}" aria-pressed="${d[k] === c}"></button>`).join('')}<label class="${d[k] && !Balls.QUICK.some(q => q[1] === d[k]) ? 'on' : ''}" title="Any color"><input type="color" id="${k}${p}" data-k="${k}" value="${d[k] || '#ffffff'}" aria-label="Any ${label.toLowerCase()}"></label></div>`;
    box.innerHTML = `<canvas width="128" height="128" role="img" aria-label="Ball preview"></canvas><div class="styles" role="group" aria-label="Ball design">${Balls.STYLES.map(([k, n]) => `<button type="button" data-k="style" data-c="${k}" class="${d.style === k ? 'on' : ''}" aria-pressed="${d.style === k}">${n}</button>`).join('')}</div>${row('main', 'Ball color')}${d.style === 'solid' ? '' : row('stripe', 'Second color')}`; Balls.preview(box.querySelector('canvas'), d);
  }
  function pick(p, k, c) {
    if (k !== 'style' && Balls.green(c)) { ballUI(p); $('#note').textContent = 'Green balls get lost on the grass. Pick another color.'; return; }
    looks[p][k] = c; if (looks[p].style !== 'solid' && !looks[p].stripe) looks[p].stripe = '#d8342a'; ballUI(p); $('#note').textContent = ''; $('#ball' + p).querySelector(`button[data-k=${k}].on, label.on input[data-k=${k}]`)?.focus({ preventScroll: true });
  }
  [0, 1].forEach(p => { ballUI(p); const box = $('#ball' + p);
    box.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(p, b.dataset.k, b.dataset.c); });
    box.addEventListener('input', e => Balls.preview(box.querySelector('canvas'), { ...looks[p], [e.target.dataset.k]: e.target.value }));
    box.addEventListener('change', e => pick(p, e.target.dataset.k, e.target.value)); });

  // ---- saving and sharing
  const store = (s, k, v) => { try { if (v === undefined) return JSON.parse(s.getItem(k)); s.setItem(k, JSON.stringify(v)); } catch { } return null; };
  const key = () => local() ? 'hl2-local' : 'hl2-' + code + '-' + me;
  const pack = () => ({ ...T, players: T.players.map(q => q && { ...q, ball: q.ball && { ...q.ball, hit: null } }) });
  function flush() { if (!T || !dirty) return; dirty = false; sentAt = performance.now(); const s = pack(); store(localStorage, key(), { token, state: s, at: Date.now() }); if (!local()) Net.send({ t: 'state', state: s }); }
  const changed = (p, now) => { if (p !== undefined) M.touch(T, p); dirty = true; if (now) flush(); };
  const fx = (p, name) => { const q = P()[p]; q.fx = [q.fx[0] + 1, name]; fxSeen[p] = q.fx[0]; snd[name](); };
  const say = (p, big, small = '') => { P()[p].say = [big, small]; };

  function receive(m) {
    if (m.t === 'join' && me === 0 && T) {
      if (T.players.length === 2) { dirty = true; return flush(); }
      const g = M.profile(m.me); if (Balls.alike(P()[0].look, g.look)) return Net.send({ t: 'clash' });
      M.join(T, g); changed(undefined, true); return enter();
    }
    if (m.t === 'clash' && me === 1) { $('#start').hidden = false; $('#go').disabled = false; $('#go').textContent = 'Join game'; return void ($('#note').textContent = 'Too close to the other ball. Change the ball or stripe color.'); }
    if (m.t === 'state' && m.state?.players) {
      const s = m.state; s.players = s.players.map(q => q && { ...q, ...M.profile(q) });
      if (s.players.length < 2 && me === 1) return;
      const had = live(); T = M.merge(T, s); store(localStorage, key(), { token, state: pack(), at: Date.now() });
      if (!had && live()) enter(); creatorMoves(); return refresh();
    }
  }
  // Only the creator moves a match from the shop or the final screen onward.
  function creatorMoves() {
    if (me !== 0 || !T || !M.bothReady(T)) return;
    if (T.phase === 'shop') { loadHole(T.holeNo + 1); M.startHole(T, hole); changed(undefined, true); }
    else if (T.phase === 'final') { M.openShop(T); changed(undefined, true); }
  }

  // ---- lobby
  function status(name) {
    link = name; const m = { absent: 'Waiting for the game creator. Is their page open?', trouble: 'Cannot reach the connection service. Trying again.', full: 'That game already has two players.' }[name];
    if (name === 'full') { leave(); return note(m); }
    if (name === 'open') { if (T) { dirty = true; flush(); } if (me === 1 && !live()) sendJoin(); note(''); }
    else if (m && !live()) note(m);
    refresh();
  }
  const note = m => { $('#msg').textContent = m; $('#msg').hidden = !m; };
  const profile = (p = 0) => M.profile({ name: $(p ? '#name2' : '#name').value.trim() || (p || me ? 'Player 2' : 'Player 1'), level: $(p ? '#adult2' : '#adult').checked ? 'adult' : 'kid', look: looks[p] });
  const mode = () => $('input[name=mode]:checked').value;
  function showMode() {
    const m = mode(); $('#p2').hidden = m !== 'duo'; $('#codebox').hidden = m !== 'online'; note(''); $('#note').textContent = '';
    $('#go').textContent = m === 'online' && cleanCode($('#code').value) ? 'Join game' : 'Start a game';
  }
  function playHere(m) {
    const players = (m === 'duo' ? [0, 1] : [0]).map(profile);
    if (m === 'duo' && Balls.alike(players[0].look, players[1].look)) return void ($('#note').textContent = 'The two balls look too alike. Change one.');
    Net.stop(); try { sessionStorage.removeItem('hl2'); } catch { } history.replaceState(null, '', location.pathname);
    code = ''; T = M.newLocal(m, players); M.openShop(T); me = 0; $('#leave').hidden = false; changed(undefined, true); enter();
  }
  const sendJoin = () => { if ($('#go').textContent === 'Joining') Net.send({ t: 'join', me: profile() }); };
  const newCode = () => Array.from({ length: 5 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ'[Math.random() * 23 | 0]).join('');
  const cleanCode = s => String(s || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5);
  const inviteLink = () => location.origin + location.pathname + '#g=' + code;

  // The creator's seat is in use: by a stale copy of this same tab, or by another tab of this browser.
  function seatTaken() {
    if (origin === 'new') { code = newCode(); return create(); }
    if (origin === 'tab') return connect();
    Net.stop(); try { sessionStorage.removeItem('hl2'); } catch { } T = null; me = 1; token = ''; panelKey = viewKey = ''; halves.hidden = true; $('#final').hidden = true; $('#start').hidden = $('#you').hidden = false; $('#invite').hidden = true; $('#modes').hidden = false; $('#go').disabled = false; joinForm();
  }
  function connect() {
    store(sessionStorage, 'hl2', { code, seat: me, token }); history.replaceState(null, '', '#g=' + code); $('#leave').hidden = false;
    Net.start({ code, seat: me, token, data: receive, status, ready: () => { if (!live()) note(''); }, taken: seatTaken });
  }
  function create() { origin = 'new'; me = 0; token = token || newCode() + newCode(); T = M.newMatch(code, profile()); dirty = true; connect(); flush(); waiting(); }
  function waiting() { $('#start').hidden = false; $('#you').hidden = $('#modes').hidden = true; $('#invite').hidden = false; $('#link').value = inviteLink(); $('#codeshow').textContent = code; $('#go').disabled = true; $('#go').textContent = 'Waiting for the other player'; }
  function joinForm() { $('input[value=online]').checked = true; $('#modes').hidden = true; $('#p2').hidden = true; if (looks[0].stripe === Balls.DEFAULT[0].stripe && looks[0].main === Balls.DEFAULT[0].main && looks[0].style === 'stripe') { looks[0] = { ...Balls.DEFAULT[1] }; ballUI(0); } $('#codebox').hidden = true; $('#go').textContent = 'Join game'; }
  function leave() {
    Net.stop(); try { sessionStorage.removeItem('hl2'); if (code || local()) localStorage.removeItem(key()); } catch { } history.replaceState(null, '', location.pathname);
    T = null; code = ''; me = 0; endT = 0; panelKey = viewKey = ''; $('#leave').hidden = $('#invite').hidden = true; halves.hidden = true; $('#final').hidden = true; $('#start').hidden = $('#you').hidden = $('#modes').hidden = false; $('#code').value = ''; $('#go').disabled = false; showMode(); $('#where').textContent = 'Golf with history questions';
  }
  // A refresh or a reopened link picks up where it left off.
  function resume() {
    const tab = store(sessionStorage, 'hl2'), url = cleanCode(new URLSearchParams(location.hash.slice(1)).get('g'));
    const c = url || tab?.code; if (!c) { const v = store(localStorage, 'hl2-local'); if (v && Date.now() - v.at < 864e5) { T = v.state; $('#leave').hidden = false; enter(); } return; }
    let seat = tab?.code === c ? tab.seat : null, saved = null; origin = seat == null ? 'storage' : 'tab';
    if (seat == null) { const found = [0, 1].map(s => ({ s, v: store(localStorage, 'hl2-' + c + '-' + s) })).filter(x => x.v && Date.now() - x.v.at < 864e5); if (found.length) seat = found.sort((a, b) => a.s - b.s)[0].s; }
    code = c;
    if (seat == null) { me = 1; return joinForm(); }
    me = seat; saved = store(localStorage, key()); token = saved?.token || tab?.token || newCode() + newCode(); T = saved?.state || null;
    if (!T && me === 0) return void (code = '');
    if (!T) return joinForm();
    connect(); if (live()) enter(); else { waiting(); }
  }

  // ---- entering and drawing the match
  function enter() { seat(); if (P().length < 2) S.players[1].ball.userData.b = null; $('#start').hidden = true; document.activeElement?.blur(); endT = 0; doneT = P()[me].done ? 3 : 0; panelKey = viewKey = ''; shown = [null, null]; P().forEach((q, p) => { fxSeen[p] = q.fx[0]; }); refresh(); }
  function loadHole(n) { const k = T.course.join() + ':' + n; if (k === holeKey) return; holeKey = k; hole = G.makeHole(T.course[n]); hole.flag = n + 1; S.setHole(hole); bakeMap(); wasFly = [false, false]; grassKey = ['', '']; shown = [null, null]; }
  const atTee = p => { const x = p ? 1.4 : -1.4; return { x, f: 0, y: hole.groundY(x, 0), vx: 0, vf: 0, vy: 0, mode: 'rest', gone: T.holeNo < 0 }; };

  function refresh() {
    if (!live()) return;
    seat(); loadHole(Math.max(0, T.holeNo));
    P().forEach((q, p) => { S.players[p].setBallLook !== JSON.stringify(q.look) && (S.players[p].setBall(q.look), S.players[p].setBallLook = JSON.stringify(q.look)); if (q.fx[0] > fxSeen[p]) { fxSeen[p] = q.fx[0]; if (p === viewP()) snd[q.fx[1]]?.(); } });
    const final = T.phase === 'final'; halves.hidden = final; $('#final').hidden = !final; $('#start').hidden = true;
    const other = P()[1 - me]?.name;
    $('#where').textContent = !local() && link !== 'open' ? `Waiting for ${other} to reconnect` : final ? 'Three holes played' : T.phase === 'shop' ? (T.holeNo < 0 ? 'Spend your gold before hole 1' : 'Between holes') : `${!local() && P()[me].done ? (P()[1 - me].done ? 'Both in. ' : "You're in. Watching " + other + '. ') : ''}Hole ${T.holeNo + 1} of ${G.ROUND}: ${hole.name}, ${hole.year}. Par ${hole.par}, ${hole.length} yards`;
    if (final) return showFinal();
    const p = viewP(), q = P()[p];
    const vk = p + ':' + holeKey + ':' + T.phase; if (vk !== viewKey) { viewKey = vk; P().forEach((r, i) => shown[i] = r.ball && T.phase === 'play' ? { ...r.ball } : atTee(i)); layoutNow(); P().forEach((_, i) => snapCam(i)); }
    ui.root.className = 'half' + (p ? ' b' : ''); ui.root.setAttribute('aria-label', q.name);
    paintPanel(); paintPeek(); hud();
  }

  // The other player: a live view, how far along they are, and which letters they have found (not what they are).
  function paintPeek() {
    const on = peeking(); if (ui.peek.hidden === on) { ui.peek.hidden = !on; layoutNow(); } if (!on) { ui.toast.style.top = ''; return; }
    const q = P()[1 - me], b = shown[1 - me], left = q.done ? 'holed out' : b && hole ? distText(D(b)) + ' left' : '';
    const doing = q.done ? (q.holed ? 'In the cup' : 'Picked up') : { start: 'Getting ready', ask: 'Solving a word', told: q.hits ? 'Solved it' : 'Waiting for a new word', aim: 'Aiming', fly: 'Ball in the air', land: 'Ball landed' }[q.phase] || '';
    ui.peek.classList.toggle('b', me === 0); ui.pname.textContent = `${q.name}: ${doing}`; ui.pstat.textContent = `${num(q.strokes)} ${q.strokes === 1 ? 'stroke' : 'strokes'}, ${left}`;
    const w = q.phase === 'ask' || q.phase === 'told' ? word(q) : null, html = w ? [...w.a].map(c => `<i class="${q.used.includes(c) ? 'got' : ''}"></i>`).join('') : ''; if (ui.pblanks.innerHTML !== html) ui.pblanks.innerHTML = html;
    ui.toast.style.top = ui.peek.offsetTop + ui.peek.offsetHeight + 8 + 'px';
  }

  function paintPanel() {
    const p = viewP(), q = P()[p], L = ui.low, own = p === me;
    const toast = T.phase === 'play' && q.say[0] ? esc(q.say[0]) + (q.say[1] ? `<small>${esc(q.say[1])}</small>` : '') : '';
    if (ui.toast.innerHTML !== toast) ui.toast.innerHTML = toast;
    if (T.phase === 'shop') return paintShop();
    const k = [p, own, q.name, q.phase, q.word?.lv, q.word?.i, q.cheats, q.usedCheat].join();
    if (k !== panelKey) {
      panelKey = k;
      const watch = own ? '' : `<p class="watch">Watching ${esc(q.name)}</p>`;
      if (q.phase === 'pass') {
        L.className = 'low sheet card'; L.innerHTML = `<h3>${esc(q.name)}'s turn</h3><p>Pass the keyboard to ${esc(q.name)}. The first word shows after you start.</p><div class="shop"><button type="button" class="ready" data-go>Start${hasMouse ? ' (Enter)' : ''}</button></div>`;
      } else if (q.phase === 'ask' || q.phase === 'told') {
        const w = word(q);
        L.className = 'low sheet ask'; L.innerHTML = `${watch}<p>${esc(w.q)}</p><p class="clue" hidden></p><div class="row"><div class="blanks" aria-label="Answer, ${w.a.length} letters">${[...w.a].map(() => '<i></i>').join('')}</div><div class="pips" role="img">${'<i></i>'.repeat(M.WRONG_MAX)}</div></div>` +
          (q.phase === 'ask' ? `<div class="letters">${LETTERS.map(l => `<button type="button" data-l="${l}">${l}</button>`).join('')}<button type="button" class="hint" data-hint></button></div>`
            : `<div class="why"><p>${esc(w.why)}</p>${own ? `<button type="button" data-next ${q.hits || local() ? '' : 'disabled'}>${q.hits ? (q.hits === 2 ? 'Take your first hit' : 'Take your hit') : local() ? (q.strokes >= G.CAP ? 'Pick up your ball' : 'Next word') : ''}</button>` : ''}</div>`);
      } else if (q.phase === 'aim') {
        L.className = 'low aim'; L.innerHTML = `<div><b></b><span></span></div>${own && q.cheats > 0 && !q.usedCheat ? `<button type="button" data-cheat>Cheat: drop by the hole${hasMouse ? ' (2)' : ''}</button>` : ''}`;
      } else { L.className = 'low'; L.innerHTML = ''; }
    }
    if (q.phase === 'ask' || q.phase === 'told') paintAsk(q, own); else if (q.phase === 'aim') paintAim(q, own);
    const nb = L.querySelector('[data-next]'); if (nb && !q.hits && !local()) nb.textContent = 'New word in ' + num(q.wait);
  }
  function paintAsk(q, own) {
    const L = ui.low, w = word(q), reveal = q.phase === 'told' && ![...w.a].every(c => q.used.includes(c));
    [...L.querySelectorAll('.blanks i')].forEach((e, i) => { const c = w.a[i], on = q.used.includes(c); e.textContent = on || reveal ? c : ''; e.className = !on && reveal ? 'miss' : ''; });
    const pips = L.querySelector('.pips');[...pips.children].forEach((e, i) => e.className = i < q.wrong ? 'x' : ''); pips.setAttribute('aria-label', `${M.WRONG_MAX - q.wrong} wrong letters left`);
    const hb = L.querySelector('.hint'); if (hb) { hb.textContent = ['Get a clue', 'Get a letter', 'No hints'][q.hints]; hb.disabled = !own || q.hints >= M.HINTS || (q.hints > 0 && missing(q).length < 2); }
    const cl = L.querySelector('.clue'); if (q.hints) { cl.hidden = false; cl.textContent = 'Clue: ' + w.clue; }
    [...L.querySelectorAll('[data-l]')].forEach((b, i) => { const u = q.used.includes(LETTERS[i]); b.disabled = u || !own; b.className = u ? (w.a.includes(LETTERS[i]) ? 'ok' : 'no') : ''; });
  }
  function paintAim(q, own) {
    const L = ui.low, on = q.power > .03, d = q.power * q.club.max;
    L.querySelector('b').textContent = on ? (q.putt ? 'Rolls ' + Math.round(d * 3) + ' ft' : 'Lands at ' + Math.round(d) + ' yd') : own ? (hasMouse ? 'Hold Space, or drag back' : 'Drag back, let go to hit') : q.name + ' is aiming';
    L.querySelector('span').textContent = on ? (q.putt ? 'On flat ground. Slopes will bend it.' : 'It lands inside the circle, then rolls on.') : !own ? '' : hasMouse ? 'Left and right arrows turn. Let go to hit.' : 'Pull left to go right, like a slingshot';
  }
  function paintShop() {
    const q = P()[me], L = ui.low, nx = G.HOLES[T.course[T.holeNo + 1]], other = P()[1 - me];
    const k = ['shop', me, q.name, T.holeNo, q.gold, q.tier, q.cheats, q.ready, other?.ready, shopCur].join(); if (k === panelKey) return; panelKey = k; L.className = 'low sheet card';
    L.innerHTML = `<div>${!q.last ? `<h3>${T.mode === 'duo' ? esc(q.name) + "'s pro shop" : 'Pro shop'}</h3><p>You start with ${G.PURSE} gold. Today: ${T.course.map(i => G.HOLES[i].name).join(', ')}.</p>` : `<h3>${T.mode === 'duo' ? esc(q.name) + ': ' : ''}${esc(q.last.name)}</h3><p>${num(q.last.strokes)} ${q.last.strokes === 1 ? 'stroke' : 'strokes'}. Plus ${num(q.last.pay)} gold${q.last.extra ? ` and ${num(q.last.extra)} for fewer strokes` : ''}.</p>`}</div><div class="shop">${M.items(T, me).map((i, n) => `<button type="button" data-buy="${i.id}" class="${hasMouse && shopCur === n ? 'cur' : ''}" ${i.off || q.gold < i.cost || q.ready ? 'disabled' : ''}>${i.name}<small>${i.note}</small><em>${i.off ? i.own : i.cost + ' gold'}</em></button>`).join('')}<button type="button" data-buy="go" class="ready ${hasMouse && shopCur === 3 ? 'cur' : ''}" ${q.ready ? 'disabled' : ''}>${q.ready ? 'Waiting for ' + esc(other?.name) : 'Ready for ' + esc(nx.name)}</button></div><p>${M.trailing(T, me) ? '25% off for you, since you have taken more strokes. ' : ''}${!local() && other.ready && !q.ready ? esc(other.name) + ' is ready. ' : ''}${other ? 'Gold you spend no longer counts toward winning.' : ''}</p>`;
  }

  // ---- the question
  const missing = q => [...new Set(word(q).a)].filter(c => !q.used.includes(c)), hintLetter = q => { const m = missing(q); return m[Math.random() * m.length | 0]; };
  function ask(p) {
    const q = P()[p];
    Object.assign(q, { phase: 'ask', word: M.drawWord(q, q.level, { h: banks[q.level].h.length, g: banks[q.level].g.length }), used: [], wrong: 0, hints: 0, power: 0 });
    if (q.streak >= 2) { q.used.push(hintLetter(q)); say(p, 'One letter free', 'This word starts with some help.'); } else say(p, q.streak ? 'Try another word' : '');
    changed(p);
  }
  function hint(p) { const q = P()[p]; if (!mine() || q.phase !== 'ask' || q.hints >= M.HINTS || (q.hints && missing(q).length < 2)) return; if (q.hints++) q.used.push(hintLetter(q)); fx(p, 'good'); changed(p, true); refresh(); }
  function told(p, ok) { // the answer and a one-line explanation
    const q = P()[p]; q.phase = 'told'; q.timer = .45; q.hits = ok ? (q.hints ? 1 : 2) : 0; q.streak = ok ? 0 : q.streak + 1; if (!ok) { q.missed.push(q.word); if (local()) q.strokes++; else { q.wait = M.MISS_WAIT; q.until = Date.now() + M.MISS_WAIT * 1000; } }
    say(p, ok ? (q.hits === 2 ? 'Two hits' : 'One hit') : 'Not this time', ok ? (q.hits === 2 ? 'Solved with no hints' : 'Solved with a hint') : local() ? 'One penalty stroke.' : 'No stroke added. A new word is coming.');
  }
  function next() {
    const p = me, q = P()[p]; if (!mine() || q.phase !== 'told' || q.timer > 0 || (!q.hits && !local())) return;
    if (q.hits) { aimSetup(p); aim(p); } else if (q.strokes >= G.CAP) finish(p, false); else ask(p); changed(p, true); refresh();
  }
  function go() { const q = P()[me]; if (!mine() || q.phase !== 'pass') return; q.phase = 'start'; changed(me, true); refresh(); }
  function guess(l) {
    const p = me, q = P()[p]; if (!mine() || q.phase !== 'ask' || q.used.includes(l)) return; q.used.push(l);
    if (word(q).a.includes(l)) { fx(p, 'good'); if ([...word(q).a].every(c => q.used.includes(c))) told(p, true); }
    else { q.wrong++; fx(p, 'bad'); if (q.wrong >= M.WRONG_MAX) told(p, false); }
    changed(p, true); refresh();
  }

  // ---- aiming
  const D = b => Math.hypot(hole.pin.x - b.x, hole.pin.f - b.f);
  const distText = d => d < 20 ? Math.round(d * 3) + ' ft' : Math.round(d) + ' yd';
  function aimSetup(p) {
    const q = P()[p], b = q.ball, su = hole.surface(b.x, b.f), d = D(b); q.putt = su === 'green' || (d < 5 && su === 'fairway');
    q.club = q.putt ? { name: 'Putter', max: Math.max(6, d * 1.9 + 2) } : G.pickClub(d, su); q.lie = su;
    const a = q.putt ? [hole.pin.x, hole.pin.f] : G.aimPoint(b, hole, q.club); q.heading = Math.atan2(a[0] - b.x, a[1] - b.f);
  }
  function aim(p) {
    const q = P()[p]; q.phase = 'aim'; q.power = 0; q.charge = 0;
    const lie = { tee: 'on the tee', green: 'on the green', fairway: 'on the fairway', rough: 'in the rough', bunker: 'in the sand', water: '' }[q.lie];
    say(p, q.putt ? 'Putt' : q.club.name, `${distText(D(q.ball))} to go, ${lie}`);
  }
  function shoot() {
    const p = me, q = P()[p]; if (!mine() || q.phase !== 'aim') return; if (q.power <= .03) { q.power = 0; changed(p); return refresh(); }
    q.strokes++; q.hits--; q.phase = 'fly'; q.dir = q.heading; q.still = 0; q.acc = 0; say(p, '');
    const d = Math.max(.3, q.power * q.club.max); if (q.putt) { G.hitPutt(q.ball, q.heading, d, q.tier); fx(p, 'putt'); } else { G.hitFar(q.ball, q.heading, d, q.club.angle, q.tier); fx(p, 'hit'); }
    changed(p, true); refresh();
  }
  function cheat() {
    const p = me, q = P()[p]; if (!mine() || q.phase !== 'aim' || q.cheats < 1 || q.usedCheat) return;
    q.cheats--; q.usedCheat = true; q.strokes++; q.hits--; G.dropBeside(q.ball, hole); q.phase = 'land'; q.timer = 1.6; fx(p, 'buy'); say(p, 'Nobody saw that', 'Dropped by the hole. Counts as one stroke.'); changed(p, true); refresh();
  }
  function landed(p, e) {
    const q = P()[p]; q.phase = 'land'; q.timer = 1.6;
    if (e === 'cup') { fx(p, 'cup'); return finish(p, true); }
    if (e === 'splash') { fx(p, 'splash'); q.strokes++; q.timer = 2.4; say(p, 'In the water', 'One penalty stroke. Dropped on the bank.'); }
    else if (e === 'out') { q.timer = 2.2; say(p, 'Out of bounds', 'Play again from the same spot.'); }
    else { const s = hole.surface(q.ball.x, q.ball.f); say(p, { green: 'On the green', fairway: 'On the fairway', rough: 'In the rough', bunker: 'In the sand', tee: 'Still on the tee', water: '' }[s], distText(D(q.ball)) + ' to go'); }
  }
  function finish(p, holed) {
    M.finish(T, p, holed, hole.par); const q = P()[p]; doneT = 0;
    say(p, q.last.name, `${q.strokes} strokes, plus ${q.last.pay} gold`.replace(/^1 strokes/, '1 stroke'));
  }

  function buy(id) {
    if (!live() || (T.phase !== 'shop' && T.phase !== 'final')) return; const q = P()[me]; if (q.ready) return;
    if (id === 'go' && local()) {
      if (T.phase === 'final') M.openShop(T); else if (M.ready(T, me)) { loadHole(T.holeNo + 1); M.startHole(T, hole); }
      shopCur = 3; changed(undefined, true);
    }
    else if (id === 'go') { q.ready = true; changed(me, true); creatorMoves(); }
    else if (M.buy(T, me, id)) { fx(me, 'buy'); changed(undefined, true); } else return snd.bad();
    refresh();
  }
  const overPar = n => n === 0 ? 'Even par' : n > 0 ? n + ' over par' : -n + ' under par';
  // One player: this round against par, and the best one saved in this browser for that question level.
  function showSolo() {
    const q = P()[0], score = M.toPar(T, 0);
    if (!T.record) { const all = store(localStorage, 'hl2-best') || {}, before = all[q.level] ?? null; T.record = { before }; if (before === null || score < before) { all[q.level] = score; store(localStorage, 'hl2-best', all); } changed(undefined, true); }
    const before = T.record.before; $('#won').textContent = overPar(score); $('#how').textContent = before === null ? `Your first ${q.level} round here. This is the score to beat.` : score < before ? `New best. The old one was ${overPar(before).toLowerCase()}.` : `Your best ${q.level} round is ${overPar(before).toLowerCase()}.`;
  }
  function showFinal() {
    const solo = P().length < 2, [a, b = a] = P(), ta = M.total(a), tb = M.total(b), w = a.gold !== b.gold ? (a.gold > b.gold ? 0 : 1) : ta !== tb ? (ta < tb ? 0 : 1) : -1;
    const k = ['final', a.name, a.gold, b.gold, a.ready, b.ready].join(); if (k === panelKey) return; panelKey = k;
    if (solo) showSolo(); else {
    $('#won').textContent = w < 0 ? 'A dead heat' : P()[w].name + ' wins'; $('#how').textContent = w < 0 ? 'Same gold, same strokes.' : a.gold === b.gold ? 'Gold was level, so fewer strokes decided it.' : `Ahead by ${Math.abs(a.gold - b.gold)} gold.`; }
    $('#sums').innerHTML = P().map((q, p) => `<div class="${p ? 'b' : ''}"><b>${esc(q.name)}</b><span class="num">${num(q.gold)} gold</span>${M.total(q)} strokes</div>`).join('');
    const holes = T.course.map(i => G.HOLES[i]), par = holes.reduce((s, h) => s + h.par, 0);
    $('#table').innerHTML = `<tr><th scope="col">Hole</th>${holes.map(h => `<th scope="col">${h.name}</th>`).join('')}<th scope="col">Total</th></tr><tr><th scope="row">Par</th>${holes.map(h => `<td>${h.par}</td>`).join('')}<td>${par}</td></tr>` + P().map((q, p) => `<tr><th scope="row">${esc(q.name)}</th>${q.card.map((c, i) => `<td class="${c.s < holes[i].par ? 'u' : ''}">${num(c.s)}</td>`).join('')}<td><b>${M.total(q)}</b></td></tr>`).join('');
    const m = [...new Map(P().flatMap(q => q.missed).map(x => banks[x.lv]?.[x.t]?.[x.i]).filter(Boolean).map(x => [x.a, x])).values()]; $('#words').innerHTML = m.length ? `<h2>Words to learn</h2><ul>${m.map(q => `<li><b>${q.a}</b>: ${esc(q.q)} ${esc(q.why)}</li>`).join('')}</ul>` : '<h2>Nobody missed a word</h2>';
    const waiting = !local() && P()[me].ready; $('#again').disabled = waiting; $('#again').textContent = waiting ? 'Waiting for ' + P()[1 - me].name : 'Play again';
  }

  // ---- heads-up display and hole map
  function hud() { const p = viewP(), q = P()[p], o = P()[1 - p]; ui.who.textContent = q.name; ui.gold.textContent = num(q.gold); ui.st.textContent = num(q.strokes); ui.dist.parentNode.hidden = T.phase !== 'play'; ui.them.textContent = o ? `${o.name}: ${num(o.gold)} gold, ${num(o.strokes)} strokes` : ''; ui.them.hidden = !o || peeking(); if (hole && shown[p]) ui.dist.textContent = q.done ? 'in' : distText(D(shown[p])); }
  let base = null; const MW = 78;
  function bakeMap() {
    const c = hole.core, x0 = c.x0 + 22, x1 = c.x1 - 22, f0 = -18, f1 = c.f1 - 28, w = MW * 2, h = Math.round(Math.min(2.6, (f1 - f0) / (x1 - x0)) * w); base = document.createElement('canvas'); base.width = w; base.height = h; const g = base.getContext('2d'), im = g.createImageData(w, h), col = { rough: [62, 98, 48], fairway: [112, 160, 74], green: [166, 212, 116], tee: [166, 212, 116], bunker: [226, 206, 158], water: [58, 112, 150] };
    base.k = (f1 - f0) / h; base.x0 = (x0 + x1) / 2 - w / 2 * base.k; base.f1 = f1; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = col[hole.surface(base.x0 + i * base.k, f1 - j * base.k)] || col.rough; im.data.set([...k, 255], (j * w + i) * 4); } g.putImageData(im, 0, 0);
    g.fillStyle = '#2c4a26'; for (const t of hole.trees) { g.beginPath(); g.arc((t.x - base.x0) / base.k, (f1 - t.f) / base.k, 2.2 / base.k * 1.3, 0, 7); g.fill(); }
    ui.map.width = w; ui.map.height = h;
  }
  function drawMap(p) {
    const g = ui.map.getContext('2d'), q = P()[p], me_ = shown[p] || q.ball, X = x => (x - base.x0) / base.k, Y = f => (base.f1 - f) / base.k; g.drawImage(base, 0, 0);
    g.strokeStyle = '#fff'; g.fillStyle = '#c3261c'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(hole.pin.x), Y(hole.pin.f)); g.lineTo(X(hole.pin.x), Y(hole.pin.f) - 20); g.stroke(); g.beginPath(); g.moveTo(X(hole.pin.x), Y(hole.pin.f) - 22); g.lineTo(X(hole.pin.x) + 14, Y(hole.pin.f) - 16); g.lineTo(X(hole.pin.x), Y(hole.pin.f) - 10); g.fill();
    if (q.phase === 'aim' && !q.putt) { const d = q.power > .03 ? q.power * q.club.max : Math.min(q.club.max, D(me_)) * .5, x = me_.x + Math.sin(q.heading) * d, f = me_.f + Math.cos(q.heading) * d; g.lineWidth = 2; g.beginPath(); g.moveTo(X(me_.x), Y(me_.f)); g.lineTo(X(x), Y(f)); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(X(x), Y(f), Math.max(3, d * G.BALLS[q.tier].spread / base.k), 0, 7); g.stroke(); }
    for (const o of [1 - p, p]) { if (!P()[o]) continue; const b = shown[o], k = P()[o].look, r = o === p ? 6 : 4.5; if (!b || b.gone) continue; for (const [c, s] of [['#10301f', r + 3.5], [k.stripe || (Balls.light(k.main) ? '#10301f' : '#fff'), r + 2], [k.main, r]]) { g.fillStyle = c; g.beginPath(); g.arc(X(b.x), Y(b.f), s, 0, 7); g.fill(); } }
  }

  // ---- camera
  function camFor(p) {
    const q = P()[p], b = shown[p], d = D(b);
    if (q.phase === 'fly' && !q.putt) { const s = Math.sin(q.dir), c = Math.cos(q.dir), near = Math.min(1, d / 40), k = 6 + 5 * near; return { pos: [b.x - s * k, b.y + 2.6 + 2.6 * near, b.f - c * k], look: [b.x + s * 6, b.y - .2, b.f + c * 6], k: 5 }; }
    if (q.phase === 'done' || q.phase === 'shop') { const a = time * (calm ? 0 : .12) + p * 1.6, y = hole.groundY(hole.pin.x, hole.pin.f); return { pos: [hole.pin.x + Math.sin(a) * 13, y + 5, hole.pin.f - Math.cos(a) * 13], look: [hole.pin.x, y + .8, hole.pin.f], k: 1.6 }; }
    const h = q.heading ?? 0, s = Math.sin(h), c = Math.cos(h);
    if (q.putt) { const back = 1.9 + d * .22; return { pos: [b.x - s * back, b.y + .85 + d * .13, b.f - c * back], look: [b.x + s * d * .55, b.y, b.f + c * d * .55], k: 4 }; }
    const reach = q.phase === 'aim' ? q.power * q.club.max : 0, up = reach / 240; const back = 5.2 + up * 16, L = q.phase === 'aim' ? Math.min(26, Math.max(12, d * .6)) : Math.max(14, Math.min(60, d * .6));
    return { pos: [b.x - s * back, b.y + 2 + up * 11, b.f - c * back], look: [b.x + s * (L + reach * .25), b.y + .8, b.f + c * (L + reach * .25)], k: 4 };
  }
  function snapCam(p) { const c = camFor(p); S.moveCam(p, c.pos, c.look, 1); }

  // ---- loop
  function run(dt) { // this computer's own player
    const p = me, q = P()[p], b = q.ball;
    if (q.phase === 'start') { ask(p); changed(p, true); return refresh(); }
    if (q.phase === 'told') {
      if (q.hits || local()) q.timer -= dt;
      else { const left = Math.ceil((q.until - Date.now()) / 1000); if (left <= 0) { ask(p); changed(p, true); refresh(); } else if (left !== q.wait) { q.wait = left; changed(p, true); refresh(); } }
    } else if (q.phase === 'land') {
      if ((q.timer -= dt) > 0) return;
      if (q.strokes >= G.CAP) finish(p, false); else if (q.hits > 0) { aimSetup(p); aim(p); } else ask(p);
      changed(p, true); return refresh();
    } else if (q.phase === 'aim') {
      const t = (held.right ? 1 : 0) - (held.left ? 1 : 0); if (t) { q.turnRate = Math.min(1, (q.turnRate || .15) + dt * 1.2); q.heading += t * dt * (q.putt ? .16 : .5) * q.turnRate; changed(p); paintPanel(); } else q.turnRate = 0;
      if (held.go) { q.charge += dt * (q.putt ? .42 : .5); const c = q.charge % 2; q.power = c > 1 ? 2 - c : c; changed(p); paintPanel(); }
    } else if (q.phase === 'fly') {
      b.hit ||= new Set();
      q.acc += Math.min(dt, .1) * (q.putt ? 1 : SPEED); let e = null; const h = 1 / 120;
      while (q.acc > h && b.mode !== 'rest') { q.acc -= h; e = G.step(b, hole, h); if (e === 'bounce') { if (b.t > .1) fx(p, 'land'); } else if (e === 'tree') { fx(p, 'tree'); say(p, 'Hit a tree'); } else if (e) break; }
      changed(p); if ((e && e !== 'bounce' && e !== 'tree') || b.mode === 'rest') { landed(p, e); changed(p, true); refresh(); } else { paintPanel(); hud(); }
    }
  }
  function tick(dt) {
    time += dt;
    if (!live() || T.phase === 'final') { const a = calm ? .4 : .4 + Math.sin(time * .06) * .5, x = hole.pin.x, f = hole.pin.f - 62; S.moveCam(0, [x + Math.sin(a) * 58, 15, f - Math.cos(a) * 40], [x, 1, f + 42], 1); return; }
    if (mine()) {
      run(dt);
      if (P()[me].done && (doneT += dt) > 2.2 && viewKey !== viewP() + ':' + holeKey + ':' + T.phase) refresh();
      // the result stays up for a moment, then the next player (same computer) or the shop
      if (local() ? P()[me].done && (endT += dt) > 2.8 : me === 0 && M.holeDone(T) && (endT += dt) > 2.5) {
        endT = 0; doneT = 0; if (!local() || !M.nextUp(T)) M.endHole(T); changed(undefined, true); refresh();
      }
    } else endT = 0;
    P().forEach((q, p) => {
      const to = T.phase === 'play' && q.ball ? q.ball : atTee(p), was = shown[p];
      // the other player's ball glides toward the positions received; jumps (drops, new hole) are not glided
      if (!was || p === me || T.phase !== 'play' || Math.hypot(to.x - was.x, to.f - was.f) > 25) shown[p] = { ...to };
      else { const k = 1 - Math.exp(-18 * dt); shown[p] = { ...to, x: was.x + (to.x - was.x) * k, f: was.f + (to.f - was.f) * k, y: was.y + (to.y - was.y) * k }; }
      const b = shown[p], fly = T.phase === 'play' && q.phase === 'fly';
      if (fly && !wasFly[p]) { S.trailStart(p); q.trailT = 0; }
      wasFly[p] = fly;
      if (fly && !q.putt && (q.trailT = (q.trailT || 0) - dt) < 0) { q.trailT = .035; S.trailAdd(p, b); }
      if (T.phase === 'play' && q.phase === 'aim') {
        const d = q.power > .03, dist = d ? q.power * q.club.max : q.putt ? Math.min(D(b), q.club.max) : Math.min(q.club.max, D(b)) * .5;
        S.aimMarks(p, b, { putt: q.putt, heading: q.heading, dist: Math.max(.3, dist), spread: q.putt ? .13 : dist * G.BALLS[q.tier].spread });
        const g = holeKey + b.x.toFixed(1) + b.f.toFixed(1); if (grassKey[p] !== g) { grassKey[p] = g; S.grassAt(p, b); }
      } else S.aimMarks(p, null);
      S.placeBall(p, b, dt); const c = camFor(p); S.moveCam(p, c.pos, c.look, 1 - Math.exp(-c.k * dt));
    });
    if (peeking()) paintPeek();
    if (T.phase === 'play' && viewP() !== me) hud();
    if (dirty && performance.now() - sentAt > SEND_EVERY) flush();
  }
  function draw() {
    if (!live() || T.phase === 'final') { const r = stage.getBoundingClientRect(); return S.draw([{ p: 0, x: 0, y: 0, w: r.width, h: r.height }], time); }
    const r = stage.getBoundingClientRect();
    for (const v of layout) { const low = ui.low, sheet = low.classList.contains('sheet'), mr = low.getBoundingClientRect(), hide = sheet && mr.top - r.top < (ui.mapEnd || 0) + 6 && mr.right > r.right - (ui.mapW || 0) - 8; if (ui.map.hidden !== hide) ui.map.hidden = hide; const want = sheet ? Math.min(low.offsetHeight, v.h * .75) * .5 : 0; v.lift = v.lift == null ? want : v.lift + (want - v.lift) * .12; }
    const p = viewP(); layout.forEach(v => v.p = p); const views = [...layout];
    if (peeking() && !ui.peek.hidden) { const f = ui.frame.getBoundingClientRect(); views.push({ p: 1 - me, x: f.left - r.left, y: f.top - r.top, w: f.width, h: f.height }); }
    S.draw(views, time); if (T.phase === 'play') drawMap(p);
  }
  function layoutNow() {
    const r = stage.getBoundingClientRect(); if (!r.width) return; S.resize(r.width, r.height, pr);
    layout = [{ p: live() ? viewP() : 0, x: 0, y: 0, w: r.width, h: r.height }];
    if (live()) ui.peek.style.top = ui.root.querySelector('.hud').offsetHeight + 8 + 'px';
    if (base && !halves.hidden) { const top = ui.root.querySelector('.hud').offsetHeight + 8, mh = Math.max(70, Math.min(ui.root.clientHeight * .42, base.height)); ui.map.style.top = top + 'px'; ui.mapEnd = top + mh; ui.mapW = mh * base.width / base.height; ui.map.style.height = mh + 'px'; ui.map.style.width = ui.mapW + 'px'; }
  }
  let last = 0, slow = 0;
  function frame(t) {
    requestAnimationFrame(frame); if (!running) return; const dt = Math.min(.1, (t - last) / 1000 || .016); last = t; tick(dt); draw();
    if (dt > .034 && dt < .1) slow++; else slow = Math.max(0, slow - .5); if (slow > 45 && pr > .8) { pr = Math.max(.8, pr * .78); slow = 0; layoutNow(); } // fewer pixels if the device is struggling
  }

  // ---- controls
  halves.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; wake(); b.blur(); const d = b.dataset; if (d.l) guess(d.l); else if ('hint' in d) hint(me); else if (d.buy) buy(d.buy); else if ('next' in d) next(); else if ('go' in d) go(); else if ('cheat' in d) cheat(); });
  let drag = null;
  canvas.addEventListener('pointerdown', e => { if (!mine() || P()[me].phase !== 'aim' || drag) return; wake(); e.preventDefault(); canvas.setPointerCapture(e.pointerId); const r = canvas.getBoundingClientRect(); drag = { id: e.pointerId, x: e.clientX, y: e.clientY, h: P()[me].heading, len: Math.max(110, Math.min(260, r.height * .42)), w: r.width }; });
  canvas.addEventListener('pointermove', e => { if (drag?.id !== e.pointerId || !mine()) return; const q = P()[me]; if (q.phase !== 'aim') return; q.power = G.clamp((e.clientY - drag.y) / drag.len, 0, 1); q.heading = drag.h - (e.clientX - drag.x) / drag.w * (q.putt ? .7 : 1.3); changed(me); paintPanel(); });
  canvas.addEventListener('pointerup', e => { if (drag?.id !== e.pointerId) return; drag = null; shoot(); });
  canvas.addEventListener('pointercancel', e => { if (drag?.id !== e.pointerId) return; drag = null; if (mine() && P()[me].phase === 'aim') { P()[me].power = 0; changed(me); paintPanel(); } });
  const ARROW = { ArrowLeft: 'left', ArrowRight: 'right' };
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || !live() || T.phase === 'final' || e.target.closest?.('input')) return;
    if ((e.key === 'Enter' || e.key === ' ') && e.target.closest?.('#bar button')) return;
    const letter = /^[a-z]$/i.test(e.key) ? e.key.toUpperCase() : null, q = P()[me];
    if (e.key === 'Enter' || e.key === ' ' || e.key.startsWith('Arrow')) e.preventDefault();
    wake();
    if (T.phase === 'shop') { if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { shopCur = G.clamp(shopCur + (e.key === 'ArrowUp' ? -1 : 1), 0, 3); refresh(); } else if (e.key === 'Enter' && !e.repeat) buy(['t1', 't2', 'ch', 'go'][shopCur]); return; }
    if (!mine() || e.repeat) return;
    if (q.phase === 'pass') { if (e.key === 'Enter') go(); return; }
    if (q.phase === 'ask') { if (letter) guess(letter); else if (e.key === '1') hint(me); }
    else if (q.phase === 'told') { if (e.key === 'Enter') next(); }
    else if (q.phase === 'aim') { if (e.key === '2') cheat(); else if (ARROW[e.key]) held[ARROW[e.key]] = true; else if (e.key === ' ') { q.charge = 0; held.go = true; } }
  });
  addEventListener('keyup', e => { if (ARROW[e.key]) held[ARROW[e.key]] = false; if (e.key === ' ' && held.go) { held.go = false; e.preventDefault(); shoot(); } });
  addEventListener('blur', () => { const charging = held.go; for (const k in held) held[k] = false; if (charging && mine() && P()[me].phase === 'aim') { P()[me].power = 0; changed(me); paintPanel(); } });
  addEventListener('pagehide', () => { dirty = true; flush(); Net.stop(); });
  addEventListener('pageshow', e => { if (e.persisted && code) connect(); });
  $('#mute').onclick = e => { muted = !muted; e.target.textContent = muted ? 'Sound off' : 'Sound on'; e.target.setAttribute('aria-pressed', muted); e.target.blur(); };
  $('#leave').onclick = () => { if (!live() || T.phase === 'final' || confirm('Leave this game?')) leave(); };
  $('#copy').onclick = async () => { try { await navigator.clipboard.writeText($('#link').value); $('#copy').textContent = 'Copied'; } catch { $('#link').select(); } };
  $('#setup').onsubmit = e => {
    e.preventDefault(); if (!S) return; wake(); note('');
    if (mode() !== 'online') return playHere(mode());
    try { localStorage.removeItem('hl2-local'); } catch { } // a new online game replaces a saved one-computer game
    const typed = cleanCode($('#code').value);
    if (!$('#codebox').hidden && !typed) { code = newCode(); return create(); }
    if (!$('#codebox').hidden) { if (typed.length < 5) return note('A game code has 5 letters.'); code = typed; me = 1; joinForm(); }
    $('#go').disabled = true; $('#go').textContent = 'Joining'; token = token || newCode() + newCode();
    if (Net.up()) sendJoin(); else connect();
  };
  $('#code').oninput = showMode; $('#modes').onchange = showMode;
  $('#again').onclick = () => buy('go');

  // ---- boot
  const boot = () => {
    const fail = m => { note(m); $('#go').textContent = 'Cannot start'; };
    if (typeof THREE === 'undefined') return fail('The 3D library did not load. Check the connection and reload.');
    if (typeof Peer === 'undefined') return fail('The connection library did not load. Check the connection and reload.');
    pr = Math.min(devicePixelRatio || 1, 1.75);
    try { S = makeScene(canvas); } catch (e) { console.error(e); return fail('This browser cannot show 3D graphics. Try a recent Chrome, Edge or Safari.'); }
    hole = G.makeHole(2); S.setHole(hole); new ResizeObserver(layoutNow).observe(stage); layoutNow(); $('#go').disabled = false; $('#go').textContent = 'Start a game';
    resume(); requestAnimationFrame(frame);
  };
  boot();
  window.golfDebug = { guess, next, go, shoot, cheat, buy, tick, get T() { return T; }, get me() { return me; }, get hole() { return hole; }, get link() { return link; }, mine: () => mine(), word: () => word(P()[me]).a, view: () => viewP(), edit: fn => { fn(T); changed(me, true); refresh(); }, pause: () => { running = false; }, start: () => { running = true; }, draw };
}
