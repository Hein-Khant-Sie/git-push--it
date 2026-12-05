import { parsePublishedRanks, groupPublishedRanks } from './published-ranks.mjs';
import { buildMajorChoices, findMajorChoices, simpleMajorName } from './major-picker.mjs?v=popular-1';
import { bindTuitionSlider, tuitionSlider } from './tuition-slider.mjs?v=tuition-slider-2';
import { loadMatchingCatalog, loadMatchingOrigin, loadMatchingDetails } from '../atlas-data.mjs?v=conflict-fields-1';
import { normalizeName, matchSchools, validateMatchingProfile, compareGpa } from './engine.mjs?v=priority-order-1';
import { aiAvailable, explainPublicRequirements } from './public-ai.mjs';
import { mountStudentAi } from './student-ai.mjs';

const escape = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const safeUrl = value => {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
};

function cunyTransferNote(school) {
  if (school.institution_system !== 'CUNY') return '';
  return '<p class="match-cuny-note"><strong>Transfer within CUNY</strong><br>' +
    'CUNY offers a streamlined transfer process between its colleges. ' +
    '<a href="https://www.cuny.edu/admissions/undergraduate/transfer/transfer-between-cunys/" ' +
    'target="_blank" rel="noopener noreferrer">Check course equivalencies and transfer steps</a>.</p>';
}

const defaultPriorities = ['major', 'tuition', 'geography'];
const rankWeights = [45, 35, 20];
const pageSize = 10;
let active;

export function mountMatching(slot, seed) {
  if (!active || active.seed !== seed) active = { seed, page: createPage(seed) };
  slot.replaceChildren(active.page);
}

function createPage(seed) {
  const page = document.createElement('section');
  page.className = 'page match-page';
  let catalog;
  let names = new Map();
  const selectedMajors = [];
  const priorityOrder = [...defaultPriorities];
  let tuitionControl;
  let profile;
  let results;
  let sortMode = 'fit';
  let publishedRanks = new Map();
  let runId = 0;
  let studentAi;
  let studentAiResults;
  let updatingFromAi = false;

  function clearStudentAi() {
    studentAi?.dispose();
    studentAi = undefined;
  }

  async function applyStudentAiAnswers(answers) {
    if (!results || !profile || !page.isConnected) return null;
    const values = snapshot();
    if (answers.budget_as_limit === 'yes') {
      values.tuition_cap_enabled = true;
      values.tuition_max = profile.tuition_acceptable;
      values.tuition_manual = true;
    }
    if (answers.require_preferred_states === 'yes') {
      values.preferred_states = profile.preferred_states.join(', ');
      values.preferred_states_required = true;
    }
    updatingFromAi = true;
    try {
      render(values, page.querySelector('.match-advanced').open);
      const expectedRun = runId + 1;
      await runMatches(page.querySelector('form'), true);
      return runId === expectedRun && results ? { profile, results } : null;
    } finally {
      updatingFromAi = false;
    }
  }
  const checklist = new Map();

  const labels = () => ({
    major: 'Major', tuition: 'Tuition', geography: 'Location',
    state: 'State', distance: 'Distance',
    pathway: 'Transfer pathway', unknown: 'Unknown',
    in_state: 'In-state', out_of_state: 'Out-of-state',
    pass: 'Met', fail: 'Unmet',
    spring: 'Spring', summer: 'Summer', fall: 'Fall', winter: 'Winter',
  });
  const button = (text, attrs = '') => '<button type="button" class="match-button" ' + attrs + '>' + text + '</button>';
  const option = (value, text) => '<option value="' + escape(value) + '">' + escape(text) + '</option>';
  const input = (key, text, attrs = '') =>
    '<label class="match-field"><span>' + text + '</span><input name="' + key + '" ' + attrs + '></label>';
  const number = (key, text, attrs = '') => input(key, text, 'type="number" min="0" step="any" ' + attrs);
  const checkbox = (key, text) =>
    '<label class="match-check"><input type="checkbox" name="' + key + '">' + text + '</label>';
  const select = (key, text, options, attrs = '') =>
    '<label class="match-field"><span>' + text + '</span><select name="' + key + '" ' + attrs + '>' +
    options.map(([value, label]) => option(value, label)).join('') + '</select></label>';
  const fieldset = (title, body) => '<fieldset><legend>' + title + '</legend>' + body + '</fieldset>';
  const pair = (...fields) => '<div class="match-pair">' + fields.join('') + '</div>';
  const note = text => '<p class="match-note">' + text + '</p>';

  function majorPicker() {
    return '<div class="match-picker" data-picker="major">' +
      '<label class="match-field"><span>Preferred majors</span>' +
      '<input type="search" placeholder="Search all majors, including specialties" aria-describedby="match-major-required" data-major-search autocomplete="off"></label>' +
      '<div class="match-picker-options"><select aria-label="Catalog majors" aria-describedby="match-major-required" data-major-options></select>' +
      '</div><p class="match-note" id="match-major-required">Choose at least one major to see matches.</p>' +
      '<ul class="match-selected" aria-label="Selected majors" data-selected></ul></div>';
  }

  function priorityList(factorLabels) {
    return '<ol class="match-priorities" role="list" data-priorities>' + priorityOrder.map(key =>
      '<li class="match-priority" data-priority="' + key + '">' +
      '<button type="button" class="match-priority-button" aria-pressed="false" aria-describedby="match-priorities-help">' +
      factorLabels[key] + '</button></li>'
    ).join('') + '</ol><p class="sr" data-priority-status aria-live="polite"></p>';
  }

  function bindPriorities(list) {
    const status = list.nextElementSibling;
    const position = row => priorityOrder.indexOf(row.dataset.priority);
    const buttonOf = row => row.querySelector('button');
    let selected;
    let drag;

    function updateLabels() {
      for (const [index, row] of [...list.children].entries()) {
        const button = buttonOf(row);
        button.setAttribute('aria-label', button.textContent + ', position ' + (index + 1) + ' of ' + list.children.length);
      }
    }

    function select(row) {
      if (selected) buttonOf(selected).setAttribute('aria-pressed', 'false');
      selected = row;
      if (selected) buttonOf(selected).setAttribute('aria-pressed', 'true');
    }

    function move(row, next) {
      const previous = position(row);
      if (previous === next) return;
      const target = list.children[next];
      if (next < previous) target.before(row);
      else target.after(row);
      priorityOrder.splice(previous, 1);
      priorityOrder.splice(next, 0, row.dataset.priority);
      clearStudentAi();
      updateLabels();
    }

    function announceMove(row) {
      const control = buttonOf(row);
      control.focus({ preventScroll: true });
      status.textContent = control.textContent + ' moved to position ' + (position(row) + 1) + '.';
    }

    function activate(row) {
      const control = buttonOf(row);
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        control.animate(
          [{ transform: 'scale(.97)' }, { transform: 'scale(1.025)', offset: .55 }, { transform: 'scale(1)' }],
          { duration: 220, easing: 'ease-out' }
        );
      }
      if (selected && selected !== row) {
        const moving = selected;
        select();
        move(moving, position(row));
        announceMove(moving);
      } else {
        select(selected === row ? undefined : row);
      }
    }

    updateLabels();
    list.addEventListener('click', event => {
      const row = event.target.closest('[data-priority]');
      // Keyboard and assistive technology clicks do not run the pointer gesture.
      if (row && event.detail === 0) activate(row);
    });
    list.addEventListener('keydown', event => {
      const row = event.target.closest('[data-priority]');
      if (!row) return;
      if (event.key === 'Escape') {
        select();
        return;
      }
      if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
      event.preventDefault();
      const current = position(row);
      const next = current + (event.key === 'ArrowUp' ? -1 : 1);
      if (next < 0 || next >= priorityOrder.length) return;
      select();
      move(row, next);
      announceMove(row);
    });

    list.addEventListener('pointerdown', event => {
      const row = event.target.closest('[data-priority]');
      if (!row || !event.isPrimary || event.button !== 0) return;
      const centers = [...list.children].map(item => {
        const rect = item.getBoundingClientRect();
        return rect.top + rect.height / 2;
      });
      const boundaries = centers.slice(1).map((center, index) => (center + centers[index]) / 2);
      drag = {
        row, boundaries, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY,
        originalPosition: position(row), moved: false,
      };
      list.setPointerCapture(event.pointerId);
      row.classList.add('is-pressed');
      buttonOf(row).focus({ preventScroll: true });
      event.preventDefault();
    });
    list.addEventListener('pointermove', event => {
      if (drag?.pointerId !== event.pointerId) return;
      if (!drag.moved) {
        if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 6) return;
        drag.moved = true;
        select();
        drag.row.classList.replace('is-pressed', 'is-dragging');
      }
      const rank = drag.boundaries.findIndex(boundary => event.clientY < boundary);
      move(drag.row, rank === -1 ? priorityOrder.length - 1 : rank);
    });
    const stop = event => {
      if (drag?.pointerId !== event.pointerId) return;
      const { row, moved, originalPosition } = drag;
      drag = undefined;
      row.classList.remove('is-pressed', 'is-dragging');
      if (event.type !== 'pointerup') {
        if (moved) move(row, originalPosition);
        return;
      }
      if (!moved) activate(row);
      else if (position(row) !== originalPosition) announceMove(row);
      else buttonOf(row).focus({ preventScroll: true });
    };
    list.addEventListener('pointerup', stop);
    list.addEventListener('pointercancel', stop);
    list.addEventListener('lostpointercapture', stop);
  }

  function render(values = {}, advancedOpen = false) {
    const l = labels();
    page.innerHTML = '<div class="match-intro">' +
      '<h1 class="page-title">' + 'Transfer Match' + '</h1>' +
      '<p class="lead">' + 'Find colleges and programs that fit your transfer preferences.' + '</p></div>' +
      '<div class="match-layout"><form class="match-form" novalidate autocomplete="off" aria-label="' +
      'Transfer preferences' + '">' +
      fieldset('Major preferences', majorPicker()) +
      fieldset('Annual tuition and fees',
        select('tuition_status', 'Tuition status', [['unknown', l.unknown], ['in_state', l.in_state], ['out_of_state', l.out_of_state]]) +
        note('Annual tuition and mandatory fees in USD. Figures use the published cost year and exclude living costs, transportation, scholarships, and future changes.') +
        checkbox('tuition_scoring', 'Prefer lower tuition') +
        checkbox('tuition_cap_enabled', 'Set a hard tuition maximum') +
        tuitionSlider +
        note('Tuition at or below Ideal gets full points. Above Ideal, points fall to zero at Acceptable. Only tuition above Hard max fails the budget check.')) +
      fieldset('Location',
        input('preferred_states', 'Preferred states', 'placeholder="NY" aria-describedby="match-state-default"') +
        '<p class="match-note" id="match-state-default">New York is preferred if you leave this blank.</p>' +
        checkbox('preferred_states_required', 'Require a preferred state')) +
      fieldset('Match priorities',
        '<p class="match-note" id="match-priorities-help">Move factors into your preferred order, then click Find matches. The next factor breaks ties. Location first limits matches to your preferred states (NY by default). Tuition first favors lower tuition.</p>' +
        priorityList(l)) +
      '<details class="match-advanced"' + (advancedOpen ? ' open' : '') + '>' +
        '<summary>More preferences and constraints</summary>' +
      fieldset('Additional locations',
        note('Separate state codes with commas.') +
        pair(input('acceptable_states', 'Other acceptable states'),
          input('required_states', 'Required states'))) +
      fieldset('Distance from a ZIP code',
        checkbox('distance_enabled', 'Use ZIP distance') +
        input('origin_zip', 'Origin ZIP or ZIP+4', 'inputmode="numeric" maxlength="10"') +
        pair(number('distance_ideal', 'Ideal (mi)'),
          number('distance_acceptable', 'Acceptable (mi)')) +
        number('distance_max', 'Hard maximum (mi)') +
        note('Straight-line distance between ZIP representative points.')) +
      fieldset('Application context',
        pair(number('application_year', 'Entry year', 'max="2100"'),
          select('application_term', 'Entry term', ['unknown', 'spring', 'summer', 'fall', 'winter'].map(term => [term, l[term]]))) +
        number('gpa', 'GPA on a 4.0 scale (optional)', 'max="4"') +
        note('GPA can appear in a conditional comparison in the published requirements.')) +
      '</details><p class="match-form-message" role="alert" data-form-message></p>' +
      '<button class="primary" type="submit" disabled>' + 'Find matches' + '</button>' +
      note('Your answers stay in this browser tab.') + '</form>' +
      '<section class="match-results" aria-label="' + 'Match results' + '" data-results></section></div>';
    const form = page.querySelector('form');
    for (const [name, value] of Object.entries(values)) {
      const field = form.elements.namedItem(name);
      if (!field) continue;
      if (field.type === 'checkbox') field.checked = value;
      else if (field.multiple) for (const opt of field.options) opt.selected = value.includes(opt.value);
      else field.value = value;
    }
    tuitionControl = bindTuitionSlider(form, values.tuition_manual);
    const picker = form.querySelector('[data-picker]');
    const search = picker.querySelector('[data-major-search]');
    search.value = values.search_major ?? '';
    refreshPicker(picker);
    const dropdown = picker.querySelector('select');
    let pending;
    function choose(key) {
      clearTimeout(pending);
      if (!form.isConnected || !names.has(key) || selectedMajors.includes(key)) return;
      selectedMajors.push(key);
      clearStudentAi();
      search.value = '';
      refreshPicker(picker);
    }
    search.addEventListener('input', event => {
      clearTimeout(pending);
      refreshPicker(picker);
      const key = normalizeName(search.value);
      if (!event.isComposing && names.has(key)) pending = setTimeout(() => choose(key), 450);
    });
    search.addEventListener('keydown', event => {
      if (event.key !== 'Enter' || event.isComposing) return;
      event.preventDefault();
      choose(names.has(normalizeName(search.value)) ? normalizeName(search.value) :
        dropdown.options.length === 2 ? dropdown.options[1].value : '');
    });
    dropdown.addEventListener('change', () => choose(dropdown.value));
    picker.addEventListener('click', event => {
      const control = event.target.closest('[data-remove]');
      if (!control) return;
      selectedMajors.splice(Number(control.dataset.remove), 1);
      clearStudentAi();
      refreshPicker(picker);
      search.focus();
    });
    bindPriorities(form.querySelector('[data-priorities]'));
    const preferredStates = form.elements.preferred_states;
    const requirePreferredStates = form.elements.preferred_states_required;
    const syncStateRequirement = () => {
      requirePreferredStates.disabled = !preferredStates.value.trim();
      if (requirePreferredStates.disabled) requirePreferredStates.checked = false;
    };
    preferredStates.addEventListener('input', syncStateRequirement);
    syncStateRequirement();
    const distanceEnabled = form.elements.distance_enabled;
    const syncDistance = () => {
      for (const name of ['origin_zip', 'distance_ideal', 'distance_acceptable', 'distance_max']) {
        form.elements.namedItem(name).disabled = !distanceEnabled.checked;
      }
    };
    distanceEnabled.addEventListener('change', syncDistance);
    syncDistance();
    form.addEventListener('input', clearStudentAi);
    form.addEventListener('change', clearStudentAi);
    form.addEventListener('submit', event => {
      event.preventDefault();
      clearTimeout(pending);
      choose(normalizeName(search.value));
      runMatches(form);
    });
    form.querySelector('button[type="submit"]').disabled = !catalog;
    showResults();
  }

  function snapshot() {
    const values = {};
    for (const field of page.querySelector('form').elements) {
      if (!field.name) continue;
      values[field.name] = field.type === 'checkbox' ? field.checked :
        field.multiple ? [...field.selectedOptions].map(opt => opt.value) : field.value;
    }
    values.tuition_manual = tuitionControl.isManual();
    values.search_major = page.querySelector('[data-major-search]').value;
    return values;
  }

  function refreshPicker(picker) {
    const query = picker.querySelector('[data-major-search]').value;
    const dropdown = picker.querySelector('select');
    const matches = findMajorChoices(names, query, selectedMajors);
    dropdown.innerHTML = option('', !catalog ? 'Loading…' : matches.length ?
      (query.trim() ? 'Choose a matching major' : 'Browse widely offered majors') : 'No other matching majors') +
      matches.map(([key, { label }]) => option(key, label)).join('');
    dropdown.value = '';
    dropdown.disabled = !matches.length;
    picker.querySelector('#match-major-required').hidden = selectedMajors.length > 0;
    picker.querySelector('[data-selected]').innerHTML = selectedMajors.map((key, i) => {
      const name = names.get(key).label;
      return '<li>' + button(escape(name) + ' <span aria-hidden="true">×</span>',
        'data-remove="' + i + '" aria-label="' + escape('Remove ' + name) + '"') + '</li>';
    }).join('');
  }

  function userProfile() {
    const values = snapshot();
    const optional = key => values[key]?.trim() ? Number(values[key]) : null;
    const stateCodes = key => [...new Set(values[key].toUpperCase().split(/[，,\s]+/).filter(Boolean))];
    const preferredStates = stateCodes('preferred_states');
    const p = {
      major_names: [...new Set(selectedMajors.flatMap(key => [...names.get(key).titles]))], related_major_names: [],
      major_required: true, pathway_required: false,
      accepted_pathways: [], distance_enabled: values.distance_enabled,
      origin_zip: values.origin_zip.trim(), tuition_status: values.tuition_status,
      preferred_states: preferredStates.length ? preferredStates : ['NY'],
      acceptable_states: stateCodes('acceptable_states'), required_states: stateCodes('required_states'),
      application_year: optional('application_year'), application_term: values.application_term, gpa: optional('gpa'),
      priority_order: [...priorityOrder],
      weights: Object.fromEntries(priorityOrder.map((key, rank) => [key, rankWeights[rank]])),
    };
    for (const key of ['tuition', 'distance']) {
      for (const suffix of ['ideal', 'acceptable', 'max']) p[key + '_' + suffix] = optional(key + '_' + suffix);
    }
    p.require_preferred_state = values.preferred_states_required && preferredStates.length > 0;
    if (p.distance_ideal === null) p.distance_ideal = p.distance_acceptable;
    if (p.distance_acceptable === null) p.distance_acceptable = p.distance_ideal;
    p.distance_enabled &&= p.distance_ideal !== null || p.distance_max !== null;
    if (!values.tuition_scoring) p.tuition_ideal = p.tuition_acceptable = null;
    if (!values.tuition_cap_enabled) p.tuition_max = null;
    return p;
  }

  async function runMatches(form, fromAi = false) {
    if (!catalog) return;
    if (!fromAi) clearStudentAi();
    const currentRun = ++runId;
    const message = form.querySelector('[data-form-message]');
    profile = results = undefined;
    sortMode = 'fit';
    message.textContent = '';
    if (!form.reportValidity()) {
      showResults('Update your preferences and click Find matches.');
      return;
    }
    if (!selectedMajors.length) {
      showResults();
      message.textContent = 'Choose at least one major to see matches.';
      form.querySelector('[data-major-search]').focus();
      return;
    }
    const next = userProfile();
    const issue = validateMatchingProfile(next)[0];
    if (issue) {
      const messages = {
        major: 'Choose at least one major to see matches.',
        tuition: 'Enter both tuition preferences in increasing order, within the hard maximum if provided.',
        distance: 'Enter both distance preferences in increasing order, within the hard maximum if provided.',
        zip: 'Enter a five-digit ZIP or ZIP+4.',
        gpa: 'Enter a GPA between 0 and 4.',
        application_year: 'Enter a whole entry year from 1900 to 2100.',
      };
      showResults('Update your preferences and click Find matches.');
      message.textContent = messages[issue] ?? 'Use valid two-letter state codes.';
      return;
    }
    showResults('Finding matches…');
    try {
      const origin = next.distance_enabled ? await loadMatchingOrigin(next.origin_zip) : null;
      if (!form.isConnected || currentRun !== runId) return;
      profile = next;
      results = matchSchools(catalog, next, origin);
      showResults();
      if (next.distance_enabled && !origin) {
        message.textContent = 'Distance is unknown for the ZIP provided.';
      }
      const resultHeading = page.querySelector('#match-results-heading');
      resultHeading.focus({ preventScroll: true });
      if (matchMedia('(max-width: 850px)').matches) resultHeading.scrollIntoView({ block: 'start' });
    } catch {
      if (!form.isConnected || currentRun !== runId) return;
      profile = results = undefined;
      showResults('Click Find matches to try again.');
      message.textContent = 'Matching could not run. Try again.';
    }
  }

  function showResults(status) {
    const target = page.querySelector('[data-results]');
    if (!results) {
      status ??= !catalog ? 'Loading the transfer catalog…' : selectedMajors.length
        ? 'Click Find matches to search with your preferences.' : 'Select a major to get started.';
      target.innerHTML = '<h2 id="match-results-heading" tabindex="-1">Your matches</h2>' +
        '<div class="match-empty"><p role="status">' + escape(status) + '</p></div>';
      return;
    }
    const { ranked, excluded } = results;
    const hasPublishedMatches = ranked.some(([row]) => publishedRanks.has(Number(row.school.unitid)));
    const sortByPublished = hasPublishedMatches && sortMode === 'published';
    const groups = sortByPublished ? groupPublishedRanks(ranked, publishedRanks) : [{ title: '', rows: ranked }];
    const sort = hasPublishedMatches ? '<div class="match-sort">' + select('result_sort', 'Sort by', [
      ['fit', 'Your match priorities'], ['published', 'U.S. News published rank'],
    ]) + '</div>' : '';
    target.innerHTML = '<h2 id="match-results-heading" tabindex="-1">Your matches</h2>' + sort +
      note(ranked.length + (sortByPublished
        ? ' schools shown. U.S. News ranks are listed by category.'
        : ' schools ordered by your priorities: ' + profile.priority_order.map(key => labels()[key]).join(' → ') + '.') + ' Verify admission and transfer credit with each school.') +
      '<details class="match-ranking"><summary>How Atlas ranks schools</summary>' +
      note('Atlas averages two percentile ranks across its schools. Higher median earnings six years after entry and lower overall admission rates rank higher. A missing measure counts at the midpoint. Schools without either measure appear last.') +
      '</details>' +
      (ranked.length ? groups.map(({ title }) =>
        '<section class="match-rank-group">' + (title ? '<h3>' + escape(title) + '</h3>' : '') +
        '<div class="match-cards" data-ranked></div><div data-ranked-more></div></section>').join('') :
        '<div class="match-empty"><p>No universities match your requirements.</p></div>') +
      (excluded.length ? '<details class="match-detail match-excluded"><summary>Outside your requirements (' +
        excluded.length + ')</summary><div class="match-detail-body"><div class="match-cards" data-excluded></div>' +
        '<div data-excluded-more></div></div></details>' : '');
    if (studentAiResults !== results) {
      studentAiResults = results;
      if (!updatingFromAi || !studentAi) {
        clearStudentAi();
        studentAi = mountStudentAi({ profile, results }, applyStudentAiAnswers);
      }
    }
    if (studentAi) target.querySelector('.match-ranking').after(studentAi.element);
    const sortControl = target.querySelector('[name="result_sort"]');
    if (sortControl) {
      sortControl.value = sortMode;
      sortControl.addEventListener('change', () => {
        sortMode = sortControl.value;
        showResults();
        target.querySelector('[name="result_sort"]').focus({ preventScroll: true });
      });
    }
    target.querySelectorAll('.match-rank-group').forEach((group, index) => {
      paginate(group.querySelector('[data-ranked]'), group.querySelector('[data-ranked-more]'), groups[index].rows, true);
    });
    const outside = target.querySelector('.match-excluded');
    outside?.addEventListener('toggle', () => {
      if (outside.open) paginate(outside.querySelector('[data-excluded]'),
        outside.querySelector('[data-excluded-more]'), excluded, false);
    }, { once: true });
  }

  function paginate(list, more, rows, ranked) {
    function append() {
      const start = list.children.length;
      for (const candidates of rows.slice(start, start + pageSize)) {
        list.append(makeCard(candidates, ranked));
      }
      more.innerHTML = list.children.length < rows.length ? button('Show more universities') : '';
      more.querySelector('button')?.addEventListener('click', () => {
        const next = list.children.length;
        append();
        list.children[next]?.focus();
      });
    }
    append();
  }

  function fitSummary(row) {
    const strongest = [...row.components].sort((a, b) => b.weight - a.weight);
    const descriptions = {
      major: 'Offers your selected major', tuition: 'Meets your ideal tuition',
      state: 'In your preferred state', distance: 'Within your ideal distance',
    };
    const reasons = strongest.filter(({ score }) => score === 1)
      .map(({ dimension }) => descriptions[dimension]);
    if (!reasons.length) {
      const partial = strongest.find(({ score }) => score > 0);
      if (partial) return 'Partially matches your ' + labels()[partial.dimension].toLowerCase() + ' preference.';
      if (row.checks.some(check => check.status === 'pass')) return 'Meets at least one of your requirements.';
      return strongest.some(({ score }) => score === 0)
        ? 'Limited fit with your preferences.' : 'More information is needed to assess fit.';
    }
    return reasons.slice(0, 2).join(' · ');
  }

  function atlasLink({ school, program }, programOnly = false) {
    const exact = program?.atlas_program_id && school.listings.find(item =>
      item.program_scope && item.program_scope === program.atlas_pathway);
    const listing = exact || (!programOnly && school.listings.find(item => !item.program_scope));
    return listing ? '<a href="#college/' + encodeURIComponent(listing.listing_id) + '" data-school="' +
      escape(listing.listing_id) + '" aria-haspopup="dialog">' +
      'Atlas school profile' + '</a>' : '';
  }

  function externalLink(url, text) {
    const href = safeUrl(url);
    return href ? '<a href="' + escape(href) + '" target="_blank" rel="noopener noreferrer">' + escape(text) + '</a>' : '';
  }

  function pathwayLabel(program) {
    const route = program.atlas_pathway?.trim() || program.pathway?.trim();
    if (!program.pathway_confirmed || !route || route === 'Catalog major; pathway not fully verified') return null;
    if (program.school_id === '190512') {
      const zicklin = {
        'Zicklin Direct Admission, eligible scholar cohorts': 'Zicklin BBA · Direct Admission',
        'Zicklin Early Entry': 'Zicklin BBA · Early Entry',
        'Zicklin Regular Entry': 'Zicklin BBA · Regular Entry',
      }[route];
      if (zicklin) return zicklin;
    }
    if (program.school_id === '193900') {
      const nyu = { 'arts science': 'College of Arts and Science', engineering: 'Tandon School of Engineering' }[route];
      if (nyu) return nyu;
    }
    return route === 'standard' ? 'Standard transfer' : route;
  }

  function makeCard(candidates, ranked) {
    const l = labels();
    const formatNumber = new Intl.NumberFormat('en', { maximumFractionDigits: 1 });
    const card = document.createElement('article');
    card.className = 'match-card';
    card.tabIndex = -1;
    const best = candidates[0];
    const { school } = best;
    const schoolRow = { ...best, program: null };
    const programs = new Map();
    for (const row of candidates) {
      const { program } = row;
      if (!program) continue;
      const title = [program.catalog_major_name.trim(), program.award?.trim() || program.award_original?.trim()]
        .filter(Boolean).join(' · ');
      const key = normalizeName(title);
      if (!programs.has(key)) programs.set(key, { title, rows: [] });
      programs.get(key).rows.push(row);
    }

    const detailRows = [];
    function disclosure(title, row) {
      const index = detailRows.push(row) - 1;
      return '<details class="match-detail" data-detail="' + index + '"><summary>' + escape(title) +
        '</summary><div class="match-detail-body" data-detail-body></div></details>';
    }

    const tuition = best.tuition.map(({ amount, scenario }) =>
      l[scenario] + ' ' + (amount === null ? l.unknown : 'USD ' + formatNumber.format(amount))).join(' · ');
    const budgetCheck = best.checks.find(({ key }) => key === 'tuition');
    const failed = {
      major: 'Selected major unavailable', tuition: 'Over your tuition maximum',
      state: 'Outside your required states', distance: 'Beyond your maximum distance',
      pathway: 'Required transfer pathway unavailable',
    };
    const hardFailures = best.checks.filter(check => check.status === 'fail').map(({ key }) => failed[key]).filter(Boolean);
    const pending = [...new Set([
      ...best.checks.filter(({ status }) => status === 'unknown').map(({ key }) => key),
      ...best.components.filter(({ score }) => score === null).map(({ dimension }) => dimension),
    ])].filter(key => key !== 'availability' && key !== 'major' && l[key]).map(key =>
      key === 'tuition' && budgetCheck?.status === 'unknown' && best.tuition.length > 1 &&
      best.tuition.every(rate => rate.amount !== null)
        ? 'Verify which tuition rate applies' : 'Verify ' + (key === 'state' ? 'location' : l[key].toLowerCase()));
    const published = publishedRanks.get(Number(school.unitid));
    const publishedLabel = published?.status === 'ranked'
      ? (published.tied ? 'Tied #' : '#') + published.rank : 'Unranked';
    const publishedRank = published ? '<p class="match-published-rank"><strong>' + escape(publishedLabel) +
      '</strong> · ' + externalLink(published.sourceUrl, 'U.S. News ' + published.edition + ' · ' + published.category) +
      '</p>' : '';
    const creditTool = school.institution_system === 'SUNY' ?
      externalLink('https://step.transfer.suny.edu/courses/', 'SUNY transfer credit tool') : '';
    const programSections = [...programs.values()].map(({ title, rows }) => {
      const urls = new Set();
      const pathways = [];
      for (const row of rows) {
        const { program } = row;
        const pathway = pathwayLabel(program);
        if (pathway) {
          pathways.push(disclosure(pathway, row));
        } else {
          const url = safeUrl(program.catalog_url) || safeUrl(program.major_source_url);
          if (url) urls.add(url);
        }
      }
      const links = [...urls].map((url, index) =>
        externalLink(url, urls.size === 1 ? 'Program catalog' : 'Program catalog ' + (index + 1)));
      return '<section class="match-program-group"><h5>' + escape(title) + '</h5>' +
        (links.length ? '<div class="match-links">' + links.join('') + '</div>' : '') +
        pathways.join('') + '</section>';
    }).join('');

    card.innerHTML = '<div class="match-card-heading"><div><h3>' + escape(school.atlas_name ?? school.school_name) +
      '</h3><p>' + escape([school.city, school.state].filter(Boolean).join(', ')) + '</p></div>' +
      (Number.isInteger(school.rank) ? '<p class="match-rank">Atlas rank #' + school.rank +
        (school.rank_data_available === false ? '<small>Ranking data unavailable</small>' : '') + '</p>' : '') + '</div>' + publishedRank +
      (ranked ? '<p class="match-fit">' + escape(fitSummary(best)) + '</p>' + cunyTransferNote(school) : '') +
      (hardFailures.length ? '<p class="match-status">' + escape(hardFailures.join(' · ')) + '</p>' : '') +
      (pending.length ? '<p class="match-status">' + escape(pending.join(' · ')) + '</p>' : '') +
      '<dl class="match-facts"><div><dt>Tuition and fees</dt><dd>' + escape(tuition) +
      (school.cost_academic_year ? ' (' + escape(school.cost_academic_year) + ')' : '') + '</dd></div>' +
      (budgetCheck ? '<div><dt>Hard budget check</dt><dd>' + escape(l[budgetCheck.status] ?? l.unknown) + '</dd></div>' : '') +
      (profile.distance_enabled ? '<div><dt>' + l.distance + '</dt><dd>' +
        (best.distance === null ? l.unknown : formatNumber.format(best.distance) + ' mi') + '</dd></div>' : '') + '</dl>' +
      '<div class="match-links">' + atlasLink(schoolRow) + externalLink(school.website_url, 'School website') +
      creditTool + '</div>' +
      (programSections ? '<section class="match-programs"><h4>Matched majors</h4>' +
        programSections + '</section>' : note('No selected major confirmed in this catalog.')) +
      disclosure('School-wide requirements, deadlines and sources', schoolRow);

    for (const details of card.querySelectorAll('[data-detail]')) {
      details.addEventListener('toggle', async () => {
        if (!details.open || details.dataset.loaded) return;
        const row = detailRows[Number(details.dataset.detail)];
        details.dataset.loaded = 'true';
        const region = details.querySelector('[data-detail-body]');
        region.textContent = 'Loading published details…';
        try {
          const data = await loadMatchingDetails(school.school_id, row.program?.program_id ?? null);
          if (region.isConnected) showDetails(region, row, data);
        } catch {
          delete details.dataset.loaded;
          region.textContent = 'Details could not load. Close and reopen to retry.';
        }
      });
    }
    return card;
  }

  function showDetails(region, row, data) {
    const { school, program, checks, components } = row;
    const l = labels();
    const unknown = l.unknown;
    const applicable = profile.application_year + '-' + profile.application_term;
    const pendingTypes = new Set(['prerequisite_course', 'prerequisite', 'professional_license', 'licensure',
      'portfolio', 'audition', 'prior_degree', 'supplemental_application', 'english_proficiency', 'english_proficiency_test']);
    const recordText = parts => parts.filter(Boolean).map(escape).join(' · ');
    function sources(key, fallback, fields) {
      const seen = new Set();
      const links = [];
      for (const item of data.sources.get(key) ?? []) {
        if (fields && item.field_name !== '*' && !fields.includes(item.field_name)) continue;
        const url = safeUrl(item.source_url);
        if (!url || seen.has(url)) continue;
        seen.add(url);
        const info = [new URL(url).hostname, item.checked_on].filter(Boolean).join(' · ');
        links.push(externalLink(url, info));
      }
      if (!links.length && fallback) links.push(externalLink(fallback, 'Published source'));
      return links.length ? '<div class="match-links">' + links.join('') + '</div>' : '';
    }

    function records(list, convert, empty) {
      return list.length ? '<ul class="match-records">' + list.map(convert).join('') + '</ul>' : note(empty);
    }

    const requirement = rule => {
      const gpa = compareGpa(rule, profile, data.sources.get(rule.rule_id) ?? []);
      const ruleTitle = rule.published_rule || rule.subject || rule.rule_type;
      const showChecklist = pendingTypes.has(rule.rule_type) && (!rule.effective_term || rule.effective_term === applicable);
      return '<li><strong>' + escape(ruleTitle) + '</strong>' + note(recordText([
        rule.program_id ? 'Program' : 'School-wide record',
        rule.stage, rule.effective_term, rule.policy_or_strength, rule.applies_to, rule.condition, rule.applicant_condition,
      ])) + (gpa === null ? '' : note(gpa ? 'Your GPA meets the published value if this rule applies to you.' : 'Your GPA falls outside the published value if this rule applies to you.')) +
        sources(rule.rule_id, rule.catalog_url) + (showChecklist ?
          select('verify_' + rule.rule_id, 'My verification progress', [
            ['', 'Unanswered'], ['unknown', 'Still unsure'],
            ['self_reported_met', 'I think I meet this'],
            ['self_reported_not_met', 'I think I do not meet this'],
          ], 'data-checklist="' + escape(rule.rule_id) + '"') : '') + '</li>';
    };
    const deadline = item => '<li><strong>' + escape(item.published_wording || item.deadline_type ||
      'Published deadline') + '</strong>' + note(recordText([
      item.program_id ? 'Program' : 'School-wide record', item.entry_term,
      item.date, item.local_time, item.timezone, item.applies_to, item.applicant_condition,
      item.entry_term === applicable ? 'Selected entry term' : null,
    ])) + sources(item.deadline_id) + '</li>';
    const breakdown = program ? [] : [...components.map(({ dimension, score }) => {
      const factor = dimension === 'state' || dimension === 'distance' ? 'geography' : dimension;
      const rank = rankWeights.indexOf(profile.weights[factor]) + 1;
      return 'Priority ' + rank + ' · ' + l[dimension] + ' · ' + (score === null ? unknown : Math.round(score * 100) + '%');
    }),
    ...checks.filter(({ key }) => key !== 'availability').map(({ key, status }) =>
      l[key] + ' · ' + 'Required' + ' · ' + l[status])];
    const inScope = record => program ? record.program_id === program.program_id : record.program_id == null;
    region.innerHTML = (program?.transfer_availability === 'closed'
      ? note('The published record flags this pathway as closed. Check the entry term with the university.') : '') +
      (program ? '<div class="match-links">' + atlasLink(row, true) +
        externalLink(program.catalog_url, 'Program catalog') + '</div>' : '') +
      (breakdown.length ? '<h4>' + 'Scoring and constraints' + '</h4><ul class="match-breakdown">' +
      breakdown.map(text => '<li>' + escape(text) + '</li>').join('') + '</ul>' : '') +
      '<h4>' + 'Published requirements' + '</h4>' +
      records(data.requirements.filter(inScope), requirement, 'No requirements are available in this snapshot.') +
      '<h4>' + 'Published deadlines' + '</h4>' +
      records(data.deadlines.filter(inScope), deadline, 'No deadlines are available in this snapshot.') +
      '<h4>' + 'Catalog and cost sources' + '</h4>' +
      ((program ? sources(program.program_id, program.catalog_url) :
        sources(school.school_id, school.website_url, ['tuition_fees_in_state', 'tuition_fees_out_of_state',
          'cost_academic_year', 'school_name', 'state', 'zip'])) ||
        note('No links are available.')) +
      (aiAvailable ? '<div class="match-ai">' + button('Ask AI to explain these public requirements',
        'data-explain') + '<p role="status" data-ai-response></p></div>' : '');
    for (const control of region.querySelectorAll('[data-checklist]')) {
      const key = control.dataset.checklist;
      control.value = checklist.get(key) ?? '';
      control.addEventListener('change', () => { checklist.set(key, control.value); });
    }
    const ai = region.querySelector('[data-explain]');
    ai?.addEventListener('click', async () => {
      const response = region.querySelector('[data-ai-response]');
      ai.disabled = true;
      response.textContent = 'Requesting a summary of public sources…';
      try {
        const explanation = await explainPublicRequirements(school.school_id, program?.program_id ?? null, 'en');
        response.textContent = 'AI summary. Verify against the published sources. ' + explanation;
      } catch {
        response.textContent = 'The AI explanation is unavailable. You can still use the published sources.';
      } finally {
        ai.disabled = false;
      }
    });
  }

  async function load() {
    try {
      catalog = await loadMatchingCatalog();
      loadPublishedRanks();
      names = buildMajorChoices(catalog.programs);
      const values = snapshot();
      if (seed) {
        const key = normalizeName(simpleMajorName(seed));
        if (names.has(key)) {
          if (!selectedMajors.includes(key)) selectedMajors.push(key);
        } else {
          values.search_major ||= seed;
        }
      }
      render(values, page.querySelector('.match-advanced').open);
    } catch {
      const target = page.querySelector('[data-results]');
      target.innerHTML = '<p role="alert">' + 'The transfer catalog could not load.' + '</p>' +
        button('Try again');
      target.querySelector('button').addEventListener('click', () => { showResults(); load(); });
    }
  }

  async function loadPublishedRanks() {
    try {
      const response = await fetch(new URL('./us-news-undergraduate-rankings.json', import.meta.url));
      if (!response.ok) return;
      publishedRanks = parsePublishedRanks(await response.json());
      if (results && publishedRanks.size) showResults();
    } catch (error) {
      console.warn('Published rankings are unavailable', error);
    }
  }

  render();
  load();
  return page;
}
