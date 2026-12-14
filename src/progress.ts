import { useCallback, useEffect, useState } from 'react';

const SOLVED_KEY = 'emoji-game.solved';
const GIVEN_UP_KEY = 'emoji-game.givenUp';
const HINTS_KEY = 'emoji-game.hints';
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

export type Status = 'unsolved' | 'solved' | 'givenUp';

function useIdSet(key: string) {
  const [ids, setIds] = useState<Set<number>>(() => {
    const stored = read<unknown[]>(key, []);
    return new Set(Array.isArray(stored) ? stored.filter((id): id is number => typeof id === 'number') : []);
  });

  useEffect(() => write(key, [...ids]), [key, ids]);

  const add = useCallback((id: number) => {
    setIds((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));
  }, []);

  return [ids, add] as const;
}

/**
 * The player's progress, kept on the device: solved and given-up riddles.
 * A riddle has one status only, and leaving it is final: no guess can solve a given-up riddle, a solved one cannot be given up.
 * Unknown ids (removed riddles) are simply ignored by callers.
 */
export function useProgress() {
  const [solved, addSolved] = useIdSet(SOLVED_KEY);
  const [givenUp, addGivenUp] = useIdSet(GIVEN_UP_KEY);

  const statusOf = useCallback(
    (id: number): Status => (solved.has(id) ? 'solved' : givenUp.has(id) ? 'givenUp' : 'unsolved'),
    [solved, givenUp],
  );
  const markSolved = useCallback((id: number) => !givenUp.has(id) && addSolved(id), [givenUp, addSolved]);
  const markGivenUp = useCallback((id: number) => !solved.has(id) && addGivenUp(id), [solved, addGivenUp]);

  return { solved, givenUp, statusOf, markSolved, markGivenUp };
}

/** How many hints the player has seen, per riddle id, so they stay shown between visits. */
export function useHintsSeen() {
  const [seen, setSeen] = useState<Record<string, number>>(() => {
    const stored = read<unknown>(HINTS_KEY, {});
    return stored && typeof stored === 'object' && !Array.isArray(stored) ? (stored as Record<string, number>) : {};
  });

  useEffect(() => write(HINTS_KEY, seen), [seen]);

  const hintsSeen = useCallback((id: number) => {
    const n = seen[id];
    return typeof n === 'number' && n > 0 ? Math.floor(n) : 0;
  }, [seen]);
  const showHint = useCallback((id: number) => {
    setSeen((prev) => ({ ...prev, [id]: (typeof prev[id] === 'number' ? prev[id] : 0) + 1 }));
  }, []);

  return { hintsSeen, showHint };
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
