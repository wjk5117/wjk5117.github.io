// A progressive enhancement for the Hall switch illustration. Until both
// images are ready the SVG still responds to the range, press and keyboard.
(() => {
  "use strict";
  const plate = document.querySelector(".key-plate");
  if (!plate) return;
  const slider = document.querySelector(".switch-travel");
  const fallback = document.querySelector(".switch-sketch");
  const poster = plate.querySelector("img");
  const ctx = plate.querySelector("canvas").getContext("2d");
  if (!ctx) return;
  const atlas = new Image();
  const cap = plate.querySelector(".key-cap-line");
  const magnet = plate.querySelector(".key-magnet-line");
  const capPin = plate.querySelector(".key-cap-pin");
  const magnetPin = plate.querySelector(".key-magnet-pin");
  const signal = plate.querySelector(".key-signal");
  let ready = false;
  let loading = false;
  let frame = null;
  let current = -1;
  const target = () => Math.round((slider.valueAsNumber * 15) / 100);
  const motion = () => document.documentElement.classList.contains("field-playing");

  function pose(index) {
    if (!ready || index === current) return;
    current = index;
    // Each square contains the moving crop of the 1008 × 672 render.
    const size = ctx.canvas.width;
    ctx.drawImage(atlas, (index % 4) * size, Math.floor(index / 4) * size, size, size, 0, 0, size, size);
    const ratio = index / 15;
    const displacement = 97.4 * ratio;
    cap.setAttribute("d", "M492 " + (182 + displacement) + "H556L630 124H680");
    magnet.setAttribute("d", "M384 " + (338 + displacement) + "H427L610 321H680");
    capPin.setAttribute("cy", 182 + displacement);
    magnetPin.setAttribute("cy", 338 + displacement);
    signal.setAttribute("opacity", 0.13 + 0.87 * ratio * ratio);
  }
  async function load() {
    if (loading) return;
    loading = true;
    try {
      poster.loading = "eager";
      atlas.src = plate.dataset.atlas;
      await Promise.all([poster.decode(), atlas.decode()]);
      if (atlas.naturalWidth !== 2048 || atlas.naturalHeight !== 2048) return;
      ready = true;
      pose(target());
      fallback.setAttribute("hidden", "");
      plate.hidden = false;
    } catch {
      // Keep the vector illustration usable even if a request fails.
      loading = false;
    }
  }
  function show() {
    if (!ready) {
      load();
      return;
    }
    cancelAnimationFrame(frame);
    const from = current;
    const end = target();
    if (Math.abs(end - from) < 3 || !motion() || slider.matches(":active")) return pose(end);
    const start = performance.now();
    function draw(now) {
      const p = Math.max(0, Math.min(1, (now - start) / 124));
      pose(Math.round(from + (end - from) * p * p * (3 - 2 * p)));
      if (p < 1) frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
  }
  slider.addEventListener("input", show);
  document.addEventListener("field-motion-change", () => {
    cancelAnimationFrame(frame);
    pose(target());
  });
  if (!navigator.connection?.saveData) {
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          observer.disconnect();
          load();
        },
        { rootMargin: "360px 0px" }
      );
      observer.observe(plate.parentElement);
    } else load();
  }
})();
