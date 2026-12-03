// Select the header element
const header = document.querySelector('.header-wrapper');

// Early exit if header doesn't exist on this page
if (!header) {
  if (window.console) console.warn('Header element (.header-wrapper) not found.');
} else {
  // 1. CONFIGURATION
  // Read once and cache to avoid repeated DOM access
  const ds = header.dataset;
  const config = {
    sticky: ds.stickyHeader === 'true',
    hide: ds.hideOnScroll === 'true',
    up: ds.showOnScrollUp === 'true',
    at: parseInt(ds.hideAt, 10) || 0,
    skipLink: ds.skipLink === 'true'
  };

  // 2. SKIP LINK
  // Add accessible skip link for keyboard navigation
  if (config.skipLink) {
    const skipLink = document.createElement('a');
    skipLink.href = '#main';
    skipLink.className = 'skip-link';
    skipLink.textContent = 'Przejdź do treści';
    header.insertBefore(skipLink, header.firstChild);

    // Set id on main element
    const main = document.querySelector('main');
    if (main) {
      main.id = 'main';
    }
  }

  // 3. HEADER HEIGHT
  // Using ResizeObserver handles initial load, window resize, and content changes
  // It's more performant and robust than manual event listeners + debounce
  const updateHeight = () => document.documentElement.style.setProperty('--header-height', `${header.offsetHeight}px`);
  
  if (window.ResizeObserver) {
    new ResizeObserver(updateHeight).observe(header);
  } else {
    window.addEventListener('resize', updateHeight);
    window.addEventListener('load', updateHeight);
    updateHeight();
  }

  // 4. SCROLL LOGIC (Merged into single rAF loop)
  // Consolidating all scroll updates into one requestAnimationFrame callback
  // minimizes layout thrashing and synchronizes DOM updates with screen refreshes.
  if (config.sticky) {
    let lastY = window.scrollY;
    let ticking = false;
    let isHidden = false;
    const tolerance = 5; // Ignore tiny scroll movements

    const updateHeader = (forceVisible = false) => {
      const currentY = Math.max(0, window.scrollY); // Normalize for mobile bounce
      
      // Toggle 'scrolling' class based on any scroll from top
      header.classList.toggle('scrolling', currentY > 0);

      // Hide-on-scroll logic
      if (config.hide && config.at > 0) {
        const isMenuOpen = document.body.classList.contains('menu-open');
        const pastThreshold = currentY >= config.at;

        if (isMenuOpen || forceVisible) {
          isHidden = false;
        } else if (config.up) {
          // Mode: responsive to scroll direction past threshold
          if (!pastThreshold) {
            isHidden = false;
          } else {
            const diff = currentY - lastY;
            if (diff > tolerance) {
              isHidden = true; // Hiding because user is scrolling DOWN
            } else if (diff < -tolerance) {
              isHidden = false; // Showing because user is scrolling UP
            }
          }
        } else {
          // Mode: static threshold
          // If initial load, we don't hide immediately even if past threshold
          isHidden = pastThreshold;
        }

        header.classList.toggle('hide', isHidden);

        // Close all open dropdowns when header hides
        if (isHidden && window.Dropdowns) {
          window.Dropdowns.getAll()
            .filter(d => d.isOpen)
            .forEach(d => d.close({ cascade: true }));
        }
      }
      
      lastY = currentY;
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(() => updateHeader(false));
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    
    // Initial state check - force visible on load regardless of position
    updateHeader(true);
  }
}


// AUREMA: pozycja menu podświetlona także na podstronach sekcji (np. /technologia/skladowanie/).
// Własna klasa is-current, bo Menu Wrapper zdejmuje active-link z linków, które nie pasują 1:1.
(() => {
  const norm = (p) => p.replace(/\/+$/, '') || '/';
  const here = norm(location.pathname);
  document.querySelectorAll('.site-header .nav__list > li > a[href]').forEach((a) => {
    let path;
    try { path = norm(new URL(a.getAttribute('href'), location.origin).pathname); } catch (e) { return; }
    if (path !== '/' && (here === path || here.startsWith(path + '/'))) {
      a.classList.add('is-current');
      a.setAttribute('aria-current', 'page');
    }
  });
  // rozwijane Technologia: kropka na przycisku na /technologia/ i na każdej technologii
  if (here === '/technologia' || here.startsWith('/technologia/')) {
    document.querySelectorAll('.site-header .nav__list > .menu-dropdown > .menu-dropdown__trigger').forEach((b) => b.classList.add('is-current'));
  }
})();
