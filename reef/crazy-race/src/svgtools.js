/* Crazy Race — SVG helpers: clean up uploaded SVGs and recolor the carts. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CRSvg = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Original palette in the uploaded files.
  const RACER = { body: '#FF6464', dark: '#D2555A', light: '#FF8B8B' };
  const MONSTER = { body: '#FFE100', dark: '#FFA800', tire: '#FECC00' };

  function clamp(v) { return Math.max(0, Math.min(255, Math.round(v))); }
  function parseHex(hex) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex);
    if (!m) throw new Error('bad color ' + hex);
    const n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function toHex(rgb) { return '#' + rgb.map((v) => clamp(v).toString(16).padStart(2, '0')).join('').toUpperCase(); }
  // amount > 0 mixes toward white, < 0 toward black.
  function shade(hex, amount) {
    const rgb = parseHex(hex);
    const t = amount > 0 ? 255 : 0, k = Math.abs(amount);
    return toHex(rgb.map((v) => v + (t - v) * k));
  }

  function replaceColor(svg, from, to) {
    return svg.replace(new RegExp(from.replace('#', '#'), 'gi'), to);
  }

  // Strip XML prolog/comments and force explicit pixel size so <img>/canvas rasterize crisply.
  function normalize(svg, size) {
    let s = svg.replace(/<\?xml[^>]*\?>/g, '').replace(/<!--[\s\S]*?-->/g, '').trim();
    s = s.replace(/<svg\b([^>]*)>/, (m, attrs) => {
      const cleaned = attrs.replace(/\s(width|height)="[^"]*"/g, '');
      return '<svg' + cleaned + ` width="${size}" height="${size}">`;
    });
    return s;
  }

  // clear = true makes the body see-through (glass); wheels and windows stay solid.
  const GLASS = ';fill-opacity:0.42';
  function recolorRacer(svg, color, clear) {
    const op = clear ? GLASS : '';
    let s = replaceColor(svg, RACER.dark, '%%DARK%%');
    s = replaceColor(s, RACER.light, '%%LIGHT%%');
    s = replaceColor(s, RACER.body, color + op);
    return s.replace(/%%DARK%%/g, shade(color, -0.22) + op).replace(/%%LIGHT%%/g, shade(color, 0.3) + op);
  }

  function recolorMonster(svg, color) {
    let s = replaceColor(svg, MONSTER.dark, '%%DARK%%');
    s = replaceColor(s, MONSTER.tire, '#3A3A3A');
    s = replaceColor(s, MONSTER.body, color);
    return s.replace(/%%DARK%%/g, shade(color, -0.22));
  }

  function dataUrl(svg) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }

  return { RACER, MONSTER, GLASS, shade, parseHex, normalize, recolorRacer, recolorMonster, dataUrl };
});
