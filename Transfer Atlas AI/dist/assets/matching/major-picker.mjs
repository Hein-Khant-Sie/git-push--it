import { normalizeName } from './engine.mjs';

const terminalDegree = /(?:\s*,\s*|\s+[–—-]\s+|\s+)(?:B\.?\s?[AS]\.?|B\.?\s?F\.?\s?A\.?|B\.?\s?S\.?\s?N\.?)$/u;
const parentheticalDegree = /\s*\((?:ba|bs|bfa|bsn|b\.a\.|b\.s\.|ba\s*\/\s*bs|ba or bs)\)$/iu;
const gradeBand = /(?:\s*\(\s*(?:grades?\s+)?\d{1,2}\s*[-–—]\s*\d{1,2}\s*\)|\s+(?:grades?\s+)?\d{1,2}\s*[-–—]\s*\d{1,2})$/iu;

export function simpleMajorName(title) {
  let name = title.normalize('NFKC').trim().replace(/\s+/gu, ' ');
  const original = name;
  let previous;
  do {
    previous = name;
    name = name
      .replace(/\s+\|\s+[^|]*(?:college|school|university)[^|]*$/iu, '')
      .replace(gradeBand, '')
      .replace(/\s+with Students with Disabilities Certification(?: Program)?$/iu, '')
      .replace(/\s+Multi-Award$/iu, '')
      .replace(parentheticalDegree, '')
      .replace(terminalDegree, '')
      .replace(/\s+major$/iu, '')
      .trim();
  } while (name !== previous);
  return (name || original).replace(/^(.*\bEducation),\s*/iu, '$1: ').replace(/\s+&\s+/gu, ' and ');
}

export function buildMajorChoices(programs) {
  const choices = new Map();
  for (const { catalog_major_name: title, school_id } of programs) {
    if (!title?.trim()) continue;
    const label = simpleMajorName(title);
    const key = normalizeName(label);
    if (!choices.has(key)) choices.set(key, { label, titles: new Set(), schools: new Set() });
    const choice = choices.get(key);
    choice.titles.add(title);
    if (school_id) choice.schools.add(school_id);
    if (title.trim() === label && choice.label !== label) choice.label = label;
  }
  return new Map([...choices].sort(([, a], [, b]) => a.label.localeCompare(b.label, 'en')));
}

export function findMajorChoices(choices, search, selected) {
  const query = normalizeName(search);
  if (!query) {
    return [...choices].sort((a, b) => b[1].schools.size - a[1].schools.size)
      .slice(0, 25).filter(([key]) => !selected.includes(key));
  }
  const exact = choices.get(query);
  if (exact) return selected.includes(query) ? [] : [[query, exact]];
  return [...choices].filter(([key, { titles }]) => !selected.includes(key) &&
    (key.includes(query) || [...titles].some(title => normalizeName(title).includes(query))));
}
