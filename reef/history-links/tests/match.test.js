const test = require('node:test'), assert = require('node:assert');
const G = require('../engine.js'), M = require('../match.js');
const who = n => ({ name: n, level: 'kid', look: { main: '#ffffff', stripe: null } });
const hole = { groundY: () => 0 };
const fresh = () => { const s = M.newMatch('AAAAA', who('A')); M.join(s, who('B')); M.startHole(s, hole); return s; };

test('both players start a hole at once', () => { const s = fresh(); assert.deepEqual(s.players.map(q => q.phase), ['start', 'start']); });
test('the hole is done only when both are in', () => {
  const s = fresh(); M.finish(s, 0, true, 3); assert.equal(M.holeDone(s), false); M.finish(s, 1, true, 3); assert.equal(M.holeDone(s), true);
});
test('fewer strokes earns the bonus; a tie earns none', () => {
  const s = fresh(); s.players[0].strokes = 4; s.players[1].strokes = 2; M.finish(s, 0, true, 3); M.finish(s, 1, true, 3);
  const before = s.players[1].gold; M.endHole(s); assert.equal(s.players[1].gold, before + G.FIRST); assert.equal(s.phase, 'shop');
  M.startHole(s, hole); s.players[0].strokes = s.players[1].strokes = 3; M.finish(s, 0, true, 3); M.finish(s, 1, true, 3); const g = s.players.map(q => q.gold); M.endHole(s); assert.deepEqual(s.players.map(q => q.gold), g);
});
test('holing out beats picking up at the cap', () => {
  const s = fresh(); s.players[0].strokes = s.players[1].strokes = G.CAP; M.finish(s, 0, false, 3); M.finish(s, 1, true, 3); M.endHole(s); assert.equal(s.players[1].last.extra, G.FIRST);
});
test('third hole ends the match', () => { const s = fresh(); s.holeNo = G.ROUND - 1; M.finish(s, 0, true, 3); M.finish(s, 1, true, 3); M.endHole(s); assert.equal(s.phase, 'final'); });
test('merge keeps the newer record of each player, in either order', () => {
  const s = fresh(); s.phase = 'shop'; const a = structuredClone(s), b = structuredClone(s);
  a.players[0].gold = 5; M.touch(a, 0); b.players[1].gold = 7; M.touch(b, 1);
  for (const m of [M.merge(a, b), M.merge(b, a)]) assert.deepEqual(m.players.map(q => q.gold), [5, 7]);
});
test('history and geography words take turns and do not repeat until a pile is used up', () => {
  const q = fresh().players[0], got = []; for (let i = 0; i < 12; i++) got.push(M.drawWord(q, 'kid', { h: 6, g: 6 }));
  assert.deepEqual(got.map(w => w.t).join(''), 'hghghghghghg'); for (const t of 'hg') assert.equal(new Set(got.filter(w => w.t === t).map(w => w.i)).size, 6);
});
test('a ball without a second color is solid', () => { assert.equal(M.profile({ look: { main: '#ffffff', style: 'dots' } }).look.style, 'solid'); assert.equal(M.profile({ look: { main: '#ffffff', stripe: '#000000', style: 'swirl' } }).look.style, 'swirl'); });
test('outside values are cleaned', () => { const p = M.profile({ name: 'x'.repeat(40), level: 'boss', look: { main: 'red"><img>', stripe: '#123456' } }); assert.equal(p.name.length, 12); assert.equal(p.level, 'kid'); assert.equal(p.look.main, '#ffffff'); assert.equal(p.look.stripe, '#123456'); });

const local = mode => { const s = M.newLocal(mode, mode === 'duo' ? [{ name: 'Ann' }, { name: 'Bo' }] : [{ name: 'Ann' }]); M.openShop(s); return s; };
test('on one computer players take a whole hole each and the first swaps', () => {
  const s = local('duo'); M.startHole(s, hole); assert.deepEqual([s.turn, ...s.players.map(q => q.phase)], [0, 'pass', 'wait']);
  M.finish(s, 0, true, 3); assert.equal(M.nextUp(s), true); assert.deepEqual([s.turn, s.players[1].phase], [1, 'pass']);
  M.finish(s, 1, true, 3); assert.equal(M.nextUp(s), false); M.endHole(s); assert.equal(s.turn, 1); M.startHole(s, hole); assert.deepEqual([s.turn, ...s.players.map(q => q.phase)], [1, 'wait', 'pass']);
});
test('the shop takes one player at a time', () => { const s = local('duo'); assert.equal(M.ready(s, 0), false); assert.equal(s.turn, 1); assert.equal(M.ready(s, 1), true); });
test('one player: no pass screen, no bonus, no discount, score against par', () => {
  const s = local('solo'); assert.equal(M.ready(s, 0), true); M.startHole(s, hole); assert.equal(s.players[0].phase, 'start');
  s.players[0].strokes = 4; M.finish(s, 0, true, 3); const g = s.players[0].gold; M.endHole(s); assert.equal(s.players[0].gold, g); assert.equal(M.trailing(s, 0), false);
  assert.equal(M.toPar(s, 0), 4 - s.course.reduce((n, i) => n + G.HOLES[i].par, 0));
});
