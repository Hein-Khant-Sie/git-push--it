import { loadColleges, loadSchoolData, loadMajorNames, loadMajorDetails } from './atlas-data.mjs?v=conflict-fields-1';

const main = document.querySelector('#main');

async function loadInterestExplorer() {
  const response = await fetch(new URL('./transfer-atlas-majors99.json', import.meta.url));
  if (!response.ok) throw new Error('Could not load the interest explorer');
  return response.json();
}

async function startAtlas() {
  main.textContent = 'Loading Transfer Atlas…';
  try {
    const [colleges, explorer] = await Promise.all([loadColleges(), loadInterestExplorer()]);
    window.COLLEGES = colleges;
    window.interestExplorer = explorer;
    window.loadSchoolData = loadSchoolData;
    window.loadMajorNames = loadMajorNames;
    window.loadMajorDetails = loadMajorDetails;
    const script = document.createElement('script');
    script.src = new URL('../app.js?v=priority-order-1', import.meta.url).href;
    document.body.append(script);
  } catch {
    main.textContent = 'Transfer Atlas data could not load. ';
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = 'Try again';
    retry.addEventListener('click', startAtlas, { once: true });
    main.append(retry);
  }
}

startAtlas();
