// Only animate the portrait and demonstrations that are in view.
(() => {
  const portrait = document.querySelector(".field-portrait");
  if (!portrait) return;
  const field = magneticPortrait(portrait);
  const clips = [...document.querySelectorAll(".home-project .scene-clip")];
  const visible = new Set();

  function shouldRun(element) {
    return document.documentElement.classList.contains("field-playing") && visible.has(element);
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
    targets.forEach(update);
  }
  document.addEventListener("field-motion-change", updateAll);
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

  function magneticPortrait(portrait) {
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    // Work in the plane of a bar magnet, N above S. Its return path is behind the photo.
    const tilt = -0.42;
    const cos = Math.cos(tilt),
      sin = Math.sin(tilt);
    const pointer = { x: 0, y: 0, strength: 0 };
    let x = 0,
      y = 0,
      influence = 0,
      time = 0,
      animation,
      previous,
      narrow,
      ink,
      paper,
      pole,
      lines;
    let momentX = 0,
      momentY = 0;
    const core = 38;

    // The 2D external field of a pair of opposite line poles is proportional to
    // rN / |rN|² - rS / |rS|². Add a soft dipole aligned with the local field
    // at the cursor. The finite core keeps the field continuous across its center.
    function field(u, v) {
      const k = (pole * pole) / Math.max(1, (u * u + (v + pole) ** 2) * (u * u + (v - pole) ** 2));
      let bx = -2 * u * v * k;
      let by = (u * u - v * v + pole * pole) * k;
      if (influence) {
        const dx = u - x,
          dy = v - y;
        const r2 = dx * dx + dy * dy;
        const projection = 2 * (dx * momentX + dy * momentY);
        const scale = (influence * core ** 2) / (r2 + core ** 2) ** 2;
        bx += scale * (dx * projection + (core * core - r2) * momentX);
        by += scale * (dy * projection + (core * core - r2) * momentY);
      }
      const length = Math.sqrt(bx * bx + by * by) || 1;
      return { x: bx / length, y: by / length };
    }

    // Launch rays at angles giving even spacing across the equator in the
    // unperturbed field. Trace the combined field with midpoint integration.
    function trace(span, side) {
      const step = 2.5;
      const angle = 2 * Math.atan(span / pole);
      let u = side * step * Math.sin(angle),
        v = -pole + step * Math.cos(angle);
      const path = new Path2D(),
        samples = [{ x: 0, y: -pole }];
      path.moveTo(0, -pole);
      while (samples.length < 360 && u * u + (v - pole) ** 2 > step ** 2) {
        samples.push({ x: u, y: v });
        path.lineTo(u, v);
        const a = field(u, v);
        const b = field(u + (a.x * step) / 2, v + (a.y * step) / 2);
        u += step * b.x;
        v += step * b.y;
      }
      path.lineTo(0, pole);
      samples.push({ x: 0, y: pole });
      return { path, samples };
    }

    function rebuild() {
      // Couple the cursor magnet to the background field, limiting its
      // strength near either pole so lines still return to S.
      const ax = -2 * x * y,
        ay = x * x - y * y + pole * pole;
      const magnitude = Math.max(1, Math.hypot(ax, ay));
      // Taper the probe at the photo and canvas edges to keep each arc in view.
      const radius = Math.hypot(x, y);
      const inset = Math.min(250 - Math.abs(x * cos - y * sin), 202 - Math.abs(y * cos + x * sin));
      const nearestPole = Math.hypot(x, Math.abs(y) - pole);
      const fade = Math.max(0, Math.min(1, inset / 72, nearestPole / 130, 0.085 + Math.max(0, radius - pole - 5) / 45));
      const gain = (fade * Math.min(1.28, (2.7 * pole * pole) / magnitude)) / magnitude;
      momentX = ax * gain;
      momentY = ay * gain;
      lines = [];
      const last = narrow ? 5 : 9;
      for (const side of [-1, 1]) {
        for (let i = 0; i <= last; i++) {
          const f = i / last;
          const span = (narrow ? 155 : 137) * (1 - f) + 224 * f;
          lines.push({ ...trace(span, side), side, i, f });
        }
      }
    }

    function circle(u, v, r, alpha, color = ink) {
      ctx.fillStyle = color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(u, v, r, 0, 2 * Math.PI);
      ctx.fill();
    }
    // Fade each pulse as the line slips behind the edge of the portrait.
    function pulse(samples, phase) {
      const end = phase * (samples.length - 1);
      const i = Math.floor(end),
        frac = end - i;
      const a = samples[i],
        b = samples[i + 1];
      const u = a.x + (b.x - a.x) * frac,
        v = a.y + (b.y - a.y) * frac;
      const fade = Math.max(0, Math.min(1, (Math.hypot(u, v) - (narrow ? 144 : 127)) / 13));
      const size = narrow ? 1.55 : 1;
      let px = u,
        py = v;
      for (let j = 0; j < Math.min(25, i); j += 2) {
        const q = samples[i - j];
        ctx.globalAlpha = fade * (1 - j / 25) * 0.9;
        ctx.lineWidth = (2.9 - j * 0.075) * size;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
        px = q.x;
        py = q.y;
      }
      circle(u, v, 10 * size, fade * 0.085);
      circle(u, v, 6.25 * size, fade * 0.14);
      circle(u, v, 3.4 * size, fade);
      circle(u, v, 1.2 * size, fade * 0.88, paper);
    }
    function compassGrid() {
      const step = narrow ? 31 : 20;
      for (let u = -220; u <= 220; u += step) {
        for (let v = -180; v <= 180; v += step) {
          const r = (u / 251) ** 2 + (v / 208) ** 2;
          if (r > 1 || u * u + v * v < 129 ** 2) continue;
          const dir = field(u * cos + v * sin, v * cos - u * sin);
          const dx = (dir.x * cos - dir.y * sin) * 3.7;
          const dy = (dir.y * cos + dir.x * sin) * 3.7;
          ctx.globalAlpha = 0.27 * (1 - r);
          ctx.lineWidth = narrow ? 1.6 : 1;
          ctx.beginPath();
          ctx.moveTo(u - dx, v - dy);
          ctx.lineTo(u + dx, v + dy);
          ctx.stroke();
        }
      }
    }

    function draw() {
      ctx.setTransform(canvas.width / 500, 0, 0, canvas.height / 404, canvas.width / 2, canvas.height / 2);
      ctx.clearRect(-250, -202, 500, 404);
      ctx.lineCap = ctx.lineJoin = "round";
      ctx.strokeStyle = ink;
      compassGrid();
      ctx.rotate(tilt);
      for (const { path, f } of lines) {
        ctx.lineWidth = narrow ? 2.4 : 1.2;
        ctx.globalAlpha = 0.6 - 0.39 * f;
        ctx.stroke(path);
      }
      for (const { samples, i, side } of lines) {
        if (narrow ? i === 2 || i === 4 : i === 2 || i === 5 || i === 8) {
          pulse(samples, (time / (4.8 + i * 0.15) + i * 0.123 + (side < 0 ? 0.05 : 0.26)) % 1);
        }
      }
      ctx.globalAlpha = 1;
    }
    function refresh() {
      const width = portrait.clientWidth;
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      narrow = width < 270;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round((width * scale * 404) / 500);
      ink = getComputedStyle(portrait).color;
      paper = getComputedStyle(portrait).getPropertyValue("--global-bg-color").trim();
      // Place both poles just inside the photo, so the arcs emerge from behind it.
      pole = narrow ? 127 : 108;
      rebuild();
      draw();
    }
    function frame(now) {
      animation = requestAnimationFrame(frame);
      const elapsed = Math.min(now - previous, 65);
      if (elapsed < 1000 / 35) return;
      previous = now;
      time += elapsed * 0.001;
      if (influence !== pointer.strength || (influence && Math.abs(x - pointer.x) + Math.abs(y - pointer.y) > 0.2)) {
        const ease = 1 - Math.exp(-elapsed / 90);
        x += ease * (pointer.x - x);
        y += ease * (pointer.y - y);
        influence += ease * (pointer.strength - influence);
        if (Math.abs(pointer.strength - influence) < 0.002) influence = pointer.strength;
        rebuild();
      }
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
      const u = ((e.clientX - box.left) * 500) / box.width - 250;
      const v = ((e.clientY - box.top) * 404) / box.height - 202;
      pointer.x = u * cos + v * sin;
      pointer.y = v * cos - u * sin;
      if (!influence) {
        x = pointer.x;
        y = pointer.y;
      }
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
