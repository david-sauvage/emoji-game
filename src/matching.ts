import type { Riddle } from './riddles';

const LEADING_ARTICLES = new Set(['the', 'a', 'an', 'le', 'la', 'les', 'l', 'un', 'une']);

/**
 * Reduces a title to the letters and digits that matter:
 * no case, accents, punctuation or spaces, and no leading article.
 * "L'Homme invisible" -> "hommeinvisible", "E.T." -> "et".
 */
export function normalize(text: string): string {
  const words = text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  if (words.length > 1 && LEADING_ARTICLES.has(words[0])) words.shift();
  return words.join('');
}

/** Typos tolerated, by length of the normalized title. */
export function allowedTypos(length: number): number {
  if (length <= 4) return 0;
  if (length <= 8) return 1;
  return 2;
}

/** Edit distance where swapping two adjacent letters counts as one typo. */
export function typoDistance(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

export function matchesTitle(guess: string, title: string): boolean {
  const g = normalize(guess);
  const t = normalize(title);
  if (!g || !t) return false;
  return typoDistance(g, t) <= allowedTypos(t.length);
}

/** A guess is correct if it matches any accepted answer of the riddle, short forms included. */
export function isCorrectGuess(guess: string, riddle: Riddle): boolean {
  return [...riddle.title, ...(riddle.alsoAccepted ?? [])].some((title) => matchesTitle(guess, title));
}
