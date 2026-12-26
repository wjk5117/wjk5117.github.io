// The portrait follows the shared motion setting and pauses off screen.
(() => {
  const portrait = document.querySelector(".field-portrait");
  if (!portrait) return;
  const field = portraitHalo(portrait);
  let visible = !("IntersectionObserver" in window);

  function update() {
    const run = visible && document.documentElement.classList.contains("field-playing") && !document.documentElement.classList.contains("plate-open");
    portrait.dataset.running = String(run);
    if (run) field?.start();
    else field?.stop();
  }

  document.addEventListener("field-motion-change", update);
  document.addEventListener("plate-change", update);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }).observe(portrait);
  }
  update();

  function portraitHalo(portrait) {
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const pointer = { x: 0, y: 0, strength: 0 };
    const turn = Math.PI * 2;
    let x = 0,
      y = 0,
      influence = 0,
      time = 0,
      animation,
      previous,
      narrow,
      dark,
      tint;

    // Project a twisted ribbon onto the portrait plane. Its depth controls
    // perspective, filament brightness and the radius of the travelling lights.
    function ribbon(angle, offset) {
      const twist = angle * 2 - time * 0.32 + 0.55;
      const radius = 186 + 16 * Math.cos(2 * angle) + 5 * Math.sin(3 * angle + time * 0.32) + offset * 26 * Math.cos(twist);
      const height = 15 * Math.sin(2 * angle + time * 0.38) + offset * 32 * Math.sin(twist);
      const pitch = 0.49 + 0.035 * Math.sin(time * 0.47) + influence * y * 0.00056;
      const roll = -0.39 + 0.05 * Math.sin(time * 0.32) + influence * x * 0.00064;
      const u = radius * Math.cos(angle);
      const v = radius * Math.sin(angle);
      const depth = v * Math.sin(pitch) + height * Math.cos(pitch);
      const projected = v * Math.cos(pitch) - height * Math.sin(pitch);
      const scale = 1 / (1 - depth / 2400);
      const px = (u * Math.cos(roll) - projected * Math.sin(roll)) * scale;
      const projectedY = (u * Math.sin(roll) + projected * Math.cos(roll)) * scale;
      // Keep a continuous arc over the crown as the ribbon twists behind the photo.
      const clearance = 11 * Math.exp(-(px * px) / 12500);
      const py = projectedY - clearance * Math.max(0, -projectedY / 145);
      const dx = x - px,
        dy = y - py;
      const pull = 0.66 * influence * Math.exp(-(dx * dx + dy * dy) / 12800);
      const lift = 0.11 + 0.035 * Math.sin(2.6 * time - 3 * angle);
      const horizontal = px + pull * (dx + px * lift);
      const vertical = py + pull * (dy + py * lift);
      return { x: softLimit(horizontal, 218, 239), y: softLimit(vertical, 171, 192), depth };
    }

    // Leave space for the bloom even when the pointer reaches the canvas edge.
    function softLimit(value, start, limit) {
      const extra = Math.abs(value) - start;
      if (extra <= 0) return value;
      return Math.sign(value) * (start + (limit - start) * Math.tanh(extra / (limit - start)));
    }

    function glint(angle, offset, color) {
      const p = ribbon(angle, offset);
      const tail = ribbon(angle - 0.48, offset);
      const gradient = ctx.createLinearGradient(tail.x, tail.y, p.x, p.y);
      gradient.addColorStop(0, color + "00");
      gradient.addColorStop(1, color);
      const scale = (narrow ? 1.32 : 1) * (1 + p.depth / 500);
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 2.5 * scale;
      ctx.beginPath();
      for (let j = 24; j >= 0; j--) {
        const q = ribbon(angle - j * 0.02, offset);
        ctx.lineTo(q.x, q.y);
      }
      ctx.stroke();
      const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 11 * scale);
      glow.addColorStop(0, "#ffffff");
      glow.addColorStop(0.16, color);
      glow.addColorStop(0.32, color + "66");
      glow.addColorStop(1, color + "00");
      ctx.fillStyle = glow;
      ctx.fillRect(p.x - 24 * scale, p.y - 24 * scale, 48 * scale, 48 * scale);
    }

    function draw() {
      ctx.setTransform(canvas.width / 500, 0, 0, canvas.height / 404, canvas.width / 2, canvas.height / 2);
      ctx.clearRect(-250, -202, 500, 404);
      ctx.lineJoin = ctx.lineCap = "round";
      const count = narrow ? 8 : 14;
      ctx.strokeStyle = tint;
      for (let i = 0; i <= count; i++) {
        const offset = (2 * i) / count - 1;
        ctx.beginPath();
        for (let j = 0; j < 144; j++) {
          const p = ribbon((turn * j) / 144, offset);
          ctx.lineTo(p.x, p.y);
        }
        ctx.closePath();
        const edge = i === 0 || i === count;
        ctx.globalAlpha = edge ? 0.47 : i === count / 2 ? 0.65 : 0.12 + 0.09 * Math.cos(offset * 3);
        ctx.lineWidth = (narrow ? 2.15 : 1.22) * (edge ? 1 : 1.15);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      glint(0.48 * time - 0.7, 0, dark ? "#94caff" : "#225de9");
      glint(0.48 * time + 3.52, -1, dark ? "#d2aeff" : "#794cdc");
      glint(0.48 * time + 1.39, 1, dark ? "#ffe3ae" : "#ee9357");
    }
    function refresh() {
      const width = portrait.clientWidth;
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      narrow = width < 270;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round((width * scale * 404) / 500);
      dark = document.documentElement.dataset.theme === "dark";
      tint = ctx.createLinearGradient(-184, -100, 169, 116);
      const colors = dark ? ["#b8bcff", "#659aff", "#c1a3ff", "#ffbaa8"] : ["#7760e4", "#2574ee", "#9662dd", "#f8a25d"];
      colors.forEach((color, i) => tint.addColorStop(i / 3, color));
      draw();
    }
    function frame(now) {
      animation = requestAnimationFrame(frame);
      const elapsed = Math.min(now - previous, 65);
      if (elapsed < 1000 / 35) return;
      previous = now;
      time += elapsed * 0.001;
      if (influence !== pointer.strength || (influence && Math.abs(x - pointer.x) + Math.abs(y - pointer.y) > 0.2)) {
        const ease = 1 - Math.exp(-elapsed / (pointer.strength ? 64 : 210));
        x += ease * (pointer.x - x);
        y += ease * (pointer.y - y);
        influence += ease * (pointer.strength - influence);
        if (Math.abs(pointer.strength - influence) < 0.002) influence = pointer.strength;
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
      pointer.x = ((e.clientX - box.left) * 500) / box.width - 250;
      pointer.y = ((e.clientY - box.top) * 404) / box.height - 202;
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
