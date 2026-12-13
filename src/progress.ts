import { useCallback, useEffect, useState } from 'react';

const SOLVED_KEY = 'emoji-game.solved';
const SEED_KEY = 'emoji-game.seed';

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode or full storage: the game still works for this visit.
  }
}

/** Ids of solved riddles, kept on the device. Unknown ids (removed riddles) are simply ignored by callers. */
export function useSolved() {
  const [solved, setSolved] = useState<Set<string>>(() => new Set(read<string[]>(SOLVED_KEY, [])));

  useEffect(() => write(SOLVED_KEY, [...solved]), [solved]);

  const markSolved = useCallback((id: string) => {
    setSolved((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));
  }, []);

  return { solved, markSolved };
}

/** A per-player random seed, created once, so the grid keeps the same order between visits. */
export function getSeed(): number {
  let seed = read<number | null>(SEED_KEY, null);
  if (typeof seed !== 'number') {
    seed = Math.floor(Math.random() * 2 ** 31);
    write(SEED_KEY, seed);
  }
  return seed;
}
