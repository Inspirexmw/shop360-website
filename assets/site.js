const menu = document.querySelector('.menu-toggle');
const nav = document.getElementById('main-navigation');
if (menu && nav) {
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
