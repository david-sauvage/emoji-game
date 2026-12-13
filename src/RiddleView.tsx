import { useEffect, useState, type FormEvent } from 'react';
import type { Lang, Messages } from './i18n';
import { isCorrectGuess } from './matching';
import { originalTitle, wikipediaUrl, type Riddle } from './riddles';
import { gridHref, riddleHref } from './route';

interface Props {
  riddle: Riddle;
  solved: boolean;
  onSolve: (id: number) => void;
  nextId: number | null;
  lang: Lang;
  t: Messages;
}

export function RiddleView({ riddle, solved, onSolve, nextId, lang, t }: Props) {
  const [guess, setGuess] = useState('');
  const [wrongCount, setWrongCount] = useState(0);
  const [shaking, setShaking] = useState(false);
  // Celebrate only when solved during this visit, not when reopening a solved riddle.
  const [justSolved, setJustSolved] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!guess.trim()) return;
    if (isCorrectGuess(guess, riddle)) {
      setJustSolved(true);
      onSolve(riddle.id);
    } else {
      setWrongCount((n) => n + 1);
      setShaking(true);
    }
  };

  // Once solved, Enter moves on: to the next unsolved riddle, or back to the grid if none is left.
  useEffect(() => {
    if (!solved) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' || event.repeat) return;
      // A focused link or button already reacts to Enter on its own.
      if (event.target instanceof Element && event.target.closest('a, button')) return;
      event.preventDefault();
      location.hash = nextId ? riddleHref(nextId) : gridHref;
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [solved, nextId]);

  const otherTitles = riddle.title.slice(1).filter((title, i, all) => all.indexOf(title) === i);

  return (
    <main className="riddle">
      <a className="back" href={gridHref}>
        ← {t.back}
      </a>

      <div className="riddle-meta">
        <span className={`type type-${riddle.type}`}>{t.types[riddle.type]}</span>
      </div>

      <p className={`riddle-emojis${justSolved ? ' pop' : ''}`}>{riddle.emojis}</p>

      {solved ? (
        <section className={`answer${justSolved ? ' reveal' : ''}`} aria-live="polite">
          {justSolved && <p className="bravo">🎉 {t.right}</p>}
          <div className="answer-heading">
            <h1 className="answer-title">{originalTitle(riddle)}</h1>
            <a
              className="wiki"
              href={wikipediaUrl(riddle, lang)}
              target="_blank"
              rel="noreferrer"
              aria-label={t.wikipedia}
              title={t.wikipedia}
            >
              W
            </a>
          </div>
          {otherTitles.length > 0 && (
            <p className="answer-aka">
              {t.alsoKnownAs} : {otherTitles.join(' · ')}
            </p>
          )}
          <div className="actions">
            {nextId ? (
              <a className="button primary" href={riddleHref(nextId)}>
                {t.next} →
              </a>
            ) : (
              <p className="all-solved">{t.allSolved}</p>
            )}
            <a className="button" href={gridHref}>
              {t.back}
            </a>
          </div>
        </section>
      ) : (
        <form className="guess" onSubmit={submit}>
          <input
            className={shaking ? 'shake' : undefined}
            onAnimationEnd={() => setShaking(false)}
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
            placeholder={t.placeholder}
            aria-label={t.placeholder}
            autoFocus
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="go"
          />
          <button className="button primary" type="submit">
            {t.submit}
          </button>
          <p className="feedback" aria-live="polite">
            {wrongCount > 0 ? t.wrong : ' '}
          </p>
          {/* Leaves the riddle unsolved: it stays in the grid to come back to later. */}
          {nextId && (
            <a className="skip" href={riddleHref(nextId)}>
              {t.skip} →
            </a>
          )}
        </form>
      )}
    </main>
  );
}
