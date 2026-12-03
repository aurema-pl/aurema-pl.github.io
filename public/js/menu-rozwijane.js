// Flexible Dropdown V3 — class-based menu with dropdown / morph / accordion / stacked modes.

const allDropdownInstances = [];
window.allDropdownInstances = allDropdownInstances;

window.Dropdowns = {
  getAll() { return allDropdownInstances; },
  findById(idOrDomId) {
    let numericId;
    if (typeof idOrDomId === "string") {
      const match = idOrDomId.match(/(\d+)$/);
      numericId = match ? Number(match[1]) : NaN;
    } else {
      numericId = Number(idOrDomId);
    }
    if (!Number.isFinite(numericId)) return null;
    return allDropdownInstances.find((inst) => inst.id === numericId) || null;
  },
};

const DROPDOWN_VIEWPORT_PADDING = 50;
const getIsRTL = () => getComputedStyle(document.documentElement).direction === "rtl";

const menuWrapper = document.querySelector('[data-menu-element="menu-wrapper"]');
if (!menuWrapper && window.console) {
  console.warn('⚠️ [Dropdown] No menu wrapper element found targeting [data-menu-element="menu-wrapper"]. Mobile modes may not work correctly.');
}
const navRoot = menuWrapper ? menuWrapper.querySelector('nav, [data-menu-element="nav"]') || menuWrapper : null;

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Parse a CSS <time> value ("2s", "300ms") into milliseconds, falling back when unset.
const parseCssTime = (value, fallback) => {
  if (!value) return fallback;
  const n = parseFloat(value);
  if (Number.isNaN(n)) return fallback;
  return /ms\s*$/.test(value) ? n : n * 1000;
};

// Shared morph container, created lazily for the first morph dropdown, removed with the last.
const morphShared = {
  container: null,
  users: 0,
  morphTimer: null,
  navPatched: false,
  retain() {
    this.users++;
    if (!this.container && navRoot) {
      const el = document.createElement("div");
      el.className = "morph-container";
      el.setAttribute("data-menu-element", "morph-container");
      if (getComputedStyle(navRoot).position === "static") {
        navRoot.style.position = "relative";
        this.navPatched = true;
      }
      navRoot.appendChild(el);
      this.container = el;
    }
    return this.container;
  },
  release() {
    this.users = Math.max(0, this.users - 1);
    if (this.users === 0 && this.container) {
      clearTimeout(this.morphTimer);
      this.container.remove();
      this.container = null;
      if (this.navPatched && navRoot) {
        navRoot.style.position = "";
        this.navPatched = false;
      }
    }
  },
  hide() {
    if (this.container) this.container.classList.remove("is-active", "is-morphing");
  },
};

// --- Safe-triangle pointer tracking ("menu-aim") ---
// While the pointer travels toward an open flyout, defer swapping siblings so a diagonal move doesn't steal the menu.
const AIM_TOLERANCE = 120; // ms between re-checks while the pointer is still aiming
const AIM_CLOSE_GRACE = 200; // ms to wait after the pointer stops aiming before closing

const HOVER_AIM = {
  cur: { x: 0, y: 0 },
  samples: [],          // recent {x, y, t}, trimmed to LOOKBACK
  lastMove: -Infinity,
  listening: false,
  LOOKBACK: 200,        // ms of motion history used to derive direction
  INTENT_WINDOW: 120,   // pointer only counts as "moving" this long after the last move
  start() {
    if (this.listening) return;
    this.listening = true;
    document.addEventListener("mousemove", (e) => this._onMove(e), { passive: true });
  },
  _onMove(e) {
    const t = performance.now();
    this.cur = { x: e.clientX, y: e.clientY };
    this.lastMove = t;
    this.samples.push({ x: e.clientX, y: e.clientY, t });
    while (this.samples.length && t - this.samples[0].t > this.LOOKBACK) this.samples.shift();
  },
  // Is the pointer currently travelling into `rect`?
  isAimingAt(rect) {
    if (!rect || rect.width === 0 || rect.height === 0) return false;
    const { x, y } = this.cur;
    if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) return false; // already inside it
    if (performance.now() - this.lastMove > this.INTENT_WINDOW) return false; // stationary
    const prev = this.samples[0];
    if (!prev) return false;
    if (Math.hypot(this.cur.x - prev.x, this.cur.y - prev.y) < 4) return false; // negligible motion
    const [a, b] = nearEdgeCorners(rect, this.cur.x, this.cur.y);
    return pointInTriangle(this.cur, prev, a, b);
  },
};

// Memoized getBoundingClientRect for the aim loop (gBCR forces layout). Bump the
// generation on scroll / resize / open / close — the only things that move the menu.
const RectCache = {
  map: new WeakMap(),
  gen: 0,
  rect(el) {
    if (!el) return null;
    const hit = this.map.get(el);
    if (hit && hit.gen === this.gen) return hit.rect;
    const rect = el.getBoundingClientRect();
    this.map.set(el, { rect, gen: this.gen });
    return rect;
  },
  invalidate() { this.gen++; },
};

// The two rect corners on the edge facing the pointer — the safe triangle's base (apex = prev pointer).
function nearEdgeCorners(r, x, y) {
  const left = r.left - x, right = x - r.right, top = r.top - y, bottom = y - r.bottom;
  const max = Math.max(left, right, top, bottom, 0);
  if (max === top)    return [{ x: r.left,  y: r.top },    { x: r.right, y: r.top }];
  if (max === bottom) return [{ x: r.left,  y: r.bottom }, { x: r.right, y: r.bottom }];
  if (max === left)   return [{ x: r.left,  y: r.top },    { x: r.left,  y: r.bottom }];
  return [{ x: r.right, y: r.top }, { x: r.right, y: r.bottom }];
}

function triSign(p, a, b) {
  return (p.x - b.x) * (a.y - b.y) - (a.x - b.x) * (p.y - b.y);
}
function pointInTriangle(p, a, b, c) {
  const d1 = triSign(p, a, b), d2 = triSign(p, b, c), d3 = triSign(p, c, a);
  const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
  const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(hasNeg && hasPos);
}

function getTabbableElements(container) {
  if (!container) return [];
  return Array.from(
    container.querySelectorAll('a[href], button, input, textarea, select, [tabindex]:not([tabindex="-1"])')
  ).filter((el) => {
    if (el.hasAttribute("disabled") || el.getAttribute("aria-hidden") === "true") return false;
    // Skip unrendered elements (e.g. the display:none back-button on desktop): focusing
    // one silently fails and strands focus on the trigger, breaking morph-mode Tab.
    if (!el.getClientRects().length) return false;
    return getComputedStyle(el).visibility !== "hidden";
  });
}

function getScrollableParent(element) {
  if (!element) return null;
  
  let parent = element.parentElement;
  
  while (parent && parent !== document.body && parent !== document.documentElement) {
    const style = getComputedStyle(parent);
    const overflowY = style.overflowY;
    const overflow = style.overflow;
    
    if ((overflowY === 'auto' || overflowY === 'scroll' || overflow === 'auto' || overflow === 'scroll')) {
      if (parent.scrollHeight > parent.clientHeight) {
        return parent;
      }
    }
    
    parent = parent.parentElement;
  }
  
  return null;
}

class Dropdown {
  constructor(dropdownEl, index) {
    this.id = index + 1;
    this.dropdown = dropdownEl;
    this.trigger = dropdownEl.querySelector(':scope > [data-menu-element="dropdown-trigger"]');
    this.contentWrapper = dropdownEl.querySelector(':scope > [data-menu-element="dropdown-content"]');
    this.backButton = dropdownEl.querySelector(':scope > [data-menu-element="dropdown-content"] > [data-menu-element="back-button"]');
    
    if (!this.trigger || !this.contentWrapper) {
      if (window.console) {
        if (!this.trigger) console.warn('⚠️ [Dropdown] Trigger element not found inside dropdown:', dropdownEl);
        if (!this.contentWrapper) console.warn('⚠️ [Dropdown] Content wrapper element not found inside dropdown:', dropdownEl);
      }
      return;
    }

    this.originalParent = this.contentWrapper.parentElement;
    this.originalNextSibling = this.contentWrapper.nextElementSibling;
    
    this.mode = null; // null | "dropdown" | "morph" | "accordion" | "stacked"
    this.isOpen = false;
    this.hoverTimeout = null;
    this._aimTimer = null;
    this._closeDeadline = null;
    this.isClickLocked = false;
    this.stackedContentHasFocus = false;
    this._panelAnim = null;
    this._morphTakeover = false;
    
    this.childInstances = [];
    this.parentInstance = null;
    this.level = 0;

    const activation = this.resolveActivationMode();
    this.config = {
      activationMode: activation,
      activateOnHover: activation === "hover and click",
      breakpoint: this.dropdown.dataset.breakpoint || "768px",
      widthMatch: this.dropdown.dataset.widthMatch || null,
      isInNav: menuWrapper && menuWrapper.contains(this.dropdown),
    };

    this.setupAccessibility();
    this.bindMethods();
    allDropdownInstances.push(this);
  }

  bindMethods() {
    this.handleTriggerClick = this.handleTriggerClick.bind(this);
    this.handleTriggerMouseEnter = this.handleTriggerMouseEnter.bind(this);
    this.handleTriggerMouseLeave = this.handleTriggerMouseLeave.bind(this);
    this.handleHoverModeClick = this.handleHoverModeClick.bind(this);
    this.handleContentMouseEnter = this.handleContentMouseEnter.bind(this);
    this.handleContentMouseLeave = this.handleContentMouseLeave.bind(this);
    this.handleFocusOut = this.handleFocusOut.bind(this);
    this.handleStackedKeydown = this.handleStackedKeydown.bind(this);
    this.handleStackedFocusIn = this.handleStackedFocusIn.bind(this);
    this.handleStackedFocusOut = this.handleStackedFocusOut.bind(this);
    this.handleBackButtonClick = this.handleBackButtonClick.bind(this);
    this.handleMorphTriggerKeydown = this.handleMorphTriggerKeydown.bind(this);
    this.handleMorphPanelKeydown = this.handleMorphPanelKeydown.bind(this);
    this.updatePosition = this.updatePosition.bind(this);
    this.handleTransitionEnd = this.handleTransitionEnd.bind(this);
  }

  handleTransitionEnd(e) {
    if (e.target !== this.contentWrapper || e.propertyName !== "max-height") return;
    if (this.isOpen && this.mode === "accordion") {
      this.contentWrapper.style.maxHeight = "none";
    }
  }

  setupAccessibility() {
    this.contentWrapper.id = `dropdown-content-${this.id}`;
    this.dropdown.id = `dropdown-${this.id}`;
    this.trigger.setAttribute("aria-controls", this.contentWrapper.id);
    this.trigger.setAttribute("aria-expanded", "false");
    if (this.backButton) {
      this.backButton.setAttribute("aria-controls", this.contentWrapper.id);
    }
  }

  resolveActivationMode() {
    let activation = this.trigger.dataset.activation?.toLowerCase();
    const isInNav = menuWrapper && menuWrapper.contains(this.dropdown);
    if (activation === "respect menu" && isInNav) {
      const menuActivation = menuWrapper.getAttribute("data-desktop-dropdown-interaction")?.toLowerCase();
      if (menuActivation === "hover and click" || menuActivation === "click") {
        activation = menuActivation;
      }
    }
    return (activation === "hover and click" || activation === "click") ? activation : "click";
  }

  init() {
    if (this.config.isInNav) {
      this.setupNavWatcher();
    }
    
    this.checkMode();

    if (this.backButton) {
      this.backButton.addEventListener("click", this.handleBackButtonClick);
    }
  }

  setupNavWatcher() {
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === "attributes") {
          // Re-attach events when interaction mode flips, even if the layout mode is unchanged.
          if (mutation.attributeName === "data-desktop-dropdown-interaction" && this.isFlyout) {
            const oldActivation = this.config.activationMode;
            const newActivation = this.resolveActivationMode();
            if (oldActivation !== newActivation) {
              this.switchMode(this.mode); // Force re-init current flyout mode
            }
          } else {
            this.checkMode();
          }
        }
      }
    });
    observer.observe(menuWrapper, {
      attributes: true,
      attributeFilter: ["class", "data-mobile-dropdown-mode", "data-desktop-dropdown-interaction", "data-desktop-mode"]
    });
    this._navObserver = observer;
  }

  // Flyout = the desktop popout modes (dropdown or morph).
  get isFlyout() {
    return this.mode === "dropdown" || this.mode === "morph";
  }

  checkMode() {
    let newMode;

    if (this.config.isInNav) {
      const currentMobileMode = menuWrapper?.getAttribute("data-mobile-dropdown-mode") === "Stacked" ? "Stacked" : "Accordion";
      const navIsMobile = menuWrapper.classList.contains("mobile");
      const morphEnabled = menuWrapper.getAttribute("data-desktop-dropdown-mode") === "morph" && this.level === 0;
      newMode = !navIsMobile ? (morphEnabled ? "morph" : "dropdown") : (currentMobileMode === "Accordion" ? "accordion" : "stacked");
    } else {
      newMode = "dropdown";
    }

    if (newMode !== this.mode) {
      this.switchMode(newMode);
    }
  }

  switchMode(newMode) {
    const oldMode = this.mode;
    this.cleanupCurrentMode();
    
    this.mode = newMode;
    this.resetPositioning();
    
    if (this.isOpen) {
      this.close({ cascade: true });
    }

    this.dropdown.classList.remove("dropdown-mode", "morph-mode", "accordion-mode", "stacked-mode");
    this.dropdown.classList.add(`${newMode}-mode`);

    if (newMode === "dropdown" || newMode === "morph" || newMode === "stacked") {
      this.trigger.setAttribute("aria-haspopup", "true");
    } else {
      this.trigger.removeAttribute("aria-haspopup");
    }

    if (newMode === "dropdown" || newMode === "morph") {
      const activation = this.resolveActivationMode();
      this.config.activationMode = activation;
      this.config.activateOnHover = activation === "hover and click";

      this.attachDropdownEvents();
      if (newMode === "morph") {
        this.setupMorphMode();
      } else if (this.config.widthMatch && this.level === 0) {
        this.updatePosition();
      }
    } else if (newMode === "accordion") {
      this.trigger.addEventListener("click", this.handleTriggerClick);
      this.contentWrapper.style.overflow = "hidden";
      this.contentWrapper.style.maxHeight = "0px";
      this.contentWrapper.addEventListener("transitionend", this.handleTransitionEnd);
    } else if (newMode === "stacked") {
      this.trigger.addEventListener("click", this.handleTriggerClick);
      this.setupStackedMode();
    }

    this.dispatchDropdownEvent("modeChange", { oldMode, newMode });
  }

  cleanupCurrentMode() {
    this.detachEvents();
    if (this.mode === "morph") this.teardownMorphMode();
    if (this.mode === "stacked") this.teardownStackedMode();
    if (this.mode === "accordion") {
      this.contentWrapper.style.overflow = "";
      this.contentWrapper.style.maxHeight = "";
      this.contentWrapper.removeEventListener("transitionend", this.handleTransitionEnd);
    }
    
    this.contentWrapper.style.inlineSize = "";
    this.contentWrapper.style.insetInlineStart = "";
    this.contentWrapper.style.maxInlineSize = "";
  }

  attachDropdownEvents() {
    if (this.config.activateOnHover) {
      HOVER_AIM.start();
      this.trigger.addEventListener("click", this.handleHoverModeClick);
      this.trigger.addEventListener("mouseenter", this.handleTriggerMouseEnter);
      this.trigger.addEventListener("mouseleave", this.handleTriggerMouseLeave);
      this.contentWrapper.addEventListener("mouseenter", this.handleContentMouseEnter);
      this.contentWrapper.addEventListener("mouseleave", this.handleContentMouseLeave);
    } else {
      this.trigger.addEventListener("click", this.handleTriggerClick);
    }
    this.dropdown.addEventListener("focusout", this.handleFocusOut);
  }

  detachEvents() {
    this.trigger.removeEventListener("click", this.handleTriggerClick);
    this.trigger.removeEventListener("click", this.handleHoverModeClick);
    this.trigger.removeEventListener("mouseenter", this.handleTriggerMouseEnter);
    this.trigger.removeEventListener("mouseleave", this.handleTriggerMouseLeave);
    this.contentWrapper.removeEventListener("mouseenter", this.handleContentMouseEnter);
    this.contentWrapper.removeEventListener("mouseleave", this.handleContentMouseLeave);
    this.dropdown.removeEventListener("focusout", this.handleFocusOut);
    clearTimeout(this.hoverTimeout);
    clearTimeout(this._aimTimer);
  }

  setupStackedMode() {
    if (navRoot && this.contentWrapper.parentElement !== navRoot) {
      navRoot.appendChild(this.contentWrapper);
    }
    this.contentWrapper.classList.add("stacked-mode");
    this.trigger.addEventListener("keydown", this.handleStackedKeydown);
    this.contentWrapper.addEventListener("focusin", this.handleStackedFocusIn);
    this.contentWrapper.addEventListener("focusout", this.handleStackedFocusOut);
  }

  teardownStackedMode() {
    this.contentWrapper.classList.remove("stacked-mode", "open");
    this.trigger.removeEventListener("keydown", this.handleStackedKeydown);
    this.contentWrapper.removeEventListener("focusin", this.handleStackedFocusIn);
    this.contentWrapper.removeEventListener("focusout", this.handleStackedFocusOut);
    this.restoreContentWrapper();
  }

  restoreContentWrapper() {
    if (this.originalParent && this.originalParent !== this.contentWrapper.parentElement) {
      if (this.originalNextSibling && this.originalNextSibling.parentElement === this.originalParent) {
        this.originalParent.insertBefore(this.contentWrapper, this.originalNextSibling);
      } else {
        this.originalParent.appendChild(this.contentWrapper);
      }
    }
  }

  // --- Morph Mode (shared morphing container) ---

  setupMorphMode() {
    const container = morphShared.retain();
    if (!container) return;

    if (this.contentWrapper.parentElement !== container) container.appendChild(this.contentWrapper);
    // menu-dropdown + dropdown-mode keep the nested-dropdown CSS working outside the .menu-dropdown root.
    this.contentWrapper.classList.add("morph-panel", "menu-dropdown", "dropdown-mode");

    const s = this.contentWrapper.style;
    s.position = "absolute";
    s.insetBlockStart = "0";
    s.insetBlockEnd = "auto";
    s.insetInlineStart = "0";
    s.insetInlineEnd = "auto";
    s.inlineSize = "max-content";
    
    s.transform = "none";

    this.trigger.addEventListener("keydown", this.handleMorphTriggerKeydown);
    this.contentWrapper.addEventListener("keydown", this.handleMorphPanelKeydown);
    // the panel lives outside this.dropdown, so it needs its own focusout watcher
    this.contentWrapper.addEventListener("focusout", this.handleFocusOut);
  }

  teardownMorphMode() {
    if (this._panelAnim) this._panelAnim.cancel();
    this._panelAnim = null;
    this._morphTakeover = false;
    if (this.isOpen) morphShared.hide();

    this.trigger.removeEventListener("keydown", this.handleMorphTriggerKeydown);
    this.contentWrapper.removeEventListener("keydown", this.handleMorphPanelKeydown);
    this.contentWrapper.removeEventListener("focusout", this.handleFocusOut);

    this.contentWrapper.classList.remove("morph-panel", "menu-dropdown", "dropdown-mode", "is-active");
    const s = this.contentWrapper.style;
    s.position = "";
    s.insetBlockStart = "";
    s.insetBlockEnd = "";
    s.insetInlineEnd = "";
    s.transform = "";
    // inlineSize / insetInlineStart / maxInlineSize are cleared by cleanupCurrentMode

    this.restoreContentWrapper();
    morphShared.release();
  }

  getOpenMorphSibling() {
    return allDropdownInstances.find((other) => other !== this && other.mode === "morph" && other.isOpen) || null;
  }

  computeMorphGeometry() {
    const navRect = navRoot.getBoundingClientRect();
    const isRTL = getIsRTL();
    const target = this.config.widthMatch ? document.querySelector(this.config.widthMatch) : null;
    let anchorRect;
    if (target) {
      const targetRect = target.getBoundingClientRect();
      this.contentWrapper.style.inlineSize = `${targetRect.width}px`;
      anchorRect = targetRect;
    } else {
      this.contentWrapper.style.inlineSize = "max-content";
      anchorRect = this.trigger.getBoundingClientRect();
    }

    const width = this.contentWrapper.offsetWidth;
    const height = this.contentWrapper.offsetHeight;

    const inlineStart = isRTL ? navRect.right - anchorRect.right : anchorRect.left - navRect.left;

    return { inlineStart, width, height };
  }

  // Match JS timing to the CSS --dropdown-transition-duration instead of a fixed value.
  getMorphDuration() {
    const raw = getComputedStyle(this.dropdown).getPropertyValue("--dropdown-transition-duration").trim();
    return parseCssTime(raw, 300);
  }

  openMorphPanel(morphSource) {
    const container = morphShared.container;
    if (!container) return;

    const geometry = this.computeMorphGeometry();
    const cs = container.style;

    if (morphSource && !prefersReducedMotion() && container.classList.contains("is-active")) {
      const duration = this.getMorphDuration();
      // direction of travel between the two triggers (physical axis)
      const direction = this.trigger.getBoundingClientRect().left >= morphSource.trigger.getBoundingClientRect().left ? 1 : -1;
      container.classList.add("is-morphing");
      cs.insetInlineStart = `${geometry.inlineStart}px`;
      cs.inlineSize = `${geometry.width}px`;
      cs.blockSize = `${geometry.height}px`;
      morphSource.hideMorphPanel(direction, duration);
      this.showMorphPanel(direction, duration);
      clearTimeout(morphShared.morphTimer);
      // hold is-morphing until the CSS transition finishes (+ small buffer)
      morphShared.morphTimer = setTimeout(() => container.classList.remove("is-morphing"), duration + 100);
    } else {
      container.classList.remove("is-morphing");
      if (morphSource) morphSource.hideMorphPanel(0);
      cs.insetInlineStart = `${geometry.inlineStart}px`;
      cs.inlineSize = `${geometry.width}px`;
      cs.blockSize = `${geometry.height}px`;
      if (!container.classList.contains("is-active")) {
        container.offsetWidth; // commit geometry before the entrance transition
        container.classList.add("is-active");
      }
      this.showMorphPanel(0);
    }
  }

  refreshMorphGeometry() {
    const container = morphShared.container;
    if (!container || !this.isOpen) return;
    container.classList.remove("is-morphing");
    const geometry = this.computeMorphGeometry();
    container.style.insetInlineStart = `${geometry.inlineStart}px`;
    container.style.inlineSize = `${geometry.width}px`;
    container.style.blockSize = `${geometry.height}px`;
  }

  showMorphPanel(direction, duration = 300) {
    if (this._panelAnim) this._panelAnim.cancel();
    this._panelAnim = null;
    this.contentWrapper.classList.add("is-active");
    if (direction && this.contentWrapper.animate) {
      this._panelAnim = this.contentWrapper.animate(
        [
          { transform: `translateX(${direction * 40}px)`, opacity: 0 },
          { transform: "translateX(0px)", opacity: 1 },
        ],
        { duration, easing: "cubic-bezier(0.4, 0, 0.2, 1)" }
      );
    }
  }

  hideMorphPanel(direction, duration = 300) {
    if (this._panelAnim) this._panelAnim.cancel();
    this._panelAnim = null;
    if (direction && this.contentWrapper.animate) {
      const anim = this.contentWrapper.animate(
        [
          { transform: "translateX(0px)", opacity: 1 },
          { transform: `translateX(${direction * -40}px)`, opacity: 0 },
        ],
        { duration, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "both" }
      );
      this._panelAnim = anim;
      anim.onfinish = () => {
        this.contentWrapper.classList.remove("is-active");
        anim.cancel();
        if (this._panelAnim === anim) this._panelAnim = null;
      };
    } else {
      this.contentWrapper.classList.remove("is-active");
    }
  }

  handleMorphTriggerKeydown(e) {
    if (this.mode !== "morph" || !this.isOpen || e.key !== "Tab" || e.shiftKey) return;
    const tabbables = getTabbableElements(this.contentWrapper);
    if (tabbables.length) {
      e.preventDefault();
      tabbables[0].focus();
    }
  }

  handleMorphPanelKeydown(e) {
    if (this.mode !== "morph" || e.key !== "Tab") return;
    const tabbables = getTabbableElements(this.contentWrapper);
    if (!tabbables.length) return;
    if (e.shiftKey && e.target === tabbables[0]) {
      e.preventDefault();
      this.trigger.focus();
    } else if (!e.shiftKey && e.target === tabbables[tabbables.length - 1]) {
      // refocus the trigger so the default Tab continues to the next nav item
      this.trigger.focus();
      this.close({ cascade: true });
    }
  }

  // --- Core Actions ---

  open(options = { cascade: true }) {
    if (this.isOpen) return;
    clearTimeout(this._aimTimer);

    // Capture the open sibling so the container morphs from its geometry instead of reopening.
    const morphSource = this.mode === "morph" ? this.getOpenMorphSibling() : null;
    if (morphSource) morphSource._morphTakeover = true;

    this.closeSiblings();
    if (morphSource) morphSource._morphTakeover = false;
    this.isOpen = true;
    if (this.isFlyout) this.openAncestors();

    this.dropdown.classList.add("is-open");
    this.trigger.classList.add("active");
    this.trigger.setAttribute("aria-expanded", "true");

    if (this.mode === "dropdown") {
      this.updatePosition();
      this.detectCollision();
    } else if (this.mode === "morph") {
      this.openMorphPanel(morphSource);
    } else if (this.mode === "accordion") {
      this.contentWrapper.style.maxHeight = `${this.contentWrapper.scrollHeight}px`;
      if (this.parentInstance) this.parentInstance.updateAccordionHeight();
      
      // Scroll the opened accordion into view once animations settle (avoids landing in the wrong spot).
      setTimeout(() => {
        const scrollableParent = getScrollableParent(this.trigger);
        
        if (scrollableParent) {
          const offset = 80; // px from the top for comfortable viewing
          const triggerRect = this.trigger.getBoundingClientRect();
          const containerRect = scrollableParent.getBoundingClientRect();
          const relativeTop = triggerRect.top - containerRect.top;
          const targetScrollTop = scrollableParent.scrollTop + relativeTop - offset;
          
          scrollableParent.scrollTo({
            top: targetScrollTop,
            behavior: 'smooth'
          });
        }
      }, 200); // Wait for accordion animation to complete
    } else if (this.mode === "stacked") {
      this.contentWrapper.classList.add("open");
    }

    RectCache.invalidate(); // geometry changed — drop stale aim rects
    this.dispatchDropdownEvent("open");
    this.dispatchDropdownEvent(`open:${this.mode}`);
  }

  close(options = { cascade: true }) {
    if (!this.isOpen) return;
    
    if (options.cascade) this.closeChildren();
    
    this.isOpen = false;
    this.isClickLocked = false;
    this.dropdown.classList.remove("is-open");
    this.trigger.classList.remove("active");
    this.trigger.setAttribute("aria-expanded", "false");

    if (this.mode === "accordion") {
      if (this.contentWrapper.style.maxHeight === "none") {
        this.contentWrapper.style.maxHeight = `${this.contentWrapper.scrollHeight}px`;
        this.contentWrapper.offsetHeight; // force reflow
      }
      this.contentWrapper.style.maxHeight = "0px";
      if (this.parentInstance) this.parentInstance.updateAccordionHeight();
    }

    if (this.mode === "stacked") {
      this.contentWrapper.classList.remove("open");
    }

    if (this.mode === "morph") {
      if (this._morphTakeover) {
        // a sibling is opening: it animates this panel out and reuses the container
        this._morphTakeover = false;
      } else {
        this.hideMorphPanel(0);
        morphShared.hide();
      }
    }

    RectCache.invalidate(); // geometry changed — drop stale aim rects
    this.dispatchDropdownEvent("close", { cascade: options.cascade });
    this.dispatchDropdownEvent(`close:${this.mode}`, { cascade: options.cascade });

    if (this.parentInstance) this.parentInstance.onChildClosed();
  }

  toggle(options = { cascade: true }) {
    this.isOpen ? this.close(options) : this.open(options);
  }

  // --- Event Handlers ---

  handleTriggerClick(e) {
    e.preventDefault();
    e.stopPropagation();
    this.toggle();
  }

  handleHoverModeClick(e) {
    e.preventDefault();
    e.stopPropagation();
    if (this.isOpen && !this.isClickLocked) {
      this.isClickLocked = true;
    } else if (this.isOpen && this.isClickLocked) {
      this.close();
    } else {
      this.open();
      this.isClickLocked = true;
    }
  }

  handleTriggerMouseEnter() {
    if (this.isClickLocked) return;
    clearTimeout(this.hoverTimeout);
    // Safe triangle: if the pointer is heading toward an open sibling's panel, defer opening
    // this one so a diagonal across this trigger doesn't steal the menu.
    if (this.shouldDeferForAim()) return;
    if (this.shouldDeferForMorphAim()) return;
    this.open();
  }

  // The open same-level sibling whose panel the pointer might be heading toward.
  getAimTarget() {
    return allDropdownInstances.find(
      (o) => o !== this && o.isOpen && o.mode === "dropdown" &&
             o.parentInstance === this.parentInstance
    ) || null;
  }

  // Is the pointer travelling back toward this dropdown (its trigger or content)? Keeps it open on return.
  isAimingAtMe() {
    // Morph: the panel lives in the shared container, so heading into it counts as heading toward me.
    if (this.mode === "morph") {
      const container = morphShared.container;
      return (!!container && HOVER_AIM.isAimingAt(RectCache.rect(container))) ||
             HOVER_AIM.isAimingAt(RectCache.rect(this.trigger));
    }
    if (this.mode !== "dropdown") return false;
    return HOVER_AIM.isAimingAt(RectCache.rect(this.contentWrapper)) ||
           HOVER_AIM.isAimingAt(RectCache.rect(this.trigger));
  }

  shouldDeferForAim() {
    if (this.mode !== "dropdown") return false; // morph swaps are intentional
    // Defer activation while the pointer is busy with the current chain: into an open
    // sibling's panel (forward) or back toward an ancestor's trigger (returning to parent).
    const sibling = this.getAimTarget();
    let aiming = !!sibling && HOVER_AIM.isAimingAt(RectCache.rect(sibling.contentWrapper));
    for (let p = this.parentInstance; p && !aiming; p = p.parentInstance) {
      if (p.mode === "dropdown" && HOVER_AIM.isAimingAt(RectCache.rect(p.trigger))) aiming = true;
    }
    if (!aiming) return false;
    // Defer and re-check shortly; the open panel keeps itself alive via its own aim-aware close loop.
    clearTimeout(this._aimTimer);
    this._aimTimer = setTimeout(() => {
      if (this.isClickLocked) return;
      if (this.trigger.matches(":hover")) this.handleTriggerMouseEnter();
    }, AIM_TOLERANCE);
    return true;
  }

  // Morph safe-triangle, one-way: panels share a sliding container, so sideways swaps along the
  // trigger row are intentional and instant. We only guard the dive from a trigger into the open
  // container, where a shallow diagonal can graze a neighbour and fire a stray morph.
  shouldDeferForMorphAim() {
    if (this.mode !== "morph") return false;
    if (!this.getOpenMorphSibling()) return false; // nothing open to protect
    const container = morphShared.container;
    if (!container || !HOVER_AIM.isAimingAt(RectCache.rect(container))) return false;
    clearTimeout(this._aimTimer);
    this._aimTimer = setTimeout(() => {
      if (this.isClickLocked) return;
      if (this.trigger.matches(":hover")) this.handleTriggerMouseEnter();
    }, AIM_TOLERANCE);
    return true;
  }

  handleTriggerMouseLeave() {
    if (this.isClickLocked) return;
    this.scheduleClose(250);
  }

  // Close after `graceMs`. In dropdown/morph the close is aim-aware (the panel survives while the
  // pointer travels toward or back to it); `graceMs` only applies to the non-aim-aware modes.
  scheduleClose(graceMs) {
    clearTimeout(this.hoverTimeout);
    clearTimeout(this._aimTimer);
    if (this.mode === "dropdown" || this.mode === "morph") {
      this._closeDeadline = null;
      this._aimAwareTick();
    } else {
      this.hoverTimeout = setTimeout(() => this.checkAndCloseIfUnused(), graceMs);
    }
  }

  _aimAwareTick() {
    if (this.isClickLocked || !this.isOpen) { this._closeDeadline = null; return; }
    // Back on the trigger or content — the enter handlers own it now.
    if (this.trigger.matches(":hover") || this.contentWrapper.matches(":hover")) {
      this._closeDeadline = null;
      return;
    }
    if (this.isAimingAtMe()) {
      this._closeDeadline = null; // still heading in/back — reset the grace countdown
      this.hoverTimeout = setTimeout(() => this._aimAwareTick(), AIM_TOLERANCE);
      return;
    }
    const now = performance.now();
    if (this._closeDeadline == null) this._closeDeadline = now + AIM_CLOSE_GRACE;
    if (now >= this._closeDeadline) {
      this._closeDeadline = null;
      this.checkAndCloseIfUnused();
      return;
    }
    this.hoverTimeout = setTimeout(() => this._aimAwareTick(), AIM_TOLERANCE);
  }

  handleContentMouseEnter() {
    if (this.isClickLocked) return;
    clearTimeout(this.hoverTimeout);
  }

  handleContentMouseLeave() {
    if (this.isClickLocked) return;
    this.scheduleClose(150);
  }

  checkAndCloseIfUnused() {
    if (this.isClickLocked || !this.isOpen || !this.isFlyout) return;
    const overOwnTrigger = this.trigger.matches(":hover");
    const overOwnContent = this.contentWrapper.matches(":hover");
    const overStripeContainer = this.mode === "morph" && !!(morphShared.container && morphShared.container.matches(":hover"));
    if (!overOwnTrigger && !overOwnContent && !overStripeContainer && !this.hasOpenDescendant()) {
      this.close();
    }
  }

  onChildClosed() {
    if (this.isFlyout && !this.isClickLocked && this.isOpen) {
      this.scheduleClose(50);
    }
  }

  handleFocusOut(e) {
    if (!this.isOpen || this.mode === "stacked") return;
    setTimeout(() => {
      const active = document.activeElement;
      const insideSelf = this.dropdown.contains(active) || this.contentWrapper.contains(active);
      const insideAnyChild = this.childInstances.some((child) => child.dropdown.contains(active) || child.contentWrapper.contains(active));
      if (!insideSelf && !insideAnyChild) this.close();
    }, 0);
  }

  handleStackedKeydown(e) {
    if (this.mode !== "stacked" || !this.isOpen || document.activeElement !== this.trigger) return;
    if (e.key === "Tab" && !e.shiftKey) {
      const tabbables = getTabbableElements(this.contentWrapper);
      if (tabbables.length) {
        window.__stackedIsManagingFocus = true;
        e.preventDefault();
        tabbables[0].focus();
        setTimeout(() => { window.__stackedIsManagingFocus = false; }, 0);
      }
    }
  }

  handleStackedFocusIn() {
    if (this.mode === "stacked") this.stackedContentHasFocus = true;
  }

  handleStackedFocusOut() {
    if (this.mode !== "stacked") return;
    setTimeout(() => {
      const active = document.activeElement;
      const stillInTree = this.dropdown.contains(active) || this.contentWrapper.contains(active) || 
                          this.childInstances.some(c => c.dropdown.contains(active) || c.contentWrapper.contains(active));
      const anyChildOpen = this.childInstances.some(c => c.isOpen);
      if (!stillInTree && this.stackedContentHasFocus && !anyChildOpen) {
        this.stackedContentHasFocus = false;
        this.close({ cascade: false });
        this.trigger.focus();
      }
    }, 0);
  }

  handleBackButtonClick(e) {
    e.preventDefault();
    e.stopPropagation();
    this.close({ cascade: false });
    this.trigger.focus();
  }

  // --- Hierarchy & Positioning Logic ---

  addChild(child) {
    if (!this.childInstances.includes(child)) this.childInstances.push(child);
  }

  closeSiblings() {
    allDropdownInstances.forEach((other) => {
      if (other === this || this.isAncestorOf(other) || other.isAncestorOf(this)) return;
      if (other.parentInstance === this.parentInstance && other.isOpen) other.close({ cascade: true });
    });
  }

  closeChildren() {
    this.childInstances.forEach((child) => child.isOpen && child.close({ cascade: true }));
  }

  openAncestors() {
    let current = this.parentInstance;
    while (current) {
      if (current.isFlyout && !current.isOpen) current.open({ cascade: false });
      current = current.parentInstance;
    }
  }

  hasOpenDescendant() {
    return this.childInstances.some((child) => child.isOpen || child.hasOpenDescendant());
  }

  isAncestorOf(other) {
    let current = other.parentInstance;
    while (current) {
      if (current === this) return true;
      current = current.parentInstance;
    }
    return false;
  }

  resetPositioning() {
    const s = this.contentWrapper.style;
    s.insetInlineStart = "";
    s.insetInlineEnd = "";
    s.insetBlockStart = "";
    s.insetBlockEnd = "";
    s.maxInlineSize = "";
    s.inlineSize = "";
    this.contentWrapper.classList.remove("position-right", "position-left", "position-top", "position-bottom", "position-center");
    this.dropdown.classList.remove("width-match");
  }

  updatePosition() {
    if (this.mode !== "dropdown" || !this.config.widthMatch || this.level !== 0) return;
    
    const target = document.querySelector(this.config.widthMatch);
    if (!target) return;
    
    const isRTL = getIsRTL();
    const targetRect = target.getBoundingClientRect();
    const dropdownRect = this.dropdown.getBoundingClientRect();
    
    // logical inline-start offset (direction-aware)
    const offsetInlineStart = isRTL 
      ? dropdownRect.right - targetRect.right 
      : targetRect.left - dropdownRect.left;
    
    this.contentWrapper.style.inlineSize = `${targetRect.width}px`;
    this.contentWrapper.style.insetInlineStart = `${offsetInlineStart}px`;
    this.dropdown.classList.add("width-match");
  }

  updateAccordionHeight() {
    if (this.mode !== "accordion" || !this.isOpen) return;
    if (this.contentWrapper.style.maxHeight !== "none") {
      this.contentWrapper.style.maxHeight = `${this.contentWrapper.scrollHeight}px`;
    }
    if (this.parentInstance) this.parentInstance.updateAccordionHeight();
  }

  detectCollision(forceCheck = false) {
    if (this.mode !== "dropdown") return;
    if (!this.isOpen && !forceCheck) return;

    const cw = this.contentWrapper;
    const triggerRect = this.trigger.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const padding = DROPDOWN_VIEWPORT_PADDING;
    const isRTL = getIsRTL();

    const posClasses = ["position-right", "position-left", "position-top", "position-bottom", "position-center"];
    cw.classList.remove(...posClasses);
    this.dropdown.classList.remove(...posClasses);

    const addClass = (cls) => {
      cw.classList.add(cls);
      this.dropdown.classList.add(cls);
    };

    const rect = cw.getBoundingClientRect();

    if (this.level === 0) {
      if (!this.config.widthMatch) {
        const overflowInlineEnd = isRTL 
          ? rect.left < padding 
          : rect.right > viewportWidth - scrollbarWidth - padding;
        const overflowInlineStart = isRTL 
          ? rect.right > viewportWidth - scrollbarWidth - padding 
          : rect.left < padding;

        if (overflowInlineEnd && !overflowInlineStart) {
          cw.style.insetInlineStart = "auto";
          cw.style.insetInlineEnd = "0";
          addClass("position-right");
        } else if (overflowInlineStart && !overflowInlineEnd) {
          cw.style.insetInlineStart = "0";
          cw.style.insetInlineEnd = "auto";
          addClass("position-left");
        } else if (overflowInlineEnd && overflowInlineStart) {
          const triggerCenter = triggerRect.left + triggerRect.width / 2;
          const leftPosition = triggerCenter - rect.width / 2;
          cw.style.insetInlineStart = `${leftPosition - triggerRect.left}px`;
          cw.style.insetInlineEnd = "auto";
          addClass("position-center");
        }
      } else {
        const overflowInlineEnd = isRTL ? rect.left < padding : rect.right > viewportWidth - scrollbarWidth - padding;
        const overflowInlineStart = isRTL ? rect.right > viewportWidth - scrollbarWidth - padding : rect.left < padding;
        
        const targetElement = document.querySelector(this.config.widthMatch);
        const targetRect = targetElement?.getBoundingClientRect();
        const isFullWidthTarget = targetRect && targetRect.width >= viewportWidth - padding * 2;
        
        if (!isFullWidthTarget && (overflowInlineEnd || overflowInlineStart)) {
          cw.style.maxInlineSize = `calc(100vw - ${padding * 2}px)`;
        } else {
          cw.style.maxInlineSize = "";
        }
      }
    } else {
      // Nested submenus
      const overflowInlineEnd = isRTL ? rect.left < padding : rect.right > viewportWidth - scrollbarWidth - padding;
      const spaceOnPhysicalLeft = triggerRect.left;
      const spaceOnPhysicalRight = viewportWidth - triggerRect.right;
      const hasMoreSpaceOnInlineStart = isRTL ? spaceOnPhysicalRight > spaceOnPhysicalLeft : spaceOnPhysicalLeft > spaceOnPhysicalRight;

      if (overflowInlineEnd && hasMoreSpaceOnInlineStart) {
        addClass("position-left");
      } else {
        addClass("position-right");
      }
    }

    // Vertical
    const dropdownRect = cw.getBoundingClientRect();
    const overflowBottom = dropdownRect.bottom > viewportHeight - padding;
    const spaceAbove = triggerRect.top;
    const spaceBelow = viewportHeight - triggerRect.bottom;

    if (this.level === 0) {
      if (overflowBottom && spaceAbove > spaceBelow && spaceAbove > dropdownRect.height) {
        cw.style.insetBlockStart = "auto";
        cw.style.insetBlockEnd = "100%";
        cw.style.marginBlockStart = "0";
        addClass("position-top");
      } else if (overflowBottom) {
        addClass("position-bottom");
      } else {
        addClass("position-bottom");
      }
    } else {
      const overflowTop = dropdownRect.top < padding;
      if (overflowBottom && !overflowTop) {
        cw.style.insetBlockStart = "auto";
        cw.style.insetBlockEnd = "0";
        addClass("position-top");
      } else if (overflowBottom && overflowTop) {
        cw.style.insetBlockStart = "0";
        addClass("position-bottom");
      } else {
        cw.style.insetBlockStart = "0";
        cw.style.insetBlockEnd = "auto";
        addClass("position-bottom");
      }
    }
  }

  dispatchDropdownEvent(type, extra = {}) {
    const event = new CustomEvent(`menuDropdown:${type}`, {
      bubbles: true,
      detail: { instanceId: this.id, mode: this.mode, level: this.level, ...extra },
    });
    this.dropdown.dispatchEvent(event);
  }

  // Position a closed dropdown by measuring it invisibly, then restoring it. Used on load/resize.
  repositionForMeasurement() {
    if (this.mode !== "dropdown") return;
    
    const cw = this.contentWrapper;
    
    const originalVisibility = cw.style.visibility;
    const originalOpacity = cw.style.opacity;
    const originalPointerEvents = cw.style.pointerEvents;
    const originalPosition = cw.style.position;
    
    // measure while invisible to the user
    cw.style.visibility = "hidden";
    cw.style.opacity = "0";
    cw.style.pointerEvents = "none";
    
    if (!originalPosition || originalPosition === "static") {
      cw.style.position = "absolute";
    }
    
    // force display if CSS hid it
    const computedDisplay = getComputedStyle(cw).display;
    const originalDisplay = cw.style.display;
    if (computedDisplay === "none") {
      cw.style.display = "block";
    }
    
    this.detectCollision(true);

    cw.style.visibility = originalVisibility;
    cw.style.opacity = originalOpacity;
    cw.style.pointerEvents = originalPointerEvents;
    cw.style.position = originalPosition;
    cw.style.display = originalDisplay;
  }
}

// --- Global Handlers ---

// Reposition all dropdown-mode dropdowns to prevent viewport overflow. Called on load and resize.
function repositionAllDropdowns() {
  allDropdownInstances.forEach((inst) => {
    if (inst.mode === "dropdown") {
      if (inst.isOpen) {
        inst.updatePosition();
        inst.detectCollision();
      } else {
        inst.repositionForMeasurement();
      }
    } else if (inst.mode === "morph" && inst.isOpen) {
      inst.refreshMorphGeometry();
    } else if (inst.mode === "accordion" && inst.isOpen) {
      inst.updateAccordionHeight();
    }
  });
}

window.repositionAllDropdowns = repositionAllDropdowns;

if (!window._dropdownGlobalHandlersSetup) {
  window._dropdownGlobalHandlersSetup = true;
  document.addEventListener("click", (e) => {
    allDropdownInstances.filter(i => i.isOpen).forEach(i => {
      if (i.isFlyout && !i.dropdown.contains(e.target) && !i.contentWrapper.contains(e.target)) i.close({ cascade: true });
    });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const top = allDropdownInstances
      .filter(i => i.isOpen && i.mode !== "accordion")
      .sort((a, b) => b.level - a.level)[0];
    if (top) { 
      top.close({ cascade: false }); 
      top.trigger.focus(); 
      e.preventDefault(); 
    }
  });
  // Any scroll (capture catches inner scrollers too) moves the menu's rects, so drop the aim cache.
  document.addEventListener("scroll", () => RectCache.invalidate(), { passive: true, capture: true });
  window.addEventListener("resize", () => {
    RectCache.invalidate();
    clearTimeout(window._dropdownResizeTimeout);
    window._dropdownResizeTimeout = setTimeout(() => {
      repositionAllDropdowns();
    }, 150);
  });
}

// --- Initialization ---
const dropdownElements = document.querySelectorAll('[data-menu-element="dropdown"]');
const instanceMap = new Map();

dropdownElements.forEach((el, i) => {
  const inst = new Dropdown(el, i);
  if (inst.trigger) instanceMap.set(el, inst);
});

// Wiring
dropdownElements.forEach((el) => {
  const inst = instanceMap.get(el);
  if (!inst) return;
  const parentEl = el.parentElement.closest('[data-menu-element="dropdown"]');
  if (parentEl) {
    const parentInst = instanceMap.get(parentEl);
    if (parentInst) {
      inst.parentInstance = parentInst;
      parentInst.addChild(inst);
      inst.level = parentInst.level + 1;
    }
  }
});

// Final labels & Init
allDropdownInstances.forEach((inst) => {
  const label = inst.dropdown.querySelector(':scope > [data-menu-element="dropdown-content"] > [data-menu-element="back-button"] [data-menu-element="back-button-label"]');
  if (label && inst.parentInstance) {
    const pLabel = inst.parentInstance.trigger.querySelector('[data-menu-element="dropdown-label"]');
    if (pLabel) {
      label.textContent = pLabel.textContent;
      inst.backButton.setAttribute("aria-label", `Back to ${pLabel.textContent} Menu`);
    } else if (window.console) {
      console.warn('⚠️ [Dropdown] Parent dropdown label [data-menu-element="dropdown-label"] not found for back button update:', inst.parentInstance.dropdown);
    }
  }
  inst.init();
});

// Reposition on load, then again shortly after to catch late layout shifts (fonts, images).
repositionAllDropdowns();
setTimeout(() => {
  repositionAllDropdowns();
}, 100);
