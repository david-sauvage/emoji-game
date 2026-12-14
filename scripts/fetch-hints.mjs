// Fills the hint fields of src/data/riddles.json from Wikidata: `year` for every riddle, `directors` for movies.
// Only missing fields are filled, so a value corrected by hand stays; pass --force to fetch them all again.
// Usage: node scripts/fetch-hints.mjs [--force]
// Then review what it prints: riddles it could not fill, and values that deserve a look.

import { readFile, writeFile } from 'node:fs/promises';

const FILE = new URL('../src/data/riddles.json', import.meta.url);
const API = 'https://www.wikidata.org/w/api.php';
const force = process.argv.includes('--force');

const PUBLICATION_DATE = 'P577';
const START_TIME = 'P580';
const DIRECTOR = 'P57';

async function getEntities(ids, props) {
  const entities = {};
  for (let i = 0; i < ids.length; i += 50) {
    const params = new URLSearchParams({
      action: 'wbgetentities',
      ids: ids.slice(i, i + 50).join('|'),
      props,
      languages: 'mul|en|fr',
      format: 'json',
    });
    const response = await fetch(`${API}?${params}`, { headers: { 'User-Agent': 'emoji-game-hints-script/1.0' } });
    if (!response.ok) throw new Error(`Wikidata answered ${response.status}`);
    Object.assign(entities, (await response.json()).entities);
  }
  return entities;
}

/** Values of a property, skipping deprecated statements. */
function values(entity, property) {
  return (entity.claims?.[property] ?? [])
    .filter((claim) => claim.rank !== 'deprecated' && claim.mainsnak.snaktype === 'value')
    .map((claim) => claim.mainsnak.datavalue.value);
}

function earliestYear(entity, property) {
  const years = values(entity, property)
    .map((time) => Number(/^[+-](\d+)-/.exec(time.time)?.[1]))
    .filter((year) => year > 0);
  return years.length ? Math.min(...years) : undefined;
}

/** Same layout as the hand-written file: one key per line, arrays on one line. */
function format(riddles) {
  const value = (v) => (Array.isArray(v) ? `[${v.map((x) => JSON.stringify(x)).join(', ')}]` : JSON.stringify(v));
  const riddle = (r) =>
    `  {\n${Object.entries(r)
      .map(([key, v]) => `    ${JSON.stringify(key)}: ${value(v)}`)
      .join(',\n')}\n  }`;
  return `[\n${riddles.map(riddle).join(',\n')}\n]\n`;
}

const riddles = JSON.parse(await readFile(FILE, 'utf8'));
const todo = riddles.filter((r) => force || r.year === undefined || (r.type === 'Movie' && r.directors === undefined));
const works = await getEntities(
  todo.map((r) => r.wikidata),
  'claims',
);

const directorIds = [...new Set(todo.filter((r) => r.type === 'Movie').flatMap((r) => values(works[r.wikidata], DIRECTOR).map((v) => v.id)))];
const people = directorIds.length ? await getEntities(directorIds, 'labels') : {};
const name = (id) => {
  const labels = people[id]?.labels ?? {};
  return (labels.mul ?? labels.en ?? labels.fr)?.value;
};

const warnings = [];
for (const r of todo) {
  const work = works[r.wikidata];
  const label = `#${r.id} ${r.title[0]} (${r.wikidata})`;

  if (force || r.year === undefined) {
    const year =
      r.type === 'TvShow'
        ? (earliestYear(work, START_TIME) ?? earliestYear(work, PUBLICATION_DATE))
        : earliestYear(work, PUBLICATION_DATE);
    if (year) r.year = year;
    else warnings.push(`${label}: no year`);
  }

  if (r.type === 'Movie' && (force || r.directors === undefined)) {
    const directors = values(work, DIRECTOR).map((v) => name(v.id) ?? v.id);
    if (directors.length) r.directors = directors;
    else warnings.push(`${label}: no director`);
    if (directors.length > 2) warnings.push(`${label}: ${directors.length} directors: ${directors.join(', ')}`);
    if (directors.some((d) => /^Q\d+$/.test(d))) warnings.push(`${label}: director without a name: ${directors.join(', ')}`);
  }
}

await writeFile(FILE, format(riddles));
console.log(`${todo.length} riddle(s) looked up.`);
for (const warning of warnings) console.log(warning);
