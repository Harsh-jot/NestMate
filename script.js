// ═══════════════════════════════════════
//   NESTMATE v2 — script.js
// ═══════════════════════════════════════

// ── CONFIG — paste your Apps Script URL here ──
const APPS_SCRIPT_URL = 'YOUR_APPS_SCRIPT_URL_HERE';

const TOTAL_STEPS = 7;
let currentStep = 1;

// ══════════════════════════════
//  SEGMENTED CONTROLS
// ══════════════════════════════
document.querySelectorAll('.seg-control').forEach(ctrl => {
  const name   = ctrl.dataset.name;
  const hidden = document.querySelector(`input[name="${name}"]`);
  ctrl.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      ctrl.querySelectorAll('button').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      if (hidden) hidden.value = btn.dataset.val;
    });
  });
});

// ══════════════════════════════
//  SCALE BUTTONS
// ══════════════════════════════
document.querySelectorAll('.scale-btns').forEach(group => {
  const name   = group.dataset.name;
  const hidden = document.querySelector(`input[name="${name}"]`);
  group.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      group.querySelectorAll('button').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      if (hidden) hidden.value = btn.dataset.val;
    });
  });
});

// ══════════════════════════════
//  STEP NAVIGATION
// ══════════════════════════════
function changeStep(dir) {
  if (dir === 1 && !validateStep(currentStep)) return;

  const steps = document.querySelectorAll('.step');
  steps[currentStep - 1].classList.remove('active');
  currentStep += dir;
  currentStep = Math.max(1, Math.min(TOTAL_STEPS, currentStep));
  steps[currentStep - 1].classList.add('active');

  updateUI();
  if (currentStep === TOTAL_STEPS) buildReview();

  window.scrollTo({
    top: document.getElementById('form-section').offsetTop - 30,
    behavior: 'smooth'
  });
}

function updateUI() {
  // Nav buttons
  document.getElementById('prevBtn').style.display   = currentStep > 1 ? 'inline-flex' : 'none';
  document.getElementById('nextBtn').style.display   = currentStep < TOTAL_STEPS ? 'inline-flex' : 'none';
  document.getElementById('submitBtn').style.display = currentStep === TOTAL_STEPS ? 'inline-flex' : 'none';

  // Step tracker dots
  document.querySelectorAll('.st-item').forEach(item => {
    const s = parseInt(item.dataset.s);
    item.classList.remove('active', 'done');
    if (s === currentStep) item.classList.add('active');
    if (s < currentStep)   item.classList.add('done');
  });
}

// ══════════════════════════════
//  VALIDATION
// ══════════════════════════════
function validateStep(step) {
  let valid = true;
  const stepEl = document.querySelector(`.step[data-step="${step}"]`);

  // Clear previous errors
  stepEl.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
  stepEl.querySelectorAll('.error-msg').forEach(el => el.remove());

  // Required inputs / selects / textareas
  stepEl.querySelectorAll('[required]').forEach(field => {
    if (!field.value.trim()) {
      markError(field, 'This field is required.');
      valid = false;
    }
  });

  // Email format
  const emailField = stepEl.querySelector('input[type="email"]');
  if (emailField && emailField.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value)) {
    markError(emailField, 'Please enter a valid email address.');
    valid = false;
  }

  // Consent on last step
  if (step === TOTAL_STEPS) {
    const consent = document.getElementById('consent');
    if (!consent.checked) {
      consent.closest('.check-consent').style.outline = '2px solid #ff6b9d';
      consent.addEventListener('change', () => {
        consent.closest('.check-consent').style.outline = '';
      }, { once: true });
      valid = false;
    }
  }

  if (!valid) {
    const firstErr = stepEl.querySelector('.error');
    if (firstErr) firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  return valid;
}

function markError(field, msg) {
  field.classList.add('error');
  const el = document.createElement('div');
  el.className = 'error-msg';
  el.textContent = msg;
  field.parentNode.appendChild(el);
}

// ══════════════════════════════
//  COLLECT FORM DATA
// ══════════════════════════════
function collectFormData() {
  const form = document.getElementById('mainForm');
  const data = {};
  const fd   = new FormData(form);

  fd.forEach((val, key) => {
    if (key === 'amenities' || key === 'safety') {
      if (!data[key]) data[key] = [];
      data[key].push(val);
    } else {
      data[key] = val;
    }
  });

  ['amenities', 'safety'].forEach(k => {
    if (Array.isArray(data[k])) data[k] = data[k].join(', ');
  });

  data.submitted_at = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  return data;
}

// ══════════════════════════════
//  BUILD REVIEW PANEL
// ══════════════════════════════
const LABEL_MAP = {
  name:'Name', email:'Email', phone:'Phone', address:'City / Hometown',
  gender:'Gender', age:'Age', marital_status:'Marital Status', religion:'Religion',
  state:'State', distance_capital:'Distance from Capital', nearest_city:'Nearest City',
  food_pref:'Food Preference', diet_restrictions:'Dietary Restrictions',
  sleep_schedule:'Sleep Schedule', wakeup_time:'Wake-up Time', sleep_time:'Sleep Time',
  cook_freq:'Cooking Frequency', kitchen_pref:'Kitchen Preference', medications:'Medications',
  cleanliness_scale:'Cleanliness (1–5)', noise_tolerance:'Noise Tolerance (1–5)',
  sleep_sensitivity:'Sleep Sensitivity (1–5)',
  party:'Party Person', weekend_vibe:'Weekend Vibe', outings:'Outings',
  study_habit:'Study Habit', guest_policy:'Guest Policy', overnight_guests:'Overnight Guests',
  alcohol:'Alcohol', smoking:'Smoking', smoke_comfort:'Smoke Comfort',
  sharing:'Sharing Items', borrow_clothes:'Borrowing Clothes', study_while_sleep:'Study While Sleep',
  music:'Music Taste', cuisine:'Cuisine', hobbies:'Hobbies', sports:'Sports',
  roommate_expectation:'Roommate Expectation', pet_peeve:'Pet Peeve',
  non_negotiable:'Non-Negotiable', ideal_living:'Ideal Living',
  accom_type:'Accommodation', room_pref:'Room Preference', flat_size:'Flat Size',
  flat_people:'People in Flat', bed_pref:'Bed Preference',
  distance_college:'Distance to College', commute_mode:'Commute', latecab_comfort:'Late Cab Comfort',
  stay_duration:'Stay Duration', budget:'Budget', amenities:'Amenities', safety:'Safety',
  organized_scale:'Organized (1–5)', study_sleep_comfort:'Study-Sleep Comfort (1–5)',
  guest_freq:'Guest Frequency', share_contact:'Share Contact',
};

const SECTIONS = {
  '👤 Basic Info':    ['name','email','phone','address','gender','age','marital_status','religion','state','nearest_city'],
  '🌿 Lifestyle':    ['food_pref','diet_restrictions','sleep_schedule','wakeup_time','sleep_time','cook_freq','cleanliness_scale','noise_tolerance','sleep_sensitivity'],
  '🎉 Social':       ['party','weekend_vibe','outings','alcohol','smoking','smoke_comfort','sharing','guest_policy'],
  '🎵 Interests':    ['music','cuisine','hobbies','sports','non_negotiable'],
  '🏠 Accommodation':['accom_type','room_pref','flat_size','flat_people','distance_college','stay_duration','budget','amenities'],
  '🤝 Final':        ['share_contact'],
};

function buildReview() {
  const data = collectFormData();
  const box  = document.getElementById('reviewBox');
  box.innerHTML = '';

  for (const [section, keys] of Object.entries(SECTIONS)) {
    const t = document.createElement('div');
    t.className = 'review-section-title';
    t.textContent = section;
    box.appendChild(t);

    keys.forEach(k => {
      const val = data[k];
      if (!val) return;
      const row = document.createElement('div');
      row.className = 'review-item';
      row.innerHTML = `<span class="rl">${LABEL_MAP[k] || k}</span><span class="rv">${val}</span>`;
      box.appendChild(row);
    });
  }
}

// ══════════════════════════════
//  SUBMIT
// ══════════════════════════════
document.getElementById('mainForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!validateStep(TOTAL_STEPS)) return;

  const submitBtn = document.getElementById('submitBtn');
  submitBtn.textContent = '⏳ Submitting...';
  submitBtn.disabled    = true;

  const data = collectFormData();

  try {
    if (APPS_SCRIPT_URL !== 'YOUR_APPS_SCRIPT_URL_HERE') {
      await fetch(APPS_SCRIPT_URL, {
        method:  'POST',
        mode:    'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ action: 'submit', data }),
      });
    } else {
      // Demo mode
      console.log('[NestMate] Demo submission:', data);
      await new Promise(r => setTimeout(r, 1500));
    }

    // Show success
    document.getElementById('mainForm').style.display        = 'none';
    document.querySelector('.step-tracker').style.display    = 'none';
    document.getElementById('successScreen').style.display  = 'block';

  } catch (err) {
    console.error('Submission error:', err);
    submitBtn.textContent = '🎉 Submit My Profile';
    submitBtn.disabled    = false;
    alert('Something went wrong. Please try again.');
  }
});

// ── Init ──
updateUI();
