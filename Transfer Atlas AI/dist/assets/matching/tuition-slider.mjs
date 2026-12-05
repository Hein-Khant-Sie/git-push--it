const uncappedLimit = 90000;
const money = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', maximumFractionDigits: 2, minimumFractionDigits: 0,
});
const roundCents = value => Number(value.toFixed(2));
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

export const tuitionSlider = `
  <div class="tuition-slider" data-tuition>
    <div class="tuition-ends">
      <label class="match-field" data-tuition-end="ideal">
        <span>Ideal (USD)</span>
        <input type="number" min="0" step="any" inputmode="decimal" required data-ideal-entry>
      </label>
      <label class="match-field" data-tuition-end="max">
        <span>Hard max (USD)</span>
        <input type="number" min="0" step="any" inputmode="decimal" required data-max-entry>
      </label>
      <div class="tuition-limit" data-tuition-limit hidden>
        <span>Slider limit</span>
        <strong></strong>
      </div>
    </div>
    <div class="tuition-rail">
      <div class="tuition-track" aria-hidden="true">
        <span class="tuition-marker-value"></span>
      </div>
      <input class="tuition-range" type="range" step="any" aria-label="Acceptable tuition"
        aria-describedby="match-tuition-hint" data-acceptable-range>
    </div>
    <div class="tuition-manual">
      <label class="match-field" for="match-tuition-acceptable">
        <span>Acceptable (USD)</span>
        <input id="match-tuition-acceptable" type="number" step="any" inputmode="decimal"
          aria-describedby="match-tuition-hint" required data-acceptable-entry>
      </label>
      <button class="tuition-reset" type="button" data-tuition-reset>Reset to middle</button>
      <p class="match-note" id="match-tuition-hint">Drag the green slider or enter an amount.</p>
    </div>
    <input type="hidden" name="tuition_ideal">
    <input type="hidden" name="tuition_acceptable">
    <input type="hidden" name="tuition_max">
  </div>`;

export function bindTuitionSlider(form, manual = false) {
  const slider = form.querySelector('[data-tuition]');
  const scoring = form.elements.namedItem('tuition_scoring');
  const cap = form.elements.namedItem('tuition_cap_enabled');
  const idealEntry = slider.querySelector('[data-ideal-entry]');
  const maxEntry = slider.querySelector('[data-max-entry]');
  const acceptableEntry = slider.querySelector('[data-acceptable-entry]');
  const range = slider.querySelector('[data-acceptable-range]');
  const reset = slider.querySelector('[data-tuition-reset]');
  const limit = slider.querySelector('[data-tuition-limit]');
  const track = slider.querySelector('.tuition-track');
  const markerValue = track.querySelector('.tuition-marker-value');
  const idealInput = form.elements.namedItem('tuition_ideal');
  const maxInput = form.elements.namedItem('tuition_max');
  const acceptableInput = form.elements.namedItem('tuition_acceptable');
  const initial = (input, fallback) => input.value !== '' && Number.isFinite(Number(input.value))
    ? Math.max(0, Number(input.value)) : fallback;
  let ideal = initial(idealInput, 8000);
  let max = initial(maxInput, 25000);
  let acceptable = initial(acceptableInput, middle());

  function middle() {
    return roundCents(ideal + (max - ideal) / 2);
  }

  function sync(updateAcceptableEntry = true) {
    if (scoring.checked) {
      if (cap.checked) ideal = Math.min(ideal, max);
      if (!manual && cap.checked) acceptable = middle();
      acceptable = clamp(acceptable, ideal, cap.checked ? max : Infinity);
    }

    const upper = cap.checked ? max : Math.max(uncappedLimit, 2 * ideal, acceptable);
    idealInput.value = ideal;
    maxInput.value = max;
    acceptableInput.value = acceptable;
    if (updateAcceptableEntry) acceptableEntry.value = acceptable;

    slider.hidden = !scoring.checked && !cap.checked;
    slider.dataset.scoring = String(scoring.checked);
    slider.dataset.cap = String(cap.checked);
    idealEntry.disabled = acceptableEntry.disabled = !scoring.checked;
    maxEntry.disabled = !cap.checked;
    acceptableEntry.min = ideal;
    acceptableEntry.max = cap.checked ? max : '';
    reset.disabled = !manual;
    reset.hidden = !cap.checked;
    limit.hidden = cap.checked || !scoring.checked;
    limit.querySelector('strong').textContent = money.format(upper);

    range.min = ideal;
    range.max = upper;
    range.value = acceptable;
    range.disabled = !scoring.checked || upper === ideal;
    range.setAttribute('aria-valuetext', money.format(acceptable));
    markerValue.textContent = money.format(acceptable);
    const position = upper > ideal ? 100 * ((acceptable - ideal) / (upper - ideal)) : 0;
    track.style.setProperty('--acceptable-position', position + '%');
  }

  function updateEndBounds() {
    idealEntry.max = cap.checked && Number.isFinite(maxEntry.valueAsNumber) ? maxEntry.value : '';
    maxEntry.min = scoring.checked && Number.isFinite(idealEntry.valueAsNumber) ? idealEntry.value : 0;
  }

  function updateEnds() {
    updateEndBounds();
    if ((scoring.checked && !idealEntry.validity.valid) || (cap.checked && !maxEntry.validity.valid)) return;
    if (scoring.checked) ideal = idealEntry.valueAsNumber;
    if (cap.checked) max = maxEntry.valueAsNumber;
    sync();
  }

  function syncToggles() {
    sync();
    idealEntry.value = ideal;
    maxEntry.value = max;
    updateEndBounds();
  }

  idealEntry.addEventListener('input', updateEnds);
  maxEntry.addEventListener('input', updateEnds);
  acceptableEntry.addEventListener('input', () => {
    if (!acceptableEntry.validity.valid) return;
    manual = true;
    acceptable = acceptableEntry.valueAsNumber;
    sync(false);
  });
  range.addEventListener('input', () => {
    manual = true;
    acceptable = clamp(roundCents(range.valueAsNumber), Number(range.min), Number(range.max));
    sync();
  });
  reset.addEventListener('click', () => {
    acceptableEntry.focus();
    manual = false;
    sync();
  });
  scoring.addEventListener('change', syncToggles);
  cap.addEventListener('change', () => {
    if (!cap.checked) manual = true;
    syncToggles();
  });

  syncToggles();
  return { isManual: () => manual };
}
