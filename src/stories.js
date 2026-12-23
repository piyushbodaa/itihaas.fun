// One block per expedition. Each line is a find, the search prompt, the story and a puzzle clue.
// Use a leading date followed by "~" on all three clues for a chronological puzzle.
export const stories = []
function chapter(book, unit, title, decoys, script) {
  const stops = script
    .trim()
    .split('\n')
    .map((line) => {
      const [item, prompt, story, evidence] = line.split('|')
      const [date, clue] = evidence.includes('~') ? evidence.split('~') : [null, evidence]
      return { item, prompt, story, date, clue }
    })
  stories.push({
    id: book + '-' + unit,
    book,
    unit,
    title,
    stops,
    decoys: decoys.split('|'),
    grade: 'fghijkl'.indexOf(book[0]) + 6,
    optional: book === 'ix',
    art: stories.length + 1,
  })
}

chapter(
  'fees1',
  4,
  'Timeline and Sources of History',
  'A family song',
  `
Timeline|Find the tool that places events in order.|Your journey begins at a rock shelter. The people who painted these walls left no written date. To place their lives beside ours, draw a line through time. Years marked BCE count down towards 1 BCE. The next year is 1 CE. There is no year zero.|Puts earlier and later events on one line
Stone tool|Pick up the object an archaeologist could excavate.|A song handed down in a family is an oral source. An old book is a literary one. But here, under a layer of soil, a sharp edge shows where someone struck one stone against another. Even without words, an object can tell a story.|Physical evidence of early human work
Grain|What could a family sow again next season?|Early groups moved in search of plants and game, made tools and used fire. As the climate warmed after the last Ice Age, some people began tending crops and keeping animals. Staying near fields for several seasons helped villages grow.|A crop that could be stored after harvest
`,
)
chapter(
  'fees1',
  5,
  'India, That Is Bharat',
  'Magadha',
  `
Sapta Sindhava|Trace the early name for the region of seven rivers.|Rivers cross the first map in your journal. The Rig Veda names a northwestern region after seven streams. Other texts mention particular kingdoms, including Magadha in the east. Names for whole stretches of the subcontinent also began to appear.|A region described in the Rig Veda
Bharata|Which ancient name survives alongside India in the Constitution?|The Mahabharata names many peoples and places. Its geography includes Bharatavarsha and Jambudvipa. A Purana describes the land between the ocean and snowy mountains. Open the Constitution today and you will find one of those names in a shorter form.|An ancient name in Article 1
Sindhu|Follow the river behind the name India.|Travellers carried names across languages. Persians used a form beginning with H for the great river of the northwest. Greek forms lost that sound. The name India took shape through these encounters. Chinese travellers also recorded names for the land.|River behind Persian and Greek names
`,
)
chapter(
  'fees1',
  6,
  'The Beginnings of Indian Civilisation',
  'Rock shelter',
  `
Covered drain|Follow the water leaving a Harappan house.|Around 2600 BCE, cities grew across the Indus region and beyond. Walk down a straight street. Water from a bathing area runs out of a brick house into a channel under the street. Keeping this system working took planning across many households.|Took wastewater away from houses
Reservoir|Find where Dholavira stored water for a dry season.|At Mohenjo-daro, people drew water from many wells. Dholavira faced a different problem. Its builders guided seasonal flows into enormous storage basins. Steps cut down the sides let people reach the water as its level fell.|Collected seasonal water at Dholavira
Carnelian bead|Select the polished red ornament that could travel far from a workshop.|Craft workers drilled tiny holes in hard red stone. Goods like these reached distant markets, including Mesopotamia. After about 1900 BCE many cities declined. Rivers and climate changed, and people spread into smaller settlements. The reasons are still debated.|Evidence for craft production and exchange
`,
)
chapter(
  'fees1',
  7,
  'India’s Cultural Roots',
  'A royal decree',
  `
Oral recitation|Save the method that kept Vedic sounds intact.|Under a spreading tree a student follows a teacher, syllable by syllable. Generations preserved Vedic hymns by listening, repeating and checking the sounds. Later, dialogues in the Upanishads asked what lies behind the changing world and what the self might be.|Transmission of hymns by voice
Buddha|Whose search led to awakening at Bodh Gaya?|Siddhartha Gautama left a sheltered life to seek a way out of suffering. After years of searching he attained enlightenment beneath a tree. He taught that craving binds people to suffering and that disciplined conduct and attention can help free them.|Teacher of a path beyond craving
Ahimsa|Which principle asks us to avoid harming living beings?|Mahavira, the twenty-fourth Jain Tirthankara, taught a demanding practice of non-violence. Every living being mattered. Beyond the great teaching traditions, local and tribal communities kept stories of the natural world alive. These traditions influenced one another over time.|Jain commitment to non-violence
`,
)
chapter(
  'fees1',
  8,
  'Unity in Diversity, or ‘Many in the One’',
  'A single language',
  `
Rice|Collect the grain behind both a steamed cake and a bowl of cooked grains.|Stalls in the market look different at every turn. A handful of the same grain might be steamed whole, ground into flour or fermented in a batter. Ingredients connect kitchens across regions even when the dishes taste quite different.|One staple behind many dishes
Sari|Find the long unstitched cloth worn in many styles.|One length of cloth can be tucked, pleated and draped in dozens of ways. A weaver’s choice of fibre, colour and pattern can point to a particular place. Even harvest festivals close together on the calendar carry different local names.|Regional weaving and draping
Ramayana|Find the epic that follows Rama’s journeys.|A storyteller begins a familiar tale. A listener knows another version, told in a different language and set among familiar local hills. The stories of Rama and of the Mahabharata have travelled through song, performance, writing and tribal traditions.|An epic retold in many languages
`,
)

chapter(
  'gees1',
  4,
  'New Beginnings: Cities and States',
  'An empire',
  `
Mahajanapada|Identify a large territorial state such as Magadha.|Centuries after Harappan cities declined, another wave of urban growth spread through the subcontinent. By about the sixth century BCE, some janapadas had grown into powerful states. Fortified capitals guarded storehouses, streets and workshops.|A large state with a fortified capital
Assembly|Where could members of a gana debate a decision?|In some states kings ruled. Elsewhere, groups of leading families met to debate and decide common matters. The Vajji confederacy was one example. Participation in these gatherings was much narrower than in a democracy with universal voting rights.|Collective decision-making among a restricted group
Punch-marked coin|Find a small piece of metal stamped for exchange.|Iron tools helped some farmers clear and work land. Extra produce supported craft workers and traders. Stamped pieces of metal changed hands in growing markets. In other regions, burials marked with large stones reveal local communities and their skills.|Money carrying stamped symbols
`,
)
chapter(
  'gees1',
  5,
  'The Rise of Empires',
  'Kanishka',
  `
Magadha|Trace the kingdom with access to fertile plains, rivers and iron.|A boat can carry grain much farther than a cart. Near the Ganga, rulers gained access to transport, farmland, forests and iron. Bimbisara and his successors expanded a kingdom that would become the centre of a much larger empire.|Power centred in today’s Bihar
Chandragupta|Who founded the Mauryan dynasty?|Alexander marched into the northwest and turned back when his soldiers refused to go farther. Soon afterwards a new ruler, helped in tradition by Kautilya, displaced the Nandas. From Pataliputra his government oversaw a vast territory.|Overthrew the Nandas
Ashoka|Whose inscriptions speak of regret after the conquest of Kalinga?|After a devastating war, a Mauryan ruler had messages cut into rocks and pillars. His dhamma called for restraint, kindness and respect across traditions. An inscription lets us hear what a ruler wanted people to learn, even if their responses remain unknown.|Edicts about dhamma
`,
)
chapter(
  'gees1',
  6,
  'The Age of Reorganisation',
  'The Guptas',
  `
Satavahanas|Find the dynasty linking inland Deccan towns with trading ports.|The Mauryan Empire broke up. The Shungas held power in parts of the north while a new dynasty grew in the Deccan. Coins, cave donations and routes through the hills show merchants and rulers connected to the western coast.|Deccan routes and cave donations
Sangam poetry|Choose a literary source for the early Tamil kingdoms.|At the southern ports, overseas merchants sought spices and pearls. The Cheras, Cholas and Pandyas ruled different regions. Verses remember chiefs, battles, landscapes, lovers and the work of ordinary people. Read them alongside objects from port towns.|Early Tamil verses about life and rulers
Kushanas|Whose realm under Kanishka connected Central Asia and northern India?|New rulers crossed the northwestern passes. Under Kanishka, routes linking Central Asia to the subcontinent carried merchants, Buddhist teachers and ideas about art. Sculptors in Gandhara brought several artistic traditions together in images of the Buddha.|Kanishka and transcontinental exchange
`,
)
chapter(
  'gees1',
  7,
  'The Gupta Era: An Age of Tireless Creativity',
  'Harsha',
  `
Prayaga pillar|Locate the monument bearing a court poet’s praise of Samudragupta.|In the fourth century CE the Guptas rose in northern India. Harishena recorded campaigns and relations with other rulers on a stone column that already carried Ashoka’s words. Praise written at court needs careful comparison with other evidence.|Harishena’s account of campaigns
Faxian|Find the Chinese monk who travelled during Chandragupta II’s reign.|Follow a pilgrim seeking Buddhist texts. His account describes towns, travel and monasteries. Coins and inscriptions add details that a visitor might miss. Other powers, including the Vakatakas in the Deccan, shared this age of artistic experiment.|A visitor seeking Buddhist teachings
Aryabhata|Whose calculations explained the apparent movement of the stars through Earth’s rotation?|Poets such as Kalidasa wrote plays and verse. In mathematics and astronomy, one scholar reasoned that a moving observer could see fixed objects appear to move. Though Gupta power later declined, works from this era continued to circulate.|Mathematics and a rotating Earth
`,
)
chapter(
  'gees1',
  8,
  'How the Land Becomes Sacred',
  'A royal boundary',
  `
Pilgrimage|What kind of journey links a traveller to a holy place?|Follow a path worn by generations. A mountain, a river or a place associated with a teacher may bring travellers from far away. Buddhist, Jain, Sikh, Hindu and other communities have built networks of destinations that cross political boundaries.|A journey made for devotion
Kumbh Mela|Find the gathering that rotates among four places by rivers.|At Prayagraj, streams of people meet near the meeting of rivers. Large gatherings also take place at Haridwar, Nashik and Ujjain. Their routes bring languages, stories and practices from distant places into contact.|A gathering at four river sites
Sacred grove|Choose the patch of woodland protected by local custom.|Beyond famous rivers and peaks, some communities set aside a small forest. Rules may restrict cutting trees or hunting there. A practice rooted in reverence can also shelter rare plants and animals and help protect a water source.|Community protection of a forest
`,
)
chapter(
  'gees2',
  3,
  'Empires and Kingdoms: 6th to 10th Centuries',
  'The Mauryas',
  `
Kannauj|Locate the city contested by three major powers after Harsha.|Harsha ruled much of northern India from a city on the Ganga plain. Its position gave access to routes and fertile land. After his time, the Palas, Pratiharas and Rashtrakutas each tried to command it.|A three-way struggle on the Ganga plain
Rashtrakutas|Which Deccan dynasty sponsored the great rock-cut Kailasa temple at Ellora?|Move south through lands ruled at different times by the Chalukyas and their successors. At Ellora, workers carved a temple down into solid rock. Patronage could leave an architectural record long after the balance of power changed.|Kailasa temple at Ellora
Cholas|Whose village inscriptions at Uttaramerur describe local committees?|In the south, Pallava and later Chola rulers supported farming and temple building. Inscriptions describe qualifications for village committees, including ones looking after tanks. Water for the next crop depended on decisions made close to home.|Inscriptions about village government
`,
)
chapter(
  'gees2',
  4,
  'Turning Tides: 11th and 12th Centuries',
  'Sanchi',
  `
Somnath|Identify the temple on the Gujarat coast raided by Mahmud of Ghazni.|From the northwest Mahmud led repeated raids, seizing wealth and damaging temples. One raid reached the coast of Gujarat. The scholar al-Biruni studied Sanskrit and wrote about Indian life during this turbulent period.|A temple raided on the western coast
Thanjavur|Which Chola capital holds Rajaraja’s great Brihadishvara temple?|Turn towards the Kaveri delta. Rajaraja I built a monumental temple, and Rajendra I sent expeditions north and overseas. Inscriptions list gifts and workers, showing how worship, craft and the resources of a kingdom came together.|A monumental temple in the Kaveri delta
Tarain|Find the battlefield where the outcome reversed in 1192.|In 1191 Prithviraja defeated Muhammad Ghuri. A year later the armies met again and Ghuri won. The second battle opened a path towards new centres of rule in the north. Regional powers and cultural exchange continued elsewhere.|Two battles a year apart
`,
)
chapter(
  'gees2',
  5,
  'India, a Home to Many',
  'A military outpost',
  `
Synagogue|Find the place of worship built by a Jewish community.|Ships brought traders to the Malabar coast. Jewish communities established homes and places of worship there. Long-established Syriac Christian communities also grew in Kerala. Oral traditions and surviving buildings preserve different pieces of these histories.|Jewish worship on the Malabar coast
Parsis|Which community tells a story of sugar dissolving into milk?|A tradition tells of Zoroastrian migrants from Persia arriving in Gujarat. In the story, a bowl full of milk signals that there is little room. Adding sugar promises sweetness without spilling a drop. The account carries a community’s memory of finding a home.|A Zoroastrian migration story
Polish children|Who found wartime refuge under the Maharaja of Nawanagar?|Arab merchants, Africans, Armenians and many others made homes in India. During the Second World War, displaced children from Europe found safety at Balachadi. Tibetan refugees later established settlements and carried forward their language and traditions.|A wartime shelter at Balachadi
`,
)

chapter(
  'hees1',
  2,
  'Reshaping India’s Political Map',
  'The Pallavas',
  `
Delhi Sultanate|Which power ruled from Delhi before Babur’s victory?|From the thirteenth century, successive dynasties based in Delhi tried to control distant regions. Local resistance and rebellions made that authority uneven. In the south, Vijayanagara and the Bahmani kingdom emerged as rivals in the fourteenth century.|Successive dynasties based in Delhi from 1206
Mughals|Name the dynasty founded by the victor at Panipat in 1526.|Babur defeated Ibrahim Lodi with the help of field artillery. Later, Akbar extended his domains through both warfare and alliances. Under his successors, court wealth grew, but the demands of campaigns and conflicts with regional powers strained the empire.|Babur and Akbar
Ahoms|Who held back a Mughal force on the Brahmaputra?|On the Brahmaputra in 1671, Lachit Borphukan used knowledge of the river to good effect at Saraighat. In other regions too, rulers and communities pursued their own aims. Sikh groups and the Marathas became increasingly important political forces.|Victory at Saraighat
`,
)
chapter(
  'hees1',
  3,
  'The Rise of the Marathas',
  'Agra',
  `
Raigad|Find the hill fort where Shivaji was crowned.|In the Western Ghats, Shivaji gained forts and used fast-moving forces against larger armies. He escaped from confinement in Agra. In 1674 his coronation proclaimed a sovereign kingdom. Coastal forts and a navy helped protect its seaboard.|1674~Shivaji’s coronation
Panipat|Where did Ahmad Shah Abdali defeat the Marathas?|After Shivaji, the struggle with the Mughals continued. Under the Peshwas, Maratha power expanded far beyond the Deccan. A northern campaign ended in terrible losses on a battlefield in 1761. Maratha leaders later recovered much of their influence.|1761~A setback against Abdali
Peshwa|Whose office lost power after the last Anglo-Maratha war?|Several Maratha houses held large territories. Rivalries weakened their ability to act together against the East India Company. The last of three wars ended in 1818. Forts, records of administration and works sponsored by rulers such as Ahilyabai Holkar preserve a wider legacy.|1818~End of the last Anglo-Maratha war
`,
)
chapter(
  'hees1',
  4,
  'The Colonial Era in India',
  'Puducherry',
  `
Kozhikode|Find the Malabar port also called Calicut.|In 1498 Vasco da Gama reached the southwest coast by sea around Africa. Portuguese forces sought to control shipping and the spice trade. Dutch, English and French companies later competed for Indian goods, trading concessions and fortified bases.|1498~Vasco da Gama arrives in India
Plassey|Locate the battle where the Company defeated Siraj-ud-daulah.|In Bengal, a trading company turned rivalries at court to its advantage. In 1757 the defection of key commanders helped Robert Clive win. After another victory at Buxar, the Company acquired rights to collect revenues in Bengal, Bihar and Orissa.|1757~Company victory over Bengal’s nawab
Meerut|Where did the rising spread from to Delhi in May 1857?|Land policies, economic pressures, annexations and grievances in the army stirred resistance. In 1857 troops rose against their officers and rode to Delhi. Civilians joined in many places. British forces suppressed the uprising, and the Crown took over Company rule.|1857~Sepoys march to Delhi
`,
)
chapter(
  'hees2',
  2,
  'India’s Long Road to Independence',
  'The Cabinet Mission',
  `
Congress|Which national organisation first met in Bombay in 1885?|After the Crown took control, social reform, writing and a growing press helped Indians debate their future. In 1885 delegates from many regions gathered in Bombay. Early nationalists pressed for a larger voice in government and challenged the economic drain.|1885~First national session in Bombay
Swadeshi|Find the movement urging people to buy locally made goods.|The partition of Bengal in 1905 triggered protests. Many people boycotted foreign cloth and encouraged Indian industry and education. Revolutionaries also organised. Gandhi later drew much larger numbers into campaigns of non-cooperation and civil disobedience.|1905~Boycott after Bengal’s partition
Quit India|Which call for immediate British withdrawal came in August 1942?|With India drawn into the Second World War, a mass movement demanded an end to British rule. Leaders were arrested. Subhas Chandra Bose led the Indian National Army abroad. In August 1947 independence came with Partition, enormous displacement and violence.|1942~Demand for immediate British withdrawal
`,
)
chapter(
  'hees2',
  3,
  'A Journey Through Indian Architecture',
  'A palace garden',
  `
Dholavira|Find the Harappan city with stone fortifications and reservoirs.|Read the city like a plan. Walls divided areas, gates regulated movement and channels guided scarce water. Even without a surviving builder’s account, the relationship between streets, reservoirs and gates reveals decisions about life in a dry landscape.|Harappan urban planning
Sanchi|Which site has a great stupa with carved gateways?|A dome rises inside a stone railing. A visitor can pass a gateway and walk around the mound. Carved scenes and inscriptions tell of devotion and donors. In other places artisans cut shrines directly into a cliff, removing stone to create space.|A path around a Buddhist monument
Rani ki Vav|Choose the Gujarat stepwell where architecture descends below ground.|At Patan, flights of steps pass elaborate sculpture on the way down to water. Elsewhere, builders shaped tall temple towers, domes, arches, gardens, forts and homes. Materials and techniques travelled with craftspeople as rulers and communities commissioned new buildings.|Steps and sculpture leading down to water
`,
)
chapter(
  'hees2',
  8,
  'Cultural Currents: 13th to 17th Centuries',
  'A revenue survey',
  `
Kabir|Which poet associated with weaving questioned religious divisions in couplets?|Devotional songs crossed boundaries of region and language. A poet remembered as a weaver used everyday images to challenge empty rituals. Guru Nanak travelled and taught devotion to one God. Sufi gatherings also brought people together through poetry and song.|Verses challenging divisions
Miniature|Identify the small detailed painting that could be bound into a manuscript.|Musicians drew from different traditions. In painting workshops artists divided the work of drawing, colouring and finishing a page. Persian and Indian practices met at Mughal courts. Regional painters developed their own ways of showing landscape, stories and daily life.|Fine painting on a page
Dara Shikoh|Find the prince associated with a Persian translation of the Upanishads.|Literary exchange involved translation as well as new writing in regional languages. A son of Shah Jahan studied different religious traditions and sought connections between them. His translation project brought Sanskrit philosophical works to new readers.|Translation across learned languages
`,
)

chapter(
  'iest1',
  4,
  'Early Humans and Beginning of Civilisation',
  'Iron smelting|Coin minting',
  `
Stone flakes|What might survive from a hunter’s toolkit before writing?|A river bank yields a sharp edge and a scatter of chips. Archaeologists look at their shape and the layers around them. Much of early human history must be pieced together this way, since stone often survives when wood, hide and fibre disappear.|Palaeolithic toolmaking
Domestication|Name the process that changed plants and animals over generations.|Small blades became useful in composite tools. In some regions people saved seeds and tended animals. Selecting what to sow and breed gradually changed the species themselves. Farming villages developed at different times, while other groups continued to gather and hunt.|Selective cultivation and herding
Cuneiform|Find the wedge-shaped writing used by Mesopotamian scribes.|Surplus and specialised work helped cities grow. Weighing goods and recording deliveries became important. In Mesopotamia scribes pressed reeds into clay. Egypt, China and the Harappan world developed distinctive systems of writing. Harappan signs still resist secure reading.|Record keeping on clay
`,
)
chapter(
  'iest1',
  5,
  'State and Society up to 1000 CE',
  'A caravan|A monastery',
  `
Sabha|Identify one assembly mentioned in Vedic texts.|Who had a voice in decisions? Vedic literature remembers gatherings including the samiti and another assembly. Over time, territorial states, kingdoms and confederacies developed. Texts about how rulers should act can be tested against inscriptions describing what they did.|A Vedic gathering
Nalanda|Find the great centre of learning in present-day Bihar.|As larger states organised administration, learning flourished in households, monasteries and other institutions. Scholars travelled considerable distances to study at a renowned monastic centre in Bihar. Patronage and gifts helped sustain teachers and students there.|A centre of monastic scholarship
Guild|Which body could regulate a craft and accept deposits?|Follow silk weavers moving from Gujarat to Dashapura. A shared profession bound members together even after migration. Associations of merchants and artisans arranged production, set standards and sometimes invested money, using interest to support religious or public purposes.|A shreni of craftspeople
`,
)
chapter(
  'iest2',
  3,
  'Resistance and Resilience (1000–1700 CE)',
  'A grant of land|A pilgrimage',
  `
Vijayanagara|Identify the southern empire whose capital stood by the Tungabhadra.|As kingdoms faced invading armies and regional rivals, alliances shifted. South of the Deccan a powerful capital grew among rocky hills. Successive rulers built defences, supported trade and drew on people and military techniques from several regions.|An imperial centre among granite hills
Ahom fleet|Find the force that used river channels at Saraighat.|In Assam, the balance of power depended partly on the shape of the Brahmaputra. In 1671 local commanders exploited narrow waters against a Mughal expedition. Elsewhere, hill forts, mobility and networks of allies helped rulers protect their territories.|River warfare in Assam
Bhakti|Which devotional tradition carried teachings in regional languages?|Across changing political frontiers, singers and poets reached audiences in familiar languages. Some praised a deity with attributes, others the formless divine. Their compositions circulated far beyond courts. Merchants and craftsmen also sustained cultural life through trade and gifts.|Devotion expressed in regional verse
`,
)
chapter(
  'ix',
  1,
  'India and the World I',
  'A cavalry route|An assembly',
  `
Harappan beads|Which small drilled objects connect Indus workshops with western markets?|This optional route follows a topic in the CBSE outline. Begin with carnelian worked in the Indus region. Finds from Mesopotamia show how finished goods could travel far from the settlements where specialised workers shaped and drilled them.|Stone ornaments found far from home
Monsoon winds|What seasonal force could help a sailing ship make the return journey?|In later centuries, merchants crossing the Arabian Sea timed voyages to use changes in wind direction. Pepper and textiles found distant buyers. Roman coins recovered in southern India add another trace of connections across the Indian Ocean.|A seasonal rhythm for ocean travel
Buddhist monks|Who journeyed to India in search of teachings and carried manuscripts back to China?|Goods were only part of the exchange. Pilgrims including Faxian and Xuanzang visited centres of learning and took texts home. Across Southeast Asia, local communities also adapted religious stories, writing systems and forms of architecture in their own ways.|Travellers who helped transmit texts
`,
)

chapter(
  'jess3',
  1,
  'The Rise of Nationalism in Europe',
  'Vienna|London',
  `
Paris|Find the city at the centre of the 1789 Revolution.|In France, revolutionaries transferred sovereignty from the monarch to the nation. A tricolour, a common political vocabulary and civic ceremonies gave that idea visible form. Napoleon spread uniform laws, but taxation and conscription also provoked resistance elsewhere.|1789~Revolution breaks out in France
Frankfurt|Where did elected representatives meet in St Paul’s Church?|In 1815 rulers meeting at Vienna sought to restore order under monarchies. Liberals and nationalists kept organising. In 1848 a parliament offered a constitutional crown to the Prussian king. He refused. Women who had supported the movement watched from the gallery.|1848~A proposed German constitution
Versailles|Where did German princes proclaim the new emperor?|Prussia under Bismarck achieved unification through wars. In January 1871 William I was proclaimed emperor in a French palace. Italy followed a different route to unity. In the Balkans, competing national ambitions and great-power rivalry fed new conflicts.|1871~Proclamation of the German Empire
`,
)
chapter(
  'jess3',
  2,
  'Nationalism in India',
  'Kheda|Lahore',
  `
Champaran|Locate the Bihar campaign of indigo cultivators.|Wartime taxes and rising prices weighed on Indian families. Gandhi’s satyagraha called for non-violent resistance to injustice. In 1917 he went to Bihar to support peasants compelled to cultivate indigo. Campaigns in Kheda and Ahmedabad followed.|1917~Indigo cultivators seek relief
Chauri Chaura|Where did violence lead Gandhi to call off Non-Cooperation?|The Rowlatt Act and the killings at Jallianwala Bagh deepened anger. Khilafat and Non-Cooperation brought diverse groups into protest. Their aims differed. After a crowd set a police station ablaze in February 1922, Gandhi called off the movement.|1922~Withdrawal of Non-Cooperation
Dandi|Find the coast where a march ended in defiance of the salt law.|After the Lahore demand for complete independence, Gandhi chose salt, used by rich and poor alike. In April 1930 he broke the law on the Gujarat coast. Women joined Civil Disobedience in large numbers. Debates about representation revealed limits to unity.|1930~Salt law broken on the coast
`,
)
chapter(
  'jess3',
  3,
  'The Making of a Global World',
  'Corn Laws|Gold standard',
  `
Silk routes|Trace the network that carried goods and religions across Asia.|Long before steamships, linked roads and sea lanes carried Chinese silk, Indian textiles and religious teachings. After contact between the Americas and other continents, crops such as potatoes travelled widely. Conquest also spread diseases that devastated Indigenous populations.|Premodern exchange across continents
Indenture|Which labour arrangement bound migrants to a fixed term under contract?|In the nineteenth century railways and steamships sped movement. Many Indians travelled under contracts to plantations in the Caribbean, Mauritius and elsewhere. Recruiters often concealed harsh conditions. Migrants made new communities and reshaped cultural practices far from home.|Contract workers on overseas plantations
Bretton Woods|Locate the meeting that planned a post-war financial order.|War disrupted trade. During the Great Depression prices collapsed, leaving indebted farmers exposed. In 1944 representatives met in the United States to shape international economic cooperation. The IMF and World Bank emerged. Later changes to exchange rates and production reshaped global links.|Plans for the IMF and World Bank
`,
)
chapter(
  'jess3',
  4,
  'The Age of Industrialisation',
  'A stock exchange|A steam engine',
  `
Cottage workshop|Find production that a merchant could organise before the factory.|Follow wool through a European village. Merchants provided raw material to families who spun and wove at home. Other hands finished the cloth. This scattered network supplied international markets long before much of the work moved under one roof.|Production dispersed across homes
Gomastha|Which Company agent supervised Indian weavers and collected cloth?|Mechanised cotton spinning grew in Britain, yet hand labour remained valuable. In India the East India Company tried to secure supplies by appointing paid agents. Advances tied many weavers to one buyer, narrowing their ability to negotiate prices.|Company supervision of weaving
Fly shuttle|Which attachment helped handloom weavers work faster?|Machine-made imports challenged Indian weavers. Indian entrepreneurs also opened mills and recruited labour through intermediaries. Some handloom producers adopted a device that moved thread across the loom more quickly. Specialised fabrics kept customers even as mills expanded.|A productivity gain on the handloom
`,
)
chapter(
  'jess3',
  5,
  'Print Culture and the Modern World',
  'A spinning jenny|An oral epic',
  `
Woodblock|Pick the carved surface used to reproduce pages in East Asia.|Paper lies against an inked relief. In China, printers reproduced texts by pressing or rubbing sheets against carved boards. Printing supported examinations and later a broader urban reading public. Buddhist texts and printing techniques travelled to Japan.|A page carved in relief
Gutenberg|Find the metalworker whose European press printed a famous Bible.|In fifteenth-century Europe, reusable metal letters and a press made it possible to set and reproduce pages in large numbers. Print spread religious debates. Luther’s writings gained readers quickly, while authorities worried about losing control over what people read.|Movable metal type in Europe
Vernacular Press Act|Identify the 1878 law aimed at the Indian-language press.|In India, printed tracts and newspapers carried debates about caste, education, religion and reform. Women wrote about their own lives. Alarmed by critical reporting, the colonial government took powers to warn and penalise Indian-language newspapers. Print remained a means of dissent.|Colonial control of newspapers
`,
)

chapter(
  'kehs1',
  1,
  'Writing and City Life',
  'A papyrus roll|A royal portrait',
  `
Canal|Find the channel that could water fields and carry a loaded boat.|Between the Tigris and Euphrates, southern Mesopotamia had little rainfall. River water directed through channels supported grain crops. A city needed constant deliveries. On flat land, a boat could carry a load that would strain a whole team of animals.|Irrigation and bulk transport
Clay tablet|Recover the record a scribe marked with a reed.|Uruk’s temples grew into centres of production and storage. People needed to track deliveries of grain and distributions to workers. A scribe could press signs into a damp surface and let it dry. Over time wedge-shaped script recorded much more than accounts.|A durable record of rations
Mari|Where did a palace on the Euphrates watch over river trade?|Excavations at Ur expose winding streets and houses around courtyards. Farther upstream, a royal palace dealt with herding groups and merchants moving tin and other goods. Letters from this river kingdom show how closely town and pastoral life depended on each other.|A palace linked to pastoral communities
`,
)
chapter(
  'kehs1',
  2,
  'An Empire Across Three Continents',
  'The Baltic|Denarius',
  `
Mediterranean|Trace the sea at the heart of Roman power.|Roman provinces ringed a sea linking Europe, Asia and Africa. Under Augustus, the emperor shared the political stage with the Senate and a paid army. Greek was widely used in the east, Latin in the west. Provincial elites increasingly entered imperial government.|Shipping between three continents
Amphora|Select the transport vessel an archaeologist can trace to an oil-producing region.|Olive oil and wine crossed the sea in distinctive pottery containers. Fragments on a rubbish mound at Rome show supplies shifting between regions. Behind this commerce were estates and workshops employing enslaved people alongside different forms of free labour.|Pottery evidence for changing trade
Solidus|Identify the gold coin introduced under Constantine.|Political instability and frontier wars marked the third century. Diocletian reorganised administration. Constantine founded a new capital at Constantinople and issued a lasting gold currency. Christianity gained imperial support. The eastern empire endured after imperial power fragmented in the west.|Late Roman gold currency
`,
)
chapter(
  'kehs1',
  3,
  'Nomadic Empires',
  'A city guild|A senate',
  `
Seasonal pasture|What would guide a herding family’s movement across the steppe?|Rainfall and grazing varied across Inner Asia. Mongol families moved herds and traded with settled neighbours for grain and other goods. Alliances could break apart quickly. Temujin grew up amid just such struggles over followers and resources.|The search for grass and water
Quriltai|Find the assembly that proclaimed Genghis Khan in 1206.|Through alliances and victories Temujin drew competing groups under his leadership. An assembly confirmed his authority. He reorganised warriors in decimal units that crossed older loyalties. Campaigns in China and Central Asia followed, with catastrophic losses in many conquered towns.|An assembly that recognised a new khan
Yam|Which network supplied fresh horses for imperial messengers?|After his death, descendants ruled vast territories in different branches. Stations provisioned at intervals sped orders across enormous distances. Merchants also moved under Mongol protection. In settled regions, rulers increasingly relied on administrators familiar with local taxation.|A relay across the empire
`,
)
chapter(
  'kehs1',
  4,
  'The Three Orders',
  'A senator|A scribe',
  `
Clergy|Find the order defined by religious duties.|In parts of medieval western Europe, church writers imagined three groups, those who prayed, those who fought and those who worked. Bishops could hold large estates. Monks and nuns organised religious communities with daily routines of worship and labour.|The first order in a medieval model
Nobility|Which order drew military service and rents from landholding?|At a manor, a lord controlled land and claimed dues. Knights owed service in return for support. The lord’s own fields and peasants’ holdings were connected by obligations. This picture varied across Europe and changed over centuries.|Lords, knights and military obligations
Peasantry|Who provided labour on a lord’s fields as well as working family plots?|Some cultivators were free while serfs faced restrictions on movement and marriage. New tools and expanding cultivation supported towns. Later famine and plague reduced the workforce. Survivors could demand better terms, and attempts to restore old burdens sparked uprisings.|Rural workers with unequal freedoms
`,
)
chapter(
  'kehs1',
  5,
  'Changing Cultural Traditions',
  'Feudal dues|Indulgences',
  `
Humanism|Name the intellectual approach centred on language, history and human experience.|Trade enriched Italian cities such as Florence and Venice. Scholars returned to Greek and Roman works, some preserved or interpreted by Arabic scholars. Grammar, rhetoric, poetry and history offered a way to train people for public life beyond traditional theological study.|A return to classical learning
Perspective|Which technique lets a painted street seem to recede into the distance?|Patrons commissioned portraits and buildings. Artists studied bodies, light and geometry. Converging lines could make a flat surface appear deep. With printed books, ideas about the individual and society circulated further, though women’s access to study remained unequal.|A geometric illusion of depth
Heliocentrism|Choose the model placing the Sun at the centre of planetary motion.|Arguments over scripture and church power drove reform. In astronomy Copernicus challenged an Earth-centred model. Observations and mathematical arguments by later scholars changed how people understood the sky. These shifts drew on knowledge exchanged over many centuries.|The model proposed by Copernicus
`,
)
chapter(
  'kehs1',
  6,
  'Displacing Indigenous Peoples',
  'An industrial guild|A plantation charter',
  `
Fur trade|Which exchange brought trappers, merchants and Indigenous hunters into contact?|Across North America, Indigenous peoples managed varied landscapes through hunting, fishing and cultivation. European demand for animal skins drew some communities into exchange. Settlers increasingly claimed land as exclusive property, clashing with existing ways of using it.|Pelts exchanged for imported goods
Reservations|Identify the restricted lands to which many communities were forced to move.|Treaties, broken promises and military force displaced Indigenous nations. Settler farms, mining and railways spread westward. The destruction of bison herds attacked a basis of life on the plains. Indigenous people resisted removal and continued defending their rights.|Forced relocation in North America
Terra nullius|Which claim treated inhabited Australia as land belonging to nobody?|Aboriginal peoples had deep ties to Country long before British settlement. Colonisers denied existing ownership. Grazing, violence and the removal of children devastated communities. Indigenous campaigns and legal challenges eventually overturned the assumption that prior land rights had never existed.|A colonial claim challenged in Australia
`,
)
chapter(
  'kehs1',
  7,
  'Paths to Modernisation',
  'The Tokugawa shogunate|The Long March',
  `
Meiji Restoration|Find the 1868 political change that launched new institutions in Japan.|Foreign pressure exposed limits of the shogunate. A government ruling in the emperor’s name centralised authority, expanded schooling, reorganised military service and invested in industry. Factory work transformed family life. Japan also became an imperial power before its defeat in 1945.|Centralising reforms in Japan
Sun Yat-sen|Whose Three Principles shaped Chinese republican nationalism?|Military defeats and unequal treaties weakened Qing authority. A revolution in 1911 ended dynastic rule. A republican leader argued for nationalism, democracy and people’s livelihood. Nationalists and Communists later struggled for power. The People’s Republic was founded in 1949.|A programme for a Chinese republic
South Korea|Which society combined rapid post-war industrialisation with a later struggle for democracy on a divided peninsula?|Japanese rule over Korea ended in 1945. Division and war followed. In the south, government-backed industries expanded under authoritarian governments. Students, workers and citizens pressed for democratic rights. Mass protests in 1987 helped secure direct presidential elections.|Democratic mobilisation in 1987
`,
)

chapter(
  'lehs1',
  1,
  'Bricks, Beads and Bones',
  'A royal biography|A copper charter',
  `
Charred seeds|Which remains would an archaeo-botanist examine to identify crops?|Return to the Harappan city as an investigator. Burnt grain and animal bones offer different ways to reconstruct diets. Furrows found at Kalibangan and models of ploughs suggest cultivation techniques. A single site cannot stand for every settlement in this extensive civilisation.|Plant remains preserved by burning
Drilling waste|Find the strongest sign that beads were actually made at a site.|A finished ornament can travel. A cluster of unfinished beads, broken tools and fragments left by drilling points to a workshop. At Chanhudaro, craft production included bead making. Comparing access to rare objects in different houses raises questions about social difference.|Waste from local production
Sealing|Which clay impression could show that a package arrived unopened?|Traders could tie goods, cover the knot with damp clay and press a carved seal into it. A broken impression might warn of tampering. Standard weights suggest coordination, yet undeciphered signs leave questions about authority open. Later excavations changed earlier interpretations.|A marked lump of clay over a knot
`,
)
chapter(
  'lehs1',
  2,
  'Kings, Farmers and Towns',
  'A stupa railing|A merchant’s diary',
  `
James Prinsep|Whose work in the 1830s helped unlock early inscriptions?|Letters on old coins and stone looked unfamiliar. A scholar compared signs and helped decipher Brahmi and Kharosthi. The title Piyadassi could then be connected with Ashoka. Inscriptions opened a route into the politics of early states and the Mauryan Empire.|Decipherment of early scripts
Land grant|What record might specify a village, the recipient and rights to revenue?|Power looked different away from the capital. Farmers ploughed, transplanted rice and drew on irrigation. Rulers sometimes transferred rights over land or revenue to beneficiaries. Copper plates describe privileges carefully. They say far less about how cultivators experienced the transfer.|A transfer recorded on copper plates
Bilingual coin|Find the object that lets an inscription reader compare Greek and Kharosthi names.|Town markets linked rural producers to long-distance trade. Some coins show a ruler’s name in two scripts. Reading the familiar one helped scholars assign sounds to the other. Damaged letters, missing sections and the issuer’s interests still limit what an inscription can establish.|A ruler named in two scripts
`,
)
chapter(
  'lehs1',
  3,
  'Kinship, Caste and Class',
  'A land survey|Endogamy',
  `
Critical edition|What did scholars produce by collating manuscripts of the Mahabharata?|A team led initially by V. S. Sukthankar gathered manuscripts from many regions. Passages held in common could form a shared text. Variations filled the notes. Both the overlap and the differences show how storytellers and scribes transmitted a changing epic.|A text constructed from multiple manuscripts
Patriliny|Name the practice of tracing descent through fathers.|The struggle over a kingdom in the epic turns on kinship and inheritance. Many prescriptive texts favoured sons as heirs and marriage outside one’s gotra. Inscriptions, including names used by Satavahana queens, reveal practices that differed from some of those prescriptions.|Descent through the male line
Ekalavya|Whose archery story exposes a barrier to learning based on social identity?|Rules about occupation and status did not capture all social relationships. In one episode, a gifted Nishada learns by practising before an image of Drona. The teacher’s demand for his thumb raises a question about the price of exclusion. Wealth and gender also shaped access to resources.|An archer denied instruction
`,
)
chapter(
  'lehs1',
  4,
  'Thinkers, Beliefs and Buildings',
  'A victory pillar|A treasury',
  `
Sanchi|Which Buddhist site survived with support from the rulers of Bhopal?|A nineteenth-century visitor sees a carved gateway. Foreign collectors want it abroad, yet replicas are made and the original remains. The Begums of Bhopal supported preservation. The survival of a monument shapes what later historians have the chance to ask.|Preservation under the Begums
Sangha|Which community could a person enter to follow a monastic discipline?|Questions about sacrifice, rebirth and suffering animated debate. Jain teachers emphasised non-violence. The Buddha taught a path away from craving. People who joined the monastic order accepted rules preserved in the Vinaya Pitaka. Women also entered after initial resistance.|A Buddhist monastic order
Empty seat|Which carved image can suggest the Buddha’s presence without depicting his body?|Donors paid for railings, pillars and gateways around stupas. To read a scene, compare symbols with stories. A tree, a wheel or an unoccupied throne might carry meaning. Later forms of devotion also supported new images of deities, shrines and temples.|A symbolic representation in early sculpture
`,
)
chapter(
  'lehs2',
  5,
  'Through the Eyes of Travellers',
  'Marco Polo|Abu’l Fazl',
  `
Al-Biruni|Find the scholar who composed the Kitab-ul-Hind in Arabic.|In the eleventh century, a scholar from Khwarizm learned Sanskrit and consulted Brahmanical texts. He arranged his study around questions and comparisons. Relying on learned sources helped him explain ideas about caste but limited his picture of everyday practice.|An Arabic account drawing on Sanskrit
Ibn Battuta|Who dictated the Rihla after travelling from Morocco?|In the fourteenth century a visitor reached Delhi and served Muhammad bin Tughlaq as a qazi. He described bazaars, the relay of messages by runners, enslaved workers and foods unfamiliar to his audience. The desire to astonish helped shape his choices.|A Moroccan judge in Delhi
Bernier|Which French physician compared Mughal India with Europe?|In the seventeenth century a traveller argued that the ruler’s control of land damaged agriculture. His comparison spoke to concerns back in Europe. Evidence of multiple rights over land complicates that claim. A travel account can tell us as much about its audience as its subjects.|A disputed view of landownership
`,
)
chapter(
  'lehs2',
  6,
  'Bhakti-Sufi Traditions',
  'A royal mint|A revenue village',
  `
Alvars|Which Tamil poet-saints sang in praise of Vishnu?|Songs linked worship to particular shrines. Devotees of Vishnu and the Nayanars devoted to Shiva travelled and composed in Tamil. Women such as Andal gave powerful voices to longing. In Karnataka, Virashaivas later questioned caste distinctions and ritual practices.|Tamil poems of devotion to Vishnu
Khanqah|Find the Sufi lodge where disciples and visitors gathered.|In the Chishti tradition a teacher guided disciples living around a lodge. Visitors came for advice, food and blessing. At the Delhi centre of Nizamuddin Auliya, hospitality and musical gatherings helped form bonds spanning differences of rank and occupation.|A centre for a Sufi teacher and disciples
Adi Granth|Which collection preserves compositions of Sikh Gurus alongside those of other saints?|Verses attributed to Kabir circulated in different forms. Guru Nanak taught devotion, honest work and sharing. In 1604 Guru Arjan compiled a scripture including voices from several traditions. Comparing collections helps historians trace how communities remembered their teachers.|A scripture compiled by Guru Arjan
`,
)

chapter(
  'lehs2',
  7,
  'An Imperial Capital: Vijayanagara',
  'Brihadishvara|A village council',
  `
Colin Mackenzie|Who prepared an early survey of Hampi around 1800?|The city that flourished under rulers such as Krishnadeva Raya was sacked after the defeat of 1565. Centuries later, an engineer and antiquarian mapped the remains and consulted local traditions. Inscriptions and foreign accounts add evidence that the ruins alone cannot provide.|An early plan of the ruins
Kamalapuram tank|Identify the large reservoir that watered fields and supplied the royal centre.|Follow the slope between granite hills towards the Tungabhadra. Embankments could trap runoff from streams. One tank sent water through a channel to the royal centre. Walls enclosed cultivated areas as well as buildings, a valuable advantage during a siege.|Storage and a water channel
Mahanavami dibba|Find the raised platform associated with royal ceremonies.|In the royal centre a high platform bears reliefs of animals, dancers and processions. Travellers describe ceremonies in which power became visible to a crowd. Near the sacred centre, temple towers, markets and broad streets marked different kinds of gathering.|A platform for public displays of power
`,
)
chapter(
  'lehs2',
  8,
  'Peasants, Zamindars and the State',
  'A port officer|The Rihla',
  `
Panchayat|Which village council could settle disputes and organise common expenses?|Most work in Mughal India took place in the countryside. Households grew food and cash crops. Women sowed, weeded and processed produce. A council led by influential villagers dealt with disputes and common resources. Landless workers had less say in its affairs.|Village decisions and common funds
Zamindar|Who could hold extensive personal land and collect revenue for the state?|Fields met forests inhabited by communities with shifting occupations. Rural power rested on more than cultivation. A local intermediary could command armed retainers, help settle land and collect dues. Such figures could also join cultivators in resisting state demands.|Local landed power and revenue rights
Ain-i Akbari|Identify Abu’l Fazl’s account of administration under Akbar.|Revenue depended on estimates of land, output and prices. Silver entering through trade helped payments circulate. The court’s great compilation provides tables of provincial resources. Check the units and gaps before drawing comparisons. The account reflects imperial priorities more clearly than a labourer’s voice.|Imperial tables of resources and assessment
`,
)
chapter(
  'lehs3',
  9,
  'Colonialism and the Countryside',
  'Corn Laws|Subsidiary Alliance',
  `
Permanent Settlement|Which Bengal arrangement fixed the Company’s demand on zamindars?|In 1793 the Company fixed its revenue demand in Bengal. An estate could be auctioned for arrears. Some zamindars used agents to buy back land. Powerful jotedars in villages could frustrate collection, showing the gap between formal rules and rural power.|1793~Revenue demand fixed in Bengal
Santhal uprising|Which revolt grew from the experience of settlers in Damin-i-Koh?|In the Rajmahal hills, forest clearance reduced the land available to Paharias. Officials encouraged Santhals to plough new settlements. Revenue demands, moneylenders and land alienation turned promises of opportunity into grievances. In 1855 a major rebellion began.|1855~Rebellion in the Rajmahal region
Deccan Riots|Identify the protests in which cultivators attacked debt records in 1875.|During the American Civil War demand for Indian cotton lifted prices. When exports from America resumed, prices fell and credit tightened. Indebted cultivators in western India seized account books. The commission investigating the violence had reasons to play down the revenue burden.|1875~Debt bonds seized in western India
`,
)
chapter(
  'lehs3',
  10,
  'Rebels and the Raj',
  'The Simon Commission|The Vernacular Press Act',
  `
Bahadur Shah|Whose authority did the sepoys seek in Delhi in May 1857?|Sepoys at Meerut released comrades and attacked symbols of British rule. On reaching Delhi they turned to an aged Mughal emperor. Rumours about cartridges, fears over religion and shared grievances helped unrest spread across cantonments and into the countryside.|Imperial leadership sought by rebels
Awadh|Which annexed region saw taluqdars, cultivators and sepoys drawn into rebellion?|The British removed Wajid Ali Shah in 1856. Revenue changes undermined many landed chiefs. Sepoys recruited from local villages heard about changes at home. In the uprising, overlapping grievances brought people together even when their hopes for the future differed.|Annexation and the removal of a nawab
Proclamation|Choose a public appeal that can reveal what rebel leaders wanted.|Appeals urged Hindus and Muslims to unite and condemned British policies. Colonial forces responded with brutal repression. Later British images justified vengeance, while nationalist pictures celebrated courage. Ask who created each representation, for whom and with what purpose.|A statement of aims addressed to supporters
`,
)
chapter(
  'lehs3',
  11,
  'Mahatma Gandhi and the Nationalist Movement',
  'The Rowlatt Act|The Poona Pact',
  `
BHU speech|Which address challenged the display of wealth at a university opening?|Gandhi returned from South Africa in 1915. At Banaras Hindu University in 1916 he contrasted princely splendour with poverty. Campaigns among cultivators and mill workers followed. His dress, spinning and language helped bring everyday concerns into national politics.|1916~University address in Banaras
Salt March|Which campaign turned a household necessity into a national protest?|Non-Cooperation had ended after violence at Chauri Chaura. In 1930 a walk from Sabarmati to Dandi drew attention to the tax on salt. Reports of the journey reached readers abroad. The campaign widened participation and brought Gandhi into negotiations with the government.|1930~March from Sabarmati to the sea
Quit India|Identify the 1942 movement that continued after the arrest of its leaders.|Wartime negotiations failed. The demand for British withdrawal brought arrests and resistance across the country. As independence approached, Gandhi worked against communal violence. To reconstruct these years, compare private letters with newspapers, official reports and the memories of participants.|1942~Wartime demand for withdrawal
`,
)
chapter(
  'lehs3',
  12,
  'Framing the Constitution',
  'Separate electorates|A royal charter',
  `
Objectives Resolution|What did Jawaharlal Nehru move in December 1946?|The Constituent Assembly met amid uncertainty over the future of British India. Nehru proposed principles for a sovereign republic, justice and guarantees for minorities. Partition would change both membership and the urgency of the debates. The question was who could speak for the people.|1946~Nehru proposes the aims of the republic
Drafting Committee|Which body chaired by B. R. Ambedkar turned decisions into constitutional clauses?|In August 1947 the Assembly appointed a committee to prepare the text. Members wrestled with minority safeguards, the weight of the Union and the powers of provinces. Supporters of adult suffrage insisted that poverty or lack of schooling must not exclude citizens from voting.|1947~Ambedkar chairs the drafting body
Adoption|What happened on 26 November 1949, before the Constitution came into force?|Debates over language led to a compromise with room for continued use of English alongside Hindi for Union purposes. On 26 November 1949 the Assembly accepted the Constitution. It came into force on 26 January 1950. The debates preserve the alternatives considered along the way.|1949~Assembly accepts the final Constitution
`,
)
