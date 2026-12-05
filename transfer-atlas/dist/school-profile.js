'use strict';

const schoolDollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const schoolPercent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 });
const schoolDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });

function formatSchoolMoney(value) {
  return Number.isFinite(value) ? schoolDollars.format(value) : '';
}

function formatSchoolRate(value) {
  return Number.isFinite(value) ? schoolPercent.format(value) : '';
}

function factList(facts, className = 'facts') {
  const items = facts.filter(([, value]) => value != null && value !== '');
  return items.length ? '<dl class="' + className + '">' + items.map(([label, value]) =>
    '<div><dt>' + esc(label) + '</dt><dd>' + esc(value) + '</dd></div>').join('') + '</dl>' : '';
}

function schoolLink(label, href) {
  if (!href) return '';
  try {
    const url = new URL(href);
    if (url.protocol !== 'https:' || url.username || url.password) return '';
    return '<a href="' + esc(url.href) + '" target="_blank" rel="noopener noreferrer">' + esc(label) + '</a>';
  } catch {
    return '';
  }
}

function readableLabel(value = '') {
  return value.replaceAll('_', ' ').replace(/\b(gpa|sat|act|toefl|ielts)\b/gi, match => match.toUpperCase());
}

function schoolSources(urls) {
  if (!urls.length) return '';
  return '<span class="school-sources">' + urls.map((url, index) =>
    schoolLink(urls.length === 1 ? 'Source' : 'Source ' + (index + 1), url)).join('') + '</span>';
}

function schoolRecordMeta(values) {
  const text = values.filter(Boolean).map(readableLabel).join(' · ');
  return text ? '<span class="school-record-meta">' + esc(text) + '</span>' : '';
}

function deadlineRecord(record) {
  const isoDate = record.date && /^\d{4}-\d{2}-\d{2}$/.test(record.date) ? new Date(record.date) : null;
  const date = isoDate && Number.isFinite(+isoDate) ? schoolDate.format(isoDate) : record.date;
  const schedule = [date, record.local_time, record.timezone].filter(Boolean).join(' ');
  return '<li>' + schoolRecordMeta([record.entry_term, record.deadline_type, record.applies_to]) +
    (schedule ? '<strong>' + esc(schedule) + '</strong> ' : '') +
    esc(record.published_wording) + schoolSources(record.sources) + '</li>';
}

function requirementRecord(record) {
  const title = record.subject || readableLabel(record.rule_type);
  const conditions = record.condition && !record.published_rule.includes(record.condition)
    ? '<span class="school-record-meta">' + esc(record.condition) + '</span>' : '';
  return '<li><strong>' + esc(title) + '</strong>' +
    schoolRecordMeta([record.applies_to, record.effective_term, record.stage, record.policy_or_strength]) +
    esc(record.published_rule) + conditions + schoolSources(record.sources) + '</li>';
}

function recordList(records, render) {
  return '<ul class="school-records">' + records.map(render).join('') + '</ul>';
}

function disclosed(label, body, extra = '') {
  return '<details class="profile-disclosure"' + extra + '><summary>' + esc(label) + '</summary><div class="disclosure-body">' + body + '</div></details>';
}

function schoolOverview(school, scope) {
  const location = [school.city, [school.state, school.zip].filter(Boolean).join(' ')].filter(Boolean).join(', ');
  const overview = [
    ['IPEDS Unit ID', school.unitid],
    ['Address', [school.street_address, location].filter(Boolean).join(', ')],
    ['Ownership', school.ownership_label],
    ['Campus setting', school.locale_label],
    ['Predominant degree', school.predominant_degree_label],
    ['Overall admission rate', formatSchoolRate(school.overall_admission_rate)],
    ['Pell Grant coverage', formatSchoolRate(school.pell_grant_rate)],
    ['Median earnings 6 years after entry', formatSchoolMoney(school.median_earnings_6yr_after_entry_usd)],
    ['Median earnings 6 years after graduation', formatSchoolMoney(school.median_earnings_6yr_after_graduation_usd)]
  ];
  const costs = factList([
    ['In-state tuition & fees', formatSchoolMoney(school.tuition_fees_in_state)],
    ['Out-of-state tuition & fees', formatSchoolMoney(school.tuition_fees_out_of_state)],
    ['On-campus room & board', formatSchoolMoney(school.room_board_on_campus)],
    ['Books & supplies', formatSchoolMoney(school.books_supplies)],
    ['Total on-campus cost, in-state', formatSchoolMoney(school.total_on_campus_in_state)],
    ['Total on-campus cost, out-of-state', formatSchoolMoney(school.total_on_campus_out_of_state)]
  ]);
  return '<section class="school-section"><h2>School overview</h2>' +
    (scope ? '<p class="subtle">Institution-wide statistics for ' + esc(school.school_name) + '.</p>' : '') +
    factList(overview) + '<p>' + schoolLink('School website', school.website_url) + '</p></section>' +
    '<section class="school-section"><h2>Cost of attendance</h2>' +
    (school.cost_academic_year ? '<p class="subtle">Academic year ' + esc(school.cost_academic_year) + '</p>' : '') +
    (costs || '<p class="subtle">Cost figures were unavailable in the supplied data.</p>') + '</section>';
}

function groupProgramRecords(records) {
  const byProgram = new Map();
  for (const record of records) {
    const id = record.program_id;
    if (id == null) continue;
    if (!byProgram.has(id)) byProgram.set(id, []);
    byProgram.get(id).push(record);
  }
  return byProgram;
}

const internationalRuleType = /^(?:english_proficiency|english_test_validity|english_score_report|foreign_credential|certified_translation|translation$|financial_certification|passport|visa_|sevis|i20|immigration_document|international_eligibility|citizenship_requirement)/i;
const internationalCondition = /\b(?:f[ -]?1|j[ -]?1|form i[ -]?20|i-20|sevis|visa|non[- ]native english|non[- ]english|english(?:[- ]language)? proficiency|not english|certified translation|foreign (?:credentials?|transcripts?|education|college|academic)|non[- ]u\.?s\.?|outside (?:the )?(?:u\.?s\.?|united states)|studied abroad)\b/i;
const sharedInternationalAudience = /\b(?:incl\.?|including)\s+international\b|\b(?:domestic|U\.S\.) and international\b|\binternational and domestic\b|^all transfer applicants\b/i;

// Keep the common policy in place and surface its distinct international clause.
const internationalAdmissionNotes = {
  '165015-R015': ['Interview option', /international applicants encouraged to use InitialView or Vericant[^;]+/i],
  '217156-R004': ['Entry terms', /Spring entry is open only to U\.S\. citizens and permanent residents; fall entry open to U\.S\. citizens, permanent residents, and international students\./i],
  '190150-R091': ['Financial aid review', /need-aware for international aid applicants\./i],
  '128902-R012': ['Interview option for applicants outside the U.S.', /applicants outside U\.S\. may submit InitialView interview/i],
  '230959-R026': ['Financial aid application', /international transfer students must file the CSS Profile\./i],
  '196866-R018': ['SAT or ACT', /The SAT or ACT is strongly recommended for international applicants\./i],
  '196866-R027': ['Financial aid', /international funding is limited\./i],
  '196866-R032': ['LIM program eligibility', /international students ineligible\./i],
  '216597-R019': ['Financial aid', /Aid is not offered to international transfers\./i],
  '130697-R038': ['English testing for the BLS program', /TOEFL if applicable/i],
  '197708-R011': ['SAT or ACT', /International page: SAT\/ACT optional except Honors applicants \(SAT code 2990, ACT 2992\)\./i]
};

function isInternationalRecord(record) {
  const audience = record.applies_to || '';
  return internationalRuleType.test(record.rule_type || '') ||
    [audience, record.subject, record.condition].some(value => internationalCondition.test(value || '')) ||
    (/\binternational\b/i.test(audience) && !sharedInternationalAudience.test(audience));
}

function splitInternationalRecords(records) {
  const general = [];
  const international = [];
  for (const record of records) {
    if (isInternationalRecord(record)) {
      international.push(record);
      continue;
    }
    general.push(record);
    const note = internationalAdmissionNotes[record.rule_id];
    if (!note) continue;
    const excerpt = note[1].exec(record.published_rule) || note[1].exec(record.condition || '');
    if (excerpt) {
      international.push({ ...record, subject: note[0], applies_to: null, condition: null, published_rule: excerpt[0] });
    }
  }
  return { general, international };
}

function schoolProgramTitle(program) {
  return [program.catalog_major_name, program.award].filter(Boolean).join(' · ');
}

function renderSchoolProgram(program, requirements, deadlines) {
  const title = schoolProgramTitle(program);
  const reviewLabels = {
    rules_found: 'Requirements recorded',
    needs_review: 'Requirements need review',
    not_published: 'Program requirements were not published in the reviewed materials',
    explicitly_no_additional_rules: 'The reviewed materials state there are no additional program requirements'
  };
  const body = factList([
    ['CIP code', program.cip4],
    ['Degree level', program.credential_level === 3 ? "Bachelor’s degree" : program.credential_level],
    ['Pathway', program.pathway],
    ['Transfer availability', program.transfer_availability && readableLabel(program.transfer_availability)]
  ]) +
    (reviewLabels[program.rule_review_status] ? '<p class="subtle">' + reviewLabels[program.rule_review_status] + '</p>' : '') +
    (program.catalog_url ? '<p>' + schoolLink('Program catalog', program.catalog_url) + '</p>' : '') +
    (deadlines.length ? '<h4>Program deadlines</h4>' + recordList(deadlines, deadlineRecord) : '') +
    (requirements.length ? '<h4>Program requirements</h4>' + recordList(requirements, requirementRecord) : '');
  const search = [title, program.cip4, program.pathway].filter(Boolean).join(' ').toLowerCase();
  return disclosed(title, body, ' data-program="' + esc(search) + '"');
}

function renderFields(rows) {
  return '<div class="school-table-wrap"><table class="school-table"><thead><tr>' +
    '<th scope="col">Field of study</th><th scope="col">CIP code</th><th scope="col">Credential</th></tr></thead><tbody>' +
    rows.map(row => '<tr><td>' + esc(row.cip_title) + '</td><td>' + esc(row.cip4) + '</td><td>' +
      esc(row.credential_label) + '</td></tr>').join('') + '</tbody></table></div>';
}

function schoolPrograms(programs) {
  if (!programs.length) return '';
  const filter = programs.length > 1 ?
    '<label class="search"><span class="sr">Search programs in this pathway</span><input data-program-search type="search" placeholder="Search programs or CIP codes"></label>' +
    '<p class="result-count" data-program-count role="status">' + programs.length + ' programs</p>' : '';
  const list = '<div class="school-programs">' +
    programs.map(({ program, requirements, deadlines }) => renderSchoolProgram(program, requirements.general, deadlines.general)).join('') + '</div>';
  return '<div class="pathway-programs">' + disclosed('Bachelor’s programs (' + programs.length + ')', filter + list) + '</div>';
}

function internationalRequirements(requirements, deadlines, programs) {
  const programSections = programs.map(entry => {
    const programRequirements = entry.requirements.international;
    const programDeadlines = entry.deadlines.international;
    if (!programRequirements.length && !programDeadlines.length) return '';
    return '<h4>' + esc(schoolProgramTitle(entry.program)) + '</h4>' +
      (programDeadlines.length ? '<h5>Application deadlines</h5>' + recordList(programDeadlines, deadlineRecord) : '') +
      (programRequirements.length ? '<h5>Requirements</h5>' + recordList(programRequirements, requirementRecord) : '');
  }).join('');
  if (!requirements.length && !deadlines.length && !programSections) return '';
  return disclosed('International student requirements',
    (deadlines.length ? '<h4>International application deadlines</h4>' + recordList(deadlines, deadlineRecord) : '') +
    (requirements.length ? '<h4>Requirements and documents</h4>' + recordList(requirements, requirementRecord) : '') +
    programSections, ' data-international-requirements');
}

function renderAdmission(pathway, requirements, deadlines, open) {
  const routeRequirements = splitInternationalRecords(pathway.requirements);
  const routeDeadlines = splitInternationalRecords(pathway.deadlines);
  const programs = pathway.catalog.map(program => ({
    program,
    requirements: splitInternationalRecords(requirements.get(program.program_id) || []),
    deadlines: splitInternationalRecords(deadlines.get(program.program_id) || [])
  }));
  const international = internationalRequirements(routeRequirements.international, routeDeadlines.international, programs);
  const official = schoolLink('Official admissions information', pathway.url);
  const body = (pathway.description ? '<p>' + esc(pathway.description) + '</p>' : '') +
    (pathway.entryTerm ? factList([['Entry term in source', pathway.entryTerm]]) : '') +
    (official ? '<p>' + official + '</p>' : '') +
    (routeDeadlines.general.length ? '<h3>Application deadlines</h3>' + recordList(routeDeadlines.general, deadlineRecord) : '') +
    (routeRequirements.general.length || international ? '<h3>Admission requirements</h3>' + international +
      (routeRequirements.general.length ? recordList(routeRequirements.general, requirementRecord) : '') : '') +
    schoolPrograms(programs);
  return disclosed(pathway.title, body, open ? ' open' : '');
}

function renderSchoolProfile(profile, college) {
  const scope = college.profile.programScope;
  const bachelor = profile.fields_of_study.filter(row => row.credential_level === 3);
  const requirements = groupProgramRecords(profile.requirements);
  const deadlines = groupProgramRecords(profile.deadlines);
  const pathways = admissionPathways(profile, college);
  const fields = bachelor.length ? '<div class="pathway-fields">' + disclosed('Reported bachelor’s fields of study (' + bachelor.length + ')',
    '<p class="subtle">Institution-wide fields reported to College Scorecard.</p>' + renderFields(bachelor)) + '</div>' : '';
  return schoolOverview(profile.school, scope) + '<section class="school-section"><h2>Transfer requirements</h2>' +
    (profile.school.admissions_review_status === 'needs_review'
      ? '<p class="subtle">Application dates and requirements in this dataset are partial. Check the official transfer page for current details.</p>' : '') +
    (profile.school.catalog_inventory_status === 'needs_review' ? '<p class="subtle">The catalog list is partial and still under review.</p>' : '') +
    '<div class="admission-pathways">' + pathways.map(path => renderAdmission(path, requirements, deadlines, pathways.length === 1)).join('') +
    '</div>' + fields + '</section>';
}

async function loadSchoolProfile(container, college) {
  try {
    const profile = await window.loadSchoolData(college.profile.key);
    if (!container.isConnected) return;
    container.innerHTML = renderSchoolProfile(profile, college);
    for (const search of container.querySelectorAll('[data-program-search]')) {
      const catalog = search.closest('.pathway-programs');
      const programs = catalog.querySelectorAll('[data-program]');
      const count = catalog.querySelector('[data-program-count]');
      search.addEventListener('input', () => {
        const query = search.value.trim().toLowerCase();
        let visible = 0;
        for (const program of programs) {
          program.hidden = !program.dataset.program.includes(query);
          if (!program.hidden) visible++;
        }
        count.textContent = visible + (visible === 1 ? ' program' : ' programs');
      });
    }
  } catch {
    if (!container.isConnected) return;
    container.innerHTML = '<p class="subtle" role="status">School data could not load. <button class="mini" type="button">Try again</button></p>';
    container.querySelector('button').addEventListener('click', () => {
      container.innerHTML = '<p class="subtle" role="status">Loading school data…</p>';
      loadSchoolProfile(container, college);
    });
  }
}
