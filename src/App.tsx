import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Grid, type Filters } from './Grid';
import { useLang } from './i18n';
import { shuffledOrder } from './order';
import { getSeed, useSolved } from './progress';
import { RIDDLE_TYPES, riddles } from './riddles';
import { RiddleView } from './RiddleView';
import { gridHref, useRoute } from './route';

export default function App() {
  const { lang, t, toggleLang } = useLang();
  const { solved, markSolved } = useSolved();
  const route = useRoute();
  const [filters, setFilters] = useState<Filters>({ type: 'all', status: 'all' });

  const ordered = useMemo(() => shuffledOrder(riddles, getSeed()), []);
  const solvedCount = riddles.filter((r) => solved.has(r.id)).length;

  // Keep the grid's scroll position when coming back from a riddle.
  const gridScroll = useRef(0);
  const lastRoute = useRef(route.name);
  useLayoutEffect(() => {
    if (route.name === 'grid' && lastRoute.current === 'riddle') window.scrollTo(0, gridScroll.current);
    if (route.name === 'riddle') window.scrollTo(0, 0);
    lastRoute.current = route.name;
  }, [route]);
  const rememberScroll = () => {
    gridScroll.current = window.scrollY;
  };

  const current = route.name === 'riddle' ? riddles.find((r) => r.id === route.id) : undefined;

  useEffect(() => {
    document.title = current ? t.riddlePageTitle(current.id) : t.pageTitle;
  }, [current, t]);

  // Next unsolved riddle after the current one, in grid order, within the selected type.
  const nextId = useMemo(() => {
    if (!current) return null;
    const pool = ordered.filter((r) => filters.type === 'all' || r.type === filters.type);
    const start = pool.findIndex((r) => r.id === current.id);
    for (let i = 1; i <= pool.length; i++) {
      const candidate = pool[(start + i) % pool.length];
      if (candidate.id !== current.id && !solved.has(candidate.id)) return candidate.id;
    }
    return null;
  }, [current, ordered, filters.type, solved]);

  return (
    <div className="app">
      <header className="header">
        <a className="brand" href={gridHref}>
          <span aria-hidden>🎬🎮📺</span> {t.appTitle}
        </a>
        <button className="lang" type="button" onClick={toggleLang}>
          {t.switchLang}
        </button>
      </header>

      {route.name === 'grid' ? (
        <main>
          <section className="progress" aria-label={t.solvedCount(solvedCount, riddles.length)}>
            <p className="tagline">{t.tagline}</p>
            <div className="progress-line">
              <strong>{t.solvedCount(solvedCount, riddles.length)}</strong>
              <span className="by-type">
                {RIDDLE_TYPES.map((type) => {
                  const ofType = riddles.filter((r) => r.type === type);
                  const done = ofType.filter((r) => solved.has(r.id)).length;
                  return (
                    <span key={type}>
                      {t.typesPlural[type]} {done}/{ofType.length}
                    </span>
                  );
                })}
              </span>
            </div>
            <div className="bar">
              <div className="bar-fill" style={{ width: `${(solvedCount / riddles.length) * 100}%` }} />
            </div>
          </section>
          <Grid
            riddles={ordered}
            solved={solved}
            filters={filters}
            onFiltersChange={setFilters}
            onOpen={rememberScroll}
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
      ) : current ? (
        <RiddleView
          key={current.id}
          riddle={current}
          solved={solved.has(current.id)}
          onSolve={markSolved}
          nextId={nextId}
          lang={lang}
          t={t}
        />
      ) : (
        <main className="riddle">
          <p>{t.notFound}</p>
          <a className="button" href={gridHref}>
            {t.back}
          </a>
        </main>
      )}
    </div>
  );
}
