import { describe, expect, it } from 'vitest';
import { isCorrectGuess, normalize } from './matching';
import { RIDDLE_TYPES, riddles } from './riddles';

describe('riddles data', () => {
  it('has unique ids that are positive whole numbers', () => {
    const ids = riddles.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(Number.isInteger(id) && id > 0, String(id)).toBe(true);
  });

  it('gives every riddle a valid type, an author, emojis and an original title', () => {
    for (const r of riddles) {
      expect(RIDDLE_TYPES, String(r.id)).toContain(r.type);
      expect(r.author.trim(), String(r.id)).not.toBe('');
      expect(r.emojis.trim(), String(r.id)).not.toBe('');
      expect(r.emojis, String(r.id)).not.toMatch(/\s/);
      expect(r.title.length, String(r.id)).toBeGreaterThan(0);
      for (const t of r.title) expect(t.trim(), String(r.id)).not.toBe('');
    }
  });

  it('gives short forms that are not titles already, and solve no other riddle', () => {
    for (const r of riddles) {
      for (const form of r.alsoAccepted ?? []) {
        expect(normalize(form), String(r.id)).not.toBe('');
        expect(r.title.map(normalize), `${r.id}: ${form}`).not.toContain(normalize(form));
        const solved = riddles.filter((other) => isCorrectGuess(form, other)).map((other) => other.id);
        expect(solved, form).toEqual([r.id]);
      }
    }
  });

  it('links every riddle to its own Wikidata item', () => {
    for (const r of riddles) expect(r.wikidata, String(r.id)).toMatch(/^Q[1-9]\d*$/);
    const items = riddles.map((r) => r.wikidata);
    expect(new Set(items).size).toBe(items.length);
  });

  it('gives every riddle a year, and movies alone their directors', () => {
    const nextYear = new Date().getFullYear() + 1;
    for (const r of riddles) {
      expect(Number.isInteger(r.year) && r.year >= 1880 && r.year <= nextYear, `${r.id}: ${r.year}`).toBe(true);
      if (r.type === 'Movie') {
        expect(r.directors?.length, String(r.id)).toBeGreaterThan(0);
        for (const name of r.directors ?? []) expect(name, String(r.id)).toMatch(/^\S(.*\S)?$/);
        for (const name of r.directors ?? []) expect(name, String(r.id)).not.toMatch(/^Q\d+$/);
      } else {
        expect(r.directors, String(r.id)).toBeUndefined();
      }
    }
  });

  it('marks only movies as sagas', () => {
    for (const r of riddles) {
      if ('saga' in r) expect([r.type, r.saga], String(r.id)).toEqual(['Movie', true]);
    }
  });

  it('has no two riddles with the same original title', () => {
    const titles = riddles.map((r) => r.title[0].toLowerCase());
    expect(new Set(titles).size).toBe(titles.length);
  });
});
