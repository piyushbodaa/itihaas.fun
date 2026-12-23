# Chapter films and artwork

The built-in ImageGen tool supplied the four prologue plates and eight sheets of six original historical illustrations. Each sheet was cut into panels and encoded as WebP. `public/stills/prologue-0.webp` through `prologue-3.webp` tell the story of Mira and the journal. `public/stills/1.webp` through `47.webp` belong to the chapters in book order. The restored journal is `public/stills/48.webp`. The [landscape catalogue](art.md) documents the other illustrations.

The finished H.264 and AAC films are in `public/film/1.mp4` through `47.mp4`. They total 12 minutes 38 seconds. The first runs for 22 seconds and each subsequent film runs for 16. The client loads the requested chapter on demand. OpenAI Sound generated the English narration and the four instrumental cues. The journal readings vary in voice. The text in [films.js](../src/films.js) supplies the script, subtitle timings, user-paced fallback and target in each scene. Mira's journal and the characters in these scenes are fiction. The [reading guide](curriculum.md) links to the historical sources.

## Production

The MP4 files are part of the repository and work without a renderer or any external media service. The [offline Node renderer](../tools/films.mjs) stages the paintings, animates the brass compass in perspective, adds weather, moving birds and fireflies and guides the eye to an interactive object. FFmpeg mixes and normalises narration and music. These are illustrated motion comics.

To make a new version, use Node, the project's development dependencies and FFmpeg with libx264. Supply local WAV recordings in a separate directory. The source sessions and private continuation files are excluded from the public repository. Existing mixes are in the MP4s. For a new soundtrack use the following layout.

| File | Recording |
| --- | --- |
| `opening.wav` | 22-second prologue |
| `guide2.wav`, `guide10.wav`, `guide18.wav`, `guide26.wav`, `guide34.wav`, `guide42.wav` | Journal readings in chapter order from the numbered chapter, 16 seconds per chapter, eight per file or through chapter 46 |
| `finale.wav` | 16-second closing narration, first 1.95 seconds muted |
| `score.wav` | Four instrumental cues at 0, 22, 38 and 54 seconds, 70 seconds total |

From the project root, render e.g. chapters 2 through 9 with `node tools/films.mjs /path/to/audio 2 9`. The chapter bounds are inclusive. Keep the script, captions and activation point in sync after a change. Check the movie, interactive subject and video fallback at phone size.

## ImageGen production prompts

### Mira and the compass

```text
Use case: illustration-story. Asset: four cinematic stills for an original Indian time travel adventure game titled Itihaas. Create a very high resolution wide 16:9 image as a precise 2 by 2 equal grid of four separate widescreen paintings, directly touching, absolutely no gutters, frames, borders, captions or lettering. Each quadrant is a separate rich animated feature keyframe. Emotive, sophisticated hand-painted Indian graphic-novel illustration, expressive realistic anatomy, striking contrast sapphire teal, amber sunlight, warm skin, glowing motes, epic framing, painterly brushwork sharply focused. This is a cohesive story in four consecutive camera shots. MIRA is a fictional 23-year-old Indian female field archaeologist with brown skin, big expressive dark eyes, dark wavy hair in a loose high bun, copper round small earrings, teal field jacket, saffron scarf, brown crossbody satchel, consistent in all panels.
TOP LEFT: head and shoulders FRONT CLOSE-UP of Mira in a dim blue dusty old archives bookshop by lamplight facing us, looking directly at us with intent curious warm inviting expression. Her face centred within its panel.
TOP RIGHT: dramatic macro shot of Mira's hands holding open an ancient thick leather-bound field journal with totally blank warm cream pages, on a dark carved rosewood desk, a few amber sparks escaping from the paper at night.
BOTTOM LEFT: dramatic detailed close-up of one exquisite round magical old brass compass with golden sun rays, teal compass rose and suspended luminous bright pointed gold needle, erupting in a vortex of flying golden motes and flutters of paper in the dark blue room.
BOTTOM RIGHT: from behind, small Mira standing in a rocky cave mouth with scarf flying as she looks out over a vast breathtaking prehistoric central Indian verdant river valley full of monumental sandstone boulders and wandering deer touched by orange sunrise, red ochre prehistoric rock painting of a stag on cave wall left. No modern buildings. All four are full-bleed cinematic widescreen frames. No writing anywhere.
```

### Stills 1–6

```text
Use case: historical-scene. Asset sheet of SIX original cinematic keyframes. Make ONE landscape canvas 3:2 aspect ratio arranged as a precise grid of TWO columns by THREE rows of six equal wide panels. No borders whatsoever, no gaps, no captions, no typography, panels meet edge to edge. Each is an independent, highly detailed widescreen graphic novel illustration for a historical adventure game. Dramatic storytelling, painterly animation still, believable people, emotive realistic faces, atmospheric light, very fine inked textures, sumptuous rich natural colours, accents of amber and dark teal. Bold compositions, one clear focal subject centred in each frame. Respect each period's culture, clothing, tools. No identifiable public figures. No labels, speech balloons, writing or logos. In exact reading order:
Upper left: A close-up of rough dark stone hand axe from prehistoric India freshly knapped lying on warm sandy ground with flakes of rock around it by a cave fire.
Upper right: An ancient young Indian river boatman pointing to the horizon with wonder as an oar cuts the green waters of the great Sindhu, his eyes catch the sunlight.
Middle left: A woman artisan of the Harappan civilisation in simple cotton dress, examining a brilliant drilled red carnelian bead on a thread by an earthen lamp, brick workshop.
Middle right: An ancient Indian student paying careful attention to a teacher orally reciting in a forest hermitage under a peepal tree.
Lower left: An expressive middle-aged Indian woman storyteller performing an epic to a mesmerised crowd next to a red and gold silk puppet, firelight.
Lower right: Ancient Indian merchant's hand presenting an irregular silver punch-marked coin with multiple tiny punched symbols on his palm, against bustling ancient city gates.
```

### Stills 7–12

```text
Use case: historical-scene. Asset sheet of SIX original cinematic keyframes. Make ONE landscape canvas 3:2 aspect ratio arranged as a precise grid of TWO columns by THREE rows of six equal wide panels. No borders whatsoever, no gaps, no captions, no typography, panels meet edge to edge. Each is an independent, highly detailed widescreen graphic novel illustration for a historical adventure game. Dramatic storytelling, painterly animation still, believable people, emotive realistic faces, atmospheric light, very fine inked textures, sumptuous rich natural colours, accents of amber and dark teal. Bold compositions, one clear focal subject centred in each frame. Respect each period's culture, clothing, tools. No identifiable public figures. No labels, speech balloons, writing or logos. In exact reading order:
Upper left: A Mauryan stone carver working a chisel on a column of faint early Brahmi inscriptions at dusk, determined expression, stone dust flying.
Upper right: Close-up of weary traders and a pack animal reaching a rock-cut Buddhist cave refuge in the Western Ghats of ancient India, rain.
Middle left: Indian scholar of the Gupta era in white cotton studying a starry midnight sky from an open ancient Indian terrace, a lamp illuminates his gaze.
Middle right: A pilgrim in the Himalayan foothills pauses by a huge ancient gnarled tree covered in votive red threads, sunbeams.
Lower left: Ellora, workers chiselling stone from the top of an enormous Hindu rock-cut temple in the Deccan, eighth century India, carved stone elephant at right.
Lower right: Medieval south India, a Chola craftsman looks up in awe past a magnificent bronze oil lamp towards a soaring temple tower.
```

### Stills 13–18

```text
Use case: historical-scene. Asset sheet of SIX original cinematic keyframes. Make ONE landscape canvas 3:2 aspect ratio arranged as a precise grid of TWO columns by THREE rows of six equal wide panels. No borders whatsoever, no gaps, no captions, no typography, panels meet edge to edge. Each is an independent, highly detailed widescreen graphic novel illustration for a historical adventure game. Dramatic storytelling, painterly animation still, believable people, emotive realistic faces, atmospheric light, very fine inked textures, sumptuous rich natural colours, accents of amber and dark teal. Bold compositions, one clear focal subject centred in each frame. Respect each period's culture, clothing, tools. No identifiable public figures. No labels, speech balloons, writing or logos. In exact reading order:
Upper left: A Polish child and other wartime evacuees arrive at a Gujarat coastal shelter in 1940s dress with battered suitcases and are welcomed by an Indian volunteer.
Upper right: A helmeted Ahom oarsman and other rowers racing on the misty Brahmaputra River in a wooden war boat in the seventeenth century, water splashing.
Middle left: A seventeenth century Maratha courier in white tunic with a red turban on a stone stairway carrying a rolled dispatch up to a formidable hill fort.
Middle right: A worried Indian dockworker watches European tall ships in the roads off the Malabar coast from a jetty piled high with bales of cotton, early modern India.
Lower left: In an Indian market of 1905, a woman chooses locally woven cotton from a stall with an earnest weaver, glowing afternoon.
Lower right: The view down a massive long medieval Indian stepwell flanked by many beautiful carved columns, one woman with a water pot descending to the deep green water.
```

### Stills 19–24

```text
Use case: historical-scene. Asset sheet of SIX original cinematic keyframes. Make ONE landscape canvas 3:2 aspect ratio arranged as a precise grid of TWO columns by THREE rows of six equal wide panels. No borders whatsoever, no gaps, no captions, no typography, panels meet edge to edge. Each is an independent, highly detailed widescreen graphic novel illustration for a historical adventure game. Dramatic storytelling, painterly animation still, believable people, emotive realistic faces, atmospheric light, very fine inked textures, sumptuous rich natural colours, accents of amber and dark teal. Bold compositions, one clear focal subject centred in each frame. Respect each period's culture, clothing, tools. No identifiable public figures. No labels, speech balloons, writing or logos. In exact reading order:
Upper left: An Indian artist in a Mughal court atelier holding a fine brush to a miniature painting of a gazelle on a small page, lamp.
Upper right: A Neolithic woman sowing seeds in a cultivated river valley as goats gather in a pen near thatch houses at dawn.
Middle left: A South Asian monastic scholar in red robes carrying bundled palm-leaf manuscripts at a red brick Nalanda monastery.
Middle right: Close-up on an Assamese oarsman steadying a boat on a wide river in a seventeenth-century fleet, rain and mist.
Lower left: Indian Ocean sailors holding ropes as monsoon winds fill a great triangular sail, ancient wooden ship, splash of sea foam.
Lower right: Young mid nineteenth century European printer lifting a fresh print of a tricolour banner from a press, amber lamplight, excited face.
```

### Stills 25–30

```text
Use case: historical-scene. Asset sheet of SIX original cinematic keyframes. Make ONE landscape canvas 3:2 aspect ratio arranged as a precise grid of TWO columns by THREE rows of six equal wide panels. No borders whatsoever, no gaps, no captions, no typography, panels meet edge to edge. Each is an independent, highly detailed widescreen graphic novel illustration for a historical adventure game. Dramatic storytelling, painterly animation still, believable people, emotive realistic faces, atmospheric light, very fine inked textures, sumptuous rich natural colours, accents of amber and dark teal. Bold compositions, one clear focal subject centred in each frame. Respect each period's culture, clothing, tools. No identifiable public figures. No labels, speech balloons, writing or logos. In exact reading order:
Upper left: An Indian farmer in a white cotton tunic holding deep indigo blue stained fingers up to his concerned face in a field, Bihar in 1917.
Upper right: Late nineteenth century Indian labourer grasping a folded labour contract on the wooden deck of a crowded steamship bound for a distant plantation, haunted expression.
Middle left: An Indian handloom weaver sending a carved boat-shaped flying shuttle through taut cotton threads, close-up side view, early twentieth century.
Middle right: Ink-blackened fingers lifting a newly printed illustrated sheet from a carved wooden block, East Asian printing workshop.
Lower left: A young Mesopotamian clerk pressing a reed stylus into a small rectangular damp clay tablet with wedge-shaped markings, river port.
Lower right: A Roman dockworker lowering a large two-handled terracotta amphora of oil from a ship into the harbour, blue Mediterranean sea.
```

### Stills 31–36

```text
Use case: historical-scene. Asset sheet of SIX original cinematic keyframes. Make ONE landscape canvas 3:2 aspect ratio arranged as a precise grid of TWO columns by THREE rows of six equal wide panels. No borders whatsoever, no gaps, no captions, no typography, panels meet edge to edge. Each is an independent, highly detailed widescreen graphic novel illustration for a historical adventure game. Dramatic storytelling, painterly animation still, believable people, emotive realistic faces, atmospheric light, very fine inked textures, sumptuous rich natural colours, accents of amber and dark teal. Bold compositions, one clear focal subject centred in each frame. Respect each period's culture, clothing, tools. No identifiable public figures. No labels, speech balloons, writing or logos. In exact reading order:
Upper left: A medieval Mongol courier with traditional conical cap in a fur-edged deel reaching for the reins of a fresh horse at a steppe relay camp.
Upper right: A medieval European peasant with a sickle in a wheat field looking up as an armoured nobleman rides past a church tower.
Middle left: A Renaissance artist in an Italian workshop using a ruler and stylus to draw receding lines of perspective on a sketch of an arcade.
Middle right: A nineteenth century North American Indigenous family in everyday period clothes, quietly holding a fur pelt at a trading post, dignified respectful serious portrait.
Lower left: Late nineteenth century Japan, two young students on the platform next to a steam locomotive at a Meiji-era station.
Lower right: An archaeologist examining a few small ancient charred grains from a sieve with a magnifying glass at a dusty archaeological site in South Asia.
```

### Stills 37–42

```text
Use case: historical-scene. Asset sheet of SIX original cinematic keyframes. Make ONE landscape canvas 3:2 aspect ratio arranged as a precise grid of TWO columns by THREE rows of six equal wide panels. No borders whatsoever, no gaps, no captions, no typography, panels meet edge to edge. Each is an independent, highly detailed widescreen graphic novel illustration for a historical adventure game. Dramatic storytelling, painterly animation still, believable people, emotive realistic faces, atmospheric light, very fine inked textures, sumptuous rich natural colours, accents of amber and dark teal. Bold compositions, one clear focal subject centred in each frame. Respect each period's culture, clothing, tools. No identifiable public figures. No labels, speech balloons, writing or logos. In exact reading order:
Upper left: Hands holding up a rectangular antique copper plate with rows of tiny engraved old script in the warm light of an archive.
Upper right: Indian textual scholars in the 1920s comparing two slightly different handwritten palm-leaf manuscripts side by side in a library.
Middle left: A beautiful close view of a carved sandstone relief of an empty throne beneath a sacred tree on a gateway at Sanchi, soft morning light.
Middle right: A medieval Moroccan traveller in ivory wrapped turban writing with reed pen at dusk as camels wait in a courtyard, Sultanate Delhi.
Lower left: South India, ancient Tamil woman poet in simple traditional sari singing poetry with a small pair of brass hand cymbals in a temple courtyard.
Lower right: An Indian stone mason working on a granite water channel in a green boulder-strewn medieval south Indian city with pillared halls in distance.
```

### Stills 43–48

```text
Use case: historical-scene. Asset sheet of SIX original cinematic keyframes. Make ONE landscape canvas 3:2 aspect ratio arranged as a precise grid of TWO columns by THREE rows of six equal wide panels. No borders whatsoever, no gaps, no captions, no typography, panels meet edge to edge. Each is an independent, highly detailed widescreen graphic novel illustration for a historical adventure game. Dramatic storytelling, painterly animation still, believable people, emotive realistic faces, atmospheric light, very fine inked textures, sumptuous rich natural colours, accents of amber and dark teal. Bold compositions, one clear focal subject centred in each frame. Respect each period's culture, clothing, tools. No identifiable public figures. No labels, speech balloons, writing or logos. In exact reading order:
Upper left: A Mughal-era Indian village council meeting beneath a huge banyan tree near a wheat field, close on one speaker in a turban gesturing.
Upper right: A worried nineteenth century Deccan Indian cotton farmer looking down at a debt paper at a moneylender's desk under a low oil lamp.
Middle left: An 1857 Indian messenger in a plain white tunic with a red sash carrying a folded proclamation through a smoky Delhi street, tense over-the-shoulder view.
Middle right: A close low angle view of a hand lifting a fistful of wet salt from the Arabian Sea, behind it a line of ordinary Indian marchers in white homespun behind at dawn in 1930.
Lower left: A fictional young Indian woman clerk in a cream sari collecting handwritten documents in the Constituent Assembly of India in 1949, warm shafts of light in wood panelled hall.
Lower right: An aged book with a leather binding on a polished wood table open to a stunning full-page illustrated panorama of India's history alive in gold ink, dark teal library.
```
