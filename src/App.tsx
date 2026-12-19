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
        <button className="lang" type="button" lang={lang === 'fr' ? 'en' : 'fr'} onClick={toggleLang}>
          {t.switchLang}
        </button>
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
