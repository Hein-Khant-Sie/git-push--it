export const states = 'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY PR VI GU AS MP'.split(' ');
const statesSet = new Set(states);

export const normalizeName = value => value.normalize('NFKC').toLowerCase()
  .replaceAll('ß', 'ss').replaceAll('ς', 'σ').trim().replace(/\s+/g, ' ');

const curve = (value, ideal, acceptable) => {
  if (value === null) return null;
  if (value <= ideal) return 1;
  if (value >= acceptable) return 0;
  return (acceptable - value) / (acceptable - ideal);
};

function unanimous(values) {
  return values.every(value => value === values[0]) ? values[0] : null;
}

function preference(value, preferred, acceptable) {
  if (value == null || value === '') return null;
  if (preferred.has(value)) return 1;
  return acceptable.has(value) ? 0.6 : 0;
}

const isAmount = value => typeof value === 'number' && Number.isFinite(value) && value >= 0;

export function validateMatchingProfile(profile) {
  const issues = [];
  if (!profile.major_names.length) issues.push('major');
  if (profile.pathway_required && !profile.accepted_pathways.length) issues.push('pathway');
  for (const field of ['preferred_states', 'acceptable_states', 'required_states']) {
    if (profile[field].some(code => !statesSet.has(code))) issues.push(field);
  }
  for (const key of ['tuition', 'distance']) {
    if (key === 'distance' && !profile.distance_enabled) continue;
    const [ideal, acceptable, maximum] = ['ideal', 'acceptable', 'max'].map(suffix => profile[key + '_' + suffix]);
    if ((ideal === null) !== (acceptable === null) ||
        [ideal, acceptable, maximum].some(value => value !== null && !isAmount(value)) ||
        (ideal !== null && ideal > acceptable) ||
        (acceptable !== null && maximum !== null && acceptable > maximum)) issues.push(key);
  }
  if (profile.distance_enabled && profile.origin_zip && !/^\d{5}(?:-\d{4})?$/.test(profile.origin_zip)) {
    issues.push('zip');
  }
  if (profile.gpa !== null && (!isAmount(profile.gpa) || profile.gpa > 4)) issues.push('gpa');
  if (profile.application_year !== null &&
      (!Number.isInteger(profile.application_year) || profile.application_year < 1900 || profile.application_year > 2100)) {
    issues.push('application_year');
  }
  if (['major', 'tuition', 'geography'].some(key =>
    !isAmount(profile.weights[key]) || profile.weights[key] > 1_000_000)) issues.push('weights');
  return issues;
}

export function distanceMiles(origin, destination) {
  if (!origin || !destination) return null;
  const [lat1, lon1, lat2, lon2] = [...origin, ...destination].map(value => value * Math.PI / 180);
  const h = Math.sin((lat2 - lat1) / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin((lon2 - lon1) / 2) ** 2;
  const miles = 6371.0088 * 2 * Math.asin(Math.sqrt(Math.min(1, Math.max(0, h)))) / 1.609344;
  return Math.round(miles * 1e6) / 1e6;
}

function index(rows, key) {
  const byKey = new Map();
  for (const row of rows) {
    const value = key(row);
    if (!byKey.has(value)) byKey.set(value, []);
    byKey.get(value).push(row);
  }
  return byKey;
}

const compareNumber = (a, b) => Math.abs(a - b) < 1e-12 ? 0 : a - b;
const compareId = (a, b) => a < b ? -1 : Number(a > b);

export function matchSchools(catalog, profile, origin) {
  if (!profile.major_names.length) return { personalized: false, ranked: [], excluded: [] };
  const programs = index(catalog.programs.filter(row => row.credential_level === 3), row => row.school_id);
  const conflicts = new Set(catalog.conflicts.map(row => [row.record_type, row.record_key, row.field_name].join('/')));
  const fact = (table, id, field, value) => {
    const conflict = conflicts.has([table, id, field].join('/')) || conflicts.has([table, id, '*'].join('/'));
    return conflict ? null : value ?? null;
  };
  const exact = new Set(profile.major_names.map(normalizeName));
  const related = new Set(profile.related_major_names.map(normalizeName));
  const preferredStates = new Set(profile.preferred_states.length ? profile.preferred_states : ['NY']);
  const acceptableStates = new Set(profile.acceptable_states);
  const distanceOn = profile.distance_enabled && profile.distance_ideal !== null;
  const geographyWeight = profile.weights.geography / (distanceOn ? 2 : 1);
  const tuitionScenarios = profile.tuition_status === 'unknown' ? ['in_state', 'out_of_state'] : [profile.tuition_status];
  const ranked = [];
  const excluded = [];
  const priority = row => row.checks.some(check => check.status === 'fail') ? 2 :
    row.checks.some(check => check.status === 'unknown') ? 1 : 0;
  function comparePriorities(a, b) {
    for (const [index, score] of a.priorityScores.entries()) {
      const difference = compareNumber(b.priorityScores[index], score);
      if (difference) return difference;
    }
    return 0;
  }
  const compareFit = (a, b) => priority(a) - priority(b) || comparePriorities(a, b) ||
    compareNumber(b.score ?? 0, a.score ?? 0) || compareNumber(b.coverage ?? 0, a.coverage ?? 0);

  for (const school of catalog.schools) {
    const candidates = [];
    const schoolFact = field => fact('schools', school.school_id, field, school[field]);
    const tuition = tuitionScenarios.map(scenario => {
      const value = schoolFact('tuition_fees_' + scenario);
      return { scenario, amount: isAmount(value) ? value : null };
    });
    const tuitionScore = profile.tuition_ideal === null || tuition.some(({ amount }) => amount === null)
      ? null : Math.min(...tuition.map(({ amount }) =>
        curve(amount, profile.tuition_ideal, profile.tuition_acceptable)));
    const state = schoolFact('state');
    const distance = profile.distance_enabled && schoolFact('zip') ?
      distanceMiles(origin, school.point) : null;
    const programScores = (programs.get(school.school_id) ?? []).map(program => {
      const title = fact('programs', program.program_id, 'catalog_major_name', program.catalog_major_name);
      const major = preference(title ? normalizeName(title) : null, exact, related);
      return { program, major };
    });
    const relevant = programScores.filter(({ major }) => major > 0);
    if (!relevant.length) {
      const verified = programScores.length > 0 && programScores.every(({ major }) => major !== null);
      relevant.push({ program: null, major: verified ? 0 : null });
    }
    for (const { program, major } of relevant) {
      const programFact = field => program ? fact('programs', program.program_id, field, program[field]) : null;
      const pathway = programFact('pathway');
      const availability = programFact('transfer_availability');
      const checks = [];
      const check = (key, value, passes) => checks.push({ key, status: value === null ? 'unknown' : passes ? 'pass' : 'fail' });
      if (profile.major_required) check('major', major, major === 1);
      if (profile.tuition_max !== null) {
        const pass = unanimous(tuition.map(({ amount }) => amount === null ? null : amount <= profile.tuition_max));
        check('tuition', pass, pass);
      }
      if (profile.priority_order?.[0] === 'geography' || profile.require_preferred_state) {
        check('state', preferredStates.has(state), preferredStates.has(state));
      }
      if (profile.required_states.length) check('state', state || null, profile.required_states.includes(state));
      if (profile.distance_enabled && profile.distance_max !== null) {
        check('distance', distance, distance <= profile.distance_max);
      }
      if (profile.pathway_required) check('pathway', pathway, profile.accepted_pathways.includes(pathway));

      if (availability === 'closed' ||
          (profile.major_required && major === 1 && (!availability || availability === 'unknown'))) {
        check('availability', null, false);
      }

      const components = [];
      const component = (dimension, weight, score) => {
        if (weight > 0) components.push({ dimension, weight, score });
      };
      component('major', profile.weights.major, major);
      if (profile.tuition_ideal !== null) component('tuition', profile.weights.tuition, tuitionScore);
      component('state', geographyWeight, preference(state, preferredStates, acceptableStates));
      if (distanceOn) component('distance', geographyWeight, curve(distance, profile.distance_ideal, profile.distance_acceptable));
      let total = 0;
      let known = 0;
      let weighted = 0;
      for (const { weight, score } of components) {
        total += weight;
        if (score !== null) {
          known += weight;
          weighted += weight * score;
        }
      }
      const priorityScores = [];
      for (const key of profile.priority_order ?? []) {
        const parts = components.filter(part =>
          key === 'geography' ? ['state', 'distance'].includes(part.dimension) : part.dimension === key);
        if (parts.length) {
          priorityScores.push(parts.reduce((sum, part) => sum + (part.score ?? 0), 0) / parts.length);
        }
        if (key === 'tuition' && (parts.length || profile.priority_order[0] === 'tuition')) {
          // Compare the higher estimate when residency is unknown. Missing costs sort last.
          priorityScores.push(-Math.max(...tuition.map(({ amount }) => amount ?? Number.MAX_SAFE_INTEGER)));
        }
      }
      candidates.push({
        priorityScores,
        id: program?.program_id ?? school.school_id + ':SCHOOL_ONLY',
        school, program, availability, distance, tuition, components, checks,
        score: total ? 100 * weighted / total : null, coverage: total ? known / total : null,
      });
    }
    candidates.sort((a, b) => compareFit(a, b) ||
      Number(b.availability === 'direct') - Number(a.availability === 'direct') ||
      compareId(a.id, b.id));
    if (priority(candidates[0]) === 2) excluded.push(candidates);
    else ranked.push(candidates.filter(row => priority(row) !== 2));
  }

  const compareSchools = ([a], [b]) =>
    comparePriorities(a, b) || compareFit(a, b) ||
    compareId(a.school.rank ?? Infinity, b.school.rank ?? Infinity) ||
    (a.school.atlas_name ?? a.school.school_name).localeCompare(b.school.atlas_name ?? b.school.school_name, 'en') ||
    compareId(a.school.school_id, b.school.school_id);
  ranked.sort(compareSchools);
  excluded.sort(compareSchools);
  return { personalized: true, ranked, excluded };
}

export function compareGpa(rule, profile, evidence) {
  const term = profile.application_year + '-' + profile.application_term;
  if (profile.gpa === null || profile.application_year === null || rule.rule_type !== 'college_gpa' || rule.stage !== 'application' ||
      rule.unit_or_scale !== 'gpa_4' || !isAmount(rule.numeric_value) || rule.numeric_value > 4 ||
      rule.condition || rule.applicant_condition || rule.group_id || rule.applies_to !== 'all_external_transfers' ||
      rule.effective_term !== term ||
      !['minimum', 'preferred', 'recommended', 'competitive'].includes(rule.policy_or_strength) ||
      evidence.some(source => source.status === 'conflict')) return null;
  const a = profile.gpa;
  const b = rule.numeric_value;
  const comparisons = { '>=': a >= b, '>': a > b, '<=': a <= b, '<': a < b, '=': a === b };
  return Object.hasOwn(comparisons, rule.operator) ? comparisons[rule.operator] : null;
}
