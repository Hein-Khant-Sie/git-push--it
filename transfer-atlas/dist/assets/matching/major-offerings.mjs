import { normalizeName } from './engine.mjs';

export const majorNameKey = name => normalizeName(name).replace(/\s+major$/, '');

export function catalogMajorMatches(names, major) {
  const key = majorNameKey(major);
  return [...new Set(names.filter(name => name && majorNameKey(name) === key))];
}

export function majorSchoolOfferings(catalog, name, basis) {
  const target = majorNameKey(name);
  const disputed = new Set(catalog.conflicts.map(row => [row.record_type, row.record_key, row.field_name].join('/')));
  function verified(table, id, field, value) {
    return disputed.has([table, id, '*'].join('/')) || disputed.has([table, id, field].join('/')) ? null : value ?? null;
  }

  const bySchool = new Map();
  for (const program of catalog.programs) {
    const programName = verified('programs', program.program_id, 'catalog_major_name', program.catalog_major_name);
    if (!programName || majorNameKey(programName) !== target) continue;
    if (!bySchool.has(program.school_id)) bySchool.set(program.school_id, []);
    const status = verified('programs', program.program_id, 'transfer_availability', program.transfer_availability);
    bySchool.get(program.school_id).push({ program, status });
  }

  const amount = (school, field) => {
    const value = verified('schools', school.school_id, field, school[field]);
    return Number.isFinite(value) && value >= 0 ? value : null;
  };
  const statusRank = status => status === 'direct' ? 0 : status === 'closed' ? 2 : 1;
  const results = [];
  for (const school of catalog.schools) {
    const programs = bySchool.get(school.school_id);
    if (!programs?.length) continue;
    programs.sort((a, b) => statusRank(a.status) - statusRank(b.status) ||
      a.program.catalog_major_name.localeCompare(b.program.catalog_major_name));
    const scoped = school.listings.find(listing => listing.program_scope &&
      listing.program_scope === programs[0].program.atlas_pathway);
    const listing = scoped ?? school.listings.find(item => !item.program_scope) ?? school.listings[0];
    results.push({
      school, listing, programs, status: programs[0].status,
      in_state: amount(school, 'tuition_fees_in_state'),
      out_of_state: amount(school, 'tuition_fees_out_of_state'),
    });
  }
  return results.sort((a, b) => statusRank(a.status) - statusRank(b.status) ||
    (a[basis] ?? Infinity) - (b[basis] ?? Infinity) ||
    (a.school.atlas_name ?? '').localeCompare(b.school.atlas_name ?? ''));
}
