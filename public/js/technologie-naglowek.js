(() => {
  const init = () => {
    const hero = document.querySelector('.tech-index-hero');
    const header = document.querySelector('.site-header');

    if (!hero || !header) return;

    const update = () => {
      const heroRect = hero.getBoundingClientRect();
      const headerRect = header.getBoundingClientRect();

      const overFilm =
        heroRect.top <= headerRect.top &&
        heroRect.bottom >= headerRect.bottom;

      header.classList.toggle('is-over-tech-hero', overFilm);
    };

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('pageshow', update);

    if (window.ResizeObserver) {
      const observer = new ResizeObserver(update);
      observer.observe(hero);
      observer.observe(header);
    }

    update();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
