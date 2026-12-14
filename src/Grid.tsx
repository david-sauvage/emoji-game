import type { Messages } from './i18n';
import { RIDDLE_TYPES, originalTitle, type Riddle, type RiddleType } from './riddles';
import { riddleHref } from './route';

export interface Filters {
  type: RiddleType | 'all';
  status: 'all' | 'unsolved' | 'solved';
}

interface Props {
  riddles: Riddle[];
  solved: Set<number>;
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
  onOpen: () => void;
  t: Messages;
}

export function Grid({ riddles, solved, filters, onFiltersChange, onOpen, t }: Props) {
  const visible = riddles.filter(
    (r) =>
      (filters.type === 'all' || r.type === filters.type) &&
      (filters.status === 'all' || (filters.status === 'solved') === solved.has(r.id)),
  );

  const typeOptions: [Filters['type'], string][] = [
    ['all', t.allTypes],
    ...RIDDLE_TYPES.map((type): [RiddleType, string] => [type, t.typesPlural[type]]),
  ];
  const statusOptions: [Filters['status'], string][] = [
    ['all', t.statusAll],
    ['unsolved', t.statusUnsolved],
    ['solved', t.statusSolved],
  ];

  return (
    <>
      <div className="filters">
        <Segmented
          label={t.typeFilter}
          options={typeOptions}
          value={filters.type}
          onChange={(type) => onFiltersChange({ ...filters, type })}
        />
        <Segmented
          label={t.statusFilter}
          options={statusOptions}
          value={filters.status}
          onChange={(status) => onFiltersChange({ ...filters, status })}
        />
      </div>
      <p className="sr-only" role="status">
        {t.visibleCount(visible.length)}
      </p>

      {visible.length === 0 ? (
        <p className="empty">{t.emptyFilter}</p>
      ) : (
        <ul className="grid">
          {visible.map((r) => {
            const isSolved = solved.has(r.id);
            return (
              <li key={r.id}>
                <a className={`card${isSolved ? ' solved' : ''}`} href={riddleHref(r.id)} onClick={onOpen}>
                  <span className="card-emojis">{r.emojis}</span>
                  <span className="card-footer">
                    <span className={`type type-${r.type}`}>{t.types[r.type]}</span>
                    {isSolved && (
                      <span className="card-check">
                        <span aria-hidden>✅</span>
                        <span className="sr-only">{t.solvedMark}</span>
                      </span>
                    )}
                  </span>
                  {isSolved && <span className="card-title">{originalTitle(r)}</span>}
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: [T, string][];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map(([key, text]) => (
        <button key={key} type="button" aria-pressed={value === key} onClick={() => onChange(key)}>
          {text}
        </button>
      ))}
    </div>
  );
}
