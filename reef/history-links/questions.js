// Question banks. Each line is ANSWER|question|short explanation|written clue. Answers are one word, letters only.
// KID is about grade 5. ADULT sticks to what most adults know. Edit freely: the game reads whatever is here. See SOURCES.md for where facts come from.
const parseBank = t => t.trim().split('\n').map(l => { const [a, q, why, clue] = l.split('|'); return { a, q, why, clue }; });

const KID = parseBank(`
COLUMBUS|Which explorer sailed west from Spain in 1492 and landed in the Caribbean?|He was looking for a sea route to Asia.|A US holiday in October has his name.
VIKINGS|Which Norse sailors reached North America about 500 years before Columbus?|Leif Ericson was one of the explorers who got as far as Canada.|A football team from Minnesota has this name.
IROQUOIS|Which confederacy of Native nations in New York is also called the Haudenosaunee?|The Five Nations were the Mohawk, Oneida, Onondaga, Cayuga and Seneca.|The word starts with "I" and ends with a silent "S".
BUFFALO|Which large animal, also called bison, did Plains peoples hunt in huge herds?|Horses, first brought by the Spanish, made the herds easier to follow.|It is also a city in New York with snowy winters.
MAIZE|What is another word for corn, a key crop for many Native peoples?|People in the Americas were growing it by 5000 BCE.|It sounds just like "maze".
PUEBLO|Which Spanish word names Native peoples of the Southwest and their villages?|Some buildings had many stories, like apartment houses.|It means "village", and it is a city in Colorado too.
AZTEC|Which empire in Mexico did Hernán Cortés conquer in 1521?|Their capital, Tenochtitlan, stood where Mexico City is today.|Five letters, from A to C, with a Z in the middle.
SPAIN|Which country paid for Columbus's voyage in 1492?|Queen Isabella and King Ferdinand backed the trip.|People there speak Spanish.
HUDSON|Which English explorer named Henry gave his name to a New York river?|He explored the river in 1609 while working for the Dutch.|His last name is also the river's name.
FLORIDA|Which land did Juan Ponce de León name and claim for Spain in 1513?|He named it for the Spanish Easter season, Pascua Florida.|It is known as the Sunshine State.
JAMESTOWN|What was the first permanent English settlement in America, started in 1607?|In the "starving time" of 1609 and 1610, it almost died out.|Take a king's first name and add "town".
ROANOKE|Which island was home to the "Lost Colony"?|The colonists left the word "Croatoan" carved into a fence.|Say it like "ROW-uh-noke".
MAYFLOWER|Which ship carried the Pilgrims to America in 1620?|It carried 102 people across the Atlantic.|A spring month plus something that blooms.
PLYMOUTH|Which colony did the Pilgrims start in Massachusetts in 1620?|The Wampanoag made a peace treaty with the settlers in 1621.|A famous rock there has the same name.
PILGRIMS|What do we call the settlers who sailed on the Mayflower?|They had moved to the Netherlands before sailing to America.|People often picture them in tall hats at Thanksgiving.
SQUANTO|Which Patuxet man taught the Pilgrims how to plant corn?|He already knew some English when he met the Pilgrims.|His name starts like "squash".
THANKSGIVING|Which holiday looks back to a harvest feast held in 1621?|Pilgrims and Wampanoag people ate together for three days.|We eat turkey on this day in November.
TOBACCO|Which cash crop made money for the colonies of Virginia and Maryland?|Settlers found it was the only sure way to make money there.|Cigarettes are made from it.
POCAHONTAS|Which daughter of Chief Powhatan married John Rolfe?|English settlers had captured her in 1613, before the marriage.|A famous cartoon movie is named after her.
QUAKERS|Which peaceful religious group did William Penn belong to?|They believed in pacifism, which means refusing to fight.|A brand of oatmeal uses this name.
PENN|What was the last name of William, the Quaker who founded a colony around Philadelphia?|His belief in peace led him to be friendly with Native peoples.|The first four letters of a state's name.
THIRTEEN|How many colonies declared independence from Britain?|Twelve sent people to the First Continental Congress. Georgia did not.|One more than a dozen.
GEORGIA|Which colony was named in honor of King George II?|It was a place for England's "worthy poor" to start again.|This state is famous for peaches.
PURITANS|Which religious group settled the Massachusetts Bay Colony in 1630?|They wanted to purify the Church of England.|It comes from the word "pure".
SALEM|Which Massachusetts town held famous witch trials in 1692?|Nineteen people were executed, and several others died.|It is also the capital city of Oregon.
PLANTATION|What was a large Southern farm that grew cash crops called?|Most of the work was done by enslaved people.|It starts with "plant".
APPRENTICE|What was a young person called who learned a trade by working for a master?|Apprentices lived and worked with an older master craftsman.|A student of a trade. It starts with "app".
MARYLAND|Which colony was founded as a safe place for Catholics?|Its founder was Cecilius Calvert, the second Lord Baltimore.|A girl's name plus "land".
SLAVERY|What was the cruel system of owning people and forcing them to work without pay?|The Thirteenth Amendment abolished it.|It is the opposite of freedom.
DUTCH|People from the Netherlands started a colony where New York is now. What are they called?|They called it New Amsterdam until England took it in 1664.|They are known for windmills, tulips and wooden shoes.
COLONY|What do you call a place that is ruled by a faraway country?|Georgia, Maryland and Pennsylvania all began this way.|Ants live in one too.
TEA|What did angry colonists dump into Boston Harbor in 1773?|They were protesting a tax they had no vote on.|You drink it hot, or iced in summer.
STAMP|Which 1765 act put a tax on paper goods in the colonies?|Colonists cried "No taxation without representation!"|You stick one on a letter.
BOSTON|In which city did British soldiers fire on a crowd in the Massacre of 1770?|Paul Revere made a picture of it that turned people against the soldiers.|Its baseball team is the Red Sox.
REVERE|Which silversmith named Paul rode at night to warn that the British were coming?|The British captured him, and he never finished his ride.|His last name also means "to deeply respect".
LEXINGTON|In which Massachusetts town were the first shots of the Revolution fired?|The fighting on April 19, 1775 started the war.|It starts with "Lex" and ends like "Washington".
MINUTEMEN|What were colonial fighters called who could be ready very quickly?|Many had already fought in the French and Indian War.|Sixty seconds, plus grown-up males.
REDCOATS|What nickname did colonists give British soldiers because of their uniforms?|People in Boston had been angry at them for some time.|A color plus something you wear in winter.
JEFFERSON|Who was the main writer of the Declaration of Independence?|As president, he later bought the Louisiana Territory.|His face is on the nickel.
INDEPENDENCE|What does the famous Declaration of 1776 declare?|It said the colonies were free of British rule.|It means freedom from being ruled by others.
WASHINGTON|Who led the Continental Army and became the first president?|He refused to run for a third term.|His face is on the one-dollar bill.
FRANKLIN|Which Founding Father studied lightning and called for lightning rods?|He wanted metal rods to protect wooden homes from lightning.|His face is on the hundred-dollar bill.
PHILADELPHIA|In which city was the Declaration of Independence signed?|The Constitution was written in this city too.|A cream cheese brand uses this city's name.
YORKTOWN|Which Virginia town was the site of the last major battle of the Revolution?|British General Cornwallis gave up there.|"New" plus the first part of this word makes a big city.
FRANCE|Which country sent ships and soldiers to help America win the Revolution?|It joined the war after the American win at Saratoga.|The Eiffel Tower is in this country.
LOYALISTS|What were colonists called who stayed on the side of the king?|Many moved to Canada after the war.|It starts with a word that means "faithful".
PATRIOTS|What were colonists called who wanted to break away from Britain?|Most colonists did not take either side.|New England's football team has this name.
LAFAYETTE|Which Marquis came from France and became an aide to George Washington?|He came as a volunteer in 1777.|It is also the name of a city in Louisiana.
ARNOLD|Which American general named Benedict became a famous traitor?|He tried to hand the fort at West Point to the British.|His last name is also a man's first name.
SARATOGA|Which 1777 battle in New York was a turning point of the Revolution?|After this win, France began to send military help.|It starts with a girl's name, "Sara".
DELAWARE|Which icy river did Washington cross on Christmas night in 1776?|He was on his way to surprise the Hessians at Trenton.|It is also the name of a very small state.
TREATY|What is a formal agreement between nations called?|The 1783 Treaty of Paris ended the Revolution.|The first five letters spell a snack you enjoy.
PAINE|Which writer named Thomas wrote the pamphlet "Common Sense"?|His pamphlet convinced many colonists to choose independence.|It sounds just like the word for something that hurts.
ADAMS|What was the last name of John, the second president?|His wife, Abigail, is remembered for her letters to him.|Add an "S" to the name of the first man in the Bible.
ROSS|Which Betsy is said, in legend, to have sewn the first American flag?|There is no solid proof. Her grandson made the story public in 1870.|It rhymes with "boss".
GEORGE|What was the first name of the British king during the Revolution?|He wanted the colonies brought back to obedience.|A curious monkey in picture books has this name.
MILITIA|What is a group of citizens who train as soldiers for emergencies?|Militias fought British troops at Lexington and Concord.|It starts like "military".
BOYCOTT|What is it called when people refuse to buy something as a protest?|Colonists wore homemade cloth instead of buying British cloth.|It starts with the opposite of "girl".
JULY|In which month do Americans celebrate Independence Day?|The Declaration was adopted on July 4, 1776.|The seventh month.
CONSTITUTION|Which document, written in 1787, sets up the US government?|It is still the highest law in the country.|It starts with "con" and rhymes with "institution".
CONGRESS|Which part of government makes the nation's laws?|It has two parts: the House and the Senate.|It meets in the US Capitol building.
SENATE|In which part of Congress does every state get two members?|That gives small states the same voice as big ones.|Its members are called senators.
PRESIDENT|Who is the leader of the executive branch?|The president carries out the laws and leads the military.|This person lives in the White House.
VETO|What is it called when the president rejects a bill?|Congress can still pass the bill with a two-thirds vote.|A four-letter word that means "I say no".
MADISON|Which James took careful notes when the Constitution was written?|He later became president.|Wisconsin's capital city has this name.
RIGHTS|The first ten changes to the Constitution are called the Bill of what?|They protect freedoms such as speech and religion.|The opposite of "lefts".
AMENDMENT|What is a change to the Constitution called?|The first ten were adopted in 1791.|It starts with "amend", which means to fix or change.
COURT|The highest group of judges in the country is the Supreme what?|It can strike down laws that go against the Constitution.|Tennis and basketball are played on one.
JUDICIAL|Which branch of government decides what laws mean?|It is made up of judges and courts.|It starts like the word "judge".
HAMILTON|Who was the first Secretary of the Treasury?|He set up the first national bank.|A hit Broadway musical is about him.
DEMOCRACY|What is a government called in which people choose leaders by voting?|Another name for it is majority rule.|It starts with "demo".
ARTICLES|America's first plan of government was called the what of Confederation?|It left most of the power with the states.|Newspapers and magazines are full of these.
LOUISIANA|Which huge territory did the US purchase from France in 1803?|It roughly doubled the size of the country.|New Orleans is in the state with this name.
LEWIS|Who explored the West with William Clark?|President Jefferson sent them to explore all the way to the Pacific.|His name is always said before "and Clark".
SACAGAWEA|Which Shoshone woman helped Lewis and Clark on their journey?|She was an interpreter, and she traveled with her newborn son.|Her face is on a gold-colored dollar coin.
MISSISSIPPI|Which great river formed the western border of the US in 1783?|Farmers floated their crops down it to New Orleans.|A long word with four S's and four I's.
CANAL|What kind of man-made waterway linked the Hudson River to Lake Erie in 1825?|It made moving goods much cheaper and helped New York City grow.|Boats use it, but people had to dig it.
COTTON|The gin invented in 1793 pulled seeds out of which crop?|It made cotton so profitable that slavery spread.|Most T-shirts are made of it.
WHITNEY|Which inventor named Eli is known for the cotton gin?|His machine cleaned cotton far faster than hands could.|The singer Houston had this first name.
FULTON|Which Robert built a successful steamboat in 1807?|His boat carried people up the Hudson from New York City to Albany.|It starts with "full", minus one L.
ALAMO|Which mission in San Antonio was the site of a famous 1836 battle?|"Remember the Alamo!" became the Texans' battle cry.|"Remember the ___!"
TEXAS|Which state was once its own country, nicknamed the Lone Star Republic?|It was independent for nearly ten years before joining in 1845.|It is the largest state after Alaska.
JACKSON|Which president signed the Indian Removal Act in 1830?|It forced Native nations off their land in the Southeast.|His face is on the twenty-dollar bill.
CHEROKEE|Which nation, home of Sequoyah, was forced west on the Trail of Tears?|About 4,000 of them died, by the most common estimate.|A Jeep model has this name.
OREGON|Which famous trail did wagons follow to the Pacific Northwest?|Most early travelers were farm families with some money saved.|Portland is in this state.
WAGON|What covered vehicle did families ride west in?|Settlers packed their lives into them.|A little red one is a classic toy.
GOLD|What was found at Sutter's Mill in 1848 that started a rush?|San Francisco grew from a few hundred people to 34,000 by 1850.|First-place medals are this color.
CALIFORNIA|To which state did the "forty-niners" rush?|Getting rich was much harder than they had expected.|Los Angeles and Disneyland are in this state.
MORSE|Which Samuel sent the first message on a new telegraph line in 1844?|Before that, he was known as a painter.|It rhymes with "horse".
ALASKA|Which future state did the US buy from Russia in 1867?|It cost about two cents an acre.|It is the largest state, and very cold.
MEXICO|Which country did the US fight in a war from 1846 to 1848?|The US gained California and much of the Southwest.|Tacos come from this country.
MONROE|Which president's 1823 "Doctrine" told Europe to stay out of the Americas?|Theodore Roosevelt later added his own "Corollary" to it.|The actress Marilyn had this last name.
KEY|Which Francis Scott wrote the words to "The Star-Spangled Banner"?|He saw the flag still flying over Fort McHenry in 1814.|You use one to open a lock.
BOONE|Which frontiersman named Daniel blazed the Wilderness Road?|It led settlers through the Cumberland Gap to Kentucky.|Add an E to "boon". It rhymes with "moon".
RAILROAD|What transcontinental project was finished in 1869?|Coast-to-coast trips dropped from months to about a week.|Trains run on it.
UTAH|In which present-day state was the golden spike hammered in 1869?|Two railroads met at Promontory Summit.|Salt Lake City is in this state.
LINCOLN|Who was president during the Civil War?|He held the country together and helped end slavery.|His face is on the penny.
UNION|What was the North called during the Civil War?|It fought to keep the country in one piece.|Workers also join a group called this.
CONFEDERACY|What did the Southern states that left the US call themselves?|Its president was Jefferson Davis.|It starts with "con" and has 11 letters.
TUBMAN|Which Harriet led many enslaved people to freedom?|She led about 70 people to freedom in about 13 trips.|Her last name starts with something you bathe in.
DOUGLASS|Which Frederick escaped slavery and became a famous speaker and writer?|He taught himself to read and met with Lincoln three times.|His last name ends with "glass".
GETTYSBURG|Which Pennsylvania battle in 1863 was followed by a famous Lincoln speech?|Lincoln's talk was short. Another speaker went on for two hours.|It starts with "get" and ends with "burg".
GRANT|Which Union general later became the 18th president?|He accepted Lee's surrender in 1865.|His face is on the fifty-dollar bill.
LEE|Which general led the Confederate Army of Northern Virginia?|He beat a larger Union army at Chancellorsville in 1863.|Three letters. It rhymes with "sea".
EMANCIPATION|Which Proclamation of 1863 declared enslaved people in rebel states free?|It also let Black men join the Union army.|It means "setting free", and it starts with E.
ABOLITIONIST|What was a person called who worked to end slavery?|Some gave speeches, and others hid people who were escaping.|It comes from "abolish", which means to end something.
SUMTER|At which South Carolina fort did the Civil War begin?|Confederates fired on the fort in April 1861.|It is almost "summer", but with a T.
BARTON|Which nurse named Clara founded the American Red Cross?|Soldiers called her the "Angel of the Battlefield".|It starts with "bar" and ends with "ton".
APPOMATTOX|In which Virginia village did Lee surrender to Grant?|The surrender on April 9, 1865 all but ended the war.|It starts with "app" and ends with "ox".
RICHMOND|Which Virginia city was the capital of the Confederacy for most of the war?|Capturing this city was a main goal of the Union army.|It starts with a word that means "having lots of money".
BOOTH|Which actor shot President Lincoln?|He shot Lincoln at Ford's Theatre in April 1865.|You sit in one at a diner.
UNDERGROUND|Which "Railroad" was really a secret network of safe houses?|Both Black and White Americans helped run it.|Moles and subways are found here.
STOWE|Which Harriet wrote "Uncle Tom's Cabin"?|Her book turned many readers against slavery.|It sounds like "stow", which means to put away.
EDISON|Who invented the phonograph and a practical light bulb?|He came up with his light bulb in 1879.|His last name starts with "Ed".
BELL|Which Alexander Graham is known for inventing the telephone?|His patent for it came in 1876.|It goes "ding dong".
WRIGHT|Which brothers flew the first successful airplane in 1903?|The first flight, near Kitty Hawk, lasted 12 seconds.|It sounds just like "right".
FORD|Who built the Model T car on a moving assembly line?|The price fell from $850 in 1908 to $300 in 1924.|You still see this name on cars and trucks.
LIBERTY|What does the giant statue in New York Harbor stand for?|It was a hopeful sight for people arriving by ship.|The Pledge says "with ___ and justice for all".
ELLIS|Which island was the first stop for millions of newcomers to New York?|It opened in 1892. About 12 million people passed through.|It is almost "Elvis", but with an extra L.
IMMIGRANT|What is a person called who moves to a new country to live?|Many came to find work, safety or freedom.|It starts with "immi" and ends with "grant".
ANTHONY|Which Susan B. fought for women's right to vote?|She once voted, saying the 14th Amendment gave her the right.|A boy's name. Tony is short for it.
SUFFRAGE|What word means the right to vote?|The 19th Amendment gave it to women across the US in 1920.|It starts like "suffer", but it is about voting.
ROOSEVELT|Which president named Theodore loved nature, and had a toy bear named after him?|He protected about 230 million acres of public land.|His last name starts with "Roose", like "rooster".
PANAMA|In which country did the US build a canal joining two oceans?|Ships no longer had to sail around South America.|A kind of straw hat is named after this country.
CARVER|Which scientist named George Washington found many uses for peanuts?|He taught farmers to plant peanuts to heal worn-out soil.|His last name means someone who cuts wood or turkey.
EARHART|Who was the first woman to fly alone across the Atlantic Ocean?|She made the flight in 1932 and vanished over the Pacific in 1937.|Her last name has "ear" and "hart" in it.
DEPRESSION|What do we call the "Great" hard times of the 1930s?|At its worst, about one worker in four had no job.|It also means a very deep sadness.
DUST|What filled the air in the 1930s "Bowl" on the Great Plains?|Drought and overplowing let the wind carry off the soil.|You wipe it off shelves.
HAWAII|In which present-day state is Pearl Harbor?|The US Pacific fleet was anchored there.|This state is a group of islands.
GERMANY|Which country did Adolf Hitler lead in World War II?|The Holocaust was Hitler's plan to kill the Jews of Europe.|Its capital is Berlin.
JAPAN|Which country attacked Pearl Harbor in 1941?|The attack brought the US into World War II.|Sushi comes from this country.
PARKS|Which Rosa refused to give up her bus seat in 1955?|She was a member of the NAACP in Montgomery.|You find swings and slides in these.
KING|Which Martin Luther gave the "I Have a Dream" speech?|He gave it in Washington, DC, in 1963.|He wears a crown.
MONTGOMERY|In which Alabama city did a famous bus boycott begin in 1955?|Many people walked for 381 days instead of riding.|It is Alabama's capital city.
BRIDGES|Which six-year-old Ruby integrated a New Orleans school in 1960?|Federal marshals walked her past angry crowds.|Cars use these to cross rivers.
KENNEDY|Which president set the goal in 1961 of landing a person on the Moon?|Astronauts reached that goal in 1969, after his death.|His initials were JFK.
ARMSTRONG|Who was the first person to walk on the Moon?|He called it "one giant leap for mankind".|A body part plus a word for "powerful".
APOLLO|What was the name of the NASA program that put people on the Moon?|Twelve astronauts walked on the Moon from 1969 to 1972.|It is also the name of a Greek god.
ROBINSON|Which Jackie broke the color barrier in major league baseball in 1947?|He played for the Brooklyn Dodgers.|"Swiss Family ___" is a famous adventure story.
OBAMA|Who was the first African American president?|He was elected in 2008.|His first name is Barack.
CHAVEZ|Which leader named Cesar fought for the rights of farm workers?|He helped lead a national boycott of grapes.|It starts with "Ch" and ends with "Z".
SEGREGATION|What is it called when people are kept apart because of race?|The Civil Rights Act of 1964 banned it in public places.|It means "keeping separate", and it starts with S.
RUSHMORE|Which mountain in South Dakota has the faces of four presidents?|They are Washington, Jefferson, Theodore Roosevelt and Lincoln.|It starts with "rush" and ends with "more".
SMALLPOX|Which disease, brought by Europeans, killed millions of Native Americans?|Native Americans had no immunity to it.|The opposite of "large", plus "pox".
WAMPUM|Which shell beads did Native peoples use in ceremonies and as money?|They were worn as jewelry too.|Six letters. It starts with W and rhymes with "stamp 'em".
ARTISAN|What do you call a skilled worker who makes goods by hand?|The work was later split into small steps that unskilled workers could do.|It starts with "art".
SUGAR|Which sweet crop took a huge amount of labor to grow in the Americas?|It comes from a tall plant called sugarcane.|You put it in cookies and lemonade.
MUSKET|What long-barreled European gun did soldiers and settlers use?|It was light enough for one person to carry.|The Three ___eers carried them.
MISSOURI|Which state joined as a slave state in the Compromise of 1820?|Maine joined as a free state at the same time.|St. Louis and its giant arch are in this state.
MAINE|Which free state joined the Union as part of the Missouri Compromise?|The deal was reached in Congress in 1820.|This state is famous for lobsters.
HOLLYWOOD|To which sunny town near Los Angeles did early filmmakers move?|They liked the good weather and the lower costs.|A holiday plant with red berries, plus "wood".
MONOPOLY|What is it called when one company controls an entire industry?|Standard Oil came close to one in oil refining.|It is also a board game with hotels and play money.
TRENTON|In which New Jersey town did Washington surprise the Hessians?|They were celebrating Christmas when he attacked.|It is the capital of New Jersey.
CONCORD|In which Massachusetts town did the British try to seize gunpowder in 1775?|Fighting broke out at Lexington on the way there.|A kind of purple grape has this name.
VIRGINIA|In which state is Yorktown, where Cornwallis surrendered?|Yorktown was a port on a peninsula.|It starts with V. Its neighbor is West ___.
MANHATTAN|On which island did the Dutch build New Amsterdam?|The Dutch set up trading posts in other places too.|The Empire State Building is on it.
HORSES|Which animals, first brought by the Spanish, helped Plains peoples hunt bison?|They made it easier to follow the huge herds.|Cowboys ride them.
MASSASOIT|Which Wampanoag leader made peace with the Pilgrims in 1621?|The treaty was made at Plymouth.|His name starts like "Massachusetts".
BRADFORD|Which William led the Pilgrims?|His group had left England for the Netherlands first.|His last name ends like a kind of car, "Ford".
CHAMPLAIN|Which French explorer founded Quebec?|It began as a fur-trading outpost.|It starts like "champion" and ends with "plain".
QUEBEC|Which Canadian city began as a French fur-trading outpost?|Samuel de Champlain founded it in the early 1600s.|It starts with Q, and people there speak French.
CLARK|Who explored the West with Meriwether Lewis?|He had once been Lewis's commanding officer.|Superman's everyday first name.
CUBA|On which island did the Rough Riders fight in 1898?|Theodore Roosevelt led them.|It is an island country south of Florida.
NIXON|Which president resigned because of the Watergate scandal?|He also spoke by phone to the astronauts on the Moon.|His last name has an X in the middle.
HIROSHIMA|On which Japanese city was an atomic bomb called "Little Boy" dropped?|A plane named the Enola Gay dropped it.|It starts with "Hiro", which sounds like "hero".
CHURCHILL|Which Winston led Great Britain in World War II?|He was one of the "Big Three" Allied leaders.|A place to pray, plus "ill".
ROSIE|Which "Riveter" stood for women who worked in war factories?|Norman Rockwell painted a famous picture of her.|A nickname that starts with a flower.
TENEMENTS|What were the crowded apartment buildings of poor city families called?|Many had bad air and poor plumbing.|It starts with the number after nine.
TELEGRAPH|Which invention let people send messages over wires in the 1840s?|Samuel Morse sent the first message on a new line in 1844.|It starts like "telephone" and ends like "autograph".
TELEPHONE|What did Alexander Graham Bell patent in 1876?|It was one of the greatest advances of its time.|You use it to call your friends.
STEEL|Which strong metal made Andrew Carnegie rich?|New technology let people use it in many more ways.|It sounds just like the word for "rob".
OIL|John D. Rockefeller's company, Standard, sold what product?|By 1879 it controlled nearly 95 percent of US refining.|Three letters. It floats on water.
REAPER|Which horse-drawn machine by Cyrus McCormick cut grain?|He first tested one in 1831.|A "grim" one shows up at Halloween.
PLOW|Which farm tool did John Deere make with a steel face?|It helped open the prairies to farming.|A snow ___ clears roads in winter.
SOD|What did prairie settlers cut into blocks to build houses?|Thick grass roots held the dirt together.|Three letters. It rhymes with "pod".
HOMESTEAD|Which Act gave settlers 160 acres if they lived there for five years?|They also had to improve the land.|It starts with where you live.
COWBOYS|What do we call the workers who drove cattle across the West?|People back East wanted the beef they brought.|The Dallas football team has this name.
HOUSTON|Which Sam led the Texas army against Santa Anna?|He had been a congressman and governor of Tennessee.|The biggest city in Texas is named after him.
BROWN|Which John attacked Harpers Ferry in 1859 to try to end slavery?|Eighteen armed men joined him.|The color of chocolate.
SHERMAN|Which Union general led the "March to the Sea"?|His army destroyed almost everything in its path through Georgia.|His name starts with "Sher" and ends with "man".
DAVIS|Which Jefferson was president of the Confederacy?|He had been a US senator from Mississippi.|It starts with "Dave" minus the E.
JAZZ|Which kind of music filled the nightclubs of Harlem in the 1920s?|It was part of a time of strong Black culture there.|Four letters that end with a double Z.
HARLEM|Which "Renaissance" celebrated Black culture in the 1920s?|People moving north during the war helped it grow.|A team of basketball Globetrotters has this name.
RUTH|Which "Babe" became America's first baseball hero?|He helped the New York Yankees win four World Series.|A candy bar is called "Baby ___".
LINDBERGH|Who was the first person to fly alone across the Atlantic?|His 1927 flight to Paris took thirty-three hours.|It ends like "iceberg", but with an H.
NAVAJO|Soldiers from which Native nation used their language as a secret code in WWII?|They were called code talkers.|The J in the middle sounds like an H.
GREENSBORO|In which North Carolina city did a famous student sit-in take place?|Within two months, sit-ins had spread to 54 cities.|It starts with the color of grass.
INCA|Which people in Peru built a huge empire linked by roads?|It stretched from modern Colombia to southern Chile.|Four letters. It starts with "in".
PORTUGAL|Which country explored the west coast of Africa to find a route to the East?|Its forts there were copied by other European powers.|It is next to Spain, and it starts with "port".
THORPE|Which Jim won Olympic medals in 1912 and also played pro baseball?|He grew up in the Sac and Fox Nation in Oklahoma.|It rhymes with "warp", more or less.
RADIO|How did people hear President Roosevelt's "fireside chats"?|He held the first one just before the banks reopened.|You listen to it in the car.
ATTUCKS|Which Crispus was the first man killed in the Boston Massacre?|He was of Wampanoag and African descent.|His last name starts like "attack".
WHEATLEY|Which Phillis, born in Africa, published a book of poems?|She was enslaved by a family in Boston.|Her last name starts with a grain used for bread.
DIX|Which Dorothea was in charge of the Union army's nurses?|Thousands of people answered her call to help.|Three letters. It rhymes with "six".
ELVIS|Which singer's dancing on TV was partly hidden by the camera?|He appeared on The Ed Sullivan Show.|People call him "the King of Rock and Roll".
TRENCHES|What did World War I soldiers dig and fight from?|Both sides also used tanks, planes and poison gas.|A long ditch is one. It is also a kind of coat.
ARMISTICE|What was the agreement called that stopped the fighting in World War I?|It took effect on November 11, 1918.|It starts with a body part.
BERLIN|In which German city did people tear down a famous Wall in 1989?|People from both the East and West sides joined in.|It is the capital of Germany.
ALCATRAZ|Which island prison did Native American activists take over in 1969?|It is in San Francisco Bay.|It starts with "Al" and ends with "Z".
CAPONE|Which gangster went to prison for not paying his taxes?|He spent part of his sentence in Alcatraz.|His first name was Al.
PEACE|Kennedy founded which "Corps" for young people to help other countries?|Volunteers went to Asia, Africa and Latin America.|It sounds just like "piece".
LEVITTOWN|What was the new town of factory-made houses on Long Island called?|William Levitt began building it in 1947.|The builder's last name was Levitt.
VETERANS|What do we call people who used to be soldiers, like the 1932 Bonus Army?|They marched to Washington to ask for money they were owed.|A holiday in November honors them.
`);

const ADULT = parseBank(`
WASHINGTON|Who led the Continental Army and then became the first US president?|He took office in 1789.|His face is on the one dollar bill.
JEFFERSON|Who was the main author of the Declaration of Independence?|He later became the third president.|His home was called Monticello.
FRANKLIN|Which printer and inventor is famous for flying a kite in a storm?|He also helped win French support for the Revolution.|His face is on the hundred dollar bill.
ADAMS|Who was the second president of the United States?|His son John Quincy also became president.|The name starts like the first man in Genesis.
MADISON|Which president is often called the Father of the Constitution?|He also led the country during the War of 1812.|The capital of Wisconsin shares his name.
MONROE|Which president's doctrine warned Europe to stay out of the Americas?|He announced it in 1823.|A famous actress named Marilyn shared this name.
JACKSON|Which general won the Battle of New Orleans and later became president?|His supporters called him Old Hickory.|His face is on the twenty dollar bill.
HAMILTON|Who was the first Secretary of the Treasury?|He died after a duel with Aaron Burr.|A hit Broadway musical has his name.
REVERE|Which silversmith rode at night in 1775 to warn that British troops were coming?|Other riders carried the warning too.|It sounds like a word for deep respect.
BOSTON|In which city did colonists dump tea into the harbor in 1773?|They were protesting British tax policy.|Its baseball team is the Red Sox.
INDEPENDENCE|What did the colonies declare in July 1776?|The Declaration explained why they were leaving British rule.|The Fourth of July is also called this Day.
CONSTITUTION|Which document, written in 1787, sets up the US government?|Its first ten amendments are the Bill of Rights.|It opens with the words "We the People".
LOUISIANA|Which huge land purchase from France in 1803 doubled the size of the country?|It cost about 15 million dollars.|Its name is also the state where New Orleans is.
ALAMO|Which San Antonio mission fell to Mexican forces in 1836?|Texans used its name as a rallying cry.|A car rental company has this name.
GOLD|What discovery in California drew a rush of people in 1849?|The newcomers were called forty-niners.|Olympic winners get a medal named for it.
SLAVERY|What did the Thirteenth Amendment abolish?|It was ratified in 1865.|It means owning people as property.
LINCOLN|Which president issued the Emancipation Proclamation?|It declared enslaved people in rebel states free.|His face is on the penny.
GETTYSBURG|Where did Lincoln give a short, famous speech in 1863?|A huge battle had been fought there that July.|It is a town in Pennsylvania ending in "burg".
GRANT|Which Union general accepted the South's main surrender and later became president?|Lee surrendered to him in April 1865.|It also means money given for a project.
BOOTH|Which actor shot Abraham Lincoln?|The shooting was at Ford's Theatre in Washington.|A small enclosed stall at a fair.
TUBMAN|Who led many people to freedom on the Underground Railroad?|She also served the Union during the Civil War.|The name starts like a bathing container.
DOUGLASS|Which man escaped slavery and became a great speaker and writer against it?|His first autobiography came out in 1845.|His first name was Frederick.
EDISON|Which inventor made a practical electric light bulb?|He also invented the phonograph.|His lab was in Menlo Park, New Jersey.
BELL|Who received the patent for the telephone in 1876?|His first name was Alexander Graham.|It rings.
WRIGHT|Which brothers made the first powered airplane flight in 1903?|They flew near Kitty Hawk, North Carolina.|It sounds like the opposite of wrong.
FORD|Whose company built the Model T?|The moving assembly line made cars much cheaper.|A shallow place to cross a river.
ELLIS|Which island in New York Harbor processed millions of immigrants?|It opened as an immigration station in 1892.|The island's name is five letters and starts with E.
FRANCE|Which country gave the United States the Statue of Liberty?|The statue was dedicated in 1886.|Its capital is Paris.
ROOSEVELT|Which president launched the New Deal?|He was elected four times.|His initials were FDR.
PROHIBITION|What do we call the years when selling alcohol was banned nationwide?|It lasted from 1920 to 1933.|It means forbidding something.
DEPRESSION|What name is given to the severe economic slump of the 1930s?|Many banks failed and millions lost jobs.|It is called the Great one.
LINDBERGH|Who made the first solo nonstop flight across the Atlantic in 1927?|He flew from New York to Paris.|His plane was the Spirit of St. Louis.
EARHART|Which woman pilot disappeared over the Pacific in 1937?|She was trying to fly around the world.|Her first name was Amelia.
PEARL|Japan attacked which Hawaiian harbor in 1941?|The United States entered World War II the next day.|A gem that grows in an oyster.
NORMANDY|On which French coast did Allied troops land on D-Day?|The landings began on June 6, 1944.|A region of France named for the Norsemen.
TRUMAN|Which president decided to use atomic bombs against Japan?|He took office when Roosevelt died in 1945.|His first name was Harry.
HIROSHIMA|On which Japanese city was the first atomic bomb used in war?|It was dropped on August 6, 1945.|Nagasaki was bombed three days after this city.
EISENHOWER|Which D-Day commander later became president?|He also backed the interstate highway system.|His nickname was Ike.
KOREA|In which country did a war begin in 1950, ending in a 1953 armistice?|The line between North and South is still guarded.|Its two capitals include Seoul.
PARKS|Who refused to give up her bus seat in Montgomery in 1955?|A year-long bus boycott followed.|Her first name was Rosa.
KING|Who gave the "I Have a Dream" speech in 1963?|He spoke at the March on Washington.|A monarch.
KENNEDY|Which president was shot in Dallas in 1963?|He had set the goal of reaching the Moon.|His initials were JFK.
SPUTNIK|What was the first satellite, launched by the Soviet Union in 1957?|It set off the space race.|It starts with "Sput".
ARMSTRONG|Who was the first person to walk on the Moon?|He stepped onto it in July 1969.|His first name was Neil.
APOLLO|What was the name of the NASA program that landed people on the Moon?|Six of its missions landed.|A Greek god of the sun and music.
VIETNAM|Which war led to large protests in the United States in the late 1960s?|American combat troops left in 1973.|Its capital is Hanoi.
WOODSTOCK|Which 1969 New York music festival became a symbol of the decade?|It was held on a dairy farm.|A small yellow bird in Peanuts has this name.
NIXON|Which president resigned in 1974?|He left during the Watergate scandal.|His first name was Richard.
WATERGATE|What scandal began with a break-in at Democratic offices in 1972?|Tapes showed the president's part in a cover-up.|It is named for a Washington building complex.
CARTER|Which former peanut farmer from Georgia became president?|He was elected in 1976.|His first name was Jimmy.
REAGAN|Which president said "Mr. Gorbachev, tear down this wall"?|He spoke in Berlin in 1987.|He was once a Hollywood actor.
BERLIN|Which city was divided by a famous wall until 1989?|The wall had stood since 1961.|The capital of Germany.
CLINTON|Which president was impeached in 1998 and then acquitted by the Senate?|The Senate vote was in 1999.|His first name is Bill.
OBAMA|Who became the first Black president of the United States?|He took office in 2009.|His first name is Barack.
SUFFRAGE|What word means the right to vote, which women won nationally in 1920?|The Nineteenth Amendment secured it.|It sounds a bit like "suffer".
ALASKA|What did the United States buy from Russia in 1867?|Critics mocked it as Seward's Folly.|It is now the largest state.
HOOVER|Who was president when the stock market crashed in 1929?|Shantytowns were nicknamed for him.|A brand of vacuum cleaner.
MAYFLOWER|Which ship brought the Pilgrims to America in 1620?|About 100 passengers were aboard.|A spring month plus a bloom.
JAMESTOWN|What was the first permanent English settlement in America?|It was founded in Virginia in 1607.|A king's name plus "town".
`);

// US geography. Words alternate between the history bank and the geography bank for the player's level.
const KID_GEO = parseBank(`
ALASKA|Which state is the largest?|It is more than twice the size of Texas.|It is very cold and has many bears.
HAWAII|Which state is made of islands in the Pacific Ocean?|It was the last state to join, in 1959.|People there say aloha.
TEXAS|Which state is the second largest and is next to Mexico?|Only Alaska is larger.|Cowboys and the Lone Star.
FLORIDA|Which state is a long peninsula in the southeast?|Water is on three sides of it.|Disney World is there.
CALIFORNIA|Which state has the most people?|About one in nine Americans lives there.|Hollywood is there.
PACIFIC|Which ocean is on the west coast?|It is the largest ocean on Earth.|Its name means peaceful.
ATLANTIC|Which ocean is on the east coast?|It separates the Americas from Europe and Africa.|The Titanic sank in it.
CANADA|Which country is north of the United States?|The two share a very long border.|Its flag has a maple leaf.
MEXICO|Which country is south of the United States?|The Rio Grande forms part of the border.|Tacos come from there.
MISSISSIPPI|Which great river flows from Minnesota down to Louisiana?|It splits the country into east and west.|It has four letter S's.
COLORADO|Which river carved the Grand Canyon?|The water wore down the rock over millions of years.|A state with mountains has this name.
ARIZONA|In which state is the Grand Canyon?|The canyon is about a mile deep.|Its name ends in "zona".
ROCKIES|Which tall mountains run from New Mexico up into Canada?|They pass through Colorado, Wyoming and Montana.|Think of stones.
SUPERIOR|Which is the biggest of the Great Lakes?|The other Great Lakes are all smaller.|It means better than others.
NIAGARA|Which famous falls are between New York and Canada?|Boats take visitors close to the spray.|It starts with "Ni".
YELLOWSTONE|Which national park has a geyser called Old Faithful?|It was the first national park.|A color plus a rock.
EVERGLADES|Which big swampy area in Florida has many alligators?|Part of it is a national park.|It starts with "Ever".
RUSHMORE|Which mountain has four presidents' faces carved on it?|It is in South Dakota.|It sounds like hurry plus extra.
CHICAGO|Which big city in Illinois is called the Windy City?|It sits on Lake Michigan.|Its basketball team is the Bulls.
BOSTON|What is the capital of Massachusetts?|It is one of the oldest cities in the country.|Its baseball team is the Red Sox.
DENVER|Which Colorado city is a mile above sea level?|It is near the Rocky Mountains.|Its football team is the Broncos.
AUSTIN|What is the capital of Texas?|It is near the middle of the state.|It almost rhymes with Boston.
ATLANTA|What is the capital of Georgia?|It hosted the 1996 Olympics.|It sounds a little like an ocean.
PHOENIX|What is the capital of Arizona?|It is very hot in summer.|A magic bird.
HONOLULU|What is the capital of Hawaii?|It is on the island of Oahu.|It starts with "Hono".
SEATTLE|Which Washington city has the Space Needle?|It is near Puget Sound.|Its football team is the Seahawks.
DETROIT|Which Michigan city is famous for making cars?|It is nicknamed Motor City.|Its football team is the Lions.
MIAMI|Which big Florida city is known for its beaches?|It is near the southern tip of the state.|Its basketball team is the Heat.
NEVADA|In which state is Las Vegas?|Much of the state is desert.|Its name starts with "Ne".
UTAH|Which state has the Great Salt Lake?|The lake is saltier than the ocean.|Four letters, starting with U.
IDAHO|Which state is famous for potatoes?|It grows more potatoes than any other state.|Its capital is Boise.
WISCONSIN|Which state is famous for cheese?|It makes more cheese than any other state.|Green Bay is there.
VERMONT|Which state makes the most maple syrup?|Sap is collected from maple trees in early spring.|It is in New England and starts with V.
MAINE|Which state is at the far northeast corner of the country?|It is famous for lobster.|It sounds like "main".
MINNESOTA|Which state is called the Land of 10,000 Lakes?|The Mississippi River begins there.|Its football team is the Vikings.
KENTUCKY|Which state holds a famous horse race called the Derby?|The race is run in Louisville.|It is also known for fried chicken.
OREGON|Which state is between Washington and California?|Crater Lake is there.|A famous pioneer trail has this name.
OHIO|Which state has a name with two letters O and four letters in all?|Its largest cities include Columbus and Cleveland.|It starts and ends with the same letter.
LOUISIANA|In which state is New Orleans?|The Mississippi River reaches the sea there.|It is shaped a bit like a boot.
MONTANA|Which state has Glacier National Park?|It borders Canada.|Its name comes from the Spanish word for mountain.
TENNESSEE|In which state is Nashville?|It shares the Great Smoky Mountains with North Carolina.|It has two n's, two s's and four e's.
MANHATTAN|Which New York City island has Central Park?|Many skyscrapers stand there.|It starts with "Man".
`);

const ADULT_GEO = parseBank(`
MISSOURI|Which river is usually listed as the longest in the United States?|It flows from Montana to join the Mississippi near St. Louis.|A state has the same name.
JUNEAU|What is the capital of Alaska?|No road connects it to the rest of North America.|It sounds like a month in summer plus "oh".
SACRAMENTO|What is the capital of California?|It grew quickly during the Gold Rush.|Its basketball team is the Kings.
ALBANY|What is the capital of New York State?|It sits on the Hudson River.|It starts with "Al".
TALLAHASSEE|What is the capital of Florida?|It is in the northern panhandle region.|It starts like a word for high.
ANNAPOLIS|Which Maryland city is home to the US Naval Academy?|It is also the state capital.|A woman's name plus the Greek word for city.
RICHMOND|What is the capital of Virginia?|It was also the capital of the Confederacy.|The first part means wealthy.
BOISE|What is the capital of Idaho?|The name comes from a French word for wooded.|It rhymes, roughly, with "noisy".
HELENA|What is the capital of Montana?|It began as a gold mining camp.|A woman's name.
DENVER|Which state capital is nicknamed the Mile High City?|A step of the Capitol marks one mile above sea level.|Its football team is the Broncos.
AUSTIN|What is the capital of Texas?|It is known for live music.|A man's first name that is also an English car maker.
NASHVILLE|What is the capital of Tennessee?|It is the home of the Grand Ole Opry.|It is called Music City.
SPRINGFIELD|What is the capital of Illinois?|Abraham Lincoln lived there before he was president.|The Simpsons live in a town with this name.
WYOMING|Which state has the fewest people?|It is one of the largest states by area.|Its name starts with "Wy".
MAINE|Which state in the lower 48 borders only one other state?|Its only state neighbor is New Hampshire.|Famous for lobster.
TEXAS|Which is the largest state in the lower 48?|Only Alaska is larger.|The Lone Star State.
CALIFORNIA|Which state has the most people?|It has roughly 39 million residents.|The Golden State.
SUPERIOR|Which is the largest of the Great Lakes?|It is also the deepest of the five.|It means better than others.
MICHIGAN|Which Great Lake lies entirely inside the United States?|The other four are shared with Canada.|A state has the same name.
ERIE|Which Great Lake is the shallowest?|Its water flows out through the Niagara River.|It sounds like a word for spooky.
NIAGARA|Which falls lie on the border of New York and Ontario?|The river flows from Lake Erie to Lake Ontario.|It starts with "Ni".
COLORADO|Which river carved the Grand Canyon?|It flows toward the Gulf of California.|A state has the same name.
HOOVER|Which famous dam on the Colorado River created Lake Mead?|It was finished in the 1930s.|A president's name.
TAHOE|Which deep mountain lake sits on the California and Nevada line?|It is known for very clear water.|Chevrolet sells an SUV with this name.
POTOMAC|Which river flows past Washington, DC?|It separates the city from Virginia.|It starts with "Po".
HUDSON|Which river runs along the west side of Manhattan?|It is named for an English explorer.|His first name was Henry.
CHESAPEAKE|Which large bay is bordered by Maryland and Virginia?|It is the largest estuary in the United States.|It starts with "Chesa".
ROCKIES|Which mountain range runs from New Mexico up into Canada?|The Continental Divide follows much of it.|Colorado's baseball team.
APPALACHIANS|Which old mountain range runs through much of the eastern states?|They are much older than the Rockies.|Its long trail runs from Georgia to Maine.
CASCADES|Which western range includes Mount Rainier and Mount St. Helens?|Many of its peaks are volcanoes.|A word for small waterfalls.
WHITNEY|What is the highest mountain in the lower 48 states?|It is in California's Sierra Nevada.|A famous singer's last name was Houston, and this was her first.
RAINIER|Which snowy volcano towers near Seattle and Tacoma?|It is the highest peak in Washington.|It sounds like "more rainy".
YELLOWSTONE|Which was the first US national park?|It was established in 1872.|Old Faithful is there.
YOSEMITE|Which California park is famous for El Capitan and Half Dome?|Glaciers shaped its valley.|A cartoon cowboy named Sam has it too.
ZION|Which Utah national park is known for steep red canyon walls?|The Virgin River cut its main canyon.|Four letters, starting with Z.
ACADIA|Which national park is on the coast of Maine?|Much of it is on Mount Desert Island.|It starts like "academy".
EVERGLADES|Which vast wetland in southern Florida is home to alligators?|It is often called a river of grass.|It starts with "Ever".
BADLANDS|Which South Dakota park is known for sharp, striped rock formations?|Many fossils have been found there.|The opposite of good, plus territory.
RUSHMORE|On which South Dakota mountain are four presidents carved?|The faces were carved from 1927 to 1941.|It sounds like hurry plus extra.
MOJAVE|Which desert covers parts of southeastern California and southern Nevada?|Death Valley lies at its northern side.|Joshua trees grow there.
OZARKS|What are the highlands of Missouri and Arkansas called?|They are popular for lakes and caves.|A TV crime drama used a shorter form of this name.
BERING|Which strait separates Alaska from Russia?|It is only about 55 miles wide at its narrowest.|It sounds like "bearing".
MANHATTAN|Which island is the heart of New York City?|Central Park is on it.|A cocktail has this name.
HAWAII|Which state is made of islands in the middle of the Pacific?|It became a state in 1959.|Aloha.
PHOENIX|What is the capital of Arizona?|It is one of the hottest big cities in the country.|A bird that rises from ashes.
ATLANTA|What is the capital of Georgia?|Its airport is one of the busiest in the world.|The 1996 Summer Olympics were there.
`);

if (typeof module !== 'undefined') module.exports = { KID, ADULT, KID_GEO, ADULT_GEO };
