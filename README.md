# Itihaas · A Journey Through Time

[![CI](https://github.com/piyushbodaa/itihaas.fun/actions/workflows/ci.yml/badge.svg)](https://github.com/piyushbodaa/itihaas.fun/actions/workflows/ci.yml)
[![License MIT](https://img.shields.io/badge/License-MIT-176761.svg)](LICENSE)

[**Play Itihaas**](https://itihaas.fun) · [Watch the 32-second gameplay trailer](https://itihaas.fun/trailer.mp4) · [All missions](docs/missions.md) · [Reading guide](docs/curriculum.md)

[![A courier riding the northern dispatch route in the Class 8 Maratha mission](public/preview/courier.jpg)](https://itihaas.fun/?mission=hees1-3)

Mira opens her grandmother’s journal and finds every page blank. In a rock shelter, a painted deer stirs. Follow it to an old camp, protect the dig and find out what the people who lived there left behind.

**Itihaas** is a free, third-person history adventure for the browser. The 46 main missions follow the 2026–27 English NCERT school books. Each mission has a playable role, a narrated opening film, three acts and a field investigation. The stories draw on history. The dialogue, time travel, ink creatures and encounters are fictional. The scenery and objects are stylised teaching models.

## Choose a mission

- Start as a [rock shelter scout](https://itihaas.fun/?mission=fees1-4). Walk to the painted deer, press **E** or tap the gold action button and follow its tracks.
- As a [river pilot](https://itihaas.fun/?mission=fees1-5), steer through the current and trace how the names India and Bharat travelled.
- As a [hill fort courier](https://itihaas.fun/?mission=hees1-3), slip past sentries, ride through Panipat and defend the Maratha dispatches against an ink guardian.
- As a [Constituent Assembly clerk](https://itihaas.fun/?mission=lehs3-12), recover the proposals and debates that shaped the Constitution.

**Begin Journey** follows book order. In **Select Chapter**, pick a class or search across all classes by topic, place or role. Try “Panipat” or “Class 6 Chapter 4”. The book button on a completed chapter opens its field notes without starting a replay.

Opening films have English captions. Pause, replay, skip or drag the timeline to a scene. With the timeline focused, the left and right arrows move five seconds at a time. If playback fails, advance through the illustrated story at your own pace.

See the title screen on [desktop](docs/screenshots/title-desktop.jpg) and [phone](docs/screenshots/title-phone.jpg), or browse the chapter picker on [desktop](docs/screenshots/chapters-desktop.jpg) and [phone](docs/screenshots/chapters-phone.jpg).

## Controls

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Move and look | WASD or arrow keys, drag to look | Left stick, drag the scene to look |
| Interact up close | E or click the action | Tap the gold action button |
| Chain staff strikes | Hold E | Hold Strike |
| Jump, then strike for a slam | Space, then E | Jump, then Strike |
| Dodge, or boost on a horse or boat | Shift | Dodge or Boost |
| Throw the returning compass | F or right-click | Cast |
| Pause, mute, help, journal | Esc, M, ?, J | Pause, speaker, journal |

Follow the gold marker and the route map. Watch for red attack rings. The compass can stagger enemies, blind a watcher, uncover traces and strike distant gongs. Your role has one of six specialties. Open the journal to see yours, check the evidence and read the official chapter.

Pause a mission and choose **Overhead view** to play from above. Choose **Switch to 3D** to return on a device with WebGL 2. Switching keeps your place, and the browser remembers your choice when storage is available.

Each act has a spinning compass off the main path. It restores health and unlocks a note early. At a fork, walk up to a banner and confirm your decision. A wrong choice or find costs a star and gives a hint. You can retry a failed objective from its checkpoint.

Completed objectives, notes and best stars are saved in this browser. Clearing site data clears progress. Returning players keep completed chapters, stars and previously earned notes. Unfinished chapters from the earlier activity game start at the new mission opening. No account, ads or analytics.

## Curriculum

| Class | Main chapters | Route |
| --- | ---: | --- |
| 6 | 5 | Historical sources, names, early cities and cultural traditions |
| 7 | 8 | States, empires, pilgrims and communities |
| 8 | 6 | Changing power, independence, architecture and cultural exchange |
| 9 | 3 | Early humans, state formation and regional history |
| 10 | 5 | Nationalism, global connections, industry and print |
| 11 | 7 | World history from Mesopotamia to modern East Asia |
| 12 | 12 | Indian history from Harappan archaeology to constitutional debates |

An optional Class 9 expedition covers a topic that changed places between the CBSE outline and the published NCERT book. It is separate from the 46 chapters. The [source guide](docs/curriculum.md) explains the editions, assessment scope and omissions. This is a condensed adaptation. It does not reproduce the full books, maps, activities or exam questions.

## Run locally

Use Node.js 24 or newer with npm.

```sh
npm ci
npm run dev
```

To test and serve a production build, run the following commands.

```sh
npm test
npm run build
npx playwright install chromium
npm run test:browser
npm run preview
```

Vite emits static files in `dist/`. Serve them at the root of a site. The application has no backend, remote fonts or runtime secrets. Three.js renders the 3D world with WebGL 2. The game can switch to a simplified overhead canvas view with the same missions and controls when WebGL is unavailable. Opening a URL ending in `#seed=1` starts an isolated practice session with no writes to the real save.

The tests simulate each campaign route and replay keyboard events in Chromium. The browser suite covers all 47 missions in the overhead view, a 3D playthrough, phone touch input, keyboard controls, movie playback and saves. To exercise every 3D mission on a GPU-enabled Linux machine, run the following command.

```sh
CHROME_BIN=/usr/bin/google-chrome-stable RENDER_GPU=1 RENDER_CHAPTERS=$(seq -s ',' 1 47) npm run test:browser
```

## Contributing and credits

Contributions to history, translation, gameplay and accessibility are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md). To report an error, [open a historical correction](https://github.com/piyushbodaa/itihaas.fun/issues/new?template=history.yml) with the source and page.

The game builds its characters, equipment, evidence and landscapes in code. The trailer uses captured gameplay. The exploration and combat tracks in [public/score](public/score) were generated for Itihaas with OpenAI Sound. The game crossfades between them and synthesises action sounds in the browser.

Original project contributions are offered under the [MIT license](LICENSE). The game frame draws on [Omarchy Game Vibes](https://github.com/basecamp/omarchy). Font, Three.js and Omarchy notices are in [public/licenses](public/licenses). [Illustration prompts and provenance](docs/art.md) document the generated scenes. The [chapter film guide](docs/films.md) includes the new art prompts, audio credits and renderer instructions. The linked NCERT and CBSE materials retain their respective rights and are outside the project license. NCERT and CBSE have not endorsed this game.
