const menu = document.querySelector('.menu-toggle');
const nav = document.getElementById('main-navigation');
if (menu && nav) {
  document.documentElement.classList.add('navigation-ready');
  menu.hidden = false;
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });
}
document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());

const form = document.querySelector('[data-demo-form]');
if (form) {
  const button = form.querySelector('button[type="submit"]');
  const feedback = document.getElementById('form-feedback');
  button.disabled = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    feedback.dataset.state = 'pending';
    feedback.textContent = 'Sending your request…';
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
        signal: AbortSignal.timeout(12000),
      });
      const result = await response.json();
      if (!response.ok || result.ok !== true) throw new Error('Request not accepted');
      form.reset();
      feedback.dataset.state = 'success';
      feedback.textContent = 'Request received. We’ll follow up by email to arrange your demo.';
    } catch {
      feedback.dataset.state = 'error';
      feedback.textContent = 'We couldn’t confirm your request. Please try again or email hello@shop360.africa.';
    } finally {
      button.disabled = false;
    }
  });
}

const workflow = document.querySelector('[data-workflow]');
if (workflow) {
  const list = workflow.querySelector('[data-workflow-tabs]');
  const tabs = [...list.querySelectorAll('button')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  list.setAttribute('role', 'tablist');
  tabs.forEach((tab, index) => {
    tab.setAttribute('role', 'tab');
    panels[index].setAttribute('role', 'tabpanel');
    panels[index].setAttribute('aria-labelledby', tab.id);
    panels[index].tabIndex = 0;
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', event => {
      const next = {
        ArrowLeft: (index - 1 + tabs.length) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      select(next);
      tabs[next].focus();
    });
  });
  function select(current) {
    tabs.forEach((tab, index) => {
      const selected = current === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[index].hidden = !selected;
    });
  }
  select(0);
  list.hidden = false;
}


/* Accessible controls for the homepage industries carousel. */
const industryTrack = document.querySelector('[data-industry-track]');
if (industryTrack) {
  const previous = document.querySelector('[data-industry-prev]');
  const next = document.querySelector('[data-industry-next]');
  const cards = [...industryTrack.children];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const gapSize = () => parseFloat(getComputedStyle(industryTrack).columnGap) || 0;
  const stepSize = () => {
    const card = cards[0];
    return card ? card.getBoundingClientRect().width + gapSize() : industryTrack.clientWidth;
  };
  function updateIndustryControls() {
    const maxScroll = industryTrack.scrollWidth - industryTrack.clientWidth;
    previous.disabled = industryTrack.scrollLeft <= 2;
    next.disabled = industryTrack.scrollLeft >= maxScroll - 2;
  }
  function moveIndustries(direction) {
    industryTrack.scrollBy({
      left: direction * stepSize(),
      behavior: reducedMotion.matches ? 'auto' : 'smooth',
    });
  }
  previous.addEventListener('click', () => moveIndustries(-1));
  next.addEventListener('click', () => moveIndustries(1));
  industryTrack.addEventListener('scroll', updateIndustryControls, {passive:true});
  window.addEventListener('resize', updateIndustryControls);
  industryTrack.addEventListener('keydown', event => {
    if (event.target !== industryTrack) return;
    if (event.key === 'ArrowRight') { event.preventDefault(); moveIndustries(1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); moveIndustries(-1); }
  });
  updateIndustryControls();
}

/* Motion: fade and rise content as it scrolls into view. */
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
if (!motionPreference.matches && 'IntersectionObserver' in window) {
  const revealSelector = [
    '.editorial-heading',
    '.product-showcase',
    '.industry-previews',
    '.industry-tail',
    '.feature-jumps',
    '.feature-row',
    '.section-head',
    '.grid-3',
    '.about-story',
    '.industries-directory h2',
    '.industries-directory .lead',
    '.industry-entry',
    '.industry-source-note',
    '.contact-info',
    '.form-card',
    '.faq-list details',
    '.cta-band',
  ].join(',');
  const revealTargets = [...document.querySelectorAll(revealSelector)];
  const grouped = new Map();
  revealTargets.forEach(el => {
    const parent = el.parentElement;
    if (!parent) return;
    if (!grouped.has(parent)) {
      grouped.set(parent, [...parent.children].filter(child => child.matches(revealSelector)));
    }
    const index = grouped.get(parent).indexOf(el);
    if (index > 0) el.style.setProperty('--reveal-delay', `${Math.min(index, 4) * 60}ms`);
    el.classList.add('reveal');
  });
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('revealed');
      revealObserver.unobserve(entry.target);
    });
  }, {rootMargin: '0px 0px -6% 0px', threshold: 0.05});
  revealTargets.forEach(el => revealObserver.observe(el));
}
