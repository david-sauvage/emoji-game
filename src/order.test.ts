import { describe, expect, it } from 'vitest';
import { shuffledOrder } from './order';
import { riddles } from './riddles';

const ids = (list: { id: string }[]) => list.map((r) => r.id);

describe('shuffledOrder', () => {
  it('is stable for the same seed and differs between seeds', () => {
    expect(ids(shuffledOrder(riddles, 42))).toEqual(ids(shuffledOrder(riddles, 42)));
    expect(ids(shuffledOrder(riddles, 42))).not.toEqual(ids(shuffledOrder(riddles, 7)));
  });

  it('keeps the relative order of existing riddles when one is added', () => {
    const before = ids(shuffledOrder(riddles.slice(1), 42));
    const after = ids(shuffledOrder(riddles, 42)).filter((id) => id !== riddles[0].id);
    expect(after).toEqual(before);
  });
});
