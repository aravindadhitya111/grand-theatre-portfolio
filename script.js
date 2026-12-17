(() => {
  'use strict';
  document.documentElement.classList.add('js-ready');
  const menuButton = document.getElementById('menu-button');
  const menu = document.getElementById('site-menu');
  const header = document.getElementById('site-header');
  const progress = document.querySelector('.scroll-progress');
  const overture = document.getElementById('overture');
  const year = document.getElementById('year');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (year) year.textContent = String(new Date().getFullYear());

  function toggleMenu(open) {
    if (!menu || !menuButton) return;
    menu.classList.toggle('is-open', open);
    menu.inert = !open;
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close the programme' : 'Open the programme');
    document.body.classList.toggle('menu-open', open);
    if (open) menu.querySelector('a')?.focus();
    else menuButton.focus({ preventScroll: true });
  }
  menuButton?.addEventListener('click', () => toggleMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
  menu?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => toggleMenu(false)));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu?.classList.contains('is-open')) toggleMenu(false);
    if (event.key === 'Tab' && menu?.classList.contains('is-open')) {
      const focusables = [menuButton, ...menu.querySelectorAll('a')];
      const index = focusables.indexOf(document.activeElement);
      if (event.shiftKey && index === 0) { event.preventDefault(); focusables.at(-1).focus(); }
      else if (!event.shiftKey && index === focusables.length - 1) { event.preventDefault(); menuButton.focus(); }
    }
  });

  function onScroll() {
    header?.classList.toggle('scrolled', window.scrollY > 24);
    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = max > 0 ? (window.scrollY / max * 100).toFixed(2) + '%' : '0%';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  const reveals = [...document.querySelectorAll('[data-reveal], .reveal')];
  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(el => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .08, rootMargin: '0px 0px -24px 0px' });
    reveals.forEach(el => observer.observe(el));
  }

  if (overture) {
    if (reduceMotion) overture.remove();
    else overture.addEventListener('animationend', event => {
      if (event.animationName === 'open-right') overture.classList.add('finished');
    });
  }
})();