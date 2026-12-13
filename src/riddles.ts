import data from './data/riddles.json';

export const RIDDLE_TYPES = ['Movie', 'TvShow', 'Game'] as const;
export type RiddleType = (typeof RIDDLE_TYPES)[number];

export interface Riddle {
  /** Fixed number: never changes or gets reused. Progress is keyed on it, and it shows in the URL, so it must reveal nothing of the answer. */
  id: number;
  /** Accepted answers; the first one is the original title. */
  title: string[];
  emojis: string;
  author: string;
  type: RiddleType;
  /** Wikidata item of the work (e.g. "Q13417189"), used to link to its Wikipedia article in any language. */
  wikidata: string;
}

// JSON imports are typed loosely; riddles.test.ts checks the data matches this shape.
export const riddles = data as Riddle[];

export const originalTitle = (riddle: Riddle) => riddle.title[0];

/** Wikidata redirects to the work's Wikipedia article in the given language. */
export const wikipediaUrl = (riddle: Riddle, lang: string) =>
  `https://www.wikidata.org/wiki/Special:GoToLinkedPage/${lang}wiki/${riddle.wikidata}`;
