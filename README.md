# 🎬🎮📺 Emoji Game

Guess the movie, TV show or video game hidden behind a sequence of emojis.

**[Play the game](https://david-sauvage.github.io/emoji-game/)**

- About 200 riddles, playable in any order, in French or English
- Titles accepted in several languages, small typos allowed
- Optional hints, and the answer if you give up
- No account: progress is stored in your browser

Built with React, TypeScript and Vite. There is no backend.

## Run it locally

Requires Node.js 22.12 or later.

```sh
npm install
npm run dev
```

| Command | Purpose |
| --- | --- |
| `npm test` | Run the tests |
| `npm run build` | Type-check and build into `dist/` |
| `npm run preview` | Serve the build locally |

Every push to `main` is tested, then deployed to GitHub Pages.

## Suggest a riddle

> ⚠️ Spoilers: existing issues, pull requests and `riddles.json` show the answers.

### With an issue

No code needed: [open an issue](https://github.com/david-sauvage/emoji-game/issues/new) with the emojis, the title of the work, its type (movie, TV show or video game) and the name to credit as author.

### With a pull request

1. Fork the repository and add your riddle at the end of [`src/data/riddles.json`](src/data/riddles.json):

   ```json
   {
     "id": 204,
     "title": ["Original title", "Titre français"],
     "emojis": "🐟🔍🌊",
     "author": "Your name",
     "type": "Movie",
     "wikidata": "Q12345"
   }
   ```

   - `id`: the highest existing `id` + 1
   - `title`: the original title first, then its translations and common variants
   - `emojis`: no spaces
   - `type`: `Movie`, `TvShow` or `Game`
   - `wikidata`: the item of the work itself on [Wikidata](https://www.wikidata.org) (the film, not the book it is based on)

2. Run `node scripts/fetch-hints.mjs` to fill in the hints (`year`, and `directors` for movies), then check the values.
3. Run `npm test` and `npm run build`, then open the pull request.

Each work can appear only once. The optional fields (`alsoAccepted`, `saga`) and the detailed rules are in [AGENTS.md](AGENTS.md), and the project's vocabulary is in [CONTEXT.md](CONTEXT.md).
