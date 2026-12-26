const test = require('node:test'), assert = require('node:assert');
const G = require('../engine.js'), M = require('../match.js');
const who = n => ({ name: n, level: 'kid', look: { main: '#ffffff', stripe: null } });
const hole = { groundY: () => 0 };
const fresh = () => { const s = M.newMatch('AAAAA', who('A')); M.join(s, who('B')); M.startHole(s, hole); return s; };

test('turns alternate, and a finished player is skipped', () => {
  const s = fresh(); assert.equal(s.turn, 0);
  M.pass(s); assert.equal(s.turn, 1); assert.equal(s.players[1].phase, 'start'); assert.equal(s.players[0].phase, 'wait');
  M.finish(s, 1, true, 3); assert.ok(M.pass(s)); assert.equal(s.turn, 0);
  assert.ok(M.pass(s)); assert.equal(s.turn, 0); assert.equal(s.players[0].phase, 'start');
  M.finish(s, 0, true, 3); assert.equal(M.pass(s), false);
});
test('a banked hit survives the pass', () => {
  const s = fresh(); s.players[0].hits = 1; M.pass(s); M.pass(s); assert.equal(s.players[0].hits, 1);
});
test('fewer strokes earns the bonus and the next first turn; a tie earns none', () => {
  const s = fresh(); s.players[0].strokes = 4; s.players[1].strokes = 2; M.finish(s, 0, true, 3); M.finish(s, 1, true, 3);
  const before = s.players[1].gold; M.endHole(s); assert.equal(s.players[1].gold, before + G.FIRST); assert.equal(s.first, 1); assert.equal(s.phase, 'shop');
  M.startHole(s, hole); assert.equal(s.turn, 1);
  s.players[0].strokes = s.players[1].strokes = 3; M.finish(s, 0, true, 3); M.finish(s, 1, true, 3); const g = s.players.map(q => q.gold); M.endHole(s); assert.deepEqual(s.players.map(q => q.gold), g); assert.equal(s.first, 1);
});
test('holing out beats picking up at the cap', () => {
  const s = fresh(); s.players[0].strokes = s.players[1].strokes = G.CAP; M.finish(s, 0, false, 3); M.finish(s, 1, true, 3); M.endHole(s); assert.equal(s.first, 1);
});
test('third hole ends the match', () => { const s = fresh(); s.holeNo = G.ROUND - 1; M.finish(s, 0, true, 3); M.finish(s, 1, true, 3); M.endHole(s); assert.equal(s.phase, 'final'); });
test('merge keeps the newer record of each player, in either order', () => {
  const s = fresh(); s.phase = 'shop'; const a = structuredClone(s), b = structuredClone(s);
  a.players[0].gold = 5; M.touch(a, 0); b.players[1].gold = 7; M.touch(b, 1);
  for (const m of [M.merge(a, b), M.merge(b, a)]) assert.deepEqual(m.players.map(q => q.gold), [5, 7]);
});
test('words do not repeat until the bank is used up', () => { const s = fresh(), seen = new Set(); for (let i = 0; i < 10; i++) seen.add(M.drawWord(s, 'kid', 10).i); assert.equal(seen.size, 10); M.drawWord(s, 'kid', 10); });
test('outside values are cleaned', () => { const p = M.profile({ name: 'x'.repeat(40), level: 'boss', look: { main: 'red"><img>', stripe: '#123456' } }); assert.equal(p.name.length, 12); assert.equal(p.level, 'kid'); assert.equal(p.look.main, '#ffffff'); assert.equal(p.look.stripe, '#123456'); });
