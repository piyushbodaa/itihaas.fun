// Mira's dialogue is also the subtitle track and the low-bandwidth story.
// Anchors are percentages in the uncropped landscape. Each points to an actual detail.
const dialogue = [
  [
    "I'm Mira. Last night, every page in my grandmother's journal went blank.",
    'Then her compass started spinning.',
    'It brought us here, thousands of years into the past.',
    'Look! That painted deer is glowing.',
    "Touch it. Let's see if we can bring her story back.",
  ],
  [
    'The compass has drawn a river across our map.',
    'A boatman knows seven rivers. His song names them all.',
    'But where did the name India come from?',
  ],
  [
    'Rain is pouring into a city of brick.',
    "A bead maker's workshop is about to flood.",
    'Where did the builders send all that water?',
  ],
  [
    'Listen. Someone is singing under that tree.',
    'A student has to remember every single sound.',
    'One day, that student will be the teacher.',
  ],
  [
    'A puppet show is about to begin at the fair.',
    'Each family tells the story a little differently.',
    'Can we find what they share?',
  ],
  [
    "They've shut the city gates for the night.",
    'A trader offers a little piece of silver.',
    'Those tiny marks might tell us who rules here.',
  ],
  [
    'The compass points to a pillar on the hill.',
    'A stone carver is cutting a message from a king.',
    'What made a conqueror speak of kindness?',
  ],
  [
    'The road splits at the foot of the mountains.',
    'A caravan has taken shelter in a cave.',
    'Who paid to cut these rooms into the rock?',
  ],
  [
    'The sun goes down over the monastery.',
    'A scholar is watching the stars move across the sky.',
    'What if the ground beneath us is turning?',
  ],
  [
    'A line of pilgrims winds up the mountain.',
    'One traveller stops beneath a tree tied with red thread.',
    'Why does this patch of forest mean so much?',
  ],
  [
    'Three kingdoms want the very same city.',
    'Far to the south, workers are carving a temple from a cliff.',
    'Where did they make the first cut?',
  ],
  [
    'Two temple towers rise on opposite shores of our map.',
    'A lamp maker remembers one of them at its height.',
    'What happened to the other one?',
  ],
  [
    'My grandmother drew three ships in the margin here.',
    'The last carries children escaping a distant war.',
    'Where could they find a home?',
  ],
  [
    "There's a new capital on each page of this atlas.",
    'On the river, a fleet is gathering in the mist.',
    'Could a small boat stop an empire?',
  ],
  [
    "There's a message waiting at the top of that fort.",
    'A courier is climbing the last flight of steps.',
    "What's in the letter that changed a kingdom?",
  ],
  [
    'A strange sail appears beyond the harbour.',
    'A dock worker watches crates coming ashore.',
    'How did merchants end up collecting taxes?',
  ],
  [
    'The journal is wrapped in a strip of handwoven cloth.',
    'At the market, a family refuses imported goods.',
    'How could buying cloth challenge an empire?',
  ],
  [
    'I can hear water somewhere beneath our feet.',
    'A woman with an empty pot disappears down a staircase.',
    "Let's follow her into the earth.",
  ],
  [
    'A song floats across the river at dusk.',
    'A painter is fitting an entire court onto a tiny page.',
    'Which stories could cross the walls of a palace?',
  ],
  [
    'Our camp is moving again before sunrise.',
    'Across the valley, a family has planted a field.',
    'What would make them stay through the winter?',
  ],
  [
    'A boat is leaving for a great centre of learning.',
    'A traveller has packed precious manuscripts for the journey.',
    'Who kept these ideas alive?',
  ],
  [
    "There's a city hidden among those rocks.",
    'Far away, rowers are preparing to defend their river.',
    'What else survived when kingdoms fell?',
  ],
  [
    'A red bead has turned up far from home.',
    "The sailors won't leave until the wind changes.",
    'Can we trace its journey across the sea?',
  ],
  [
    "Someone has drawn a country that doesn't exist yet.",
    'A printer raises a flag on a sheet of paper.',
    'Can an idea redraw a map?',
  ],
  [
    'Look at the blue stain on this page.',
    'A farmer has come to tell us about his crop.',
    "Why couldn't he choose what to grow?",
  ],
  [
    'A ship is taking families across the ocean.',
    'One passenger holds a contract he barely understands.',
    'What awaits him on the other side?',
  ],
  [
    'The mill is loud enough to shake the windows.',
    'Down the road, a weaver still works at home.',
    'How did his loom keep up?',
  ],
  [
    'A newspaper has vanished from the street.',
    'A printer has hidden the last copy under a block of wood.',
    'What made a printed page so dangerous?',
  ],
  [
    'A grain boat is late and the city is hungry.',
    'A clerk presses marks into a lump of clay.',
    'Could those marks tell us where the grain went?',
  ],
  [
    'A ship has come into port with its cargo smashed.',
    'A dock worker saves the neck of a broken jar.',
    'Can we tell where the ship came from?',
  ],
  [
    'Our message must cross the grasslands before winter.',
    "The rider's horse is tired, but another is waiting.",
    'Who keeps these relay stations running?',
  ],
  [
    'A bell rings across the fields.',
    'A farmer puts down his sickle as a knight rides by.',
    'Who decides how much grain he can keep?',
  ],
  [
    'That painted street looks deep enough to walk into.',
    'An artist draws a single point on the horizon.',
    'Watch what happens when the lines meet.',
  ],
  [
    "There's a boundary on the map that wasn't there before.",
    'Families traded here long before settlers drew that line.',
    'Whose history did the map leave out?',
  ],
  [
    'A steam train pulls into a new station.',
    'Two students wonder where their country is heading.',
    'Across the sea, other paths are opening.',
  ],
  [
    'A handful of ash just fell through our sieve.',
    'Look closer. There are tiny seeds in it.',
    'Could we rebuild a whole meal from these remains?',
  ],
  [
    'The same marks appear on stones miles apart.',
    'A scholar lines up the letters, one by one.',
    "What if they're all the words of one king?",
  ],
  [
    "We've found two copies of the same epic.",
    'On this page, a whole passage is missing.',
    'How do you tell which words they share?',
  ],
  [
    'A carved gateway stands at the top of the hill.',
    'Beneath a tree, someone has carved an empty seat.',
    'Who is present without being shown?',
  ],
  [
    'Three travellers left three very different accounts of India.',
    'One of them spent years learning a new language.',
    'Whose eyes are we looking through?',
  ],
  [
    'I heard a song like this at home.',
    'A poet is singing in the language of her neighbours.',
    'How did these words travel so far?',
  ],
  [
    'There was once a great city among these boulders.',
    'An old stone channel runs straight through the ruins.',
    'Can we follow the water back to its source?',
  ],
  [
    "The harvest is in, but the accounts won't balance.",
    'The village council is meeting under the tree.',
    'Who has a claim on this grain?',
  ],
  [
    'A farmer has brought us a bundle of papers.',
    'His debt keeps growing after every harvest.',
    'Why did these records become a target?',
  ],
  [
    'The gates of Delhi are in sight.',
    'A messenger carries an appeal through the crowded streets.',
    'Who will speak for the rebels?',
  ],
  [
    'A crowd has gathered by the sea.',
    'Someone bends down and picks up a handful of salt.',
    'How can such a small act break a law?',
  ],
  [
    "This is my grandmother's last blank page.",
    'In the assembly hall, a clerk gathers years of debate.',
    'How did all those voices become one Constitution?',
  ],
]

const subjects = `17 24 painted deer
33 87 boat
80 77 street drain
23 62 teacher
17 39 cloth
55 41 gate
28 39 pillar
87 31 sail
82 27 monastery
58 65 pilgrims
40 38 temple
80 24 hill fort
92 43 ship
47 32 tower
34 44 fort
92 55 ship
37 55 marchers
82 69 stone wheel
37 65 musicians
16 41 rock shelter
23 62 boat
45 33 fortress
77 43 sailing ship
51 46 flag
38 54 spinning wheel
21 80 cargo
43 59 machine
70 48 press
16 64 clay tablet
80 62 harbour
39 38 rider
43 75 farmer
54 85 sketchbook
40 59 bison
86 46 train
49 70 seal
20 76 coins
23 71 manuscripts
41 36 gateway
12 51 traveller
33 73 singers
43 50 pavilion
37 64 farmer
47 70 ledger
24 69 cannon
34 46 spinning wheel
54 56 assembly`.split('\n')

export const films = dialogue.map((lines, i) => {
  const [x, y, ...words] = subjects[i].split(' ')
  return {
    lines,
    x: Number(x),
    y: Number(y),
    target: words.join(' '),
    cuts: i === 0 ? [0, 5.45, 8.95, 13.95, 17.45] : [0, 5.25, 10.45],
    duration: i === 0 ? 22 : 16,
  }
})
