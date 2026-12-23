/* Crazy Race — browser UI: setup, split-screen space tracks, scoop + pile, gate/shop menus, results. */
{
  const E = window.CREngine, Q = window.CRQuestions, T = window.CRSvg, SV = window.CR_SVGS;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  // Five keys per player. Right does nothing in a race (it scrolls menus).
  const KEYS = [
    { fwd: 'KeyW', back: 'KeyS', left: 'KeyA', right: 'KeyD', ok: 'KeyQ', L: { fwd: 'W', back: 'S', left: 'A', right: 'D', ok: 'Q' } },
    { fwd: 'ArrowUp', back: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', ok: 'Enter', L: { fwd: '↑', back: '↓', left: '←', right: '→', ok: 'Enter' } },
  ];
  // Shiny neon + metallic paints.
  const PALETTE = ['#ff2e63', '#ff6b35', '#ffc300', '#39ff14', '#00f5d4', '#00bbf9', '#9b5de5', '#f15bb5', '#d9dde6', '#30343f'];
  const GLOW_NAMES = { none: 'Off', '#00e5ff': 'Ice blue', '#ff3dbb': 'Hot pink', '#7dff3a': 'Lime', '#ffcc00': 'Gold', '#a25bff': 'Purple', '#ff2e2e': 'Red', '#ff8a00': 'Orange', '#2f6bff': 'Deep blue', '#3dffb0': 'Mint', '#ffffff': 'White', rainbow: 'Rainbow' };
  // See-through (glass) cart colors; the last one is plain clear glass.
  const CLEAR_PALETTE = ['#ff2e63', '#ff6b35', '#ffc300', '#39ff14', '#00f5d4', '#00bbf9', '#9b5de5', '#ffffff'];
  const glassSwatch = (c) => `background:linear-gradient(135deg,${c}99,${c}22 70%),repeating-conic-gradient(#ffffff26 0 25%,transparent 0 50%) 0 0/10px 10px;border-color:${c}`;
  const RAINBOW = 'linear-gradient(90deg,#ff2e2e,#ff8a00,#ffcc00,#7dff3a,#00e5ff,#2f6bff,#a25bff,#ff3dbb)';
  const R = E.RULES;
  const SHOP_LABELS = {
    turbo: `Turbo engine · ${R.turboCost} points · 2x speed ${R.turboDuration}s`,
    drill: `Drill · ${R.drillCost} points · drills your pile + all poop ${R.drillDuration}s`,
    close: 'Close',
  };
  const REASONS = {
    'no-points': 'Not enough points. Answer trivia at the gates!', 'empty-pile': 'Your scoop is empty: nothing to toss',
    'rival-finished': 'Rival already finished',
  };

  let setup = {
    track: 'short', seed: null,
    players: [{ name: 'Player 1', color: '#ff2e63', glow: 'none' }, { name: 'Player 2', color: '#00bbf9', glow: 'none' }],
  };
  let game = null, decks = [], soundOn = true, views = [];
  let fx = [], falling = {}, overShown = false, last = 0, clock = 0, menuKeys = ['', ''];

  /* ---------- images ---------- */
  const cache = new Map();
  function svgSrc(kind, color, clear) {
    let s = T.normalize(SV[kind], 512);
    if (kind === 'racer') s = T.recolorRacer(s, color, clear);
    return T.dataUrl(s);
  }
  function img(kind, color, clear) {
    const key = kind + (color || '') + (clear ? '|clear' : '');
    if (!cache.has(key)) { const im = new Image(); im.src = svgSrc(kind, color, clear); cache.set(key, im); }
    return cache.get(key);
  }

  /* ---------- sound ---------- */
  let actx = null;
  function beep(freq, dur, type, vol) {
    if (!soundOn) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type || 'square'; o.frequency.value = freq;
      g.gain.setValueAtTime(vol || 0.05, actx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
      o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime + dur);
    } catch (e) { /* audio not allowed */ }
  }

  /* ---------- setup screen ---------- */
  const keyLine = (L) => `<span><kbd>${L.fwd}</kbd> speed up</span><span><kbd>${L.left}</kbd> toss poop at rival</span><span><kbd>${L.back}</kbd> shop</span><span><kbd>${L.ok}</kbd> choose</span>`;
  function renderSetup() {
    $('setupCards').innerHTML = setup.players.map((p, i) => `<div class="card" style="border-color:${p.color}">
        <h3>Player ${i + 1}</h3>
        <label for="name${i}">Name</label>
        <input type="text" id="name${i}" data-p="${i}" maxlength="14" value="${esc(p.name)}">
        <label>Cart color</label>
        <div class="sw">${PALETTE.map((c) => `<button type="button" aria-label="${c}" aria-pressed="${c === p.color && !p.clear}" data-p="${i}" data-c="${c}" style="background:${c}"></button>`).join('')}
          <input type="color" id="color${i}" data-p="${i}" value="${p.color}" aria-label="Custom color"></div>
        <label>See-through colors</label>
        <div class="sw clear">${CLEAR_PALETTE.map((c) => `<button type="button" aria-label="see-through ${c}" aria-pressed="${c === p.color && !!p.clear}" data-p="${i}" data-c="${c}" data-clear="1" style="${glassSwatch(c)}"></button>`).join('')}</div>
        <label>Light under your cart</label>
        <div class="track glows">${Object.keys(GLOW_NAMES).map((g) => `<button type="button" data-p="${i}" data-g="${g}" aria-pressed="${g === (p.glow || 'none')}" style="${g === 'none' ? '' : 'background:' + (g === 'rainbow' ? RAINBOW : g) + ';color:#111'}">${GLOW_NAMES[g]}</button>`).join('')}</div>
        <div class="prev"><div class="carbox"><span class="uglow" id="ug${i}" style="${glowStyle(p.glow)}"></span><img id="pr${i}" alt="Cart preview" src="${svgSrc('racer', p.color, p.clear)}"></div></div>
        <div class="keys">${keyLine(KEYS[i].L)}</div>
      </div>`).join('');
    $('trackPick').innerHTML = Object.entries(R.tracks).map(([k, t]) =>
      `<button type="button" data-t="${k}" aria-pressed="${k === setup.track}">${t.label}</button>`).join('');
  }
  function setColor(i, c, clear) {
    setup.players[i].color = c;
    setup.players[i].clear = !!clear;
    document.querySelectorAll(`.sw button[data-p="${i}"]`).forEach((b) => b.setAttribute('aria-pressed', b.dataset.c === c && !!b.dataset.clear === !!clear));
    const inp = $('color' + i); if (inp && inp.value !== c) inp.value = c;
    $('pr' + i).src = svgSrc('racer', c, clear);
    $('pr' + i).closest('.card').style.borderColor = c;
    snap();
  }
  function glowStyle(g) {
    if (!g || g === 'none') return 'display:none';
    if (g === 'rainbow') return `background:${RAINBOW};box-shadow:0 0 18px 6px #ff3dbb;animation:huespin 2s linear infinite`;
    return `background:${g};box-shadow:0 0 18px 6px ${g}`;
  }
  function setGlow(i, g) {
    setup.players[i].glow = g;
    document.querySelectorAll(`.glows button[data-p="${i}"]`).forEach((b) => b.setAttribute('aria-pressed', b.dataset.g === g));
    $('ug' + i).style.cssText = glowStyle(g);
    snap();
  }
  $('setupCards').addEventListener('click', (e) => {
    const b = e.target.closest('.sw button'); if (b) setColor(+b.dataset.p, b.dataset.c, !!b.dataset.clear);
    const gb = e.target.closest('.glows button'); if (gb) setGlow(+gb.dataset.p, gb.dataset.g);
  });
  $('setupCards').addEventListener('input', (e) => {
    const t = e.target;
    if (t.type === 'color') setColor(+t.dataset.p, t.value);
    else if (t.type === 'text') { setup.players[+t.dataset.p].name = t.value; snap(); }
  });
  $('trackPick').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-t]'); if (!b) return;
    setup.track = b.dataset.t;
    $('trackPick').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    snap();
  });
  function snap() { window.claude?.hot?.snapshot?.(() => ({ setup })); }

  /* ---------- race start ---------- */
  function sideHTML(i) {
    const p = game.players[i], L = KEYS[i].L;
    return `<div class="side" id="side${i}" style="border-color:${p.color}">
      <div class="who"><span class="chip" id="chip${i}" style="background:${p.color}"></span><b>${esc(p.name)}</b><span class="tag">P${i + 1}</span></div>
      <div class="stats">
        <div><strong id="pts${i}">0</strong><small>points</small></div>
        <div><strong id="pile${i}">0</strong><small>poop pile</small></div>
        <div><strong id="spd${i}">100%</strong><small>speed</small></div>
        <div><strong id="dri${i}">–</strong><small>drill</small></div>
        <div><strong id="tur${i}">–</strong><small>turbo</small></div>
      </div>
      <div class="trivia" id="menu${i}" hidden></div>
      <div id="ctl${i}"><div class="legend">
        <span><kbd>${L.fwd}</kbd></span><span>hold to speed up</span>
        <span><kbd>${L.left}</kbd></span><span>toss 1 poop onto rival's pile (−${R.tossCost})</span>
        <span><kbd>${L.back}</kbd></span><span>shop: turbo, drill</span>
        <span><kbd>${L.ok}</kbd></span><span>choose answers</span>
      </div></div>
      <div class="toast" id="toast${i}" role="status"></div>
    </div>`;
  }

  function startRace() {
    const seed = setup.seed != null ? setup.seed : Math.floor(Math.random() * 1e9);
    decks = [0, 1].map((i) => Q.createDeck(E.mulberry32(seed + 101 * (i + 1))));
    game = E.createGame({
      track: setup.track, seed,
      players: setup.players.map((p, i) => ({ name: (p.name || '').trim() || 'Player ' + (i + 1), color: p.color, clear: !!p.clear, glow: p.glow })),
      questionProvider: (pid, d) => decks[pid].draw(d),
    });
    $('lanes').innerHTML = `<section class="stage" id="stage">
        <div class="view" id="view0"><canvas id="cv0" aria-label="${esc(game.players[0].name)} track"></canvas></div>
        <div class="view" id="view1"><canvas id="cv1" aria-label="${esc(game.players[1].name)} track"></canvas></div>
      </section>
      <div class="panels">${sideHTML(0)}${sideHTML(1)}</div>`;
    views = [$('cv0'), $('cv1')];
    [0, 1].forEach((i) => $('menu' + i).addEventListener('click', (e) => {
      const b = e.target.closest('button[data-o]'); if (!b || !running()) return;
      const m = game.players[i].shop || game.players[i].trivia; if (!m || m.cursor == null) return;
      m.cursor = +b.dataset.o; doConfirm(i);
    }));
    $('progress').querySelectorAll('.dot').forEach((d) => d.remove());
    game.players.forEach((p, i) => $('progress').insertAdjacentHTML('beforeend', `<span class="dot" id="dot${i}" style="background:${p.color}"></span>`));
    fx = []; falling = {}; overShown = false; menuKeys = ['', ''];
    $('setup').hidden = true; $('over').hidden = true;
    beep(520, 0.15, 'triangle', 0.08);
  }

  /* ---------- input ---------- */
  const toastTimers = [];
  function toast(i, msg) {
    const el = $('toast' + i); if (!el) return;
    el.textContent = msg;
    clearTimeout(toastTimers[i]);
    toastTimers[i] = setTimeout(() => { el.textContent = ''; }, 1800);
  }
  function report(i, r) { if (r && !r.ok && REASONS[r.reason]) toast(i, REASONS[r.reason]); return r; }

  function doConfirm(i) {
    const r = E.confirm(game, i);
    if (r.ok && r.action === 'open-shop') beep(700, 0.05);
    else report(i, r);
  }

  const running = () => game && game.status === 'running';
  // Forward = speed up (hold), Left = toss, Back = shop, OK = confirm, Right = nothing (menus: next).
  function press(i, btn, repeat) {
    const p = game.players[i];
    if (E.inMenu(p)) {
      if (repeat) return;
      if (btn === 'fwd' || btn === 'right') { E.scroll(game, i, +1); beep(900, 0.03); }
      else if (btn === 'left') { E.scroll(game, i, -1); beep(900, 0.03); }
      else if (btn === 'back') { if (p.shop) E.closeShop(game, i); }
      else if (btn === 'ok') doConfirm(i);
      return;
    }
    if (btn === 'fwd') E.setAccel(game, i, true);
    else if (repeat) return;
    else if (btn === 'left') report(i, E.toss(game, i));
    else if (btn === 'back') { if (E.openShop(game, i).ok) beep(700, 0.05); }
    else if (btn === 'ok') doConfirm(i);
  }

  document.addEventListener('keydown', (e) => {
    if (!running() || e.target.closest('input,select,textarea') || document.querySelector('.modal')) return;
    KEYS.forEach((k, i) => {
      const btn = ['fwd', 'back', 'left', 'right', 'ok'].find((b) => k[b] === e.code);
      if (!btn) return;
      e.preventDefault();
      press(i, btn, e.repeat);
    });
  });
  document.addEventListener('keyup', (e) => {
    if (!running()) return;
    KEYS.forEach((k, i) => { if (e.code === k.fwd) E.setAccel(game, i, false); });
  });
  window.addEventListener('blur', () => { if (running()) [0, 1].forEach((i) => E.setAccel(game, i, false)); });
  $('soundBtn').addEventListener('click', () => { soundOn = !soundOn; $('soundBtn').textContent = 'Sound: ' + (soundOn ? 'on' : 'off'); });

  /* ---------- events → effects ---------- */
  // fx coordinates: x is relative to the cart's scoop tip (px), y relative to the rail (px).
  function sparks(lane, n, color) {
    for (let k = 0; k < n; k++) fx.push({ k: 'part', lane, x: 10, y: -20, vx: (Math.random() - 0.2) * 260, vy: -100 - Math.random() * 260, life: 0.6, color: k % 3 ? color : '#ffe14a', r: 2 + Math.random() * 3 });
  }
  function handleEvents() {
    for (const ev of E.drainEvents(game)) {
      const P = game.players;
      if (ev.type === 'scoop') {
        if (ev.drilled) { sparks(ev.pid, 10, '#7a4400'); fx.push({ k: 'text', lane: ev.pid, x: 40, y: -70, text: 'DRILLED!', life: 0.6, color: '#00f5d4' }); beep(140, 0.08, 'sawtooth', 0.04); }
        else { fx.push({ k: 'text', lane: ev.pid, x: 30, y: -60, text: '+1', life: 0.5, color: '#ffd60a' }); beep(ev.size === 'big' ? 90 : 130, 0.08, 'triangle', 0.05); }
      } else if (ev.type === 'toss') {
        fx.push({ k: 'flyout', lane: ev.pid, size: ev.size, t: 0, life: 0.6 });
        fx.push({ k: 'dropin', lane: ev.to, size: ev.size, t: 0, life: 0.6 });
        toast(ev.to, 'Incoming poop from ' + P[ev.pid].name + '!');
        toast(ev.pid, 'Poop tossed onto ' + P[ev.to].name + "'s pile (−" + R.tossCost + ')');
        beep(300, 0.2, 'triangle', 0.07);
      } else if (ev.type === 'drill') {
        sparks(ev.pid, 24, '#7a4400');
        toast(ev.pid, `DRILL! ${ev.cleared} poop drilled away. ${R.drillDuration} seconds of drilling`);
        beep(70, 0.5, 'sawtooth', 0.08);
      } else if (ev.type === 'drill-hit') sparks(ev.pid, 8, '#7a4400');
      else if (ev.type === 'drill-end') toast(ev.pid, 'Drill worn out: back to the scoop');
      else if (ev.type === 'gate') beep(784, 0.12, 'triangle', 0.08);
      else if (ev.type === 'asteroid') {
        ev.ids.forEach((id) => { falling[id] = true; });     // hidden until the meteor lands
        fx.push({ k: 'meteor', lane: ev.pid, u: ev.pos, ids: ev.ids, t: 0, life: 1.0 });
        toast(ev.pid, 'POOP ASTEROID incoming! Two wrong answers bring one down');
        beep(60, 0.9, 'sawtooth', 0.09);
      }
      else if (ev.type === 'turbo') { toast(ev.pid, `TURBO! Double speed for ${R.turboDuration} seconds`); beep(220, 0.3, 'sawtooth', 0.07); }
      else if (ev.type === 'turbo-end') toast(ev.pid, 'Turbo used up');
      else if (ev.type === 'answer') { if (ev.correct) { beep(660, 0.1, 'triangle', 0.08); setTimeout(() => beep(990, 0.15, 'triangle', 0.08), 100); } else beep(150, 0.25, 'square', 0.05); }
      else if (ev.type === 'finish') { [0, 1].forEach((l) => fx.push({ k: 'banner', lane: l, text: P[ev.pid].name + ' FINISHED! +' + ev.bonus, life: 3 })); beep(880, 0.3, 'triangle', 0.1); }
    }
  }
  function updateFx(dt) {
    for (const f of fx) {
      f.life -= dt;
      if (f.k === 'part') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 700 * dt; }
      if (f.k === 'text') f.y -= 40 * dt;
      if (f.k === 'flyout' || f.k === 'dropin') f.t = Math.min(1, f.t + dt / 0.6);
      if (f.k === 'meteor' && !f.landed) {
        f.t = Math.min(1, f.t + dt / 0.8);
        if (f.t >= 1) {
          f.landed = true;
          f.ids.forEach((id) => { delete falling[id]; });
          fx.push({ k: 'boom', lane: f.lane, u: f.u, life: 0.9 });
          fx.push({ k: 'wtext', lane: f.lane, u: f.u, y: -90, text: 'POOP ASTEROID!', life: 1.4, color: '#ff6b35' });
          beep(45, 0.5, 'square', 0.1);
        }
      }
      if (f.k === 'wtext') f.y -= 30 * dt;
    }
    fx = fx.filter((f) => f.life > 0);
  }

  /* ---------- drawing ---------- */
  // Space backdrop data: stars [x, y, size, depth layer], nebulae [x, y, radius, color], planets.
  const STARS = Array.from({ length: 160 }, (_, i) => [(i * 0.618034) % 1, (i * 0.754878) % 1, 0.8 + (i % 4) * 0.45, i % 3]);
  const NEBULAE = [[0.1, 0.35, 0.9, 'rgba(255,46,99,0.20)'], [0.45, 0.2, 0.7, 'rgba(0,245,212,0.13)'], [0.75, 0.5, 1.0, 'rgba(155,93,229,0.24)'], [0.95, 0.15, 0.6, 'rgba(255,107,53,0.14)']];
  const PLANETS = [
    { x: 250, y: 0.3, r: 34, c: ['#ffe0b0', '#f2994a', '#6b2d0c'], ring: true },
    { x: 1100, y: 0.22, r: 18, c: ['#ffb199', '#e0482b', '#4a0f08'] },
    { x: 1850, y: 0.4, r: 26, c: ['#bfe9ff', '#2f7bd9', '#0a1f4a'] },
  ];
  function isDark() {
    const t = document.documentElement.dataset.theme;
    return t === 'dark' || (t !== 'light' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  }
  function hills(ctx, w, base, amp, color, cam, par, f) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, base + amp * 2);
    for (let x = 0; x <= w + 20; x += 16) {
      const u = (x + cam * par) * f;
      ctx.lineTo(x, base - amp * (Math.sin(u) * 0.6 + Math.sin(u * 2.3 + 1) * 0.4));
    }
    ctx.lineTo(w, base + amp * 3); ctx.lineTo(0, base + amp * 3); ctx.fill();
  }
  function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }

  // Dark text on light tag colors (white / silver carts), white text otherwise.
  function inkOn(hex) {
    const m = /^#([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return '#fff';
    const n = parseInt(m[1], 16), lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
    return lum > 0.65 ? '#111' : '#fff';
  }

  // Trivia gates blink black ↔ cyan about 3 times a second; passed gates stay dim black.
  function gateLook(t, passed) {
    const on = !passed && Math.floor(t * 3) % 2 === 0;
    return { fill: on ? '#00f5d4' : '#000000', ink: on ? '#000000' : '#00f5d4', glow: on ? 22 : 0 };
  }

  // Pile layout: a pyramid of poops in front of the scoop. Returns [{dx, dy, s}] from the scoop tip.
  function pileSpots(n, s) {
    const out = [];
    const rows = [4, 3, 3, 2, 1];
    let k = 0;
    for (let r = 0; r < rows.length && k < n; r++) {
      for (let c = 0; c < rows[r] && k < n; c++, k++) out.push({ dx: c * s * 0.78 + r * s * 0.3, dy: -r * s * 0.62, s });
    }
    return out;
  }

  function drawLane(i) {
    const cv = views[i], dpr = window.devicePixelRatio || 1;
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const dark = isDark(), p = game.players[i];
    const sc = Math.max(0.55, Math.min(1, h / 290));
    const K = 1.15 * Math.max(0.7, Math.min(1.2, w / 1000));
    const cam = p.pos * K - Math.max(w * 0.3, 230 * sc);   // room behind the front for pile + scoop + cart
    const sx = (u) => u * K - cam;
    const RY = h - Math.max(44, h * 0.22);                  // leaves room under the hover-road for pylons

    /* Deep space scenery: parallax starfield, nebulae, planets, drifting asteroids */
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#04010d'); sky.addColorStop(0.6, '#0b0626'); sky.addColorStop(1, '#170a35');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    const wrap = (x, span) => ((x % span) + span) % span;
    for (const [nx, ny, nr, col] of NEBULAE) {                               // soft colored clouds
      const x = wrap(nx * 1600 - cam * 0.02, 1600) - 200, y = ny * h, r = nr * h;
      const ng = ctx.createRadialGradient(x, y, 0, x, y, r);
      ng.addColorStop(0, col); ng.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = ng; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (const [a, b, s, layer] of STARS) {                                  // three depths of stars
      const par = [0.03, 0.08, 0.18][layer];
      ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(clock * (0.6 + s) + a * 40));
      ctx.fillStyle = s > 1.6 ? '#bfe9ff' : '#ffffff';
      ctx.fillRect(wrap(a * w * 3 - cam * par, w), b * (h - 10), s, s);
    }
    ctx.globalAlpha = 1;
    for (const pl of PLANETS) {                                              // planets, very slow parallax
      const x = wrap(pl.x - cam * 0.015, 2400) - 200, y = pl.y * h, r = pl.r * sc;
      if (x < -r * 3 || x > w + r * 3) continue;
      const pg = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r);
      pg.addColorStop(0, pl.c[0]); pg.addColorStop(0.7, pl.c[1]); pg.addColorStop(1, pl.c[2]);
      if (pl.ring) { ctx.strokeStyle = '#ffd9a8aa'; ctx.lineWidth = 3 * sc; ctx.beginPath(); ctx.ellipse(x, y, r * 1.9, r * 0.45, -0.3, Math.PI, 2 * Math.PI); ctx.stroke(); }
      ctx.save(); ctx.shadowColor = pl.c[1]; ctx.shadowBlur = 18;
      ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore();
      if (pl.ring) { ctx.strokeStyle = '#ffd9a8'; ctx.lineWidth = 3 * sc; ctx.beginPath(); ctx.ellipse(x, y, r * 1.9, r * 0.45, -0.3, 0, Math.PI); ctx.stroke(); }
    }
    for (let k = Math.floor((cam * 0.5) / 260) - 1; k < (cam * 0.5 + w) / 260 + 1; k++) {   // asteroids
      const m = ((k % 6) + 6) % 6;
      const ax = k * 260 - cam * 0.5 + m * 31, ay = (0.15 + (m * 0.13) % 0.55) * (RY - 30), ar = (5 + m * 2) * sc;
      ctx.save(); ctx.translate(ax, ay); ctx.rotate(clock * (0.2 + m * 0.05) * (m % 2 ? 1 : -1));
      ctx.fillStyle = '#5a5470'; ctx.beginPath();
      for (let v = 0; v < 7; v++) { const an = v / 7 * Math.PI * 2, rr = ar * (0.75 + ((m + v) % 3) * 0.15); ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); }
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#8b84a8'; ctx.beginPath(); ctx.arc(-ar * 0.25, -ar * 0.25, ar * 0.3, 0, 7); ctx.fill();
      ctx.restore();
    }
    // the track is a hover-road in space: see-through glass deck, neon edges, energy grid,
    // flowing chevrons, blinking edge lights and glowing pylons underneath
    const r0 = Math.max(0, sx(0) - 40), r1 = Math.min(w, sx(game.length + 200));
    const top = RY - 16 * sc, near = RY + 16 * sc;
    const uFrom = Math.max(0, cam / K - 60), uTo = Math.min(game.length + 200, (cam + w) / K + 60);
    for (let u = Math.ceil(uFrom / 400) * 400; u < uTo; u += 400) {                        // pylons with energy beams
      const x = sx(u);
      const beam = ctx.createLinearGradient(0, near, 0, h);
      beam.addColorStop(0, 'rgba(155,93,229,0.55)'); beam.addColorStop(1, 'rgba(155,93,229,0)');
      ctx.fillStyle = beam; ctx.fillRect(x - 10 * sc, near, 20 * sc, h - near);
      ctx.fillStyle = '#3a2a6e'; ctx.fillRect(x - 5 * sc, near, 10 * sc, 10 * sc);
      ctx.save(); ctx.shadowColor = '#9b5de5'; ctx.shadowBlur = 12; ctx.fillStyle = '#c9a8ff';
      ctx.fillRect(x - 5 * sc, near + 10 * sc, 10 * sc, 3); ctx.restore();
    }
    const glass = ctx.createLinearGradient(0, top, 0, near);
    glass.addColorStop(0, 'rgba(60,30,140,0.55)'); glass.addColorStop(1, 'rgba(0,120,140,0.45)');
    ctx.fillStyle = glass; ctx.fillRect(r0, top, r1 - r0, near - top);                    // see-through deck
    ctx.strokeStyle = 'rgba(155,93,229,0.35)'; ctx.lineWidth = 1;                          // energy grid
    for (let u = Math.ceil(uFrom / 30) * 30; u < uTo; u += 30) {
      const x = sx(u); ctx.beginPath(); ctx.moveTo(x + 6 * sc, top); ctx.lineTo(x - 6 * sc, near); ctx.stroke();
    }
    const flow = (clock * 140) % 60;                                                        // chevrons flowing forward
    ctx.strokeStyle = '#00f5d4'; ctx.lineWidth = 2.5;
    for (let u = Math.floor(uFrom / 60) * 60; u < uTo; u += 60) {
      const x = sx(u) + flow * K, aw = 7 * sc;
      ctx.globalAlpha = 0.35 + 0.35 * Math.sin(clock * 6 + u * 0.05);
      ctx.beginPath(); ctx.moveTo(x - aw, RY - aw * 0.8); ctx.lineTo(x, RY); ctx.lineTo(x - aw, RY + aw * 0.8); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.save(); ctx.shadowBlur = 14;
    ctx.shadowColor = '#ff2e63'; ctx.fillStyle = '#ff7aa0'; ctx.fillRect(r0, top - 1, r1 - r0, 3);     // far edge: pink neon
    ctx.shadowColor = '#00f5d4'; ctx.fillStyle = '#7ffcea'; ctx.fillRect(r0, near - 2, r1 - r0, 3);    // near edge: cyan neon
    for (let u = Math.ceil(uFrom / 60) * 60; u < uTo; u += 60) {                              // blinking edge lights
      const on = Math.floor(clock * 4 + u / 60) % 2 === 0;
      ctx.shadowColor = on ? '#00f5d4' : '#ff2e63'; ctx.fillStyle = on ? '#bafff4' : '#ffb3c8';
      ctx.beginPath(); ctx.arc(sx(u), near + 3, 2.5 * sc + 0.5, 0, 7); ctx.fill();
    }
    ctx.restore();

    /* markers, finish, blinking gates */
    ctx.font = '800 12px Nunito, system-ui, sans-serif'; ctx.textAlign = 'center';
    for (let u = 500; u < game.length; u += 500) {
      const x = sx(u); if (x < -40 || x > w + 40) continue;
      ctx.fillStyle = '#0b0626cc'; roundRect(ctx, x - 24, 8, 48, 17, 5); ctx.fill();
      ctx.fillStyle = '#ffd60a'; ctx.fillText(u + ' m', x, 21);
    }
    const fxp = sx(game.length);
    if (fxp > -60 && fxp < w + 60) {
      const top = 28, n = 12;
      for (let r = 0; r < n; r++) for (let c = 0; c < 2; c++) { ctx.fillStyle = (r + c) % 2 ? '#111' : '#fff'; ctx.fillRect(fxp + c * 8, top + r * ((RY - top) / n), 8, (RY - top) / n); }
      ctx.fillStyle = '#ffd60a'; ctx.font = '400 15px Bungee, Impact, sans-serif'; ctx.fillText('FINISH', fxp + 8, 22);
    }
    for (let k = 0; k < game.gates.length; k++) {
      const x = sx(game.gates[k]); if (x < -60 || x > w + 60) continue;
      const passed = k < p.nextGate && !(p.trivia && p.trivia.gate === game.gates[k]);
      const gh = Math.min(170 * sc, RY - 40);
      ctx.save();
      ctx.globalAlpha = passed ? 0.35 : 1;
      const look = gateLook(clock, passed);
      ctx.shadowColor = '#00f5d4'; ctx.shadowBlur = look.glow;
      ctx.fillStyle = look.fill;
      ctx.fillRect(x - 3, RY - gh, 6, gh);
      roundRect(ctx, x - 22, RY - gh - 36, 44, 36, 8); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = look.ink; ctx.lineWidth = 2; roundRect(ctx, x - 22, RY - gh - 36, 44, 36, 8); ctx.stroke();
      ctx.fillStyle = look.ink; ctx.font = '400 22px Bungee, Impact, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(passed ? '✓' : '?', x, RY - gh - 10);
      ctx.restore();
    }

    /* poop on the track */
    const poo = img('poo');
    for (const pp of game.tracks[i]) {
      if (falling[pp.id]) continue;
      let x = sx(pp.pos), y = RY;
      if (x < -120 || x > w + 120) continue;
      const PS = (pp.size === 'big' ? 54 : 36) * sc;
      if (pp.heap != null) {                                   // asteroid poop: stack into a big mound (rows of 3, 2, 1)
        const row = pp.heap < 3 ? 0 : pp.heap < 5 ? 1 : 2, col = pp.heap - [0, 3, 5][row];
        x = sx(pp.pos - pp.heap * R.asteroidSpread) + col * 40 * sc + row * 20 * sc;
        y = RY - row * 30 * sc;
      }
      if (poo.complete) ctx.drawImage(poo, x - 0.095 * PS, y - 0.874 * PS, PS, PS);
    }

    /* cart, scoop or drill, pile */
    const S = 120 * sc, front = 0.99, bottom = 0.69;
    const moving = !p.finished && !E.inMenu(p) && running();
    // The front of the pile (or the drill tip) is the cart's real position; scoop and cart sit behind it.
    const front0 = sx(p.pos);
    const ps = 35 * sc, shown = p.drillLeft > 0 ? 0 : Math.min(p.pile.length, 13), spots = pileSpots(shown, ps);
    const pileW = shown ? Math.max(...spots.map((q) => q.dx)) + ps : 0;
    const tip = front0 - pileW;                                  // scoop blade tip
    const scoopW = 26 * sc, bodyFront = p.drillLeft > 0 ? front0 - 50 * sc : tip - scoopW;
    const cx = bodyFront - front * S, cy = RY - bottom * S + (moving ? Math.sin(clock * (p.accel ? 22 : 10)) * 1.2 : 0);
    if (p.turboLeft > 0 && moving) {
      const fl = 18 + Math.sin(clock * 50) * 6;
      ctx.fillStyle = '#ff8c1a'; ctx.beginPath(); ctx.moveTo(cx + S * 0.04, cy + S * 0.5); ctx.lineTo(cx - fl * 1.6, cy + S * 0.56); ctx.lineTo(cx + S * 0.04, cy + S * 0.62); ctx.fill();
    }
    if (p.accel && moving) {
      ctx.strokeStyle = dark ? '#ffffff66' : '#ffffffcc'; ctx.lineWidth = 2;
      for (let k = 0; k < 3; k++) { const ly = cy + S * (0.3 + k * 0.12); ctx.beginPath(); ctx.moveTo(cx - 46 - k * 10, ly); ctx.lineTo(cx - 12, ly); ctx.stroke(); }
    }
    if (p.headlights) {
      const hx = tip, hy = cy + S * 0.52;
      const gr = ctx.createLinearGradient(hx, 0, hx + 200, 0);
      gr.addColorStop(0, dark ? 'rgba(255,245,170,.75)' : 'rgba(255,245,170,.5)'); gr.addColorStop(1, 'rgba(255,245,170,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(hx, hy - 5); ctx.lineTo(hx + 200, hy - 36); ctx.lineTo(hx + 200, hy + 36); ctx.lineTo(hx, hy + 5); ctx.fill();
    }
    if (p.glow !== 'none') {
      const gc = p.glow === 'rainbow' ? `hsl(${Math.round(clock * 120) % 360},100%,60%)` : p.glow;
      ctx.save(); ctx.shadowColor = gc; ctx.shadowBlur = 34; ctx.fillStyle = gc; ctx.globalAlpha = 0.95;
      for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.ellipse(cx + S * 0.5, RY - 3, S * 0.46, 8 * sc, 0, 0, 7); ctx.fill(); }   // drawn twice for a stronger glow
      ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.ellipse(cx + S * 0.5, RY + 10 * sc, S * 0.6, 14 * sc, 0, 0, 7); ctx.fill();         // light spill onto the road
      ctx.restore();
    }
    const im = img('racer', p.color, p.clear);
    if (im.complete) ctx.drawImage(im, cx, cy, S, S);
    const armY = cy + S * 0.5, baseY = RY - 3;
    if (p.drillLeft > 0) {
      // spinning drill cone
      const len = 46 * sc, rad = 16 * sc, my = baseY - rad - 4;
      ctx.fillStyle = '#9aa3b8'; ctx.fillRect(bodyFront - 4, my - 5, 10, 10);
      const dg = ctx.createLinearGradient(0, my - rad, 0, my + rad);
      dg.addColorStop(0, '#ffffff'); dg.addColorStop(0.5, '#9aa3b8'); dg.addColorStop(1, '#3d4456');
      ctx.fillStyle = dg; ctx.beginPath(); ctx.moveTo(bodyFront + 4, my - rad); ctx.lineTo(bodyFront + 4 + len, my); ctx.lineTo(bodyFront + 4, my + rad); ctx.fill();
      ctx.strokeStyle = '#00f5d4'; ctx.lineWidth = 2;
      for (let k = 0; k < 4; k++) {
        const t = ((clock * 4 + k / 4) % 1), xx = bodyFront + 4 + t * len, hh = rad * (1 - t);
        ctx.beginPath(); ctx.moveTo(xx, my - hh); ctx.lineTo(xx + 6 * sc, my + hh); ctx.stroke();
      }
    } else {
      // scoop: an arm from the cart and an angled chrome blade
      ctx.strokeStyle = '#4d5468'; ctx.lineWidth = 4 * sc;
      ctx.beginPath(); ctx.moveTo(bodyFront - 6, armY); ctx.lineTo(bodyFront + 6 * sc, baseY - 20 * sc); ctx.stroke();
      const bg = ctx.createLinearGradient(bodyFront, 0, tip, 0);
      bg.addColorStop(0, '#5b6378'); bg.addColorStop(0.5, '#ffffff'); bg.addColorStop(1, '#aeb6c8');
      ctx.fillStyle = bg; ctx.strokeStyle = p.color; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(bodyFront, baseY - 36 * sc); ctx.lineTo(bodyFront + 8 * sc, baseY - 36 * sc); ctx.lineTo(tip, baseY); ctx.lineTo(bodyFront, baseY); ctx.closePath(); ctx.fill(); ctx.stroke();
      // the pile it pushes
      p.pile.slice(0, shown).forEach((q, k) => {
        const sp = spots[k], s2 = q.size === 'big' ? sp.s * 1.2 : sp.s;
        if (poo.complete) ctx.drawImage(poo, tip - 6 + sp.dx, baseY + sp.dy - s2 * 0.874, s2, s2);
      });
      if (p.pile.length > 13) {
        ctx.fillStyle = '#ffd60a'; ctx.font = '400 16px Bungee, Impact, sans-serif'; ctx.textAlign = 'left';
        ctx.fillText('+' + (p.pile.length - 13), tip + 2 * ps, baseY - 3.6 * ps * 0.62);
      }
    }

    /* tags */
    const L = KEYS[i].L;
    let st = null;
    if (p.trivia) st = ['Trivia gate!', '#9b5de5'];
    else if (p.shop) st = ['Shopping…', '#9b5de5'];
    else if (p.drillLeft > 0) st = ['DRILL · ' + Math.ceil(p.drillLeft) + 's', '#00a896'];
    else if (p.turboLeft > 0) st = ['TURBO · ' + Math.ceil(p.turboLeft) + 's', '#ff2e63'];
    else if (p.pile.length >= 6) st = [`Heavy pile! ${L.left} toss (−${R.tossCost}) · ${L.back} drill`, '#e23b3b'];
    else if (p.pos < 40 && !p.accel) st = [`Hold ${L.fwd} to speed up`, '#1b1d24'];
    ctx.font = '900 14px Nunito, system-ui, sans-serif'; ctx.textAlign = 'center';
    const tag = (txt, bg, row) => {
      const tw = ctx.measureText(txt).width + 16;
      const lx = Math.min(w - tw / 2 - 4, Math.max(tw / 2 + 4, cx + S * 0.5));
      const ly = Math.max(16, cy + S * 0.18 - row * 24);
      ctx.fillStyle = bg; roundRect(ctx, lx - tw / 2, ly - 15, tw, 21, 10); ctx.fill();
      ctx.fillStyle = inkOn(bg); ctx.fillText(txt, lx, ly);
    };
    tag(p.name, p.color, st ? 1 : 0);
    if (st) tag(st[0], st[1], 0);

    /* effects */
    for (const f of fx) {
      if (f.lane !== i) continue;
      if (f.k === 'part') {
        ctx.fillStyle = f.color; ctx.globalAlpha = Math.max(0, f.life / 0.6);
        ctx.beginPath(); ctx.arc(front0 + f.x, baseY + f.y, f.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      } else if (f.k === 'text') {
        ctx.font = '400 20px Bungee, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = f.color;
        ctx.globalAlpha = Math.min(1, f.life * 2); ctx.fillText(f.text, front0 + f.x, baseY + f.y); ctx.globalAlpha = 1;
      } else if (f.k === 'flyout' || f.k === 'dropin') {
        const s2 = (f.size === 'big' ? 40 : 32) * sc, t = f.t;
        const x0 = front0 - 20, y0 = baseY - 40 * sc;
        const x = f.k === 'flyout' ? x0 + t * 80 : x0 + (1 - t) * 80;
        const y = f.k === 'flyout' ? y0 - t * (y0 + 40) : -40 + t * (y0 + 40);
        if (poo.complete) ctx.drawImage(poo, x, y, s2, s2);
      } else if (f.k === 'meteor' && !f.landed) {
        // a giant flaming poop falls from the top right onto the road
        const tx = sx(f.u) + 20 * sc, ty = RY - 30 * sc, t = f.t * f.t;
        const mx = tx + (1 - t) * 260, my = -60 + (ty + 60) * t, ms = 74 * sc;
        const trail = ctx.createLinearGradient(mx + 120, my - 90, mx, my);
        trail.addColorStop(0, 'rgba(255,107,53,0)'); trail.addColorStop(0.6, 'rgba(255,107,53,0.6)'); trail.addColorStop(1, 'rgba(255,214,10,0.95)');
        ctx.strokeStyle = trail; ctx.lineWidth = ms * 0.55; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(mx + 120, my - 90); ctx.lineTo(mx, my); ctx.stroke(); ctx.lineCap = 'butt';
        ctx.save(); ctx.shadowColor = '#ff6b35'; ctx.shadowBlur = 30;
        if (poo.complete) ctx.drawImage(poo, mx - ms / 2, my - ms / 2, ms, ms);
        ctx.restore();
      } else if (f.k === 'boom') {
        const x = sx(f.u) + 20 * sc, r = (1 - f.life / 0.9) * 110 * sc;
        ctx.globalAlpha = Math.max(0, f.life / 0.9);
        ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(x, RY, r, r * 0.35, 0, 0, 7); ctx.stroke();
        ctx.fillStyle = '#ff6b35'; ctx.beginPath(); ctx.arc(x, RY - 10, r * 0.35, 0, 7); ctx.fill();
        ctx.globalAlpha = 1;
      } else if (f.k === 'wtext') {
        ctx.font = '400 22px Bungee, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = f.color;
        ctx.globalAlpha = Math.min(1, f.life * 2); ctx.fillText(f.text, Math.min(w - 120, Math.max(120, sx(f.u))), RY + f.y); ctx.globalAlpha = 1;
      } else if (f.k === 'banner') {
        ctx.font = '400 28px Bungee, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffd60a';
        ctx.fillText(f.text, w / 2, h * 0.35);
      }
    }
  }

  /* ---------- HUD ---------- */
  function setText(el, v) { if (el && el.textContent !== String(v)) el.textContent = v; }
  function hud() {
    const t = Math.ceil(game.timeLeft);
    setText($('clock'), Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'));
    game.players.forEach((p, i) => {
      setText($('pts' + i), p.points);
      setText($('pile' + i), p.pile.length);
      setText($('spd' + i), Math.round(E.pileFactor(p) * (p.turboLeft > 0 ? R.turboFactor : 1) * 100) + '%');
      setText($('dri' + i), p.drillLeft > 0 ? Math.ceil(p.drillLeft) + 's' : '–');
      setText($('tur' + i), p.turboLeft > 0 ? Math.ceil(p.turboLeft) + 's' : '–');
      const dot = $('dot' + i); if (dot) dot.style.left = (3 + 90 * p.pos / game.length) + '%';
      renderMenu(i);
    });
  }
  function renderMenu(i) {
    const p = game.players[i], tr = p.trivia, sh = p.shop, box = $('menu' + i), L = KEYS[i].L;
    const key = sh ? 'shop' + sh.cursor : tr ? tr.stage + '|' + tr.cursor + '|' + (tr.question ? tr.question.q + tr.question.options.join() : '') + '|' + (tr.chosen ?? '') : '';
    if (key === menuKeys[i]) return;
    menuKeys[i] = key;
    box.hidden = !key; $('ctl' + i).hidden = !!key;
    if (!key) { box.innerHTML = ''; return; }
    const hint = `<div class="hint"><kbd>${L.fwd}</kbd><kbd>${L.right}</kbd> next · <kbd>${L.left}</kbd> back · <kbd>${L.ok}</kbd> choose${sh ? ` · <kbd>${L.back}</kbd> close` : ''}</div>`;
    const opt = (k, text, cls) => `<button type="button" data-o="${k}" class="${cls || ''}">${text}</button>`;
    if (sh) {
      box.innerHTML = `<div class="q">Shop</div><div class="opts" style="grid-template-columns:1fr">${E.SHOP.map((it, k) => opt(k, SHOP_LABELS[it], k === sh.cursor ? 'cur' : '')).join('')}</div>${hint}`;
      return;
    }
    if (tr.stage === 'pick') {
      box.innerHTML = `<div class="q">Trivia gate! Pick a level.</div><div class="opts">
        ${E.LEVELS.map((d, k) => opt(k, d[0].toUpperCase() + d.slice(1) + ' · +' + R.rewards[d], k === tr.cursor ? 'cur' : '')).join('')}</div>${hint}`;
      return;
    }
    const q = tr.question, fb = tr.stage === 'feedback';
    box.innerHTML = `<div class="tag">${tr.difficulty} · ${q.category} · +${R.rewards[tr.difficulty]}</div>
      <div class="q">${esc(q.q)}</div>
      <div class="opts">${q.options.map((o, k) => {
        const cls = fb ? (k === q.answer ? 'right' : (k === tr.chosen ? 'wrong' : '')) : (k === tr.cursor ? 'cur' : '');
        return `<button type="button" data-o="${k}" class="${cls}" ${fb ? 'disabled' : ''}>${esc(o)}</button>`;
      }).join('')}</div>
      ${fb ? `<div class="q" style="color:${tr.correct ? 'var(--ok)' : 'var(--bad)'}">${tr.correct ? 'Correct! +' + tr.reward : 'Not quite. Answer: ' + esc(q.options[q.answer]) + '. ' + (tr.asteroid ? 'POOP ASTEROID incoming!' : E.missesToAsteroid(p) === 1 ? 'One more wrong answer brings a poop asteroid!' : '')}</div>` : hint}`;
  }

  /* ---------- results ---------- */
  function showOver() {
    overShown = true;
    document.querySelectorAll('.modal').forEach((m) => m.remove());
    const P = game.players;
    $('overTitle').textContent = game.winner === 'tie' ? "It's a tie!" : P[game.winner].name + ' wins!';
    $('overWhy').textContent = game.endReason === 'finish'
      ? P[game.firstFinisher].name + ' crossed the finish line first and got +' + R.finishBonus + '. Most points wins.'
      : 'Time ran out. Most points wins.';
    $('overBoard').innerHTML = P.map((p, i) => `<div class="card ${game.winner === i ? 'win' : ''}" style="border-color:${p.color}">
      <h3>${esc(p.name)}</h3><strong class="big">${p.points}</strong><span>points</span>
      <img alt="" src="${svgSrc('racer', p.color, p.clear)}" style="width:200px;height:110px;object-fit:cover">
      <ul class="rules">
        <li>Trivia right: ${p.stats.correct} of ${p.stats.correct + p.stats.wrong}</li>
        <li>Poop scooped: ${p.stats.scooped} (biggest pile: ${p.stats.maxPile})</li>
        <li>Poop tossed at rival: ${p.stats.tossed} · received: ${p.stats.received}</li>
        <li>Poop drilled: ${p.stats.drilled} (${p.stats.drills} drills)</li>
        <li>Poop asteroids: ${p.stats.asteroids}</li>
        <li>Turbos bought: ${p.stats.turbos}</li>
        <li>Distance: ${Math.round(p.pos)} of ${game.length} m</li>
      </ul></div>`).join('');
    $('over').hidden = false;
    beep(523, 0.15, 'triangle', 0.1); setTimeout(() => beep(784, 0.3, 'triangle', 0.1), 150);
  }
  $('againBtn').addEventListener('click', startRace);
  $('newBtn').addEventListener('click', () => { $('over').hidden = true; $('setup').hidden = false; renderSetup(); });
  $('startBtn').addEventListener('click', startRace);

  /* ---------- loop ---------- */
  function tick(dt) {
    if (running()) { E.step(game, dt); handleEvents(); }
    updateFx(dt);
  }
  function frame(t) {
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
    last = t; clock += dt;
    tick(dt);
    if (game && views.length) { drawLane(0); drawLane(1); hud(); if (game.status === 'over' && !overShown) showOver(); }
    requestAnimationFrame(frame);
  }

  // Hooks for automated tests.
  window.__CR = {
    get game() { return game; }, get setup() { return setup; }, E,
    configure(s) { Object.assign(setup, s); }, startRace,
    advance(seconds, dt) { dt = dt || 0.05; for (let s = 0; s < seconds; s += dt) tick(dt); if (game) { hud(); if (game.status === 'over' && !overShown) showOver(); } },
    get clock() { return clock; }, gateLook, inkOn,
  };

  function boot(d) {
    const s = d && d.setup;
    if (s && Array.isArray(s.players) && s.players.every((p) => p && p.color)) setup = Object.assign(setup, s, { seed: null });
    renderSetup();
    requestAnimationFrame(frame);
  }
  window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {});
}
