import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Lang, Messages } from './i18n';
import { isCorrectGuess } from './matching';
import type { Status } from './progress';
import { hintsOf, originalTitle, wikipediaUrl, type Hint, type Riddle } from './riddles';
import { homeHref, riddleHref, riddleUrl } from './route';
import { shareRiddle } from './share';

interface Props {
  riddle: Riddle;
  status: Status;
  onSolve: (id: number) => void;
  onGiveUp: (id: number) => void;
  hintsSeen: number;
  onHint: (id: number) => void;
  /** Next unsolved riddle within the selected type, if any is left. */
  nextId: number | null;
  /** Whether every riddle, whatever its type, is solved or given up. */
  allDone: boolean;
  lang: Lang;
  t: Messages;
}

export function RiddleView({ riddle, status, onSolve, onGiveUp, hintsSeen, onHint, nextId, allDone, lang, t }: Props) {
  const [guess, setGuess] = useState('');
  const [wrongCount, setWrongCount] = useState(0);
  const [shaking, setShaking] = useState(false);
  // Last thing to announce while playing; the count makes the same message announced again.
  const [lastEvent, setLastEvent] = useState<{ kind: 'wrong' | 'hint' | 'copied'; count: number } | null>(null);
  const announce = (kind: 'wrong' | 'hint' | 'copied') => setLastEvent((e) => ({ kind, count: (e?.count ?? 0) + 1 }));
  // The share button briefly says that the link was copied.
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2500);
    return () => clearTimeout(timer);
  }, [copied]);
  // How the riddle ended during this visit: celebrate or announce only then, not when reopening it.
  const [endedHere, setEndedHere] = useState<Status | null>(null);
  const justSolved = endedHere === 'solved';
  // Giving up is final, so it takes a second click on a button that only appears after the first one.
  const [confirming, setConfirming] = useState(false);
  const answerRef = useRef<HTMLHeadingElement>(null);
  const giveUpRef = useRef<HTMLButtonElement>(null);
  const revealRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const done = status !== 'unsolved';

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

  const share = async () => {
    const outcome = await shareRiddle(t.shareText(riddle), riddleUrl(riddle.id), t.copyManually);
    if (outcome !== 'copied') return;
    setCopied(true);
    announce('copied');
  };

  const giveUp = () => {
    setEndedHere('givenUp');
    setLastEvent(null);
    onGiveUp(riddle.id);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!guess.trim()) return;
    if (isCorrectGuess(guess, riddle)) {
      setEndedHere('solved');
      setLastEvent(null);
      onSolve(riddle.id);
    } else {
      setWrongCount((n) => n + 1);
      announce('wrong');
      setShaking(true);
    }
  };

  // Once solved or given up, Enter moves on: to the next unsolved riddle, or to another type if none is left in this one.
  useEffect(() => {
    if (!done || (!nextId && allDone)) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' || event.repeat) return;
      // A focused link or button already reacts to Enter on its own.
      if (event.target instanceof Element && event.target.closest('a, button, summary')) return;
      event.preventDefault();
      location.hash = nextId ? riddleHref(nextId) : homeHref;
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [done, nextId, allDone]);

  const shareButton = (
    <button className="link-button" type="button" onClick={share}>
      {copied ? t.copied : t.share}
    </button>
  );

  const otherTitles = riddle.title.slice(1).filter((title, i, all) => all.indexOf(title) === i);

  return (
    <>
      <h2 id="riddle-heading" className="sr-only" tabIndex={-1}>
        {t.riddleHeading(riddle.id)}
      </h2>

      <p id="riddle-type" className="riddle-type">
        {riddle.saga ? t.saga : t.types[riddle.type]}
      </p>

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
        <span key={lastEvent?.count ?? endedHere ?? 0}>
          {lastEvent?.kind === 'copied'
            ? t.copied
            : justSolved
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
        <div className={`answer${endedHere ? ' reveal' : ''}`}>
          {justSolved && (
            <p className="bravo">
              <span aria-hidden>🎉 </span>
              {t.right}
            </p>
          )}
          {status === 'givenUp' && <p className="answer-was">{t.answerWas}</p>}
          <div className="answer-heading">
            <h3 className="answer-title" ref={answerRef} tabIndex={-1}>
              {originalTitle(riddle)}
            </h3>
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
              <>
                <p className="all-solved">{status === 'solved' ? t.allSolved : t.noneLeft}</p>
                {!allDone && (
                  <a className="button primary" href={homeHref}>
                    {t.anotherRiddle}
                    <span aria-hidden>{"\u00a0"}→</span>
                  </a>
                )}
              </>
            )}
            {shareButton}
          </div>
        </div>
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
            {shareButton}
            {/* Leaves the riddle unsolved: it stays in the grid below to come back to later. */}
            {nextId && (
              <a className="link-button" href={riddleHref(nextId)}>
                {t.skip}
                <span aria-hidden>{"\u00a0"}→</span>
              </a>
            )}
          </div>
        </form>
      )}
    </>
  );
}
