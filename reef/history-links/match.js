// Rules of a match: scoring, words, turns, the shop, and how two copies of a match are merged.
// Two computers: both play at once; each changes only its own player record and the creator moves the match on.
// One computer (mode 'solo' or 'duo'): s.turn is the player at the keyboard, and each plays a whole hole in turn.
// No drawing or networking here, so it can be tested on its own. The state is plain JSON.
const Match = (() => {
  const G = typeof Golf !== 'undefined' ? Golf : require('./engine.js');
  const WRONG_MAX = 4, HINTS = 2, MISS_WAIT = 10;

  const blank = () => ({ strokes: 0, hits: 0, done: false, holed: false, usedCheat: false, phase: 'shop', timer: 0, cut: false, ready: false, ball: null, word: null, used: [], wrong: 0, hints: 0, heading: 0, power: 0, putt: false, club: null, lie: 'tee', say: ['', ''], wait: 0, until: 0 });
  const newPlayer = ({ name, level, look }) => ({ rev: 1, name, level, look, streak: 0, gold: G.PURSE, tier: 0, cheats: 0, card: [], missed: [], last: null, fx: [0, ''], decks: { h: [], g: [] }, topic: 'h', ...blank() });
  const newMatch = (id, creator) => ({ id, rev: 1, phase: 'lobby', holeNo: -1, course: [], players: [newPlayer(creator)] });

  const newLocal = (mode, profiles) => ({ id: 'local', rev: 1, mode, turn: 0, phase: 'lobby', holeNo: -1, course: [], players: profiles.map(newPlayer) });

  const touch = (s, p) => { s.players[p].rev++; }, share = s => { s.rev++; };

  // First shop visit of a new match (also used for "play again").
  function openShop(s, rand = Math.random) {
    s.phase = 'shop'; s.holeNo = -1; s.turn = 0; delete s.record; s.course = G.drawCourse(rand);
    s.players.forEach((q, p) => { const rev = q.rev, fx = q.fx; s.players[p] = { ...newPlayer(q), rev: rev + 1, fx }; }); share(s);
  }
  function join(s, guest, rand) { s.players[1] = newPlayer(guest); openShop(s, rand); }

  function startHole(s, hole) {
    s.holeNo++; s.phase = 'play'; if (s.mode) s.turn = s.holeNo % s.players.length; // who goes first swaps every hole
    s.players.forEach((q, p) => { const x = p ? 1.4 : -1.4; Object.assign(q, blank(), { phase: !s.mode ? 'start' : p !== s.turn ? 'wait' : s.mode === 'duo' ? 'pass' : 'start', ball: { ...G.newBall(hole), x, y: hole.groundY(x, 0) } }); touch(s, p); }); share(s);
  }

  // Words come from a history pile and a geography pile in turn. sizes is { h, g }.
  function drawWord(q, level, sizes, rand = Math.random) {
    const t = q.topic; q.topic = t === 'h' ? 'g' : 'h';
    let d = q.decks[t];
    if (!d.length) { d = q.decks[t] = Array.from({ length: sizes[t] }, (_, i) => i); for (let i = d.length - 1; i > 0; i--) { const j = rand() * (i + 1) | 0;[d[i], d[j]] = [d[j], d[i]]; } }
    return { lv: level, t, i: d.pop() };
  }

  // On one computer, hand the keyboard to whoever has not played this hole yet.
  function nextUp(s) {
    const p = s.players.findIndex(q => !q.done); if (p < 0) return false;
    s.turn = p; s.players[p].phase = 'pass'; touch(s, p); share(s); return true;
  }
  // On one computer the shop is visited one player at a time. True once everyone is ready.
  function ready(s, p) {
    s.players[p].ready = true; touch(s, p); const n = s.players.findIndex(q => !q.ready); if (n >= 0) s.turn = n; share(s); return n < 0;
  }
  // Strokes over (or under) par for a whole round.
  const toPar = (s, p) => total(s.players[p]) - s.course.reduce((n, i) => n + G.HOLES[i].par, 0);

  const holeDone = s => s.phase === 'play' && s.players.every(q => q.done);

  function finish(s, p, holed, par) {
    const q = s.players[p]; q.strokes = Math.min(q.strokes, G.CAP); q.done = true; q.holed = holed; q.phase = 'done'; q.hits = 0; if (holed && q.ball) q.ball.gone = true;
    const pay = G.goldFor(q.strokes, par, holed); q.gold += pay; q.last = { pay, extra: 0, name: G.scoreName(q.strokes, par, holed), strokes: q.strokes }; q.card.push({ s: q.strokes, g: pay }); touch(s, p);
  }

  // Both players are in. Fewer strokes earns the bonus.
  function endHole(s) {
    const score = q => q.holed ? q.strokes : G.CAP + 1, [a, b = a] = s.players.map(score); // alone, there is no one to beat
    if (a !== b) { const w = a < b ? 0 : 1, q = s.players[w]; q.gold += G.FIRST; q.last.extra = G.FIRST; q.card[q.card.length - 1].g += G.FIRST; }
    s.phase = s.holeNo >= G.ROUND - 1 ? 'final' : 'shop'; if (s.mode) s.turn = (s.holeNo + 1) % s.players.length;
    s.players.forEach((q, p) => { q.phase = 'shop'; q.ready = false; q.say = ['', '']; touch(s, p); }); share(s);
  }

  const total = q => q.card.reduce((n, c) => n + c.s, 0);
  const trailing = (s, p) => s.players.length === 2 && total(s.players[p]) > total(s.players[1 - p]);
  const price = (s, p, base) => trailing(s, p) ? Math.round(base * .75) : base;
  const items = (s, p) => { const q = s.players[p]; return [
    { id: 't1', name: 'Better ball', note: 'Smaller landing circle, truer putts', cost: price(s, p, G.BALLS[1].price), off: q.tier >= 1, own: q.tier === 1 ? 'Yours' : 'Have better' },
    { id: 't2', name: 'Best ball', note: 'Tiny landing circle, truest putts', cost: price(s, p, G.BALLS[2].price), off: q.tier >= 2, own: 'Yours' },
    { id: 'ch', name: 'Cheat', note: `Drop by the hole for one stroke${q.cheats ? `. You have ${q.cheats}` : ''}`, cost: price(s, p, G.CHEAT), off: false }]; };
  function buy(s, p, id) {
    const q = s.players[p]; if (s.phase !== 'shop' || q.ready) return false;
    const i = items(s, p).find(i => i.id === id); if (!i || i.off || q.gold < i.cost) return false;
    q.gold -= i.cost; if (id === 't1') q.tier = 1; else if (id === 't2') q.tier = 2; else q.cheats++; touch(s, p); return true;
  }
  const bothReady = s => s.players.length === 2 && s.players.every(q => q.ready);

  // Each side keeps a copy. The newer shared part wins, and the newer record of each player wins.
  function merge(mine, theirs) {
    if (!mine || mine.id !== theirs.id) return theirs;
    const base = theirs.rev > mine.rev ? theirs : mine, n = Math.max(mine.players.length, theirs.players.length);
    return { ...base, players: Array.from({ length: n }, (_, p) => { const a = mine.players[p], b = theirs.players[p]; return !a || (b && b.rev > a.rev) ? b : a; }) };
  }

  // What the other computer sends is shown on screen, so names, colors and levels are checked first.
  const hex = c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);
  const STYLES = ['solid', 'stripe', 'gradient', 'halves', 'dots', 'swirl'];
  const look = o => { const main = hex(o?.main) ? o.main : '#ffffff', second = hex(o?.stripe) ? o.stripe : null; let style = STYLES.includes(o?.style) ? o.style : second ? 'stripe' : 'solid'; if (!second) style = 'solid'; return { main, stripe: style === 'solid' ? null : second, style }; };
  const profile = o => ({ name: String(o?.name || '').trim().slice(0, 12) || 'Player', level: o?.level === 'adult' ? 'adult' : 'kid', look: look(o?.look) });

  return { WRONG_MAX, HINTS, MISS_WAIT, STYLES, newPlayer, newMatch, newLocal, nextUp, ready, toPar, openShop, join, startHole, drawWord, holeDone, finish, endHole, total, trailing, items, buy, bothReady, merge, profile, touch, share };
})();
if (typeof module !== 'undefined') module.exports = Match;
