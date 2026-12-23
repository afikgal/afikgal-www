const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const T = require('../src/svgtools.js');

const read = (f) => fs.readFileSync(path.join(__dirname, '..', 'assets', f), 'utf8');
const racer = read('racer.svg'), monster = read('monster.svg'), poo = read('poo.svg');

test('shade: mixes toward white and black, keeps valid hex', () => {
  assert.equal(T.shade('#000000', 0.5), '#808080');
  assert.equal(T.shade('#FFFFFF', -0.5), '#808080');
  assert.equal(T.shade('#123456', 0), '#123456');
  assert.throws(() => T.shade('red', 0.1));
});

test('normalize: removes prolog and comments, sets explicit size once', () => {
  for (const s of [racer, monster, poo]) {
    const n = T.normalize(s, 256);
    assert.ok(!n.includes('<?xml'));
    assert.ok(!n.includes('<!--'));
    const tag = n.match(/<svg\b[^>]*>/)[0];
    assert.equal((tag.match(/\swidth=/g) || []).length, 1);
    assert.equal((tag.match(/\sheight=/g) || []).length, 1);
    assert.ok(tag.includes('width="256"'));
    assert.ok(tag.includes('viewBox'));
  }
});

test('uploaded SVGs contain the palette the recolor relies on', () => {
  for (const c of Object.values(T.RACER)) assert.ok(new RegExp(c, 'i').test(racer), c);
  for (const c of Object.values(T.MONSTER)) assert.ok(new RegExp(c, 'i').test(monster), c);
});

test('recolorRacer: every original body color is replaced by the chosen color family', () => {
  const out = T.recolorRacer(racer, '#3366FF');
  for (const c of Object.values(T.RACER)) assert.ok(!new RegExp(c, 'i').test(out), c + ' left over');
  assert.ok(out.includes('#3366FF'));
  assert.ok(out.includes(T.shade('#3366FF', -0.22)));
  assert.ok(out.includes(T.shade('#3366FF', 0.3)));
});

test('recolorRacer clear: body paths become see-through, everything else stays solid', () => {
  const solid = T.recolorRacer(racer, '#3366FF');
  const clear = T.recolorRacer(racer, '#3366FF', true);
  assert.ok(!solid.includes('fill-opacity'));
  const glassy = (clear.match(/fill-opacity:0\.42/g) || []).length;
  const bodyPaths = (racer.match(/fill:#(FF6464|D2555A|FF8B8B)/gi) || []).length;
  assert.equal(glassy, bodyPaths, 'every body-colored path is see-through');
  assert.ok(clear.includes('fill:#464655;'), 'tyres stay solid');
  assert.ok(T.dataUrl(T.normalize(clear, 200)).startsWith('data:image/svg+xml'));
});

test('recolorMonster: body + shade take the chosen color, spiky tires turn dark', () => {
  const out = T.recolorMonster(monster, '#00AA55');
  for (const c of Object.values(T.MONSTER)) assert.ok(!new RegExp(c, 'i').test(out), c + ' left over');
  assert.ok(out.includes('#00AA55'));
  assert.ok(out.includes('#3A3A3A'));
});

test('recolor output is still well-formed enough to parse as one <svg> element', () => {
  for (const out of [T.recolorRacer(T.normalize(racer, 200), '#ABCDEF'), T.recolorMonster(T.normalize(monster, 200), '#ABCDEF')]) {
    assert.equal((out.match(/<svg\b/g) || []).length, 1);
    assert.equal((out.match(/<\/svg>/g) || []).length, 1);
    assert.ok(T.dataUrl(out).startsWith('data:image/svg+xml'));
  }
});
