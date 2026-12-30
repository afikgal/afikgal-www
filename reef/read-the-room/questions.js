// id | category | question | answer | unit | lowest guess | highest guess | fact read out after the answer
// Unit "year" is shown and spoken without a comma.
const QUESTIONS = `
dogteeth|nature|How many teeth does a grown-up dog have?|42|teeth|10|80|You get 32. The dog also has the better excuse for chewing shoes.
catteeth|nature|How many teeth does a grown-up cat have?|30|teeth|8|60|That is 12 fewer than a dog.
dogchrom|nature|How many chromosomes are in each cell of a dog's body?|78|chromosomes|10|150|People have 46. More chromosomes does not mean smarter.
tree|nature|How tall is Hyperion, the tallest living tree, in feet?|381|feet|100|800|It is a coast redwood in California, and the park keeps its location quiet.
falcon|nature|A peregrine falcon named Frightful was clocked in a dive. How many miles per hour?|242|miles per hour|60|500|That was in 1999, diving next to a skydiver.
egg|nature|About how many days does a chicken egg take to hatch?|21|days|5|90|The hen turns the eggs many times a day.
elephant|nature|About how many months is an elephant pregnant?|22|months|6|48|That is the longest pregnancy of any land animal.
giraffe|nature|How many bones are in a giraffe's neck?|7|bones|3|60|Exactly the same as yours. The giraffe's are just enormous.
penguin|nature|About how many days does an emperor penguin father keep the egg warm on his feet?|65|days|20|150|He eats nothing the whole time.
horse|nature|About how many days is a horse pregnant?|340|days|100|700|That is roughly eleven months.
puppy|nature|About how many days is a dog pregnant?|63|days|20|200|That is only nine weeks.
bee|nature|About how many times does a honeybee flap its wings in one second?|230|flaps|50|1000|The buzz you hear is the flapping.
un|history|How many countries are members of the United Nations?|193|countries|100|300|South Sudan was the 193rd, in 2011.
signers|history|How many people signed the Declaration of Independence?|56|people|10|120|John Hancock's signature is the famous big one.
eiffelyear|history|What year did the Eiffel Tower open?|1889|year|1800|1950|It was built for a World's Fair and was meant to come down after 20 years.
eiffelheight|history|How tall is the Eiffel Tower, in feet, including its antenna?|1083|feet|300|3000|A new antenna made it about 20 feet taller in 2022.
liberty|history|How many feet is it from the ground to the tip of the Statue of Liberty's torch?|305|feet|100|900|About half of that is the pedestal and base.
rushmore|history|How many feet tall is George Washington's face on Mount Rushmore?|60|feet|15|200|His nose alone is about 21 feet.
canyon|history|How many miles long is the Grand Canyon, measured along the river?|278|miles|50|900|It is also about a mile deep.
lifeboats|history|How many lifeboats did the Titanic carry?|20|lifeboats|5|80|They had room for only about half the people on board.
wright|history|How many feet did the Wright brothers' very first airplane flight cover?|120|feet|20|1000|It lasted 12 seconds. A jumbo jet is longer than that flight.
teddy|history|How old was Theodore Roosevelt when he became president?|42|years old|35|65|He is still the youngest person to become president.
empire|history|How many floors does the Empire State Building have?|102|floors|50|200|It went up in a little over a year.
everest|history|How many feet tall is Mount Everest?|29032|feet|10000|60000|China and Nepal agreed on this height in 2020.
africa|history|How many countries in Africa belong to the United Nations?|54|countries|20|90|That is more than any other continent.
queen|history|How many full years was Elizabeth the Second queen?|70|years|30|90|She reigned from 1952 to 2022.
goldengate|history|What year did the Golden Gate Bridge open?|1937|year|1850|1970|The color is called International Orange.
bones|science|How many bones does a grown-up person have?|206|bones|80|500|Babies start with more. Some join together as you grow.
handbones|science|How many bones are in one hand, including the wrist?|27|bones|8|60|Your two hands hold more than a quarter of all your bones.
babyteeth|science|How many baby teeth does a child usually grow?|20|teeth|8|40|Adults get 32, counting wisdom teeth.
chromosomes|science|How many chromosomes are in most cells of your body?|46|chromosomes|10|100|Half came from each parent.
sunlight|science|About how many seconds does sunlight take to reach Earth?|499|seconds|60|3000|That is a bit over eight minutes. You always see the old Sun.
mercury|science|How many Earth days does Mercury take to go around the Sun?|88|days|20|400|You would have a birthday about every three months.
mars|science|How many Earth days are in one year on Mars?|687|days|200|1500|You would be about half your age there.
elements|science|How many elements are on the periodic table?|118|elements|50|250|The last four got their names in 2016.
moon|science|About how many miles away is the Moon, on average?|238855|miles|50000|1000000|All the other planets could just about fit in the gap.
sound|science|About how many miles per hour does sound travel through air on a mild day?|767|miles per hour|200|3000|That is why you see lightning before you hear thunder.
station|science|About how many times does the International Space Station circle Earth in one day?|16|times|1|50|The crew sees a sunrise about every 90 minutes.
dayminutes|science|How many minutes are in one day?|1440|minutes|500|3000|That is 24 times 60.
weekhours|science|How many hours are in one week?|168|hours|70|400|That is 24 times 7.
earth|science|About how many miles is it straight through the middle of Earth?|7918|miles|2000|30000|Nobody has dug even one tenth of one percent of the way.
scrabble|fun|How many letter tiles are in an English Scrabble set, counting blanks?|100|tiles|40|250|Twelve of them are the letter E.
piano|fun|How many keys does a full-size piano have?|88|keys|40|150|There are 52 white ones and 36 black ones.
dominoes|fun|How many tiles are in a standard double-six domino set?|28|tiles|10|70|Every pair of numbers from blank to six appears exactly once.
dice|fun|How many dots are there on two dice, counting every side?|42|dots|15|80|Each die has 21.
bowling|fun|What is a perfect score in ten-pin bowling?|300|points|100|900|It takes 12 strikes in a row.
stitches|fun|How many double stitches are on a major league baseball?|108|stitches|30|400|They are sewn by hand.
hotdogs|fun|How many hot dogs did Joey Chestnut eat in ten minutes at Nathan's contest in 2021?|76|hot dogs|15|150|With the buns.
wadlow|fun|How many inches tall was Robert Wadlow, the tallest man ever measured?|107|inches|80|150|That is about 8 feet 11.
tennis|fun|How many games were played in the longest tennis match ever, at Wimbledon in 2010?|183|games|40|400|It lasted 11 hours and 5 minutes, over three days.
teaspoons|fun|How many teaspoons fit in one US cup?|48|teaspoons|8|120|Three teaspoons make a tablespoon, and 16 tablespoons make a cup.
darts|fun|What is the most you can score with three darts?|180|points|60|600|That is three triple twenties.
wilt|fun|What is the most points one player has scored in an NBA game?|100|points|40|200|Wilt Chamberlain did it in 1962.
harp|fun|How many strings does a full-size concert harp have?|47|strings|12|100|The C strings are red so the player does not get lost.
burj|fun|How many floors does the Burj Khalifa, the world's tallest building, have?|163|floors|80|300|It is more than twice as tall as the Eiffel Tower.
hiccups|fun|For how many years did Charles Osborne have the hiccups?|68|years|1|90|They started in 1922 and stopped in 1990.
phelps|fun|How many Olympic medals did swimmer Michael Phelps win?|28|medals|5|60|Twenty-three of them were gold.
rubik|fun|How many colored squares are on a standard Rubik's Cube?|54|squares|20|120|Six sides with nine squares each.
`.trim().split('\n').map(l => { const [id, cat, q, a, unit, lo, hi, fact] = l.split('|'); return { id, cat, q, a: +a, unit, lo: +lo, hi: +hi, fact }; });
if (typeof module !== 'undefined') module.exports = QUESTIONS;
