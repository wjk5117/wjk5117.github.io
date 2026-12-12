// One motion preference covers both the portrait and the four silent demonstrations.
(() => {
  const portrait = document.querySelector(".field-portrait");
  if (!portrait) return;
  const toggle = portrait.querySelector(".field-toggle");
  const field = magneticPortrait(portrait);
  const clips = [...document.querySelectorAll(".home-project .scene-clip")];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const visible = new Set();

  function preferenceKey() {
    if (reduced.matches) return "field-motion-reduced";
    if (navigator.connection?.saveData) return "field-motion-data-saver";
    return "field-motion";
  }
  function prefersPlayback() {
    const key = preferenceKey();
    try {
      const choice = localStorage.getItem(key);
      if (choice !== null) return choice === "on";
    } catch {
      // Without storage, respect the device preference.
    }
    return key === "field-motion";
  }

  // A Play link starts this visit only, without overwriting the saved preference.
  const url = new URL(location.href);
  let enabled = prefersPlayback();
  if (url.searchParams.get("field") === "play") {
    enabled = true;
    url.searchParams.delete("field");
    try {
      history.replaceState(history.state, "", url);
    } catch {
      // A sandboxed preview may not allow editing its URL.
    }
  }

  function shouldRun(element) {
    return enabled && visible.has(element) && !document.hidden;
  }

  function update(element) {
    const run = shouldRun(element);
    if (element === portrait) {
      portrait.dataset.running = String(run);
      if (run) field?.start();
      else field?.stop();
      return;
    }
    if (!run) {
      element.pause();
      return;
    }
    if (!element.hasAttribute("src")) {
      element.muted = true;
      element.src = element.dataset.src;
    }
    if (element.paused) {
      element.play().catch(() => {
        // If the browser blocks playback, keep the original still and link.
        if (element.paused && shouldRun(element)) element.classList.remove("clip-ready");
      });
    }
  }

  for (const clip of clips) {
    clip.addEventListener("playing", () => {
      if (shouldRun(clip)) clip.classList.add("clip-ready");
      else clip.pause();
    });
    clip.addEventListener("error", () => clip.classList.remove("clip-ready"));
  }
  const targets = [portrait, ...clips];
  function updateAll() {
    toggle.hidden = false;
    toggle.setAttribute("aria-pressed", String(enabled));
    toggle.title = enabled ? "Pause homepage animations" : "Play homepage animations";
    targets.forEach(update);
  }
  toggle.addEventListener("click", () => {
    enabled = !enabled;
    updateAll();
    try {
      localStorage.setItem(preferenceKey(), enabled ? "on" : "off");
    } catch {
      // The button still works without local storage.
    }
  });
  let lastPreference = preferenceKey();
  function onPreferenceChange() {
    const key = preferenceKey();
    // Changes in network speed alone must not override a manual choice.
    if (lastPreference === key) return;
    lastPreference = key;
    enabled = prefersPlayback();
    updateAll();
  }
  reduced.addEventListener?.("change", onPreferenceChange);
  navigator.connection?.addEventListener?.("change", onPreferenceChange);
  document.addEventListener("visibilitychange", updateAll);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
        update(entry.target);
      }
    });
    targets.forEach((el) => observer.observe(el));
  } else {
    targets.forEach((el) => visible.add(el));
  }
  updateAll();

  // The compass needles follow a dipole field. The portrait masks the source.
  // The larger loops are contours of field strength, with an illustrative pointer response.
  function magneticPortrait(portrait) {
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    canvas.width = 500;
    canvas.height = 404;
    const tau = 2 * Math.PI;
    const { sin, cos } = Math;
    const samples = 160;
    // |B| is proportional to sqrt(1 + 3*cos(theta)^2) / r^3.
    const contour = Array.from({ length: samples }, (_, i) => {
      const theta = (i * tau) / samples;
      const r = (1 + 3 * cos(theta) ** 2) ** (1 / 6);
      return { x: r * cos(theta), y: r * sin(theta) };
    });
    const points = new Float32Array(2 * samples);
    const pointer = { x: 0, y: 0, strength: 0 };
    let x = 0,
      y = 0,
      influence = 0,
      time = 0,
      animation,
      previous,
      narrow,
      ink,
      glow;

    function dot(a, b, r, alpha) {
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(a, b, r, 0, tau);
      ctx.fill();
    }

    function compasses(angle) {
      const mx = cos(angle),
        my = sin(angle);
      const spacing = narrow ? 25 : 18;
      // Use the direction of 3 r̂ (m·r̂) − m at each compass.
      for (let px = -Math.floor(220 / spacing) * spacing; px <= 220; px += spacing) {
        for (let py = -Math.floor(180 / spacing) * spacing; py <= 180; py += spacing) {
          const distance = (px / 233) ** 2 + (py / 201) ** 2;
          if (distance > 1 || px * px + py * py < 128 * 128) continue;
          const projection = (3 * (px * mx + py * my)) / (px * px + py * py);
          const weight = (influence * 140) / (5600 + (px - x) ** 2 + (py - y) ** 2);
          const bx = px * projection - mx + (x - px) * weight;
          const by = py * projection - my + (y - py) * weight;
          const len = (narrow ? 5 : 3.7) / Math.max(0.4, Math.sqrt(bx * bx + by * by));
          ctx.lineWidth = narrow ? 1.9 : 1.05;
          ctx.globalAlpha = (1 - distance) * 0.42;
          ctx.beginPath();
          ctx.moveTo(px - bx * len, py - by * len);
          ctx.lineTo(px + bx * len, py + by * len);
          ctx.stroke();
        }
      }
    }

    function trace(phase) {
      const i = phase * samples;
      const start = Math.floor(i);
      const size = narrow ? 1.38 : 1;
      const steps = 12;
      let trail = new Path2D();
      // Fractional samples keep the moving tip smooth on high-DPI screens.
      let a, b;
      for (let j = steps; j >= 0; --j) {
        const p = ((start - j + samples) % samples) * 2;
        const q = (p + 2) % points.length;
        a = points[p] + (points[q] - points[p]) * (i - start);
        b = points[p + 1] + (points[q + 1] - points[p + 1]) * (i - start);
        if (j === steps) trail.moveTo(a, b);
        else {
          ctx.globalAlpha = (1 - j / steps) * 0.87;
          ctx.lineWidth = (3 - j * 0.15) * size;
          trail.lineTo(a, b);
          ctx.stroke(trail);
          trail = new Path2D();
          trail.moveTo(a, b);
        }
      }
      dot(a, b, 12 * size, 0.1);
      dot(a, b, 7.6 * size, 0.17);
      dot(a, b, 4.6 * size, 1);
      ctx.fillStyle = glow;
      dot(a, b, 1.7 * size, 1);
      ctx.fillStyle = ink;
    }

    function draw() {
      ctx.setTransform(canvas.width / 500, 0, 0, canvas.height / 404, canvas.width / 2, canvas.height / 2);
      ctx.clearRect(-250, -202, 500, 404);
      ctx.fillStyle = ctx.strokeStyle = ink;
      ctx.lineCap = "round";
      const a = -0.45 + 0.115 * sin(0.87 * time) + 0.052 * sin(1.43 * time) + influence * (x * 0.00038 + y * 0.00058);
      compasses(a);
      const count = narrow ? 9 : 12;
      const signals = [count - 1, count - 4, count - 7];
      for (let n = 0; n <= count; n++) {
        const f = n / count;
        const angle = a + 0.22 * (0.5 - f) + 0.043 * sin(time * 1.2 - f * 3);
        const ca = cos(angle),
          sa = sin(angle);
        const radius = 111 + f * 65 + 3.4 * sin(time * 1.05 - 3.7 * f);
        const path = new Path2D();
        for (let i = 0; i < samples; i++) {
          const u = contour[i].x,
            v = contour[i].y;
          const px = radius * (u * ca - v * sa);
          const py = radius * (u * sa + v * ca) * 0.94;
          const weight = influence * (0.5 + f * 0.5) * 0.41 * Math.exp(-((px - x) ** 2 + (py - y) ** 2) / 12800);
          const tx = px + weight * (x - px);
          const ty = py + weight * (y - py);
          points[2 * i] = tx;
          points[2 * i + 1] = ty;
          if (i === 0) path.moveTo(tx, ty);
          else path.lineTo(tx, ty);
        }
        path.closePath();
        ctx.globalAlpha = n === count ? 0.53 : 0.64 - 0.39 * f;
        ctx.lineWidth = narrow ? 2.25 : 1.22;
        if (n === count) ctx.setLineDash(narrow ? [4, 10] : [2.4, 7.2]);
        ctx.stroke(path);
        if (n === count) ctx.setLineDash([]);
        const index = signals.indexOf(n);
        if (index !== -1) trace(([0.44, 0.022, 0.75][index] + time / [10.8, 8.9, 7.2][index]) % 1);
      }
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = narrow ? 2 : 1.25;
      ctx.beginPath();
      for (const [u, v] of [
        [-196, -104],
        [200, 86],
        [-108, 161],
      ]) {
        ctx.moveTo(u - 6, v);
        ctx.lineTo(u + 6, v);
        ctx.moveTo(u, v - 6);
        ctx.lineTo(u, v + 6);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    function refresh() {
      const width = portrait.clientWidth;
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      narrow = width < 260;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round((width * scale * 404) / 500);
      ink = getComputedStyle(portrait).color;
      glow = document.documentElement.dataset.theme === "dark" ? "#0d453b" : "#edfff8";
      draw();
    }
    function frame(now) {
      animation = requestAnimationFrame(frame);
      const elapsed = Math.min(now - previous, 65);
      if (elapsed < 1000 / 35) return;
      previous = now;
      time += elapsed * 0.001;
      const ease = 1 - Math.exp(-elapsed / 155);
      x += ease * (pointer.x - x);
      y += ease * (pointer.y - y);
      influence += ease * (pointer.strength - influence);
      draw();
    }
    function stop() {
      cancelAnimationFrame(animation);
      animation = 0;
      pointer.strength = 0;
    }
    function start() {
      if (animation) return;
      previous = performance.now();
      animation = requestAnimationFrame(frame);
    }
    function follow(e) {
      if (!animation || e.target.closest("button")) return;
      const box = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - box.left) * 500) / box.width - 250;
      pointer.y = ((e.clientY - box.top) * 404) / box.height - 202;
      pointer.strength = 1;
    }
    function release() {
      pointer.strength = 0;
    }
    portrait.addEventListener("pointermove", follow);
    portrait.addEventListener("pointerdown", follow);
    portrait.addEventListener("pointerleave", release);
    portrait.addEventListener("pointercancel", release);
    portrait.addEventListener("pointerup", (e) => {
      if (e.pointerType !== "mouse") release();
    });
    portrait.querySelector("button").addEventListener("pointerenter", release);
    refresh();
    portrait.querySelector("svg").replaceWith(canvas);
    if ("ResizeObserver" in window) new ResizeObserver(refresh).observe(portrait);
    else window.addEventListener("resize", refresh);
    new MutationObserver(refresh).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return { start, stop };
  }
})();
