// The field of two opposite point poles, outside a stylized bar magnet.
// Trace in a meridian once. Revolve the traces around the pole axis in 3D.
(() => {
  const canvas = document.querySelector(".observatory-field");
  const ink = canvas?.getContext("2d");
  if (!ink) return;
  const reverse = document.querySelector(".observatory-reverse");
  const tau = Math.PI * 2;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const running = () => document.documentElement.classList.contains("field-playing") && !document.hidden;

  function meridian(radius) {
    let x = 0,
      r = radius;
    const side = [[x, r]];
    // Normalizing B gives evenly spaced light pulses along each line.
    for (let i = 0; i < 112; i++) {
      const n = Math.hypot(x + 1, r);
      const s = Math.hypot(x - 1, r);
      if (s < 0.092) break;
      const dx = (x + 1) / n ** 3 - (x - 1) / s ** 3;
      const dr = r * (1 / n ** 3 - 1 / s ** 3);
      const step = Math.min(s * 0.22, (1 + radius) * 0.023) / Math.hypot(dx, dr);
      x += dx * step;
      r += dr * step;
      side.push([x, r]);
    }
    return [
      ...side
        .slice(1)
        .reverse()
        .map(([u, v]) => [-u, v]),
      ...side,
    ];
  }

  // The slight angular offset between shells lets the eye follow each loop.
  const radii = [0.48, 0.7, 0.96, 1.29, 1.7, 2.23, 2.91, 3.82, 5.24, 7.22, 9.38];
  const curves = radii.map(meridian);
  let time = 0,
    last = 0,
    frame,
    visible = true,
    flipped = false;
  let px = 0,
    py = 0,
    tx = 0,
    ty = 0,
    width,
    height,
    scale;
  const point = (x, y) => ({ x, y });
  function line(points, color, weight, closed = false, fill = false) {
    ink.beginPath();
    ink.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) ink.lineTo(points[i].x, points[i].y);
    if (closed) ink.closePath();
    if (fill) {
      ink.fillStyle = color;
      ink.fill();
    } else {
      ink.lineWidth = weight;
      ink.strokeStyle = color;
      ink.stroke();
    }
  }
  function gradient(a, b, ...stops) {
    const g = ink.createLinearGradient(a.x, a.y, b.x, b.y);
    stops.forEach(([t, color]) => g.addColorStop(t, color));
    return g;
  }
  function halo(at, r, color, alpha = 1) {
    const g = ink.createRadialGradient(at.x, at.y, 0, at.x, at.y, r);
    g.addColorStop(0, color);
    g.addColorStop(0.28, color + "79");
    g.addColorStop(1, color + "00");
    ink.save();
    ink.globalAlpha *= alpha;
    ink.fillStyle = g;
    ink.fillRect(at.x - r, at.y - r, r * 2, r * 2);
    ink.restore();
  }

  const cold = ["#2464f8", "#53deff", "#e2fbff", "#46c4ff", "#3184f5", "#3561d0", "#113571", "#64b5ff"];
  const warm = ["#ff653d", "#ffab79", "#fff1d3", "#ff966e", "#ff704e", "#c34236", "#851f2e", "#ff9371"];
  function drawMagnet(project) {
    // Each pole is a separate metal cuboid. Shade the facets in projection.
    const ca = Math.cos(0.42),
      sa = Math.sin(0.42);
    const face = (x, y, z) => project(x, y * ca - z * sa, y * sa + z * ca);
    const p = 0.217,
      cap = 1.035;
    // Canvas gradients run in screen coordinates. Use the normal to the long
    // edge so specular bands stay parallel to it as the magnet turns.
    function across(a, b, d) {
      const nx = a.y - b.y,
        ny = b.x - a.x;
      const distance = ((d.x - a.x) * nx + (d.y - a.y) * ny) / (nx * nx + ny * ny);
      return point(a.x + nx * distance, a.y + ny * distance);
    }
    function panel(a, b, c, d, fill, edge) {
      line([a, b, c, d], fill, 0, true, true);
      line([a, b, c, d], edge, 0.56, true);
    }
    for (const side of [1, -1]) {
      const north = side < 0 !== flipped;
      const color = north ? warm : cold;
      const l = side < 0 ? -cap : 0.002,
        r = side < 0 ? -0.002 : cap;
      const a = face(l, -p, p),
        b = face(r, -p, p),
        c = face(r, p, p),
        d = face(l, p, p);
      const e = face(l, p, -p),
        f = face(r, p, -p);
      const highlight = gradient(
        a,
        across(a, b, d),
        [0, color[2]],
        [0.08, color[1]],
        [0.28, color[3]],
        [0.89, color[4]],
        [0.975, color[5]],
        [1, color[1]]
      );
      panel(e, f, c, d, gradient(d, across(d, c, e), [0, color[5]], [0.37, color[6]], [0.93, color[5]], [1, color[7]]), color[5]);
      panel(a, b, c, d, highlight, color[1]);
      if (side < 0) {
        const g = face(l, -p, -p);
        panel(g, a, d, e, gradient(a, e, [0, color[1]], [0.51, color[0]], [1, color[5]]), color[1]);
      }
      line([a, b], "#fff6e7", 1.16);
      line([face(l, -p * 0.89, p), face(r, -p * 0.89, p)], "#ffffff59", 0.64);
      line([face(l, p, -p * 0.87), face(r, p, -p * 0.87)], color[7], 0.64);
      line([d, c], color[1], 0.64);
      const mid = face(0.69 * side, 0, p + 0.001),
        u = face(0.69 * side + 0.15, 0, p),
        v = face(0.69 * side, 0.15, p);
      ink.save();
      ink.transform((u.x - mid.x) / 12, (u.y - mid.y) / 12, (v.x - mid.x) / 12, (v.y - mid.y) / 12, mid.x, mid.y);
      ink.font = "bold 14px sans-serif";
      ink.textAlign = "center";
      ink.textBaseline = "middle";
      ink.fillStyle = "#162335bf";
      ink.fillText(north ? "N" : "S", 0, 0.6);
      ink.restore();
    }
    for (const [l, r, col] of [
      [-0.035, 0.035, "#091626"],
      [-0.022, 0.021, "#c8d4de"],
      [-0.015, 0.006, "#fff"],
    ]) {
      const a = face(l, -p, p),
        b = face(r, -p, p),
        c = face(r, p, p),
        d = face(l, p, p);
      line([a, b, c, d], col, 0, true, true);
      line([d, c, face(r, p, -p), face(l, p, -p)], col === "#fff" ? "#9aa9bf" : col, 0, true, true);
    }
  }

  function paint() {
    const yaw = 0.69 + 0.115 * Math.sin(time * 0.35) + px * 0.31;
    const tilt = -0.315 + 0.056 * Math.cos(time * 0.31) + py * 0.52;
    const ca = Math.cos(yaw),
      sa = Math.sin(yaw),
      ct = Math.cos(tilt),
      st = Math.sin(tilt);
    const cx = width * (0.5 + px * 0.245),
      cy = height * (0.5 + py * 0.215) + Math.sin(time * 0.71) * scale * 0.048;
    function project(x, y, z) {
      const a = x * ca + z * sa,
        depth = z * ca - x * sa;
      const k = scale / (1 - depth / 16);
      return point(cx + k * (a * ct - y * st), cy + k * (a * st + y * ct));
    }
    const n = project(flipped ? 1 : -1, 0, 0),
      s = project(flipped ? -1 : 1, 0, 0);
    const center = point(cx, cy);
    const bias = (pole, k) => point(cx + (pole.x - cx) * k, cy + (pole.y - cy) * k);
    ink.clearRect(0, 0, width, height);
    ink.lineJoin = "round";
    ink.lineCap = "round";
    ink.globalCompositeOperation = "lighter";
    halo(bias(n, 1.44), scale * 3.4, "#ff5e44", 0.159);
    halo(bias(s, 1.4), scale * 3.55, "#227ff9", 0.23);
    halo(center, scale * 2.2, "#634aff", 0.092);
    const light = gradient(
      bias(n, 2.1),
      bias(s, 2.1),
      [0, "#ff9775"],
      [0.21, "#ffc987"],
      [0.41, "#ffb49e"],
      [0.53, "#e2cdff"],
      [0.71, "#82dfff"],
      [1, "#639dff"]
    );
    const core = gradient(n, s, [0, "#ff8963"], [0.23, "#ffb898"], [0.55, "#cba6f9"], [0.83, "#63caff"], [1, "#57bdff"]);
    // Line segments on the far side are dimmer. The opaque magnet hides
    // the two singularities and fixes the ends even while the view turns.
    curves.forEach((curve, i) => {
      const count = i < 3 ? 8 : 12;
      for (let j = 0; j < count; j++) {
        const a = tau * (j / count + i * 0.033) + time * 0.089 + 0.13 + py * 0.45 - px * 0.32;
        const y = Math.cos(a),
          z = Math.sin(a);
        const pts = curve.map(([x, r]) => project(x, r * y, r * z));
        const phase = i * 1.841 + j * 2.23;
        const depth = 0.63 + 0.31 * z + 0.06 * Math.cos(phase);
        const weight = (i < 2 ? 0.73 : 1) * Math.max(0.17, Math.min(1, 1.64 - i * 0.146));
        ink.globalAlpha = depth * weight * (0.46 + 0.25 * Math.cos(phase));
        line(pts, light, 0.83);
        // Only the near-pole shells need the second, wider pass.
        if (i < 6) {
          ink.globalAlpha *= 0.18;
          line(pts, core, 3);
        }
        // Short moving filaments, passing from N to S with staggered phases.
        const travel = (time * (0.17 - 0.009 * i) + phase) % 1;
        const t = (flipped ? 1 - travel : travel) * (pts.length - 1);
        const k = Math.floor(t),
          u = t - k;
        const get = (v) => pts[clamp(v, 0, pts.length - 1)];
        const head = point(get(k).x * (1 - u) + get(k + 1).x * u, get(k).y * (1 - u) + get(k + 1).y * u);
        const dir = flipped ? -1 : 1;
        const tail = [head, ...Array.from({ length: 12 }, (_, m) => get(k - m * dir + (flipped ? 1 : 0)))];
        const trail = gradient(tail[12], head, [0, "#dedfff00"], [0.65, "#fafaff68"], [1, "#fff"]);
        ink.globalAlpha = depth * weight * Math.min(1, Math.sin(travel * Math.PI) * 3);
        line(tail, trail, 1.08);
        if ((i + j) % 4 === 1) {
          halo(head, 9, travel < 0.5 ? "#ffba71" : "#71dfff", 0.63);
          ink.fillStyle = "#fff";
          ink.beginPath();
          ink.arc(head.x, head.y, 1.24, 0, tau);
          ink.fill();
        }
        // Fine particles follow the very same field, not independent orbits.
        for (let f = 1; f <= 9; f++) {
          const index = (time * 0.056 + (f * 4.679 + phase)) % 1;
          const dot = get(Math.floor((flipped ? 1 - index : index) * pts.length));
          ink.fillStyle = light;
          ink.globalAlpha = weight * 0.61;
          const h = 0.45 + (f % 3) * 0.3;
          ink.fillRect(dot.x + Math.sin(phase * f) * f * 0.9, dot.y + Math.cos(f * j) * f * 0.72, h, h);
        }
      }
    });
    ink.globalAlpha = 1;
    halo(n, scale * 0.79, "#ff692c", 0.52);
    halo(s, scale * 0.81, "#329fff", 0.66);
    ink.globalCompositeOperation = "source-over";
    drawMagnet(project);
    ink.globalCompositeOperation = "lighter";
    halo(n, scale * 0.52, "#ff9765", 0.17);
    halo(s, scale * 0.46, "#559cff", 0.19);
    ink.globalCompositeOperation = "source-over";
  }

  function render(now) {
    frame = 0;
    if (!visible || document.hidden || !width) return;
    const animate = running();
    if (animate && now - last < 1000 / 40 && last) {
      schedule();
      return;
    }
    const dt = last ? Math.min(0.06, (now - last) / 1000) : 0;
    if (animate) time += dt;
    last = now;
    const smooth = animate ? 1 - Math.exp(-dt * 8.5) : 1;
    px += (tx - px) * smooth;
    py += (ty - py) * smooth;
    paint();
    canvas.classList.add("ready");
    if (animate) schedule();
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2, 2160 / width);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ink.setTransform(dpr, 0, 0, dpr, 0, 0);
    scale = Math.min(width / 6.4, height / 4.08, 136);
    schedule();
  }
  function move(x, y) {
    tx = clamp(x, -1, 1);
    ty = clamp(y, -1, 1);
    schedule();
  }
  function follow(e) {
    const r = canvas.getBoundingClientRect();
    move((2 * (e.clientX - r.left)) / r.width - 1, (2 * (e.clientY - r.top)) / r.height - 1);
  }
  canvas.addEventListener("pointermove", follow);
  canvas.addEventListener("pointerdown", follow);
  canvas.addEventListener("pointerleave", () => move(0, 0));
  canvas.addEventListener("pointercancel", () => move(0, 0));
  canvas.addEventListener("blur", () => move(0, 0));
  canvas.addEventListener("keydown", (e) => {
    const keys = { ArrowLeft: [-0.24, 0], ArrowRight: [0.24, 0], ArrowUp: [0, -0.24], ArrowDown: [0, 0.24] };
    if (e.key === "Home") {
      e.preventDefault();
      move(0, 0);
      return;
    }
    const d = keys[e.key];
    if (!d) return;
    e.preventDefault();
    move(tx + d[0], ty + d[1]);
  });
  canvas.tabIndex = 0;
  reverse.hidden = false;
  reverse.addEventListener("click", () => {
    flipped = !flipped;
    reverse.setAttribute("aria-pressed", String(flipped));
    schedule();
  });
  document.addEventListener("field-motion-change", schedule);
  new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    last = 0;
    schedule();
  }).observe(canvas);
  new ResizeObserver(resize).observe(canvas);
  resize();
})();
