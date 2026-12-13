import data from './data/riddles.json';

export const RIDDLE_TYPES = ['Movie', 'TvShow', 'Game'] as const;
export type RiddleType = (typeof RIDDLE_TYPES)[number];

export interface Riddle {
  /** Fixed identifier: never changes, even if the title is corrected. Progress is keyed on it. */
  id: string;
  /** Accepted answers; the first one is the original title. */
  title: string[];
  emojis: string;
  author: string;
  type: RiddleType;
}

// JSON imports are typed loosely; riddles.test.ts checks the data matches this shape.
export const riddles = data as Riddle[];

export const originalTitle = (riddle: Riddle) => riddle.title[0];
