// ============================================
// Toggle Component (Multi-Toggle Sync Edition)
// ============================================
//
// Wires up buttons with class "toggle" to enable/disable a target element,
// manage focus, ESC handling, scroll freeze, nested dropdown closing,
// and supports optional toggle labels (alternate mode) with
// accessible ARIA-friendly width handling.
//
// NOW SUPPORTS: Multiple toggles targeting the same element with synced states
// NOW SUPPORTS: data-target-is-modal="true" to add role="dialog" and aria-modal="true"
//
// Adds a global API:
//
//   window.allToggleInstances : ToggleInstance[]
//   window.Toggles : {
//     getAll(): ToggleInstance[],
//     findById(id: string): ToggleInstance | null,
//     findByTarget(targetId: string): ToggleInstance[],
//   }
//
// ============================================

(function() {
    "use strict";

    // --------------------------------------------
    // GLOBAL STATE & SHARED HELPERS
    // --------------------------------------------
    const allToggleInstances = [];
    const toggleStates = new Map(); // Map<buttonId, boolean>
    const targetToTogglesMap = new Map(); // Map<targetId, Toggle[]>

    let scrollFreezeCount = 0;
    let toggleIdCounter = 0;

    /**
     * Toggles the scroll-locked class and overflow styles on the body.
     * Uses a counter to handle multiple overlapping scroll-frozen elements.
     */
    function setScrollFreeze(freeze) {
        if (freeze) {
            scrollFreezeCount++;
        } else {
            scrollFreezeCount = Math.max(0, scrollFreezeCount - 1);
        }

        if (scrollFreezeCount > 0) {
            document.body.classList.add("scroll-locked");
            document.body.style.overflow = "hidden";
            document.body.style.overscrollBehavior = "none";
        } else {
            document.body.classList.remove("scroll-locked");
            document.body.style.overflow = "";
            document.body.style.overscrollBehavior = "";
        }
    }

    function isElementFocusable(element) {
        if (!element) return false;
        const styles = window.getComputedStyle(element);
        return (
            styles.visibility !== "hidden" &&
            styles.display !== "none" &&
            element.offsetParent !== null
        );
    }

    function getFocusableElements(container) {
        return Array.from(
            container.querySelectorAll(
                'a[href], button:not([disabled]), input:not([disabled]), ' +
                'select:not([disabled]), textarea:not([disabled]), ' +
                '[tabindex]:not([tabindex="-1"])'
            )
        ).filter(isElementFocusable);
    }

    function closeDropdownsInContainer(container) {
        if (!container) return;
        const registry = Array.isArray(window.allDropdownInstances)
            ? window.allDropdownInstances
            : null;
        if (!registry) return;

        registry.forEach((instance) => {
            const dropdownEl = instance.dropdown;
            if (!dropdownEl || !container.contains(dropdownEl)) return;

            if (typeof instance.isOpen === "function" && !instance.isOpen()) return;

            if (typeof instance.close === "function") {
                instance.close(true);
            } else {
                dropdownEl.classList.remove("is-open", "open", "active");
                if (instance.trigger) {
                    instance.trigger.setAttribute("aria-expanded", "false");
                    instance.trigger.classList.remove("is-open", "open", "active");
                }
            }
        });
    }

    // --------------------------------------------
    // TOGGLE CLASS
    // --------------------------------------------
    class Toggle {
        constructor(button) {
            this.button = button;
            this.id = button.id || `toggle-${++toggleIdCounter}`;
            if (!button.id) this.button.id = this.id;

            // Configuration extraction
            const ds = button.dataset;
            this.config = {
                targetId: ds.targetElement || null,
                targetToggledClass: ds.targetToggledClass || null,
                freezeScroll: ds.freezeScroll === "true",
                labelMode: (ds.labelMode || "single").toLowerCase(),
                nextFocusId: ds.nextFocusItem || null,
                targetIsModal: ds.targetIsModal === "true",
            };

            this.target = this.config.targetId ? document.getElementById(this.config.targetId) : null;
            
            // Label mode initialization (sync with original behavior)
            if (this.config.labelMode === "alternate") {
                this._initLabels();
            }
            
            // Initialization
            this._initAria();
            this._initTarget();
            this._bindEvents();

            // Registry
            allToggleInstances.push(this);
            if (this.config.targetId) {
                if (!targetToTogglesMap.has(this.config.targetId)) {
                    targetToTogglesMap.set(this.config.targetId, []);
                }
                targetToTogglesMap.get(this.config.targetId).push(this);
            }

            // Internal handlers
            this._escapeHandler = this._handleEscape.bind(this);
            this._tabHandler = this._handleTab.bind(this);
            this._outsideClickHandler = this._handleOutsideClick.bind(this);
            this._anchorClickHandler = this._handleAnchorClick.bind(this);
        }

        get isEnabled() {
            return !!toggleStates.get(this.id);
        }

        set isEnabled(value) {
            this.setEnabled(value);
        }

        _initAria() {
            if (!this.button.hasAttribute("aria-pressed")) {
                this.button.setAttribute("aria-pressed", "false");
            }
        }

        _initLabels() {
            const ds = this.button.dataset;
            let labelOff = ds.labelOff || "";
            let labelOn = ds.labelOn || "";
            const labelWrapper = this.button.querySelector(".toggle__label");

            if (labelWrapper) {
                const offTextEl = labelWrapper.querySelector(".label-off");
                const onTextEl = labelWrapper.querySelector(".label-on");
                const offTextFromDom = offTextEl?.textContent?.trim();
                const onTextFromDom = onTextEl?.textContent?.trim();

                if (!labelOff && offTextFromDom) {
                    ds.labelOff = offTextFromDom;
                }
                if (!labelOn && onTextFromDom) {
                    ds.labelOn = onTextFromDom;
                }
            }
        }

        _initTarget() {
            if (this.config.targetIsModal && this.target) {
                this.target.setAttribute("role", "dialog");
                this.target.setAttribute("aria-modal", "true");
            }
        }

        _bindEvents() {
            this.button.addEventListener("click", () => this.toggle());
        }

        setEnabled(nextOpen) {
            nextOpen = !!nextOpen;
            if (this.isEnabled === nextOpen) return;

            if (!this.target) {
                if (this.config.targetId) {
                    this.target = document.getElementById(this.config.targetId);
                }
                if (!this.target) {
                    console.warn(`⚠️ Target element #${this.config.targetId} not found.`);
                    return;
                }
            }

            if (!this.config.targetToggledClass) {
                console.warn("⚠️ Toggle button missing data-target-toggled-class:", this.button);
                return;
            }

            // Update state
            toggleStates.set(this.id, nextOpen);
            
            // UI Updates
            this.button.classList.toggle("active", nextOpen);
            this.target.classList.toggle(this.config.targetToggledClass, nextOpen);
            this.button.setAttribute("aria-pressed", String(nextOpen));

            if (this.config.labelMode === "alternate") {
                this.updateLabelWidth();
            }

            if (this.config.freezeScroll) {
                setScrollFreeze(nextOpen);
            }

            if (nextOpen) {
                this._onEnable();
            } else {
                this._onDisable();
            }

            this._dispatchEvents(nextOpen);
            this._syncSiblings(nextOpen);
        }

        enable() { this.setEnabled(true); }
        disable() { this.setEnabled(false); }
        toggle() { this.setEnabled(!this.isEnabled); }

        _onEnable() {
            this.target._lastOpener = this.button;
            document.addEventListener("keydown", this._escapeHandler);
            document.addEventListener("keydown", this._tabHandler);
            document.addEventListener("mousedown", this._outsideClickHandler);
            document.addEventListener("touchstart", this._outsideClickHandler);
            this.target.addEventListener("click", this._anchorClickHandler);

            this._handleFocus();
        }

        _onDisable() {
            closeDropdownsInContainer(this.target);
            this._cleanupHandlers();

            if (this.target._lastOpener && document.body.contains(this.target._lastOpener)) {
                this.target._lastOpener.focus();
                this.target._lastOpener = null;
            }
        }

        _cleanupHandlers() {
            document.removeEventListener("keydown", this._escapeHandler);
            document.removeEventListener("keydown", this._tabHandler);
            document.removeEventListener("mousedown", this._outsideClickHandler);
            document.removeEventListener("touchstart", this._outsideClickHandler);
            if (this.target) {
                this.target.removeEventListener("click", this._anchorClickHandler);
            }
        }

        _handleEscape(event) {
            if (event.key === "Escape" && !event.defaultPrevented) {
                this.disable();
            }
        }

        _handleOutsideClick(event) {
            if (!this.target || !this.config.targetToggledClass) return;
            if (this.target.contains(event.target) || this.button.contains(event.target)) return;
            this.disable();
        }

        _handleAnchorClick(event) {
            const link = event.target.closest("a[href]");
            if (!link) return;

            const href = link.getAttribute("href") || "";
            const isHashLink = href.startsWith("#") || 
                             href.startsWith(window.location.pathname + "#") || 
                             href === "" || href === "#";

            if (isHashLink) {
                this.disable();
            }
        }

        _handleTab(event) {
            if (!this.isEnabled) return;
            if (event.key !== "Tab" || window.__stackedIsManagingFocus) return;

            const focusableItems = getFocusableElements(this.target);
            if (focusableItems.length === 0) {
                event.preventDefault();
                return;
            }

            const firstItem = focusableItems[0];
            const lastItem = focusableItems[focusableItems.length - 1];
            const hasInternalToggle = focusableItems.some(el => el.classList.contains("toggle"));

            if (event.shiftKey) {
                if (document.activeElement === firstItem) {
                    event.preventDefault();
                    (hasInternalToggle ? lastItem : this.button).focus();
                } else if (document.activeElement === this.button && !hasInternalToggle) {
                    event.preventDefault();
                    lastItem.focus();
                }
            } else {
                if (document.activeElement === lastItem) {
                    event.preventDefault();
                    (hasInternalToggle ? firstItem : this.button).focus();
                } else if (document.activeElement === this.button && !hasInternalToggle) {
                    event.preventDefault();
                    firstItem.focus();
                }
            }
        }

        _handleFocus() {
            const nextFocusId = this.config.nextFocusId;
            if (nextFocusId === "self") {
                this.button.focus();
            } else if (nextFocusId) {
                this._moveFocusToElement(nextFocusId);
            } else {
                this.button.focus();
            }
        }

        _moveFocusToElement(elementId) {
            const attemptFocus = (isRetry = false) => {
                if (window.__stackedIsManagingFocus) return;
                const target = document.getElementById(elementId);
                if (target && isElementFocusable(target)) {
                    target.focus();
                    if (document.activeElement === target) return;
                }
                if (!isRetry) {
                    setTimeout(() => attemptFocus(true), 50);
                } else {
                    this.button.focus();
                }
            };
            requestAnimationFrame(() => attemptFocus(false));
        }

        _dispatchEvents(isEnabled) {
            const detail = { id: this.id, isEnabled };
            const events = [isEnabled ? "toggle:enable" : "toggle:disable", "toggle:change"];
            events.forEach(name => {
                this.target.dispatchEvent(new CustomEvent(name, {
                    bubbles: true,
                    cancelable: false,
                    detail
                }));
            });
        }

        _syncSiblings(nextOpen) {
            const siblings = targetToTogglesMap.get(this.config.targetId) || [];
            siblings.forEach(sibling => {
                if (sibling === this) return;
                toggleStates.set(sibling.id, nextOpen);
                sibling.button.classList.toggle("active", nextOpen);
                sibling.button.setAttribute("aria-pressed", String(nextOpen));
                if (sibling.config.labelMode === "alternate") {
                    sibling.updateLabelWidth();
                }
            });
        }

        updateLabelWidth() {
            const labelWrapper = this.button.querySelector(".toggle__label");
            if (!labelWrapper) return;

            const labelOn = labelWrapper.querySelector(".label-on");
            const labelOff = labelWrapper.querySelector(".label-off");
            
            labelWrapper.style.removeProperty("inline-size");

            const currentLabel = this.isEnabled ? labelOn : labelOff;
            if (!currentLabel) return;

            const width = currentLabel.offsetWidth;
            if (width > 0) {
                labelWrapper.style.setProperty("inline-size", width + "px");
            }
        }

        // Event proxy methods
        on(eventName, handler) {
            if (this.target) this.target.addEventListener(eventName, handler);
        }
        off(eventName, handler) {
            if (this.target) this.target.removeEventListener(eventName, handler);
        }

        getConfig() {
            return { ...this.config };
        }
    }

    // --------------------------------------------
    // INITIALIZATION & GLOBAL API
    // --------------------------------------------
    const toggleButtons = document.querySelectorAll("button.toggle");
    if (toggleButtons.length === 0) {
        console.warn("⚠️ No toggle buttons found on this page.");
    }

    toggleButtons.forEach(btn => new Toggle(btn));

    // Recalculate label widths on resize
    let resizeRafId = null;
    window.addEventListener("resize", () => {
        if (resizeRafId !== null) return;
        resizeRafId = requestAnimationFrame(() => {
            resizeRafId = null;
            allToggleInstances.forEach(inst => {
                if (inst.config.labelMode === "alternate") inst.updateLabelWidth();
            });
        });
    });

    // Public API
    window.allToggleInstances = allToggleInstances;
    window.Toggles = {
        getAll() { return allToggleInstances; },
        findById(id) { return allToggleInstances.find(i => i.id === id) || null; },
        findByTarget(targetId) { return targetToTogglesMap.get(targetId) || []; }
    };

})();
