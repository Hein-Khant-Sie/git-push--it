'use strict';

const aidCurrency = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 2
});

function financialAidPage() {
  const schools = [...COLLEGES].sort((a, b) => a.name.localeCompare(b.name));
  const options = schools.map(school =>
    '<option value="' + esc(school.id) + '">' + esc(school.name) + '</option>'
  ).join('');

  return '<section class="page">' +
    heading('Transfer planning', 'Financial Aid Estimator', 'Estimate how much Federal Pell Grant aid you might receive and what you may have left to pay for college.') +
    `<div class="aid-layout">
      <form class="aid-panel aid-form" id="aid-form" method="post" autocomplete="off">
        <h2 class="aid-wide">Do you know your Student Aid Index (SAI)?</h2>
        <p class="subtle aid-wide">The SAI helps determine how much financial aid you may qualify for. Your college calculates your bill separately.</p>
        <label class="aid-wide">Award year
          <select name="year">
            <option value="2026">2026–27</option>
            <option value="other">Another award year</option>
          </select>
        </label>
        ${worksheetSelect('path', 'How would you like to start?', [['known', 'I know my SAI'], ['estimate', 'I need an estimate']])}
        <div class="aid-wide aid-form" id="aid-estimate-options" hidden>
          ${worksheetSelect('estimatePath', 'Choose an estimate option', [['atlas', 'Estimate on Transfer Atlas'], ['federal', 'Use the federal estimator']])}
          <p class="subtle aid-wide" id="aid-year-note"></p>
        </div>
        <div class="aid-wide aid-form" id="aid-federal" hidden>
          <p class="aid-wide"><a class="aid-text-link" href="${federalEstimatorUrl}" target="_blank" rel="noopener noreferrer">Open the Federal Student Aid Estimator</a> in a new tab. Check the year shown on StudentAid.gov before using its result.</p>
          ${worksheetSelect('federalInput', 'What did the federal estimator give you?', [['sai', 'A Student Aid Index'], ['pell', 'A Pell Grant amount']])}
          <label class="aid-wide" id="aid-manual-pell">Federal Pell estimate ($)
            <input name="manualPell" type="number" inputmode="decimal" min="0" max="100000" step="0.01" required>
          </label>
        </div>
        <div class="aid-wide aid-form" id="aid-known-sai" hidden>
          ${worksheetNumber('sai', 'Student Aid Index (SAI)', {required: true, min: -1500, max: 999999})}
          <label>Known Pell eligibility (optional)
            <select name="pellEligibility">
              <option value="unknown">I’m unsure</option>
              <option value="maximum">Maximum Pell confirmed</option>
              <option value="minimum">Minimum Pell confirmed</option>
              <option value="no-minimum">Minimum Pell ruled out</option>
              <option value="special">FSA Special Rule confirmed</option>
            </select>
          </label>
        </div>
        ${worksheetFields()}
        <h2 class="aid-wide aid-cost-heading">College costs and other aid</h2>
        <p class="subtle aid-wide">Optional. Add these amounts to see your estimated net price.</p>
        <label>College
          <select name="college"><option value="">Enter costs manually</option>${options}</select>
        </label>
        <label>Tuition residency
          <select name="residency">
            <option value="in-state">In-state</option>
            <option value="out-of-state">Out-of-state</option>
          </select>
        </label>
        <label class="aid-wide">Annual cost of attendance ($)
          <input name="cost" type="number" inputmode="decimal" min="0" max="1000000000" step="0.01" aria-describedby="aid-cost-note">
        </label>
        <p class="subtle aid-wide" id="aid-cost-note" aria-live="polite"></p>
        <label>Annual New York TAP ($)
          <input name="tap" type="number" inputmode="decimal" min="0" max="1000000000" step="0.01" placeholder="0" aria-describedby="aid-award-note">
        </label>
        <label>Other annual grants ($)
          <input name="grants" type="number" inputmode="decimal" min="0" max="1000000000" step="0.01" placeholder="0" aria-describedby="aid-award-note">
        </label>
        <label>Annual scholarships ($)
          <input name="scholarships" type="number" inputmode="decimal" min="0" max="1000000000" step="0.01" placeholder="0" aria-describedby="aid-award-note">
        </label>
        <p class="subtle aid-wide" id="aid-award-note">Enter expected or confirmed TAP, other grants, and scholarships. Enter each award once. TAP amounts come from you. <a class="aid-text-link" href="https://hesc.ny.gov/find-aid/nys-grants-scholarships/tuition-assistance-program-tap" target="_blank" rel="noopener noreferrer">New York TAP eligibility</a>.</p>
        <div class="aid-wide"><button type="submit" class="primary" disabled>Calculate estimate</button></div>
      </form>
      <section class="aid-panel aid-summary" aria-labelledby="aid-summary-title">
        <h2 id="aid-summary-title">Your financial aid estimate</h2>
        <div id="aid-result" role="status" aria-atomic="true">
          <p class="subtle">Choose how to estimate Pell. Add a college cost to see what you may have left to pay.</p>
        </div>
        <p class="subtle">Net price subtracts grants and scholarships from annual costs. Loans and work-study can help cover the remaining cost. Check your school’s aid offer for actual award amounts.</p>
        <a class="aid-text-link" href="https://fsapartners.ed.gov/knowledge-center/library/dear-colleague-letters/2026-01-30/2026-27-federal-pell-grant-maximum-and-minimum-award-amounts">2026–27 federal Pell Grant rules</a>
      </section>
    </div></section>`;
}

function mountFinancialAid(form) {
  const { college, residency, cost, grants, scholarships, tap, sai, pellEligibility,
    year, path, estimatePath, federalInput, manualPell } = form.elements;
  const supported = () => year.value === '2026';
  const useAtlas = () => path.value === 'estimate' && estimatePath.value === 'atlas' && supported();
  const useFederal = () => path.value === 'estimate' && estimatePath.value === 'federal';
  const useSai = () => supported() && (path.value === 'known' || (useFederal() && federalInput.value === 'sai'));
  const useManual = () => useFederal() && federalInput.value === 'pell';
  const worksheet = mountSaiWorksheet(form, useAtlas);

  function show(selector, visible) {
    const region = form.querySelector(selector);
    region.hidden = !visible;
    for (const field of region.querySelectorAll('input, select')) field.disabled = !visible;
  }

  function syncPaths() {
    estimatePath.querySelector('[value="atlas"]').disabled = !supported();
    if (!supported() && estimatePath.value === 'atlas') estimatePath.value = 'federal';
    if (!supported() && path.value === 'known') {
      path.value = 'estimate';
      estimatePath.value = 'federal';
      federalInput.value = 'pell';
    }
    path.querySelector('[value="known"]').disabled = !supported();
    federalInput.querySelector('[value="sai"]').disabled = !supported();
    if (!supported() && useFederal()) federalInput.value = 'pell';
    show('#aid-estimate-options', path.value === 'estimate');
    show('#aid-federal', useFederal());
    show('#aid-manual-pell', useManual());
    show('#aid-known-sai', useSai());
    worksheet.refresh();
    form.querySelector('#aid-year-note').textContent = supported() ? ''
      : 'Transfer Atlas calculates SAI and Pell for 2026–27. For another year, use a Pell amount for that year from an official source.';
  }
  const note = form.querySelector('#aid-cost-note');
  const result = form.closest('.aid-layout').querySelector('#aid-result');
  const initialResult = result.innerHTML;

  function useAtlasCost() {
    residency.disabled = !college.value;
    const profile = collegeById.get(college.value)?.profile;
    const amount = residency.value === 'in-state' ? profile?.inStateOnCampusCost : profile?.outOfStateOnCampusCost;
    const hasAtlasCost = Number.isFinite(amount) && amount >= 0;
    cost.value = hasAtlasCost ? amount : '';
    const dataYear = profile?.costAcademicYear;
    note.textContent = hasAtlasCost
      ? 'Atlas on-campus cost' + (dataYear ? ' for ' + dataYear : '') + '. Replace it if it differs from your award year, housing, or enrollment.'
      : (profile ? 'The Atlas has no on-campus total for this option. ' : '') +
        'Enter your annual total, including tuition, fees, housing, meals, and other expenses.';
  }

  college.addEventListener('change', useAtlasCost);
  residency.addEventListener('change', () => {
    if (college.value) useAtlasCost();
  });
  for (const event of ['input', 'change']) {
    form.addEventListener(event, () => {
      syncPaths();
      if (result.innerHTML !== initialResult) result.innerHTML = initialResult;
    });
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const cents = field => Math.round((field.valueAsNumber || 0) * 100);
    const hasCost = cost.value !== '';
    const annualCost = cents(cost);
    const otherAid = cents(tap) + cents(grants) + cents(scholarships);
    const money = amount => aidCurrency.format(amount / 100);
    const worksheetResult = useAtlas() ? worksheet.calculate() : null;
    let pell = null;
    let source = '';
    let status = 'More information needed to estimate Pell.';
    if (useManual()) {
      pell = cents(manualPell);
      source = 'Federal Pell estimate entered by you';
    } else if (worksheetResult) {
      pell = worksheetResult.pell * 100;
      source = 'Estimated SAI ' + worksheetResult.sai.toLocaleString('en-US') + ' · Federal worksheet ' + worksheetResult.formula;
    } else if (useSai()) {
      const minimum = { minimum: true, 'no-minimum': false }[pellEligibility.value];
      const calculated = pellEligibility.value === 'special' ? saiWorksheet.award.maximum
        : saiWorksheet.scheduledPell(sai.valueAsNumber, pellEligibility.value === 'maximum', minimum);
      pell = calculated == null ? null : calculated * 100;
      source = 'Based on the SAI you entered';
      if (pell == null) status = 'More information needed. Check your federal estimate to see if you qualify for minimum Pell.';
    } else if (useAtlas()) {
      status = 'Use the federal estimator or ask your college about this tax or dependency situation.';
    } else if (!supported()) {
      status = 'Enter a Pell estimate from an official source for your selected year.';
    }

    if (pell !== null && hasCost && !useManual()) pell = Math.min(annualCost, pell);
    const netPrice = hasCost && pell !== null ? Math.max(0, annualCost - pell - otherAid) : null;
    result.innerHTML = '<p class="aid-result-label">Estimated Federal Pell Grant</p>' +
      (pell === null ? '<p class="subtle">' + esc(status) + '</p>' : '<p class="aid-total">' + money(pell) + '</p>') +
      (source ? '<p class="subtle">' + esc(source) + '</p>' : '') +
      factList([
        ['Estimated annual cost after grants and scholarships', netPrice === null ? '' : money(netPrice)],
        ['Annual cost of attendance', hasCost ? money(annualCost) : ''],
        ['TAP entered', tap.value !== '' ? money(cents(tap)) : ''],
        ['Other grants and scholarships entered', money(cents(grants) + cents(scholarships))]
      ], 'aid-breakdown') +
      (hasCost && pell === null ? '<p class="subtle">Annual cost after entered aid, before any Pell estimate: ' +
        money(Math.max(0, annualCost - otherAid)) + '.</p>' : '') +
      (!useManual() && pell !== null ? '<p class="subtle">Scheduled amount assumes an eligible student enrolled full time for a full academic year. Part-time enrollment, Pell already used, or nonfederal grants covering your full cost can change your award. If FSA confirms you qualify under the Special Rule, use that option with your official SAI.</p>' : '');
  });
  useAtlasCost();
  syncPaths();
  form.querySelector('button[type="submit"]').disabled = false;
}
