const root = document.documentElement;
const theme = document.querySelector('#theme');
const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');
const dialog = document.querySelector('dialog');
const study = document.querySelector('#study');
const layoutButtons = document.querySelectorAll('[data-mode]');

theme.onclick = () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch {}
};

function showMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => showMenu(!nav.classList.contains('open'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});

for (const button of layoutButtons) {
  button.onclick = () => {
    document.querySelector('.projects').classList.toggle('list',button.dataset.mode === 'list');
    for (const item of layoutButtons) item.setAttribute('aria-pressed',String(item === button));
  };
}

// Hash links let visitors bookmark a case study and use Back to return to the grid.
function showProject() {
  const target = document.getElementById(location.hash.slice(1));
  if (target instanceof HTMLTemplateElement) {
    study.replaceChildren(target.content.cloneNode(true));
    study.querySelector('h2').id = 'project-title';
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  } else {
    dialog.close();
    if (target instanceof HTMLDetailsElement) target.open = true;
  }
}
function closeProject() {
  if (history.state?.openedHere) history.back();
  else {
    history.replaceState(null,'',location.pathname + location.search);
    dialog.close();
  }
}
document.addEventListener('click', event => {
  const link = event.target.closest('#work a, .sample-actions a');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  history.pushState({openedHere:true},'',link.hash);
  showProject();
});
dialog.querySelector('button').onclick = closeProject;
dialog.oncancel = event => { event.preventDefault(); closeProject(); };
dialog.onclick = event => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) closeProject();
};
window.addEventListener('hashchange',showProject);
showProject();

// Fictional one-minute samples for the public walkthrough.
const temperatures = [
  21, 22, 21, 22, 24, 23, 26, 29, 28, 29, 32, 31, 33, 36, 34, 36,
  37, 39, 38, 42, 40, 37, 38, 34, 33, 30, 31, 28, 27, 26, 26
];
const peak = Math.max(...temperatures);
const low = Math.min(...temperatures);
const samples = temperatures.map((value, minute) => ({
  x: minute * 360 / (temperatures.length - 1),
  y: 10 + (peak - value) * 60 / (peak - low)
}));
const highest = samples[temperatures.indexOf(peak)];
const path = samples.map(({x, y}, index) => (index ? 'L' : 'M') + x + ' ' + y).join(' ');
document.querySelector('#signal').setAttribute('d', path);
document.querySelector('#area').setAttribute('d', path + ' L360 74 H0 Z');
document.querySelector('#high').setAttribute('cx', highest.x);
document.querySelector('#high').setAttribute('cy', highest.y);
document.querySelector('#peak').textContent = peak + ' °C';

const demo = document.querySelector('.demo');
const reading = document.querySelector('#reading');
const verify = document.querySelector('#verify');
const finding = document.querySelector('#finding');
const draftReading = reading.textContent;
const promptText = finding.textContent;

verify.onclick = () => {
  if (demo.dataset.state === 'corrected') {
    demo.dataset.state = '';
    reading.textContent = draftReading;
    finding.textContent = promptText;
    verify.textContent = 'Check draft';
    return;
  }
  if (demo.dataset.state === 'flagged') {
    reading.textContent = peak + ' °C';
  }
  const match = parseFloat(reading.textContent) === peak;
  demo.dataset.state = match ? 'corrected' : 'flagged';
  finding.textContent = match ? 'Peak matches the ticket' : 'Peak differs from ticket';
  verify.textContent = match ? 'Reset demo' : 'Use ' + peak + ' °C';
};
