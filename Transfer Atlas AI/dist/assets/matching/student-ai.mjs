const endpoint = '/api/student-ai';
const reasons = {
  catalog_major: 'The selected major appears in the program catalog.',
  published_pathway: 'The catalog includes a transfer pathway to review.',
  preferred_state: 'The school is in one of your preferred states.',
  published_budget: 'Both published tuition scenarios fall within your stated preference. Check the listed cost year.',
  verify_pathway: 'Confirm the pathway or outstanding match condition with the school.',
};
const questionText = {
  budget_as_limit: ['Use your acceptable annual tuition as a hard maximum?', 'Set this hard tuition maximum', 'Keep it as a preference'],
  require_preferred_states: ['Require a school to be in one of your preferred states?', 'Only include my preferred states', 'Keep other states available'],
  pathway_preference: ['Which transfer path would you like the shortlist to prioritize?', 'Prefer direct entry', 'Consider pathways with an additional application'],
};
const errors = {
  unconfigured: 'AI is off. Add your own key to .env.local and restart the local website.',
  auth_error: 'OpenAI rejected the local API key. Check the key and restart Transfer Atlas.',
  model_access: 'OpenAI denied access to the configured model. Check OPENAI_MODEL and your project permissions.',
  insufficient_quota: 'The OpenAI project is out of credits or has reached its spend limit. Check API billing and usage limits.',
  provider_request_error: 'OpenAI rejected the AI request. Check that OPENAI_MODEL supports Structured Outputs.',
  network_error: 'The local server could not connect to OpenAI. Check your internet connection or proxy.',
  tls_error: 'The local server could not verify the connection to OpenAI. Check the certificates used by your Python installation.',
  unavailable: 'OpenAI is temporarily unavailable. Your local matches are available below.',
  invalid_request: 'The AI request could not use these matches. Run Find matches again and retry.',
  rate_limited: 'OpenAI is at its rate or usage limit. Your local matches are available below.',
  timeout: 'The AI request timed out. Your local matches are available below.',
  invalid_output: 'The AI response could not be verified. Your local matches are available below.',
  refused: 'The AI could not complete this request. Your local matches are available below.',
};

function block(tag, text, className) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function button(text) {
  const node = block('button', text, 'match-button student-ai-button');
  node.type = 'button';
  return node;
}

function select(label, entries, name) {
  const wrapper = block('label', label, 'student-ai-field');
  const control = block('select');
  control.setAttribute('aria-label', label);
  if (name) control.name = name;
  for (const [value, text] of entries) {
    const option = block('option', text);
    option.value = value;
    control.append(option);
  }
  wrapper.append(control);
  return { wrapper, control };
}

function numeric(label, max, name) {
  const wrapper = block('label', label, 'student-ai-field');
  const control = block('input');
  Object.assign(control, { type: 'number', min: 0, max, step: 'any', name });
  wrapper.append(control);
  return { wrapper, control };
}

export function eligibleRows(results) {
  return results.ranked.flat().filter(row => row.program && !row.checks.some(check => check.status === 'fail'));
}

function bucket(row) {
  return row.checks.some(check => check.status === 'unknown') ||
    !row.availability || ['unknown', 'closed'].includes(row.availability) ? 'review' : 'initial';
}

export function selectAiPool(results) {
  const rows = eligibleRows(results);
  const initial = rows.filter(row => bucket(row) === 'initial');
  const review = rows.filter(row => bucket(row) === 'review');
  const selected = new Map();
  const counts = new Map();
  function take(source, maximum) {
    let added = 0;
    for (const row of source) {
      if (added >= maximum || selected.size >= 15) break;
      const sid = row.school.school_id;
      if (selected.has(row.id) || (counts.get(sid) ?? 0) >= 2) continue;
      selected.set(row.id, row);
      counts.set(sid, (counts.get(sid) ?? 0) + 1);
      added++;
    }
  }
  take(initial, 12);
  take(review, 3);
  take(initial, 15);
  take(review, 15);
  return [...selected.values()].sort((a, b) => a.id < b.id ? -1 : Number(a.id > b.id));
}

function availableQuestions(profile, pool) {
  if (pool.length < 2) return [];
  const ids = [];
  const fees = pool.flatMap(({ school }) => [school.tuition_fees_in_state, school.tuition_fees_out_of_state])
    .filter(Number.isFinite);
  if (profile.tuition_max === null && Number.isFinite(profile.tuition_acceptable) &&
      fees.some(value => value <= profile.tuition_acceptable) && fees.some(value => value > profile.tuition_acceptable)) {
    ids.push('budget_as_limit');
  }
  const preferred = new Set(profile.preferred_states);
  if (profile.priority_order[0] !== 'geography' && !profile.require_preferred_state &&
      pool.some(row => preferred.has(row.school.state)) &&
      pool.some(row => row.school.state && !preferred.has(row.school.state))) {
    ids.push('require_preferred_states');
  }
  if (pool.some(row => row.availability === 'direct') &&
      pool.some(row => ['pre_major', 'restricted', 'separate_application'].includes(row.availability))) {
    ids.push('pathway_preference');
  }
  return ids;
}

function term(profile) {
  return Number.isInteger(profile.application_year) && ['spring', 'summer', 'fall', 'winter'].includes(profile.application_term)
    ? profile.application_year + '-' + profile.application_term : null;
}

async function request(body, signal) {
  const timed = AbortSignal.timeout(15_000);
  try {
    const response = await fetch(endpoint, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, redirect: 'error',
      cache: 'no-store', signal: AbortSignal.any([signal, timed]), body: JSON.stringify(body),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error);
    return result;
  } catch (error) {
    if (timed.aborted && !signal.aborted) throw new Error('timeout');
    throw error;
  }
}

function sourceLinks(sources = []) {
  const list = block('ul', null, 'student-ai-sources');
  const seen = new Set();
  for (const source of sources) {
    let url;
    try { url = new URL(source.url); } catch { continue; }
    if (!['http:', 'https:'].includes(url.protocol) || seen.has(url.href)) continue;
    seen.add(url.href);
    const item = block('li');
    const link = block('a', url.hostname);
    Object.assign(link, { href: url.href, target: '_blank', rel: 'noopener noreferrer' });
    item.append(link);
    if (source.checked_on) item.append(' · Checked ' + source.checked_on);
    if (source.status === 'conflict') item.append(' · Source conflict');
    list.append(item);
  }
  return list;
}

function recordList(records, selectedTerm) {
  if (!records.length) return block('p', 'Ask the school to confirm transfer availability and requirements for your term.');
  const list = block('ol', null, 'student-ai-records');
  for (const record of records) {
    const item = block('li');
    const scope = record.scope === 'program' ? 'Program' : 'School';
    const parts = [scope, record.stage?.replaceAll('_', ' '), record.term ?? 'Term not recorded'];
    if (record.date) parts.push(record.date);
    if (record.term && selectedTerm && record.term !== selectedTerm) parts.push('Different entry term');
    if (record.conflict) parts.push('Source conflict');
    item.append(block('strong', parts.filter(Boolean).join(' · ')), block('p', record.text || 'Wording unavailable'));
    for (const condition of new Set([record.applies_to, record.condition, record.applicant_condition].filter(Boolean))) {
      item.append(block('p', condition, 'student-ai-muted'));
    }
    const links = sourceLinks(record.sources);
    item.append(links.childElementCount ? links : block('p', 'No direct source link in this snapshot.', 'student-ai-muted'));
    list.append(item);
  }
  return list;
}

function cardTitle(card) {
  const suffix = [card.major, card.award].filter(Boolean).join(' · ');
  return suffix ? card.school + ' — ' + suffix : card.school;
}

function shortlistView(items, selectedTerm) {
  const section = block('div', null, 'student-ai-output');
  const heading = items.every(item => item.card.group === 'review') ? 'Shortlist to verify' : 'AI shortlist';
  section.append(block('h4', heading), block('p', 'Your original matches and scores are shown below.', 'student-ai-muted'));
  const list = block('ol', null, 'student-ai-list');
  for (const { card, reason_codes, records } of items) {
    const item = block('li', null, 'student-ai-item');
    item.append(block('h5', cardTitle(card)),
      block('p', card.pathway ?? 'Transfer pathway to verify', 'student-ai-muted'),
      block('p', 'Your entry goal: ' + (selectedTerm ?? 'not specified') +
        (card.group === 'review' ? ' · Confirm outstanding conditions' : ''), 'student-ai-muted'));
    if (reason_codes.some(code => reasons[code])) {
      const reasonList = block('ul', null, 'student-ai-records');
      for (const code of reason_codes) if (reasons[code]) reasonList.append(block('li', reasons[code]));
      item.append(reasonList);
    }
    const details = block('details');
    details.append(block('summary', 'What to verify'), recordList(records, selectedTerm), sourceLinks(card.sources));
    item.append(details);
    list.append(item);
  }
  section.append(list);
  return section;
}

function academicsForm() {
  const root = block('details', null, 'student-ai-academics');
  root.append(block('summary', 'Optional academic details'));
  const completed = numeric('Completed credits', 400, 'completed');
  const expected = numeric('Expected credits at entry', 400, 'expected');
  const unit = select('Credit unit', [['', 'Choose…'], ['semester', 'Semester'], ['quarter', 'Quarter']]);
  const examType = select('Exam', [['', 'None'], ...Object.keys({ TOEFL_iBT: 120, IELTS_Academic: 9, Duolingo: 160, SAT: 1600, ACT: 36 })
    .map(id => [id, id.replaceAll('_', ' ')])]);
  const examScore = numeric('Exam score', 1600, 'exam');
  const pairs = block('div', null, 'student-ai-grid');
  pairs.append(completed.wrapper, expected.wrapper, unit.wrapper, examType.wrapper, examScore.wrapper);
  root.append(pairs);
  const courses = block('div');
  const add = button('Add a course');
  const rows = [];
  root.append(courses, add, block('p', 'Enter a course code and optional US letter grade. These are self-reported details.', 'student-ai-muted'));
  add.addEventListener('click', () => {
    const row = block('div', null, 'student-ai-course');
    const codeLabel = block('label', 'Course code', 'student-ai-field');
    const code = block('input');
    Object.assign(code, { maxLength: 14, placeholder: 'ENG 101' });
    codeLabel.append(code);
    const state = select('Status', [['completed', 'Completed'], ['in_progress', 'In progress']]);
    const credits = numeric('Course credits', 20);
    const grade = select('US letter grade', [['', 'Unknown'], ...['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-', 'F', 'P'].map(value => [value, value])]);
    state.control.addEventListener('change', () => {
      grade.control.disabled = state.control.value === 'in_progress';
      if (grade.control.disabled) grade.control.value = '';
    });
    const remove = button('Remove course');
    row.append(codeLabel, state.wrapper, credits.wrapper, grade.wrapper, remove);
    courses.append(row);
    const record = { code, state: state.control, credits: credits.control, grade: grade.control };
    rows.push(record);
    add.disabled = rows.length >= 8;
    remove.addEventListener('click', () => {
      rows.splice(rows.indexOf(record), 1);
      row.remove();
      add.disabled = false;
      add.focus();
    });
    code.focus();
  });
  function value() {
    const data = {};
    const fields = [[completed.control, 'credits_completed'], [expected.control, 'credits_expected']];
    for (const [control, key] of fields) if (control.value !== '') {
      if (!control.checkValidity()) throw Error('academics');
      data[key] = control.valueAsNumber;
    }
    if (data.credits_completed !== undefined || data.credits_expected !== undefined) {
      if (!unit.control.value || data.credits_completed > data.credits_expected) throw Error('academics');
      data.credit_unit = unit.control.value;
    }
    if (examType.control.value || examScore.control.value) {
      const max = { TOEFL_iBT: 120, IELTS_Academic: 9, Duolingo: 160, SAT: 1600, ACT: 36 }[examType.control.value];
      if (max === undefined || examScore.control.value === '' || !examScore.control.checkValidity() ||
          examScore.control.valueAsNumber > max) throw Error('academics');
      data.exam = { type: examType.control.value, score: examScore.control.valueAsNumber };
    }
    if (rows.length) data.courses = rows.map(row => {
      const code = row.code.value.trim().toUpperCase();
      if (!/^[A-Z]{2,6} ?[0-9]{1,5}[A-Z]?$/.test(code) || !row.credits.checkValidity()) throw Error('academics');
      return { code, status: row.state.value, credits: row.credits.value === '' ? null : row.credits.valueAsNumber,
        grade: row.grade.value || null };
    });
    return data;
  }
  return { root, value };
}

export function mountStudentAi(initial, applyAnswers) {
  if (!document.querySelector('link[data-student-ai-style]')) {
    const stylesheet = document.createElement('link');
    stylesheet.rel = 'stylesheet';
    stylesheet.href = new URL('./student-ai.css', import.meta.url).href;
    stylesheet.dataset.studentAiStyle = '';
    document.head.append(stylesheet);
  }
  let current = initial;
  let active = true;
  let busy = false;
  const signal = new AbortController();
  const element = block('section', null, 'student-ai');
  element.setAttribute('aria-labelledby', 'student-ai-heading');
  const heading = block('h3', 'AI Transfer Assistant');
  heading.id = 'student-ai-heading';
  const mode = select('Use AI with', [['public', 'Public data only'],
    ['personalized', 'Include my preferences']]);
  const academic = academicsForm();
  const disclosure = block('p', 'Start with public data or include your GPA, budget, preferred states, and optional coursework, credits and exam scores. Relevant fields are sent to OpenAI only when you run the assistant.', 'student-ai-muted');
  const start = button('Build an AI shortlist');
  start.classList.add('student-ai-primary');
  const lookup = select('School and program', [['', 'Choose a matched program']]);
  const explain = button('Explain published requirements');
  const publicQuery = block('details', null, 'student-ai-academics');
  publicQuery.append(block('summary', 'Look up a matched program'), lookup.wrapper, explain);
  const status = block('p', null, 'student-ai-status');
  status.setAttribute('role', 'status');
  const output = block('div', null, 'student-ai-content');
  const actions = block('div', null, 'student-ai-controls');
  actions.append(mode.wrapper, start);
  element.append(heading, disclosure, actions, academic.root, publicQuery, status, output);
  academic.root.hidden = true;
  mode.control.addEventListener('change', () => { academic.root.hidden = mode.control.value !== 'personalized'; });
  const rows = () => eligibleRows(current.results);
  function loadChoices() {
    lookup.control.replaceChildren(new Option('Choose a matched program', ''));
    const schools = new Set();
    for (const row of rows()) {
      if (!schools.has(row.school.school_id)) {
        schools.add(row.school.school_id);
        lookup.control.add(new Option((row.school.atlas_name ?? row.school.school_name) + ' — school-wide requirements',
          'school:' + row.school.school_id));
      }
      lookup.control.add(new Option((row.school.atlas_name ?? row.school.school_name) + ' — ' +
        row.program.catalog_major_name, row.id));
    }
  }
  loadChoices();

  let enabled = false;
  function setControls() {
    start.disabled = !enabled || busy || !rows().length;
    explain.disabled = !enabled || busy || !lookup.control.value;
    mode.control.disabled = busy;
  }
  lookup.control.addEventListener('change', setControls);
  setControls();
  fetch(endpoint, { cache: 'no-store', signal: AbortSignal.any([signal.signal, AbortSignal.timeout(3000)]) })
    .then(response => response.ok ? response.json() : null)
    .then(config => {
      if (!active) return;
      enabled = config?.enabled === true;
      if (!enabled) status.textContent = errors.unconfigured;
      else if (!rows().length) status.textContent = 'There are no matched programs for AI to compare. Update your preferences to try again.';
      setControls();
    }).catch(() => { if (active) status.textContent = errors.unconfigured; });

  const base = (task, selectedMode = 'public') => ({ version: 1, task, mode: selectedMode, locale: 'en', term: term(current.profile) });
  function requestFor(task, pool, mode, student, questionIds = []) {
    return request({ ...base(task, mode), student, question_ids: questionIds,
      candidates: pool.map(row => ({ school_id: row.school.school_id, program_id: row.id, group: bucket(row) })) }, signal.signal);
  }

  function setError(error) {
    if (!active) return;
    status.textContent = error.message === 'academics'
      ? 'Check the optional course, credit or exam fields before continuing.'
      : errors[error.message] ?? 'The AI assistant is unavailable. Your local matches are available below.';
    status.focus?.();
  }

  start.addEventListener('click', async () => {
    if (!active || busy) return;
    let student = {};
    const selectedMode = mode.control.value;
    try {
      if (selectedMode === 'personalized') {
        student = academic.value();
        if (Number.isFinite(current.profile.gpa)) student.gpa = current.profile.gpa;
        if (Number.isFinite(current.profile.tuition_acceptable)) student.tuition_acceptable = current.profile.tuition_acceptable;
        if (current.profile.preferred_states.length) student.preferred_states = current.profile.preferred_states;
      }
    } catch (error) { setError(error); return; }
    busy = true;
    setControls();
    output.replaceChildren();
    let pool = selectAiPool(current.results);
    try {
      const questionIds = selectedMode === 'personalized' ? availableQuestions(current.profile, pool) : [];
      if (questionIds.length) {
        status.textContent = 'Choosing follow-up questions…';
        const proposal = await requestFor('select_followups', pool, selectedMode, student, questionIds).catch(error => {
          if (signal.signal.aborted || !['invalid_output', 'refused'].includes(error.message)) throw error;
          return { question_ids: [] };
        });
        if (!active) return;
        const selected = proposal.question_ids;
        if (!Array.isArray(selected) || selected.length > 3 || new Set(selected).size !== selected.length ||
            selected.some(id => !questionIds.includes(id))) throw Error('invalid_output');
        if (selected.length) {
          status.textContent = 'Review your choices or skip to the shortlist.';
          const answers = await followups(output, selected, current.profile, signal.signal);
          if (!active) return;
          if (answers.pathway_preference) student.pathway_preference =
            answers.pathway_preference === 'yes' ? 'direct_preferred' : 'open_to_steps';
          if (answers.budget_as_limit === 'yes' || answers.require_preferred_states === 'yes') {
            status.textContent = 'Updating your local matches…';
            const updated = await applyAnswers(answers);
            if (!active || !updated) return;
            current = updated;
            pool = selectAiPool(current.results);
            loadChoices();
          }
        }
      }
      if (!active) return;
      output.replaceChildren();
      if (!pool.length) {
        status.textContent = 'The updated conditions left no programs to compare. Review your local results below.';
        return;
      }
      status.textContent = 'Comparing matched programs…';
      const data = await requestFor('recommend_shortlist', pool, selectedMode, student);
      if (!active) return;
      const ids = new Set(pool.map(row => row.id));
      if (!Array.isArray(data.shortlist) || data.shortlist.length < 1 || data.shortlist.length > 5 ||
          data.shortlist.some(item => !ids.has(item.card?.id))) throw Error('invalid_output');
      output.append(shortlistView(data.shortlist, term(current.profile)));
      status.textContent = 'Shortlist ready.';
    } catch (error) { setError(error); }
    finally { busy = false; if (active) setControls(); }
  });

  explain.addEventListener('click', async () => {
    const value = lookup.control.value;
    const schoolOnly = value.startsWith('school:');
    const row = rows().find(item => schoolOnly ? item.school.school_id === value.slice(7) : item.id === value);
    if (!row || busy || !active) return;
    busy = true;
    setControls();
    output.replaceChildren();
    status.textContent = 'Reading published requirements…';
    try {
      const data = await request({ ...base('explain_public_requirements'), school_id: row.school.school_id,
        program_id: schoolOnly ? null : row.id }, signal.signal);
      if (!active) return;
      const result = block('div', null, 'student-ai-output');
      result.append(block('h4', cardTitle(data.card)), recordList(data.records, term(current.profile)), sourceLinks(data.card.sources));
      output.append(result);
      status.textContent = 'Published requirements ready.';
    } catch (error) { setError(error); }
    finally { busy = false; if (active) setControls(); }
  });

  return { element, dispose() { active = false; signal.abort(); element.remove(); } };
}

function followups(output, questions, profile, signal) {
  return new Promise(resolve => {
    const review = block('div', null, 'student-ai-output');
    review.append(block('h4', 'Before comparing your options'));
    const fields = questions.map(id => {
      let [label, yes, no] = questionText[id];
      if (id === 'budget_as_limit') yes += ' (' + new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
        .format(profile.tuition_acceptable) + ')';
      const field = select(label, [['', 'Skip'], ['yes', yes], ['no', no]]);
      review.append(field.wrapper);
      return [id, field.control];
    });
    const actions = block('div', null, 'student-ai-controls');
    const submit = button('Confirm answers and compare');
    const skip = button('Skip questions');
    actions.append(submit, skip);
    review.append(actions);
    output.replaceChildren(review);
    const onAbort = () => finish({});
    function finish(answers) {
      signal.removeEventListener('abort', onAbort);
      resolve(answers);
    }
    submit.addEventListener('click', () => finish(Object.fromEntries(fields.map(([id, control]) => [id, control.value]))), { once: true });
    skip.addEventListener('click', () => finish({}), { once: true });
    signal.addEventListener('abort', onAbort, { once: true });
    fields[0][1].focus();
  });
}
