import { useEffect, useState } from 'react';
import type { Riddle, RiddleType } from './riddles';

export type Lang = 'fr' | 'en';

const LANG_KEY = 'emoji-game.lang';

const fr = {
  appTitle: 'Emoji Game',
  pageTitle: 'Emoji Game : devine le film, la série TV ou le jeu vidéo en emojis',
  riddlePageTitle: (id: number) => `Énigme n°${id} · Emoji Game`,
  riddleHeading: (id: number) => `Énigme n°${id}`,
  typeFilter: 'Type',
  visibleCount: (n: number) => (n > 1 ? `${n} énigmes à trouver` : `${n} énigme à trouver`),
  newTab: 'nouvel onglet',
  tagline: 'Devine le film, la série TV ou le jeu vidéo caché derrière les emojis.',
  solvedCount: (n: number, total: number) => `${n} / ${total} résolues`,
  types: { Movie: 'Film', TvShow: 'Série TV', Game: 'Jeu vidéo' } as Record<RiddleType, string>,
  saga: 'Saga',
  typesPlural: { Movie: 'Films', TvShow: 'Séries TV', Game: 'Jeux' } as Record<RiddleType, string>,
  allTypes: 'Tout',
  chooseAnother: 'Ou choisis-en une autre',
  solvedList: (n: number) => `Résolues (${n})`,
  givenUpList: (n: number) => `Abandonnées (${n})`,
  anotherRiddle: 'Une autre énigme',
  placeholder: 'Ta proposition…',
  submit: 'Valider',
  wrong: "Ce n'est pas ça, essaie encore !",
  right: 'Bravo !',
  answerWas: 'La réponse était…',
  giveUp: 'Voir la réponse',
  giveUpConfirm: 'Sûr ?',
  reveal: 'Révéler',
  cancel: 'Annuler',
  hint: 'Indice',
  hintYear: ({ type, saga }: Riddle, year: number) => (type === 'TvShow' || saga ? `Débute en ${year}` : `Sorti en ${year}`),
  hintDirectors: ({ saga }: Riddle, names: string[]) =>
    `${saga ? 'Premier film réalisé' : 'Réalisé'} par ${new Intl.ListFormat('fr', { type: 'conjunction' }).format(names)}`,
  alsoKnownAs: 'Aussi connu sous',
  wikipedia: 'Voir sur Wikipédia',
  next: 'Suivante',
  skip: 'Passer',
  share: 'Partager',
  copied: 'Lien copié',
  shareText: ({ type, saga, emojis }: Riddle) =>
    `${emojis} Tu devines ${saga ? 'la saga' : { Movie: 'le film', TvShow: 'la série TV', Game: 'le jeu vidéo' }[type]} ?`,
  copyManually: "Copie ce texte pour partager l'énigme :",
  allSolved: 'Plus aucune énigme à trouver ici. Bravo !',
  noneLeft: 'Plus aucune énigme à trouver ici.',
  switchLang: 'English',
  notFound: "Cette énigme n'existe pas.",
  contribute: 'Proposer une énigme',
  flagCredits: 'Drapeaux sous Windows :',
};

const en: typeof fr = {
  appTitle: 'Emoji Game',
  pageTitle: 'Emoji Game: guess the movie, TV show or video game in emojis',
  riddlePageTitle: (id) => `Riddle #${id} · Emoji Game`,
  riddleHeading: (id) => `Riddle #${id}`,
  typeFilter: 'Type',
  visibleCount: (n) => (n === 1 ? '1 riddle to find' : `${n} riddles to find`),
  newTab: 'new tab',
  tagline: 'Guess the movie, TV show or video game hidden behind the emojis.',
  solvedCount: (n, total) => `${n} / ${total} solved`,
  types: { Movie: 'Movie', TvShow: 'TV show', Game: 'Video game' },
  saga: 'Movie saga',
  typesPlural: { Movie: 'Movies', TvShow: 'TV shows', Game: 'Games' },
  allTypes: 'All',
  chooseAnother: 'Or pick another one',
  solvedList: (n) => `Solved (${n})`,
  givenUpList: (n) => `Given up (${n})`,
  anotherRiddle: 'Another riddle',
  placeholder: 'Your guess…',
  submit: 'Check',
  wrong: 'Not quite, try again!',
  right: 'Well done!',
  answerWas: 'The answer was…',
  giveUp: 'Show answer',
  giveUpConfirm: 'Sure?',
  reveal: 'Reveal',
  cancel: 'Cancel',
  hint: 'Hint',
  hintYear: ({ type, saga }, year) => (type === 'TvShow' || saga ? `Started in ${year}` : `Released in ${year}`),
  hintDirectors: ({ saga }, names) =>
    `${saga ? 'First film directed' : 'Directed'} by ${new Intl.ListFormat('en', { type: 'conjunction' }).format(names)}`,
  alsoKnownAs: 'Also known as',
  wikipedia: 'View on Wikipedia',
  next: 'Next',
  skip: 'Skip',
  share: 'Share',
  copied: 'Link copied',
  shareText: ({ type, saga, emojis }) =>
    `${emojis} Can you guess the ${saga ? 'movie saga' : { Movie: 'movie', TvShow: 'TV show', Game: 'video game' }[type]}?`,
  copyManually: 'Copy this text to share the riddle:',
  allSolved: 'No riddle left to find here. Well done!',
  noneLeft: 'No riddle left to find here.',
  switchLang: 'Français',
  notFound: 'This riddle does not exist.',
  contribute: 'Suggest a riddle',
  flagCredits: 'Flags on Windows:',
};

export type Messages = typeof fr;

const messages: Record<Lang, Messages> = { fr, en };

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'fr' || saved === 'en') return saved;
  } catch {
    // ignore
  }
  return navigator.language.toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

export function useLang() {
  const [lang, setLang] = useState<Lang>(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  const toggleLang = () => setLang((l) => (l === 'fr' ? 'en' : 'fr'));
  return { lang, t: messages[lang], toggleLang };
}
