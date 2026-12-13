import type { Riddle } from './riddles';

/**
 * Small 32-bit string hash (FNV-1a), followed by a mixing step:
 * without it, close ids like "42:7" and "42:8" get close hashes and end up side by side.
 */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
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
    .sort((a, b) => a.key - b.key || a.r.id - b.r.id)
    .map(({ r }) => r);
}
