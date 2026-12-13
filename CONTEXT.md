# Emoji Game

Jeu où l'on devine une œuvre (film, série TV, jeu vidéo) à partir d'une suite d'emojis. Toutes les énigmes sont jouables librement.

## Language

### Contenu

**Énigme** (Riddle):
Une œuvre à deviner, représentée par une suite d'emojis, avec son type, son auteur et ses réponses acceptées.
_Avoid_: question, puzzle, quiz

**Identifiant d'énigme**:
Numéro fixe d'une énigme, attribué une fois pour toutes et jamais réutilisé ; il ne dépend pas de sa position dans la liste et ne révèle rien de la réponse.
_Avoid_: index, slug

**Réponses acceptées**:
L'ensemble des titres qui valident une énigme (titre original, traductions, variantes courantes).
_Avoid_: titres, alias, solutions

**Titre original**:
La première réponse acceptée ; le titre sous lequel l'œuvre est sortie à l'origine.
_Avoid_: titre principal, titre anglais

**Type**:
La catégorie de l'œuvre : Film, Série TV ou Jeu vidéo. Toujours visible du joueur.
_Avoid_: catégorie, genre

**Auteur**:
La ou les personnes qui ont composé l'énigme (pas l'auteur de l'œuvre).
_Avoid_: créateur, réalisateur

### Jeu

**Grille**:
La vue de toutes les énigmes, d'où le joueur choisit celle qu'il veut tenter.
_Avoid_: liste, catalogue, accueil

**Proposition**:
Un titre saisi librement par le joueur pour tenter de résoudre une énigme ; elle est correcte si elle correspond à une réponse acceptée, fautes de frappe légères tolérées.
_Avoid_: réponse, essai, guess

**Énigme résolue**:
Une énigme pour laquelle le joueur a fait une proposition correcte.
_Avoid_: trouvée, terminée

**Statut**:
L'état d'une énigme pour le joueur : non résolue ou résolue. Il n'existe aucun autre état ; la solution d'une énigme non résolue n'est jamais montrée.
_Avoid_: révélée, abandonnée

**Progression**:
L'ensemble des énigmes résolues par le joueur, conservé sur son appareil, résumé par un compteur global et par type.
_Avoid_: score, sauvegarde
