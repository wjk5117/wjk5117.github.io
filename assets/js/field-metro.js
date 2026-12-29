// Oblique cross-section of a single pass. Road coordinates run along the lane
// (x), across it (y), and up from the pavement (z). The front reader is at x=0.
(() => {
  const X = (x, y) => 0.83 * x - 0.558 * y;
  const Y = (x, y, z = 0) => 0.38 * x + 0.565 * y - 0.733 * z;
  const tau = 2 * Math.PI;
  let scenery, weather, marking, car;
  let c;
  function tile(width, height, paint) {
    const layer = document.createElement("canvas");
    layer.width = width * 2;
    layer.height = height * 2;
    const previous = c;
    c = layer.getContext("2d");
    c.scale(2, 2);
    paint();
    c = previous;
    return layer;
  }
  function plane(z = 0) {
    c.save();
    c.transform(0.83, 0.38, -0.558, 0.565, 0, Y(0, 0, z));
  }
  function colors(g, stops) {
    stops.forEach((v, i) => g.addColorStop(i / (stops.length - 1), v));
    return g;
  }
  const grad = (x, y, u, v, ...stops) => colors(c.createLinearGradient(x, y, u, v), stops);
  const spot = (x, y, r, ...stops) => colors(c.createRadialGradient(x, y, 0, x, y, r), stops);
  function finish(fill, line, w) {
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (line) {
      c.strokeStyle = line;
      c.lineWidth = w || 1;
      c.stroke();
    }
  }
  function box(x, y, w, h, r, fill, line, weight) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    finish(fill, line, weight);
  }
  function disk(x, y, r, fill, line, w) {
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    finish(fill, line, w);
  }
  function path(points, fill, line, w) {
    c.beginPath();
    points.forEach(([x, y, z], i) => {
      if (z === undefined) {
        if (i) c.lineTo(x, y);
        else c.moveTo(x, y);
      } else if (i) c.lineTo(X(x, y), Y(x, y, z));
      else c.moveTo(X(x, y), Y(x, y, z));
    });
    finish(fill, line, w);
  }
  const streak = (a, b, ink, w = 1) => path([a, b], null, ink, w);
  function road(snow) {
    let seed = 222;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    c.translate(590, 330);
    const bank = grad(-540, -300, 480, 260, "#749aba", "#ebf6ff", "#acc7df");
    box(-600, -340, 1200, 680, 0, bank);
    plane();
    const pavement = grad(0, -181, 0, 181, "#1b2e43", "#42566b", "#394d62", "#263950");
    box(-900, -181, 1800, 362, 0, pavement);
    for (const d of [-1, 1]) {
      box(-900, d * 156, 1800, 5, 0, "#c8d6e2");
      for (let i = -720; i < 809; i += 54) box(i, 156 * d, 9, 5, 1, "#8197a5");
    }
    // The marking and magnetic code follow the selected snow trial.
    // Movement is along +x. A left turn bends toward the far side of the lane.
    if (marking === 1) {
      c.beginPath();
      c.moveTo(-212, -13);
      c.lineTo(114, -13);
      c.quadraticCurveTo(137, -13, 137, -40);
      c.lineTo(137, -65);
      c.lineTo(107, -65);
      c.lineTo(150, -137);
      c.lineTo(193, -65);
      c.lineTo(163, -65);
      c.lineTo(163, -40);
      c.quadraticCurveTo(163, 13, 114, 13);
      c.lineTo(-212, 13);
      finish("#e5eef5");
    } else {
      const stripe = [
        [-212, -13],
        [169, -13],
        [169, -40],
        [245, 0],
        [169, 40],
        [169, 13],
      ];
      if (marking === 2) stripe.push([-76, 13], [-29, 54], [-29, 74], [0, 74], [-42, 135], [-84, 74], [-55, 74], [-55, 65], [-115, 13]);
      stripe.push([-212, 13]);
      path(stripe, "#e5eef5");
    }
    if (snow === 2) box(-900, -181, 1800, 362, 0, grad(0, -180, 0, 180, "#7198ba", "#bad4ec", "#dce9f5", "#97b6d2"));
    for (let i = 0; i < 8200; i++) {
      let x = rand() * 1450 - 725,
        y = rand() * 365 - 182;
      box(x, y, rand() ** 4 * 25 + 0.5, rand() * 2 + 0.25, 0, rand() > 0.5 ? "#f2faff26" : "#163f6318");
    }
    if (snow === 1) {
      for (let i = 0; i < 2100; i++) {
        const x = rand() * 1250 - 625,
          y = rand() * 362 - 181;
        c.save();
        c.translate(x, y);
        c.scale(2, 1);
        const r = rand() * 12 + 3;
        disk(0, 0, r, spot(0, 0, r, "#d8e8fece", "#d4eef688", "#b9cde400"));
        c.restore();
      }
    }
    seed = 2633;
    for (const d of [-1, 1]) {
      for (let i = 0; i < 1700; i++) {
        const x = rand() * 1400 - 700,
          y = d * (163 + rand() * 54 + Math.sin(x / 18) * 3),
          r = rand() * 19 + 1;
        disk(x, y, r, spot(x - r / 4, y - r / 4, r, "#f7fbffad", "#abc7df57", "#a5c3de06"));
      }
      if (snow) box(-900, d * 41 - 9, 1800, 18, 0, grad(0, d * 41 - 9, 0, d * 41 + 9, "#56729545", "#819cb432", "#7193b242", "#4c729155"));
    }
    c.restore();
    // Frosted, tiered branches. Generate once and reuse while scrubbing.
    seed = 670;
    for (let i = 0; i < 92; i++) {
      const x = rand() * 1500 - 750,
        y = (i < 46 ? 1 : -1) * (260 + rand() * 260),
        r = rand() * 62 + 48;
      c.save();
      c.translate(X(x, y), Y(x, y));
      c.scale(r / 100, r / 100);
      disk(5, 3, 46, spot(5, 3, 46, "#224167b0", "#304f6700"));
      for (let j = 0; j < 8; j++) {
        const k = (8 - j) * 5;
        for (let q = 0; q < 3; q++) {
          const shape = [[0, -42 - j * 9]];
          for (let m = -9; m <= 9; m++) {
            shape.push([(m / 10) * k, -12 - j * 10 + Math.cos(m * 0.2) * 14 + rand() * 8 - q * 5]);
          }
          path(shape, ["#294a63", "#7296ae", "#dcefff"][q]);
        }
      }
      c.restore();
    }
    for (const d of [-1, 1]) {
      const y = d * 193;
      for (let i = -720; i < 760; i += 82) {
        streak([i, y, 0], [i, y, 23], "#607b95", 5);
        streak([i - 1, y, 0], [i - 1, y, 23], "#c4dbf3", 2);
        if (i % 164 === -64) {
          streak([i, y, 0], [i, y, 45], "#2a435c", 6);
          streak([i, y, 35], [i, y, 43], "#ffad55", 5);
        }
      }
      for (const [z, ink, w] of [
        [17, "#47617c", 8],
        [21, "#87a4bd", 6],
        [23, "#eff9ff", 3],
      ])
        streak([-780, y, z], [780, y, z], ink, w);
    }
  }
  function chassis() {
    c.translate(300, 200);
    c.lineJoin = c.lineCap = "round";
    plane();
    c.translate(-116, 4);
    c.scale(1.78, 1);
    disk(0, 0, 88, spot(0, 0, 88, "#04142bd9", "#061628c4", "#0e223600"));
    c.restore();
    plane(10);
    box(-252, -53, 247, 106, 24, "#031526");
    c.restore();
    // Axle faces, rims and bearing caps.
    for (const x of [-204, -54]) {
      c.save();
      c.translate(X(x, 55), Y(x, 55, 21));
      c.transform(0.83, 0.38, 0, 0.84, 0, 0);
      disk(0, 0, 22, "#081328", "#213449", 2);
      disk(0, 0, 16, "#102741", "#688297", 2);
      disk(0, 0, 12, "#374961", "#bacada", 2);
      for (let j = 0; j < 9; j++) {
        c.rotate(tau / 9);
        box(-1, -13, 2, 11, 1, "#b8cde2");
      }
      disk(0, 0, 5, "#09213a", "#b3d2e9", 2);
      c.restore();
    }
    for (let z = 12; z <= 45; z++) {
      plane(z);
      const w = 54 - Math.max(z - 36, 0) * 0.38;
      const paint = grad(-250, -50, -50, 62, "#c7dcf5", "#779bbd", "#3a6993", "#557da5", "#d8eaff", "#8aa7c7");
      // Clip the wheel arches to the footprint.
      c.save();
      c.beginPath();
      c.roundRect(-258, -w, 254, w * 2, 29);
      c.clip();
      c.beginPath();
      c.roundRect(-258, -w, 254, w * 2, 29);
      if (z < 43)
        for (const x of [-204, -54]) {
          const r = Math.sqrt(529 - (z - 21) ** 2);
          c.rect(x - r, 36, 2 * r, 30);
        }
      c.fillStyle = z < 17 ? "#152945" : z === 35 ? "#d1e6f9" : paint;
      c.fill("evenodd");
      c.restore();
      c.restore();
    }
    // Creases run along the bonnet before turning into the lamp housings.
    plane(45);
    box(-258, -51, 254, 102, 29, grad(-140, -50, -140, 50, "#e9f7ff", "#93bce1", "#6794bf", "#82b1d7", "#f5fdff"), "#d1efff", 1.5);
    for (const side of [1, -1]) {
      path(
        [
          [-109, 39 * side],
          [-32, 32 * side],
          [-23, 28 * side],
          [-19, 11 * side],
        ],
        null,
        "#375d82",
        1.5
      );
      streak([-109, 38 * side], [-32, 31 * side], "#c8e3f9", 2);
      const light = [
        [-40, 49 * side],
        [-21, 44 * side],
        [-12, 34 * side],
        [-9, 18 * side],
      ];
      path(light, null, "#142f49", 9);
      path(light, null, "#99e8ff", 5);
      path(light, null, "#fff", 3);
      disk(-18, 40 * side, 21, spot(-18, 40 * side, 21, "#ffffffdf", "#8fd8ff66", "#b6e1ff00"));
      streak([-245, 33 * side], [-229, 47 * side], "#ed4838", 6);
    }
    c.restore();
    // Wraparound glazing, A/B/C pillars and panoramic roof.
    const glass = grad(-122, -130, -37, 7, "#9ec0da", "#224867", "#081b35", "#487295", "#102c48");
    for (let z = 45; z <= 76; z++) {
      const f = (z - 45) / 31;
      plane(z);
      box(-241 + f * 36, -47 + f * 10, 173 - 78 * f, 94 - f * 20, 20 - f * 5, glass);
      c.restore();
    }
    for (const s of [1, -1]) {
      streak([-112, s * 27, 76], [-78, s * 44, 45], "#d3e3f1", 5);
      streak([-167, s * 37, 76], [-164, s * 47, 45], "#0f243d", 5);
      streak([-191, s * 37, 76], [-219, s * 46, 45], "#91acc7", 7);
      streak([-202, s * 31, 70], [-235, s * 31, 45], "#a9c7e0", 4);
      plane(50);
      box(-104, 52 * s - 8, 10, 16, 4, "#29496c");
      box(-105, 52 * s - 8, 8, 15, 4, "#c1def5");
      c.restore();
    }
    plane(76);
    box(-205, -37, 95, 74, 15, grad(-190, -26, -153, 43, "#f4ffff", "#bfdcff", "#80a9d2", "#c1d5f0"), "#d2edff", 2);
    box(-190, -31, 69, 62, 11, grad(-177, -37, -140, 36, "#658aa5", "#2c536f", "#122e4d", "#1a3f64"), "#426589", 2);
    streak([-165, -31], [-165, 31], "#102746", 3);
    c.restore();
    for (const x of [-174, -132]) {
      streak([x, 54, 35], [x + 13, 54, 35], "#213b52", 3);
      streak([x, 54, 37], [x + 12, 54, 37], "#fff");
    }
    // Trim at the edge of the bonnet.
    streak([-4, -19, 37], [-4, 19, 37], "#567694", 2);
    streak([-4, -18, 34], [-4, 18, 34], "#a8c8e3", 1);
    // Bumper-mounted bar with 14 sensing elements.
    streak([-1, -34, 29], [-1, 34, 29], "#142235", 14);
    streak([0, -42, 17], [0, 42, 17], "#112637", 11);
    streak([0, -42, 14], [0, 42, 14], "#36c7f4", 2);
    for (let i = 0; i < 14; i++) disk(X(0, 6 * i - 39), Y(0, 6 * i - 39, 19), 1.65, "#aaffff");
  }
  window.paintExperiment = (ctx, t, mode, zh, compact, arrow = 2) => {
    c = ctx;
    if (!scenery || mode !== weather || marking !== arrow) {
      weather = mode;
      marking = arrow;
      scenery = tile(1180, 660, () => road(mode));
    }
    if (!car) car = tile(352, 272, chassis);
    c.save();
    // Ease in, cross the magnets at 30%, 50%, and 70%, then clear the final marker.
    const x = (t - 0.5) * 750 + 66 * (Math.max(0, 0.3 - t) / 0.3) ** 2 + 80 * (Math.max(0, t - 0.7) / 0.3) ** 2;
    c.translate(514 - X(0.2 * x, 0), 275 - Y(0.235 * x, 0));
    c.drawImage(scenery, -590, -330, 1180, 660);
    plane();
    if (mode)
      for (const s of [1, -1]) {
        for (const y of [s * 42, s * 46]) box(-790, y, 790 + x - 54, 3, 0, "#23497138");
      }
    c.translate(x, 0);
    for (const s of [-1, 1]) {
      c.save();
      c.translate(-19, 37 * s);
      c.scale(2.5, 1);
      c.beginPath();
      c.moveTo(0, -6);
      c.lineTo(108, -82);
      c.lineTo(108, 82);
      c.lineTo(0, 6);
      finish(spot(0, 0, 115, "#e1f8ffa0", "#e0f9ff3e", "#deedff00"));
      c.restore();
    }
    c.restore();
    plane();
    for (const m of [-150, 0, 150]) {
      const delta = (x - m) / 150;
      const pulse = Math.exp(-delta * delta * 10);
      const col = t >= 0.5 + m / 750 ? "#33ecff" : "#ffab32";
      const r = 57 + 11 * pulse;
      disk(m, 0, r, spot(m, 0, r, col, col + "38", col + "00"));
      disk(m, 0, 27, null, col + "cf", 2);
      disk(m, 0, 16, "#263449", "#fcf7dc", 1.5);
      disk(m, 0, 13, col);
      disk(m, 0, 8, "#fff8dd");
      if (delta > 0 && delta < 1) disk(m, 0, 24 + delta * 67, null, `rgba(63,218,252,${1 - delta})`, 2);
    }
    c.restore();
    c.translate(X(x, 0), Y(x, 0));
    c.drawImage(car, -300, -200, 352, 272);
    const pulse = Math.exp(-((x - 150 * Math.max(-1, Math.min(1, Math.round(x / 150)))) ** 2) / 670);
    plane();
    box(0, -43, 32, 86, 0, grad(0, 0, 32, 0, "#5affff9e", "#5affff00"));
    streak([0, -46], [0, 46], "#79fffc", 2);
    if (pulse > 0.01) {
      disk(0, 0, 32 + 19 * pulse, null, `rgba(127,253,255,${pulse * 0.8})`, 2);
      disk(0, 0, 22 + 12 * pulse, null, `rgba(255,254,205,${pulse * 0.8})`, 2);
      streak([0, -46], [0, 46], `rgba(255,240,184,${pulse})`, 6);
    }
    disk(0, 0, 36, spot(0, 0, 36, `rgba(255,249,152,${pulse})`, "#fdffff00"));
    c.restore();
    c.restore();
    c.save();
    box(0, 0, 900, 500, 0, spot(454, 250, 555, "#16203400", "#23457200", "#0520398a"));
    if (mode)
      for (let i = 0; i < mode * 128; i++) {
        const s = ((i * 47) % 83) / 83;
        const u = ((1024 + 944 * Math.sin(7 * i) - t * 230 * s + 900) % 944) - 12;
        const v = ((1200 + 533 * Math.cos(19 * i) + t * (420 + s * 300)) % 533) - 12;
        streak([u, v], [u - 2 * s, v + 5 * s], `rgba(255,255,255,${0.24 + s * 0.5})`, 0.5 + s * 2);
      }
    c.restore();
    c = null;
  };
})();
