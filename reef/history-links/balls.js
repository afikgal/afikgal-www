// Ball designs: a main color plus an optional wide stripe in a second color.
const Balls = (() => {
  const QUICK = [['White', '#fbfbf6'], ['Yellow', '#ffd91a'], ['Orange', '#ff7a12'], ['Pink', '#ff6fb1'], ['Red', '#d8342a'], ['Blue', '#2a6fe0'], ['Purple', '#7a3cc8'], ['Black', '#1b1d1f']];
  const DEFAULT = [{ main: '#fbfbf6', stripe: '#d8342a' }, { main: '#fbfbf6', stripe: '#2a6fe0' }];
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
  function preview(c, d) {
    const g = c.getContext('2d'), w = c.width, r = w * .42, m = w / 2; g.clearRect(0, 0, w, w); g.save(); g.beginPath(); g.arc(m, m, r, 0, 7); g.clip(); g.fillStyle = d.main; g.fillRect(0, 0, w, w);
    g.translate(m, m); g.rotate(-.35); if (d.stripe) { g.fillStyle = d.stripe; g.beginPath(); g.ellipse(0, r * .36, r * 1.02, r * .3, 0, 0, Math.PI); g.lineTo(-r * 1.1, -r * .36); g.ellipse(0, -r * .36, r * 1.02, r * .3, 0, Math.PI, 0, true); g.fill(); }
    g.fillStyle = 'rgba(70,80,75,.2)'; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const x = (i + (j & 1) / 2) / 4.6, y = j / 4.6, q = Math.hypot(x, y); if (q > .97) continue; const z = Math.sqrt(1 - q * q); g.beginPath(); g.ellipse(x * r, y * r, r * .075 * (.4 + .6 * z), r * .075, Math.atan2(y, x), 0, 7); g.fill(); }
    g.restore(); const s = g.createRadialGradient(m - r * .4, m - r * .45, r * .05, m, m, r); s.addColorStop(0, 'rgba(255,255,255,.55)'); s.addColorStop(.35, 'rgba(255,255,255,0)'); s.addColorStop(.7, 'rgba(0,0,0,.04)'); s.addColorStop(1, 'rgba(0,0,0,.42)'); g.fillStyle = s; g.beginPath(); g.arc(m, m, r, 0, 7); g.fill();
  }
  return { QUICK, DEFAULT, green, alike, light, preview, dist };
})();
if (typeof module !== 'undefined') module.exports = Balls;
