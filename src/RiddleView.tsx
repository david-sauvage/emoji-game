import { useEffect, useRef, useState, type FormEvent } from 'react';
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
  const headingRef = useRef<HTMLHeadingElement>(null);
  const answerRef = useRef<HTMLHeadingElement>(null);

  // The link that led here is gone: without a guess field to focus, focus the heading so the page is announced.
  useEffect(() => {
    if (solved) headingRef.current?.focus();
    // Only on arrival: solving moves focus to the answer instead.
  }, []);

  // The guess field disappears once solved: focus the answer, which screen readers then read out.
  useEffect(() => {
    if (justSolved) answerRef.current?.focus();
  }, [justSolved]);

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
        <span aria-hidden>← </span>
        {t.back}
      </a>

      <h1 className="sr-only" ref={headingRef} tabIndex={-1}>
        {t.riddleHeading(riddle.id)}
      </h1>

      <div className="riddle-meta">
        <span id="riddle-type" className={`type type-${riddle.type}`}>
          {t.types[riddle.type]}
        </span>
      </div>

      <p id="riddle-emojis" className={`riddle-emojis${justSolved ? ' pop' : ''}`}>
        {riddle.emojis}
      </p>

      {/* One status region that stays in the page, so every message is announced, even the same one twice. */}
      <p className="sr-only" role="status">
        <span key={justSolved ? 'solved' : wrongCount}>{justSolved ? t.right : wrongCount > 0 ? t.wrong : ''}</span>
      </p>

      {solved ? (
        <section className={`answer${justSolved ? ' reveal' : ''}`}>
          {justSolved && (
            <p className="bravo">
              <span aria-hidden>🎉 </span>
              {t.right}
            </p>
          )}
          <div className="answer-heading">
            <h2 className="answer-title" ref={answerRef} tabIndex={-1}>
              {originalTitle(riddle)}
            </h2>
            <a
              className="wiki"
              href={wikipediaUrl(riddle, lang)}
              target="_blank"
              rel="noreferrer"
              aria-label={`${t.wikipedia} (${t.newTab})`}
              title={t.wikipedia}
            >
              <span aria-hidden>W</span>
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
                {t.next}
                <span aria-hidden>{"\u00a0"}→</span>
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
            aria-describedby="riddle-type riddle-emojis"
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
          <p className="feedback">
            {wrongCount > 0 ? t.wrong : ' '}
          </p>
          {/* Leaves the riddle unsolved: it stays in the grid to come back to later. */}
          {nextId && (
            <a className="skip" href={riddleHref(nextId)}>
              {t.skip}
              <span aria-hidden>{"\u00a0"}→</span>
            </a>
          )}
        </form>
      )}
    </main>
  );
}
