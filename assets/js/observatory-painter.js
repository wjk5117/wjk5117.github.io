// Device and terrain are separate orthographic renders. Positions, shadows,
// readings and scan masks all use the same ground plane as the renders.
const ObservatoryPainter = (() => {
  const tau = Math.PI * 2;
  const radians = (d) => (d * tau) / 360;
  const clamp = (x, min = 0, max = 1) => Math.max(min, Math.min(x, max));
  const fade = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const width = 1120,
    height = 700;
  const views = {
    // camera azimuth, elevation, world width, sprite width, reader offset
    metro: [61, 44, 12.85, 4.35, 1.525],
    polaris: [120, 45, 13.4, 6.05, 1.938],
    maglens: [0, 74, 130, 54.8, 0],
    dualstrike: [14, 23, 10.96, 8.14, 0],
  };
  // Polaris Fig. 18a, expressed in sensor pitch units. One grid interval
  // spans two sensors. Rotating the tag keeps the vehicle's route fixed.
  const discs = [
    [-1, 1],
    [0, 1],
    [0, 0],
    [-1, -1],
    [1, -1],
  ];
  const cells = [4, 1, 0, 3, 6, 7, 8, 5, 2];
  const center = (index) => [((index % 3) - 1) * 20, (1 - Math.floor(index / 3)) * 20];
  const snow = [0, 1, 2];
  const pointOnTrack = (id, t) => {
    // Allow more time directly over the tag while keeping the velocity continuous.
    const v = t * 2 - 1;
    const end = id === "metro" ? 3.76 : 3.65;
    return 2 * v + Math.sign(v) * (end - 2) * 4 * Math.max(0, Math.abs(v) - 0.5) ** 2;
  };
  const rotate = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  function projection(id) {
    const [angle, elevation, scene, device, reader] = views[id];
    const a = radians(angle),
      e = radians(elevation),
      unit = width / scene;
    const A = Math.cos(a) * unit,
      B = Math.sin(a) * unit,
      C = B * Math.sin(e),
      D = -A * Math.sin(e);
    const at = (x, y, z = 0) => [width * 0.5 + A * x + B * y, height * 0.5 + C * x + D * y - z * Math.cos(e) * unit];
    const plane = (g, draw) => {
      g.save();
      g.transform(A, C, B, D, width / 2, height / 2);
      draw();
      g.restore();
    };
    return { at, plane, unit, device: device * unit, reader };
  }

  function circle(g, x, y, r, fill, stroke, lineWidth = 1) {
    g.beginPath();
    g.arc(x, y, r, 0, tau);
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    if (stroke) {
      g.strokeStyle = stroke;
      g.lineWidth = lineWidth;
      g.stroke();
    }
  }
  function path(g, points, stroke, size = 1, fill) {
    g.beginPath();
    g.moveTo(...points[0]);
    for (let i = 1; i < points.length; i++) g.lineTo(...points[i]);
    if (fill) {
      g.closePath();
      g.fillStyle = fill;
      g.fill();
    }
    if (stroke) {
      g.strokeStyle = stroke;
      g.lineWidth = size;
      g.stroke();
    }
  }
  function glow(g, x, y, r, color, amount = 1) {
    const l = g.createRadialGradient(x, y, 0, x, y, r);
    l.addColorStop(0, color);
    l.addColorStop(0.29, color + "87");
    l.addColorStop(1, color + "00");
    g.save();
    g.globalAlpha *= amount;
    circle(g, x, y, r, l);
    g.restore();
  }
  function shadow(g, x, y, rx, ry, alpha = 0.9) {
    g.save();
    g.translate(x, y);
    g.scale(rx, ry);
    const l = g.createRadialGradient(0, 0, 0.45, 0, 0, 1);
    l.addColorStop(0, "#02091bec");
    l.addColorStop(0.52, "#041123a3");
    l.addColorStop(1, "#030b1800");
    g.globalAlpha *= alpha;
    circle(g, 0, 0, 1, l);
    g.restore();
  }
  function vignette(g, amount) {
    const v = g.createRadialGradient(width / 2, height / 2, 145, width / 2, height / 2, 700);
    v.addColorStop(0, "#05153100");
    v.addColorStop(1, "#030a1e");
    g.save();
    g.globalAlpha *= amount;
    g.fillStyle = v;
    g.fillRect(0, 0, width, height);
    g.restore();
  }
  function sprite(g, image, point, size) {
    g.drawImage(image, point[0] - size / 2, point[1] - size / 2, size, size);
  }
  const dust = Array.from({ length: 230 }, (_, i) => [(i * 539.191) % width, (i * 761.927) % height, 0.4 + ((i * 1.617) % 1.76), 4 + (i % 10)]);
  function snowflakes(g, t) {
    g.save();
    g.strokeStyle = "#f2fbff";
    for (const [x, y, s, speed] of dust) {
      const a = (x + t * (111 + s * 45) + 10 * Math.sin(s * 4 + t * 2)) % width;
      const b = (y + t * speed * 10) % height;
      g.globalAlpha = 0.22 + 0.22 * s;
      path(
        g,
        [
          [a, b],
          [a - 2 * s, b - 1.5 * s],
        ],
        "#f3faff",
        1.26 * s
      );
    }
    g.restore();
  }
  function magneticRing(g, x, y, active, phase) {
    const r = active ? 0.43 : 0.26;
    const color = active ? "#fff0a1" : "#f19628";
    glow(g, x, y, 0.72, active ? "#ffa039" : "#ee761c", 0.8);
    circle(g, x, y, r, "#ff941e55", color, 0.023);
    circle(g, x, y, 0.116, "#ffad30", "#fff2ab", 0.022);
    circle(g, x, y, 0.057, "#fff");
    g.save();
    g.globalAlpha *= 1 - phase;
    circle(g, x, y, r + phase * 0.46, null, color, 0.019);
    g.restore();
  }
  function headlights(g, y, offset, size, alpha) {
    for (const x of [-offset, offset]) {
      const l = g.createLinearGradient(0, y, 0, y + size);
      l.addColorStop(0, "#ecffffbc");
      l.addColorStop(1, "#c4f6ff00");
      g.save();
      g.globalAlpha *= alpha;
      path(
        g,
        [
          [x - 0.13, y],
          [x - 0.83, y + size],
          [x + 0.83, y + size],
          [x + 0.13, y],
        ],
        null,
        0,
        l
      );
      g.restore();
    }
  }

  // METRO §8.3. N/S is the pole pointing in the direction of travel.
  // The amber rings are a cutaway overlay, never road paint.
  const arrowPaths = [
    [
      [0, -1.28],
      [0, 1.25],
    ],
    [
      [0, -1.13],
      [0, 0.08],
      [-0.84, 0.08],
    ],
    [
      [0, -1.28],
      [0, 1.25],
    ],
  ];
  function arrow(g, tag, stroke) {
    const draw = (pts) => path(g, pts, stroke, 0.15);
    draw(arrowPaths[tag]);
    if (tag !== 1)
      draw([
        [-0.41, 0.84],
        [0, 1.25],
        [0.41, 0.84],
      ]);
    if (tag === 1)
      draw([
        [-0.52, 0.41],
        [-0.86, 0.08],
        [-0.52, -0.25],
      ]);
    if (tag === 2) {
      draw([
        [0, 0.08],
        [0.84, 0.08],
      ]);
      draw([
        [0.52, 0.41],
        [0.86, 0.08],
        [0.52, -0.25],
      ]);
    }
  }
  function roadScene(g, { images, view, y, time, mode, detected }) {
    const { at, plane, device, reader } = view;
    g.drawImage(images.road, 0, 0, width, height);
    plane(g, () => {
      for (const x of [-0.67, 0.67]) {
        for (let i = 0; i < 2; i++) {
          path(
            g,
            [
              [x, -9],
              [x, y - 0.92],
            ],
            i ? "#e8f6ff65" : "#34548547",
            i ? 0.12 : 0.211
          );
        }
      }
      headlights(g, y + reader - 0.09, 0.559, 2.52, 0.97);
      for (let i = 0; i < 3; i++) magneticRing(g, 0, reader + i - 1, detected[i], (time * 0.74 + 0.28 * i) % 1);
      shadow(g, 0.07, y + 0.07, 1.27, 2.11);
      shadow(g, 0.04, y, 1.02, 1.86);
      const glowY = reader + y;
      const read = g.createLinearGradient(0, glowY, 0, glowY + 0.59);
      read.addColorStop(0, "#69eafbcd");
      read.addColorStop(1, "#42bdeb00");
      g.fillStyle = read;
      g.fillRect(-0.69, glowY, 1.38, 0.59);
      path(
        g,
        [
          [-0.69, glowY],
          [0.69, glowY],
        ],
        "#57e8ff",
        0.046
      );
      if (detected[2]) {
        g.save();
        g.translate(0, reader - 1.18);
        g.globalAlpha = 0.94;
        arrow(g, mode, "#b46c12");
        g.scale(0.92, 0.95);
        arrow(g, mode, "#fff4c6");
        g.restore();
      }
    });
    sprite(g, images.car, at(0, y), device);
    const contact = 1 - clamp(Math.min(...snow.map((i) => Math.abs(y - i + 1))) / 0.36);
    for (const x of [-0.56, 0.56]) {
      const [a, b] = at(x, y - 1.4, 0.62);
      glow(g, a, b, 21, "#ff5332", 0.63);
    }
    if (contact) {
      const [a, b] = at(0, reader + y, 0.27);
      glow(g, a, b, 65, "#ff9c2b", contact);
      glow(g, a, b, 22, "#fff6be", contact);
    }
    vignette(g, 0.36);
    snowflakes(g, time);
  }

  function robotScene(g, state) {
    const { images, view, y, time, mode, detected, pattern } = state;
    const { at, plane, device, reader } = view;
    const fixed = detected.every(Boolean);
    g.drawImage(images.lab, 0, 0, width, height);
    plane(g, () => {
      g.save();
      g.setLineDash([0.13, 0.19]);
      path(
        g,
        [
          [0, -8],
          [0, 8],
        ],
        "#b5c6ff9c",
        0.024
      );
      g.restore();
      g.save();
      g.translate(0, reader);
      g.rotate(radians(mode));
      g.fillStyle = "#142453";
      g.fillRect(-0.88, -0.88, 1.76, 1.76);
      g.strokeStyle = fixed ? "#88f5ff" : "#a5bfff";
      g.lineWidth = 0.035;
      g.strokeRect(-0.88, -0.88, 1.76, 1.76);
      g.strokeStyle = "#bfcaff73";
      g.lineWidth = 0.011;
      g.strokeRect(-0.81, -0.81, 1.62, 1.62);
      for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) circle(g, a * 0.588, b * 0.588, 0.066, "#0c1b34", "#7284bc", 0.022);
      for (const [i, [u, v]] of discs.entries()) {
        const x = u * 0.588,
          d = v * 0.588;
        circle(g, x, d, 0.157, detected[i] ? "#89fbff" : "#f1b756", "#ffebb2", 0.021);
        circle(g, x, d, 0.105, null, "#fff7d0", 0.012);
        path(
          g,
          [
            [x - 0.046, d],
            [x + 0.048, d],
          ],
          "#87592c",
          0.021
        );
      }
      g.restore();
      if (fixed) {
        const t = (time * 0.72) % 1;
        g.save();
        g.globalAlpha = 0.67 * (1 - t);
        circle(g, 0, reader, 1.25 + t * 0.84, null, "#6ff5ff", 0.039);
        g.restore();
      }
      shadow(g, 0, y, 2.15, 2.29, 0.92);
      shadow(g, 0, y + 0.14, 1.92, 1.95, 0.78);
      const scanY = reader + y;
      const band = g.createLinearGradient(0, scanY, 0, scanY + 0.6);
      band.addColorStop(0, "#52fbffc7");
      band.addColorStop(1, "#58d7ff00");
      g.fillStyle = band;
      g.fillRect(-1.34, scanY, 2.68, 0.6);
      path(
        g,
        [
          [-1.34, scanY],
          [1.34, scanY],
        ],
        "#c1ffff",
        0.034
      );
      for (let i = -4; i <= 4; i++) {
        const x = i * 0.294;
        glow(g, x, scanY, 0.235, "#74f6ff", 0.85);
        circle(g, x, scanY, 0.047, "#f4ffff");
      }
    });
    sprite(g, images.robot, at(0, y), device);
    pattern.forEach(([x, v]) => {
      const strength = 1 - clamp(Math.abs(y - v) / 0.28);
      if (strength) {
        const [a, b] = at(x, y + reader, 0.58);
        glow(g, a, b, 49, "#ffdb8e", strength);
        glow(g, a, b, 19, "#fffcd1", strength);
      }
    });
    vignette(g, 0.38);
    // Tag-frame plan view: unlike the large view, the tag stays fixed.
    // The small arrow shows the robot's heading, not an error in degrees.
    g.save();
    g.translate(142, 554);
    circle(g, 0, 0, 108, "#09142de8", "#94baff87", 1.5);
    circle(g, 0, 0, 81, null, "#7898d454", 1.5);
    for (let i = 0; i < 40; i++) {
      g.rotate(tau / 40);
      path(
        g,
        [
          [0, 99],
          [0, i % 10 ? 95 : 87],
        ],
        "#b6d4ff9c",
        i % 10 ? 1.5 : 3
      );
    }
    for (const [i, [x, v]] of discs.entries()) {
      circle(g, x * 33, -v * 33, 8, detected[i] ? "#9df6ff" : "#bb945b", "#ffd997", 1);
    }
    g.rotate(radians(mode));
    const u = clamp((-y * 33) / 0.588, -75, 75);
    if (fixed) {
      const q = clamp((-y * 33) / 0.588, -71, 71);
      path(
        g,
        [
          [0, 0],
          [0, q],
        ],
        "#8cf6ff",
        2
      );
      circle(g, 0, q, 24, "#36dcfb42", "#81f2ff8f", 2);
      path(
        g,
        [
          [-10, q + 12],
          [0, q - 16],
          [10, q + 12],
          [0, q + 7],
        ],
        "#b4feff",
        2,
        "#90efff"
      );
    } else {
      path(
        g,
        [
          [-69, u],
          [69, u],
        ],
        "#79e5ff",
        2
      );
      for (let i = -4; i <= 4; i++) circle(g, i * 16.5, u, 3, "#e0feff");
    }
    g.restore();
  }

  // A 60 × 60 cm test wall from MagLens Fig. 26. The steel cutaway is
  // illustrative and is never presented as the measured reconstruction.
  function wallScene(g, { images, view, time, index, mask, sweep, playing, previous, transit, lift = 0 }) {
    const { plane, at, unit, device } = view;
    let [x, y] = center(cells[index]);
    if (transit > 0) {
      const [u, v] = center(cells[previous]);
      x += (u - x) * fade(transit);
      y += (v - y) * fade(transit);
    }
    g.drawImage(images.wall, 0, 0, width, height);
    const done = mask === 511;
    const spin = playing || sweep > 0 || transit > 0 ? sweep : (time * 0.22) % 1;
    const start = Math.PI / 2;
    g.save();
    plane(g, () => {
      g.beginPath();
      g.rect(-30, -30, 60, 60);
      g.clip();
      g.beginPath();
      for (let i = 0; i < 9; i++) {
        const [u, v] = center(i);
        if (mask & (1 << i)) {
          g.moveTo(u + 16, v);
          g.arc(u, v, 16, 0, tau);
        } else if (i === cells[index] && sweep > 0) {
          g.moveTo(u, v);
          g.arc(u, v, 16, start - spin * tau, start);
          g.closePath();
        }
      }
      if (done) g.rect(-30, -30, 60, 60);
      g.clip("nonzero");
      // Reset to canvas pixels for the second render of the same wall.
      g.setTransform(g.canvas.width / width, 0, 0, g.canvas.height / height, 0, 0);
      g.drawImage(images.steel, 0, 0, width, height);
    });
    g.restore();
    plane(g, () => {
      g.lineWidth = 0.22;
      g.strokeStyle = "#9af5eac4";
      g.strokeRect(-30, -30, 60, 60);
      g.save();
      g.setLineDash([0.6, 0.86]);
      for (const c of [-10, 10]) {
        path(
          g,
          [
            [c, -30],
            [c, 30],
          ],
          "#d4f6fa7a",
          0.115
        );
        path(
          g,
          [
            [-30, c],
            [30, c],
          ],
          "#d4f6fa7a",
          0.115
        );
      }
      g.restore();
      for (const k of [-1, 1])
        for (const j of [-1, 1]) {
          path(
            g,
            [
              [k * 26, j * 30],
              [k * 30, j * 30],
              [k * 30, j * 26],
            ],
            "#c7fff8",
            0.49
          );
        }
      if (done && !lift) return;
      for (let i = 0; i < 9; i++) {
        if (mask & (1 << i)) continue;
        const [u, v] = center(i);
        glow(g, u, v, 4.9, "#162c3f", 0.9);
        circle(g, u, v, 1.58, "#142d36c9", "#defff7", 0.19);
        circle(g, u, v, 0.61, "#99fae8");
      }
      if (done) g.globalAlpha *= lift;
      g.translate(x, y);
      circle(g, 0, 0, 16, "#1fd6b025", "#86f5d4cc", 0.174);
      for (let j = 0; j < 72; j++) {
        g.rotate(tau / 72);
        path(
          g,
          [
            [0, 16],
            [0, j % 6 === 0 ? 15 : 15.57],
          ],
          "#e1fff4ad",
          0.088
        );
      }
      for (let j = 0; j < 3; j++) {
        const [u, v] = rotate(19.76, 0, radians(80 + j * 120));
        shadow(g, u, v, 3.26, 2.95);
        path(
          g,
          [
            [0, -2],
            [u, v],
          ],
          "#111d2948",
          2.95
        );
      }
      g.rotate(start - spin * tau);
      for (let j = 1; j <= 20; j++) {
        g.fillStyle = "rgba(97,255,214," + (0.35 - j * 0.016) + ")";
        g.beginPath();
        g.moveTo(0, 0);
        g.arc(0, 0, 15.97, (j - 1) * 0.041, j * 0.041);
        g.fill();
      }
      g.fillStyle = "#072632";
      g.fillRect(-3.8, -1.03, 20.95, 2.82);
      g.fillStyle = "#147968";
      g.fillRect(-3.5, -0.59, 20.35, 2.18);
      for (let j = 0; j <= 8; j++) {
        g.fillStyle = "#07252a";
        g.fillRect(j * 2 - 0.61, -0.1, 1.22, 1.28);
        circle(g, j * 2, 0.55, 0.3, "#ffc76b");
      }
      path(
        g,
        [
          [0, -1],
          [16.83, -1],
        ],
        "#d7fff6",
        0.161
      );
    });
    if (!done || lift > 0) {
      g.save();
      if (done) g.globalAlpha = lift;
      sprite(g, images.scanner, at(x, y, done ? (1 - lift) * 24 : 0), device * (done ? 1 + (1 - lift) * 0.18 : 1));
      g.restore();
    }
    if (done) {
      for (const j of [-10, 0, 10]) {
        const [a, b] = at(j, 0);
        const shade = g.createLinearGradient(a - unit * 3, b, a + unit * 3, b);
        shade.addColorStop(0, "#ffa75500");
        shade.addColorStop(0.5, "#ffa7553d");
        shade.addColorStop(1, "#ffa75500");
        g.fillStyle = shade;
        g.fillRect(a - unit * 3, at(0, 30)[1], unit * 6, height - 2 * at(0, 30)[1]);
      }
    }
    vignette(g, 0.53);
  }

  // Orthographic section of a Hall keyboard. All layers have the same pivot.
  // K, its sensor and the gold patch stay on one vertical as the stack closes.
  function keyboardScene(g, { images, view, time, p, shield }) {
    const { at, plane, device } = view;
    const open = 1 - fade(p);
    const top = 1.52 * open;
    const base = -0.5 - 1.31 * open;
    const layer = (image, z) => {
      const [x, y] = at(0, 0, z);
      g.drawImage(image, x - device / 2, y - device * 0.175, device, device * 0.35);
    };
    const light = g.createLinearGradient(140, 0, 830, height);
    light.addColorStop(0, "#192f4d");
    light.addColorStop(0.54, "#23344d");
    light.addColorStop(1, "#3c3040");
    g.fillStyle = light;
    g.fillRect(0, 0, width, height);
    glow(g, 125, 356, 604, "#619ccc", 0.23);
    glow(g, 998, 513, 558, "#eb8c65", 0.18);
    plane(g, () => {
      for (let i = -12; i <= 12; i++) {
        path(
          g,
          [
            [i, -12],
            [i, 12],
          ],
          "#aec9ed1c",
          0.012
        );
        path(
          g,
          [
            [-12, i],
            [12, i],
          ],
          "#aec9ed1c",
          0.012
        );
      }
    });
    vignette(g, 0.62);
    g.save();
    g.translate(0, 23);
    g.save();
    g.translate(0, at(0, 0, base)[1] - height / 2 + 26);
    plane(g, () => {
      shadow(g, 0, 0, 4.85, 2.71, 0.88);
      shadow(g, 0, 0, 4.1, 2.06, 0.73);
    });
    g.restore();

    // Expose the clearance between the gold material and the PCB.
    layer(images[shield], base);
    const guide = (from, to, xEdge = 3.036, yEdge = 1.4) => {
      if (!open) return;
      g.save();
      g.globalAlpha = fade(open * 2);
      g.setLineDash([4, 7]);
      for (const x of [-xEdge, xEdge]) for (const y of [-yEdge, yEdge]) path(g, [at(x, y, from), at(x, y, to)], "#cedfff87", 1.65);
      g.restore();
    };
    if (shield === "local") guide(base + 0.11, -0.29, 3.5 * 0.746, 1.5 * 0.683);
    else guide(base + 0.15, -0.29, 2.97, 1.321);

    // An amber highlight connects the same key in all three layers. It
    // identifies the parts in this schematic and has no measurement scale.
    const focus = (z, end) => {
      if (open < 0.07) return;
      g.save();
      const key = (level) => at(3.5 * 0.746, -0.5 * 0.683, level);
      const [x, y] = key(z);
      g.globalAlpha = fade(open * 1.8);
      glow(g, x, y, 51, "#ff9d48", 0.66);
      const t = (time * 0.54) % 1;
      g.beginPath();
      g.ellipse(x, y, 24, 10, 0.105, 0, tau);
      g.strokeStyle = "#ffe1a5";
      g.lineWidth = 2.2;
      g.stroke();
      path(g, [[x, y], key(end)], "#ffbc75ba", 2.1);
      const h = key(z + (end - z) * t)[1];
      glow(g, x, h, 19, "#ffb774");
      circle(g, x, h, 3.4, "#fff5d7");
      g.restore();
    };
    focus(base + 0.125, -0.28);
    layer(images.board, 0);
    guide(-0.1, top + 0.05);
    focus(0, top + 0.065);
    layer(images.keys, top);
    g.restore();
  }

  const renderers = { maglens: wallScene, dualstrike: keyboardScene, polaris: robotScene, metro: roadScene };

  // The website, static posters and short video share the same geometry.
  function sample({ id, mode, p, mask }) {
    if (id === "dualstrike") return {};
    if (id === "maglens") return { detected: cells.map((_, i) => Boolean(mask & (1 << i))) };
    const y = pointOnTrack(id, p);
    if (id === "polaris") {
      const pattern = discs.map(([x, v]) => rotate(x * 0.588, v * 0.588, radians(mode)));
      return { y, pattern, detected: pattern.map(([, v]) => y + 1e-5 >= v) };
    }
    return { y, detected: snow.map((i) => y >= i - 1) };
  }
  function draw(g, state) {
    g.save();
    g.setTransform(g.canvas.width / width, 0, 0, g.canvas.height / height, 0, 0);
    g.lineJoin = "round";
    g.lineCap = "round";
    renderers[state.id](g, state);
    g.restore();
  }
  return { width, height, clamp, cells, discs, pointOnTrack, projection, sample, draw };
})();
