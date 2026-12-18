import { describe, expect, it } from 'vitest';
import { isCorrectGuess, matchesTitle, normalize } from './matching';
import { riddles, type Riddle } from './riddles';

const riddle = (originalTitle: string): Riddle => {
  const found = riddles.find((r) => r.title[0] === originalTitle);
  if (!found) throw new Error(`missing riddle ${originalTitle}`);
  return found;
};

describe('normalize', () => {
  it('ignores case, accents, punctuation and spaces', () => {
    expect(normalize('Le Trône de fer')).toBe('tronedefer');
    expect(normalize("Ocean's Eleven")).toBe(normalize('oceans eleven'));
    expect(normalize('E.T.')).toBe('et');
  });

  it('drops one leading article', () => {
    expect(normalize('The Matrix')).toBe('matrix');
    expect(normalize("L'Homme invisible")).toBe('hommeinvisible');
    expect(normalize('La La Land')).toBe('laland');
  });

  it('keeps a title made of a single article-like word', () => {
    expect(normalize('A')).toBe('a');
  });
});

describe('matchesTitle', () => {
  it('accepts exact titles written loosely', () => {
    expect(matchesTitle('le trone de fer', 'Le Trône de fer')).toBe(true);
    expect(matchesTitle('matrix', 'The Matrix')).toBe(true);
    expect(matchesTitle('et', 'E.T.')).toBe(true);
    expect(matchesTitle('Thelma and Louise', 'Thelma & Louise')).toBe(true);
  });

  it('tolerates no typo on short titles', () => {
    expect(matchesTitle('Up', 'Up')).toBe(true);
    expect(matchesTitle('Ip', 'Up')).toBe(false);
    expect(matchesTitle('Sae', 'Saw')).toBe(false);
  });

  it('tolerates one typo up to 8 letters', () => {
    expect(matchesTitle('Jumaji', 'Jumanji')).toBe(true);
    expect(matchesTitle('Dxetre', 'Dexter')).toBe(false);
    expect(matchesTitle('Dxeter', 'Dexter')).toBe(true); // swapped letters count once
  });

  it('tolerates two typos beyond 8 letters', () => {
    expect(matchesTitle('Interstelar', 'Interstellar')).toBe(true);
    expect(matchesTitle('Intrstelar', 'Interstellar')).toBe(true);
    expect(matchesTitle('Intrstlar', 'Interstellar')).toBe(false);
  });

  it('rejects empty or unrelated guesses', () => {
    expect(matchesTitle('', 'Titanic')).toBe(false);
    expect(matchesTitle('   ', 'Titanic')).toBe(false);
    expect(matchesTitle('Avatar', 'Titanic')).toBe(false);
  });
});

describe('isCorrectGuess', () => {
  it('accepts any accepted answer of the riddle', () => {
    const shining = riddle('The Shining');
    expect(isCorrectGuess('The Shining', shining)).toBe(true);
    expect(isCorrectGuess('shining', shining)).toBe(true);
    expect(isCorrectGuess('Titanic', shining)).toBe(false);

    const ponyo = riddle('Gake no ue no Ponyo');
    expect(isCorrectGuess('Ponyo', ponyo)).toBe(true);
    expect(isCorrectGuess('ponyo sur la falaise', ponyo)).toBe(true);
  });

  it('accepts French titles', () => {
    expect(isCorrectGuess('Le seigneur des anneaux', riddle('The Lord of the Rings'))).toBe(true);
    expect(isCorrectGuess('retour vers le futur', riddle('Back to the Future'))).toBe(true);
  });

  it('accepts the short form of a long title', () => {
    const snowWhite = riddle('Snow White and the Seven Dwarfs');
    expect(isCorrectGuess('blanche neige', snowWhite)).toBe(true);
    expect(isCorrectGuess('Blanche-Nege', snowWhite)).toBe(true);
    expect(isCorrectGuess('snow white', snowWhite)).toBe(true);
    expect(isCorrectGuess('blanche', snowWhite)).toBe(false);
    expect(isCorrectGuess('les sept nains', snowWhite)).toBe(false);
  });

  it('accepts numbers written as digits', () => {
    expect(isCorrectGuess("Ocean's 11", riddle("Ocean's Eleven"))).toBe(true);
    expect(isCorrectGuess('le 5eme element', riddle('The Fifth Element'))).toBe(true);
  });
});
