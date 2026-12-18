const packagesByDiscipline = {
  character: ["Single Character Package", "Standard Character Package", "Premium Character Package"],
  keyframe: ["Basic Storyboard Package", "Standard Keyframe Package", "Premium Cinematic Package"],
  promotional: ["Basic Promotional Package", "Standard Splash Art Package", "Premium Cinematic Campaign Package"],
  bookcover: ["Basic Illustration Package", "Standard Illustration Package", "Premium Illustration Package"],
  comic: ["Basic Comic Package", "Standard Comic Package", "Premium Comic Package"]
};

const disciplineLabels = {
  character: "Character Design",
  keyframe: "Keyframe & Storyboard",
  promotional: "Promotional",
  bookcover: "Book Cover",
  comic: "Comic Books"
};

const briefDirections = {
  character: ["Character Design", "Tell us who the characters are, how many you need, and the world they inhabit."],
  keyframe: ["Keyframes & Storyboards", "Describe the sequence, its key moments, and how many frames or panels you need."],
  promotional: ["Promotional Art", "Tell us what you’re promoting, where the artwork will appear, and what formats you need."],
  bookcover: ["Book Cover", "Share the genre, a short synopsis, and any cover dimensions or publishing requirements."],
  comic: ["Comic Books", "Tell us the page count, which production stages you need, and whether the script is ready."]
};

const choices = [...document.querySelectorAll('#projectServices input')];
const disciplineInput = document.getElementById('disciplineInput');
const packageSelect = document.getElementById('package');
const briefHeading = document.getElementById('briefHeading');
const briefHint = document.getElementById('briefHint');

function selectDiscipline(requestedDiscipline, requestedPackage) {
  const choice = choices.find(option => option.value === requestedDiscipline) ?? choices[0];
  const discipline = choice.value;
  const packages = packagesByDiscipline[discipline];
  const [heading, hint] = briefDirections[discipline];

  choice.checked = true;
  disciplineInput.value = disciplineLabels[discipline];
  briefHeading.textContent = `${heading} Brief`;
  briefHint.textContent = hint;
  packageSelect.replaceChildren(...packages.map(name => new Option(name, name)));
  if (packages.includes(requestedPackage)) packageSelect.value = requestedPackage;
}

choices.forEach(choice => {
  choice.addEventListener('change', () => selectDiscipline(choice.value));
});

const projectParams = new URLSearchParams(window.location.search);
const initialDiscipline = projectParams.get('discipline');
const initialPackage = projectParams.get('package');
selectDiscipline(initialDiscipline, initialPackage);

// Form submission via Formspree (AJAX, no page reload)
const form = document.getElementById('contactForm');
const submitBtn = document.getElementById('submitBtn');
const statusEl = document.getElementById('formStatus');
const attachment = document.getElementById('attachment');

attachment.addEventListener('change', () => {
  const tooLarge = attachment.files[0]?.size > 10 * 1024 * 1024;
  attachment.setCustomValidity(tooLarge ? 'Choose a document no larger than 10 MB.' : '');
  if (tooLarge) attachment.reportValidity();
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending...';
  statusEl.textContent = '';
  statusEl.className = 'project-status';

  try {
    const response = await fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { 'Accept': 'application/json' }
    });

    if (response.ok) {
      statusEl.textContent = "Thanks — your inquiry has been sent. We'll be in touch soon.";
      statusEl.classList.add('success');
      form.reset();
      selectDiscipline(initialDiscipline, initialPackage);
    } else {
      throw new Error('Submission failed');
    }
  } catch (err) {
    statusEl.textContent = "Something went wrong — please try again or email us directly.";
    statusEl.classList.add('is-error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Send project brief';
  }
});