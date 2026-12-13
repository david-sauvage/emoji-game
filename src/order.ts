import type { Riddle } from './riddles';

/** Small 32-bit string hash (FNV-1a). */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/**
 * Shuffles riddles in an order fixed by the player's seed.
 * Each riddle's place depends only on its own id, so adding a riddle
 * slots it in without reshuffling the others.
 */
export function shuffledOrder(riddles: Riddle[], seed: number): Riddle[] {
  return [...riddles]
    .map((r) => ({ r, key: hash(`${seed}:${r.id}`) }))
    .sort((a, b) => a.key - b.key || a.r.id.localeCompare(b.r.id))
    .map(({ r }) => r);
}
