function selectSection(id) {
  var sections = document.querySelectorAll('.page-section');
  sections.forEach(function (s) {
    s.classList.toggle('active', s.id === id);
  });
  var navLinks = document.querySelectorAll('[data-section]');
  navLinks.forEach(function (l) {
    l.classList.toggle('active', l.getAttribute('data-section') === id);
  });
  updateBreadcrumbAndTitle(id);
  updateSidebarGroup(id);
}

function initialRoute() {
  var hash = window.location.hash.replace('#', '');
  if (!hash) hash = 'home';
  var el = document.getElementById(hash);
  if (!el) hash = 'home';
  selectSection(hash);
}

function handleNavClick(e) {
  var target = e.target.closest('[data-section]');
  if (!target) return;
  var id = target.getAttribute('data-section');
  if (!id) return;
  e.preventDefault();
  if (window.location.hash !== '#' + id) {
    window.location.hash = id;
  }
  selectSection(id);
}

function updateBreadcrumbAndTitle(id) {
  var map = {
    home: ['Home'],
    'about-vision': ['About AI School', 'Vision & Mission'],
    'about-philosophy': ['About AI School', 'Educational Philosophy'],
    'about-leadership': ['About AI School', 'Leadership & Advisory Board'],
    'about-partners': ['About AI School', 'Global Partners'],
    'programs-honors': ['Programs', 'AI Honors Program (Grades 9–12)'],
    'programs-dual': ['Programs', 'Dual Diploma / International Pathway'],
    'programs-middle': ['Programs', 'Middle School AI Explorers'],
    'programs-camps': ['Programs', 'AI Camps & Intensives'],
    'programs-research': ['Programs', 'AI Research / Internship'],
    'curriculum-roadmap': ['Curriculum', 'Curriculum Roadmap (2–3 Years)'],
    'curriculum-catalog': ['Curriculum', 'Course Catalog'],
    'curriculum-capstone': ['Curriculum', 'Capstone & Portfolio System'],
    'curriculum-assessment': ['Curriculum', 'Assessment & Credentials'],
    'admissions-who': ['Admissions', 'Who Should Apply'],
    'admissions-process': ['Admissions', 'Application Process'],
    'admissions-tuition': ['Admissions', 'Tuition & Scholarships'],
    'admissions-faq': ['Admissions', 'FAQ'],
    'outcomes-projects': ['Student Outcomes', 'Student Projects'],
    'outcomes-awards': ['Student Outcomes', 'Competitions & Awards'],
    'outcomes-universities': ['Student Outcomes', 'University Destinations'],
    'outcomes-testimonials': ['Student Outcomes', 'Testimonials'],
    'news-insights': ['News & Insights', 'AI Education Insights'],
    'news-school': ['News & Insights', 'School News'],
    'news-events': ['News & Insights', 'Events & Talks'],
    'partners-schools': ['For Partners', 'Schools Partnership'],
    'partners-universities': ['For Partners', 'University Collaboration'],
    'partners-industry': ['For Partners', 'Industry & Research'],
    'partners-join': ['For Partners', 'Become a Partner'],
    'contact-consultation': ['Contact', 'Book a Consultation'],
    'contact-info': ['Contact', 'Campus / Online Info'],
    'contact-media': ['Contact', 'Media & Press']
  };
  var path = map[id] || ['Home'];
  var breadcrumb = document.getElementById('breadcrumb');
  if (breadcrumb) {
    var html = '<a href="#home" data-section="home">Home</a>';
    if (path[0] && path[0] !== 'Home') {
      html += ' / <a href="#" data-section="' + sectionFromTop(path[0]) + '">' + path[0] + '</a>';
    }
    if (path[1]) {
      html += ' / ' + path[1];
    }
    breadcrumb.innerHTML = html;
  }
  document.title = 'AI School - ' + (path[1] || path[0] || 'Home');
}

function sectionFromTop(top) {
  var dict = {
    'About AI School': 'about-vision',
    'Programs': 'programs-honors',
    'Curriculum': 'curriculum-roadmap',
    'Admissions': 'admissions-who',
    'Student Outcomes': 'outcomes-projects',
    'News & Insights': 'news-insights',
    'For Partners': 'partners-schools',
    'Contact': 'contact-consultation'
  };
  return dict[top] || 'home';
}

function groupForSection(id) {
  var mapping = {
    'about-vision': 'about',
    'about-philosophy': 'about',
    'about-leadership': 'about',
    'about-partners': 'about',
    'programs-honors': 'programs',
    'programs-dual': 'programs',
    'programs-middle': 'programs',
    'programs-camps': 'programs',
    'programs-research': 'programs',
    'curriculum-roadmap': 'curriculum',
    'curriculum-catalog': 'curriculum',
    'curriculum-capstone': 'curriculum',
    'curriculum-assessment': 'curriculum',
    'admissions-who': 'admissions',
    'admissions-process': 'admissions',
    'admissions-tuition': 'admissions',
    'admissions-faq': 'admissions',
    'outcomes-projects': 'outcomes',
    'outcomes-awards': 'outcomes',
    'outcomes-universities': 'outcomes',
    'outcomes-testimonials': 'outcomes',
    'news-insights': 'news',
    'news-school': 'news',
    'news-events': 'news',
    'partners-schools': 'partners',
    'partners-universities': 'partners',
    'partners-industry': 'partners',
    'partners-join': 'partners',
    'contact-consultation': 'contact',
    'contact-info': 'contact',
    'contact-media': 'contact'
  };
  return mapping[id] || null;
}

function updateSidebarGroup(id) {
  var targetGroup = groupForSection(id);
  var groups = document.querySelectorAll('.menu-group');
  groups.forEach(function (g) {
    var title = g.querySelector('.group-title');
    var isTarget = g.getAttribute('data-group') === targetGroup;
    g.classList.toggle('active', isTarget);
    g.classList.toggle('collapsed', !isTarget);
    if (title) title.setAttribute('aria-expanded', isTarget ? 'true' : 'false');
  });
}

function initTheme() {
  var saved = localStorage.getItem('theme');
  if (saved) document.documentElement.setAttribute('data-theme', saved);
  var btn = document.getElementById('themeToggle');
  if (btn) {
    btn.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') || 'light';
      var next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
    });
  }
}

function initMenuToggle() {
  var btn = document.getElementById('menuToggle');
  var sidebar = document.querySelector('.sidebar');
  if (btn && sidebar) {
    btn.addEventListener('click', function () {
      sidebar.classList.toggle('open');
    });
  }
}

function initGroupToggle() {
  document.addEventListener('click', function (e) {
    var title = e.target.closest('.group-title');
    if (!title) return;
    var group = title.parentElement;
    if (!group.classList.contains('menu-group')) return;
    var collapsed = group.classList.toggle('collapsed');
    title.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
  });
}

function initConsultationForm() {
  var form = document.getElementById('consultationForm');
  var note = document.getElementById('formNote');
  if (!form) return;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.name.value.trim();
    var email = form.email.value.trim();
    var datetime = form.datetime.value.trim();
    var message = form.message.value.trim();
    var ok = !!name && !!email && !!datetime && !!message && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!ok) {
      if (note) note.textContent = '請確認必填欄位與 Email 格式。';
      return;
    }
    if (note) note.textContent = '已收到您的預約，我們將儘快與您聯繫。';
    form.reset();
  });
}

function initFAQ() {
  document.addEventListener('click', function (e) {
    var q = e.target.closest('.faq-q');
    if (!q) return;
    var item = q.parentElement;
    item.classList.toggle('open');
    var expanded = item.classList.contains('open') ? 'true' : 'false';
    q.setAttribute('aria-expanded', expanded);
  });
}

function initSearch() {
  var input = document.getElementById('siteSearch');
  if (!input) return;
  input.addEventListener('input', function () {
    var term = input.value.trim().toLowerCase();
    var links = document.querySelectorAll('.menu-group a');
    links.forEach(function (a) {
      var match = a.textContent.toLowerCase().indexOf(term) >= 0 || a.getAttribute('data-section').toLowerCase().indexOf(term) >= 0;
      a.style.display = match ? '' : 'none';
    });
  });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      var first = Array.prototype.find.call(document.querySelectorAll('.menu-group a'), function (a) {
        return a.style.display !== 'none';
      });
      if (first) {
        var id = first.getAttribute('data-section');
        window.location.hash = id;
        selectSection(id);
      }
    }
  });
}

function initBackTop() {
  var btn = document.getElementById('backTop');
  if (!btn) return;
  window.addEventListener('scroll', function () {
    if (window.scrollY > 240) {
      btn.classList.add('show');
    } else {
      btn.classList.remove('show');
    }
  });
  btn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

function init() {
  document.addEventListener('click', handleNavClick);
  window.addEventListener('hashchange', initialRoute);
  initialRoute();
  initTheme();
  initMenuToggle();
  initGroupToggle();
  initConsultationForm();
  initFAQ();
  initSearch();
  initBackTop();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
