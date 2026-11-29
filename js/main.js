// Zero to Portfolio — simple JavaScript from the workshops.
// Projects are in data.js. Their text is inserted with textContent (not innerHTML).
let language = localStorage.getItem('portfolioLanguage') || 'ar';
let theme = localStorage.getItem('portfolioTheme') || 'dark';
let category = 'all';
const grid = document.getElementById('projectGrid');
const template = document.getElementById('projectTemplate');
const dialog = document.getElementById('projectDialog');

// 1. Change language by reading the HTML data-ar and data-en attributes.
function applyLanguage() {
  document.documentElement.lang = language;
  document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-ar][data-en]').forEach(function(element) {
    element.textContent = language === 'ar' ? element.dataset.ar : element.dataset.en;
  });
  document.getElementById('languageButton').textContent = language === 'ar' ? 'English' : 'العربية';
  document.title = language === 'ar' ? 'فاطمة محمد حمدي | ملف أعمال' : 'Fatima Muhammad Hamdi | Portfolio';
  updateThemeButton();
  renderProjects();
}
document.getElementById('languageButton').addEventListener('click', function() {
  language = language === 'ar' ? 'en' : 'ar';
  localStorage.setItem('portfolioLanguage', language);
  applyLanguage();
});

// 2. Dark / light mode; retain selection after page reload.
function updateThemeButton() {
  document.documentElement.dataset.theme = theme;
  const label = theme === 'dark' ? (language === 'ar' ? 'فاتح' : 'Light') : (language === 'ar' ? 'داكن' : 'Dark');
  document.getElementById('themeButton').textContent = (theme === 'dark' ? '☀ ' : '☾ ') + label;
}
document.getElementById('themeButton').addEventListener('click', function() {
  theme = theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('portfolioTheme', theme);
  updateThemeButton();
});

// 3. Build project cards from data.js using <template> and textContent.
function renderProjects() {
  grid.replaceChildren();
  const shown = projects.filter(function(project) {
    return category === 'all' || project.category === category;
  });
  grid.classList.toggle('one-project', shown.length === 1);
  shown.forEach(function(project) {
    const card = template.content.cloneNode(true);
    card.querySelector('.project-symbol').textContent = project.symbol;
    card.querySelector('.project-type').textContent = language === 'ar' ? project.typeAr : project.typeEn;
    card.querySelector('.project-name').textContent = language === 'ar' ? project.titleAr : project.titleEn;
    card.querySelector('.project-description').textContent = language === 'ar' ? project.descriptionAr : project.descriptionEn;
    const detailButton = card.querySelector('.project-details');
    detailButton.textContent = language === 'ar' ? 'التفاصيل' : 'Details';
    detailButton.addEventListener('click', function() { showProject(project); });
    grid.appendChild(card);
  });
}

// 4. Project filtering with the filter() method, like Workshop 02.
document.querySelectorAll('.filter').forEach(function(button) {
  button.addEventListener('click', function() {
    category = button.dataset.category;
    document.querySelectorAll('.filter').forEach(function(other) {
      other.classList.toggle('active', other === button);
      other.setAttribute('aria-pressed', String(other === button));
    });
    renderProjects();
  });
});

// 5. A native dialog keeps project details readable without changing pages.
function showProject(project) {
  document.getElementById('dialogType').textContent = language === 'ar' ? project.typeAr : project.typeEn;
  document.getElementById('dialogTitle').textContent = language === 'ar' ? project.titleAr : project.titleEn;
  document.getElementById('dialogDescription').textContent = language === 'ar' ? project.longAr : project.longEn;
  const roleTitle = document.getElementById('dialogRoleTitle');
  const role = document.getElementById('dialogRole');
  roleTitle.hidden = !project.team;
  role.hidden = !project.team;
  if (project.team) {
    roleTitle.textContent = language === 'ar' ? 'دوري ضمن الفريق' : 'My role in the team';
    role.textContent = language === 'ar' ? project.roleAr : project.roleEn;
  }
  document.getElementById('dialogStatus').textContent = language === 'ar' ? project.statusAr : project.statusEn;
  const demo = document.getElementById('dialogDemo');
  demo.hidden = !project.demo;
  if (project.demo) {
    demo.href = project.demo;
    demo.textContent = language === 'ar' ? project.demoAr : project.demoEn;
  }
  dialog.showModal();
}
document.getElementById('closeDialog').addEventListener('click', function() {dialog.close();});
dialog.addEventListener('click', function(event) {if(event.target === dialog) dialog.close();});

// 6. Copy email: a small creative interaction requested in the guide.
document.getElementById('copyEmail').addEventListener('click', async function() {
  const email = 'Fatimahomdi00@gmail.com';
  const feedback = document.getElementById('copyFeedback');
  try {
    await navigator.clipboard.writeText(email);
    feedback.textContent = language === 'ar' ? 'تم نسخ البريد ✓' : 'Email copied ✓';
  } catch (error) {
    // Fallback for local file previews or browsers without clipboard permissions.
    const helper = document.createElement('textarea');
    helper.value = email;
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    helper.select();
    const copied = document.execCommand('copy');
    helper.remove();
    feedback.textContent = copied ? (language === 'ar' ? 'تم نسخ البريد ✓' : 'Email copied ✓') : (language === 'ar' ? 'تعذّر النسخ، استخدمي زر إرسال بريد' : 'Copy unavailable; please use Send email');
  }
});

applyLanguage();
