# Contribute to Itihaas

A good correction starts with the official book. Find the class, part, chapter and page in the [chapter guide](docs/curriculum.md). Open an issue or a pull request with a short explanation and a link. For disputed interpretations, say who is making the claim and what the evidence can establish.

## Editing an expedition

1. Edit the matching block in [src/stories.js](src/stories.js). Keep the book code and unit number stable because browsers use them as save identifiers.
2. Use original summaries in book order. Each row provides an item, the original prompt, a journal passage and a bonus clue. Put a date followed by `~` before each clue in a timeline. Confirm the dates are strictly increasing.
3. Give every question one defensible answer. Avoid clues that ask players to guess what a historical person would have thought. Avoid attributing invented speech to real people.
4. Check the source mapping in [src/sources.js](src/sources.js) and the illustration in `public/scenes/`. Artwork is an interpretation. Use primary evidence and the official text to check factual claims.
5. Match the entry in [src/quests.js](src/quests.js) with its landscape, two playable activities, final decision, explanation and outcome. Check [src/films.js](src/films.js) and the [film guide](docs/films.md) before changing a voiced line. Keep the same chapter number for the film and both paintings.
6. Run the checks in the README. For UI changes, include a desktop and phone screenshot and try keyboard navigation.

Keep private data, credentials, scans of NCERT pages and unlicensed assets out of pull requests. Include the maker, source and license of new third-party content. By contributing, you agree to license your contribution under the repository’s MIT terms.
