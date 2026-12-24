// Question banks. Each line is ANSWER|question|short explanation|written clue. Answers are one word, letters only.
// KID is about grade 5. ADULT is harder. Edit freely: the game reads whatever is here. See SOURCES.md for where facts come from.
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
FEDERALIST|Hamilton, Madison and Jay wrote which "Papers" to argue for ratification?|In the tenth essay, Madison warned that democracies tend to be turbulent.|The word shares a root with "federal".
MARBURY|Whose 1803 case against Madison established judicial review?|It let courts strike down laws that break the Constitution.|It starts like "marble" and ends with "bury".
PLESSY|Whose 1896 case against Ferguson upheld "separate but equal"?|Brown v. Board of Education rejected it for schools in 1954.|It starts with "ple" and rhymes with "messy".
SCOTT|Which Dred was denied citizenship by the Supreme Court in 1857?|The ruling also said Congress could not ban slavery in the territories.|A brand of paper towels has this name.
NULLIFICATION|What was South Carolina's claimed power to void a federal tariff in 1832?|Jackson threatened force, and a compromise tariff ended the crisis.|It comes from "null", as in "null and void".
ANTIETAM|Which 1862 battle was the bloodiest single day in American history?|About 23,000 were killed, wounded or missing in one day.|A creek near Sharpsburg, Maryland, has this name.
VICKSBURG|Which river city fell to Grant on July 4, 1863?|It gave the Union control of the Mississippi.|It starts with a brand of cough drops and chest rub.
SHILOH|Which April 1862 battle was fought near Pittsburg Landing, Tennessee?|A small log church gave the battle its name.|Say it like "SHY-low".
CARPETBAGGER|What did Southerners call a Northerner who moved south after the Civil War?|The insult came from cheap luggage made of carpet.|The first part covers a floor.
HAYES|Who became president through the Compromise of 1877?|In return, federal troops left the South and Reconstruction ended.|It sounds like "haze".
GARFIELD|Which president was shot in 1881 by Charles Guiteau?|His death led to civil service reform.|A lazy orange cartoon cat has this name.
MCKINLEY|Which president was assassinated in Buffalo in 1901?|Theodore Roosevelt, his vice president, took over.|Alaska's tallest mountain has carried this name.
COOLIDGE|Which president was sworn in by his father in Vermont in 1923?|His father, a notary, swore him in by lamplight.|His last name starts with "cool".
HARDING|Which president promised a "return to normalcy"?|Voters were tired after World War I.|His last name starts with the opposite of "soft".
TEAPOT|Which Dome gave its name to a 1920s oil lease scandal?|Interior Secretary Albert Fall went to prison for taking bribes.|It is short and stout, with a handle and a spout.
HOOVER|Who was president when the stock market crashed in 1929?|He had been in office less than eight months.|A dam near Las Vegas has this name.
WILSON|Which president issued the Fourteen Points?|The last point called for a League of Nations.|A volleyball in the film "Cast Away" had this name.
LUSITANIA|Which British liner did a German U-boat sink in May 1915?|Nearly 1,200 people died, including 128 Americans.|It ends like "Titania" and starts with "Lusi".
ZIMMERMANN|Whose 1917 telegram proposed a German alliance with Mexico?|It offered Mexico help to regain Texas, New Mexico and Arizona.|It starts with Z and ends with a double N.
VERSAILLES|Which 1919 treaty did the US Senate refuse to ratify?|Many senators opposed joining the League of Nations.|It is also a huge palace outside Paris.
PROHIBITION|What did the 18th Amendment begin and the 21st end?|The ban on alcohol lasted from 1920 to 1933.|It comes from a word that means "to forbid".
SINCLAIR|Which Upton exposed the meatpacking industry in "The Jungle"?|It helped pass the Pure Food and Drug Act of 1906.|A gas station brand with a green dinosaur has this name.
TARBELL|Which muckraker named Ida investigated Standard Oil?|Her subject was John D. Rockefeller's giant oil company.|Black road goo plus something that rings.
RIIS|Who photographed New York tenements for "How the Other Half Lives"?|His work led to new state laws on tenements.|Four letters, with a double I.
ADDAMS|Who co-founded Hull House in Chicago in 1889?|She won the Nobel Peace Prize in 1931.|A spooky TV family has this name.
CARNEGIE|Which steel magnate wrote "The Gospel of Wealth"?|He said the rich should pay for libraries, hospitals and colleges.|A famous concert hall in New York has this name.
ROCKEFELLER|Who founded Standard Oil?|It once controlled about 90 percent of US oil refining.|New York's giant Christmas tree stands at a center with this name.
PULLMAN|Which railcar maker's workers set off a national strike in 1894?|President Cleveland sent federal troops to break it.|The opposite of "push", plus "man".
HAYMARKET|In which Chicago square did a bomb explode at an 1886 labor rally?|Workers were rallying for an eight-hour day.|What horses eat, plus a place to shop.
GOMPERS|Who was the first president of the American Federation of Labor?|He focused on wages, hours and working conditions.|It rhymes with "stompers".
GERONIMO|Which Apache leader surrendered to US forces in 1886?|He was held as a prisoner of war until he died in 1909.|People shout this name when they jump from high places.
CUSTER|Who commanded the 7th Cavalry at the Little Bighorn?|Lakota chief Sitting Bull had called Native fighters together there.|It is one letter away from "cluster".
DAWES|Which 1887 act split tribal land into individual allotments?|Native nations lost about 90 million acres as a result.|It sounds like "daws" and rhymes with "laws".
SEWARD|Critics called the purchase of Alaska whose "Folly"?|In fact, most newspapers at the time supported the deal.|It is one letter short of "steward".
POLK|Which president led the country through the Mexican-American War?|Voters chose him in 1844 because he promised more land.|It is almost "polka".
TYLER|Who became president after William Henry Harrison died in 1841?|His slogan had been "Tippecanoe and Tyler too!"|It is one letter away from "Taylor", said fast.
HARRISON|Which president died after about a month in office in 1841?|His was the shortest presidency in US history.|The actor Ford has this first name.
BUCHANAN|Who was president just before Abraham Lincoln?|Seven states had seceded by the time he left office.|It starts with a slang word for a dollar.
WILMOT|Whose Proviso sought to ban slavery in land won from Mexico?|It passed the House but never the Senate.|It starts with "Wil" and rhymes with "still not".
KANSAS|Which territory was called "Bleeding" in the 1850s?|Settlers fought over whether it would allow slavery.|Dorothy and Toto came from here.
SUMNER|Which senator was beaten with a cane on the Senate floor in 1856?|Preston Brooks attacked him over an antislavery speech.|It is almost "summer".
TURNER|Which Nat led an 1831 slave rebellion in Virginia?|His was one of the largest slave uprisings in US history.|The singer Tina had this last name.
GARRISON|Who published the abolitionist paper "The Liberator"?|He was a leader of the abolitionist movement.|It is also a word for troops stationed at a fort.
TRUTH|Which Sojourner spoke at the 1851 Women's Convention in Akron?|She was born Isabella Baumfree and gained her freedom in 1826.|It is the opposite of a lie.
STANTON|Which Elizabeth Cady helped write the Declaration of Sentiments?|It was modeled on the Declaration of Independence.|It starts with the short form of Stanley.
SENECA|Which Falls hosted the 1848 women's rights convention?|About three hundred people took part.|It is also the name of an ancient Roman philosopher.
MIDWAY|Which June 1942 naval battle turned the tide in the Pacific?|Together with the Battle of the Coral Sea, it helped the Allies.|It means "halfway".
NORMANDY|On which region's beaches did the Allies land on D-Day?|About 156,000 troops landed on June 6, 1944.|It starts with a man's name, "Norman".
TRUMAN|Who ordered the atomic bombs dropped on Japan?|He had been president for less than four months.|It sounds like "true man".
MARSHALL|Which Secretary of State gave his name to the plan to rebuild Europe?|It sent about 13 billion dollars to Western Europe.|It sounds like a lawman in an old Western.
MACARTHUR|Which general did Truman relieve of command in Korea in 1951?|He had publicly criticized the president's war policy.|His last name ends with a legendary king's first name.
MCCARTHY|Which Wisconsin senator led the hunt for communists in the early 1950s?|The Senate censured him in 1954.|His last name is now an "-ism" for reckless accusations.
EISENHOWER|Which president warned of the "military-industrial complex"?|He said it in his 1961 farewell address.|His nickname was "Ike".
SPUTNIK|Which Soviet satellite started the space race in 1957?|It was the first man-made satellite.|It starts like "sputter" and ends in "nik".
SELMA|From which Alabama city did marchers set out for Montgomery in 1965?|The marches helped pass the Voting Rights Act.|One of Marge Simpson's sisters has this name.
TONKIN|Which Gulf gave its name to the 1964 resolution on Vietnam?|It let President Johnson widen the war without declaring it.|It starts with "ton" and ends with "kin".
WATERGATE|Which Washington complex was burgled in June 1972?|The cover-up forced Nixon to resign in 1974.|H2O plus something in a fence.
AGNEW|Which vice president resigned in 1973?|He was charged with not reporting income that came from bribes.|It ends with the opposite of "old".
CARTER|Which president hosted the Camp David Accords in 1978?|They led to peace between Egypt and Israel.|He grew peanuts before he was president.
SHAYS|Whose 1786 rebellion exposed the weakness of the Articles of Confederation?|It helped persuade leaders to write the Constitution.|New York's old baseball stadium was named almost the same.
WHISKEY|A tax on what drink sparked a Pennsylvania rebellion in 1794?|Farmers there made it from their own grain.|Bourbon and rye are types of this.
HESSIANS|Which German troops did Washington surprise at Trenton?|Britain hired about 30,000 German soldiers.|It starts with "Hess", like the toy trucks.
CORNWALLIS|Which British general surrendered at Yorktown?|He sent General Charles O'Hara to hand over his sword.|It starts with a yellow vegetable.
MERCANTILISM|Which economic theory held that colonies exist to enrich the mother country?|Colonies sent raw materials and bought finished goods.|It starts like "merchant".
ZENGER|Whose 1735 trial was an early victory for press freedom?|The jury ignored the judge and found him not guilty.|It starts with Z and rhymes with "ginger", almost.
BACON|Whose 1676 rebellion burned Jamestown?|Frontier settlers rose up against Governor Berkeley.|It goes well with eggs.
WILLIAMS|Which Roger founded Rhode Island?|He also questioned the taking of Native land.|The actor Robin had this last name.
HUTCHINSON|Which Anne was banished from Massachusetts Bay in the 1630s?|She had criticized religious practices in the colony.|It starts with a place where rabbits live.
OGLETHORPE|Which James founded the colony of Georgia?|At first he banned slavery there.|It starts with "ogle", which means to stare.
BURR|Who killed Alexander Hamilton in a duel?|He was the sitting vice president in 1804.|It is something you might say when you feel cold.
GHENT|Which treaty ended the War of 1812?|It was signed before the Battle of New Orleans was fought.|It is also a city in Belgium.
TECUMSEH|Which Shawnee leader built a confederacy against US expansion?|He died in battle in 1813, fighting beside the British.|Union General Sherman had this middle name.
CLAY|Which Henry was known as the "Great Compromiser"?|He helped craft the deals of 1820, 1833 and 1850.|Potters shape it on a wheel.
TAMMANY|Which Hall was the political machine of "Boss" Tweed?|It traded jobs and favors for immigrant votes.|It starts with "Tamm" and ends with "any".
NAST|Which cartoonist helped bring down "Boss" Tweed?|He also made the elephant famous as the Republican symbol.|Add a Y and it means "gross".
ANTEBELLUM|Which word, meaning "before the war", describes the decades before 1861?|It is mostly used for the American South before the Civil War.|It starts like "ante up".
SCALAWAGS|What insult was used for White Southerners who supported Reconstruction?|"Carpetbagger" was the matching insult for Northerners.|It rhymes with "rally flags" and sounds like pirate talk.
COPPERHEADS|What were Democrats who opposed Lincoln in 1864 called?|They were a group within the Democratic Party.|It is also a venomous snake.
GREENBACKS|What was the paper money first issued during the Civil War called?|The government began to print it during the war.|A color plus the part of you behind your chest.
NATIVISM|What is the rejection of outside influences in favor of local customs called?|It put local people and local ways first.|It starts with "native", minus the E.
DETENTE|What was the easing of US and Soviet tensions called?|The word names a relaxing of tensions, not an end to them.|A French word, usually written with an accent.
STAGFLATION|What is high inflation combined with high unemployment called?|Slow economic growth is part of it as well.|A male deer, plus most of "inflation".
INTERREGNUM|What is the period between a president's election and inauguration called?|In 1932 and 1933 it lasted four months while the economy got worse.|It starts with "inter", meaning "between".
MUGWUMPS|Which reform-minded Republicans broke away in disgust at their candidate?|They objected to his corruption.|It starts with something you drink coffee from.
STALWARTS|Which Republicans, led by Roscoe Conkling, backed the patronage system?|President Garfield's killer said he was one of them.|The word also means "loyal and dependable".
DIXIECRATS|What were Southern Democrats who opposed integration called?|They also opposed the wider goals of the civil rights movement.|It starts with a brand of paper cups.
QUIPU|What was the Incan device that recorded information with knots called?|The threads came in different colors.|Five letters. It starts like "quip".
ENCOMIENDA|What was the Spanish crown's grant of rights to Native labor called?|It gave colonists power over Native workers.|Ten letters. It starts with "en" and ends with "enda".
CHINAMPAS|What were the floating gardens of the Aztecs called?|They were woven from reeds and filled with dirt.|It starts with the name of a large Asian country.
MATRIARCHY|What is a society in which women hold political power called?|It is the opposite of a patriarchy.|It starts like "maternal".
BERINGIA|What was the ancient land bridge between Asia and North America called?|It linked what are now Russia and Alaska.|The strait there today has almost the same name.
HISPANIOLA|On which island did Columbus land and start a Spanish colony on his first voyage?|Today it holds Haiti and the Dominican Republic.|It starts like "Hispanic".
RECONQUISTA|What was Spain's long holy war against Islam called?|It lasted nearly eight hundred years and ended in 1492.|It is Spanish for "reconquest".
JESUITS|Which Catholic order was founded in the 1540s to spread the faith?|Its full name is the Society of Jesus.|It ends with what businesspeople wear.
TIMUCUA|Which native people of Florida did the Spanish displace at St. Augustine?|St. Augustine was Spain's first settlement in North America.|It starts with "Tim".
DEISM|Which belief holds that a creator exists but does not intervene?|It grew out of the Enlightenment.|Five letters. It starts like "deity".
FREEMASONS|Which fraternal society promoted Enlightenment ideas of inquiry and tolerance?|It was founded in the early eighteenth century.|The second half names people who build with stone.
PHRENOLOGY|What was the false science of mapping the mind to human traits called?|It was later recognized as pseudoscience.|It starts with "ph" and ends with "ology".
TEMPERANCE|What was the movement to limit drinking alcohol called?|Some members went further and gave up alcohol completely.|It starts with a word for getting angry.
INDENTURE|What was a contract to work for years in return for land or money called?|Many who signed worked in the tobacco fields.|It contains the word "dent".
HEADRIGHT|Which system gave land to settlers who paid their own way to Virginia?|It was meant to draw more people to the colony.|A body part plus the opposite of "left".
REDEEMERS|What did White Southerners who fought to undo Reconstruction call themselves?|They wanted to roll back its gains.|You do this with a coupon, plus "ers".
SHARECROPPING|What was the system of paying farm rent with part of the harvest called?|The farmers did not own the land they worked.|It starts with what you do with toys.
BICAMERAL|What is a legislature with two houses called?|Roger Sherman proposed one for the new Congress.|It starts like "bicycle".
INTERNMENT|What was the forced imprisonment of Japanese Americans in WWII called?|About ten camps held them for most of the war.|It starts with "intern".
MUCKRAKERS|What were journalists who exposed social ills called?|They covered child labor and corrupt business practices.|Dirt plus a tool for leaves.
GRAFT|What were kickbacks to city bosses for political favors called?|Party machines in big cities ran on it.|Doctors do a skin one after a burn.
SPOILS|Which "system" rewarded political friends with government jobs?|Loyal supporters were paid back with appointments.|It is what milk does when left out.
SCOPES|Which teacher was tried in 1925 for teaching evolution?|His case is known as the "Monkey Trial".|Micro___ and tele___ end this way.
COXEY|Whose "Army" of jobless workers marched on Washington in 1894?|He was a businessman who wanted public works jobs.|Five letters with an X in the middle.
STONO|Which 1739 uprising of enslaved people took place in South Carolina?|The colony passed a harsh new slave code a year later.|Five letters. Drop the last O and add "e" for a rock.
DEWEY|Which George commanded US ships in the Spanish-American War?|He held the rank of commodore.|A library number system has the same name.
LOWELL|Whose visit to English mills led to new mill towns in New England?|He talked other wealthy families into investing.|It starts with the opposite of "high".
SPECULATION|What is risky investing in hope of a fast payout called?|It depends on prices in the market moving the right way.|It also means "guessing".
WADE|Whose bill, with Davis, made most voters in a rebel state swear an oath?|It was known as the Ironclad Oath.|It means to walk in shallow water.
`);

if (typeof module !== 'undefined') module.exports = { KID, ADULT };
