// Each row is a location in the journal. Instructions run from left to right.
// The voice follows the first action. Branches have two physical destinations.
// All speakers are invented. The three corresponding readings live in stories.js.
import { quests } from '../quests.js'
import { evidence } from './evidence.js'
// The act where a physical investigation belongs in each story, in book order.
const fieldwork = [
  2, 1, 3, 1, 2, 3, 3, 2, 1, 2, 3, 2, 2, 3, 1, 2, 2, 2, 2, 2, 2, 1, 1, 1, 3, 2, 1, 1, 2, 2, 3, 3, 2, 2, 2, 1,
  3, 1, 3, 1, 3, 1, 3, 3, 3, 2, 2,
]
export const missions = []
function mission(role, talent, pages) {
  const acts = pages
    .trim()
    .split('\n')
    .map((row, i) => {
      const [scene, place, voice, ...steps] = row.trim().split('|')
      const moves = steps.map((s) => {
        const [verb, text, right, wrong, hint] = s.split('~')
        return { verb, text, right, wrong, hint }
      })
      if (i + 1 === fieldwork[missions.length]) {
        const index = moves.length - Number(moves.at(-1).verb === 'choose')
        moves.splice(index, 0, { verb: 'recover', ...evidence[missions.length] })
      }
      if (i === 2) {
        const q = quests[missions.length]
        moves.push({ verb: 'choose', text: q.question, right: q.answer, wrong: q.other, hint: q.retry })
      }
      return { scene, place, voice, moves }
    })
  missions.push({ role, talent, acts })
}

// Class 6
mission(
  'Rock shelter scout',
  'scout',
  `
wild|The painted shelter|That deer is a trace of a life without a written date. Follow it. A timeline helps us put the camp and village in order. Count down to 1 BCE, then start counting up from 1 CE.|deer~Touch the painted deer|trail~Track the deer to the old camp|choose~Cross from 1 BCE into the next year.~1 CE~Year zero~There is no year zero between BCE and CE.
wild|The buried camp|My family sings about this valley. That’s an oral source. A sharp stone in the soil could be physical evidence. Something is trying to erase it!|talk~Find the keeper of the camp|fight~Keep the ink shades away from the dig|dig~Uncover the chipped stone by the hearth|choose~Carry the excavated evidence to the right satchel.~Material sources~Oral sources~You can hold the tool. You would listen to the song.
field|Many generations later|The climate grew warmer. Here people tend plants and animals over many seasons. The families who move camp and these farmers have different needs.|take~Gather grain beside the first houses|leap~Get the harvest over the fallen trunks|give~Bring the grain to the village store
`,
)
mission(
  'River pilot',
  'voyager',
  `
forest|Seven rivers|I learned this song by ear. Its seven rivers recall a region named in the Rig Veda. Sail it with me and listen for the name.|talk~Meet the boatman under the trees|sail~Steer the boat down the branching river|choose~Which name belongs across the seven streams?~Sapta Sindhava~Magadha~Magadha was a kingdom farther east.
temple|The map in the epic|The Mahabharata names Bharatavarsha. Other texts describe a land between snowy mountains and the sea. A shorter name survived.|take~Find the folded map|escort~Lead the readers to the mapmaker|choose~Trace the name that survives in Article 1.~Bharat~Jambudvipa~Read the opening of Article 1. India, that is Bharat.
port|Across languages|Persian speakers used a form with an H. Greek speakers dropped that sound. Take the river’s older name to the departing travellers.|signal~Send a signal to the far landing|race~Catch the travellers before they sail
`,
)
mission(
  'Harappan water engineer',
  'maker',
  `
brick|The flooded street|Water from a bathing floor should run into a covered street drain. The workshop is flooding. Clear a way out before the next downpour.|talk~Reach the bead maker|dig~Break up the silt at the outlet|flow~Open the drains from house to street
brick|Dholavira|Down these steps we draw stored water in the dry months. At Mohenjo-daro many people used wells. The same solution won’t fit every city.|leap~Cross the channel to the storage basins|choose~Where should seasonal runoff go?~Reservoir~Workshop floor~Store fresh runoff for dry months. Keep it out of the workshop.|flow~Feed the reservoir through both channels
port|The carnelian route|Our drills leave little flakes of hard red stone. Traders carry the finished beads very far. Can you prove our craft reached Mesopotamia?|scan~Find red stone among the waste|take~Collect the merchant’s bead pouch|sail~Pilot the cargo through the shallows
`,
)
mission(
  'Travelling student',
  'keeper',
  `
forest|The recitation grove|You heard me repeat a hymn. My teacher learned it from another voice. Every syllable matters when knowledge travels by ear.|talk~Join the teacher in the grove|escort~Gather the scattered pupils|choose~A page is lost. How can we recover a Vedic hymn?~Hear the reciters~Count the trees~The words survived in human memory.
temple|Beneath the pipal|Siddhartha left a life of comfort to understand suffering. Remember the tree at Bodh Gaya where he attained enlightenment.|light~Light a path to the shaded seat|guard~Protect the journal’s account of the Buddha|give~Return the account to the pupils
forest|The smallest life|Mahavira taught ahimsa. Take care even with life too small to notice. Keep a lookout as you guide the others back.|talk~Listen to the walker on the trail|leap~Clear the anthills without touching them
`,
)
mission(
  'Fairground storyteller',
  'keeper',
  `
town|The festival kitchen|We steam it, grind it or cook it with spices. Our dishes have different names but the same grain lies beneath them.|scan~Find three cooks’ ingredients|choose~What can feed all three kitchens?~Rice~Cotton~Think about a grain that can also become batter.|give~Supply the festival kitchen
town|Drapes of the sari|From one unstitched length people make many styles of dress. Wind has caught the cloth. Bring it back before the performance.|take~Rescue a length of cloth|race~Run the fabric to the stage|escort~Bring the performers together
palace|The puppet stage|Each family knows a different telling of the Ramayana. The audience recognises the story in more than one language.|light~Light the lamps around the stage|guard~Keep the fading stories alive
`,
)

// Class 7
mission(
  'Caravan negotiator',
  'voyager',
  `
fort|A fortified capital|These walls protect a capital, its workshops and its stores. Our caravan has entered one of the great states of the second urbanisation.|ride~Ride to the city before the gates close|talk~Request an audience with the gatekeeper|choose~What is the large state around this capital?~Mahajanapada~Single household~The walls enclose one city within a much larger territory.
hall|At the assembly|In some ganas or sanghas a group made decisions. Many residents had no seat. We need to know who can open this gate.|escort~Bring the delegates to their meeting|choose~Who should receive this petition in a gana?~Assembly~One hereditary monarch~A council can hold authority even where many inhabitants are excluded.|give~Deliver the gate petition
town|The silver stall|These little pieces of silver pass through many hands. A punch leaves a much more useful clue than the shine of the metal.|dig~Free the buried silver from the earth|scan~Search for punches in the mint
`,
)
mission(
  'Edict courier',
  'rider',
  `
forest|Magadha|Rivers carried supplies. Nearby iron and forests helped rulers build power. We need a route that can provision a growing capital.|sail~Bring provisions downriver|choose~Which feature moves heavy cargo inland?~Navigable river~Hilltop lookout~A hilltop offers a view. A river can carry a loaded boat.|give~Supply Magadha’s storekeeper
fort|A new dynasty|Chandragupta Maurya displaced the Nandas. Messages must now travel far beyond the old capital to bind the empire together.|ride~Carry news of the change of rule|fight~Recover the Mauryan seal from the ink|signal~Relay the order across the outposts
ruins|After Kalinga|A terrible conquest cost lives and tore families apart. Ashoka, Chandragupta’s grandson, had words of remorse put into his inscriptions.|talk~Hear the stone carver’s account|scan~Read the surviving edict fragments|guard~Defend the carver’s copy
`,
)
mission(
  'Deccan caravan guide',
  'voyager',
  `
wild|Along the trade road|Traders and other donors paid for rock-cut shelters and monasteries on busy routes in the Satavahana age. Rain is closing in.|take~Collect the caravan’s provisions|ride~Reach the caves before the storm|escort~Bring the travellers inside
port|A Tamil port|Hear the poet describe lovers, rulers and a crowded market. Sangam poems give clues to everyday life. They have a poet’s point of view.|talk~Find the poet at the harbour|choose~Where could you hear about life in the Tamil region?~Sangam poems~A northern border marker~Listen for the landscape and people described in the poems.|sail~Follow the merchants out of port
steppe|The northern road|Kushana power extended across regions of Central Asia and northern India. The caravan must find a route that crosses those borders.|scan~Trace coins lost on the mountain road|fight~Break the ink blockade at the pass
`,
)
mission(
  'Apprentice astronomer',
  'scholar',
  `
ruins|The Prayaga pillar|A court poet composed a prashasti praising Samudragupta. How much can praise alone tell us about the king’s victories?|scan~Copy the lines still visible on the pillar|choose~Which description belongs beside the copy?~Court eulogy~Neutral census~The poet wanted to celebrate his ruler.|give~Return the copy for comparison
cloister|Faxian’s road|The Chinese monk Faxian travelled to study Buddhist teachings. He left an account shaped by his own interests.|talk~Meet the pilgrim at the monastery|escort~Guide the pilgrims to shelter|light~Light the manuscript hall
temple|Aryabhata’s sky|From a moving boat the trees on shore seem to slip backwards. Could an observer on a turning Earth see a similar effect in the sky?|sail~Watch the banks move past the boat|signal~Sight the stars above the observatory
`,
)
mission(
  'Pilgrim pathfinder',
  'scout',
  `
forest|The mountain trail|We come from different villages. Travelling to a sacred place brings our languages and customs together, even on this difficult path.|talk~Meet the waiting pilgrims|leap~Scout the path over the ridge|escort~Bring the pilgrims across the pass
port|A river gathering|The Kumbh Mela gathers pilgrims at four different river sites in rotation. Boats have brought people to the wrong landing.|sail~Search the crowded landing places|choose~Where should we look for the gathering?~Riverbank~Desert watchtower~The gathering is linked to sacred waters.|signal~Signal the way to the bathing place
forest|The protected grove|Our community protects these trees as sacred. Keep the old path open so visitors can get through while the forest stays alive.|talk~Ask the grove keeper about local customs|trail~Follow the deer along the existing trail
`,
)
mission(
  'Stone architect',
  'maker',
  `
fort|The prize of Kannauj|Palas, Gurjara-Pratiharas and Rashtrakutas competed for this strategic city. We have three claims and only one place on the map.|ride~Collect the three royal dispatches|choose~Which city is named in all three claims?~Kannauj~Thanjavur~The contest centred on a city in the Ganga plain.|fight~Recover the contested map
ruins|Kailasa at Ellora|The Rashtrakuta builders carved into living rock from the top down. A wrong cut can’t be replaced like a loose block.|signal~Mark the outline on the cliff|choose~Where should the cutting begin?~High on the rock~At the base~Leave the rock below to support what remains above.|dig~Clear loose stone below the cut
temple|A Chola village|The temple is also an archive. A record of committees can show how people managed local affairs in Chola times.|scan~Take rubbings from the temple complex|escort~Guide the village readers to the record
`,
)
mission(
  'Temple lamp keeper',
  'voyager',
  `
port|The western coast|Mahmud of Ghazni raided Somnath on the western coast. Carry this account separately from the lamp maker’s story of the Kaveri delta.|take~Collect the coastal account|sail~Navigate the western shore|give~Leave the account in the port archive
temple|Thanjavur|Rajaraja I built the great temple at Thanjavur. Gifts supported people whose work kept a temple running long after its construction.|talk~Meet a Chola lamp maker|race~Bring fresh oil to the temple|light~Light the courtyard before dusk
steppe|Two reports from Tarain|Prithviraj defeated Muhammad Ghuri in 1191. In 1192 the outcome was reversed. A scribe has stacked both dispatches together.|ride~Retrieve the two dispatches|boss~Stop the ink guardian merging the records
`,
)
mission(
  'Harbour host',
  'voyager',
  `
port|The Malabar coast|A synagogue marks a Jewish community on this coast. Homes, places of worship and memories can outlast a single sea voyage.|sail~Approach the Malabar landing|choose~Which building gives evidence of Jewish worship?~Synagogue~Royal mint~A mint makes coins. Follow the worshippers.|light~Light the way from the landing
town|A story of arrival|A Parsi tradition recalls a voyage from Persia to Gujarat. Listen to how a community remembers making a new home.|talk~Hear the family’s migration story|escort~Guide the new arrivals to a host|give~Bring supplies for the families
palace|Wartime shelter|During the Second World War, Polish children found shelter at Balachadi. The earlier stories are from different places and times.|race~Carry the passenger list to the camp|signal~Mark the children’s route to safety
`,
)

// Class 8
mission(
  'Brahmaputra navigator',
  'voyager',
  `
dome|Delhi’s changing rulers|Several dynasties ruled from Delhi during the Sultanate. A tower may survive a change of power. Check the inscriptions before drawing a boundary.|scan~Trace the names on Delhi’s monuments|choose~What shows successive dynasties in one city?~Different rulers’ inscriptions~One estimate of height~A ruler’s name can anchor an inscription in a reign.|give~Return the dynastic record
palace|The Mughal frontier|Mughal rulers extended power across much of the subcontinent. The Brahmaputra valley in the east presented a different challenge.|ride~Carry the new frontier map east|sneak~Slip through the ink patrols|signal~Warn the boats on the river
port|Saraighat · 1671|The Ahom fleet under Lachit Borphukan knew these waters. Use the bends of the Brahmaputra to meet a more powerful force.|sail~Steer the fleet past the shoals|guard~Defend the navigator’s chart
`,
)
mission(
  'Hill fort courier',
  'rider',
  `
fort|Raigad · 1674|Shivaji has been crowned at Raigad. Hill forts helped control routes and offered shelter. Take the coronation dispatch to the summit.|take~Collect the sealed dispatch|leap~Climb the broken approach|sneak~Avoid the ink sentries at the rampart|give~Deliver the news at the fort
steppe|Panipat · 1761|A later rider reports a heavy Maratha defeat in the north. The news is a severe setback. Maratha power will recover for a time.|ride~Ride the northern dispatch route|choose~What happened at Panipat in 1761?~Maratha defeat~Shivaji’s coronation~The coronation was in 1674, at Raigad.|fight~Save the dispatch from the ink
palace|The Peshwa · 1818|Another generation has passed. The last Anglo-Maratha war has ended the Peshwa’s rule. Get the record into the archive.|race~Carry the last letter to the archive|boss~Defeat the keeper of the torn letters
`,
)
mission(
  'Customs clerk',
  'voyager',
  `
port|Kozhikode · 1498|Vasco da Gama reached this coast from Portugal by sea. The ocean already had busy trading networks when these ships arrived.|sail~Pilot the new arrival into port|scan~Inspect the cargo at the quay|give~Log the voyage at customs
field|Plassey · 1757|The English East India Company won at Plassey. Later it gained the Diwani of Bengal, Bihar and Orissa. Look what has replaced the cargo lists.|take~Retrieve the Company ledger|choose~What does the Diwani let the Company collect?~Land revenue~Only port luggage~The Diwani gave revenue rights over a large territory.|guard~Keep the revenue book legible
fort|Meerut · May 1857|By now the Company governs territory and commands troops. Sepoys at Meerut have risen in revolt. Carry their news to the road north.|ride~Follow the road from the cantonment|sneak~Carry the news past the ink patrols
`,
)
mission(
  'Swadeshi organiser',
  'keeper',
  `
city|Bombay · 1885|Delegates from several regions met at the first session of the Indian National Congress. Help people who travelled far find the meeting.|talk~Welcome the arriving delegates|escort~Guide the delegates to the hall|give~Submit their petitions
town|Bengal · 1905|The partition of Bengal has provoked a boycott. A purchase at the bazaar can support Indian producers and challenge colonial rule.|take~Collect a cloth order from the bazaar|choose~Which order supports Swadeshi?~Buy local cloth~Order imported cloth~Swadeshi encouraged home production and boycotts of foreign goods.|race~Bring the order to the local producer
city|Quit India · 1942|Another generation is demanding immediate British withdrawal. With leaders under arrest, ordinary people pass the message from hand to hand.|sneak~Carry the leaflet through the patrol|signal~Alert the neighbourhood organisers|escort~Bring the messengers together
`,
)
mission(
  'Waterworks surveyor',
  'scout',
  `
brick|Dholavira|In this dry region a rare flow of water was precious. Channels led runoff into great reservoirs. The steps have a practical purpose.|scan~Survey the ancient channel bed|flow~Turn seasonal water toward storage|choose~Where can water wait for the dry months?~Reservoir~Street drain~Drains take waste away. A basin can hold a supply.
temple|Sanchi|A gateway carved with stories admits visitors to a path around the stupa. The way people move is part of the design.|talk~Join the visitors at the gateway|escort~Lead visitors along the stupa path|light~Mark the route past the carvings
ruins|Rani ki Vav|At Patan the monument descends into the ground. Its carved walls flank a route that still works when the water level changes.|leap~Cross the broken flights of steps|flow~Trace the water below the terraces
`,
)
mission(
  'Court translator',
  'scholar',
  `
port|The riverside singer|Kabir questioned divisions and empty ritual in words people could understand. Carry what you heard to listeners beyond the river.|talk~Listen to the singer on the bank|sail~Cross to the other gathering|escort~Bring listeners to the singer
palace|The painters’ workshop|A miniature can show an entire gathering in very little space. Look at clothing, gestures and who has been placed closest to the ruler.|scan~Study details of the court painting|choose~What can a miniature show directly?~Placement of figures~Every word spoken~A pose is visible. A conversation needs a different source.|guard~Protect the miniature from spreading ink
dome|The library of Dara Shikoh|Readers here know Persian. Dara Shikoh has gathered scholars to work on the Upanishads. Even a perfect copy in Sanskrit will leave some readers out.|take~Find the Sanskrit manuscript|sneak~Carry it safely across the courtyard|give~Meet the scholars in the library
`,
)

// Class 9
mission(
  'Camp tracker',
  'scout',
  `
wild|A moving camp|People here struck flakes from stone to get sharp edges. If we follow what they left behind we can identify a place where tools were made.|trail~Follow the herd past the old hearths|dig~Expose a cluster of sharp flakes|choose~What suggests toolmaking on this spot?~Chips around a stone core~A distant hoofprint~Look for remains from the act of working stone.
field|The first fields|Generations of selecting plants and tending animals changed some species. Storing the harvest helped families stay through a lean season.|take~Gather seed for the next season|flow~Bring water through the field channels|guard~Defend the harvest record
brick|A Mesopotamian city|The grain has arrived in a much later city. A clerk needs a record that survives the departure of both boatman and buyer.|sail~Bring a grain boat to the city|give~Report the cargo at the storehouse|dig~Recover clay from the river deposit
`,
)
mission(
  'Manuscript bearer',
  'scholar',
  `
forest|The sabha|A Vedic sabha was a gathering. Its name alone cannot tell us that every person could speak. Find a description of what took place.|talk~Meet an elder at the gathering|scan~Collect the accounts of the sabha|choose~What do the accounts describe?~An assembly~A coin hoard~People gather here to discuss matters.
cloister|The road to Nalanda|At Nalanda teachers and learners studied texts together. Travellers could carry what they learned far beyond the monastery.|sail~Bring the manuscripts across the river|escort~Guide the scholars to the learning hall|guard~Save the library pages
town|The craft quarter|A shreni could organise craftspeople or merchants with common interests. The potter needs people who work with the same material.|scan~Trace fired pots back to their makers|race~Bring the potter’s request to town
`,
)
mission(
  'City lookout',
  'scout',
  `
ruins|Granite ramparts|At Vijayanagara builders used great boulders in their defences. A wall is only part of the story. Find the gaps between the hills.|leap~Scale the ridge above the capital|signal~Warn the watch posts|choose~What reinforces the walls naturally?~Granite hills~Painted banners~The land itself can block an approach.
port|The Ahom fleet|At Saraighat local knowledge of the Brahmaputra helped Ahom boats resist a Mughal advance. Follow the safe water through the narrows.|sail~Pilot a small boat among the rocks|light~Light the river signals|fight~Keep the river chart from fading
temple|Beyond the court|Dynasties fall, but devotional works can live on when people pass them to new listeners. The next singer is waiting outside the palace.|take~Collect a song from the courtyard|escort~Bring the singers to their listeners
`,
)
mission(
  'Monsoon merchant',
  'voyager',
  `
brick|Harappan craft quarter|Red carnelian, a drill and tiny scraps of stone. Match this workshop evidence to finished beads found far from the settlement.|scan~Search the workshop for red fragments|choose~Which find connects distant markets?~Similar finished beads~The height of one wall~A small ornament can travel in a trader’s pack.|take~Pack the bead cargo
port|The seasonal crossing|Many centuries later sailors learned to use the reversing monsoon winds. The season could determine how long they waited to return.|signal~Read the wind signals from shore|sail~Sail the favourable wind through the shoals|give~Land the cargo at the next port
cloister|The travellers’ rest|Monks travelled along some of these same routes. People who shared a boat could exchange more than the contents of a cargo hold.|talk~Hear a monk’s request|escort~Show the travellers to their lodging
`,
)

// Class 10
mission(
  'Revolutionary printer',
  'keeper',
  `
west|Paris · 1789|The French Revolution placed sovereignty with the nation. Carry the new civic symbols to a public gathering.|take~Recover the tricolour from the workshop|race~Reach the square before the gathering|choose~Who is the new source of sovereignty?~The nation~An absolute monarch~The Revolution challenged the king’s claim to all power.
hall|Frankfurt · 1848|Elected representatives gathered at St Paul’s Church. They offered a constitutional crown to the Prussian king. He refused it.|escort~Escort delegates to the assembly|signal~Send word of the failed offer|guard~Protect the constitutional proposal
west|Versailles · 1871|Prussian leadership and wars followed the failure of the liberal initiative. A German emperor has been proclaimed at Versailles.|ride~Carry news of the proclamation|give~Bring both reports to the printer
`,
)
mission(
  'Volunteer correspondent',
  'keeper',
  `
field|Champaran · 1917|Planters compelled peasants here to cultivate indigo. We need the growers’ own testimony before we write about the dispute.|talk~Meet an indigo cultivator|escort~Bring witnesses from the fields|choose~Whose experience will test a planter’s account?~The cultivators’~Only the planter’s~Compare the account with those who grew the crop.
town|Chauri Chaura · 1922|A protest turned violent and a police station was set on fire. Gandhi called off Non-Cooperation. Carry news of the withdrawal.|take~Collect the notice suspending the campaign|race~Reach the next gathering|give~Pass the notice to the organiser
port|Dandi · 1930|The march from Sabarmati reached the coast. The salt law affected households across the country. An ordinary act here could defy the law.|escort~Lead the marchers toward the sea|scan~Find salt along the shore
`,
)
mission(
  'Passenger advocate',
  'voyager',
  `
steppe|The silk routes|Merchants, pilgrims and ideas shared overland and sea routes long before modern empires. A single caravan rarely covered the entire network.|ride~Follow the overland trade stages|choose~Who might carry a teaching across a frontier?~Travelling pilgrims~Only a bale of silk~Think about the people who accompanied the goods.|escort~Bring pilgrims to the caravan
port|A passage under contract|Indentured workers signed contracts to work overseas. Recruiters might mislead them. Read the promised pay and length of service before departure.|scan~Locate the contract’s scattered pages|sail~Follow the overseas passage|talk~Hear a worker’s account of the plantation
hall|Bretton Woods · 1944|Delegates are planning for economic stability after the war. Keep these papers on international finance separate from our passenger contracts.|take~Collect the proposals for new institutions|guard~Defend the conference papers
`,
)
mission(
  'Handloom mechanic',
  'maker',
  `
town|Before the factory|A merchant advances money and raw material. A family works at home for a distant market. Take the yarn to the household that will use it.|take~Pick up the yarn consignment|race~Reach the household workshop|give~Deliver yarn to the weaver
city|The Company agent|A gomastha supervised weavers and collected cloth for the Company. Advances could bind producers and limit whom they sold to.|talk~Hear the weaver’s complaint|choose~Whose interests does the gomastha represent?~East India Company~An independent weavers’ council~The Company appointed the agent to control supply.|sneak~Get a second account past the ink watch
town|The adaptable loom|Some handloom producers adopted a device that moved the shuttle across the loom faster. Find the part that raises output.|scan~Search the workshop for replacement parts|dig~Free the jammed shuttle carriage
`,
)
mission(
  'Underground editor',
  'maker',
  `
town|A carved page|Ink the relief on a woodblock and the page can be printed repeatedly. A change to the words might require cutting a new block.|take~Retrieve the inked block|choose~What can one intact block reproduce?~Many copies of one page~Any new text instantly~The letters are cut into the block.|give~Deliver the impressions to a reader
west|Gutenberg’s workshop|Reusable metal letters can be rearranged. With a press this helps produce copies of long texts such as the Bible.|scan~Track down the loose metal type|dig~Clear the seized press mechanism|guard~Defend the first printed sheets
city|A press under watch · 1878|In India the colonial government can act against vernacular publications. Get the threatened issue to readers before the last copy disappears.|sneak~Slip the issue past the ink sentries|race~Take the back route to the distributor|give~Put the copy into circulation
`,
)

// Class 11
mission(
  'Grain boat steward',
  'voyager',
  `
brick|The canal landing|Water carries a heavy load with less effort than a cart. The channel that irrigates fields also links those fields to the city.|flow~Release water to the landing|sail~Bring the grain boat through the canal|give~Unload at the city store
brick|The accountant’s yard|The clerk presses wedge-shaped marks into soft clay. We need a count the next official can check long after this crew has gone.|scan~Recover the ration records|choose~What carries the clerk’s cuneiform record?~Clay tablet~A woven sail~Marks survive when the clay hardens.|guard~Keep the store ledger intact
palace|On the Euphrates|A palace here kept records of its dealings with pastoral groups. Find the place where the river route meets the herders’ tracks.|ride~Take the ration count to the herders|escort~Bring their representatives to the palace
`,
)
mission(
  'Roman harbour inspector',
  'voyager',
  `
port|The inland sea|Roman ports on three continents exchanged goods across the Mediterranean. This cargo started on the African coast. Recover what reached the quay.|sail~Bring the damaged vessel into port|scan~Survey the broken cargo|choose~Which water connects these Roman ports?~Mediterranean~Baltic~Trace the shores of Europe, Africa and western Asia.
west|The amphora yard|The shape of a transport jar can suggest where it was made. Compare rims and handles before assigning an origin to this oil shipment.|dig~Expose a handle in the rubble|take~Select a rim for the reference collection|give~Bring the fragment to the pottery yard
hall|The later empire|Constantine introduced a gold coin whose weight made it useful across long distances. Keep the currency evidence separate from the jars.|sneak~Cross the archive patrol with the coin bag|guard~Preserve the late Roman accounts
`,
)
mission(
  'Mounted relay rider',
  'rider',
  `
steppe|Seasonal pastures|Grass and water vary with the season. Herds and households move between pastures. The camp must reach the next supply before winter.|ride~Scout a route for the herd|choose~Where can the animals graze?~Watered pasture~Bare ridge~Herds need both grass and water.|escort~Bring the camp to its new grazing ground
steppe|The quriltai · 1206|An assembly recognised Temujin as Genghis Khan. A decision made in one gathering must travel to groups far beyond the camp.|talk~Collect news from the assembly|signal~Alert the outlying stations|fight~Recover the sealed dispatch
steppe|The yam|Relay posts supplied mounts and provisions. A courier can move faster than the same horse can travel without rest.|ride~Gallop through the first relay posts|race~Get the dispatch to the next rider
`,
)
mission(
  'Manor steward',
  'keeper',
  `
west|The church bell|The clergy formed the first of the three orders. The Church could claim a tithe, a share of agricultural produce. Ring the bell for the collectors.|signal~Sound the bells above the village|choose~Who receives a tithe?~The Church~A passing merchant~Separate Church dues from a sale at market.|give~Deliver the tithe account
fort|The lord’s manor|A noble might owe military service to a superior. The manor also depends on labour in the fields. Find who is doing that work.|ride~Carry the knight’s message to the manor|talk~Ask the bailiff about labour dues|scan~Inspect the labour records
field|At harvest time|Some peasants were free. Serfs faced limits on movement and owed labour. One harvest tally cannot describe every household.|take~Collect the household rolls|escort~Bring the workers to the meeting
`,
)
mission(
  'Florentine apprentice',
  'scholar',
  `
west|The humanists’ library|Scholars compare Greek and Roman writings to study language and human life. We have two copies with different readings. Keep both safe.|take~Collect the classical texts|sneak~Get the copies past the ink sentries|give~Bring the texts to a humanist
west|A street in perspective|Stand in the street and look along the buildings. Parallel edges appear to converge in the distance. The painter wants that illusion on a flat panel.|signal~Sight three lines along the street|choose~Where should receding lines appear to meet?~A vanishing point~Every corner at once~Look down the length of the street toward the horizon.|scan~Collect the painter’s studies
hall|A model of the heavens|Copernicus challenged a model with a stationary Earth at the centre. Take his diagram through the hall and find where to put the light.|light~Illuminate the planetary models|guard~Protect the new astronomical diagram
`,
)
mission(
  'Community mapmaker',
  'scout',
  `
forest|The trading ground|Indigenous communities knew, used and exchanged goods across this land before settlers surveyed it. Listen before drawing a line on the map.|talk~Listen at the trading ground|trail~Trace an older route through the trees|choose~What belongs on our map of land use?~Seasonal routes~Only settlers’ fences~Repeated movement can be part of a long relationship with land.
steppe|A new boundary|In North America forced removal confined many Indigenous peoples to reservations. A government boundary shows only one side of this history.|scan~Find paths cut by the survey line|escort~Bring community witnesses to the map|give~Record the earlier routes alongside the boundary
forest|Australia|British claims treated land as belonging to nobody. Aboriginal peoples already lived here and maintained deep connections to Country.|talk~Hear a second account of the land|guard~Keep both accounts in the journal
`,
)
mission(
  'Railway correspondent',
  'keeper',
  `
city|Japan · 1868|The Meiji Restoration changed government in Japan. New transport and industry became tools of a stronger central state.|race~Reach the new railway station|choose~Which change belongs in this Japanese report?~Meiji Restoration~Chinese republic~Keep the country and the date with each report.|give~File the station report
town|China · 1911|Sun Yat-sen argued for a republic. The overthrow of the Qing brought a different political project from Japan’s restoration of imperial authority.|talk~Collect an editor’s account of the revolution|sneak~Carry the interview past the ink watch|light~Light the newspaper stalls
city|South Korea · 1987|Crowds called for democratic reforms after years of authoritarian government. Carry the photograph with its own date and place.|escort~Guide the witnesses to the newsroom|guard~Keep the photographs from fading
`,
)

// Class 12
mission(
  'Excavation supervisor',
  'scout',
  `
brick|The ancient kitchen|Fire can preserve seeds by charring them. Their context matters. Keep the hearth sample separate from material on the workshop floor.|dig~Expose the dark layer beside the hearth|scan~Find the charred plant remains|choose~Who can identify the ancient seeds?~Archaeobotanist~Coin specialist~The material is botanical. It needs a plant specialist.
brick|The bead workshop|Finished beads might have been brought here. Drill bits, waste and unfinished beads together make a stronger case for local manufacture.|scan~Map the spread of drilling waste|take~Bag the unfinished bead with its location|give~Deliver the workshop sample
port|The warehouse|Wet clay can be pressed over a tied bundle and stamped. A broken lump still carries a cord impression on the back. Keep both faces intact.|sneak~Move the fragile samples past the ink|guard~Protect the sealing and its context
`,
)
mission(
  'Epigraphist',
  'scholar',
  `
ruins|Prinsep’s desk · 1830s|James Prinsep worked on Brahmi and Kharosthi. Repeated groups of signs in different places gave clues to names and titles.|scan~Copy the repeated inscriptions|choose~Which comparison helps decipher a title?~Recurring groups of signs~The height of each stone~Look for a pattern that survives a change of surface.|give~Send the copies for comparison
field|The granted land|A copper plate may record a grant, its boundaries and privileges. It tells us what was claimed. Ask cultivators what happened on the ground.|take~Obtain a copy of the copper plate|ride~Trace the boundaries named in the grant|talk~Hear the cultivators’ account
town|The bilingual coin|One name appears in two scripts on this coin. A known reading gives us a way to test a proposed sound in the other script.|dig~Free a coin impression from the archive debris|guard~Save the impressions for comparison
`,
)
mission(
  'Manuscript editor',
  'scholar',
  `
cloister|The critical edition|Editors compared many manuscripts of the Mahabharata. They recorded differences as well as common passages. A missing line is evidence too.|scan~Locate three manuscript witnesses|choose~Where should a regional variant go?~In the record of differences~Into the fire~A variant tells us about transmission even when it stays out of the main text.|give~Send the readings to the editors
palace|The line of succession|Patriliny traces descent through fathers. A rule in a text is a prescription. The succession struggles in an epic show it could be disputed.|talk~Listen to the family genealogist|escort~Bring the competing accounts together|guard~Keep the genealogy intact
forest|The forest archer|Ekalavya practised after Drona refused to teach him. Read the episode for what it suggests about social boundaries and access to instruction.|trail~Follow the deer to the archer’s clearing|scan~Collect the accounts of the encounter
`,
)
mission(
  'Stupa conservator',
  'keeper',
  `
temple|Sanchi’s gateway|The Begums of Bhopal supported preservation at Sanchi. Keeping the gateway in place lets visitors see the reliefs beside the path they framed.|scan~Survey the carved gateways|choose~How can a distant museum study the gateway in context?~Send a documented replica~Remove the gateway~A copy can travel while the original keeps its relationship to the stupa.|give~Deliver the conservation plan
cloister|The sangha|Monks and nuns lived in the sangha. Lay people could support the community. Inscriptions preserve the names of some donors.|talk~Meet a reader of donation records|escort~Lead visitors toward the monastery|light~Illuminate the donors’ inscriptions
temple|A presence in stone|A sculptor could evoke the Buddha with a symbol. Look at the tree, the worshippers and the space they face before deciding what is missing.|signal~Trace the direction of the carved figures|guard~Protect the drawing of the empty seat
`,
)
mission(
  'Interpreter of journeys',
  'scholar',
  `
cloister|Al-Biruni · 11th century|Al-Biruni learned Sanskrit and wrote the Kitab-ul-Hind in Arabic. The texts and scholars he could consult shaped his account.|talk~Find the scholar’s language teacher|scan~Compare the two language samples|choose~Which language let Al-Biruni read these sources?~Sanskrit~French~Distinguish the language he studied from the Arabic in which he wrote.
dome|Ibn Battuta · 14th century|The Moroccan traveller became a qazi in Delhi. His account describes busy cities and swift postal relays. Send his packet on the road.|ride~Test the relay stages toward Delhi|race~Run the final post to the court|give~Deliver the packet to the judge
town|Bernier · 17th century|Bernier compared Mughal India with Europe and described landownership in sweeping terms. His assumptions can shape what he sees.|sneak~Recover the traveller’s notebook|talk~Ask a local record keeper for another view
`,
)
mission(
  'Collector of songs',
  'keeper',
  `
temple|Tamil country|Alvars sang of their devotion to Vishnu in Tamil. Oral performance let listeners encounter the poetry outside a manuscript collection.|talk~Listen at the temple gathering|escort~Bring the singers to a second audience|choose~What can reach people who cannot read a manuscript?~A sung verse~A closed library~A performance travels from voice to ear.
dome|At the khanqah|A Sufi teacher could receive disciples and visitors at a khanqah. People came for conversation, hospitality and spiritual guidance.|light~Light the way for arriving visitors|take~Collect food for the gathering|give~Bring the food to the khanqah
town|A collection of hymns|Poetry by different voices entered a written collection. We must identify who brought the Adi Granth together and distinguish this work from the earlier gathering.|scan~Locate copies of the hymns|guard~Protect the collected verses
`,
)
mission(
  'Vijayanagara surveyor',
  'maker',
  `
ruins|Hampi · around 1800|Colin Mackenzie drew an early survey map of the site. Local memories, buildings and inscriptions help us test a surveyor’s interpretation.|signal~Take bearings between granite landmarks|scan~Record the surviving walls|choose~How can you check the old plan?~Walk the ruins with local guides~Trace the map again~A second copy repeats any errors on the first.
ruins|The Kamalapuram tank|Rulers invested in tanks and canals. The Kamalapuram tank supplied water for cultivation and the royal centre. Follow the slope of its channel.|leap~Cross the broken channel walls|dig~Remove the obstruction|flow~Restore the water supply to the capital
palace|The royal centre|A massive raised platform overlooks the ceremonial area. Processions and displays helped a ruler make power visible to a crowd.|light~Mark the processional route|escort~Bring the survey party to the royal centre
`,
)
mission(
  'Village accountant',
  'keeper',
  `
field|The village council|The panchayat managed community affairs and could use a common fund. Record the shared expenses separately from a household’s grain.|talk~Attend the meeting under the tree|choose~Which account should pay a shared village expense?~Common fund~One household’s seed stock~The council keeps resources for the community.|give~Present the council’s account
town|The zamindar’s claim|A zamindar held local power and rights connected to revenue collection. Cultivators, officials and zamindars did not all see this harvest the same way.|take~Collect a copy of the revenue claim|ride~Visit the villages in the assessment|escort~Bring cultivators to the hearing
palace|The imperial record|Abu’l Fazl compiled detailed tables for Akbar’s administration. Compare these with local accounts before treating an assessment as the actual harvest.|scan~Recover the district tables|guard~Protect both sets of figures
`,
)
mission(
  'Rural investigator',
  'scout',
  `
field|Bengal · 1793|The Permanent Settlement fixed what zamindars had to pay the Company. Failure to meet the deadline could bring an estate to auction.|take~Collect the revenue notice|race~Reach the estate before the auction|choose~Whose payment to the Company was fixed?~The zamindar’s~Every cultivator’s rent~The settlement did not permanently fix each tenant’s rent.
forest|Rajmahal hills · 1855|Santhals rose against exploitation by moneylenders, zamindars and colonial authority. A single official record cannot speak for all those involved.|trail~Trace the forest route to the settlement|talk~Listen to an account from the hills|escort~Bring witnesses to the recorder
town|Deccan · 1875|Villagers targeted moneylenders’ records. Look at how interest and renewed bonds could keep a farmer in debt through successive harvests.|sneak~Carry the debt papers through the ink patrol|scan~Trace the repeated entries for one loan
`,
)
mission(
  'Rebel messenger',
  'rider',
  `
fort|Delhi · May 1857|Sepoys who came from Meerut appealed to Bahadur Shah. The symbolic authority of the Mughal emperor mattered even after his political power had shrunk.|ride~Ride from Meerut toward Delhi|sneak~Carry the appeal through the gates|choose~Who did the rebels approach in Delhi?~Bahadur Shah~The deposed nawab of Awadh~The Mughal emperor lived in Delhi.
palace|Awadh|Annexation in 1856 removed Wajid Ali Shah. Dispossession and changes in landholding added to the anger of many groups. Hear more than one account.|talk~Hear news of the nawab’s removal|escort~Bring the petitioners together|race~Send the Awadh account to the messenger
city|The proclamation|A proclamation appeals to an audience. Its authors want people to join them. Carry the appeal with a note about who wrote it and why.|take~Retrieve the rebels’ appeal|boss~Recover the proclamation from the ink guardian
`,
)
mission(
  'March chronicler',
  'keeper',
  `
hall|Banaras · 1916|At the university ceremony Gandhi contrasted elite display with the poverty of many Indians. Follow the people he asked his audience to consider.|talk~Hear a report of the university speech|escort~Bring workers’ accounts to the reporter|choose~Which contrast shaped this speech?~Wealth and poverty~Sea and mountain~Gandhi drew attention to living conditions amid splendour.
port|Dandi · April 1930|People marched from Sabarmati to the sea. Salt was a daily necessity. Collecting it broke a law and made Civil Disobedience tangible.|race~Close the distance to the coast|scan~Locate natural salt on the shore|give~Share the report with the press
city|August 1942|Arrests disrupted the leadership. Local groups still carried a call for immediate British withdrawal. Read the leaflet in its wartime setting.|sneak~Slip past the ink watch with the leaflet|signal~Alert the local volunteers
`,
)
mission(
  'Constituent Assembly clerk',
  'scholar',
  `
hall|December 1946|Nehru introduced the Objectives Resolution. Delegates argued about the future republic, justice and the rights of its people. These are aims for a text still to come.|scan~Recover the proposed aims of the republic|choose~Where do these pages belong?~Objectives Resolution~Final adopted Constitution~These proposals opened debate years before adoption.|give~Submit the resolution to the Assembly
city|The Drafting Committee|Ambedkar chaired the committee. Members of the Assembly debated the draft and proposed amendments. Preserve the objections with the revised clauses.|escort~Bring the delegates to the debate|sneak~Carry amendments through the ink patrol|take~Collect the revised draft|give~Return the draft to the chamber
hall|The final sitting|The Assembly adopted the Constitution in November 1949. It came into force the following January. The last stain is trying to erase the difference.|light~Light the way to the final sitting|boss~Free the last page from the guardian|scan~Recover the dates from the proceedings
`,
)
