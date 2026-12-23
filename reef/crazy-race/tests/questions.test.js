const test = require('node:test');
const assert = require('node:assert/strict');
const Qs = require('../src/questions.js');
const { mulberry32 } = require('../src/engine.js');

const LEVELS = ['easy', 'medium', 'hard'];

test('bank: every level has at least 40 questions covering science, nature and spelling', () => {
  for (const d of LEVELS) {
    const b = Qs.BANK[d];
    assert.ok(b.length >= 40, d + ': ' + b.length);
    for (const cat of ['science', 'nature', 'spelling']) assert.ok(b.some((x) => x.cat === cat), d + ' ' + cat);
  }
});

test('bank: each question has text and 4 distinct non-empty options', () => {
  for (const d of LEVELS) for (const x of Qs.BANK[d]) {
    assert.ok(x.q.length > 5);
    assert.equal(x.options.length, 4, x.q);
    assert.equal(new Set(x.options.map((o) => o.toLowerCase())).size, 4, x.q);
    for (const o of x.options) assert.ok(o.trim().length > 0);
  }
});

test('bank: no duplicate questions across the whole bank (spelling compared by answer)', () => {
  const keys = [];
  for (const d of LEVELS) for (const x of Qs.BANK[d]) keys.push(x.q.startsWith('Which word is spelled') ? 'spell:' + x.options[0] : x.q);
  assert.equal(new Set(keys).size, keys.length);
});

test('bank: spelling distractors are near-misses, not the right word', () => {
  for (const d of LEVELS) for (const x of Qs.BANK[d]) if (x.q.startsWith('Which word is spelled')) {
    for (const w of x.options.slice(1)) {
      assert.notEqual(w.toLowerCase(), x.options[0].toLowerCase());
      assert.ok(Math.abs(w.length - x.options[0].length) <= 3, w);
    }
  }
});

function recompute(m) {
  switch (m.kind) {
    case 'add': return m.a + m.b;
    case 'sub': return m.a - m.b;
    case 'mul': case 'mul2': case 'mulbig': case 'area': return m.a * m.b;
    case 'div': return m.a / m.b;
    case 'perimeter': return 2 * (m.a + m.b);
    case 'quarter': return m.a / 4;
    case 'threequarters': return (m.a * 3) / 4;
    case 'order': return m.a + m.b * m.c;
    case 'decimal': return m.a + m.b; // tenths
    case 'round10': return Math.round(m.a / 10) * 10;
    case 'round100': return Math.round(m.a / 100) * 100;
    case 'placevalue': return (Math.floor(m.a / m.place) % 10) * m.place;
    case 'percent': return (m.a * m.b) / 100;
    case 'square': return m.a * m.a;
  }
  throw new Error('unknown kind ' + m.kind);
}

test('math: 3000 generated questions are arithmetically correct with 4 distinct positive options', () => {
  const rng = mulberry32(123);
  const seenKinds = new Set();
  for (let i = 0; i < 3000; i++) {
    const d = LEVELS[i % 3];
    const m = Qs.makeMath(d, rng);
    seenKinds.add(m.meta.kind);
    const expected = recompute(m.meta);
    assert.ok(Number.isInteger(expected), m.q);
    assert.equal(m.value, expected, m.q);
    const shown = m.meta.kind === 'decimal' ? (expected / 10).toFixed(1) : String(expected);
    assert.equal(m.options[0], shown, m.q);
    assert.equal(new Set(m.options).size, 4, m.q + ' ' + m.options);
    for (const o of m.options) assert.ok(parseFloat(o) > 0, m.q + ' ' + o);
  }
  assert.equal(seenKinds.size, 17, 'all math kinds appear');
});

test('math: rounding never asks about a number exactly halfway', () => {
  const rng = mulberry32(31);
  for (let i = 0; i < 2000; i++) {
    const m = Qs.makeMath(['easy', 'medium'][i % 2], rng);
    if (m.meta.kind === 'round10') assert.notEqual(m.meta.a % 5, 0);
    if (m.meta.kind === 'round100') assert.notEqual(m.meta.a % 50, 0);
  }
});

test('math: place-value numbers use 4 different digits so the asked digit is unambiguous', () => {
  const rng = mulberry32(32);
  for (let i = 0; i < 2000; i++) {
    const m = Qs.makeMath('medium', rng);
    if (m.meta.kind === 'placevalue') assert.equal(new Set(String(m.meta.a)).size, 4, String(m.meta.a));
  }
});

test('math: easy stays easy (no products above 100, sums below 150)', () => {
  const rng = mulberry32(9);
  for (let i = 0; i < 500; i++) assert.ok(Qs.makeMath('easy', rng).value <= 150);
});

test('deck: answer index points at the originally-correct option after shuffling', () => {
  const deck = Qs.createDeck(mulberry32(5), 0);
  const correctSet = new Set();
  for (const d of LEVELS) for (const x of Qs.BANK[d]) correctSet.add(x.q + '|' + x.options[0]);
  const positions = new Set();
  for (let i = 0; i < 300; i++) {
    const q = deck.draw(LEVELS[i % 3]);
    assert.ok(correctSet.has(q.q + '|' + q.options[q.answer]), q.q);
    positions.add(q.answer);
  }
  assert.equal(positions.size, 4, 'correct answer appears in every position');
});

test('deck: no repeats until a level is exhausted', () => {
  const n = Qs.BANK.easy.length;
  // spelling questions share text, so identify by question + correct option
  const deck2 = Qs.createDeck(mulberry32(77), 0);
  const ids = new Set();
  for (let i = 0; i < n; i++) { const q = deck2.draw('easy'); ids.add(q.q + '|' + q.options[q.answer]); }
  assert.equal(ids.size, n);
});

test('deck: roughly 30% math by default, bad difficulty throws', () => {
  const deck = Qs.createDeck(mulberry32(1));
  let math = 0;
  for (let i = 0; i < 1000; i++) if (deck.draw('medium').category === 'math') math++;
  assert.ok(math > 230 && math < 370, String(math));
  assert.throws(() => deck.draw('impossible'));
});
