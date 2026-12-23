# Itihaas · A Journey Through Time

[![CI](https://github.com/piyushbodaa/itihaas.fun/actions/workflows/ci.yml/badge.svg)](https://github.com/piyushbodaa/itihaas.fun/actions/workflows/ci.yml)
[![License MIT](https://img.shields.io/badge/License-MIT-176761.svg)](LICENSE)

[**Play at itihaas.fun**](https://itihaas.fun) · [Chapter guide](docs/curriculum.md) · [Contribute](CONTRIBUTING.md)

[![Looking across a river towards an Indian hill fort at sunset](public/journey.webp)](https://itihaas.fun)

Every page of Mira’s grandmother’s journal has gone blank. A brass compass whisks you both into a rock shelter where one painted deer has begun to glow. Touch it to bring the first page back.

**Itihaas** is a free, illustrated history game for the browser. It follows the English NCERT school sequence for 2026–27, with original writing and direct links to the readings. It is an independent project.

## Play

- Choose **Begin Journey** or pick any chapter. A short narrated film introduces each story. Pause, replay or skip with the on-screen controls. **Watch Intro** plays the opening independently of your save.
- Touch the glowing detail or use the gold button. Follow Mira’s directions to make two more discoveries. Brush away dust, plant grain, connect waterways, guide a traveller, match cards, weave threads, repeat a pattern, time a press or repair a picture. **Help me** makes one move for you.
- Decide how to finish the story. A first-try answer earns three stars. A mistake reveals an explanation and a second chance. Check the field journal for longer readings.
- Continue to the next chapter or play a bonus puzzle. Match evidence or put events in order. At the end of each class there’s also a painting to restore.
- Use touch, mouse or the keyboard. Use arrows or WASD to focus a control, Enter or Space to choose, Tab for other controls, Esc to pause or close, M for sound and ? for help. Space also brushes dust away. Reduced motion simplifies the timing challenge.
- Each film loads on demand with English captions. If video playback fails, step through the illustrated story at your own pace.

The browser saves your completed activities and best stars on this device. An unfinished individual activity or bonus puzzle starts again after a reload. No account, advertising or analytics. Clearing site data clears progress.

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

Vite emits static files in `dist/`. Serve them at the root of a site. The application has no backend, remote fonts or runtime secrets. Three.js powers optional light effects. Gameplay works with WebGL disabled. Opening a URL ending in `#seed=1` starts an isolated practice session with no writes to the real save.

## Contributing and credits

Contributions to history, translation, gameplay and accessibility are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md). To report an error, [open a historical correction](https://github.com/piyushbodaa/itihaas.fun/issues/new?template=history.yml) with the source and page.

Original project contributions are offered under the [MIT license](LICENSE). The game frame draws on [Omarchy Game Vibes](https://github.com/basecamp/omarchy). Font, Three.js and Omarchy notices are in [public/licenses](public/licenses). [Illustration prompts and provenance](docs/art.md) document the generated scenes. The [chapter film guide](docs/films.md) includes the new art prompts, audio credits and renderer instructions. The linked NCERT and CBSE materials retain their respective rights and are outside the project license. NCERT and CBSE have not endorsed this game.
