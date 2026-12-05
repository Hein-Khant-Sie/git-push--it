'use strict';

const { section: interestsSection, interests: INTERESTS, featuredMajors: MAJORS } = window.interestExplorer;
const interestsNav = document.querySelector('[data-nav="interests"]');
interestsNav.textContent = interestsSection.navigationLabel;
interestsNav.href = interestsSection.href;

const main = document.querySelector('#main');
const schoolDialog = document.querySelector('#school-dialog');
const announcement = document.querySelector('#announcement');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const collegeById = new Map(COLLEGES.map(college => [college.id, college]));
const majorById = new Map(MAJORS.map(major => [major.id, major]));
const majorCatalog = { names: [], query: '', limit: 48 };
const interestById = new Map(INTERESTS.map(interest => [interest.id, interest]));
const groupLabels = new Map([
  ['CUNY', 'CUNY'], ['SUNY', 'SUNY'],
  ['Northeast private universities', 'Private universities'],
  ['Northeast private liberal arts colleges', 'Liberal arts'],
  ['Eastern undergraduate nursing', 'Nursing'], ['U.S. independent art schools', 'Art & design']
]);
const pickedInterests = new Set();
const directoryDefaults = { query: '', major: '', group: '', state: '', ownership: '', setting: '',
  tuitionBasis: 'inStateTuition', maxTuition: '', minAdmission: '', minPell: '', sort: 'directory' };
const directory = { ...directoryDefaults };
const directoryPageSize = 9;
const directoryPageWindow = 5;
let directoryPage = 1;
let schoolTrigger;
let schoolCardDrops = [];
let scrollCue;
let lastRoute = '';
let paused = motionPreference.matches;
let saved;
try {
  const stored = JSON.parse(localStorage.getItem('transfer-atlas.saved') || '[]');
  saved = new Set(Array.isArray(stored) ? stored.filter(id => collegeById.has(id)) : []);
} catch {
  saved = new Set();
}

const paths = {
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.7 8.3-2.5 5-4.9 2.4 2.4-4.9z"/>',
  pin: '<path d="M19 10c0 5.7-7 11-7 11S5 15.7 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2.4"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="3"/>',
  play: '<path d="m8 5 10 7-10 7z"/>',
  layers: '<path d="m2 9 10-5 10 5-10 5zM3 13l9 4.5 9-4.5M3 17l9 4.5 9-4.5"/>',
  book: '<path d="M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1zM12 6v14"/>',
  search: '<circle cx="10.3" cy="10.3" r="6.6"/><path d="m15.4 15.4 5 5"/>',
  heart: '<path d="M20.5 5.7c-2.6-2.6-6.3-1.7-8.5 1-2.2-2.7-5.9-3.6-8.5-1-2.2 2.2-1.6 5.7.6 8L12 21l7.9-7.3c2.2-2.3 2.8-5.8.6-8Z"/>',
  pen: '<path d="m4 20 2-7L16 3l5 5-10 10zM6 13l5 5M13.5 5.5l5 5"/>',
  code: '<path d="m7.5 6-6 6 6 6m9-12 6 6-6 6m-3-15-3 18"/>',
  atom: '<ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/>',
  tools: '<path d="M14.4 5.4a5 5 0 0 0-6.2 6.2L3 17a2.5 2.5 0 0 0 3.5 3.5l5.3-5.2A5 5 0 0 0 18 9l-3.5 3.4-3.2-3.2z"/>',
  chart: '<path d="M3 3v17h18M7 15v-4m5 4V6m5 9V9"/>',
  leaf: '<path d="M20.5 3c.2 9-2 15-8.3 15-4.3 0-6.7-3-5.5-6.7C8 6.6 15 7.4 20.5 3ZM4 22c2.8-6 6-9.3 11-12"/>',
  mind: '<path d="M6 21v-4a8 8 0 1 1 13-6l2 4h-3v4h-5v2"/><path d="M9 10a2 2 0 0 1 2-3 2.5 2.5 0 1 1 3 4"/>',
  arch: '<path d="M3 20h18M5 20V9l7-6 7 6v11M9 20v-6a3 3 0 0 1 6 0v6"/>',
  case: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12q9 5 18 0m-9 1v3"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18c3.7 0 1-4.3 3.5-4.5H17c6.5 0 5-13.5-5-13.5Z"/><circle cx="8" cy="9" r="1"/><circle cx="13" cy="7" r="1"/><circle cx="17" cy="10" r="1"/>',
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  film: '<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M7 4v16M17 4v16M3 9h4m-4 6h4m10-6h4m-4 6h4"/>',
  map: '<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16"/>',
  people: '<circle cx="9" cy="8" r="3.5"/><path d="M2 21v-2a7 7 0 0 1 14 0v2m0-16a3.5 3.5 0 0 1 0 7m2 3c3 1 4 3 4 6"/>',
  chat: '<path d="M21 11a8 8 0 0 1-9 8H9l-6 2 1.5-5A8 8 0 0 1 3 11a9 8 0 0 1 18 0Z"/><path d="M8 10h8m-8 4h5"/>',
  bookmark: '<path d="M6.5 3.5h11v17l-5.5-4-5.5 4z"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  spark: '<path d="m12 2 2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"/>'
};
function icon(name) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + paths[name] + '</svg>';
}
function esc(value = '') {
  return String(value).replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
}
function imageOf(college, lazy = false) {
  return '<img class="school-img" alt="" width="64" height="64" draggable="false"' + (lazy ? ' loading="lazy"' : '') + ' src="' + esc(college.logo) + '">';
}
function activityIcon(item, large = false) {
  const color = item.color || interestById.get(item.tags[0]).color;
  return '<span class="subject-icon' + (large ? ' major-icon-xl' : '') + '" style="--tone:' + color + '">' + icon(item.icon) + '</span>';
}
const featured = [
  ['brooklyn-college','syracuse-university','columbia-university','university-at-albany','boston-university','queens-college'],
  ['boston-college','baruch-college','harvard-university','suny-new-paltz','pratt-institute','new-york-university'],
  ['barnard-college','stony-brook-university','the-city-college-of-new-york','yale-university','fordham-university','dartmouth-college'],
  ['hunter-college','princeton-university','university-at-buffalo','brooklyn-college','rhode-island-school-of-design','binghamton-university'],
  ['columbia-university','queens-college','lehman-college','boston-university','syracuse-university','baruch-college']
];

function tileCollege(college) {
  return '<a class="tile" tabindex="-1"' + schoolCardLink(college) + ' style="--school-color:' + college.color + '"><span class="lockup">' + imageOf(college) + '<span class="college-name">' + esc(college.name) + '</span></span><span class="tile-meta">' + icon('pin') + esc(college.city || college.state) + '</span></a>';
}
function tileMajor(major) {
  return '<a class="tile major-tile" tabindex="-1" href="' + esc(major.detailsHref) + '" style="--tone:' + interestById.get(major.tags[0]).color + '">' + activityIcon(major) + '<span class="major-name">' + esc(major.name) + '</span></a>';
}
function lanes(rows, render, minWidth) {
  return '<div class="field" aria-hidden="true">' + rows.map((row, i) => {
    // Each half of the loop must cover a rotated viewport, even on ultrawide screens.
    const times = Math.max(1, Math.ceil((innerWidth * 1.2 + 280) / (row.length * minWidth)));
    const content = row.map(render).join('').repeat(times);
    const strip = '<div class="strip">' + content + '</div>';
    return '<div class="lane" style="--duration:' + ((67 + i * 5) * times) + 's;--delay:-' + ([9,32,21,48,15][i] * times) + 's">' + strip + strip + '</div>';
  }).join('') + '</div>';
}
function hero(type) {
  const colleges = type === 'college';
  const rows = colleges ? featured.map(row => row.map(id => collegeById.get(id))) :
    Array.from({length: 5}, (_, i) => Array.from({length: 7}, (_, j) => MAJORS[(i * 4 + j) % MAJORS.length]));
  const h = colleges ? 'h1' : 'h2';
  const title = colleges ? 'Your next<em>campus.</em>' : 'Follow your<em>curiosity.</em>';
  const tag = colleges ? 'Community college transfers' : 'Major exploration';
  const copy = colleges ? 'Explore four-year colleges and find a place for your next chapter.' : 'Start with what you love doing. Discover the majors that put it into practice.';
  const action = colleges ? 'Find your College' : 'Find your interests';
  return '<section id="' + (colleges ? 'campus-wall' : 'major-wall') + '" class="stage ' + type + '-stage" aria-labelledby="' + type + '-title"' + (colleges ? '' : ' tabindex="-1"') + '>' +
    '<div class="center"><span class="eyebrow">' + icon(colleges ? 'compass' : 'spark') + tag + '</span><' + h + ' class="display" id="' + type + '-title">' + title + '</' + h + '><p class="center-copy">' + copy +
    '</p><a class="primary" href="' + (colleges ? '#match' : '/interests-quiz/') + '">' + icon(colleges ? 'search' : 'compass') + action + '</a></div>' +
    lanes(rows, colleges ? tileCollege : tileMajor, colleges ? 175 : 180) + '<div class="stage-glow"></div>' +
    (colleges ? '<div class="stage-bar"><span class="hint">' + icon('layers') + COLLEGES.length + ' colleges in the atlas</span>' +
      '<a class="scroll-cue" href="#majors" aria-label="Scroll to explore majors"><canvas width="511" height="168" aria-hidden="true"></canvas><span aria-hidden="true">SCROLL</span></a>' +
      '<button class="motion" type="button" data-motion>' + motionLabel() + '</button></div>' : '') + '</section>';
}
function motionLabel() {
  return icon(paused ? 'play' : 'pause') + '<span>' + (paused ? 'Play motion' : 'Pause motion') + '</span>';
}
function home() {
  return '<div class="explore-flow">' + hero('college') + hero('interest') +
    '<section class="aid-explore" aria-labelledby="aid-explore-title"><span class="eyebrow">' + icon('chart') +
    'Transfer planning</span><h2 id="aid-explore-title">Plan how to pay for college.</h2>' +
    '<p>Estimate your Pell Grant and see what you may have left to pay after grants and scholarships.</p>' +
    '<a class="primary" href="#financial-aid">Open Financial Aid Estimator</a></section></div>' +
    '<footer class="foot"><a href="#home">Transfer Atlas</a><button class="motion" type="button" data-motion>' + motionLabel() + '</button></footer>';
}

function heading(tag, title, description) {
  return '<div class="page-intro"><span class="eyebrow">' + icon('compass') + esc(tag) + '</span><h1 class="page-title">' + esc(title) + '</h1>' + (description ? '<p class="lead">' + esc(description) + '</p>' : '') + '</div>';
}
function schoolCardLink(college) {
  return ' data-school="' + college.id + '" aria-haspopup="dialog" href="#college/' + college.id + '"';
}
function card(college, tuitionBasis = 'inStateTuition', showDirectoryFacts = false, matchedMajor = '') {
  const { ownership, inStateTuition, overallAdmissionRate } = college.profile;
  const location = [groupLabels.get(college.group), college.city || college.state, ownership, showDirectoryFacts && college.profile.setting].filter(Boolean).join(' · ');
  const metrics = factList([
    [tuitionBasis === 'outOfStateTuition' ? 'Out-of-state tuition & fees' : 'In-state tuition & fees',
      formatSchoolMoney(tuitionBasis === 'outOfStateTuition' ? college.profile.outOfStateTuition : inStateTuition)],
    ['Overall admission', formatSchoolRate(overallAdmissionRate)],
    ['Pell Grant coverage', showDirectoryFacts ? formatSchoolRate(college.profile.pellRate) : '']
  ], 'card-facts');
  return '<a class="entry"' + schoolCardLink(college) + '><span class="lockup">' + imageOf(college, true) +
    '<h3>' + esc(college.name) + '</h3></span><span class="subtle">' + esc(location) + '</span>' +
    (matchedMajor ? '<span class="directory-major-match">' + esc(matchedMajor) + '</span>' : '') + metrics + '</a>';
}
function normalizeDirectoryMajor(value) {
  return value.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
    .replaceAll('&', ' and ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

async function directoryResults(pager, pageTrigger) {
  const major = normalizeDirectoryMajor(directory.major);
  const matchingMajors = new Map();
  const query = directory.query.trim().toLowerCase();
  const filtered = COLLEGES.filter(college => {
    const { profile } = college;
    const haystack = [college.name, profile.schoolName, profile.key, college.city, college.state,
      college.group, college.region, college.initial].filter(Boolean).join(' ').toLowerCase();
    if (major) {
      const matches = profile.majors.filter(name => normalizeDirectoryMajor(name).includes(major));
      if (!matches.length) return false;
      const exact = matches.find(name => normalizeDirectoryMajor(name) === major);
      matchingMajors.set(college.id, exact || matches[0]);
    }
    return haystack.includes(query) &&
      (!directory.group || college.group === directory.group) &&
      (!directory.state || college.state === directory.state) &&
      (!directory.ownership || profile.ownership === directory.ownership) &&
      (!directory.setting || profile.setting === directory.setting) &&
      matchesDirectoryLimit(profile[directory.tuitionBasis], directory.maxTuition, (value, limit) => value <= limit) &&
      matchesDirectoryLimit(profile.overallAdmissionRate, directory.minAdmission, (rate, limit) => rate * 100 >= limit - 1e-8) &&
      matchesDirectoryLimit(profile.pellRate, directory.minPell, (rate, limit) => rate * 100 >= limit - 1e-8);
  });
  if (directory.sort === 'name') filtered.sort((a, b) => a.name.localeCompare(b.name));
  if (directory.sort === 'tuition') filtered.sort((a, b) =>
    (a.profile[directory.tuitionBasis] ?? Infinity) - (b.profile[directory.tuitionBasis] ?? Infinity) ||
    a.name.localeCompare(b.name));
  const total = Math.max(1, Math.ceil(filtered.length / directoryPageSize));
  directoryPage = Math.min(directoryPage, total);
  const first = (directoryPage - 1) * directoryPageSize;
  const last = Math.min(first + directoryPageSize, filtered.length);
  const count = document.querySelector('#result-count');
  const results = document.querySelector('#results');
  const pagers = [...document.querySelectorAll('[data-directory-pager]')];
  const motion = pager && !motionPreference.matches;
  results.getAnimations().forEach(animation => animation.cancel());
  pagers.forEach(nav => renderDirectoryPager(nav, total, motion));

  if (pager) {
    const nextFocus = pagers[0].querySelector('[aria-current="page"]');
    nextFocus?.focus({ preventScroll: true });
    if (pager === pagers[1]) count.scrollIntoView({ block: 'start' });
  }

  if (motion) {
    try {
      await results.animate([{ opacity: getComputedStyle(results).opacity }, { opacity: 0 }],
        { duration: 200, fill: 'forwards' }).finished;
    } catch { return; }
    if (!results.isConnected) return;
    results.getAnimations().forEach(animation => animation.cancel());
  }

  const matches = filtered.length + ' of ' + COLLEGES.length + ' colleges';
  count.textContent = filtered.length
    ? matches + ' · Showing ' + (first + 1) + '–' + last + ' · Page ' + directoryPage + ' of ' + total
    : matches;
  results.innerHTML = filtered.length
    ? '<div class="grid">' + filtered.slice(first, last).map(college => card(college, directory.tuitionBasis, true, matchingMajors.get(college.id))).join('') + '</div>'
    : '<div class="empty">No colleges match these filters. <button class="mini" data-reset>Clear filters</button></div>';
  if (motion) results.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
}

function renderDirectoryPager(nav, total, animate) {
  if (total < 2) {
    nav.hidden = true;
    nav.replaceChildren();
    return;
  }
  nav.hidden = false;
  const start = Math.min(
    Math.floor((directoryPage - 1) / directoryPageWindow) * directoryPageWindow + 1,
    Math.max(1, total - directoryPageWindow + 1)
  );
  const end = Math.min(total, start + directoryPageWindow - 1);
  const old = nav.querySelector('.directory-pager-indicator');
  const from = Number(nav.dataset.position);
  const to = (directoryPage - start + 1) * 44;
  const arrow = (text, label, page, disabled) =>
    '<button type="button" class="directory-page-arrow" aria-label="' + label + '" data-directory-page="' +
    page + '"' + (disabled ? ' disabled' : '') + '>' + text + '</button>';
  const items = [];
  for (let page = start; page <= end; page++) {
    items.push('<button type="button" aria-label="Page ' + page + '" data-directory-page="' + page + '"' +
      (page === directoryPage ? ' aria-current="page"' : '') + '>' + page + '</button>');
  }

  // Position and easing follow Motion Prompt #064 by Shohei Ohtaki (MIT).
  const translate = value => 'translateX(' + value + 'px)';
  const visual = old ? getComputedStyle(old).transform : 'none';
  nav.innerHTML = '<div class="directory-page-buttons"><span class="directory-pager-indicator" aria-hidden="true"></span>' +
    arrow('‹', 'Previous page', directoryPage - 1, directoryPage === 1) + items.join('') +
    arrow('›', 'Next page', directoryPage + 1, directoryPage === total) + '</div>';
  const indicator = nav.querySelector('.directory-pager-indicator');
  indicator.style.transform = translate(to);
  if (animate && old && (from !== to || visual !== getComputedStyle(indicator).transform)) {
    const x = visual === 'none' ? from : new DOMMatrixReadOnly(visual).m41;
    indicator.animate(Array.from({ length: 41 }, (_, i) => {
      const t = i / 40;
      const eased = t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      return { transform: translate(x + (to - x) * eased) };
    }), { duration: 200 });
  }
  nav.dataset.position = to;
}

function matchesDirectoryLimit(value, limit, compare) {
  return limit === '' || (Number.isFinite(value) && compare(value, Number(limit)));
}

function directoryOptions(getValue) {
  return [...new Set(COLLEGES.map(getValue).filter(Boolean))].sort()
    .map(value => [value, value]);
}

function directorySelect(field, label, options) {
  return '<label>' + label + '<select data-directory-filter="' + field + '">' +
    options.map(([value, text]) => '<option value="' + esc(value) + '"' +
      (directory[field] === value ? ' selected' : '') + '>' + esc(text) + '</option>').join('') + '</select></label>';
}

function directoryNumber(field, label, max) {
  return '<label>' + label + '<input type="number" inputmode="numeric" min="0" max="' + max +
    '" placeholder="Any" value="' + esc(directory[field]) + '" data-directory-filter="' + field + '"></label>';
}

function collegesPage() {
  const majorSuggestions = [...new Set(COLLEGES.flatMap(college => college.profile.majors))]
    .sort((a, b) => a.localeCompare(b))
    .map(name => '<option value="' + esc(name) + '"></option>').join('');
  return '<section class="page">' + heading('College directory', 'Find your college.', 'Search four-year transfer destinations and narrow your results using college profile data.') +
    '<section class="directory-filters" aria-labelledby="directory-filter-title">' +
    '<div class="directory-filter-header"><h2 id="directory-filter-title">Search and filters</h2><button type="button" class="mini" data-reset>Clear filters</button></div>' +
    '<div class="directory-search"><label>College or location<span class="directory-search-field">' + icon('search') + '<input type="search" id="college-search" placeholder="Search by college name or location" value="' + esc(directory.query) + '"></span></label>' +
    directorySelect('sort', 'Sort by', [['directory','Directory order'],['name','College name A–Z'],['tuition','Lowest reported tuition first']]) + '</div>' +
    '<label>Major or field of study<span class="directory-search-field">' + icon('book') +
    '<input type="search" list="directory-majors" placeholder="Try Psychology or Computer Science" value="' + esc(directory.major) +
    '" data-directory-filter="major" aria-describedby="directory-major-note"></span></label>' +
    '<datalist id="directory-majors">' + majorSuggestions + '</datalist>' +
    '<p class="subtle directory-major-note" id="directory-major-note">Matches listed bachelor’s programs and reported fields of study. Check the college profile for transfer availability.</p>' +
    '<fieldset class="directory-filter-group"><legend>College profile</legend><div class="directory-filter-grid">' +
    directorySelect('group', 'College collection', [['','All collections'], ...groupLabels]) +
    directorySelect('state', 'State', [['','All states'], ...directoryOptions(college => college.state)]) +
    directorySelect('ownership', 'Institution ownership', [['','All ownership types'], ...directoryOptions(college => college.profile.ownership)]) +
    directorySelect('setting', 'Campus setting', [['','All settings'], ...directoryOptions(college => college.profile.setting)]) +
    '</div></fieldset><fieldset class="directory-filter-group"><legend>Cost and admission</legend><div class="directory-filter-grid">' +
    directorySelect('tuitionBasis', 'Tuition residency', [['inStateTuition','In-state'],['outOfStateTuition','Out-of-state']]) +
    directoryNumber('maxTuition', 'Maximum annual tuition and fees ($)', 1000000) +
    directoryNumber('minAdmission', 'Minimum overall admission rate (%)', 100) +
    directoryNumber('minPell', 'Minimum Pell Grant coverage (%)', 100) +
    '</div></fieldset><p class="subtle directory-filter-note">Rate and tuition filters use reported profile data and exclude colleges missing the selected figure. Admission rates are college-wide, and Pell Grant coverage is the reported share of students receiving Pell.</p>' +
    '</section><p class="result-count" id="result-count" role="status"></p>' +
    '<nav class="directory-pager" aria-label="College results pages, top" data-directory-pager hidden></nav>' +
    '<div id="results"></div>' +
    '<nav class="directory-pager" aria-label="College results pages, bottom" data-directory-pager hidden></nav></section>';
}
function saveLabel(id) {
  return saved.has(id) ? icon('check') + 'Saved' : icon('bookmark') + 'Save college';
}
function detail(college) {
  const facts = [['Location', college.city || college.state],['Collection',groupLabels.get(college.group)],['Institution',college.type],['Region',college.region]];
  return '<div class="school-dialog-tools"><button type="button" class="school-dialog-close" data-close-school autofocus>' + icon('close') + '<span>Close</span></button></div>' +
    '<article class="school-dialog-content"><div class="detail-header">' + imageOf(college) +
    '<div><span class="eyebrow">Transfer destination</span><h2 class="page-title" id="school-dialog-title">' + esc(college.name) + '</h2></div></div>' +
    (college.identity ? '<p class="lead">' + esc(college.identity) + '</p>' : '') +
    factList(facts) +
    '<div class="actions">' +
    '<button class="save-btn" data-save="' + college.id + '" aria-pressed="' + saved.has(college.id) + '">' + saveLabel(college.id) + '</button></div>' +
    '<section id="school-profile" aria-label="School profile"><p class="subtle" role="status">Loading school data…</p></section></article>';
}
function dropSchoolCards(trigger) {
  const cards = trigger.closest('.college-stage, .grid')?.querySelectorAll('a[data-school]') || [];
  return Array.from(cards).filter(card => {
    if (card === trigger) return false;
    const bounds = card.getBoundingClientRect();
    return bounds.right > 0 && bounds.left < innerWidth && bounds.bottom > 0 && bounds.top < innerHeight;
  }).map((card, index) => {
    const tilt = (index % 7 - 3) * 6;
    return card.animate([
      {transform: 'none', opacity: 1},
      {transform: 'translateY(110vh) rotate(' + tilt + 'deg)', opacity: 0}
    ], {duration: 640, delay: index % 5 * 26, easing: 'cubic-bezier(.58,.04,.86,.54)', fill: 'forwards'});
  });
}
function openSchoolCard(college, trigger) {
  const origin = trigger?.getBoundingClientRect();
  schoolTrigger = trigger;
  schoolDialog.dataset.school = college.id;
  schoolDialog.innerHTML = detail(college);
  schoolDialog.showModal();
  schoolDialog.scrollTop = 0;
  if (origin && !motionPreference.matches) {
    const panel = schoolDialog.getBoundingClientRect();
    const x = origin.left - panel.left;
    const y = origin.top - panel.top;
    schoolDialog.animate([
      {transformOrigin: 'top left', transform: 'translate(' + x + 'px,' + y + 'px) scale(' + (origin.width / panel.width) + ',' + (origin.height / panel.height) + ')'},
      {transformOrigin: 'top left', transform: 'none'}
    ], {duration: 580, easing: 'cubic-bezier(.22,.78,.24,1)'});
    schoolDialog.querySelector('.school-dialog-content').animate(
      [{opacity: 0}, {opacity: 1}], {duration: 420, delay: 100, fill: 'backwards'}
    );
    schoolCardDrops = dropSchoolCards(trigger);
  }
  loadSchoolProfile(schoolDialog.querySelector('#school-profile'), college);
}
function closeSchoolCard(restoreFocus = true) {
  if (!schoolDialog.open) return;
  const id = schoolDialog.dataset.school;
  const trigger = schoolTrigger;
  schoolCardDrops.forEach(animation => animation.cancel());
  schoolCardDrops = [];
  schoolDialog.getAnimations().forEach(animation => animation.cancel());
  schoolDialog.close();
  schoolDialog.replaceChildren();
  schoolTrigger = undefined;
  if (!restoreFocus) return;
  if (location.hash === '#college/' + id) history.replaceState(history.state, '', '#colleges');
  if (lastRoute === 'saved' && !saved.has(id)) main.innerHTML = savedPage();
  (trigger?.isConnected ? trigger : main).focus({preventScroll: true});
}
function majorCard(major) {
  return '<a class="entry major-card" href="' + esc(major.detailsHref) + '">' + activityIcon(major) +
    '<div><h3>' + esc(major.name) + '</h3><p class="subtle">' +
    esc(major.tags.map(tag => interestById.get(tag).name).join(' · ')) + '</p></div></a>';
}
function interestResults() {
  const score = major => major.tags.filter(tag => pickedInterests.has(tag)).length;
  const items = pickedInterests.size ? MAJORS.filter(m => score(m) > 0).sort((a,b) => score(b) - score(a)) : MAJORS;
  document.querySelector('#major-count').textContent = pickedInterests.size ? items.length + ' majors aligned with your interests' : 'All ' + items.length + ' majors';
  document.querySelector('#major-results').innerHTML = items.map(majorCard).join('');
}
function interestsPage() {
  const { id, eyebrow, title, description, interestGroupLabel, actions } = interestsSection;
  return '<section class="page" id="' + esc(id) + '">' + heading(eyebrow, title, description) +
    '<div class="actions">' + actions.map(action =>
      '<a class="primary" href="' + esc(action.href) + '">' + esc(action.label) + '</a>'
    ).join('') + '</div>' +
    '<div class="choice-grid" role="group" aria-label="' + esc(interestGroupLabel) + '">' +
    INTERESTS.map(interest => '<button class="choice" type="button" data-interest="' + esc(interest.id) +
      '" aria-pressed="' + pickedInterests.has(interest.id) + '">' + activityIcon(interest) +
      esc(interest.name) + '</button>').join('') +
    '</div><h2 class="subhead major-list" id="major-count" aria-live="polite"></h2><div class="grid" id="major-results"></div></section>';
}
function majorCatalogPage() {
  return '<section class="page">' + heading('Interest explorer', 'Browse all majors', '') +
    '<label class="search"><span class="sr">Search majors</span><input type="search" id="major-search" placeholder="Search majors" value="' +
    esc(majorCatalog.query) + '"></label><p class="result-count" id="major-catalog-count" role="status">Loading majors…</p>' +
    '<div class="grid" id="major-catalog-results"></div><div class="actions"><button class="primary" type="button" id="more-majors" hidden>Show more majors</button></div></section>';
}

async function openMajorCatalog() {
  const count = document.querySelector('#major-catalog-count');
  try {
    if (!majorCatalog.names.length) {
      const sortNames = new Intl.Collator('en', { sensitivity: 'base' });
      majorCatalog.names = (await loadMajorNames()).sort(sortNames.compare);
    }
    if (count.isConnected) renderMajorCatalog();
  } catch {
    if (count.isConnected) count.textContent = 'The list of majors could not load. Reload the page to try again.';
  }
}

function renderMajorCatalog() {
  const query = majorCatalog.query.trim().toLowerCase();
  const names = majorCatalog.names.filter(name => name.toLowerCase().includes(query));
  document.querySelector('#major-catalog-count').textContent = names.length
    ? 'Showing ' + Math.min(majorCatalog.limit, names.length) + ' of ' + names.length + ' majors'
    : 'No majors match your search.';
  document.querySelector('#major-catalog-results').innerHTML = names.slice(0, majorCatalog.limit).map(name =>
    '<a class="entry major-card" href="#major/name/' + esc(encodeURIComponent(name)) + '"><div><h3>' +
    esc(name) + '</h3></div></a>'
  ).join('');
  document.querySelector('#more-majors').hidden = names.length <= majorCatalog.limit;
}

function majorPage(name, major) {
  const back = major ? interestsSection.href : '#major-catalog';
  const matchHref = major?.matchHref ?? '#match/' + encodeURIComponent(name);
  return '<article class="page"><a class="back-link" href="' + back + '">' + icon('compass') +
    (major ? 'Interest explorer' : 'All majors') + '</a><div class="detail-header">' +
    (major ? activityIcon(major, true) : '') + '<div><span class="eyebrow">Field of study</span><h1 class="page-title">' +
    esc(name) + '</h1></div></div><div id="major-details" aria-busy="true"><p class="lead">' +
    (major ? esc(major.description) : 'Loading major information…') + '</p></div>' +
    '<section class="summary major-school-section" aria-labelledby="major-school-title">' +
    '<h2 id="major-school-title">Compare schools for this major</h2>' +
    '<p class="subtle">Published direct-transfer options appear first, then lower reported tuition. ' +
    'Use Transfer Match to compare fit for your own budget, location, and format.</p>' +
    '<div class="actions"><a class="primary" href="' + esc(matchHref) + '">Personalize school matches</a></div>' +
    '<div id="major-school-list"><p class="subtle" role="status">Loading school offerings…</p></div></section>' +
    (major ? '<div class="major-facts"><section class="summary"><h2>Try it out</h2><p>' + esc(major.activity) +
      '</p></section><section class="summary"><h2>Related interests</h2><p>' +
      major.tags.map(t => interestById.get(t).name).join(' · ') + '</p></section></div>' : '') +
    '</article>';
}

async function renderMajorDetails(name, major) {
  const container = document.querySelector('#major-details');
  try {
    const details = await loadMajorDetails(name);
    const overview = details?.overview || details?.official_definition || major?.description;
    const subjects = details?.what_you_study ?? [];
    const notes = details?.overview && details.overview_note;
    const official = details?.overview && details.official_definition;
    container.innerHTML = '<section class="summary"><h2>Overview</h2><p>' +
      esc(overview || 'An overview is currently unavailable for this listing.') + '</p>' +
      (notes ? '<p class="subtle">' + esc(notes) + '</p>' : '') + '</section>' +
      (subjects.length ? '<section class="summary"><h2>What you study</h2><ul>' +
        subjects.map(subject => '<li>' + esc(subject) + '</li>').join('') + '</ul></section>' : '') +
      (details?.you_might_like_it_if ? '<section class="summary"><h2>Is it a fit?</h2><p>' +
        esc('You might like it if ' + details.you_might_like_it_if) + '</p></section>' : '') +
      (official ? '<section class="summary"><h2>Official field definition</h2><p>' + esc(official) + '</p></section>' : '');
  } catch {
    container.innerHTML = (major ? '<p class="lead">' + esc(major.description) + '</p>' : '') +
      '<p>Major information could not load. Reload the page to try again.</p>';
  } finally {
    container.removeAttribute('aria-busy');
  }
}

async function renderMajorSchools(name) {
  const container = document.querySelector('#major-school-list');
  try {
    const [{ loadMatchingCatalog }, { majorSchoolOfferings, majorNameKey }] = await Promise.all([
      import('./assets/atlas-data.mjs?v=conflict-fields-1'),
      import('./assets/matching/major-offerings.mjs'),
    ]);
    const catalog = await loadMatchingCatalog();
    if (!container.isConnected) return;
    const statuses = {
      direct: 'Direct transfer listed', closed: 'Published closed flag',
      pre_major: 'Pre-major entry', restricted: 'Restricted', separate_application: 'Separate application',
    };
    const defaultBasis = 'in_state';
    const initial = majorSchoolOfferings(catalog, name, defaultBasis);
    if (!initial.length) {
      const key = majorNameKey(name);
      const related = [...new Set(catalog.programs.map(program => program.catalog_major_name)
        .filter(title => title && (' ' + majorNameKey(title) + ' ').includes(' ' + key + ' ')))]
        .sort((a, b) => a.localeCompare(b)).slice(0, 6);
      container.innerHTML = '<p>No exact bachelor’s program title matches this major in the current catalog.</p>' +
        (related.length ? '<h3>Related catalog titles</h3><ul>' + related.map(title =>
          '<li><a href="#major/name/' + esc(encodeURIComponent(title)) + '">' + esc(title) + '</a></li>'
        ).join('') + '</ul>' : '<p>Use Transfer Match to search for a related title.</p>');
      return;
    }
    container.innerHTML = '<label class="major-school-sort">Tuition comparison <select>' +
      '<option value="in_state">In-state</option><option value="out_of_state">Out-of-state</option></select></label>' +
      '<p class="result-count" role="status"></p><div class="grid"></div>' +
      '<button class="mini" type="button">Show more schools</button>';
    const sorter = container.querySelector('select');
    const note = container.querySelector('.result-count');
    const grid = container.querySelector('.grid');
    const more = container.querySelector('button');
    const pageSize = 6;
    let rows = initial;
    let limit = pageSize;
    function render(offset = 0) {
      note.textContent = 'Showing ' + Math.min(limit, rows.length) + ' of ' + rows.length + ' schools';
      const cards = rows.slice(offset, limit).map(({ school, listing, programs, status, in_state, out_of_state }) => {
        const college = listing && collegeById.get(listing.listing_id);
        const schoolName = college?.name || school.atlas_name || school.school_name;
        const titles = [...new Set(programs.map(({ program }) =>
          [program.catalog_major_name, program.award].filter(Boolean).join(' · ')))];
        const content = '<h3>' + esc(schoolName) + '</h3><p>' + esc(titles.join(' / ')) + '</p>' +
          '<p class="subtle">' + esc([college?.city || school.state, statuses[status] || 'Transfer availability needs verification'].filter(Boolean).join(' · ')) + '</p>' +
          factList([
            ['In-state tuition & fees', formatSchoolMoney(in_state) || 'Unknown'],
            ['Out-of-state tuition & fees', formatSchoolMoney(out_of_state) || 'Unknown'],
            ['Cost year', school.cost_academic_year],
          ], 'card-facts');
        return college ? '<a class="entry"' + schoolCardLink(college) + '>' + content + '</a>' :
          '<article class="entry" tabindex="-1">' + content + '</article>';
      }).join('');
      if (offset) grid.insertAdjacentHTML('beforeend', cards);
      else grid.innerHTML = cards;
      more.hidden = limit >= rows.length;
    }
    sorter.addEventListener('change', () => {
      rows = majorSchoolOfferings(catalog, name, sorter.value);
      limit = pageSize;
      render();
    });
    more.addEventListener('click', () => {
      const offset = limit;
      limit += pageSize;
      render(offset);
      grid.children[offset]?.focus();
    });
    render();
  } catch {
    if (container.isConnected) container.textContent = 'School offerings could not load. Try Transfer Match or reload this page.';
  }
}

function catalogMajorName(encodedName) {
  try {
    return encodedName ? decodeURIComponent(encodedName) : '';
  } catch {
    return '';
  }
}

function savedPage() {
  return '<section class="page">' + heading('Your shortlist','Saved colleges.', 'Keep the campuses you want to revisit on this device.') +
    (saved.size ? '<p class="result-count">' + saved.size + (saved.size === 1 ? ' college' : ' colleges') + '</p><div class="grid">' + [...saved].map(id => card(collegeById.get(id))).join('') + '</div>' :
      '<div class="summary"><h2>Your shortlist is empty</h2><p>Open a college profile and choose “Save college” to add it here.</p><div class="actions"><a class="primary" href="#colleges">Explore colleges</a></div></div>') + '</section>';
}
async function openMatching(slot, seed) {
  slot.textContent = 'Loading Transfer Match…';
  try {
    const { mountMatching } = await import('./assets/matching/view.mjs?v=priority-order-1');
    if (slot.isConnected) mountMatching(slot, seed);
  } catch {
    if (!slot.isConnected) return;
    slot.textContent = 'Transfer Match could not load. ';
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = 'Try again';
    retry.addEventListener('click', () => openMatching(slot, seed), { once: true });
    slot.append(retry);
  }
}

function route() {
  closeSchoolCard(false);
  const path = location.hash.slice(1) || 'home';
  const [screen, id, encodedName] = path.split('/');
  const major = screen === 'major' && majorById.get(id);
  const majorName = major?.name || (screen === 'major' && id === 'name' && catalogMajorName(encodedName));
  const linkedCollege = screen === 'college' && collegeById.get(id);
  const isWall = screen === 'home' || screen === 'majors';
  const wasWall = lastRoute === 'home' || lastRoute === 'majors';
  if (wasWall && !isWall) {
    scrollCue?.disconnect();
    scrollCue = undefined;
  }
  const nav = {home:'home', majors:'interests', colleges:'colleges', college:'colleges', major:'interests', 'major-catalog':'interests', interests:'interests', 'financial-aid':'financial-aid', saved:'saved'}[screen];
  document.querySelectorAll('[data-nav]').forEach(a => {
    a.removeAttribute('aria-current');
    if (a.dataset.nav === nav) a.setAttribute('aria-current','page');
  });
  let title = 'Explore your next campus';
  if (isWall) {
    if (!wasWall) {
      main.innerHTML = home();
      scrollCue = mountScrollCue(main.querySelector('.scroll-cue canvas'));
    }
    applyMotion();
  } else if (screen === 'colleges' || linkedCollege) {
    main.innerHTML = collegesPage();
    directoryResults();
    title = 'College directory';
  } else if (screen === 'interests') {
    main.innerHTML = interestsPage();
    interestResults();
    title = interestsSection.eyebrow;
  } else if (screen === 'financial-aid') {
    main.innerHTML = financialAidPage();
    mountFinancialAid(main.querySelector('#aid-form'));
    title = 'Financial Aid Estimator';
  } else if (screen === 'major-catalog') {
    main.innerHTML = majorCatalogPage();
    openMajorCatalog();
    title = 'Browse all majors';
  } else if (majorName) {
    main.innerHTML = majorPage(majorName, major);
    renderMajorDetails(majorName, major);
    renderMajorSchools(majorName);
    title = majorName;
  } else if (screen === 'match') {
    main.innerHTML = '<div id="transfer-match"></div>';
    openMatching(main.firstElementChild, catalogMajorName(id));
    title = 'Transfer Match';
  } else if (screen === 'saved') {
    main.innerHTML = savedPage();
    title = 'Saved colleges';
  } else {
    main.innerHTML = '<section class="page">' + heading('Transfer Atlas','Page not found.', '') + '<a class="primary" href="#home">Explore the atlas</a></section>';
    title = 'Page not found';
  }
  document.title = title + ' · Transfer Atlas';
  if (lastRoute && !(isWall && wasWall)) main.focus({preventScroll:true});
  if (screen === 'majors') {
    const majorWall = document.querySelector('#major-wall');
    majorWall.focus({preventScroll:true});
    majorWall.scrollIntoView({behavior:wasWall && !motionPreference.matches ? 'smooth' : 'instant'});
  } else {
    window.scrollTo({top:0,behavior:'instant'});
  }
  lastRoute = path;
  if (linkedCollege) openSchoolCard(linkedCollege);
}
function applyMotion() {
  main.classList.toggle('paused', paused);
  main.classList.toggle('playing', !paused);
  scrollCue?.setPaused(paused || motionPreference.matches);
  for (const button of main.querySelectorAll('[data-motion]')) button.innerHTML = motionLabel();
}
document.querySelector('#skip').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
});
schoolDialog.addEventListener('cancel', event => {
  event.preventDefault();
  closeSchoolCard();
});
schoolDialog.addEventListener('click', event => {
  if (event.target.closest('[data-close-school]')) {
    closeSchoolCard();
  } else if (event.target === schoolDialog) {
    const rect = schoolDialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) closeSchoolCard();
  }
});
document.addEventListener('click', event => {
  const action = event.target.closest('button, a');
  if (!action || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (action.matches('[data-school]')) {
    event.preventDefault();
    openSchoolCard(collegeById.get(action.dataset.school), action);
  } else if (action.matches('[data-motion]')) {
    paused = !paused;
    applyMotion();
  } else if (action.matches('[data-directory-page]')) {
    const next = Number(action.dataset.directoryPage);
    if (next === directoryPage || action.disabled) return;
    directoryPage = next;
    directoryResults(action.closest('[data-directory-pager]'));
  } else if (action.matches('[data-reset]')) {
    directoryPage = 1;
    Object.assign(directory, directoryDefaults);
    main.innerHTML = collegesPage();
    directoryResults();
    document.querySelector('#college-search').focus();
  } else if (action.matches('[data-interest]')) {
    const id = action.dataset.interest;
    if (pickedInterests.has(id)) pickedInterests.delete(id); else pickedInterests.add(id);
    action.setAttribute('aria-pressed', String(pickedInterests.has(id)));
    interestResults();
  } else if (action.id === 'more-majors') {
    majorCatalog.limit += 48;
    renderMajorCatalog();
    document.querySelectorAll('#major-catalog-results a')[majorCatalog.limit - 48]?.focus();
  } else if (action.matches('[data-save]')) {
    const id = action.dataset.save;
    if (saved.has(id)) saved.delete(id); else saved.add(id);
    action.innerHTML = saveLabel(id);
    action.setAttribute('aria-pressed', String(saved.has(id)));
    document.querySelector('#badge').textContent = saved.size;
    announcement.textContent = saved.has(id) ? 'College added to your shortlist.' : 'College removed from your shortlist.';
    try { localStorage.setItem('transfer-atlas.saved', JSON.stringify([...saved])); } catch { announcement.textContent += ' Changes are available for this session.'; }
  } else if (action.hash && action.hash === location.hash && action.origin === location.origin && ['#home','#majors'].includes(action.hash)) {
    event.preventDefault();
    route();
  }
});
main.addEventListener('input', event => {
  if (event.target.id === 'college-search') {
    directory.query = event.target.value;
    directoryPage = 1;
    directoryResults();
  } else if (event.target.dataset.directoryFilter) {
    if (!event.target.reportValidity()) return;
    directory[event.target.dataset.directoryFilter] = event.target.value;
    directoryPage = 1;
    directoryResults();
  } else if (event.target.id === 'major-search') {
    majorCatalog.query = event.target.value;
    majorCatalog.limit = 48;
    if (majorCatalog.names.length) renderMajorCatalog();
  }
});
motionPreference.addEventListener('change', () => { paused = motionPreference.matches; applyMotion(); });
window.addEventListener('hashchange', route);
document.querySelector('#badge').textContent = saved.size;
route();
