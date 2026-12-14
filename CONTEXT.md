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
The set of titles that solve a riddle (original title, translations, common variants).
_Avoid_: titles, aliases, solutions

**Original title** (_titre original_):
The first accepted answer; the title under which the work was first released.
_Avoid_: main title, English title

**Type** (_type_):
The category of the work: Movie, TV show or Video game. Always visible to the player.
_Avoid_: category, genre

**Author** (_auteur_):
The person or people who wrote the riddle (not the author of the work).
_Avoid_: creator, director

### Game

**Grid** (_grille_):
The view of all riddles, from which the player picks the one to try.
_Avoid_: list, catalog, home

**Guess** (_proposition_):
A title typed freely by the player to try to solve a riddle; it is correct if it matches an accepted answer, small typos allowed.
_Avoid_: answer, attempt, try

**Solved riddle** (_énigme résolue_):
A riddle for which the player made a correct guess.
_Avoid_: found, finished

**Status** (_statut_):
The state of a riddle for the player: unsolved or solved. There is no other state; the answer of an unsolved riddle is never shown.
_Avoid_: revealed, given up

**Progress** (_progression_):
The set of riddles the player has solved, kept on their device, summed up by an overall counter and a counter per type.
_Avoid_: score, save
