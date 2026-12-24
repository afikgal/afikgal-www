// Course, ball physics and rules. No drawing here, so it can be tested on its own.
// Units are yards and seconds. x is left/right, f is forward from the tee, y is up.
const Golf = (() => {
  const WL = 0, GRAV = 9.6, DRAG = 0.0021, CELL = 2, PAD = 15;
  const CUP = 0.2, CUP_SPEED = 4;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;
  const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hash = (i, j) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
  const fbm = (x, y) => noise(x, y) * .57 + noise(x * 2.1 + 9, y * 2.1) * .28 + noise(x * 4.3, y * 4.3 + 5) * .15;

  // pts: path from tee to pin. fw: fairway half width, from: where the fairway starts.
  // bunkers and ponds: [x, f, radiusX, radiusF]
  const HOLES = [
    { name: 'Plymouth Rock', year: 1620, par: 3, pts: [[0, 0], [4, 128]], fw: 13, from: 70, green: [15, 14], slope: [.012, .012], amp: 1.0, bunkers: [[-17, 122, 6, 8]], ponds: [], seed: 11 },
    { name: 'Bunker Hill', year: 1775, par: 4, pts: [[0, 0], [6, 170], [-8, 305]], fw: 18, from: 60, green: [14, 14], slope: [-.018, .014], amp: 1.9, bunkers: [[-26, 185, 7, 12], [30, 215, 8, 10], [10, 291, 6, 6], [-26, 300, 6, 9]], ponds: [], seed: 23 },
    { name: 'Delaware Crossing', year: 1776, par: 3, pts: [[0, 0], [-3, 146]], fw: 15, from: 112, green: [16, 14], slope: [.01, .018], amp: 1.0, bunkers: [[17, 152, 5, 8]], ponds: [[0, 76, 95, 36]], seed: 37 },
    { name: 'Valley Forge', year: 1777, par: 4, pts: [[0, 0], [12, 190], [58, 325]], fw: 17, from: 60, green: [14, 15], slope: [.016, -.012], amp: 2.0, bunkers: [[32, 175, 7, 10], [41, 330, 5, 8]], ponds: [], seed: 41 },
    { name: 'Erie Canal', year: 1825, par: 5, pts: [[0, 0], [-14, 200], [10, 355], [0, 470]], fw: 19, from: 60, green: [15, 14], slope: [-.012, .016], amp: 1.3, bunkers: [[18, 462, 6, 8], [-38, 215, 7, 10]], ponds: [[0, 285, 110, 10]], seed: 59 },
    { name: 'The Alamo', year: 1836, par: 3, pts: [[0, 0], [6, 162]], fw: 13, from: 100, green: [14, 13], slope: [-.018, -.01], amp: 1.4, bunkers: [[-9, 146, 5, 5], [22, 160, 6, 9], [4, 181, 9, 5]], ponds: [], seed: 67 },
    { name: 'Gettysburg', year: 1863, par: 4, pts: [[0, 0], [-8, 180], [-42, 345]], fw: 18, from: 60, green: [15, 14], slope: [.02, .012], amp: 2.1, bunkers: [[12, 200, 7, 9], [-60, 338, 6, 8]], ponds: [], seed: 73 },
    { name: 'Golden Spike', year: 1869, par: 3, pts: [[0, 0], [-6, 138]], fw: 12, from: 80, green: [13, 13], slope: [.02, -.016], amp: 1.5, bunkers: [[-23, 134, 5, 8]], ponds: [[28, 128, 13, 26]], seed: 89 },
    { name: 'Tranquility Base', year: 1969, par: 4, pts: [[0, 0], [10, 175], [2, 330]], fw: 18, from: 60, green: [15, 15], slope: [-.014, .018], amp: 1.6, bunkers: [[-22, 160, 6, 6], [36, 190, 8, 8], [-24, 235, 5, 5], [24, 262, 7, 7], [-18, 318, 6, 6], [21, 335, 6, 6]], ponds: [], seed: 97 },
  ];

  const ell = (x, f, e) => { // approximate signed distance to an ellipse
    const px = x - e[0], pf = f - e[1], a = Math.hypot(px / e[2], pf / e[3]);
    if (a < .05) return -Math.min(e[2], e[3]);
    return a * (a - 1) / Math.hypot(px / (e[2] * e[2]), pf / (e[3] * e[3]));
  };

  function makeHole(n) {
    const d = HOLES[n], P = d.pts, pin0 = P[P.length - 1], r = rng(d.seed);
    const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const length = cum[cum.length - 1];
    const along = s => { s = clamp(s, 0, length); let i = 1; while (i < P.length - 1 && cum[i] < s) i++; const t = (s - cum[i - 1]) / (cum[i] - cum[i - 1]); return [mix(P[i - 1][0], P[i][0], t), mix(P[i - 1][1], P[i][1], t)]; };
    const project = (x, f, min = 0) => { let best = 1e9, bs = 0; for (let i = 1; i < P.length; i++) { const ax = P[i - 1][0], af = P[i - 1][1], L = cum[i] - cum[i - 1], ux = (P[i][0] - ax) / L, uf = (P[i][1] - af) / L; const lo = clamp(min - cum[i - 1], 0, L), t = clamp((x - ax) * ux + (f - af) * uf, lo, L), dd = Math.hypot(x - ax - ux * t, f - af - uf * t); if (dd < best) { best = dd; bs = cum[i - 1] + t; } } return { d: best, s: bs }; };
    const G = [pin0[0], pin0[1], d.green[0], d.green[1]];
    const pin = { x: pin0[0] + (r() - .5) * 9, f: pin0[1] + (r() - .5) * 8 };
    const sdF = (x, f) => project(x, f, d.from).d - d.fw + (noise(x / 14, f / 14) - .5) * 6;
    const sdG = (x, f) => ell(x, f, G) + (noise(x / 9 + 40, f / 9) - .5) * 2.4;
    const sdB = (x, f) => { let m = 99; for (const b of d.bunkers) m = Math.min(m, ell(x, f, b)); return m > 20 ? m : m + (noise(x / 4, f / 4 + 70) - .5) * 2.6; };
    const sdW = (x, f) => { let m = 99; for (const b of d.ponds) m = Math.min(m, ell(x, f, b)); return m > 30 ? m : m + (noise(x / 11, f / 11 + 20) - .5) * 5; };
    const sdT = (x, f) => Math.max(Math.abs(x) - 4.5, Math.abs(f) - 5);

    const xs = P.map(p => p[0]), core = { x0: Math.floor(Math.min(...xs) / 2) * 2 - 72, x1: Math.ceil(Math.max(...xs) / 2) * 2 + 72, f0: -44, f1: Math.ceil(pin0[1] / 2) * 2 + 62 };
    const outside = (x, f) => Math.hypot(Math.max(core.x0 - x, 0, x - core.x1), Math.max(core.f0 - f, 0, f - core.f1));
    const raw = (x, f) => {
      let h = 3.2 + d.amp * (fbm(x / 80 + d.seed, f / 80) * 2 - 1) * 1.5;
      h += smooth(Math.max(0, sdF(x, f) - 4) / 60) * 3.2;
      const o = outside(x, f); if (o > 0) h += smooth(o / 700) * 95 * (.45 + fbm(x / 260 + 3, f / 260));
      return Math.max(h, .8);
    };
    const teeY = raw(0, 0) + (n === 2 ? 4.5 : .9), greenY = raw(pin0[0], pin0[1]) + .9;
    const height = (x, f) => {
      let h = raw(x, f);
      const w = sdW(x, f); if (w < 9) h = mix(h, -2.6, smooth((7 - w) / 11));
      const t = sdT(x, f); if (t < 18) h = mix(h, teeY, 1 - smooth(t / 18));
      const g = sdG(x, f); if (g < 15) h = mix(h, greenY + (x - pin0[0]) * d.slope[0] + (f - pin0[1]) * d.slope[1] + .12 * Math.sin(x * .31 + d.seed) * Math.sin(f * .27), 1 - smooth((g - 1) / 14));
      const b = sdB(x, f); if (b < 0) h -= .85 * smooth(-b / 2.6);
      return h;
    };

    // Height grid. Even spacing in the playing area, stretching outward to far hills.
    const axis = (a, b) => { const v = []; for (let q = a; q <= b; q += CELL) v.push(q); let s = CELL; for (let i = 0; i < PAD; i++) { s *= 1.42; v.unshift(v[0] - s); v.push(v[v.length - 1] + s); } return v; };
    const X = axis(core.x0, core.x1), F = axis(core.f0, core.f1), nx = X.length, nf = F.length, H = new Float32Array(nx * nf);
    for (let j = 0; j < nf; j++) for (let i = 0; i < nx; i++) H[j * nx + i] = height(X[i], F[j]);
    const groundY = (x, f) => {
      const a = clamp((x - core.x0) / CELL, 0, nx - 2 * PAD - 1.001), b = clamp((f - core.f0) / CELL, 0, nf - 2 * PAD - 1.001);
      const i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, k = (j + PAD) * nx + i + PAD;
      const A = H[k], B = H[k + 1], C = H[k + nx], D = H[k + nx + 1];
      return u + v < 1 ? A + u * (B - A) + v * (C - A) : D + (1 - u) * (C - D) + (1 - v) * (B - D);
    };
    const grad = (x, f) => [(height(x + .4, f) - height(x - .4, f)) / .8, (height(x, f + .4) - height(x, f - .4)) / .8];
    const surface = (x, f) => sdT(x, f) < 0 ? 'tee' : sdG(x, f) < 0 ? 'green' : sdB(x, f) < 0 ? 'bunker' : groundY(x, f) < WL ? 'water' : sdF(x, f) < 0 ? 'fairway' : 'rough';

    const trees = [], far = [];
    for (let i = 0; i < 1500 && trees.length < 250; i++) {
      const x = mix(core.x0, core.x1, r()), f = mix(core.f0, core.f1, r()), size = 8 + r() * 8, kind = noise(x / 60 + 7, f / 60) > .52 ? 'pine' : 'oak';
      const p = project(x, f);
      if (p.d < d.fw + 11 || sdG(x, f) < 17 || sdW(x, f) < 5 || sdB(x, f) < 5 || (Math.abs(x) < 17 && f < 60)) continue;
      if (noise(x / 24, f / 24 + 90) < .36 || trees.some(t => Math.hypot(t.x - x, t.f - f) < 4.5)) continue;
      trees.push({ x, f, y: groundY(x, f), size, kind, r: size * (kind === 'pine' ? .2 : .34), rot: r() * 6.28, tint: r() });
    }
    for (let i = 0; i < 420; i++) {
      const a = r() * 6.28, q = 6 + r() * r() * 260, cx = (core.x0 + core.x1) / 2, cf = (core.f0 + core.f1) / 2;
      let x = cx + Math.cos(a) * 2000, f = cf + Math.sin(a) * 2000;
      const k = Math.min((core.x1 - cx) / Math.abs(x - cx), (core.f1 - cf) / Math.abs(f - cf)); x = cx + (x - cx) * k + Math.cos(a) * q; f = cf + (f - cf) * k + Math.sin(a) * q;
      if (sdW(x, f) < 6) continue;
      far.push({ x, f, y: height(x, f) - .8, size: 10 + r() * 9, kind: r() > .45 ? 'pine' : 'oak', rot: r() * 6.28, tint: r() });
    }
    return { n, name: d.name, year: d.year, par: d.par, length: Math.round(length), total: length, pin, core, X, F, nx, nf, H, PAD, sdF, sdG, sdB, sdW, sdT, height, groundY, grad, surface, project, along, trees, far, pond: d.ponds.length > 0 };
  }

  // Clubs are picked for the player. max is carry in yards at full power.
  const CLUBS = [
    { name: 'Chip', max: 28, angle: 36 }, { name: 'Wedge', max: 70, angle: 52 }, { name: 'Short iron', max: 120, angle: 43 },
    { name: 'Iron', max: 170, angle: 33 }, { name: 'Wood', max: 205, angle: 25 }, { name: 'Driver', max: 240, angle: 19 }];
  const LIE = { tee: 1, fairway: 1, green: 1, rough: .85, bunker: .7 };
  function pickClub(dist, surf) {
    const lie = LIE[surf] || 1, list = surf === 'tee' ? CLUBS : CLUBS.slice(0, 5);
    const c = list.find(c => c.max * lie >= dist * 1.08 + 2) || list[list.length - 1];
    return { name: c.name, angle: c.angle, max: c.max * lie };
  }
  const carryOf = (v, ang) => { let vx = v * Math.cos(ang), vy = v * Math.sin(ang), x = 0, y = 0; const dt = 1 / 60; for (let i = 0; i < 1500; i++) { const s = Math.hypot(vx, vy) * DRAG; vx -= vx * s * dt; vy -= (GRAV + vy * s) * dt; x += vx * dt; y += vy * dt; if (y <= 0 && vy < 0) return x; } return x; };
  function speedFor(carry, angle) { const a = angle * Math.PI / 180; let lo = 0, hi = 160; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; carryOf(m, a) < carry ? lo = m : hi = m; } return (lo + hi) / 2; }

  // Ball tiers: spread is the landing circle as a share of carry. putt is [degrees, share of power].
  const BALLS = [
    { name: 'Range ball', spread: .15, putt: [4.2, .2], price: 0 },
    { name: 'Better ball', spread: .08, putt: [2, .1], price: 25 },
    { name: 'Best ball', spread: .03, putt: [.5, .03], price: 45 }];
  const CHEAT = 45, CAP = 8, FIRST = 10, PURSE = 100, ROUND = 3;
  // Three different holes, always at least one par 3 and one longer.
  function drawCourse(rand = Math.random) { for (;;) { const a = HOLES.map((_, i) => i), c = []; while (c.length < ROUND) c.push(a.splice(Math.floor(rand() * a.length), 1)[0]); const threes = c.filter(i => HOLES[i].par === 3).length; if (threes > 0 && threes < ROUND) return c; } }

  const FRICTION = { green: 1.5, fairway: 4.8, tee: 4.8, rough: 11, bunker: 32 };
  const BOUNCE = { green: [.27, .62], fairway: [.32, .58], tee: [.32, .58], rough: [.2, .45], bunker: [.03, .12] };

  const newBall = h => ({ x: 0, f: 0, y: h.groundY(0, 0), vx: 0, vf: 0, vy: 0, mode: 'rest', t: 0, from: [0, 0], dry: [0, 0], hit: null });

  function hitFar(b, heading, carry, angle, tier, rand = Math.random) {
    const R = carry * BALLS[tier].spread * Math.pow(rand(), .7), th = rand() * 6.283;
    const tx = Math.sin(heading) * carry + Math.cos(th) * R, tf = Math.cos(heading) * carry + Math.sin(th) * R, d = Math.hypot(tx, tf);
    const v = speedFor(d, angle), a = angle * Math.PI / 180;
    Object.assign(b, { vx: tx / d * v * Math.cos(a), vf: tf / d * v * Math.cos(a), vy: v * Math.sin(a), mode: 'air', t: 0, from: [b.x, b.f], dry: [b.x, b.f], hit: new Set() });
  }
  function hitPutt(b, heading, dist, tier, rand = Math.random) {
    const p = BALLS[tier].putt, h = heading + (rand() + rand() - 1) * p[0] * Math.PI / 180, q = dist * (1 + (rand() + rand() - 1) * p[1]);
    const v = Math.sqrt(2 * FRICTION.green * q);
    Object.assign(b, { vx: Math.sin(h) * v, vf: Math.cos(h) * v, vy: 0, mode: 'roll', t: 0, from: [b.x, b.f], dry: [b.x, b.f], hit: new Set() });
  }

  // One physics step. Returns null or an event: bounce, tree, splash, out, cup, stop.
  function step(b, h, dt) {
    if (b.mode === 'rest') return null;
    b.t += dt;
    const c = h.core;
    if (b.x < c.x0 + 6 || b.x > c.x1 - 6 || b.f < c.f0 + 6 || b.f > c.f1 - 6) { b.mode = 'rest'; b.vx = b.vf = b.vy = 0; b.x = b.from[0]; b.f = b.from[1]; b.y = h.groundY(b.x, b.f); return 'out'; }
    if (b.mode === 'air') {
      const s = Math.hypot(b.vx, b.vf, b.vy) * DRAG;
      b.vx -= b.vx * s * dt; b.vf -= b.vf * s * dt; b.vy -= (GRAV + b.vy * s) * dt;
      b.x += b.vx * dt; b.f += b.vf * dt; b.y += b.vy * dt;
      const g = h.groundY(b.x, b.f);
      if (h.sdW(b.x, b.f) > 3) b.dry = [b.x, b.f];
      for (const t of h.trees) {
        const dx = b.x - t.x; if (dx > 6 || dx < -6) continue; const df = b.f - t.f; if (df > 6 || df < -6) continue;
        if (b.hit.has(t)) continue; const up = b.y - t.y, dd = Math.hypot(dx, df);
        if (up > t.size * .3 && up < t.size && dd < t.r) { b.hit.add(t); if (hash(b.hit.size, Math.round(t.x * 9)) < .7) { b.vx *= .22; b.vf *= .22; b.vy *= .3; return 'tree'; } }
      }
      if (b.y > g) return null;
      b.y = g;
      const su = h.surface(b.x, b.f);
      if (su === 'water') return sink(b, h);
      if (Math.hypot(b.x - h.pin.x, b.f - h.pin.f) < CUP) return cup(b, h);
      const [gx, gf] = h.grad(b.x, b.f), k = BOUNCE[su], L = Math.hypot(gx, gf, 1), n = [-gx / L, 1 / L, -gf / L];
      const vn = b.vx * n[0] + b.vy * n[1] + b.vf * n[2], tx = b.vx - vn * n[0], ty = b.vy - vn * n[1], tf = b.vf - vn * n[2], up = -vn * k[0];
      b.vx = tx * k[1] + n[0] * up; b.vf = tf * k[1] + n[2] * up; b.vy = ty * k[1] + n[1] * up;
      if (up < 1.1) { b.mode = 'roll'; b.vy = 0; }
      return 'bounce';
    }
    const su = h.surface(b.x, b.f); if (su === 'water') return sink(b, h);
    const [gx, gf] = h.grad(b.x, b.f), fr = FRICTION[su];
    b.vx -= GRAV * .71 * gx * dt; b.vf -= GRAV * .71 * gf * dt;
    const v = Math.hypot(b.vx, b.vf), nv = Math.max(0, v - fr * dt);
    if (v > 0) { b.vx *= nv / v; b.vf *= nv / v; }
    b.x += b.vx * dt; b.f += b.vf * dt; b.y = h.groundY(b.x, b.f);
    if (h.sdW(b.x, b.f) > 3) b.dry = [b.x, b.f];
    if (nv < CUP_SPEED && Math.hypot(b.x - h.pin.x, b.f - h.pin.f) < CUP) return cup(b, h);
    if (nv < .05 || b.t > 25) { b.mode = 'rest'; b.vx = b.vf = 0; return 'stop'; }
    return null;
  }
  const cup = (b, h) => { b.x = h.pin.x; b.f = h.pin.f; b.y = h.groundY(b.x, b.f) - .1; b.vx = b.vf = b.vy = 0; b.mode = 'rest'; return 'cup'; };
  const sink = (b, h) => { b.wet = [b.x, b.f]; b.x = b.dry[0]; b.f = b.dry[1]; b.y = h.groundY(b.x, b.f); b.vx = b.vf = b.vy = 0; b.mode = 'rest'; return 'splash'; };
  // The cheat: put the ball a short putt from the hole.
  function dropBeside(b, h) { const dx = -h.pin.x, df = -h.pin.f, L = Math.hypot(dx, df); b.x = h.pin.x + dx / L * 1.1; b.f = h.pin.f + df / L * 1.1; b.y = h.groundY(b.x, b.f); b.vx = b.vf = b.vy = 0; b.mode = 'rest'; }

  function goldFor(strokes, par, holed) { if (!holed) return 10; if (strokes === 1) return 200; const d = strokes - par; return d <= -2 ? 120 : d === -1 ? 80 : d === 0 ? 50 : d === 1 ? 25 : 10; }
  function scoreName(s, par, holed) { if (!holed) return 'Picked up'; if (s === 1) return 'Hole in one'; const d = s - par; return d <= -3 ? 'Albatross' : d === -2 ? 'Eagle' : d === -1 ? 'Birdie' : d === 0 ? 'Par' : d === 1 ? 'Bogey' : d === 2 ? 'Double bogey' : d + ' over par'; }
  // Where the camera and aim point by default: the pin if reachable, otherwise down the fairway.
  function aimPoint(b, h, club) {
    const D = Math.hypot(h.pin.x - b.x, h.pin.f - b.f); if (D < club.max * 1.12) return [h.pin.x, h.pin.f];
    const p = h.along(h.project(b.x, b.f).s + club.max); return p;
  }
  return { WL, HOLES, CLUBS, BALLS, CHEAT, CAP, FIRST, PURSE, ROUND, drawCourse, CUP, makeHole, pickClub, speedFor, newBall, hitFar, hitPutt, step, dropBeside, goldFor, scoreName, aimPoint, clamp, smooth, mix, rng, noise };
})();
if (typeof module !== 'undefined') module.exports = Golf;
