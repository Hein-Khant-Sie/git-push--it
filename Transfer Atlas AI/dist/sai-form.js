'use strict';

const saiGuideUrl = 'https://fsapartners.ed.gov/knowledge-center/library/guides-worksheets/2025-06-13/2026-27-student-aid-index-sai-and-pell-grant-eligibility-guide-updated-aug-25-2025';
const federalEstimatorUrl = 'https://studentaid.gov/aid-estimator/';

function worksheetSelect(name, label, options) {
  return '<label>' + label + '<select name="' + name + '" required><option value="">Choose an answer</option>' +
    options.map(([value, title]) => '<option value="' + value + '">' + title + '</option>').join('') + '</select></label>';
}

function worksheetNumber(name, label, {required = false, min = 0, max = 1000000000} = {}) {
  return '<label>' + label + '<input type="number" inputmode="numeric" step="1" min="' + min + '" max="' + max +
    '" name="' + name + '"' + (required ? ' required' : ' placeholder="0"') + '></label>';
}

function worksheetIncome(prefix, title) {
  const number = (name, label, options) => worksheetNumber(prefix + name, label, options);
  const statuses = [['single', 'Single'], ['head', 'Head of household'], ['surviving', 'Qualifying surviving spouse'],
    ['joint', 'Married filing jointly'], ['separate', 'Married filing separately'], ['none', 'Did not file']];
  return `<fieldset class="aid-wide aid-fields" data-income="${prefix}">
    <legend>${title}</legend>
    <p class="subtle aid-wide">Use whole-dollar amounts for 2024. For wages, add Form 1040 line 1z and Schedule 1 lines 3 and 6, counting negative lines as zero. For a joint return, enter the combined wages once. For separate returns, combine the tax amounts below and enter each person’s wages separately.</p>
    ${prefix === 'house' ? worksheetSelect(prefix + 'status', '2024 federal filing status', statuses) : ''}
    ${number('wages', 'Income earned from work', {required: true})}
    ${prefix === 'house' ? `<div class="aid-wide aid-form" data-second-return hidden>
      ${worksheetSelect(prefix + 'secondStatus', 'Second contributor’s filing status', statuses.filter(([value]) => value !== 'joint'))}
      ${number('secondWages', 'Second contributor’s income from work', {required: true})}
    </div>` : ''}
    ${number('agi', 'Adjusted gross income (Form 1040, line 11)', {required: true, min: -1000000000})}
    ${number('taxes', 'Income tax paid for FAFSA (Form 1040, line 24)', {required: true})}
    <details class="aid-wide">
      <summary>Other income and tax adjustments, if applicable</summary>
      <div class="aid-form aid-detail">
        ${number('retirementDeductions', 'Deductible IRA and self-employed retirement payments')}
        ${number('taxExemptInterest', 'Tax-exempt interest')}
        ${number('iraDistributions', 'Untaxed IRA distributions before rollovers')}
        ${number('iraRollovers', 'IRA rollovers')}
        ${number('pensionDistributions', 'Untaxed pension distributions before rollovers')}
        ${number('pensionRollovers', 'Pension rollovers')}
        ${number('foreignIncome', 'Foreign earned income exclusion', {min: -1000000000})}
        ${number('taxableAid', 'Grants and scholarships reported as taxable income')}
        ${number('educationCredits', 'Education credits reported on FAFSA')}
        ${number('workStudy', 'Federal Work-Study earnings')}
      </div>
    </details>
  </fieldset>`;
}

function worksheetAssets(prefix, title, childSupport = true) {
  return `<fieldset class="aid-wide aid-fields" data-assets="${prefix}">
    <legend>${title}</legend>
    <p class="subtle aid-wide">Use FAFSA-reportable amounts. Exclude your primary home, retirement accounts, eligible family businesses with 100 or fewer full-time employees, farms where your family lives, and eligible family fishing businesses.</p>
    ${worksheetNumber(prefix + 'cash', 'Cash, savings, and checking')}
    ${worksheetNumber(prefix + 'investments', 'Net worth of reportable investments')}
    ${worksheetNumber(prefix + 'business', 'Net worth of reportable businesses and farms')}
    ${childSupport ? worksheetNumber(prefix + 'childSupport', 'Child support received in the last complete calendar year') : ''}
  </fieldset>`;
}

function worksheetFields() {
  const yesNo = [['yes', 'Yes'], ['no', 'No']];
  return `<fieldset class="aid-wide aid-fields" id="sai-fields">
    <legend>Estimate my SAI on Transfer Atlas</legend>
    <p class="subtle aid-wide">For 2026–27. Use your 2024 tax figures. Your answers stay in this page while it is open.</p>
    ${worksheetSelect('dependency', 'FAFSA dependency status', [['dependent', 'Dependent'], ['independent', 'Independent'], ['uncertain', 'I’m unsure or have unusual circumstances']])}
    <p class="aid-wide subtle"><a class="aid-text-link" href="https://studentaid.gov/apply-for-aid/fafsa/filling-out/dependency" target="_blank" rel="noopener noreferrer">How FAFSA determines dependency</a></p>
    <div class="aid-wide aid-form" id="sai-household" hidden>
      ${worksheetSelect('married', 'Is the household’s FAFSA marital status married?', yesNo)}
      ${worksheetSelect('nonfiler', 'Was everyone in this household exempt from filing a 2024 federal return because of low income?', yesNo)}
      <p class="subtle aid-wide" id="sai-household-note"></p>
      <div class="aid-wide aid-form" id="sai-tax-details" hidden>
        ${worksheetNumber('familySize', 'FAFSA family size, including the student', {required: true, min: 1, max: 100})}
        ${worksheetSelect('region', 'Legal residence of the parent or independent student', [['other', 'Other state or jurisdiction'], ['alaska', 'Alaska'], ['hawaii', 'Hawaii']])}
        <div id="sai-parent-status" hidden>
          ${worksheetSelect('isParent', 'Are you a parent of a dependent you report on FAFSA?', yesNo)}
        </div>
        ${worksheetSelect('eitc', 'Was the 2024 Earned Income Tax Credit received?', yesNo)}
        ${worksheetSelect('ordinaryTaxes', 'Can you use the U.S. tax figures for this household?', [['yes', 'Yes'], ['no', 'No or unsure']])}
        <p class="subtle aid-wide">For foreign tax returns or income, changes in which spouse is reported, or parents living abroad, use the federal estimator or ask your college.</p>
        ${worksheetIncome('house', 'Household’s 2024 income')}
        ${worksheetIncome('student', 'Student’s 2024 income')}
        <div class="aid-wide aid-form" id="sai-exemption" hidden>
          ${worksheetSelect('benefits', 'Qualifying federal benefits in 2024 or 2025?', yesNo)}
          <p class="subtle aid-wide">Check whether FAFSA counts a benefit received by you or an applicable parent or spouse, such as SNAP, Medicaid, or SSI.</p>
          ${worksheetSelect('schedules', 'Does the household meet the tax schedule condition?', yesNo)}
          <p class="subtle aid-wide">Choose Yes if nobody filed schedules A, B, D, E, F, or H, and any Schedule C net business gain or loss was within $10,000.</p>
        </div>
        ${worksheetAssets('house', 'Household assets')}
        ${worksheetAssets('student', 'Student assets', false)}
      </div>
    </div>
    <p class="subtle aid-wide"><a class="aid-text-link" href="${saiGuideUrl}" target="_blank" rel="noopener noreferrer">2026–27 federal worksheets</a></p>
  </fieldset>`;
}

function mountSaiWorksheet(form, active) {
  const field = name => form.elements.namedItem(name);
  const value = name => field(name).value;
  const number = name => field(name)?.valueAsNumber || 0;
  const yes = name => value(name) === 'yes';
  const select = selector => form.querySelector(selector);

  function toggle(element, visible) {
    element.hidden = !visible;
    if (element instanceof HTMLFieldSetElement) {
      element.disabled = !visible;
    } else {
      for (const input of element.querySelectorAll('select, input')) input.disabled = !visible;
    }
  }

  function refresh() {
    const local = active();
    toggle(select('#sai-fields'), local);
    if (!local) return;
    const dependent = value('dependency') === 'dependent';
    const known = dependent || value('dependency') === 'independent';
    const married = yes('married');
    const taxDetails = known && value('nonfiler') === 'no';
    toggle(select('#sai-household'), known);
    select('#sai-household-note').textContent = dependent
      ? 'For these questions, use the parent household that FAFSA requires you to report.'
      : 'For these questions, use your information and your spouse’s if FAFSA includes them.';
    toggle(select('#sai-tax-details'), taxDetails);

    const size = field('familySize');
    size.min = (dependent ? 2 : 1) + Number(married);
    const ordinary = yes('ordinaryTaxes');
    const taxInputs = taxDetails && ordinary;
    toggle(select('[data-income="house"]'), taxInputs);
    toggle(select('[data-income="student"]'), taxInputs && dependent);
    toggle(select('[data-income="house"] [data-second-return]'), taxInputs && married && value('housestatus') !== 'joint');

    const hasDependents = number('familySize') > (married ? 2 : 1);
    toggle(select('#sai-parent-status'), taxDetails && !dependent && hasDependents);
    const isParent = !dependent && hasDependents && yes('isParent');
    const singleParent = !married && (dependent || hasDependents) &&
      (['head', 'surviving'].includes(value('housestatus')) || yes('eitc'));
    const context = {
      dependent, married, size: number('familySize'), region: value('region'),
      nonfiler: yes('nonfiler'), singleParent, isParent
    };
    const ready = taxInputs && context.size >= Number(size.min) && context.region && value('housestatus') &&
      field('houseagi').value !== '' && value('eitc');
    const poverty = ready && saiWorksheet.qualifiesForMaximum(context, readIncome('house'));
    toggle(select('#sai-exemption'), Boolean(ready && !poverty));
    field('schedules').disabled = !ready || poverty || number('houseagi') >= 60000 || yes('benefits');
    const exempt = poverty || yes('benefits') || (number('houseagi') < 60000 && yes('schedules'));
    toggle(select('[data-assets="house"]'), Boolean(ready && !exempt));
    toggle(select('[data-assets="student"]'), Boolean(ready && !exempt && dependent));
    return context;
  }

  function readIncome(prefix) {
    const names = ['agi', 'taxes', 'retirementDeductions', 'taxExemptInterest', 'iraDistributions',
      'iraRollovers', 'pensionDistributions', 'pensionRollovers', 'foreignIncome', 'taxableAid',
      'educationCredits', 'workStudy', 'cash', 'investments', 'business', 'childSupport'];
    const data = Object.fromEntries(names.map(name => [name, number(prefix + name)]));
    data.returns = [{status: prefix === 'student' ? 'single' : value(prefix + 'status'), wages: number(prefix + 'wages')}];
    if (prefix === 'house' && !field(prefix + 'secondStatus').disabled && yes('married') && value('housestatus') !== 'joint') {
      data.returns.push({status: value(prefix + 'secondStatus'), wages: number(prefix + 'secondWages')});
    }
    return data;
  }

  function calculate() {
    const context = refresh();
    if (value('dependency') === 'uncertain' || (!context.nonfiler && !yes('ordinaryTaxes'))) return null;
    return saiWorksheet.estimate({
      ...context,
      benefits: yes('benefits'),
      simpleSchedules: yes('schedules'),
      household: readIncome('house'),
      student: readIncome('student')
    });
  }

  return { refresh, calculate };
}
