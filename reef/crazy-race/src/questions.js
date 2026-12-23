/* Crazy Race — 5th-grade trivia. Bank entries list the correct option FIRST; decks shuffle them. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CRQuestions = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const S = 'science', N = 'nature', P = 'spelling';
  const spell = (c, a, b, d) => ({ q: 'Which word is spelled correctly?', options: [c, a, b, d], cat: P });

  const BANK = {
    easy: [
      { q: 'What do plants need from the sun to make their food?', options: ['Light', 'Sand', 'Wind', 'Salt'], cat: S },
      { q: 'Ice is water in which state of matter?', options: ['Solid', 'Liquid', 'Gas', 'Steam'], cat: S },
      { q: 'What force pulls a dropped ball down to the ground?', options: ['Gravity', 'Magnetism', 'Friction', 'Wind'], cat: S },
      { q: 'Which gas do people need to breathe in to stay alive?', options: ['Oxygen', 'Carbon dioxide', 'Helium', 'Neon'], cat: S },
      { q: 'At sea level, water boils at how many degrees Celsius?', options: ['100', '50', '0', '10'], cat: S },
      { q: 'Which organ pumps blood around your body?', options: ['Heart', 'Lungs', 'Liver', 'Stomach'], cat: S },
      { q: 'What is the closest star to Earth?', options: ['The Sun', 'Polaris', 'Sirius', 'The Moon'], cat: S },
      { q: 'Which tool measures temperature?', options: ['Thermometer', 'Ruler', 'Scale', 'Compass'], cat: S },
      { q: 'What shape is the Earth?', options: ['A sphere (ball)', 'A cube', 'A flat disk', 'A pyramid'], cat: S },
      { q: 'A caterpillar grows up to become a…', options: ['Butterfly', 'Bee', 'Beetle', 'Spider'], cat: N },
      { q: 'How many legs does a spider have?', options: ['8', '6', '4', '10'], cat: N },
      { q: 'Which of these animals is a mammal?', options: ['Dolphin', 'Shark', 'Salmon', 'Octopus'], cat: N },
      { q: 'What do bees collect from flowers to make honey?', options: ['Nectar', 'Leaves', 'Seeds', 'Bark'], cat: N },
      { q: 'Which is the largest ocean on Earth?', options: ['Pacific', 'Atlantic', 'Indian', 'Arctic'], cat: N },
      { q: 'A frog starts its life as a…', options: ['Tadpole', 'Chick', 'Cub', 'Caterpillar'], cat: N },
      { q: 'What do we call the natural home of an animal?', options: ['Habitat', 'Orbit', 'Fossil', 'Climate'], cat: N },
      spell('because', 'becuase', 'becaus', 'beacuse'),
      spell('friend', 'freind', 'frend', 'frined'),
      spell('beautiful', 'beutiful', 'beautifull', 'butiful'),
      spell('people', 'peeple', 'pepole', 'poeple'),
      spell('said', 'sed', 'siad', 'saide'),
      { q: 'What is the plural of "mouse"?', options: ['mice', 'mouses', 'meese', 'mices'], cat: P },
      { q: 'What is the path a planet takes around the Sun called?', options: ['Orbit', 'Crater', 'Comet', 'Galaxy'], cat: S },
      { q: 'Which sense do you use your nose for?', options: ['Smell', 'Taste', 'Touch', 'Hearing'], cat: S },
      { q: 'Which of these will a magnet pick up?', options: ['An iron nail', 'A wooden spoon', 'A glass marble', 'A plastic cup'], cat: S },
      { q: "Where does the Moon's light come from?", options: ['Sunlight bouncing off it', 'Its own fire', 'Lightning', "Earth's volcanoes"], cat: S },
      { q: 'How many planets are in our solar system?', options: ['8', '9', '7', '10'], cat: S },
      { q: 'Balls of ice that fall from the sky are called…', options: ['Hail', 'Fog', 'Dew', 'Mist'], cat: S },
      { q: 'Which body part helps you breathe?', options: ['Lungs', 'Kidneys', 'Bones', 'Stomach'], cat: S },
      { q: 'Which of these makes its own light?', options: ['A candle flame', 'A mirror', 'A window', 'A book'], cat: S },
      { q: 'Which animal lays eggs?', options: ['Chicken', 'Dog', 'Cow', 'Horse'], cat: N },
      { q: 'What do plant roots mostly take in?', options: ['Water', 'Sunlight', 'Sound', 'Heat'], cat: N },
      { q: 'Which animal carries its baby in a pouch?', options: ['Kangaroo', 'Zebra', 'Lion', 'Bear'], cat: N },
      { q: 'A baby cat is called a…', options: ['Kitten', 'Puppy', 'Calf', 'Cub'], cat: N },
      { q: 'What do fish use to breathe underwater?', options: ['Gills', 'Lungs', 'Fins', 'Scales'], cat: N },
      { q: 'Which bird cannot fly?', options: ['Penguin', 'Eagle', 'Robin', 'Parrot'], cat: N },
      { q: 'How many legs does an insect have?', options: ['6', '8', '4', '10'], cat: N },
      spell('school', 'skool', 'scool', 'schol'),
      spell('answer', 'anser', 'answr', 'ansewr'),
      spell('again', 'agen', 'agian', 'agin'),
      spell('color', 'colur', 'collor', 'culor'),
      { q: 'What is the plural of "child"?', options: ['children', 'childs', 'childes', 'childrens'], cat: P },
    ],
    medium: [
      { q: 'What is the center of an atom called?', options: ['Nucleus', 'Electron', 'Cell wall', 'Orbit'], cat: S },
      { q: 'Which part of a plant cell uses sunlight to make food?', options: ['Chloroplast', 'Nucleus', 'Cell membrane', 'Vacuole'], cat: S },
      { q: 'Which kind of rock forms when lava cools?', options: ['Igneous', 'Sedimentary', 'Metamorphic', 'Chalk'], cat: S },
      { q: 'Which planet is called the Red Planet?', options: ['Mars', 'Jupiter', 'Saturn', 'Mercury'], cat: S },
      { q: 'Water vapor turning back into liquid drops is called…', options: ['Condensation', 'Evaporation', 'Melting', 'Freezing'], cat: S },
      { q: 'A ramp is which simple machine?', options: ['Inclined plane', 'Lever', 'Pulley', 'Wheel and axle'], cat: S },
      { q: 'Which bones form a cage that protects your heart and lungs?', options: ['Ribs', 'Kneecaps', 'Toe bones', 'Jaw bones'], cat: S },
      { q: 'Which planet is closest to the Sun?', options: ['Mercury', 'Venus', 'Earth', 'Mars'], cat: S },
      { q: 'Which body system breaks down the food you eat?', options: ['Digestive', 'Respiratory', 'Skeletal', 'Nervous'], cat: S },
      { q: 'Animals that eat only plants are called…', options: ['Herbivores', 'Carnivores', 'Omnivores', 'Predators'], cat: N },
      { q: 'Which is the largest planet in our solar system?', options: ['Jupiter', 'Saturn', 'Earth', 'Neptune'], cat: N },
      { q: 'What job do mushrooms and other fungi do in a forest?', options: ['Break down dead plants and animals', 'Make food from sunlight', 'Carry pollen between flowers', 'Hunt insects'], cat: N },
      { q: 'A group of wolves is called a…', options: ['Pack', 'Herd', 'Flock', 'School'], cat: N },
      { q: 'Which of these animals is an amphibian?', options: ['Salamander', 'Lizard', 'Turtle', 'Snake'], cat: N },
      { q: 'How many chambers does the human heart have?', options: ['4', '2', '3', '6'], cat: N },
      { q: 'Which layer of the Earth do we live on?', options: ['Crust', 'Mantle', 'Outer core', 'Inner core'], cat: N },
      spell('necessary', 'neccessary', 'necesary', 'nessesary'),
      spell('separate', 'seperate', 'separete', 'seprate'),
      spell('receive', 'recieve', 'receeve', 'resieve'),
      spell('Wednesday', 'Wensday', 'Wednsday', 'Wedensday'),
      spell('February', 'Febuary', 'Febrary', 'Feburary'),
      spell('knowledge', 'knowlege', 'nowledge', 'knowledg'),
      spell('calendar', 'calender', 'calandar', 'calander'),
      spell('library', 'libary', 'liberry', 'librery'),
      { q: 'Fill the blank: "___ going to the park after school."', options: ["They're", 'Their', 'There', 'Thier'], cat: P },
      { q: 'A scientist who studies rocks is called a…', options: ['Geologist', 'Biologist', 'Astronomer', 'Chemist'], cat: S },
      { q: 'What force slows down a box sliding across the floor?', options: ['Friction', 'Gravity', 'Magnetism', 'Electricity'], cat: S },
      { q: 'Which planet is famous for its big, bright rings?', options: ['Saturn', 'Mars', 'Venus', 'Mercury'], cat: S },
      { q: 'What kind of energy does a moving car have?', options: ['Kinetic energy', 'Stored energy', 'Sound energy', 'Nuclear energy'], cat: S },
      { q: 'When the Moon blocks the Sun, it is called a…', options: ['Solar eclipse', 'Lunar eclipse', 'Full moon', 'Meteor shower'], cat: S },
      { q: 'Which organ controls your whole body?', options: ['Brain', 'Heart', 'Liver', 'Lungs'], cat: S },
      { q: 'Water freezes at how many degrees Celsius?', options: ['0', '32', '100', '10'], cat: S },
      { q: 'A material that lets electricity flow through it easily is a…', options: ['Conductor', 'Insulator', 'Magnet', 'Battery'], cat: S },
      { q: 'Which of these animals is a reptile?', options: ['Crocodile', 'Frog', 'Whale', 'Penguin'], cat: N },
      { q: 'Animals that are awake at night and sleep in the day are called…', options: ['Nocturnal', 'Hibernating', 'Carnivorous', 'Aquatic'], cat: N },
      { q: 'Bees help flowers make seeds by carrying…', options: ['Pollen', 'Seeds', 'Water', 'Leaves'], cat: N },
      { q: 'Which gas do plants take in from the air to make food?', options: ['Carbon dioxide', 'Oxygen', 'Helium', 'Neon'], cat: N },
      { q: 'Which animal can change its skin color to blend in?', options: ['Chameleon', 'Elephant', 'Giraffe', 'Horse'], cat: N },
      { q: 'Birds flying south for the winter is called…', options: ['Migration', 'Hibernation', 'Metamorphosis', 'Pollination'], cat: N },
      { q: 'A food chain usually starts with…', options: ['A plant', 'A lion', 'A hawk', 'A shark'], cat: N },
      spell('beginning', 'begining', 'beggining', 'biginning'),
      spell('believe', 'beleive', 'belive', 'beleave'),
      spell('different', 'diffrent', 'diferent', 'differant'),
      spell('government', 'goverment', 'govermint', 'guvernment'),
      spell('restaurant', 'resturant', 'restaraunt', 'restrant'),
      { q: 'Fill the blank: "The dog wagged ___ tail."', options: ['its', "it's", "its'", "its's"], cat: P },
    ],
    hard: [
      { q: 'What is the chemical formula for water?', options: ['H₂O', 'CO₂', 'O₂', 'NaCl'], cat: S },
      { q: 'Which gas do plants give off during photosynthesis?', options: ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Hydrogen'], cat: S },
      { q: 'Which part of a cell turns food into energy?', options: ['Mitochondria', 'Ribosome', 'Cell wall', 'Vacuole'], cat: S },
      { q: 'About how long does sunlight take to reach Earth?', options: ['About 8 minutes', 'About 8 seconds', 'About 8 hours', 'About 8 days'], cat: S },
      { q: 'What is the hardest natural mineral?', options: ['Diamond', 'Quartz', 'Topaz', 'Iron'], cat: S },
      { q: 'Sound travels fastest through which of these?', options: ['Steel', 'Water', 'Air', 'Empty space'], cat: S },
      { q: 'Which part of the eye changes size to let in more or less light?', options: ['Iris', 'Retina', 'Lens', 'Optic nerve'], cat: S },
      { q: 'Which planet takes the shortest time to go around the Sun?', options: ['Mercury', 'Venus', 'Mars', 'Earth'], cat: S },
      { q: 'At sea level, water boils at how many degrees Fahrenheit?', options: ['212', '100', '180', '32'], cat: S },
      { q: 'Which blood cells fight germs and infections?', options: ['White blood cells', 'Red blood cells', 'Platelets', 'Skin cells'], cat: S },
      { q: 'A caterpillar changing into a butterfly is called…', options: ['Metamorphosis', 'Photosynthesis', 'Migration', 'Hibernation'], cat: N },
      { q: 'Which biome usually gets the least rain?', options: ['Desert', 'Rainforest', 'Grassland', 'Temperate forest'], cat: N },
      { q: 'Which of these is NOT an insect?', options: ['Spider', 'Ant', 'Beetle', 'Grasshopper'], cat: N },
      { q: 'Trees that keep their leaves all year are called…', options: ['Evergreen', 'Deciduous', 'Seasonal', 'Hollow'], cat: N },
      { q: 'What is the largest animal living on Earth today?', options: ['Blue whale', 'African elephant', 'Giraffe', 'Whale shark'], cat: N },
      { q: 'Fossils are most often found in which kind of rock?', options: ['Sedimentary', 'Igneous', 'Metamorphic', 'Volcanic glass'], cat: N },
      spell('conscience', 'concience', 'consience', 'conscence'),
      spell('rhythm', 'rythm', 'rhythym', 'rhithm'),
      spell('occasion', 'ocassion', 'occassion', 'ocasion'),
      spell('definitely', 'definately', 'definitly', 'defenitely'),
      spell('embarrass', 'embarass', 'embaras', 'embarras'),
      spell('mischievous', 'mischievious', 'mischevious', 'mischevous'),
      spell('accommodate', 'accomodate', 'acommodate', 'acomodate'),
      { q: 'Which word means "to come before"?', options: ['precede', 'proceed', 'recede', 'concede'], cat: P },
      { q: "Which gas makes up most of Earth's air?", options: ['Nitrogen', 'Oxygen', 'Carbon dioxide', 'Hydrogen'], cat: S },
      { q: 'What is the smallest living unit that makes up all living things?', options: ['Cell', 'Atom', 'Organ', 'Tissue'], cat: S },
      { q: 'Which part of a plant makes seeds?', options: ['Flower', 'Root', 'Stem', 'Leaf'], cat: S },
      { q: 'A seesaw is which simple machine?', options: ['Lever', 'Pulley', 'Wedge', 'Screw'], cat: S },
      { q: 'The amount of matter in an object is called its…', options: ['Mass', 'Volume', 'Speed', 'Color'], cat: S },
      { q: 'A liquid turning into a gas is called…', options: ['Evaporation', 'Condensation', 'Freezing', 'Melting'], cat: S },
      { q: 'Which planet is the hottest?', options: ['Venus', 'Mercury', 'Mars', 'Jupiter'], cat: S },
      { q: "Which layer high in the sky blocks most of the Sun's harmful rays?", options: ['Ozone layer', 'Outer core', 'Mantle', 'Crust'], cat: S },
      { q: 'What is the largest organ of the human body?', options: ['Skin', 'Liver', 'Brain', 'Heart'], cat: S },
      { q: 'Which is the fastest animal on land?', options: ['Cheetah', 'Lion', 'Horse', 'Greyhound'], cat: N },
      { q: 'Animals with a backbone are called…', options: ['Vertebrates', 'Invertebrates', 'Insects', 'Mollusks'], cat: N },
      { q: 'Which of these is a decomposer?', options: ['Mushroom', 'Rabbit', 'Oak tree', 'Hawk'], cat: N },
      { q: 'How many hearts does an octopus have?', options: ['3', '1', '2', '8'], cat: N },
      { q: 'An animal that eats both plants and meat is a…', options: ['Omnivore', 'Herbivore', 'Carnivore', 'Producer'], cat: N },
      { q: 'Where do most earthquakes happen?', options: ['Where tectonic plates meet', 'Only in deserts', 'Only near the North Pole', 'In the middle of lakes'], cat: N },
      spell('privilege', 'priviledge', 'privelege', 'privilage'),
      spell('occurrence', 'occurence', 'occurrance', 'ocurrence'),
      spell('miniature', 'minature', 'miniture', 'minaiture'),
      spell('recommend', 'reccommend', 'recomend', 'reccomend'),
      spell('pronunciation', 'pronounciation', 'pronunsiation', 'pronunciasion'),
      { q: 'Which word means "to agree to take something"?', options: ['accept', 'except', 'expect', 'affect'], cat: P },
    ],
  };

  const randInt = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));

  function shuffle(arr, rng) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Build 3 wrong numeric answers near the right one. All values in "units" (integers).
  function distractors(value, offsets, rng) {
    const out = [];
    for (const o of shuffle(offsets, rng)) {
      const v = value + o;
      if (v > 0 && v !== value && out.indexOf(v) < 0) out.push(v);
      if (out.length === 3) break;
    }
    let k = 1;
    while (out.length < 3) { const v = value + 3 * k++; if (out.indexOf(v) < 0) out.push(v); }
    return out;
  }

  const fmt = (v, tenths) => (tenths ? (v / 10).toFixed(1) : String(v));

  function makeMath(difficulty, rng) {
    let q, value, meta, tenths = false, offsets;
    const kinds = {
      easy: ['add', 'sub', 'mul', 'round10'],
      medium: ['mul2', 'div', 'perimeter', 'quarter', 'round100', 'placevalue'],
      hard: ['mulbig', 'order', 'decimal', 'threequarters', 'area', 'percent', 'square'],
    }[difficulty];
    const kind = kinds[Math.floor(rng() * kinds.length)];
    if (kind === 'add') { const a = randInt(rng, 12, 89), b = randInt(rng, 11, 59); value = a + b; q = `${a} + ${b} = ?`; meta = { kind, a, b }; offsets = [1, -1, 10, -10, 2]; }
    else if (kind === 'sub') { const a = randInt(rng, 40, 99), b = randInt(rng, 11, a - 5); value = a - b; q = `${a} − ${b} = ?`; meta = { kind, a, b }; offsets = [1, -1, 10, -10, 2]; }
    else if (kind === 'mul') { const a = randInt(rng, 3, 10), b = randInt(rng, 3, 10); value = a * b; q = `${a} × ${b} = ?`; meta = { kind, a, b }; offsets = [a, -a, b, -b, 1, -1]; }
    else if (kind === 'mul2') { const a = randInt(rng, 12, 49), b = randInt(rng, 3, 9); value = a * b; q = `${a} × ${b} = ?`; meta = { kind, a, b }; offsets = [b, -b, 10, -10, a]; }
    else if (kind === 'div') { const b = randInt(rng, 3, 12), c = randInt(rng, 4, 12); value = c; q = `${b * c} ÷ ${b} = ?`; meta = { kind, a: b * c, b }; offsets = [1, -1, 2, -2]; }
    else if (kind === 'perimeter') { const a = randInt(rng, 4, 20), b = randInt(rng, 3, 15); value = 2 * (a + b); q = `A rectangle is ${a} cm long and ${b} cm wide. What is its perimeter in cm?`; meta = { kind, a, b }; offsets = [-(a + b), a * b - value, 2, -2]; }
    else if (kind === 'quarter') { const c = randInt(rng, 3, 25); value = c; q = `What is ¼ of ${4 * c}?`; meta = { kind, a: 4 * c }; offsets = [c, -1, 1, 2 * c - c]; }
    else if (kind === 'mulbig') { const a = randInt(rng, 11, 35), b = randInt(rng, 11, 25); value = a * b; q = `${a} × ${b} = ?`; meta = { kind, a, b }; offsets = [10, -10, a, -a, b, 100]; }
    else if (kind === 'order') { const a = randInt(rng, 2, 20), b = randInt(rng, 2, 9), c = randInt(rng, 2, 9); value = a + b * c; q = `${a} + ${b} × ${c} = ?`; meta = { kind, a, b, c }; offsets = [(a + b) * c - value, 1, -1, b]; }
    else if (kind === 'decimal') { const a = randInt(rng, 11, 89), b = randInt(rng, 11, 89); value = a + b; tenths = true; q = `${fmt(a, true)} + ${fmt(b, true)} = ?`; meta = { kind, a, b }; offsets = [10, -10, 1, -1, 100]; }
    else if (kind === 'threequarters') { const c = randInt(rng, 3, 20); value = 3 * c; q = `What is ¾ of ${4 * c}?`; meta = { kind, a: 4 * c }; offsets = [-2 * c, c, -c, 3]; }
    else if (kind === 'round10') { let a; do { a = randInt(rng, 12, 98); } while (a % 5 === 0); value = Math.round(a / 10) * 10; q = `Round ${a} to the nearest ten.`; meta = { kind, a }; offsets = [10, -10, a - value, 20]; }
    else if (kind === 'round100') { let a; do { a = randInt(rng, 120, 980); } while (a % 50 === 0); value = Math.round(a / 100) * 100; q = `Round ${a} to the nearest hundred.`; meta = { kind, a }; offsets = [100, -100, 200, Math.round(a / 10) * 10 - value]; }
    else if (kind === 'placevalue') {
      const digits = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rng).slice(0, 4), a = Number(digits.join(''));
      const place = [10, 100][Math.floor(rng() * 2)], d = Math.floor(a / place) % 10;
      value = d * place; q = `In the number ${a.toLocaleString('en-US')}, what is the value of the digit ${d}?`; meta = { kind, a, place };
      offsets = [d - value, d * 10 - value, d * 100 - value, d * 1000 - value].filter((o) => o !== 0);
    }
    else if (kind === 'percent') { const pc = [10, 25, 50][Math.floor(rng() * 3)], a = 20 * randInt(rng, 2, 20); value = (a * pc) / 100; q = `What is ${pc}% of ${a}?`; meta = { kind, a, b: pc }; offsets = [value, -Math.floor(value / 2), 10, -5]; }
    else if (kind === 'square') { const a = randInt(rng, 4, 15); value = a * a; q = `What is ${a} × ${a} (also written ${a}²)?`; meta = { kind, a }; offsets = [2 * a - value, 2 * a + 1, -(2 * a - 1), 10]; }
    else { const a = randInt(rng, 6, 15), b = randInt(rng, 4, 12); value = a * b; q = `A rug is ${a} ft by ${b} ft. What is its area in square feet?`; meta = { kind, a, b }; offsets = [2 * (a + b) - value, a, -b, 10]; }
    const wrong = distractors(value, offsets, rng);
    return { q, options: [fmt(value, tenths)].concat(wrong.map((v) => fmt(v, tenths))), cat: 'math', meta, value };
  }

  function finalize(raw, difficulty, rng) {
    const order = shuffle([0, 1, 2, 3], rng);
    return {
      q: raw.q, options: order.map((i) => raw.options[i]), answer: order.indexOf(0),
      category: raw.cat, difficulty, meta: raw.meta,
    };
  }

  function createDeck(rng, mathShare) {
    mathShare = mathShare == null ? 0.3 : mathShare;
    const pools = {}, cursor = {};
    function draw(difficulty) {
      if (!BANK[difficulty]) throw new Error('bad difficulty ' + difficulty);
      if (rng() < mathShare) return finalize(makeMath(difficulty, rng), difficulty, rng);
      if (!pools[difficulty] || cursor[difficulty] >= pools[difficulty].length) {
        pools[difficulty] = shuffle(BANK[difficulty].map((_, i) => i), rng);
        cursor[difficulty] = 0;
      }
      return finalize(BANK[difficulty][pools[difficulty][cursor[difficulty]++]], difficulty, rng);
    }
    return { draw };
  }

  return { BANK, makeMath, createDeck, shuffle };
});
