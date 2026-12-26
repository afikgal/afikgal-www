// Ball designs: a main color, and for every design but solid a second color (kept in `stripe`).
const Balls = (() => {
  const QUICK = [['White', '#fbfbf6'], ['Yellow', '#ffd91a'], ['Orange', '#ff7a12'], ['Pink', '#ff6fb1'], ['Red', '#d8342a'], ['Blue', '#2a6fe0'], ['Purple', '#7a3cc8'], ['Black', '#1b1d1f']];
  const DEFAULT = [{ main: '#fbfbf6', stripe: '#d8342a', style: 'stripe' }, { main: '#fbfbf6', stripe: '#2a6fe0', style: 'stripe' }];
  const STYLES = [['solid', 'Solid'], ['stripe', 'Stripe'], ['gradient', 'Gradient'], ['halves', 'Halves'], ['dots', 'Dots'], ['swirl', 'Swirl']];
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  // CIELAB: distances in this space are close to how different two colors look.
  const lab = h => { const [r, g, b] = rgb(h).map(v => (v /= 255) > .04045 ? ((v + .055) / 1.055) ** 2.4 : v / 12.92), f = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116; const x = f((r * .4124 + g * .3576 + b * .1805) / .9505), y = f(r * .2126 + g * .7152 + b * .0722), z = f((r * .0193 + g * .1192 + b * .9505) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
  const dist = (a, b) => { const p = lab(a), q = lab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
  // Green by hue, or close to the grass as it looks on screen.
  const green = h => { const [, a, b] = lab(h), hue = (Math.atan2(b, a) * 180 / Math.PI + 360) % 360; return (Math.hypot(a, b) > 14 && hue > 103 && hue < 178) || ['#6f9c40', '#4f6426', '#3c5220', '#85b352'].some(g => dist(h, g) < 20); };
  const NEAR = 22, same = (a, b, c, d) => dist(a, c) < NEAR && dist(b, d) < NEAR;
  // Alike if both colors match, in either order. A solid ball counts as its main color twice.
  const alike = (p, q) => { const a = p.stripe || p.main, b = q.stripe || q.main; return same(p.main, a, q.main, b) || same(p.main, a, b, q.main); };
  const light = h => lab(h)[0] > 70;
  // The flat picture that wraps around the ball: u runs around it, v from the top pole to the bottom.
  function paint(g, w, h, d) {
    const two = d.stripe && d.style !== 'solid', style = two ? d.style || 'stripe' : 'solid';
    g.fillStyle = d.main; g.fillRect(0, 0, w, h); if (two) g.fillStyle = d.stripe;
    if (style === 'stripe') g.fillRect(0, h * .37, w, h * .26);
    else if (style === 'gradient') { const q = g.createLinearGradient(0, h * .2, 0, h * .8); q.addColorStop(0, d.main); q.addColorStop(1, d.stripe); g.fillStyle = q; g.fillRect(0, 0, w, h); }
    else if (style === 'halves') g.fillRect(0, h / 2, w, h / 2);
    else if (style === 'dots') for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse((i + (j % 2) / 2 + .25) * w / 7, h * (.22 + j * .28), w / 24, h / 11, 0, 0, 7); g.fill(); }
    else if (style === 'swirl') { const step = w / 4; for (let x = -2 * step; x < w + step; x += step) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + step / 2, 0); g.lineTo(x + step / 2 + step * 1.5, h); g.lineTo(x + step * 1.5, h); g.fill(); } }
    g.fillStyle = 'rgba(90,100,95,.28)'; for (let j = 0; j < 12; j++) for (let i = 0; i < 24; i++) { g.beginPath(); g.arc((i + (j % 2) / 2 + .25) * w / 24, (j + .5) * h / 12, 2.7 * w / 256, 0, 7); g.fill(); }
  }
  // The same picture seen on a ball, tilted a little toward the viewer.
  function preview(c, d) {
    const g = c.getContext('2d'), n = c.width, r = n * .42, m = n / 2, flat = document.createElement('canvas'); flat.width = 256; flat.height = 128;
    const f = flat.getContext('2d', { willReadFrequently: true }); paint(f, 256, 128, d); const src = f.getImageData(0, 0, 256, 128).data, out = g.createImageData(n, n), ct = Math.cos(.4), st = Math.sin(.4), cr = Math.cos(.35), sr = Math.sin(.35);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const dx = (i + .5 - m) / r, dy = (m - j - .5) / r, q = dx * dx + dy * dy; if (q > 1) continue; const dz = Math.sqrt(1 - q), x = dx * cr - dy * sr, y0 = dx * sr + dy * cr, y = y0 * ct + dz * st, z = dz * ct - y0 * st;
      const u = (Math.atan2(x, z) / 6.2832 + 1.5) % 1, v = Math.acos(Math.max(-1, Math.min(1, y))) / 3.14159, a = (Math.min(127, v * 128 | 0) * 256 + Math.min(255, u * 256 | 0)) * 4, o = (j * n + i) * 4;
      const light = Math.max(0, -.45 * dx + .55 * dy + .7 * dz), k = .55 + .5 * light, hi = 90 * light ** 12;
      for (let b = 0; b < 3; b++) out.data[o + b] = src[a + b] * k + hi; out.data[o + 3] = 255 * Math.min(1, (1 - Math.sqrt(q)) * r);
    }
    g.putImageData(out, 0, 0);
  }
  return { QUICK, DEFAULT, STYLES, paint, green, alike, light, preview, dist };
})();
if (typeof module !== 'undefined') module.exports = Balls;
