# AGENTS.md

Web game (React + Vite, no backend), deployed to GitHub Pages on every push to `main`.

**Vocabulary**: [CONTEXT.md](CONTEXT.md) defines the domain terms (riddle, guess, status, progress…). Read it before touching the game or its data, and use those terms in code, UI and commits.

**Done** means: `npm run build` (which runs `tsc -b`) and `npm test` pass, and every visible change has been tried in the browser, in French and English, in light and dark themes.

## The answer stays secret

A riddle's answer appears only once the riddle is solved or given up: never before in the URL, the tab title, the DOM, an `aria-label`, a tooltip or the page metadata. That is why riddles have numbers rather than slugs. Hints follow the same rule: one enters the DOM only once the player has asked for it.

## Riddle data (`src/data/riddles.json`)

- **`id`**: a new riddle takes the highest existing `id` + 1. An `id` is permanent: players' progress is keyed on it and it appears in shared URLs. A removed riddle leaves its number unused.
- **`title`**: the original title first, then the translations and common variants accepted as a guess.
- **`alsoAccepted`** (optional): the other guesses that solve the riddle but are never displayed: the short form people use ("Blanche-Neige"), numbers as digits ("Ocean's 11"), a well-known abbreviation. Skip what `src/matching.ts` already tolerates (case, accents, leading article, small typos) and fragments too vague to identify the work ("Sex" for "Sex and the City").
- **`saga`** (optional, movies only): `true` when the answer names a whole saga ("Harry Potter") rather than one film, even a film that had sequels. The badge then reads "Saga"; the riddle still counts and filters as a movie.
- **`wikidata`**: the item of the work itself, checked on Wikidata (the right film among namesakes, the adaptation the emojis point to).
- **`year`** and, for movies only, **`directors`**: the hints. `node scripts/fetch-hints.mjs` fills them from Wikidata for riddles that lack them, then lists the cases to review by hand. For a franchise, they are those of its first work; for a movie, the directors credited as such (an animated feature's supervising director, not every sequence director).
- `src/riddles.test.ts` checks the shape of the data; it cannot tell whether a Wikidata item is the right one.

## Deliberate technical choices

- **Hash routes** (`#/r/47`) and `base: './'`: GitHub Pages has no server rules, and the site works whatever the repository name. Riddles are therefore not indexable, which is accepted.
- **`SITE_URL`**: set by the deploy workflow. `vite.config.ts` uses it for the canonical link, Open Graph, JSON-LD, `robots.txt` and `sitemap.xml`; local builds leave them out.
- **Emojis**: any displayed emoji text uses `var(--emoji-font)`, which includes the flag font loaded on Windows (otherwise 🇫🇷 shows as "FR").
- **Grid order**: specific to each player (seed in `localStorage`), and stable when riddles are added (`src/order.ts`).

## Accessibility (WCAG AA)

- Text colors at least 4.5:1 against `--bg` and `--surface`, field borders (`--field`) at least 3:1, in both themes. Measure the ratio before adding or changing a color.
- A riddle's emojis are its content: they stay readable by screen readers. Decorative emojis and arrows carry `aria-hidden`.
- Game messages go through the `role="status"` region that stays in the page.
- On every page or state change, focus moves somewhere useful: the guess field, the riddle's heading when it is already solved or given up, the found answer. On first opening `#/`, focus stays put, so no keyboard covers the page on a phone.

## Commits

In French. A subject in the infinitive describing the visible behavior ("Pouvoir passer une énigme sans l'avoir trouvée"), then a body explaining why and the edge cases.
