import type { Messages } from './i18n';
import { RIDDLE_TYPES, originalTitle, type Riddle, type RiddleType } from './riddles';
import { riddleHref } from './route';

export interface Filters {
  type: RiddleType | 'all';
  status: 'all' | 'unsolved' | 'solved';
}

interface Props {
  riddles: Riddle[];
  solved: Set<string>;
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
          options={typeOptions}
          value={filters.type}
          onChange={(type) => onFiltersChange({ ...filters, type })}
        />
        <Segmented
          options={statusOptions}
          value={filters.status}
          onChange={(status) => onFiltersChange({ ...filters, status })}
        />
      </div>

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
                    {isSolved && <span className="card-check" aria-hidden>✅</span>}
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
  options,
  value,
  onChange,
}: {
  options: [T, string][];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="segmented" role="group">
      {options.map(([key, label]) => (
        <button key={key} type="button" aria-pressed={value === key} onClick={() => onChange(key)}>
          {label}
        </button>
      ))}
    </div>
  );
}
