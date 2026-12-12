// Keep the photograph still. Pause the SVG away from the viewport or on request.
(() => {
  const portrait = document.querySelector(".field-portrait");
  if (!portrait) return;
  const toggle = portrait.querySelector(".field-toggle");
  const orbits = portrait.querySelectorAll(".field-orbit");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = matchMedia("(hover: hover)");
  let visible = false;
  let enabled = true;
  let frame;
  try {
    enabled = localStorage.getItem("field-motion") !== "off";
  } catch {
    // This page's controls also work without storage.
  }

  function resetField() {
    cancelAnimationFrame(frame);
    portrait.style.removeProperty("--tilt");
    orbits.forEach((orbit) => orbit.style.removeProperty("--offset"));
  }

  function updateMotion() {
    const allowed = enabled && !reduced.matches;
    const running = allowed && visible && !document.hidden;
    toggle.hidden = reduced.matches;
    toggle.setAttribute("aria-pressed", String(allowed));
    toggle.title = allowed ? "Pause field animation" : "Play field animation";
    portrait.dataset.running = String(running);
    if (!running) resetField();
  }

  function followPointer(event) {
    if (!pointer.matches || portrait.dataset.running !== "true" || toggle.contains(event.target)) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const rect = portrait.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      portrait.style.setProperty("--tilt", 17 * x - 5 * y + "deg");
      orbits.forEach((orbit, index) => {
        const depth = (index + 1) / orbits.length;
        orbit.style.setProperty("--offset", `translate(${24 * x * depth}px, ${20 * y * depth}px)`);
      });
    });
  }

  toggle.addEventListener("click", () => {
    enabled = !enabled;
    updateMotion();
    try {
      localStorage.setItem("field-motion", enabled ? "on" : "off");
    } catch {
      // The current choice still applies until the next visit.
    }
  });
  portrait.addEventListener("pointermove", followPointer);
  portrait.addEventListener("pointerleave", resetField);
  toggle.addEventListener("pointerenter", resetField);
  reduced.addEventListener("change", updateMotion);
  document.addEventListener("visibilitychange", updateMotion);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updateMotion();
    }).observe(portrait);
  } else {
    visible = true;
  }
  updateMotion();
})();
