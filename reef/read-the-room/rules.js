// Rules only: no screen, no voice. state is plain JSON so a refresh can pick it up again.
const Rules = (() => {
  const GUESS = 2, BET = 3, EPS = 1e-9;
  const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
  const othersAverage = (guesses, i) => mean(guesses.filter((_, j) => j !== i));
  function shuffle(a, rnd = Math.random) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // Questions from every category in turn. Ones already played come back only when the fresh ones run out.
  function deal(bank, n, used = [], rnd = Math.random) {
    const cats = shuffle([...new Set(bank.map(q => q.cat))], rnd), old = new Set(used);
    const piles = cats.map(c => { const all = shuffle(bank.filter(q => q.cat === c), rnd); return [...all.filter(q => !old.has(q.id)), ...all.filter(q => old.has(q.id))]; });
    return Array.from({ length: n }, (_, i) => piles[i % cats.length][Math.floor(i / cats.length)].id);
  }

  // A smaller range for a player who asked for hints. The answer sits at a random place inside it, never reliably in the middle.
  function hint(q, rnd = Math.random) {
    const w = (q.hi - q.lo) * .35, lo = q.a - w * (.2 + .6 * rnd()), step = q.unit === 'year' ? 5 : 10 ** Math.max(0, Math.floor(Math.log10(w)) - 1);
    return [Math.max(q.lo, Math.floor(lo / step) * step), Math.min(q.hi, Math.ceil((lo + w) / step) * step)];
  }

  function newGame(players, rounds, bank, used, rnd = Math.random) {
    const deck = deal(bank, rounds, used, rnd), byId = id => bank.find(q => q.id === id);
    return { players: players.map(p => ({ name: p.name, hint: !!p.hint, score: 0 })), deck, hints: deck.map(id => hint(byId(id), rnd)), round: 0, phase: 'question', turn: 0, guesses: [], bets: [], result: null };
  }
  // Someone new starts each round, because speaking last is an advantage.
  const seat = s => (s.turn + s.round) % s.players.length;

  function parse(text, q) {
    const t = String(text).replace(/[,\s]/g, '');
    if (!/^\d+$/.test(t)) return { error: 'Type a whole number.' };
    const n = +t; return n < q.lo || n > q.hi ? { error: 'range' } : { n };
  }
  const closest = (values, targets) => { const d = values.map((v, i) => Math.abs(v - targets[i])), m = Math.min(...d); return d.flatMap((x, i) => x <= m + EPS ? [i] : []); };
  function judge(guesses, bets, answer) {
    const averages = guesses.map((_, i) => othersAverage(guesses, i));
    const guessWin = closest(guesses, guesses.map(() => answer)), betWin = closest(bets, averages);
    return { averages, guessWin, betWin, points: guesses.map((_, i) => (guessWin.includes(i) ? GUESS : 0) + (betWin.includes(i) ? BET : 0)) };
  }

  const NEXT = { question: 'guess', guess: 'table', table: 'claim', claim: 'bet', bet: 'answer', answer: 'bets' };
  // Moves the game one step. n is the number typed, on guess and bet turns.
  function step(s, answer, n) {
    if (s.phase === 'over') return s;
    if (s.phase === 'guess') s.guesses[seat(s)] = n;
    if (s.phase === 'bet') s.bets[seat(s)] = n;
    if (['guess', 'claim', 'bet'].includes(s.phase) && ++s.turn < s.players.length) return s;
    s.turn = 0;
    if (s.phase === 'bets') {
      if (s.round + 1 >= s.deck.length) s.phase = 'over';
      else Object.assign(s, { round: s.round + 1, phase: 'question', guesses: [], bets: [], result: null });
      return s;
    }
    if (s.phase === 'bet') { s.result = judge(s.guesses, s.bets, answer); s.result.points.forEach((p, i) => s.players[i].score += p); }
    s.phase = NEXT[s.phase]; return s;
  }
  const leaders = s => { const m = Math.max(...s.players.map(p => p.score)); return s.players.flatMap((p, i) => p.score === m ? [i] : []); };
  return { GUESS, BET, othersAverage, deal, hint, newGame, seat, parse, judge, step, leaders };
})();
if (typeof module !== 'undefined') module.exports = Rules;
