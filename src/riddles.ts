import data from './data/riddles.json';

export const RIDDLE_TYPES = ['Movie', 'TvShow', 'Game'] as const;
export type RiddleType = (typeof RIDDLE_TYPES)[number];

export interface Riddle {
  /** Fixed number: never changes or gets reused. Progress is keyed on it, and it shows in the URL, so it must reveal nothing of the answer. */
  id: number;
  /** Accepted answers; the first one is the original title. */
  title: string[];
  /** Short forms and spellings that also solve the riddle, but are never displayed (e.g. "Blanche-Neige"). */
  alsoAccepted?: string[];
  emojis: string;
  author: string;
  type: RiddleType;
  /** Movies only: the answer is a whole saga (e.g. "Harry Potter"), not one of its films. It still counts as a movie. */
  saga?: true;
  /** Wikidata item of the work (e.g. "Q13417189"), used to link to its Wikipedia article in any language. */
  wikidata: string;
  /** Hint: year the work came out (a TV show's first season, a franchise's first work). */
  year: number;
  /** Hint, movies only: the director or directors as credited, by their usual name. */
  directors?: string[];
}

export type Hint = { kind: 'year'; year: number } | { kind: 'directors'; names: string[] };

/** The hints of a riddle, from the vaguest to the most telling. */
export function hintsOf(riddle: Riddle): Hint[] {
  const hints: Hint[] = [{ kind: 'year', year: riddle.year }];
  if (riddle.directors?.length) hints.push({ kind: 'directors', names: riddle.directors });
  return hints;
}

// JSON imports are typed loosely; riddles.test.ts checks the data matches this shape.
export const riddles = data as Riddle[];

export const originalTitle = (riddle: Riddle) => riddle.title[0];

/** Wikidata redirects to the work's Wikipedia article in the given language. */
export const wikipediaUrl = (riddle: Riddle, lang: string) =>
  `https://www.wikidata.org/wiki/Special:GoToLinkedPage/${lang}wiki/${riddle.wikidata}`;
