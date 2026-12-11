(() => {
  const init = () => {
    const stage = document.querySelector(
      ".warehouse-change__stage"
    );

    if (!stage || stage.dataset.interactiveReady) return;

    stage.dataset.interactiveReady = "true";

    const handle = document.createElement("div");

    handle.className = "warehouse-change__handle";
    handle.tabIndex = 0;

    handle.setAttribute("role", "slider");
    handle.setAttribute(
      "aria-label",
      "Podział zdjęć magazynu"
    );
    handle.setAttribute("aria-orientation", "horizontal");
    handle.setAttribute("aria-valuemin", "0");
    handle.setAttribute("aria-valuemax", "100");

    stage.append(handle);

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    let current = 50;
    let target = 50;
    let frame = 0;
    let dragging = false;

    const clamp = value => {
      return Math.max(0, Math.min(100, value));
    };

    const render = value => {
      current = value;

      stage.style.setProperty("--split", `${value}%`);

      handle.setAttribute(
        "aria-valuenow",
        String(Math.round(value))
      );
    };

    const animate = () => {
      const next = current + (target - current) * 0.12;

      render(
        Math.abs(target - next) < 0.02
          ? target
          : next
      );

      frame = current !== target
        ? requestAnimationFrame(animate)
        : 0;
    };

    const setPosition = (value, immediate = false) => {
      target = clamp(value);

      if (immediate || reducedMotion.matches) {
        cancelAnimationFrame(frame);
        frame = 0;
        render(target);
      } else if (!frame) {
        frame = requestAnimationFrame(animate);
      }
    };

    const updateScroll = () => {
      if (dragging || reducedMotion.matches) return;

      const rect = stage.getBoundingClientRect();
      const viewport = window.innerHeight;

      const progress = Math.max(
        0,
        Math.min(
          1,
          (viewport * 0.7 - rect.top) / (viewport * 0.9)
        )
      );

      setPosition(100 - progress * 100);
    };

    const moveHandle = event => {
      const rect = stage.getBoundingClientRect();

      if (!rect.width) return;

      const position =
        ((event.clientX - rect.left) / rect.width) * 100;

      setPosition(position, true);
    };

    handle.addEventListener("pointerdown", event => {
      if (!event.isPrimary || event.button !== 0) return;

      event.preventDefault();

      dragging = true;

      handle.focus({ preventScroll: true });
      handle.setPointerCapture(event.pointerId);

      moveHandle(event);
    });

    handle.addEventListener("pointermove", event => {
      if (dragging) moveHandle(event);
    });

    const stopDragging = () => {
      dragging = false;
    };

    handle.addEventListener("pointerup", stopDragging);
    handle.addEventListener("pointercancel", stopDragging);
    handle.addEventListener(
      "lostpointercapture",
      stopDragging
    );

    handle.addEventListener("keydown", event => {
      let value;

      switch (event.key) {
        case "ArrowLeft":
        case "ArrowDown":
          value = current - 2;
          break;

        case "ArrowRight":
        case "ArrowUp":
          value = current + 2;
          break;

        case "Home":
          value = 0;
          break;

        case "End":
          value = 100;
          break;

        default:
          return;
      }

      event.preventDefault();
      setPosition(value, true);
    });

    window.addEventListener("scroll", updateScroll, {
      passive: true
    });

    window.addEventListener("resize", updateScroll);

    reducedMotion.addEventListener("change", () => {
      if (reducedMotion.matches) {
        setPosition(current, true);
      } else {
        updateScroll();
      }
    });

    render(50);
    updateScroll();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, {
      once: true
    });
  } else {
    init();
  }
})();
