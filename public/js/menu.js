// ============================================
// menuWrapper COMPONENT - SINGLE BREAKPOINT CONTROLLER
// ============================================

const menuWrapper = document.querySelector('[data-menu-element="menu-wrapper"]');

if (!menuWrapper) {
  if (window.console) console.warn("⚠️ No menu wrapper element found.");
} else {
  // 1. CONFIGURATION & STATE
  const ds = menuWrapper.dataset;
  const mobileMenuMode = ds.mobileMenuMode || "Off Canvas";
  const breakpoint = ds.mobileBreakpoint || "768px";
  const mediaQuery = window.matchMedia(`(max-width: ${breakpoint})`);
  
  // Store original location for desktop restoration
  const originalParent = menuWrapper.parentElement;
  const originalNextSibling = menuWrapper.nextSibling;
  const headerInner = document.querySelector('[data-menu-element="header-inner"]');
  if (!headerInner && window.console) {
    console.warn('⚠️ [Menu Wrapper] No header inner element found targeting [data-menu-element="header-inner"]. Mobile positioning may fail.');
  }

  // 2. TOGGLE LOGIC
  // Sync body class with menu state
  menuWrapper.addEventListener("toggle:change", (e) => {
    document.body.classList.toggle("menu-open", !!e.detail.isEnabled);
  });

  // 3. DOM MANIPULATION
  const moveToMobileLocation = () => {
    if (!headerInner) {
      console.warn("⚠️ No header-inner found to move menuWrapper relative to.");
      return;
    }
    // Efficiently move if not already there
    if (headerInner.nextSibling !== menuWrapper) {
      headerInner.parentNode.insertBefore(menuWrapper, headerInner.nextSibling);
    }
  };

  const restoreToDesktopLocation = () => {
    if (!originalParent) return;
    // Efficiently move back using the sibling reference
    if (menuWrapper.nextSibling !== originalNextSibling || menuWrapper.parentNode !== originalParent) {
      originalParent.insertBefore(menuWrapper, originalNextSibling);
    }
  };

  // 4. BREAKPOINT HANDLER
  const handleBreakpointChange = (e) => {
    const isMobile = e.matches;
    
    // Toggle primary state classes
    menuWrapper.classList.toggle("mobile", isMobile);
    menuWrapper.classList.toggle("desktop", !isMobile);

    if (isMobile) {
      const isOffCanvas = mobileMenuMode === "Off Canvas";
      const isReveal = mobileMenuMode === "Reveal";
      
      menuWrapper.classList.toggle("off-canvas-mode", isOffCanvas);
      menuWrapper.classList.toggle("reveal-mode", isReveal);

      if (isOffCanvas) moveToMobileLocation();
      
      if (isOffCanvas) {
        menuWrapper.setAttribute("role", "dialog");
        menuWrapper.setAttribute("aria-modal", "true");
      } else {
        menuWrapper.removeAttribute("role");
        menuWrapper.removeAttribute("aria-modal");
      }
      
      menuWrapper.dispatchEvent(new CustomEvent("menuWrapper:mobile"));
    } else {
      // Desktop: close menu if any toggle targeting this wrapper is on
      const wrapperId = menuWrapper.id;
      if (wrapperId && typeof window.Toggles !== "undefined") {
        const togglesForThisMenu = window.Toggles.findByTarget(wrapperId) || [];
        togglesForThisMenu.forEach((t) => {
          if (t.isEnabled) t.disable();
        });
      }
      // Desktop Cleanup
      menuWrapper.classList.remove("off-canvas-mode", "reveal-mode");
      menuWrapper.removeAttribute("role");
      menuWrapper.removeAttribute("aria-modal");
      restoreToDesktopLocation();
      menuWrapper.dispatchEvent(new CustomEvent("menuWrapper:desktop"));
    }
  };

  // 5. ACTIVE LINK DETECTION
  // Marks navigation links matching the current URL with an "active" class
  const nav = menuWrapper.querySelector('nav');
  
  const setActiveLink = () => {
    if (!nav) return;
    
    const currentUrl = new URL(window.location.href);
    let currentPath = currentUrl.pathname;
    
    // Normalize: strip trailing slash except for root
    if (currentPath.length > 1 && currentPath.endsWith('/')) {
      currentPath = currentPath.slice(0, -1);
    }
    
    // Query links only within the nav element
    const links = nav.querySelectorAll('a[href]');
    
    links.forEach(link => {
      const href = link.getAttribute('href');
      
      // Skip non-navigable links
      if (!href || href === '#' || href.startsWith('javascript:') || href.startsWith('mailto:') || href.startsWith('tel:')) {
        return;
      }
      
      try {
        // Resolve link href relative to the current origin
        const linkUrl = new URL(href, window.location.origin);
        
        // Only process links within the same origin
        if (linkUrl.origin !== currentUrl.origin) return;
        
        let linkPath = linkUrl.pathname;
        
        // Apply same normalization as currentPath
        if (linkPath.length > 1 && linkPath.endsWith('/')) {
          linkPath = linkPath.slice(0, -1);
        }
        
        // Match and apply active class
        if (linkPath === currentPath) {
          link.classList.add('active-link');
        } else {
          link.classList.remove('active-link');
        }
      } catch (e) {
        // Silently skip malformed URLs
        return;
      }
    });
  };

  // 6. INITIALIZE (Run immediately to prevent FOUC)
  handleBreakpointChange(mediaQuery);
  setActiveLink(); // Set initial active state
  menuWrapper.setAttribute("data-menu-initialized", "true");
  mediaQuery.addEventListener("change", handleBreakpointChange);
}
