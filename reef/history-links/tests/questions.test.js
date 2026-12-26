const test = require('node:test'), assert = require('node:assert');
const banks = require('../questions.js');

for (const [name, bank] of Object.entries(banks)) test(name + ' is well formed', () => {
  assert.ok(bank.length >= 40);
  for (const x of bank) {
    assert.match(x.a, /^[A-Z]{3,13}$/, x.a);
    assert.ok(x.q && x.why && x.clue, x.a + ' is missing a part');
    for (const part of [x.q, x.clue]) assert.ok(!new RegExp('\\b' + x.a + '\\b', 'i').test(part), x.a + ' is given away: ' + part);
  }
  assert.equal(new Set(bank.map(x => x.a)).size, bank.length, 'an answer repeats');
});
