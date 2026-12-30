const test = require('node:test'), assert = require('node:assert');
const R = require('../rules.js'), Q = require('../questions.js');
const byId = id => Q.find(q => q.id === id), four = ['A', 'B', 'C', 'D'].map(name => ({ name }));

test('each question is complete and its answer is inside its range', () => {
  assert.equal(new Set(Q.map(q => q.id)).size, Q.length);
  for (const q of Q) { assert.ok(q.q.endsWith('?') && q.fact && q.unit && ['nature', 'history', 'science', 'fun'].includes(q.cat), q.id);
    assert.ok(Number.isInteger(q.a) && Number.isInteger(q.lo) && Number.isInteger(q.hi) && q.lo < q.a && q.a < q.hi, q.id); }
});
test('your own guess is left out of your average', () => assert.equal(R.othersAverage([999, 10, 20, 30], 0), 20));
test('closest guess gets 2, closest bet gets 3', () => {
  const r = R.judge([200, 300, 400], [340, 290, 100], 206); // averages 350, 300, 250
  assert.deepEqual(r.averages, [350, 300, 250]); assert.deepEqual(r.points, [5, 3, 0]);
});
test('ties are shared, above and below the answer', () => assert.deepEqual(R.judge([90, 110, 150], [1, 1, 1], 100).guessWin, [0, 1]));
test('hints hold the answer, stay in range and are narrower', () => {
  for (const q of Q) for (let i = 0; i < 200; i++) { const [lo, hi] = R.hint(q); assert.ok(lo >= q.lo && hi <= q.hi && lo <= q.a && q.a <= hi && hi - lo < (q.hi - q.lo) * .6, `${q.id} ${lo} ${hi}`); }
});
test('typed numbers', () => {
  const q = { lo: 10, hi: 5000 }; assert.equal(R.parse('1,200', q).n, 1200);
  for (const bad of ['', 'abc', '-5', '1.5', '9', '5001']) assert.ok(R.parse(bad, q).error, bad);
});
test('dealing avoids repeats and spreads the categories', () => {
  const first = R.deal(Q, 8), second = R.deal(Q, 8, first); assert.equal(new Set(first).size, 8);
  assert.equal(new Set(first.slice(0, 4).map(i => byId(i).cat)).size, 4); assert.ok(!second.some(i => first.includes(i)));
  assert.equal(new Set(R.deal(Q, 8, Q.map(q => q.id))).size, 8);
});
test('a whole game with 3 and 4 players: everyone acts, starters rotate, scores add up', () => {
  for (const n of [3, 4]) {
    const s = R.newGame(four.slice(0, n), 3, Q, []), starts = []; let sum = 0;
    while (s.phase !== 'over') {
      const q = byId(s.deck[s.round]); if (s.phase === 'guess' && !s.turn) starts.push(R.seat(s));
      R.step(s, q.a, q.lo + R.seat(s)); if (s.phase === 'answer') { assert.equal(s.guesses.filter(Number.isInteger).length, n); sum += s.result.points.reduce((a, b) => a + b); }
      JSON.parse(JSON.stringify(s));
    }
    assert.deepEqual(starts, [0, 1, 2]); assert.equal(s.players.reduce((a, p) => a + p.score, 0), sum); assert.ok(R.leaders(s).length);
  }
});
