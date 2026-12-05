const byName = (a, b) => a.localeCompare(b, 'en');
const schoolName = school => school.atlas_name ?? school.school_name;

function officialSource(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' &&
      (url.hostname === 'usnews.com' || url.hostname.endsWith('.usnews.com')) &&
      !url.username && !url.password;
  } catch {
    return false;
  }
}

export function parsePublishedRanks(data) {
  if (data?.schemaVersion !== 1 || !Array.isArray(data.schools) ||
      (data.edition !== null && (!Number.isInteger(data.edition) || data.edition < 1980)) ||
      (data.edition === null && data.schools.length)) {
    throw new Error('Invalid U.S. News ranking edition');
  }
  const schools = new Map();
  for (const record of data.schools) {
    const { unitid, category, status, rank, tied, sourceUrl } = record ?? {};
    if (!Number.isSafeInteger(unitid) || unitid < 1 || schools.has(unitid) ||
        typeof category !== 'string' || !category.trim() || !officialSource(sourceUrl) ||
        !['ranked', 'unranked'].includes(status) ||
        (status === 'ranked' && (!Number.isSafeInteger(rank) || rank < 1 || typeof tied !== 'boolean')) ||
        (status === 'unranked' && (rank !== null || tied !== false))) {
      throw new Error('Invalid or duplicate U.S. News ranking record');
    }
    schools.set(unitid, { ...record, category: category.trim(), edition: data.edition });
  }
  return schools;
}

export function groupPublishedRanks(rows, rankings) {
  const categories = new Map();
  const unavailable = [];
  for (const candidates of rows) {
    const { school } = candidates[0];
    const record = rankings.get(Number(school.unitid));
    if (!record) {
      unavailable.push(candidates);
      continue;
    }
    if (!categories.has(record.category)) categories.set(record.category, []);
    categories.get(record.category).push({ candidates, record });
  }
  const alphabetical = (a, b) => byName(schoolName(a[0].school), schoolName(b[0].school));
  const groups = [...categories].sort(([a], [b]) => byName(a, b)).map(([title, entries]) => ({
    title,
    rows: entries.sort((a, b) => (a.record.rank ?? Infinity) - (b.record.rank ?? Infinity) ||
      alphabetical(a.candidates, b.candidates)).map(({ candidates }) => candidates),
  }));
  if (unavailable.length) groups.push({ title: 'Rank unavailable', rows: unavailable.sort(alphabetical) });
  return groups;
}
