import type { Messages } from './i18n';
import type { Status } from './progress';
import { RIDDLE_TYPES, originalTitle, type Riddle, type RiddleType } from './riddles';
import { riddleHref } from './route';

export interface Filters {
  type: RiddleType | 'all';
  status: 'all' | Status;
}

interface Props {
  riddles: Riddle[];
  statusOf: (id: number) => Status;
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
  onOpen: () => void;
  t: Messages;
}

export function Grid({ riddles, statusOf, filters, onFiltersChange, onOpen, t }: Props) {
  const visible = riddles.filter(
    (r) =>
      (filters.type === 'all' || r.type === filters.type) &&
      (filters.status === 'all' || filters.status === statusOf(r.id)),
  );

  const typeOptions: [Filters['type'], string][] = [
    ['all', t.allTypes],
    ...RIDDLE_TYPES.map((type): [RiddleType, string] => [type, t.typesPlural[type]]),
  ];
  const statusOptions: [Filters['status'], string][] = [
    ['all', t.statusAll],
    ['unsolved', t.statusUnsolved],
    ['solved', t.statusSolved],
    ['givenUp', t.statusGivenUp],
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
            const status = statusOf(r.id);
            const cardClass = { unsolved: '', solved: ' solved', givenUp: ' given-up' }[status];
            return (
              <li key={r.id}>
                <a className={`card${cardClass}`} href={riddleHref(r.id)} onClick={onOpen}>
                  <span className="card-emojis">{r.emojis}</span>
                  <span className="card-footer">
                    <span className={`type type-${r.type}`}>{r.saga ? t.saga : t.types[r.type]}</span>
                    {status === 'solved' && (
                      <span className="card-check">
                        <span aria-hidden>✅</span>
                        <span className="sr-only">{t.solvedMark}</span>
                      </span>
                    )}
                    {status === 'givenUp' && <span className="sr-only">{t.givenUpMark}</span>}
                  </span>
                  {status !== 'unsolved' && <span className="card-title">{originalTitle(r)}</span>}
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
