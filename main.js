// Shared interactions: mobile navigation, theme, scroll reveal, progress, filters and project notes.
(() => {
  const $ = (s, p=document) => p.querySelector(s);
  const $$ = (s, p=document) => [...p.querySelectorAll(s)];

  const menu = $('.menu-toggle');
  const nav = $('.nav');
  menu?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
  });
  $$('.nav a').forEach(a => a.addEventListener('click', () => {
    nav?.classList.remove('open'); menu?.classList.remove('is-open'); menu?.setAttribute('aria-expanded','false');
  }));

  const savedTheme = localStorage.getItem('cm-theme');
  if (savedTheme === 'light') document.body.classList.add('light-theme');
  $('.theme-toggle')?.addEventListener('click', () => {
    document.body.classList.toggle('light-theme');
    localStorage.setItem('cm-theme', document.body.classList.contains('light-theme') ? 'light' : 'dark');
  });

  const progress = $('#progressBar');
  const updateProgress = () => {
    if (!progress) return;
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
  };
  addEventListener('scroll', updateProgress, {passive:true}); updateProgress();

  const reveal = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
    }), {threshold:.12});
    reveal.forEach(el => observer.observe(el));
  } else reveal.forEach(el => el.classList.add('visible'));

  $('#year') && ($('#year').textContent = new Date().getFullYear());

  // Project category filtering.
  const filterButtons = $$('.filter');
  filterButtons.forEach(btn => btn.addEventListener('click', () => {
    filterButtons.forEach(b => b.classList.remove('active')); btn.classList.add('active');
    const selected = btn.dataset.filter;
    $$('.project-card').forEach(card => {
      card.classList.toggle('filtered-out', selected !== 'all' && card.dataset.category !== selected);
    });
  }));

  // Project detail modal uses only the academic details supplied in the CV.
  const projectNotes = {
    sql: {eyebrow:'ACADEMIC COURSEWORK · DATABASES', title:'Database & SQL Coursework', text:'Practiced querying relational databases using SQL in academic exercises. The current portfolio summary reflects the scope stated in the CV; it does not claim a production database or a measured business outcome.', learn:['Filtering and sorting records','Joining relational tables','Working with set operations','Thinking in terms of structured data'], next:'Add a sanitized schema, sample query scripts, a short explanation of the questions each query answers, and screenshots once the coursework artifacts are ready to share.'},
    web: {eyebrow:'ACADEMIC COURSEWORK · DEVELOPMENT', title:'Programming & Web Development', text:'Developed programming fundamentals and worked on structured web pages using HTML, CSS and JavaScript as part of university coursework.', learn:['Programming fundamentals','HTML page structure','CSS presentation','JavaScript basics'], next:'Publish a small working demonstration, screenshots, a repository link and a short README explaining the objective and your individual contribution.'},
    ecommerce: {eyebrow:'UNIVERSITY PROJECT · BUSINESS', title:'Academic E-Commerce Project', text:'Explored business and digital-commerce concepts through a university project, learning how information and digital tools support business activity.', learn:['E-commerce concepts','Business activity and digital tools','Connecting technology with business context'], next:'Add the project brief, your role, the process or analysis performed, and any genuine findings or deliverables that can be shared.'}
  };
  const modal = $('#projectModal');
  const closeModal = () => { modal?.classList.remove('show'); modal?.setAttribute('aria-hidden','true'); };
  $$('[data-modal]').forEach(btn => btn.addEventListener('click', () => {
    const item = projectNotes[btn.dataset.modal]; if (!item || !modal) return;
    $('#modalEyebrow').textContent = item.eyebrow; $('#modalTitle').textContent = item.title;
    $('#modalText').textContent = item.text; $('#modalNext').textContent = item.next;
    $('#modalLearn').innerHTML = item.learn.map(x => `<li>${x}</li>`).join('');
    modal.classList.add('show'); modal.setAttribute('aria-hidden','false'); $('.modal-close')?.focus();
  }));
  $('.modal-close')?.addEventListener('click', closeModal);
  modal?.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  // Copy project briefs in the Project Lab.
  const toast = $('#toast'); let toastTimer;
  $$('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      if (toast) { toast.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2200); }
      btn.innerHTML = 'Copied <span>✓</span>';
      setTimeout(() => btn.innerHTML = 'Copy project brief ↗', 1800);
    } catch { btn.textContent = 'Copy unavailable — select the brief manually'; }
  }));
})();