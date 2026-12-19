import { useEffect, useMemo, useRef, useState } from 'react';
import { Grid, type TypeFilter } from './Grid';
import { useLang } from './i18n';
import { shuffledOrder } from './order';
import { getSeed, useHintsSeen, useProgress } from './progress';
import { riddles } from './riddles';
import { RiddleView } from './RiddleView';
import { homeHref, useRoute } from './route';

export default function App() {
  const { lang, t, toggleLang } = useLang();
  const { statusOf, markSolved, markGivenUp } = useProgress();
  const { hintsSeen, showHint } = useHintsSeen();
  const route = useRoute();
  const [type, setType] = useState<TypeFilter>('all');

  const ordered = useMemo(() => shuffledOrder(riddles, getSeed()), []);
  const allDone = ordered.every((r) => statusOf(r.id) !== 'unsolved');

  // Without a riddle in the URL, feature the first unsolved one, of the selected type if possible.
  // Picked on arrival only: solving it must show its answer, not replace it with the next one.
  const picked = useMemo(() => {
    const unsolved = ordered.filter((r) => statusOf(r.id) === 'unsolved');
    return unsolved.find((r) => type === 'all' || r.type === type) ?? unsolved[0];
  }, [route]);
  const featured = route.name === 'riddle' ? riddles.find((r) => r.id === route.id) : picked;

  // Bring the featured riddle into view and put the player where they can act: the guess field, or the heading
  // of a riddle already solved or given up. The page only scrolls if the top of the panel is out of sight.
  const panelRef = useRef<HTMLElement>(null);
  const showFeatured = () => {
    const panel = panelRef.current;
    if (!panel) return;
    if (panel.getBoundingClientRect().top < 0) panel.scrollIntoView();
    const target = panel.querySelector<HTMLElement>('input') ?? panel.querySelector<HTMLElement>('[tabindex="-1"]');
    target?.focus({ preventScroll: true });
  };
  const firstRoute = useRef(route);
  useEffect(() => {
    // Opening the home page leaves focus alone, so a phone's keyboard does not cover it.
    if (route === firstRoute.current && route.name === 'home') return;
    showFeatured();
  }, [route]);

  useEffect(() => {
    document.title = route.name === 'riddle' && featured ? t.riddlePageTitle(featured.id) : t.pageTitle;
  }, [route, featured, t]);

  // Next unsolved riddle (neither solved nor given up) after the featured one, in grid order, within the selected type.
  const nextId = useMemo(() => {
    if (!featured) return null;
    const start = ordered.findIndex((r) => r.id === featured.id);
    const after = [...ordered.slice(start + 1), ...ordered.slice(0, start)];
    return after.find((r) => (type === 'all' || r.type === type) && statusOf(r.id) === 'unsolved')?.id ?? null;
  }, [featured, ordered, type, statusOf]);

  return (
    <div className="app">
      <header className="header">
        <a className="brand" href={homeHref}>
          <span aria-hidden>🎬🎮📺</span> {t.appTitle}
        </a>
        <div className="header-actions">
          <a
            className="contribute"
            href="https://github.com/david-sauvage/emoji-game"
            target="_blank"
            rel="noreferrer"
            aria-label={`${t.contribute} (GitHub, ${t.newTab})`}
            title={`${t.contribute} (GitHub)`}
          >
            <svg viewBox="0 0 16 16" width="18" height="18" fill="currentColor" aria-hidden>
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
            </svg>
            <span className="contribute-label">{t.contribute}</span>
          </a>
          <button className="lang" type="button" lang={lang === 'fr' ? 'en' : 'fr'} onClick={toggleLang}>
            {t.switchLang}
          </button>
        </div>
      </header>

      <main>
        <h1 className="tagline">{t.tagline}</h1>

        <section
          className={`featured${featured ? ` kind-${featured.type}` : ''}`}
          aria-labelledby={featured ? 'riddle-heading' : undefined}
          ref={panelRef}
        >
          {featured ? (
            <RiddleView
              key={featured.id}
              riddle={featured}
              status={statusOf(featured.id)}
              onSolve={markSolved}
              onGiveUp={markGivenUp}
              hintsSeen={hintsSeen(featured.id)}
              onHint={showHint}
              nextId={nextId}
              allDone={allDone}
              lang={lang}
              t={t}
            />
          ) : route.name === 'riddle' ? (
            <>
              <p tabIndex={-1}>{t.notFound}</p>
              <a className="button primary" href={homeHref}>
                {t.anotherRiddle}
                <span aria-hidden>{'\u00a0'}→</span>
              </a>
            </>
          ) : (
            <p tabIndex={-1}>{t.noneLeft}</p>
          )}
        </section>

        <Grid
          riddles={ordered}
          statusOf={statusOf}
          type={type}
          onTypeChange={setType}
          featuredId={featured?.id ?? null}
          // Picking the riddle already in the URL changes no route: show it all the same.
          onPick={(id) => {
            if (route.name === 'riddle' && route.id === id) showFeatured();
          }}
          t={t}
        />

        <footer className="credits">
          {t.flagCredits}{' '}
          <a href="https://github.com/jdecked/twemoji" target="_blank" rel="noreferrer">
            Twemoji
          </a>{' '}
          (
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
            CC BY 4.0
          </a>
          )
        </footer>
      </main>
    </div>
  );
}
