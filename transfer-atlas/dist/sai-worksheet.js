'use strict';

// 2026–27 FSA SAI and Pell Grant Eligibility Guide, v1.1.
// Tables A1–A5, B1–B3, C1–C6 and 2024 HHS poverty guidelines.
const saiWorksheet = (() => {
  const award = { maximum: 7395, minimum: 740 };
  const round = value => Math.sign(value) * Math.round(Math.round(Math.abs(value) * 1000) / 1000);
  const positive = value => Math.max(0, value);

  function incomeProtection(size, first, amounts, increment) {
    return amounts[Math.min(size - first, amounts.length - 1)] +
      positive(size - first - amounts.length + 1) * increment;
  }

  function assessment(available) {
    const brackets = [
      [43900, 11870, 0.47], [38400, 9670, 0.40], [32800, 7766, 0.34],
      [27300, 6171, 0.29], [21800, 4796, 0.25], [-8500, -1870, 0.22]
    ];
    const bracket = brackets.find(([threshold]) => available >= threshold);
    if (!bracket) return -1870;
    const [threshold, base, rate] = bracket;
    return round(base + (available - threshold) * rate);
  }

  function payroll(returns) {
    let medicare = 0;
    let socialSecurity = 0;
    for (const {status, wages: earned} of returns) {
      const wages = positive(earned);
      const hiLimit = { joint: 250000, separate: 125000 }[status] ?? 200000;
      const ssLimit = status === 'joint' ? 337200 : 168600;
      medicare += Math.min(wages, hiLimit) * 0.0145 + positive(wages - hiLimit) * 0.0235;
      socialSecurity += Math.min(wages, ssLimit) * 0.062;
    }
    return round(medicare) + round(socialSecurity);
  }

  function availableIncome(data, protection, employmentAllowance) {
    const income = data.agi + data.retirementDeductions + data.taxExemptInterest +
      positive(data.iraDistributions - data.iraRollovers) +
      positive(data.pensionDistributions - data.pensionRollovers) + Math.abs(data.foreignIncome);
    const offsets = data.taxableAid + data.educationCredits + data.workStudy;
    const earned = data.returns.reduce((total, entry) => total + entry.wages, 0);
    const employment = employmentAllowance ? round(Math.min(5000, positive(earned) * 0.35)) : 0;
    return income - offsets - data.taxes - payroll(data.returns) - protection - employment;
  }

  function adjustedBusiness(value) {
    if (value > 870000) return 452500 + value - 870000;
    if (value > 520000) return round(242500 + (value - 520000) * 0.6);
    if (value > 175000) return round(70000 + (value - 175000) * 0.5);
    return round(positive(value) * 0.4);
  }

  function assets(data, rate, exempt) {
    if (exempt) return 0;
    return round((data.cash + positive(data.investments) + adjustedBusiness(data.business) +
      data.childSupport) * rate);
  }

  function scheduledPell(sai, maximumEligible, minimumEligible) {
    if (sai >= 2 * award.maximum) return 0;
    if (maximumEligible || sai <= 0) return award.maximum;
    if (sai <= award.maximum - award.minimum) return Math.round((award.maximum - sai) / 5) * 5;
    return minimumEligible == null ? null : minimumEligible ? award.minimum : 0;
  }

  function povertyGuideline(region, size) {
    const [base, increment] = { other: [15060, 5380], alaska: [18810, 6730], hawaii: [17310, 6190] }[region];
    return base + (size - 1) * increment;
  }

  function qualifiesForMaximum({region, size, singleParent}, household) {
    const income = household.agi + Math.abs(household.foreignIncome);
    return income > 0 && income <= round(povertyGuideline(region, size) * (singleParent ? 2.25 : 1.75));
  }

  function estimate({dependent, married, size, region, nonfiler, singleParent, benefits,
    simpleSchedules, isParent, student, household}) {
    const hasDependents = size > (married ? 2 : 1);
    const formula = dependent ? 'A' : hasDependents ? 'C' : 'B';
    if (nonfiler) return { sai: -1500, pell: award.maximum, formula };

    const poverty = povertyGuideline(region, size);
    const pellIncome = household.agi + Math.abs(household.foreignIncome);
    const maximumEligible = qualifiesForMaximum({region, size, singleParent}, household);
    const minimumRate = dependent ? (singleParent ? 3.25 : 2.75)
      : singleParent ? 4 : isParent ? 3.5 : 2.75;
    const minimumEligible = pellIncome <= round(poverty * minimumRate);
    const exempt = maximumEligible || benefits || (household.agi < 60000 && simpleSchedules);
    let calculated;
    if (dependent) {
      const protection = incomeProtection(size, 2, [29190, 36330, 44880, 52950, 61930], 6990);
      const parentIncome = availableIncome(household, protection, true) + assets(household, 0.12, exempt);
      const studentIncome = availableIncome(student, 11770 + positive(-parentIncome), false);
      calculated = assessment(parentIncome) + positive(round(studentIncome * 0.5)) + assets(student, 0.2, exempt);
    } else if (formula === 'B') {
      const income = availableIncome(household, married ? 29350 : 18310, married);
      calculated = round(income * 0.5) + assets(household, 0.2, exempt);
    } else {
      const protection = married
        ? incomeProtection(size, 3, [57730, 71280, 84120, 98370], 11110)
        : incomeProtection(size, 2, [54950, 68430, 84480, 99700, 116590], 13180);
      calculated = assessment(availableIncome(household, protection, true) + assets(household, 0.07, exempt));
    }
    const sai = Math.max(-1500, Math.min(maximumEligible ? 0 : 999999, calculated));
    return { sai, pell: scheduledPell(sai, maximumEligible, minimumEligible), formula };
  }

  return { award, estimate, scheduledPell, qualifiesForMaximum };
})();
