// Move the outer field lines a little farther than the inner ones. The portrait stays still.
(() => {
  const portrait = document.querySelector(".field-portrait");
  if (!portrait) return;
  const motion = matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)");
  const orbits = portrait.querySelectorAll(".field-orbit");
  let frame;

  function followPointer(event) {
    if (!motion.matches) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const rect = portrait.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      portrait.style.setProperty("--tilt", 7 + 17 * x - 5 * y + "deg");
      orbits.forEach((orbit, index) => {
        const depth = (index + 1) / orbits.length;
        orbit.style.setProperty("--offset", `translate(${24 * x * depth}px, ${20 * y * depth}px)`);
      });
    });
  }

  function resetField() {
    cancelAnimationFrame(frame);
    portrait.style.removeProperty("--tilt");
    orbits.forEach((orbit) => orbit.style.removeProperty("--offset"));
  }
  portrait.addEventListener("pointermove", followPointer);
  portrait.addEventListener("pointerleave", resetField);
  motion.addEventListener("change", resetField);
})();
