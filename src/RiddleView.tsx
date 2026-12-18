import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Lang, Messages } from './i18n';
import { isCorrectGuess } from './matching';
import type { Status } from './progress';
import { hintsOf, originalTitle, wikipediaUrl, type Hint, type Riddle } from './riddles';
import { gridHref, riddleHref } from './route';

interface Props {
  riddle: Riddle;
  status: Status;
  onSolve: (id: number) => void;
  onGiveUp: (id: number) => void;
  hintsSeen: number;
  onHint: (id: number) => void;
  nextId: number | null;
  lang: Lang;
  t: Messages;
}

export function RiddleView({ riddle, status, onSolve, onGiveUp, hintsSeen, onHint, nextId, lang, t }: Props) {
  const [guess, setGuess] = useState('');
  const [wrongCount, setWrongCount] = useState(0);
  const [shaking, setShaking] = useState(false);
  // Last thing to announce while playing; the count makes the same message announced again.
  const [lastEvent, setLastEvent] = useState<{ kind: 'wrong' | 'hint'; count: number } | null>(null);
  const announce = (kind: 'wrong' | 'hint') => setLastEvent((e) => ({ kind, count: (e?.count ?? 0) + 1 }));
  // How the riddle ended during this visit: celebrate or announce only then, not when reopening it.
  const [endedHere, setEndedHere] = useState<Status | null>(null);
  const justSolved = endedHere === 'solved';
  // Giving up is final, so it takes a second click on a button that only appears after the first one.
  const [confirming, setConfirming] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const answerRef = useRef<HTMLHeadingElement>(null);
  const giveUpRef = useRef<HTMLButtonElement>(null);
  const revealRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const done = status !== 'unsolved';

  // The link that led here is gone: without a guess field to focus, focus the heading so the page is announced.
  useEffect(() => {
    if (done) headingRef.current?.focus();
    // Only on arrival: solving or giving up moves focus to the answer instead.
  }, []);

  // The guess field disappears once the riddle ends: focus the answer, which screen readers then read out.
  useEffect(() => {
    if (endedHere) answerRef.current?.focus();
  }, [endedHere]);

  // The button just clicked gives way to the other one: focus follows, so the keyboard never falls back to the page.
  const wasConfirming = useRef(confirming);
  useEffect(() => {
    if (wasConfirming.current === confirming) return;
    wasConfirming.current = confirming;
    (confirming ? revealRef : giveUpRef).current?.focus();
  }, [confirming]);

  const hints = hintsOf(riddle);
  const shownHints = hints.slice(0, hintsSeen);
  const hintText = (hint: Hint) =>
    hint.kind === 'year' ? t.hintYear(riddle, hint.year) : t.hintDirectors(riddle, hint.names);

  // Back to the guess field: the hint is read out by the status region, and the player can try again right away.
  const showHint = () => {
    onHint(riddle.id);
    announce('hint');
    inputRef.current?.focus();
  };

  const giveUp = () => {
    setEndedHere('givenUp');
    onGiveUp(riddle.id);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!guess.trim()) return;
    if (isCorrectGuess(guess, riddle)) {
      setEndedHere('solved');
      onSolve(riddle.id);
    } else {
      setWrongCount((n) => n + 1);
      announce('wrong');
      setShaking(true);
    }
  };

  // Once solved or given up, Enter moves on: to the next unsolved riddle, or back to the grid if none is left.
  useEffect(() => {
    if (!done) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' || event.repeat) return;
      // A focused link or button already reacts to Enter on its own.
      if (event.target instanceof Element && event.target.closest('a, button')) return;
      event.preventDefault();
      location.hash = nextId ? riddleHref(nextId) : gridHref;
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [done, nextId]);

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
          {riddle.saga ? t.saga : t.types[riddle.type]}
        </span>
      </div>

      <p id="riddle-emojis" className={`riddle-emojis${justSolved ? ' pop' : ''}`}>
        {riddle.emojis}
      </p>

      {!done && shownHints.length > 0 && (
        <ul className="hints">
          {shownHints.map((hint) => (
            <li key={hint.kind}>{hintText(hint)}</li>
          ))}
        </ul>
      )}

      {/* One status region that stays in the page, so every message is announced, even the same one twice. */}
      <p className="sr-only" role="status">
        <span key={endedHere ?? lastEvent?.count ?? 0}>
          {justSolved
            ? t.right
            : endedHere === 'givenUp'
              ? t.answerWas
              : lastEvent?.kind === 'wrong'
                ? t.wrong
                : lastEvent?.kind === 'hint' && shownHints.length > 0
                  ? hintText(shownHints[shownHints.length - 1])
                  : ''}
        </span>
      </p>

      {done ? (
        <section className={`answer${status === 'givenUp' ? ' given-up' : ''}${endedHere ? ' reveal' : ''}`}>
          {justSolved && (
            <p className="bravo">
              <span aria-hidden>🎉 </span>
              {t.right}
            </p>
          )}
          {status === 'givenUp' && <p className="answer-was">{t.answerWas}</p>}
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
              <p className="all-solved">{status === 'solved' ? t.allSolved : t.noneLeft}</p>
            )}
            <a className="button" href={gridHref}>
              {t.back}
            </a>
          </div>
        </section>
      ) : (
        <form className="guess" onSubmit={submit}>
          <input
            ref={inputRef}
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
          <div className="side-actions">
            {hintsSeen < hints.length && (
              <button className="link-button" type="button" onClick={showHint}>
                {t.hint}
              </button>
            )}
            {confirming ? (
              <span
                className="confirm"
                onKeyDown={(event) => {
                  if (event.key === 'Escape') setConfirming(false);
                }}
              >
                {t.giveUpConfirm}
                <button className="link-button strong" type="button" ref={revealRef} onClick={giveUp}>
                  {t.reveal}
                </button>
                <button className="link-button" type="button" onClick={() => setConfirming(false)}>
                  {t.cancel}
                </button>
              </span>
            ) : (
              <button className="link-button" type="button" ref={giveUpRef} onClick={() => setConfirming(true)}>
                {t.giveUp}
              </button>
            )}
            {/* Leaves the riddle unsolved: it stays in the grid to come back to later. */}
            {nextId && (
              <a className="link-button" href={riddleHref(nextId)}>
                {t.skip}
                <span aria-hidden>{"\u00a0"}→</span>
              </a>
            )}
          </div>
        </form>
      )}
    </main>
  );
}
