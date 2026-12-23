# Contribute to Itihaas

A good correction starts with the official book. Find the class, part, chapter and page in the [chapter guide](docs/curriculum.md). Open an issue or a pull request with a short explanation and a link. For disputed interpretations, say who is making the claim and what the evidence can establish.

## Editing an expedition

1. Edit the matching block in [src/stories.js](src/stories.js). Keep the book code and unit number stable because browsers use them as save identifiers.
2. Write original summaries in book order. Keep three notes per chapter. The ending uses their short clues and dates, and the field journal shows the full passages. Check the source and page in [src/sources.js](src/sources.js).
3. Set the role, specialty, places, dialogue and objectives in [src/world/missions.js](src/world/missions.js). Each mission has three rows, one per act. Keep the corresponding investigation and explanation in [src/world/evidence.js](src/world/evidence.js) and the closing decision and outcome in [src/quests.js](src/quests.js). Update the [mission list](docs/missions.md) when changing roles or chapter links.
4. Ground each decision in evidence from the reading. Explain what a source can establish. Avoid attributing invented speech to real people. Check [src/films.js](src/films.js) and the [film guide](docs/films.md) before changing a voiced line. Keep the same chapter number for the film and both paintings.
5. For gameplay changes, keep rules in [src/world/expedition.js](src/world/expedition.js). Support both the [3D world](src/world/view.js) and [overhead view](src/world/atlas.js). Test a failed objective and resume from a save. Update [tests/player.js](tests/player.js) if a new action needs a playthrough strategy.
6. Run the checks in the README. For UI changes, include desktop and phone screenshots and try both keyboard and touch input.

Keep private data, credentials, scans of NCERT pages and unlicensed assets out of pull requests. Include the maker, source and license of new third-party content. By contributing, you agree to license your contribution under the repository’s MIT terms.
