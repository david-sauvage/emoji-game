import type { Messages } from './i18n';
import type { Status } from './progress';
import { RIDDLE_TYPES, originalTitle, type Riddle, type RiddleType } from './riddles';
import { riddleHref } from './route';

export type TypeFilter = RiddleType | 'all';

interface Props {
  /** All riddles, in grid order. */
  riddles: Riddle[];
  statusOf: (id: number) => Status;
  type: TypeFilter;
  onTypeChange: (type: TypeFilter) => void;
  featuredId: number | null;
  /** Called when the player picks a riddle, even the one already featured. */
  onPick: (id: number) => void;
  t: Messages;
}

export function Grid({ riddles, statusOf, type, onTypeChange, featuredId, onPick, t }: Props) {
  const ofType = riddles.filter((r) => type === 'all' || r.type === type);
  const withStatus = (status: Status) => ofType.filter((r) => statusOf(r.id) === status);
  const unsolved = withStatus('unsolved');
  const solvedCount = riddles.filter((r) => statusOf(r.id) === 'solved').length;

  return (
    <>
      <div className="choose">
        <div>
          <h2>{t.chooseAnother}</h2>
          <p className="progress-line">
            <strong>{t.solvedCount(solvedCount, riddles.length)}</strong>
            {RIDDLE_TYPES.map((key) => {
              const all = riddles.filter((r) => r.type === key);
              return (
                <span key={key}>
                  {t.typesPlural[key]} {all.filter((r) => statusOf(r.id) === 'solved').length}/{all.length}
                </span>
              );
            })}
          </p>
        </div>
        <div className="segmented" role="group" aria-label={t.typeFilter}>
          {(['all', ...RIDDLE_TYPES] as const).map((key) => (
            <button key={key} type="button" aria-pressed={type === key} onClick={() => onTypeChange(key)}>
              {key === 'all' ? t.allTypes : t.typesPlural[key]}
            </button>
          ))}
        </div>
      </div>
      <p className="sr-only" role="status">
        {t.visibleCount(unsolved.length)}
      </p>

      {unsolved.length === 0 ? (
        <p className="empty">{t.noneLeft}</p>
      ) : (
        <ul className="grid">
          {unsolved.map((r) => (
            <li key={r.id}>
              <a
                className={`card kind-${r.type}`}
                href={riddleHref(r.id)}
                aria-current={r.id === featuredId || undefined}
                onClick={() => onPick(r.id)}
              >
                <span className="card-emojis">{r.emojis}</span>
                <span className="card-type">{r.saga ? t.saga : t.types[r.type]}</span>
              </a>
            </li>
          ))}
        </ul>
      )}

      <DoneList riddles={withStatus('solved')} title={t.solvedList} onPick={onPick} />
      <DoneList riddles={withStatus('givenUp')} title={t.givenUpList} onPick={onPick} />
    </>
  );
}

/** Solved or given-up riddles, folded: their answers are known, so they may be shown. */
function DoneList({
  riddles,
  title,
  onPick,
}: {
  riddles: Riddle[];
  title: (n: number) => string;
  onPick: (id: number) => void;
}) {
  if (riddles.length === 0) return null;
  return (
    <details className="done-list">
      <summary>{title(riddles.length)}</summary>
      <ul>
        {riddles.map((r) => (
          <li key={r.id}>
            <a href={riddleHref(r.id)} onClick={() => onPick(r.id)}>
              <span className="card-emojis">{r.emojis}</span>
              <span className="done-title">{originalTitle(r)}</span>
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}
