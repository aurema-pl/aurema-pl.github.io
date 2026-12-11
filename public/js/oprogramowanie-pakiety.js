(() => {
  const init = () => {
    document.querySelectorAll('.software-packages').forEach(root => {
      if (root._auremaPackagesBound) return;
      root._auremaPackagesBound = true;
      const list = root.querySelector('.software-packages__steps');
      const steps = [...root.querySelectorAll('.software-packages__step')];
      if (!list || !steps.length) return;
      const reduce = matchMedia('(prefers-reduced-motion: reduce)');
      let queued = false;
      const render = () => {
        queued = false;
        if (!root.isConnected) return;
        const markers = steps.map(step => step.querySelector('.software-packages__marker').getBoundingClientRect());
        const centers = markers.map(rect => rect.top + rect.height / 2);
        const track = Math.max(0, centers[centers.length - 1] - centers[0]);
        const threshold = window.innerHeight * 0.6;
        const progress = reduce.matches ? 1 : Math.max(0, Math.min(1, (threshold - centers[0]) / (track || 1)));
        list.style.setProperty('--track', track + 'px');
        list.style.setProperty('--p', progress.toFixed(4));
        steps.forEach((step, index) => {
          step.dataset.state = reduce.matches || centers[index] <= threshold ? 'current' : 'next';
        });
      };
      const schedule = () => {
        if (!queued) { queued = true; requestAnimationFrame(render); }
      };
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule, { passive: true });
      window.addEventListener('load', schedule, { once: true });
      reduce.addEventListener('change', schedule);
      if (document.fonts) document.fonts.ready.then(schedule);
      if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(list);
      render();
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
