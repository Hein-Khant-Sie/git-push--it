'use strict';

const admissionRoutes = {
  '190150': {
    standard: {
      title: 'Columbia College transfer',
      url: 'https://undergrad.admissions.columbia.edu/apply/transfer',
      programs: /^Columbia College transfer$/i
    },
    alternatives: [
      {
        title: 'Columbia Engineering (SEAS) transfer',
        url: 'https://undergrad.admissions.columbia.edu/apply/transfer',
        programs: /^Columbia Engineering \(SEAS\) transfer$/i,
        audience: /^transfer applicants to Columbia Engineering\b/i,
        shared: audience => !/^(?:transfer applicants to Columbia College$|Columbia College transfer applicants)/i.test(audience)
      },
      {
        title: 'School of General Studies (GS)',
        url: 'https://www.gs.columbia.edu/content/how-apply',
        programs: /^School of General Studies$/i,
        audience: /\b(?:School of General Studies|GS)\b/i
      },
      {
        title: 'Columbia Engineering Combined Plan',
        url: 'https://undergrad.admissions.columbia.edu/apply/combinedplan',
        programs: /^Combined Plan\b/i,
        audience: /^Combined Plan applicants\b/i
      },
      {
        title: 'BMCC–Columbia NYC Scholars',
        url: 'https://www.gs.columbia.edu/bmcc-columbia-nyc-scholars',
        programs: /BMCC-Columbia NYC Scholars/i,
        description: 'A joint pathway for students currently pursuing an associate degree at BMCC who plan to complete it before continuing at Columbia GS.'
      }
    ]
  },
  '130794': {
    standard: { title: 'Yale College Transfer Program', url: 'https://admissions.yale.edu/transfer' },
    alternatives: [{
      title: 'Eli Whitney Students Program',
      url: 'https://admissions.yale.edu/eli-whitney-apply',
      audience: /^Eli Whitney Students Program applicants\b/i
    }]
  },
  '217156': {
    alternatives: [{
      title: 'Resumed Undergraduate Education (RUE)',
      url: 'https://admission.brown.edu/rue/eligibility-requirements',
      programs: /^Resumed Undergraduate Education/i,
      audience: /^(RUE applicants|applicants out of high school six or more years)/i
    }]
  },
  '166027': {
    standard: {
      title: 'Harvard College transfer',
      url: 'https://college.harvard.edu/admissions/apply/transfer-applicants',
      programs: /^Harvard College$/i
    },
    alternatives: [{
      title: 'Harvard Extension School · Bachelor of Liberal Arts',
      url: 'https://extension.harvard.edu/registration-admissions/degree-program-admissions/undergraduate-admissions/',
      programs: /^Harvard Extension School ALB$/i,
      audience: /\bHarvard Extension School\b/i
    }]
  },
  '191241': {
    standard: { title: 'Fordham College and Gabelli · Transfer application' },
    alternatives: [{
      title: 'School of Professional and Continuing Studies',
      url: 'https://www.fordham.edu/school-of-professional-and-continuing-studies/admissions-and-aid/adult-undergraduate-admissions/requirements/',
      programs: /^School of Professional and Continuing Studies$/i,
      audience: /\bSchool of Professional and Continuing Studies\b/i
    }]
  },
  '215062': {
    alternatives: [{
      title: 'Penn LPS Online · BAAS',
      url: 'https://admissions.upenn.edu/how-to-apply/transfer-applicants/lps',
      programs: /\bPenn LPS Online\b/i,
      audience: /\bPenn LPS Online BAAS\b/i
    }]
  },
  '190512': {
    alternatives: [
      {
        title: 'Zicklin BBA · Direct Admission',
        url: 'https://zicklin.baruch.cuny.edu/academic-programs/undergraduate/ug-eligibility-admission-criteria/',
        programs: /^Zicklin Direct Admission/i,
        description: 'For students admitted to an eligible Baruch honors or scholar cohort who declare a BBA plan and meet the published math requirement.'
      },
      {
        title: 'Zicklin BBA · Early Entry',
        url: 'https://zicklin.baruch.cuny.edu/academic-programs/undergraduate/ug-eligibility-admission-criteria/',
        programs: /^Zicklin Early Entry$/i
      },
      {
        title: 'Zicklin BBA · Regular Entry',
        url: 'https://zicklin.baruch.cuny.edu/academic-programs/undergraduate/ug-eligibility-admission-criteria/',
        programs: /^Zicklin Regular Entry$/i
      }
    ]
  },
  '190600': {
    alternatives: [{
      title: 'CUNY Justice Academy · Guaranteed admission to John Jay',
      url: 'https://www.jjay.cuny.edu/academics/undergraduate-programs/academic-success-programs/transfer-programs/cuny-justice-academy',
      programs: /^CUNY Justice Academy dual admission$/i,
      audience: /^(?:CUNY Justice Academy|CJA)\b/i,
      description: 'Students in a Justice Academy major at a partner CUNY community college are guaranteed admission to John Jay when they complete the associate degree in that major.'
    }]
  },
  '193900': {
    alternatives: [
      {
        title: 'Community College Transfer Opportunity Program (CCTOP)',
        url: 'https://connect.nyu.edu/register/cctop_nom',
        audience: /^CCTOP\b/i
      },
      {
        title: 'NYU SPS Division of Applied Undergraduate Studies',
        url: 'https://www.sps.nyu.edu/join/undergraduate-admissions.html',
        programs: /^NYU SPS Division of Applied Undergraduate Studies$/i,
        audience: /\b(?:SPS DAUS|SPS Division of Applied Undergraduate Studies)\b/i
      }
    ]
  }
};

const cunyPlacement = {
  title: 'CUNY-wide guaranteed placement',
  url: 'https://cunyba.cuny.edu/prospective-students/questions-prospectives/',
  description: 'For eligible CUNY associate-degree graduates. CUNY BA lists an A.A., A.S., or A.A.S., an overall GPA of at least 2.0, and grades of C or higher in college-level English and math. The guarantee is for placement within CUNY. Each campus and major has its own admission criteria.'
};

function newAdmission(definition = {}) {
  return { ...definition, catalog: [], requirements: [], deadlines: [] };
}

function catalogAdmissionName(pathway) {
  const name = pathway?.trim();
  if (!name || /not fully verified/i.test(name)) return '';
  return /\b(?:transfer|admission|entry|prelicensure|college|school|degree completion|dual degree|dual BA|joint degree|joint program)\b|^RN[ -]+to\b/i.test(name) ? name : '';
}

function admissionWords(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function admissionPathways(profile, college) {
  const scope = college.profile.programScope;
  const config = admissionRoutes[college.profile.key];
  const nursingListing = /^Nursing:|traditional BSN/i.test(college.route || '');
  const listingTitle = ['Art and design transfer', 'Upper-division or program entry'].includes(college.route) ? college.route : 'Standard transfer';
  const standard = newAdmission({
    title: scope ? scope + ' transfer' : listingTitle,
    url: nursingListing ? undefined : college.url,
    description: nursingListing ? undefined : college.note || college.programNote,
    entryTerm: profile.school.entry_term || profile.school.next_published_intake,
    ...config?.standard
  });
  const alternatives = (config?.alternatives || []).map(newAdmission);
  const catalogPaths = new Map();

  for (const program of profile.programs) {
    const label = program.pathway || '';
    if (scope && label !== scope) continue;
    const named = alternatives.find(path => path.programs?.test(label));
    const catalogTitle = !scope && !named && !standard.programs?.test(label) && catalogAdmissionName(label);
    if (catalogTitle && !catalogPaths.has(catalogTitle)) {
      const audienceName = admissionWords(catalogTitle.replace(/ transfer(?: \(.+\))?$/i, ''));
      catalogPaths.set(catalogTitle, newAdmission({ title: catalogTitle, audienceName }));
    }
    const pathway = named || catalogPaths.get(catalogTitle) || standard;
    pathway.catalog.push(program);
  }

  const catalogAdmissions = [...catalogPaths.values()];
  for (const kind of ['requirements', 'deadlines']) {
    for (const record of profile[kind]) {
      if (record.program_id != null) continue;
      const audience = record.applies_to || '';
      const named = alternatives.find(path => path.audience?.test(audience));
      const words = ' ' + admissionWords(audience) + ' ';
      const catalogMatches = catalogAdmissions.filter(path => path.audienceName && words.includes(' ' + path.audienceName + ' '));
      const pathway = named || (catalogMatches.length === 1 ? catalogMatches[0] : standard);
      pathway[kind].push(record);
      if (pathway === standard) {
        for (const path of alternatives) {
          if (path.shared?.(audience)) path[kind].push(record);
        }
      }
    }
  }

  const pathways = [standard, ...alternatives, ...catalogAdmissions];
  if (nursingListing) {
    pathways.splice(1, 0, newAdmission({
      title: 'Nursing transfer guidance',
      url: college.url,
      description: college.note || college.programNote
    }));
  }
  if (college.group === 'CUNY') pathways.push(newAdmission(cunyPlacement));
  return pathways;
}
