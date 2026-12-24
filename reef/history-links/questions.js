// Question banks. Each line is ANSWER|question|short explanation. Answers are one word, letters only.
// KID is about grade 5. ADULT is harder. Edit freely: the game reads whatever is here.
const parseBank = t => t.trim().split('\n').map(l => { const [a, q, why] = l.split('|'); return { a, q, why }; });

const KID = parseBank(`
COLUMBUS|Which explorer sailed west from Spain in 1492 and landed in the Caribbean?|He was looking for a sea route to Asia.
VIKINGS|Which Norse sailors reached North America about 500 years before Columbus?|Leif Erikson's people built a camp in Newfoundland, Canada, around 1000.
IROQUOIS|Which confederacy of Native nations in New York is also called the Haudenosaunee?|Five nations, later six, joined under one Great Law of Peace.
BUFFALO|Which large animal did Plains peoples hunt for food, clothing and shelter?|Hides became tipis and robes, and bones became tools.
TIPI|What is the cone-shaped tent used by many Plains peoples called?|Poles and hides packed up fast, so families could follow the herds.
MAIZE|What is another word for corn, a key crop for many Native peoples?|Farmers often grew it with beans and squash, the "Three Sisters".
PUEBLO|Which Spanish word for "village" names the Southwest peoples who built adobe homes?|Their adobe villages looked like stacked apartments.
AZTEC|Which empire in Mexico did Hernán Cortés conquer in 1521?|Their capital, Tenochtitlan, stood where Mexico City is today.
SPAIN|Which country paid for Columbus's voyage in 1492?|Queen Isabella and King Ferdinand backed the trip.
HUDSON|Which English explorer named Henry gave his name to a New York river?|He explored the river in 1609 while working for the Dutch.
FLORIDA|Which land did Juan Ponce de León name and claim for Spain in 1513?|He named it for the Spanish Easter season, Pascua Florida.
TOTEM|What kind of tall carved pole is made by peoples of the Pacific Northwest?|The carvings tell a family's history and stories.
JAMESTOWN|What was the first permanent English settlement in America, started in 1607?|It was named for King James I and nearly failed from hunger.
ROANOKE|Which island was home to the "Lost Colony"?|Its settlers vanished, leaving the word "Croatoan" carved on a post.
MAYFLOWER|Which ship carried the Pilgrims to America in 1620?|About 100 passengers spent 66 days crossing the Atlantic.
PLYMOUTH|Which colony did the Pilgrims start in Massachusetts in 1620?|About half the settlers died in the first winter.
PILGRIMS|What do we call the settlers who sailed on the Mayflower?|They left England to worship in their own way.
SQUANTO|Which Patuxet man taught the Pilgrims how to plant corn?|He spoke English because he had been kidnapped and taken to Europe.
THANKSGIVING|Which holiday looks back to a harvest feast held in 1621?|Pilgrims and Wampanoag people ate together for three days.
TOBACCO|Which cash crop did John Rolfe grow that made Virginia rich?|Selling it to England kept Jamestown alive.
POCAHONTAS|Which daughter of Chief Powhatan married John Rolfe?|Their marriage brought a few years of peace.
QUAKERS|Which peaceful religious group did William Penn belong to?|They believed all people are equal and refused to fight in wars.
PENN|What was the last name of William, the Quaker who founded a colony around Philadelphia?|He promised religious freedom and dealt fairly with the Lenape.
THIRTEEN|How many colonies declared independence from Britain?|They ran along the Atlantic coast from New Hampshire to Georgia.
GEORGIA|Which was the last of the original colonies to be founded?|James Oglethorpe founded it in 1733 to give poor people a new start.
PURITANS|Which religious group settled the Massachusetts Bay Colony in 1630?|They wanted to purify the Church of England.
SALEM|Which Massachusetts town held famous witch trials in 1692?|Twenty people were put to death on false charges.
PLANTATION|What was a large Southern farm that grew cash crops called?|Most of the work was done by enslaved people.
APPRENTICE|What was a young person called who learned a trade by working for a master?|Many started around age 12 and worked for about seven years.
BLACKSMITH|Which colonial worker heated and hammered iron into tools?|Every town needed one for nails, tools and horseshoes.
MARYLAND|Which colony was founded as a safe place for Catholics?|Lord Baltimore's family started it in 1634.
SLAVERY|What was the cruel system of owning people and forcing them to work without pay?|It lasted in America from the 1600s until 1865.
DUTCH|People from the Netherlands started a colony where New York is now. What are they called?|They called it New Amsterdam until England took it in 1664.
COLONY|What do you call a place that is ruled by a faraway country?|Britain's colonies had to follow laws made in London.
TEA|What did angry colonists dump into Boston Harbor in 1773?|They were protesting a tax they had no vote on.
STAMP|Which 1765 act put a tax on paper goods in the colonies?|Colonists cried "No taxation without representation!"
BOSTON|In which city did British soldiers fire on a crowd in the Massacre of 1770?|Five colonists died, and anger at Britain grew.
REVERE|Which silversmith named Paul rode at night to warn that the British were coming?|He rode to Lexington on April 18, 1775.
LEXINGTON|In which Massachusetts town were the first shots of the Revolution fired?|The fighting on April 19, 1775 started the war.
MINUTEMEN|What were colonial fighters called who could be ready very quickly?|They promised to be ready to fight in a minute.
REDCOATS|What nickname did colonists give British soldiers because of their uniforms?|British soldiers wore bright red wool coats.
JEFFERSON|Who was the main writer of the Declaration of Independence?|He was 33 years old when he wrote it.
INDEPENDENCE|What does the famous Declaration of 1776 declare?|It said the colonies were free of British rule.
WASHINGTON|Who led the Continental Army and became the first president?|He gave up power after two terms as president.
FRANKLIN|Which Founding Father is known for his kite and lightning experiment?|He showed that lightning is electricity.
HANCOCK|Whose large signature stands out on the Declaration of Independence?|His name is now slang for a signature.
PHILADELPHIA|In which city was the Declaration of Independence signed?|They met in the building now called Independence Hall.
YORKTOWN|Which Virginia town was the site of the last major battle of the Revolution?|The British surrendered there in October 1781.
FRANCE|Which country sent ships and soldiers to help America win the Revolution?|French ships trapped the British at Yorktown.
LOYALISTS|What were colonists called who stayed on the side of the king?|Many moved to Canada after the war.
PATRIOTS|What were colonists called who wanted to break away from Britain?|They wanted to govern themselves.
LAFAYETTE|Which young French officer became a trusted friend of George Washington?|He joined the American army at only 19.
ARNOLD|Which American general named Benedict became a famous traitor?|He tried to hand the fort at West Point to the British.
SARATOGA|Which 1777 battle in New York was a turning point of the Revolution?|The win convinced France to join the American side.
DELAWARE|Which icy river did Washington cross on Christmas night in 1776?|His surprise attack at Trenton lifted the army's spirits.
TREATY|What is a formal agreement between nations called?|The 1783 Treaty of Paris ended the Revolution.
PAINE|Which writer named Thomas wrote the pamphlet "Common Sense"?|His pamphlet convinced many colonists to choose independence.
ADAMS|What was the last name of John, the second president?|He was also the first president to live in the White House.
ROSS|Which Betsy is said, in legend, to have sewn the first American flag?|There is no solid proof. Her grandson made the story public in 1870.
GEORGE|What was the first name of the British king during the Revolution?|King George III ruled Britain for almost 60 years.
MILITIA|What is a group of citizens who train as soldiers for emergencies?|Farmers and shopkeepers trained together on village greens.
BOYCOTT|What is it called when people refuse to buy something as a protest?|Colonists stopped buying British cloth and tea.
JULY|In which month do Americans celebrate Independence Day?|The Declaration was adopted on July 4, 1776.
CONSTITUTION|Which document, written in 1787, sets up the US government?|It is still the highest law in the country.
CONGRESS|Which part of government makes the nation's laws?|It has two parts: the House and the Senate.
SENATE|In which part of Congress does every state get two members?|That gives small states the same voice as big ones.
PRESIDENT|Who is the leader of the executive branch?|The president carries out the laws and leads the military.
VETO|What is it called when the president rejects a bill?|Congress can still pass the bill with a two-thirds vote.
MADISON|Which president named James is called the "Father of the Constitution"?|He planned much of it and took careful notes.
RIGHTS|The first ten changes to the Constitution are called the Bill of what?|They protect freedoms such as speech and religion.
AMENDMENT|What is a change to the Constitution called?|There have been 27 so far.
COURT|The nine justices serve on the Supreme what?|It has the final say on what the Constitution means.
JUDICIAL|Which branch of government decides what laws mean?|It is made up of judges and courts.
HAMILTON|Who was the first Secretary of the Treasury?|He set up the first national bank.
DEMOCRACY|What is a government called in which people choose leaders by voting?|The word comes from Greek for "rule by the people".
PREAMBLE|What is the opening part of the Constitution, "We the People", called?|It lists the reasons for creating the government.
ARTICLES|America's first plan of government was called the what of Confederation?|It was too weak because it could not collect taxes.
EAGLE|Which bird is a symbol of the United States?|The bald eagle has been on the Great Seal since 1782.
STRIPES|The American flag has fifty stars and thirteen what?|They stand for the original colonies.
LOUISIANA|Which huge territory did the US purchase from France in 1803?|It roughly doubled the size of the country.
LEWIS|Who explored the West with William Clark?|President Jefferson sent them to explore all the way to the Pacific.
SACAGAWEA|Which Shoshone woman helped Lewis and Clark on their journey?|She helped them trade for horses, with her baby on her back.
MISSISSIPPI|Which great river formed the western border of the US in 1783?|Farmers floated their crops down it to New Orleans.
CANAL|What kind of man-made waterway linked the Hudson River to Lake Erie in 1825?|It made moving goods much cheaper and helped New York City grow.
COTTON|The gin invented in 1793 pulled seeds out of which crop?|It made cotton so profitable that slavery spread.
WHITNEY|Which inventor named Eli is known for the cotton gin?|His machine cleaned cotton far faster than hands could.
FULTON|Which Robert built a successful steamboat in 1807?|His boat carried people up the Hudson from New York City to Albany.
ALAMO|Which mission in San Antonio was the site of a famous 1836 battle?|"Remember the Alamo!" became the Texans' battle cry.
TEXAS|Which state was once its own country, nicknamed the Lone Star Republic?|It was independent for nearly ten years before joining in 1845.
JACKSON|Which president signed the Indian Removal Act in 1830?|It forced Native nations off their land in the Southeast.
CHEROKEE|Which nation, home of Sequoyah, was forced west on the Trail of Tears?|About 4,000 of them died, by the most common estimate.
OREGON|Which famous trail led settlers 2,000 miles to the Pacific Northwest?|The trip took about five months by wagon.
WAGON|What covered vehicle did families ride west in?|White canvas tops kept out the rain and dust.
GOLD|What was found at Sutter's Mill in 1848 that started a rush?|Hundreds of thousands of people hurried west to find it.
CALIFORNIA|To which state did the "forty-niners" rush?|They got their name from 1849, the year most set out.
MORSE|Whose code of dots and dashes was used on the telegraph?|Messages that took days could now arrive in minutes.
ALASKA|Which future state did the US buy from Russia in 1867?|It cost about two cents an acre.
MEXICO|Which country did the US fight in a war from 1846 to 1848?|The US gained California and much of the Southwest.
PIONEERS|What do we call the settlers who moved west to start new homes?|Many were looking for cheap farmland.
MONROE|Which president's 1823 "Doctrine" told Europe to stay out of the Americas?|He said the Americas were closed to new colonies.
KEY|Which Francis Scott wrote the words to "The Star-Spangled Banner"?|He saw the flag still flying over Fort McHenry in 1814.
BOONE|Which frontiersman named Daniel blazed the Wilderness Road?|It led settlers through the Cumberland Gap to Kentucky.
RAILROAD|What transcontinental project was finished in 1869?|Coast-to-coast trips dropped from months to about a week.
UTAH|In which present-day state was the golden spike hammered in 1869?|Two railroads met at Promontory Summit.
LINCOLN|Who was president during the Civil War?|He held the country together and helped end slavery.
UNION|What was the North called during the Civil War?|It fought to keep the country in one piece.
CONFEDERACY|What did the Southern states that left the US call themselves?|Eleven states joined, and Jefferson Davis was their president.
TUBMAN|Which Harriet led many enslaved people to freedom?|She made about 13 trips and was never caught.
DOUGLASS|Which Frederick escaped slavery and became a famous speaker and writer?|He taught himself to read and met with Lincoln three times.
GETTYSBURG|Which Pennsylvania battle in 1863 was followed by a famous Lincoln speech?|Lincoln's speech lasted only about two minutes.
GRANT|Which Union general later became the 18th president?|He accepted Lee's surrender in 1865.
LEE|Which general led the Confederate Army of Northern Virginia?|He turned down an offer to lead the Union army.
EMANCIPATION|Which Proclamation of 1863 declared enslaved people in rebel states free?|It also let Black men join the Union army.
ABOLITIONIST|What was a person called who worked to end slavery?|Some gave speeches, and others hid people who were escaping.
SUMTER|At which South Carolina fort did the Civil War begin?|Confederates fired on the fort in April 1861.
BARTON|Which nurse named Clara founded the American Red Cross?|Soldiers called her the "Angel of the Battlefield".
APPOMATTOX|In which Virginia village did Lee surrender to Grant?|The surrender on April 9, 1865 all but ended the war.
RICHMOND|Which Virginia city was the capital of the Confederacy for most of the war?|It is only about 100 miles from Washington, DC.
BOOTH|Which actor shot President Lincoln?|He shot Lincoln at Ford's Theatre in April 1865.
UNDERGROUND|Which "Railroad" was really a secret network of safe houses?|Its "conductors" guided people north to freedom.
STOWE|Which Harriet wrote "Uncle Tom's Cabin"?|Her book turned many readers against slavery.
EDISON|Who invented the phonograph and a practical light bulb?|He held more than 1,000 US patents.
BELL|Which Alexander Graham is known for inventing the telephone?|His first call in 1876 was to his helper, Mr. Watson.
WRIGHT|Which brothers flew the first successful airplane in 1903?|The first flight, near Kitty Hawk, lasted 12 seconds.
FORD|Who built the Model T car on a moving assembly line?|The moving line made cars cheap enough for many families.
LIBERTY|What does the giant statue in New York Harbor stand for?|The statue was a gift from France in 1886.
ELLIS|Which island was the first stop for millions of newcomers to New York?|About 12 million people passed through it.
IMMIGRANT|What is a person called who moves to a new country to live?|Many came to find work, safety or freedom.
ANTHONY|Which Susan B. fought for women's right to vote?|She was arrested for voting in 1872.
SUFFRAGE|What word means the right to vote?|Women won it nationwide with the 19th Amendment in 1920.
ROOSEVELT|Which president named Theodore loved nature, and had a toy bear named after him?|He protected about 230 million acres of public land.
PANAMA|In which country did the US build a canal joining two oceans?|Ships no longer had to sail around South America.
CARVER|Which scientist named George Washington found many uses for peanuts?|He taught farmers to plant peanuts to heal worn-out soil.
KELLER|Which Helen, who was deaf and blind, became a famous author?|Her teacher, Anne Sullivan, spelled words into her hand.
EARHART|Who was the first woman to fly alone across the Atlantic Ocean?|She made the flight in 1932 and vanished over the Pacific in 1937.
DEPRESSION|What do we call the "Great" hard times of the 1930s?|At its worst, about one worker in four had no job.
DUST|What filled the air in the 1930s "Bowl" on the Great Plains?|Drought and overplowing let the wind carry off the soil.
HAWAII|In which present-day state is Pearl Harbor?|It became the 50th state in 1959.
GERMANY|Which country did Adolf Hitler lead in World War II?|His Nazi government murdered six million Jewish people.
JAPAN|Which country attacked Pearl Harbor in 1941?|The attack brought the US into World War II.
PARKS|Which Rosa refused to give up her bus seat in 1955?|Her arrest started a bus boycott that lasted 381 days.
KING|Which Martin Luther gave the "I Have a Dream" speech?|He gave it in Washington, DC, in 1963.
MONTGOMERY|In which Alabama city did a famous bus boycott begin in 1955?|It ended when the Supreme Court ruled against bus segregation.
BRIDGES|Which six-year-old Ruby integrated a New Orleans school in 1960?|Federal marshals walked her past angry crowds.
KENNEDY|Which president set the goal in 1961 of landing a person on the Moon?|Astronauts reached that goal in 1969, after his death.
ARMSTRONG|Who was the first person to walk on the Moon?|He called it "one giant leap for mankind".
APOLLO|What was the name of the NASA program that put people on the Moon?|Twelve astronauts walked on the Moon from 1969 to 1972.
ROBINSON|Which Jackie broke the color barrier in major league baseball in 1947?|He played for the Brooklyn Dodgers.
OBAMA|Who was the first African American president?|He was elected in 2008 and served two terms.
CHAVEZ|Which leader named Cesar fought for the rights of farm workers?|He helped lead a national boycott of grapes.
SEGREGATION|What is it called when people are kept apart because of race?|The Civil Rights Act of 1964 banned it in public places.
RUSHMORE|Which mountain in South Dakota has the faces of four presidents?|They are Washington, Jefferson, Theodore Roosevelt and Lincoln.
`);

const ADULT = parseBank(`
FEDERALIST|Hamilton, Madison and Jay wrote which "Papers" to argue for ratification?|There were 85 essays, all signed "Publius".
MARBURY|Whose 1803 case against Madison established judicial review?|It let courts strike down laws that break the Constitution.
MCCULLOCH|Whose case against Maryland upheld the national bank in 1819?|States, the Court said, cannot tax the federal government.
PLESSY|Whose 1896 case against Ferguson upheld "separate but equal"?|Brown v. Board of Education rejected it for schools in 1954.
SCOTT|Which Dred was denied citizenship by the Supreme Court in 1857?|The ruling also said Congress could not ban slavery in the territories.
NULLIFICATION|What was South Carolina's claimed power to void a federal tariff in 1832?|Jackson threatened force, and a compromise tariff ended the crisis.
ANTIETAM|Which 1862 battle was the bloodiest single day in American history?|About 23,000 were killed, wounded or missing in one day.
VICKSBURG|Which river city fell to Grant on July 4, 1863?|It gave the Union control of the Mississippi.
SHILOH|Which April 1862 battle was fought near Pittsburg Landing, Tennessee?|Its huge casualties ended hopes of a short war.
CARPETBAGGER|What did Southerners call a Northerner who moved south after the Civil War?|The insult came from cheap luggage made of carpet.
HAYES|Who became president through the Compromise of 1877?|In return, federal troops left the South and Reconstruction ended.
GARFIELD|Which president was shot in 1881 by Charles Guiteau?|His death led to civil service reform.
MCKINLEY|Which president was assassinated in Buffalo in 1901?|Theodore Roosevelt, his vice president, took over.
TAFT|Who served as both president and Chief Justice?|He is the only person to have held both jobs.
COOLIDGE|Which president was sworn in by his father in Vermont in 1923?|His father, a notary, swore him in by lamplight.
HARDING|Which president promised a "return to normalcy"?|Voters were tired after World War I.
TEAPOT|Which Dome gave its name to a 1920s oil lease scandal?|Interior Secretary Albert Fall went to prison for taking bribes.
HOOVER|Who was president when the stock market crashed in 1929?|He had been in office less than eight months.
WILSON|Which president issued the Fourteen Points?|The last point called for a League of Nations.
LUSITANIA|Which British liner did a German U-boat sink in May 1915?|Nearly 1,200 people died, including 128 Americans.
ZIMMERMANN|Whose 1917 telegram proposed a German alliance with Mexico?|It offered Mexico help to regain Texas, New Mexico and Arizona.
VERSAILLES|Which 1919 treaty did the US Senate refuse to ratify?|Many senators opposed joining the League of Nations.
PROHIBITION|What did the 18th Amendment begin and the 21st end?|The ban on alcohol lasted from 1920 to 1933.
SINCLAIR|Which Upton exposed the meatpacking industry in "The Jungle"?|It helped pass the Pure Food and Drug Act of 1906.
TARBELL|Which muckraker named Ida investigated Standard Oil?|The Supreme Court broke up the company in 1911.
RIIS|Who photographed New York tenements for "How the Other Half Lives"?|His photos pushed the city to improve housing.
ADDAMS|Who co-founded Hull House in Chicago in 1889?|She won the Nobel Peace Prize in 1931.
CARNEGIE|Which steel magnate wrote "The Gospel of Wealth"?|He paid for more than 2,500 libraries.
ROCKEFELLER|Who founded Standard Oil?|It once controlled about 90 percent of US oil refining.
PULLMAN|Which railcar maker's workers set off a national strike in 1894?|President Cleveland sent federal troops to break it.
HAYMARKET|In which Chicago square did a bomb explode at an 1886 labor rally?|Workers were rallying for an eight-hour day.
GOMPERS|Who was the first president of the American Federation of Labor?|He focused on wages, hours and working conditions.
GERONIMO|Which Apache leader surrendered to US forces in 1886?|He was held as a prisoner of war until he died in 1909.
CUSTER|Who commanded the 7th Cavalry at the Little Bighorn?|Lakota and Cheyenne fighters won the battle in June 1876.
DAWES|Which 1887 act split tribal land into individual allotments?|Native nations lost about 90 million acres as a result.
SEWARD|Critics called the purchase of Alaska whose "Folly"?|In fact, most newspapers at the time supported the deal.
GADSDEN|Which 1853 purchase added land to southern Arizona and New Mexico?|The US wanted the land for a southern railroad.
POLK|Which president led the country through the Mexican-American War?|He served one term, as he had promised.
TYLER|Who was the first vice president to take over after a president's death?|He replaced William Henry Harrison in 1841.
HARRISON|Which president died after about a month in office in 1841?|His was the shortest presidency in US history.
BUCHANAN|Who was president just before Abraham Lincoln?|Seven states had seceded by the time he left office.
WILMOT|Whose Proviso sought to ban slavery in land won from Mexico?|It passed the House but never the Senate.
KANSAS|Which territory was called "Bleeding" in the 1850s?|Settlers fought over whether it would allow slavery.
SUMNER|Which senator was beaten with a cane on the Senate floor in 1856?|Preston Brooks attacked him over an antislavery speech.
TURNER|Which Nat led an 1831 slave rebellion in Virginia?|Southern states answered with even harsher slave laws.
GARRISON|Who published the abolitionist paper "The Liberator"?|He printed it for 35 years, until slavery ended.
TRUTH|Which Sojourner spoke at the 1851 Women's Convention in Akron?|She was born into slavery in New York.
STANTON|Which Elizabeth Cady helped write the Declaration of Sentiments?|It was modeled on the Declaration of Independence.
SENECA|Which Falls hosted the 1848 women's rights convention?|Frederick Douglass spoke there in favor of women voting.
MIDWAY|Which June 1942 naval battle turned the tide in the Pacific?|Japan lost four aircraft carriers.
NORMANDY|On which region's beaches did the Allies land on D-Day?|About 156,000 troops landed on June 6, 1944.
TRUMAN|Who ordered the atomic bombs dropped on Japan?|He had been president for less than four months.
MARSHALL|Which Secretary of State gave his name to the plan to rebuild Europe?|It sent about 13 billion dollars to Western Europe.
OPPENHEIMER|Who directed the Los Alamos laboratory?|The first bomb was tested in New Mexico in July 1945.
KOREMATSU|Whose 1944 case challenged the removal of Japanese Americans?|He lost, and the Court disavowed the ruling in 2018.
MACARTHUR|Which general did Truman relieve of command in Korea in 1951?|He had publicly criticized the president's war policy.
MCCARTHY|Which Wisconsin senator led the hunt for communists in the early 1950s?|The Senate censured him in 1954.
EISENHOWER|Which president warned of the "military-industrial complex"?|He said it in his 1961 farewell address.
SPUTNIK|Which Soviet satellite started the space race in 1957?|The shock led to the creation of NASA in 1958.
SELMA|From which Alabama city did marchers set out for Montgomery in 1965?|The marches helped pass the Voting Rights Act.
MIRANDA|Whose 1966 case requires police to tell suspects their rights?|That is why police say, "You have the right to remain silent."
TONKIN|Which Gulf gave its name to the 1964 resolution on Vietnam?|It let President Johnson widen the war without declaring it.
WATERGATE|Which Washington complex was burgled in June 1972?|The cover-up forced Nixon to resign in 1974.
AGNEW|Which vice president resigned in 1973?|He pleaded no contest to tax evasion.
CARTER|Which president hosted the Camp David Accords in 1978?|They led to peace between Egypt and Israel.
REAGAN|Which president said "tear down this wall" in Berlin?|He said it in 1987, and the Wall opened in 1989.
SHAYS|Whose 1786 rebellion exposed the weakness of the Articles of Confederation?|It helped persuade leaders to write the Constitution.
WHISKEY|A tax on what drink sparked a Pennsylvania rebellion in 1794?|Washington led troops to show the new government had power.
HESSIANS|Which German troops did Washington surprise at Trenton?|Britain hired about 30,000 German soldiers.
CORNWALLIS|Which British general surrendered at Yorktown?|He claimed to be ill and sent his deputy to the ceremony.
MERCANTILISM|Which economic theory held that colonies exist to enrich the mother country?|Colonies sent raw materials and bought finished goods.
ZENGER|Whose 1735 trial was an early victory for press freedom?|The jury ignored the judge and found him not guilty.
BACON|Whose 1676 rebellion burned Jamestown?|Frontier settlers rose up against Governor Berkeley.
WILLIAMS|Which Roger founded Rhode Island?|He had been banished for calling for religious freedom.
HUTCHINSON|Which Anne was banished from Massachusetts Bay in the 1630s?|She had challenged the colony's ministers.
OGLETHORPE|Which James founded the colony of Georgia?|At first he banned slavery there.
BURR|Who killed Alexander Hamilton in a duel?|He was the sitting vice president in 1804.
GHENT|Which treaty ended the War of 1812?|It was signed before the Battle of New Orleans was fought.
TECUMSEH|Which Shawnee leader built a confederacy against US expansion?|He died in battle in 1813, fighting beside the British.
CALHOUN|Which South Carolinian resigned as vice president in 1832?|He left to speak for his state in the Senate.
CLAY|Which Henry was known as the "Great Compromiser"?|He helped craft the deals of 1820, 1833 and 1850.
TAMMANY|Which Hall was the political machine of "Boss" Tweed?|It traded jobs and favors for immigrant votes.
NAST|Which cartoonist helped bring down "Boss" Tweed?|He also made the elephant famous as the Republican symbol.
`);

if (typeof module !== 'undefined') module.exports = { KID, ADULT };
