(() => {
  'use strict';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const progress = document.querySelector('.reading-progress');
  const nav = document.querySelector('.navlinks');
  const menu = document.querySelector('.mobile-menu');
  const navLinks = [...nav.querySelectorAll('a[href^="#"]')];
  const sections = navLinks.map(link => [link, document.querySelector(link.getAttribute('href'))]).filter(([, section]) => section);
  function closeMenu() {
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
  }
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') === 'true';
    if (open) closeMenu();
    else {
      nav.classList.add('open');
      menu.setAttribute('aria-expanded', 'true');
      navLinks[0].focus();
    }
  });
  navLinks.forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menu.focus();
    }
  });
  let scheduled = false;
  function updateScroll() {
    scheduled = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (!reducedMotion.matches) progress.style.transform = 'scaleX(' + Math.min(1, Math.max(0, scrollY / Math.max(1, max))) + ')';
    let current = null;
    for (const [link, section] of sections) {
      if (section.getBoundingClientRect().top <= 170) current = link;
    }
    for (const link of navLinks) {
      if (link === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  const requestUpdate = () => {
    if (!scheduled) { scheduled = true; requestAnimationFrame(updateScroll); }
  };
  addEventListener('scroll', requestUpdate, {passive:true});
  addEventListener('resize', requestUpdate);
  if (!reducedMotion.matches && 'IntersectionObserver' in window) {
    const revealNodes = document.querySelectorAll('.credentials, .section-heading, .section-label, .project, .skillcard, .timeline article, .cert-grid article, .contact-section');
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      }
    }, {rootMargin: '0px 0px -20px 0px', threshold: .08});
    revealNodes.forEach((node, index) => {
      node.classList.add('reveal');
      node.style.setProperty('--delay', (index % 3) * 65 + 'ms');
      observer.observe(node);
    });
  }
  document.documentElement.classList.add('enhanced');
  updateScroll();
})();
