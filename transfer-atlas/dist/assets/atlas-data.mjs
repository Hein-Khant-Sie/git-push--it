const asset = name => new URL(name, import.meta.url).href;
let database;
let majorDatabase;

async function openDatabase(filename, compressed = false) {
  const runtime = new Promise((resolve, reject) => {
    if (typeof window.initSqlJs === 'function') {
      resolve(window.initSqlJs);
      return;
    }
    const script = document.createElement('script');
    script.src = asset('sql-wasm-browser.js');
    script.onload = () => resolve(window.initSqlJs);
    script.onerror = () => {
      script.remove();
      reject(new Error('SQLite runtime could not load.'));
    };
    document.head.append(script);
  });
  const file = fetch(asset(filename)).then(async response => {
    if (!response.ok) throw new Error('Transfer Atlas database could not load.');
    const bytes = await response.arrayBuffer();
    const header = new Uint8Array(bytes, 0, 2);
    if (!compressed || header[0] !== 0x1f || header[1] !== 0x8b) return bytes;
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(stream).arrayBuffer();
  });
  const [init, bytes] = await Promise.all([runtime, file]);
  const sqlite = await init({ locateFile: name => asset(name) });
  const db = new sqlite.Database(new Uint8Array(bytes));
  db.run('PRAGMA query_only = ON');
  return db;
}

async function getDatabase() {
  database ??= openDatabase('transfer-atlas-matching.sqlite.gz?v=conflict-fields-1', true).catch(error => {
    database = undefined;
    throw error;
  });
  return database;
}

function select(db, statement, parameters = []) {
  const cursor = db.prepare(statement);
  try {
    cursor.bind(parameters);
    const rows = [];
    while (cursor.step()) rows.push(cursor.getAsObject());
    return rows;
  } finally {
    cursor.free();
  }
}

let schoolRanks;
function getSchoolRanks(db) {
  // Weight earnings and admissions equally, using the median percentile for one missing figure.
  // Keep every school in the Atlas-wide order even when both figures are missing.
  schoolRanks ??= new Map(select(db, `
    WITH earnings AS (
      SELECT school_key,
             percent_rank() OVER (ORDER BY median_earnings_6yr_after_entry_usd) AS percentile
      FROM schools
      WHERE typeof(median_earnings_6yr_after_entry_usd) IN ('integer', 'real')
        AND median_earnings_6yr_after_entry_usd >= 0
    ), admissions AS (
      SELECT school_key,
             percent_rank() OVER (ORDER BY overall_admission_rate DESC) AS percentile
      FROM schools
      WHERE overall_admission_rate BETWEEN 0 AND 1
    ), scores AS (
      SELECT school_key, school_name,
             CASE WHEN e.percentile IS NOT NULL OR a.percentile IS NOT NULL
                  THEN (coalesce(e.percentile, 0.5) + coalesce(a.percentile, 0.5)) / 2
             END AS score
      FROM schools
      LEFT JOIN earnings e USING (school_key)
      LEFT JOIN admissions a USING (school_key)
    )
    SELECT school_key,
           row_number() OVER (ORDER BY score DESC, school_name COLLATE NOCASE, school_key) AS rank,
           score IS NOT NULL AS rank_data_available
    FROM scores
  `).map(({ school_key, rank, rank_data_available }) => [
    school_key, { rank, rank_data_available: Boolean(rank_data_available) },
  ]));
  return schoolRanks;
}

async function getMajorDatabase() {
  majorDatabase ??= openDatabase('major-details.sqlite').catch(error => {
    majorDatabase = undefined;
    throw error;
  });
  return majorDatabase;
}

export async function loadMajorNames() {
  return select(await getMajorDatabase(), 'SELECT name FROM major_details').map(row => row.name);
}

export async function loadMajorDetails(name) {
  const [row] = select(await getMajorDatabase(), 'SELECT details FROM major_details WHERE name = ?', [name]);
  return row ? JSON.parse(row.details) : undefined;
}

export async function loadColleges() {
  const db = await getDatabase();
  const majorsByListing = new Map();
  const majorRows = select(db, `
    SELECT l.listing_id, p.catalog_major_name AS name
    FROM directory_listings l
    JOIN programs p ON p.school_key = l.school_key
    WHERE p.credential_level = 3
      AND (NULLIF(l.program_scope, '') IS NULL OR p.pathway = l.program_scope)
      AND NULLIF(TRIM(p.catalog_major_name), '') IS NOT NULL
    UNION
    SELECT l.listing_id, f.cip_title AS name
    FROM directory_listings l
    JOIN fields_of_study f ON f.school_key = l.school_key
    WHERE f.credential_level = 3 AND NULLIF(l.program_scope, '') IS NULL
      AND NULLIF(TRIM(f.cip_title), '') IS NOT NULL
  `);
  for (const { listing_id, name } of majorRows) {
    if (!majorsByListing.has(listing_id)) majorsByListing.set(listing_id, []);
    majorsByListing.get(listing_id).push(name.trim().replace(/\.$/, ''));
  }
  return select(db, `
    SELECT l.*, c.source_group AS "group", s.school_name, s.city, s.state,
           s.ownership_label, s.locale_label, s.tuition_fees_in_state, s.tuition_fees_out_of_state,
           s.overall_admission_rate, s.pell_grant_rate,
           s.total_on_campus_in_state, s.total_on_campus_out_of_state, s.cost_academic_year
    FROM directory_listings l
    JOIN schools s ON s.school_key = l.school_key
    JOIN categories c ON c.category_id = l.category_id
    ORDER BY l.sort_order
  `).map(({
    listing_id, school_key, category_id, program_scope, sort_order,
    school_name, ownership_label, locale_label, tuition_fees_in_state, tuition_fees_out_of_state,
    overall_admission_rate, pell_grant_rate,
    total_on_campus_in_state, total_on_campus_out_of_state, cost_academic_year, ...listing
  }) => ({
    ...Object.fromEntries(Object.entries(listing).filter(([, value]) => value !== null)),
    id: listing_id,
    name: listing.name ?? school_name,
    city: [listing.city, listing.state].filter(Boolean).join(', '),
    profile: {
      key: school_key,
      schoolName: school_name,
      majors: [...new Set(majorsByListing.get(listing_id) || [])],
      ownership: ownership_label,
      setting: locale_label?.split(':')[0],
      outOfStateTuition: tuition_fees_out_of_state,
      pellRate: pell_grant_rate,
      inStateTuition: tuition_fees_in_state,
      inStateOnCampusCost: total_on_campus_in_state,
      outOfStateOnCampusCost: total_on_campus_out_of_state,
      costAcademicYear: cost_academic_year,
      overallAdmissionRate: overall_admission_rate,
      programScope: program_scope,
    },
  }));
}

export async function loadSchoolData(key) {
  const db = await getDatabase();
  const school = select(db, 'SELECT * FROM schools WHERE school_key = ?', [key])[0];
  if (!school) throw new Error('School profile unavailable.');
  Object.assign(school, getSchoolRanks(db).get(key));
  if (school.median_earnings_6yr_after_graduation_usd !== null) {
    const amount = Number(school.median_earnings_6yr_after_graduation_usd);
    school.median_earnings_6yr_after_graduation_usd = Number.isFinite(amount) ? amount : null;
  }
  const programs = select(db, 'SELECT * FROM programs WHERE school_key = ? ORDER BY rowid', [key]);
  const fields_of_study = select(db, 'SELECT * FROM fields_of_study WHERE school_key = ? ORDER BY rowid', [key]);
  const sources = select(db, 'SELECT url FROM school_sources WHERE school_key = ? ORDER BY seq', [key])
    .map(row => row.url);
  const attachSources = (records, sourceRows, keyField) => {
    const links = new Map();
    for (const source of sourceRows) {
      if (!links.has(source[keyField])) links.set(source[keyField], []);
      links.get(source[keyField]).push(source.url);
    }
    return records.map(record => ({ ...record, sources: links.get(record[keyField]) ?? [] }));
  };
  const requirements = attachSources(
    select(db, 'SELECT * FROM requirements WHERE school_key = ? ORDER BY rowid', [key]),
    select(db, `SELECT link.rule_id, link.url FROM requirement_sources link
                JOIN requirements r USING (rule_id) WHERE r.school_key = ? ORDER BY link.seq`, [key]),
    'rule_id',
  );
  const deadlines = attachSources(
    select(db, 'SELECT * FROM deadlines WHERE school_key = ? ORDER BY rowid', [key]),
    select(db, `SELECT link.deadline_id, link.url FROM deadline_sources link
                JOIN deadlines d USING (deadline_id) WHERE d.school_key = ? ORDER BY link.seq`, [key]),
    'deadline_id',
  );
  return { school, programs, fields_of_study, sources, requirements, deadlines };
}

let quiz;
export async function loadQuizModel() {
  if (quiz) return quiz;
  const db = await getDatabase();
  const majorRows = select(db, 'SELECT * FROM quiz_majors ORDER BY major_order');
  const questionRows = select(db, 'SELECT * FROM quiz_questions ORDER BY question_order');
  const answerCount = select(db, 'SELECT count(*) AS count FROM quiz_answer_scale')[0].count;
  const questions = questionRows.map(row => ({
    id: row.question_id,
    text: row.text,
    likelihoods: Array.from({ length: answerCount }, () => []),
  }));
  const byId = new Map(questions.map(question => [question.id, question]));
  for (const row of select(db, `
    SELECT l.question_id, l.answer_index, l.likelihood
    FROM quiz_answer_likelihoods l JOIN quiz_majors m USING (major_id)
    ORDER BY l.question_id, l.answer_index, m.major_order
  `)) {
    byId.get(row.question_id).likelihoods[row.answer_index].push(row.likelihood);
  }
  quiz = {
    majors: majorRows.map(row => ({ id: row.major_id, name: row.name, link: row.link })),
    prior: majorRows.map(row => row.prior_probability),
    questions,
  };
  return quiz;
}

let matchingCatalog;
export async function loadMatchingCatalog() {
  if (matchingCatalog) return matchingCatalog;
  const db = await getDatabase();
  const ranks = getSchoolRanks(db);
  const listings = new Map();
  for (const row of select(db, `
    SELECT d.listing_id, d.school_key, d.program_scope
    FROM directory_listings d JOIN matching_schools s USING (school_key)
    ORDER BY d.sort_order
  `)) {
    if (!listings.has(row.school_key)) listings.set(row.school_key, []);
    listings.get(row.school_key).push(row);
  }
  const schools = select(db, `
    SELECT m.record_json, s.school_key, s.school_name AS atlas_name, z.latitude, z.longitude
    FROM matching_schools m JOIN schools s USING (school_key)
    LEFT JOIN matching_zcta z ON z.zip_code = substr(json_extract(m.record_json, '$.zip'), 1, 5)
    ORDER BY m.school_id
  `).map(({ record_json, school_key, atlas_name, latitude, longitude }) => ({
    ...JSON.parse(record_json), school_key, atlas_name, listings: listings.get(school_key) ?? [],
    ...ranks.get(school_key),
    point: latitude === null ? null : [latitude, longitude],
  }));
  const programs = select(db, `
    SELECT m.record_json, p.program_id AS atlas_program_id, p.pathway AS atlas_pathway,
           (
             SELECT e.source_url FROM matching_evidence e
             WHERE e.record_type = 'programs' AND e.record_key = m.program_id
               AND e.field_name = 'catalog_major_name' AND e.status = 'verified'
               AND e.source_url IS NOT NULL
             ORDER BY e.checked_on DESC, e.evidence_id
             LIMIT 1
           ) AS major_source_url,
           NOT EXISTS (
             SELECT 1 FROM matching_evidence e
             WHERE e.record_type = 'programs' AND e.record_key = m.program_id
               AND e.field_name IN ('pathway', '*') AND e.status = 'conflict'
           ) AND (
             EXISTS (
               SELECT 1 FROM matching_evidence e
               WHERE e.record_type = 'programs' AND e.record_key = m.program_id
                 AND e.field_name = 'pathway' AND e.status = 'verified'
             ) OR EXISTS (
               SELECT 1 FROM matching_requirements r WHERE r.school_id = m.school_id AND r.program_id = m.program_id
             ) OR EXISTS (
               SELECT 1 FROM matching_deadlines d WHERE d.school_id = m.school_id AND d.program_id = m.program_id
             )
           ) AS pathway_confirmed
    FROM matching_programs m LEFT JOIN programs p ON p.program_id = m.atlas_program_id
    WHERE json_extract(m.record_json, '$.credential_level') = 3
    ORDER BY m.program_id
  `).map(({ record_json, atlas_program_id, atlas_pathway, major_source_url, pathway_confirmed }) => ({
    ...JSON.parse(record_json), atlas_program_id, atlas_pathway, major_source_url,
    pathway_confirmed: Boolean(pathway_confirmed),
  }));
  const conflicts = select(db, `
    SELECT record_type, record_key, field_name FROM matching_evidence
    WHERE status = 'conflict' AND record_type IN ('schools', 'programs')
  `);
  matchingCatalog = { schools, programs, conflicts };
  return matchingCatalog;
}

export async function loadMatchingOrigin(zip) {
  if (!zip) return null;
  const [row] = select(await getDatabase(),
    'SELECT latitude, longitude FROM matching_zcta WHERE zip_code = ?', [zip.slice(0, 5)]);
  return row ? [row.latitude, row.longitude] : null;
}

export async function loadMatchingDetails(schoolId, programId) {
  const db = await getDatabase();
  const scope = [schoolId, programId];
  const load = (table, key) => select(db, `
    SELECT record_json FROM matching_${table}
    WHERE school_id = ? AND (program_id IS NULL OR program_id = ?) ORDER BY ${key}
  `, scope).map(row => JSON.parse(row.record_json));
  const requirements = load('requirements', 'rule_id');
  const deadlines = load('deadlines', 'deadline_id');
  const evidence = select(db, `
    WITH records(record_type, record_key) AS (
      SELECT 'schools', school_id FROM matching_schools WHERE school_id = ?1
      UNION ALL SELECT 'programs', program_id FROM matching_programs
        WHERE school_id = ?1 AND program_id = ?2
      UNION ALL SELECT 'requirements', rule_id FROM matching_requirements
        WHERE school_id = ?1 AND (program_id IS NULL OR program_id = ?2)
      UNION ALL SELECT 'deadlines', deadline_id FROM matching_deadlines
        WHERE school_id = ?1 AND (program_id IS NULL OR program_id = ?2)
    )
    SELECT e.* FROM records r JOIN matching_evidence e USING (record_type, record_key)
    ORDER BY e.evidence_id
  `, scope);
  const sources = new Map();
  for (const row of evidence) {
    if (!sources.has(row.record_key)) sources.set(row.record_key, []);
    sources.get(row.record_key).push(row);
  }
  return { requirements, deadlines, sources };
}
