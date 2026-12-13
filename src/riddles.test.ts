import { describe, expect, it } from 'vitest';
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

  it('has no two riddles with the same original title', () => {
    const titles = riddles.map((r) => r.title[0].toLowerCase());
    expect(new Set(titles).size).toBe(titles.length);
  });
});
