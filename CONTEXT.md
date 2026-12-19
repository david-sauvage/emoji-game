# Emoji Game

A game where you guess a work (movie, TV show, video game) from a sequence of emojis. Every riddle can be played freely, in any order.

Each term below gives the French word used in the interface and in commits.

## Language

### Content

**Riddle** (_énigme_):
A work to guess, shown as a sequence of emojis, with its type, its author and its accepted answers.
_Avoid_: question, puzzle, quiz

**Riddle id** (_identifiant d'énigme_):
The fixed number of a riddle, assigned once and never reused; it does not depend on the riddle's position in the list and reveals nothing of the answer.
_Avoid_: index, slug

**Accepted answers** (_réponses acceptées_):
The set of titles that solve a riddle (original title, translations, common variants), plus the short forms and spellings that solve it without ever being displayed ("Blanche-Neige" for "Blanche-Neige et les sept nains").
_Avoid_: titles, aliases, solutions

**Original title** (_titre original_):
The first accepted answer; the title under which the work was first released.
_Avoid_: main title, English title

**Type** (_type_):
The category of the work: Movie, TV show or Video game. Always visible to the player. A movie riddle whose answer is a whole saga rather than one film is shown as a "Movie saga" (_saga_), but still counts as a movie.
_Avoid_: category, genre

**Author** (_auteur_):
The person or people who wrote the riddle (not the author of the work).
_Avoid_: creator, director

### Game

**Featured riddle** (_énigme à la une_):
The riddle shown large at the top of the page, with its guess field: the one in the URL, or else the first unsolved riddle in grid order.
_Avoid_: current riddle, riddle of the day

**Grid** (_grille_):
The unsolved riddles, below the featured riddle, from which the player picks another one to try. Solved and given-up riddles are listed under it.
_Avoid_: list, catalog, home

**Guess** (_proposition_):
A title typed freely by the player to try to solve a riddle; it is correct if it matches an accepted answer, small typos allowed.
_Avoid_: answer, attempt, try

**Solved riddle** (_énigme résolue_):
A riddle for which the player made a correct guess.
_Avoid_: found, finished

**Hint** (_indice_):
A fact about the work, shown only when the player asks for it, from the vaguest to the most telling: the year it came out, then for a movie its director. Seeing hints does not change the status.
_Avoid_: clue, help

**Given-up riddle** (_énigme abandonnée_):
A riddle whose answer the player asked to see, after confirming. Giving up is final: the riddle can no longer be solved.
_Avoid_: revealed, skipped, failed

**Status** (_statut_):
The state of a riddle for the player: unsolved, solved or given up. There is no other state; the answer of an unsolved riddle is never shown.
_Avoid_: found, finished, revealed

**Progress** (_progression_):
The riddles the player has solved or given up, kept on their device. Solved riddles are summed up by an overall counter and a counter per type; given-up riddles only by the count of their list.
_Avoid_: score, save
