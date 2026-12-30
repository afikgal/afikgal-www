{
  const COLORS = ['#ffd24a', '#9bd8ff', '#9be6bb', '#d5bfff'], TALK = 10;
  const $ = id => document.getElementById(id), main = $('main');
  const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('rtr.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('rtr.' + k, JSON.stringify(v)); } catch { } } };
  let s = null, voiceOn = store.get('voice', true), ticker = 0, sayId = 0, lock = null;

  // ---------- voice ----------
  const synth = window.speechSynthesis;
  // Calls done once the line is spoken. Some phones never report the end, so a clock finishes the job.
  function say(text, done) {
    const id = ++sayId; let ended = false;
    const end = () => { if (ended) return; ended = true; clearTimeout(guard); if (id === sayId) done?.(); };
    const guard = setTimeout(end, voiceOn && synth ? 1500 + text.length * 95 : 0);
    if (!voiceOn || !synth) return;
    synth.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US';
    u.voice = synth.getVoices().find(v => v.lang === 'en-US' && v.default) || synth.getVoices().find(v => v.lang === 'en-US') || null;
    u.onend = end; synth.speak(u);
  }
  function hush() { sayId++; clearInterval(ticker); synth?.cancel(); }

  // ---------- drawing ----------
  function face(i, mood = 'shifty', cls = '') {
    const look = mood === 'shifty' ? (i % 2 ? -7 : 7) : 0, hat = [
      '<path d="M24 38Q30 8 60 10T96 38Q60 24 24 38Z"/>', '<path d="M20 52Q14 14 60 12T100 52Q92 30 60 32T20 52Z"/><circle cx="60" cy="10" r="10"/>',
      '<path d="M28 34 32 6 48 22 60 2 72 22 88 6 92 34Q60 22 28 34Z"/>', '<path d="M30 30h60V4H30Zm-14 0h88v9H16Z"/>'][i];
    const mouth = mood === 'happy' ? '<path d="M38 82Q60 112 82 82Z"/>' : mood === 'flat' ? '<path d="M44 90h32" class="l"/>' : '<path d="M42 92Q62 94 78 82" class="l"/>';
    return `<svg class="${cls}" viewBox="0 0 120 124" aria-hidden="true"><style>.l{fill:none;stroke:#2a1216;stroke-width:6;stroke-linecap:round}</style><circle cx="60" cy="68" r="48" fill="${COLORS[i]}" stroke="#2a1216" stroke-width="5"/><g fill="#2a1216">${hat}</g><g fill="#fff" stroke="#2a1216" stroke-width="4"><circle cx="42" cy="62" r="14"/><circle cx="78" cy="62" r="14"/></g><g fill="#2a1216"><circle cx="${42 + look}" cy="62" r="6"/><circle cx="${78 + look}" cy="62" r="6"/>${mouth}</g></svg>`;
  }
  const question = () => QUESTIONS.find(q => q.id === s.deck[s.round]);
  const fmt = (n, q = question()) => q.unit === 'year' ? String(Math.round(n)) : (n < 100 ? Math.round(n * 10) / 10 : Math.round(n)).toLocaleString('en-US');
  const full = (n, q = question()) => q.unit === 'year' ? fmt(n, q) : `${fmt(n, q)} ${q.unit}`;
  const names = ids => ids.map(i => s.players[i].name).join(' and ');
  const range = q => `between ${fmt(q.lo, q)} and ${fmt(q.hi, q)}`;
  const go = (label, fn) => { const b = main.querySelector('[data-go]'); b.textContent = label; b.onclick = fn; };
  const next = n => { hush(); R.step(s, question().a, n); store.set('game', s); show(); };
  const R = Rules;

  function screen(html, bg = '#f36c50') {
    document.body.style.setProperty('--bg', bg); main.innerHTML = html; scrollTo(0, 0);
    $('where').textContent = s && s.phase !== 'over' ? `Question ${s.round + 1} of ${s.deck.length}` : '';
    $('leave').hidden = !s; $('leave').textContent = 'Leave';
  }
  const scores = () => `<div class="scores">${s.players.map((p, i) => ({ ...p, i })).sort((a, b) => b.score - a.score).map(p => `<div style="--p:${COLORS[p.i]}"><span>${esc(p.name)}</span><span>${p.score}</span></div>`).join('')}</div>`;

  // ---------- start ----------
  function setup() {
    hush(); s = null; store.set('game', null);
    const old = store.get('players', []);
    screen(`<div class="faces">${[0, 1, 2, 3].map(i => face(i)).join('')}</div>
      <div><h1>Read the room</h1><p class="lead">Guess the number. Lie about it. Bet on everyone else.</p></div>
      <form id="form"><div class="card"><p><b>Who is playing?</b> Three or four people, one phone.</p>
      ${[0, 1, 2, 3].map(i => `<div class="row">${face(i, 'flat')}<input type="text" id="n${i}" maxlength="12" autocomplete="off" aria-label="Player ${i + 1} name" placeholder="${i < 3 ? 'Player ' + (i + 1) : 'Optional'}" value="${esc(old[i]?.name || '')}"><label><input type="checkbox" id="h${i}" ${old[i]?.hint ? 'checked' : ''}>Hints</label></div>`).join('')}
      <p class="small">Hints suit younger players. They privately see a smaller range to guess from.</p></div>
      <fieldset><legend>Questions</legend>${[3, 5, 8].map(n => `<label><input type="radio" name="r" value="${n}" ${n === 5 ? 'checked' : ''}>${n}</label>`).join('')}</fieldset>
      <p class="err" id="err" role="alert"></p><button>Start</button></form>
      <div class="card"><ol class="steps"><li>Secretly type your guess.</li><li>Tell everyone what you guessed. You have ${TALK} seconds, and you may lie.</li><li>Secretly bet on the <b>average of the other players' real guesses</b>.</li><li>Closest guess gets ${R.GUESS} points. Closest bet gets ${R.BET}.</li></ol></div>`);
    $('form').onsubmit = e => {
      e.preventDefault();
      const players = [0, 1, 2, 3].map(i => ({ name: $('n' + i).value.trim(), hint: $('h' + i).checked })).filter(p => p.name), err = $('err');
      if (players.length < 3) return err.textContent = 'Type at least three names.';
      if (new Set(players.map(p => p.name.toLowerCase())).size < players.length) return err.textContent = 'Two players have the same name.';
      store.set('players', players); begin(players, +new FormData(e.target).get('r'));
    };
  }
  function begin(players, rounds) {
    let used = store.get('used', []); if (used.length > QUESTIONS.length - rounds * 2) used = [];
    s = R.newGame(players, rounds, QUESTIONS, used); store.set('used', [...used, ...s.deck]); store.set('game', s);
    navigator.wakeLock?.request('screen').then(l => lock = l).catch(() => { });
    show();
  }

  // ---------- one screen per phase ----------
  const views = {
    question() {
      const q = question();
      screen(`<div class="grow"><h2 class="ask">${esc(q.q)}</h2><p class="lead">The answer is ${range(q)}.</p></div><button class="quiet" id="again">Hear it again</button><button data-go></button>`);
      const read = () => say(`${s.round ? 'Next question.' : 'Welcome to Read the Room.'} ${q.q} The answer is ${range(q)}.`);
      $('again').onclick = read; read(); go(`Pass to ${s.players[R.seat(s)].name}`, () => next());
    },
    guess() { secret('guess'); },
    table() {
      const first = s.players[R.seat(s)].name;
      screen(`<div class="grow center"><div class="faces">${s.players.map((_, i) => face(i)).join('')}</div><h2>Put the phone where everyone can see it</h2><p class="lead">Take turns saying what you guessed. The truth is optional.</p></div><button data-go></button>`);
      say(`All guesses are in. Put the phone in the middle. ${first} talks first.`); go('Start talking', () => next());
    },
    claim() {
      const i = R.seat(s), p = s.players[i];
      screen(`<div class="grow center">${face(i, 'shifty', 'solo')}<h2>${esc(p.name)}, what did you guess?</h2><p class="big" id="clock" aria-hidden="true">${TALK}</p><p>Truth or lie. Keep a straight face.</p></div><button data-go></button>`, COLORS[i]);
      go('Done', () => next());
      say(`${p.name}, what did you guess?`, () => { let t = TALK; ticker = setInterval(() => { if (--t <= 0) next(); else $('clock').textContent = t; }, 1000); });
    },
    bet() { secret('bet'); },
    answer() {
      const q = question(), win = s.result.guessWin;
      screen(`<div class="center"><p class="lead">${esc(q.q)}</p><p class="big">${fmt(q.a)}</p>${q.unit === 'year' ? '' : `<p class="lead">${esc(q.unit)}</p>`}</div>
        <div class="card track"><p class="small">What everyone really guessed. The dark line is the answer.</p>${track(s.guesses, s.guesses.map(() => q.a), win, R.GUESS)}</div><p>${esc(q.fact)}</p><button data-go></button>`);
      say(`The answer is ${full(q.a)}. ${names(win)} ${win.length > 1 ? 'were' : 'was'} closest. ${q.fact}`); go('See the bets', () => next());
    },
    bets() {
      const r = s.result, win = r.betWin, last = s.round + 1 === s.deck.length;
      screen(`<h2>${esc(names(win))} read the room</h2><div class="card track"><p class="small">Dot: your bet. Dark line: the average of the others' guesses.</p>${track(s.bets, r.averages, win, R.BET, true)}</div>${scores()}<button data-go></button>`);
      say(`${names(win)} made the best bet, for ${R.BET} points.`); go(last ? 'Final score' : 'Next question', () => next());
    },
    over() {
      const top = R.leaders(s), line = top.length > 1 ? `${names(top)} tie` : `${names(top)} wins`;
      screen(`<div class="grow center"><div class="faces">${top.map(i => face(i, 'happy', 'solo')).join('')}</div><h1>${esc(line)}</h1></div>${scores()}<button data-go></button><button class="quiet" id="change">Change players</button>`);
      say(`${line}, with ${s.players[top[0]].score} points. Everyone else, work on your lying.`);
      const old = s; go('Play again', () => { hush(); begin(old.players, old.deck.length); }); $('change').onclick = setup;
    },
  };
  function track(values, targets, win, points, showTarget) {
    const q = question(), at = n => 100 * (n - q.lo) / (q.hi - q.lo);
    return s.players.map((p, i) => `<div><div class="who"><span>${esc(p.name)}${win.includes(i) ? `<span class="pts">+${points}</span>` : ''}</span><b>${fmt(values[i])}${showTarget ? ` <span class="small">(average ${fmt(targets[i])})</span>` : ''}</b></div><div class="line"><i class="mark" style="left:${at(targets[i])}%"></i><i class="dot" style="left:${at(values[i])}%;background:${COLORS[i]}"></i></div></div>`).join('');
  }

  // A closed screen first, so the player before cannot leave a number showing and nobody sees the next one's.
  function secret(kind) {
    const i = R.seat(s), p = s.players[i];
    screen(`<div class="grow center">${face(i, 'flat', 'solo')}<h2>Pass the phone to ${esc(p.name)}</h2><p class="lead">Everyone else, look away.</p></div><button data-go></button>`, COLORS[i]);
    if (kind === 'bet' && !s.turn) say(`Time to bet. Pass the phone to ${p.name}.`); else say(`Pass the phone to ${p.name}.`);
    go(`I'm ${p.name}`, () => { hush(); entry(kind, i, p); });
  }
  function entry(kind, i, p) {
    const q = question(), others = s.players.filter((_, j) => j !== i).map(o => esc(o.name)), [lo, hi] = s.hints[s.round];
    const list = others.slice(0, -1).join(', ') + ' and ' + others.at(-1);
    screen(`<form id="form" class="grow"><p class="${kind === 'bet' ? '' : 'lead'}">${esc(q.q)}</p>${kind === 'guess' ? `<h2>Your secret guess</h2><p>It must be ${range(q)}.</p>${p.hint ? `<p class="card"><b>Your hint:</b> it is between ${fmt(lo)} and ${fmt(hi)}. Keep it to yourself.</p>` : ''}`
      : `<h2>Bet on the others</h2><p>What is the average of what ${list} really guessed? Think of a number in the middle of theirs. Who was lying?</p><p>You guessed ${fmt(s.guesses[i])}. It does not count here.</p>`}
      <input type="text" id="num" inputmode="numeric" autocomplete="off" maxlength="9" aria-label="Your ${kind}"><p class="err center" id="err" role="alert"></p><button>Lock it in</button></form>`, COLORS[i]);
    $('num').focus();
    $('form').onsubmit = e => { e.preventDefault(); const r = R.parse($('num').value, q); if (r.error) return $('err').textContent = r.error === 'range' ? `Pick a number ${range(q)}.` : r.error; next(r.n); };
  }
  const show = () => { clearInterval(ticker); views[s.phase](); };

  // ---------- bar and boot ----------
  const muteLabel = () => $('mute').textContent = voiceOn ? 'Voice on' : 'Voice off';
  $('mute').onclick = () => { voiceOn = !voiceOn; store.set('voice', voiceOn); if (!voiceOn) synth?.cancel(); muteLabel(); };
  $('leave').onclick = e => { if (e.target.textContent === 'Leave') { e.target.textContent = 'Tap again to leave'; setTimeout(() => { e.target.textContent = 'Leave'; }, 3000); } else { lock?.release?.(); setup(); } };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && s) navigator.wakeLock?.request('screen').then(l => lock = l).catch(() => { }); });
  synth?.getVoices(); muteLabel();
  const saved = store.get('game', null);
  if (saved?.deck?.every(id => QUESTIONS.some(q => q.id === id)) && saved.phase !== 'over') {
    s = saved; screen(`<div class="grow center"><div class="faces">${s.players.map((_, i) => face(i)).join('')}</div><h2>Game in progress</h2><p class="lead">${esc(names(s.players.map((_, i) => i)))}</p></div><button data-go></button><button class="quiet" id="fresh">New game</button>`);
    go('Carry on', show); $('fresh').onclick = setup;
  } else setup();
}
