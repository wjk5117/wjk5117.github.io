// One local sweep of the wall in Fig. 26, at 10 drawing units per cm.
// The sector illustrates coverage, not a streamed reconstruction.
(() => {
  const tau = 2 * Math.PI;
  const R = 160;
  const point = (x, y, z = 0) => [450 + x - 0.56 * y, 280 + 0.23 * x + 0.605 * y - z];
  const layers = {};
  let c;
  function ramp(g, colors) {
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  const linear = (x, y, u, v, ...stops) => ramp(c.createLinearGradient(x, y, u, v), stops);
  function draw(fill, stroke, w = 1) {
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = w;
      c.stroke();
    }
  }
  function polygon(vertices, fill, stroke, width) {
    c.beginPath();
    vertices.forEach(([x, y, z = 0], i) => c[i ? "lineTo" : "moveTo"](...point(x, y, z)));
    c.closePath();
    draw(fill, stroke, width);
  }
  function onPlane(z, paint) {
    c.save();
    c.transform(1, 0.23, -0.56, 0.605, 450, 280 - z);
    paint();
    c.restore();
  }
  function round(x, y, r, fill, stroke, w) {
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    draw(fill, stroke, w);
  }
  function halo(x, y, r, rgb) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgb + "ef");
    g.addColorStop(0.18, rgb + "6a");
    g.addColorStop(1, rgb + "00");
    round(x, y, r, g);
  }
  function box(x, y, z, w, d, h, colors) {
    const [face, side, top] = colors;
    const l = x - w / 2,
      r = x + w / 2,
      f = y + d / 2,
      b = y - d / 2,
      u = z + h;
    polygon(
      [
        [r, b, z],
        [r, f, z],
        [r, f, u],
        [r, b, u],
      ],
      side
    );
    polygon(
      [
        [l, f, z],
        [r, f, z],
        [r, f, u],
        [l, f, u],
      ],
      face
    );
    polygon(
      [
        [l, b, u],
        [r, b, u],
        [r, f, u],
        [l, f, u],
      ],
      top,
      "#e1fff74f",
      0.7
    );
  }
  const dark = ["#142f35", "#07171d", "#395557"];
  const alloy = ["#728886", "#395353", "#d9e9dc"];
  const gold = ["#a86214", "#61381f", "#ffe89c"];
  function cylinder(x, y, z, r, h, metal) {
    const [u, v] = point(x, y, z),
      b = r * 0.64;
    const side = linear(
      u - r,
      0,
      u + r,
      0,
      ...(metal
        ? ["#516368", "#9daea5", "#fbfffc", "#99aeab", "#3e5456", "#849b95", "#273635"]
        : ["#093235", "#326566", "#173036", "#04161e", "#173037", "#092326"])
    );
    c.beginPath();
    c.ellipse(u, v, r, b, 0, 0, Math.PI);
    c.lineTo(u - r, v - h);
    c.ellipse(u, v - h, r, b, 0, Math.PI, tau);
    c.closePath();
    draw(side, "#001e2866");
    c.beginPath();
    c.ellipse(u, v - h, r, b, 0, 0, tau);
    draw(linear(u - r, 0, u + r, 0, ...(metal ? ["#e4f5e9", "#76918f", "#b1c7ba"] : ["#183538", "#42605b", "#08262d"])), "#b0f6e8a3", 1);
  }
  function background() {
    let seed = 323;
    const rnd = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
    c.fillStyle = ramp(c.createRadialGradient(408, 158, 8, 420, 210, 520), ["#347572", "#0e4647", "#01252b", "#031b20"]);
    c.fillRect(0, 0, 900, 500);
    onPlane(-42, () => {
      for (let i = -750; i <= 750; i += 50) {
        c.fillStyle = i % 200 ? "#82ead21d" : "#79dfbd3d";
        c.fillRect(i, -720, 1, 1440);
        c.fillRect(-720, i, 1440, 1);
      }
      for (let i = -600; i <= 600; i += 200)
        for (let j = -600; j <= 600; j += 200) {
          c.fillStyle = "#98fff680";
          c.fillRect(i - 6, j, 13, 1);
          c.fillRect(i, j - 6, 1, 13);
        }
    });
    c.save();
    c.shadowColor = "#000b";
    c.shadowBlur = 50;
    c.shadowOffsetY = 18;
    box(0, 0, -42, 458, 438, 8, dark);
    c.restore();
    box(0, 0, -34, 456, 436, 34, ["#586769", "#425051", "#92a7a6"]);
    c.save();
    polygon(
      [
        [-228, 218, 0],
        [-228, 218, -34],
        [228, 218, -34],
        [228, -218, -34],
        [228, -218, 0],
        [-228, -218, 0],
      ],
      null
    );
    c.clip();
    for (let i = 0; i < 23500; i++) {
      c.fillStyle = ["#14272b25", "#d9e0d825", "#30433f30", "#fffae61c"][i % 4];
      const r = rnd() ** 3 * 4 + 0.4;
      c.fillRect(100 + rnd() * 710, 88 + rnd() * 425, r, r * 0.8);
    }
    c.restore();
    onPlane(0, () => {
      c.fillStyle = linear(-100, -220, 180, 215, "#d2dcd5", "#a9bdb6", "#859c9a");
      c.globalAlpha = 0.63;
      c.fillRect(-228, -218, 456, 436);
      c.globalAlpha = 1;
      for (let i = 0; i < 11000; i++) {
        const x = rnd() * 450 - 225,
          y = rnd() * 430 - 215,
          r = rnd() ** 6 * 2.5 + 0.28;
        round(x, y, r, i % 3 === 0 ? "#223c4233" : "#ffffff36");
      }
      c.strokeStyle = "#e5fff8b8";
      c.lineWidth = 1.7;
      c.strokeRect(-228, -218, 456, 436);
      for (const x of [-204, 204])
        for (const y of [-194, 194]) {
          c.fillStyle = "#243b3b";
          c.fillRect(x - 8, y - 1, 16, 2);
          c.fillRect(x - 1, y - 8, 2, 16);
        }
      for (let i = -150; i <= 150; i += 5) {
        const length = i % 50 === 0 ? 14 : i % 10 === 0 ? 7 : 4;
        c.fillStyle = "#253f4090";
        c.fillRect(214 - length, i, length, 1.4);
      }
    });
    for (const x of [-100, 0, 100]) {
      const [a, b] = point(x, 218, -24);
      c.beginPath();
      c.ellipse(a, b, 6, 5.7, 0.23, 0, tau);
      draw("#995e2a", "#e8bc7b", 1.2);
    }
  }
  function cutaway() {
    onPlane(0, () => {
      c.fillStyle = linear(0, -220, 0, 218, "#133c40", "#08615d", "#0e3d44");
      c.fillRect(-228, -218, 456, 436);
      for (let i = -210; i <= 210; i += 10) {
        c.fillStyle = i % 50 ? "#c9fff715" : "#c9fff740";
        c.fillRect(i, -218, 0.9, 436);
        c.fillRect(-228, i, 456, 0.9);
      }
      for (const x of [-100, 0, 100]) {
        c.fillStyle = "#02172066";
        c.fillRect(x - 6, -218, 20, 436);
        c.fillStyle = linear(x - 6, 0, x + 6, 0, "#733e1e", "#ec9841", "#ffdd90", "#cb702c", "#5d351c");
        c.fillRect(x - 6, -218, 12, 436);
        for (let y = -213; y <= 216; y += 9) {
          c.beginPath();
          c.moveTo(x - 6, y - 3);
          c.lineTo(x + 6, y + 3);
          draw(null, "#834822", 3);
          c.beginPath();
          c.moveTo(x - 6, y - 4);
          c.lineTo(x + 6, y + 2);
          draw(null, "#ffda88", 1.5);
        }
      }
      c.strokeStyle = "#9cffdc";
      c.strokeRect(-228, -218, 456, 436);
    });
  }
  const feet = [
    [-166, 88],
    [0, -196],
    [162, 109],
  ];
  function support(x, y) {
    onPlane(0, () => round(x + 3, y + 8, 19, "#04181d36"));
    box(x, y, 0, 23, 23, 9, dark);
    box(x, y, 9, 22, 22, 4, alloy);
    box(x, y, 13, 18, 18, 76, dark);
    box(x, y, 86, 21, 21, 4, alloy);
    const d = Math.hypot(x, y),
      ux = (-y * 8) / d,
      uy = (x * 8) / d;
    const p = [
      [x + ux, y + uy],
      [ux, uy],
      [-ux, -uy],
      [x - ux, y - uy],
    ];
    // Close the outer face above each upright.
    polygon(
      [
        [...p[0], 89],
        [...p[3], 89],
        [...p[3], 104],
        [...p[0], 104],
      ],
      "#1b3638"
    );
    for (let i of [0, 2]) {
      const a = p[i],
        b = p[i + 1];
      polygon(
        [
          [...a, 89],
          [...b, 89],
          [...b, 104],
          [...a, 104],
        ],
        i ? "#0b2026" : "#0d252b"
      );
    }
    polygon(
      p.map((a) => [...a, 104]),
      "#2c494e",
      "#a9d0c7",
      1.2
    );
    polygon(
      [
        [x + ux * 0.48, y + uy * 0.48, 104],
        [ux * 0.48, uy * 0.48, 104],
        [ux * 0.14, uy * 0.14, 104],
        [x + ux * 0.14, y + uy * 0.14, 104],
      ],
      "#67dbbf"
    );
    cylinder(x, y, 104, 4, 2, true);
    onPlane(106, () => round(x, y, 1.7, "#0a1c21"));
  }
  function shadow() {
    onPlane(0, () => {
      c.shadowColor = "#001815a1";
      c.shadowBlur = 16;
      c.lineCap = "round";
      c.lineWidth = 14;
      c.strokeStyle = "#06232433";
      for (const [x, y] of feet) {
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + 16, y + 19);
        c.lineTo(16, 19);
        c.stroke();
      }
      round(24, 30, 30, "#04272438");
    });
  }
  function fixed() {
    for (const f of feet) support(...f);
    cylinder(0, 0, 87, 34, 14, false);
    cylinder(0, 0, 101, 36, 6, true);
    cylinder(0, 0, 107, 29, 8, false);
    box(0, 0, 115, 50, 50, 38, dark);
    for (let i = 0; i < 6; i++) box(0, 0, 115 + 6 * i, 52, 52, 2, ["#385455", "#1b383b", "#4c6765"]);
    box(0, 0, 151, 52, 52, 5, alloy);
    for (const x of [-20, 20]) for (const y of [-20, 20]) cylinder(x, y, 156, 3, 1, false);
    cylinder(0, 0, 156, 14, 3, true);
    cylinder(0, 0, 159, 9, 3, false);
    cylinder(0, 0, 162, 5, 4, true);
    for (const x of [-10, 0, 10]) box(x, 27, 133, 5, 1, 3, ["#a5ffde", "#83ece3", "#fff"]);
  }
  function layer(name, paint) {
    if (!layers[name]) {
      const main = c;
      const img = document.createElement("canvas");
      img.width = 1800;
      img.height = 1000;
      c = img.getContext("2d");
      c.scale(2, 2);
      paint();
      c = main;
      layers[name] = img;
    }
    c.drawImage(layers[name], 0, 0, 900, 500);
  }
  // Keep the parked arm in front, clear of all three uprights.
  const start = tau * 0.3125;
  window.paintExperiment = (ctx, t, mode) => {
    c = ctx;
    const a = start + t * tau;
    layer("wall", background);
    if (mode === 2) layer("steel", cutaway);
    if (mode === 1) {
      c.save();
      onPlane(0, () => {
        c.beginPath();
        c.moveTo(0, 0);
        c.arc(0, 0, R, start, a);
        c.closePath();
      });
      c.clip();
      layer("steel", cutaway);
      c.restore();
    }
    onPlane(1, () => {
      const line = mode === 0 ? "#047f6c" : "#a7ffe8";
      c.strokeStyle = "#005f59a6";
      c.lineWidth = 1.5;
      c.setLineDash([4, 4]);
      round(0, 0, R, null, mode === 2 ? "#95fcde" : "#155f5d", 1.5);
      c.setLineDash([]);
      c.beginPath();
      c.arc(0, 0, R, start, a);
      draw(null, line, 2.5);
      for (let i = 1; i < 8; i++) {
        c.beginPath();
        c.arc(0, 0, i * 20, start, a);
        draw(null, mode === 0 ? "#154d484d" : "#8affcf5e", 0.95);
      }
      for (let i = 0; i < 120; i++) {
        const b = (i * tau) / 120;
        const l = i % 10 === 0 ? 11 : 4;
        c.beginPath();
        c.moveTo(165 * Math.cos(b), 165 * Math.sin(b));
        c.lineTo((165 + l) * Math.cos(b), (165 + l) * Math.sin(b));
        draw(null, mode === 2 ? "#8be8d9" : "#104445bb", i % 10 ? 1 : 2);
      }
      c.rotate(a);
      for (let i = 0; i < 26; i++) {
        c.beginPath();
        c.moveTo(0, 0);
        c.arc(0, 0, R, -i * 0.021, -i * 0.021 + 0.023);
        draw("rgba(65,255,220," + 0.56 * (1 - i / 26) + ")");
      }
      c.fillStyle = "#062e3350";
      c.fillRect(-9, -10, 185, 20);
      for (let i = 0; i < 9; i++) halo(i * 20, 0, 14, "#00ffde");
    });
    layer("shadows", shadow);
    const board = (z, fill) =>
      onPlane(z, () => {
        c.rotate(a);
        c.fillStyle = fill;
        c.fillRect(-9, -9, 179, 18);
      });
    board(14, "#03171c");
    board(17, "#beaf75");
    board(18, "#154443");
    onPlane(19, () => {
      c.rotate(a);
      c.fillStyle = "#69b5a1";
      c.fillRect(0, -8, 169, 1);
      c.fillRect(0, 7, 169, 1);
      for (let i = 0; i < 9; i++) {
        const x = i * 20;
        c.fillStyle = "#b6aa7d";
        for (let j = -1; j <= 1; j++) c.fillRect(x + j * 3 - 1, -7, 2, 14);
        c.fillStyle = "#0c2223";
        c.fillRect(x - 7, -5.8, 14, 11.6);
        c.fillStyle = "#ffce68";
        c.fillRect(x - 5, -4, 10, 8);
        c.fillStyle = "#fff0af";
        c.fillRect(x - 4, -3, 8, 2);
        c.fillStyle = "#15342f";
        c.fillRect(x - 2, -1, 4, 4);
      }
    });
    cylinder(0, 0, 19, 10, 10, true);
    cylinder(0, 0, 29, 8, 58, false);
    cylinder(0, 0, 71, 14, 12, true);
    cylinder(0, 0, 83, 22, 7, false);
    layer("frame", fixed);
    const [x, y] = point(160 * Math.cos(a), 160 * Math.sin(a), 20);
    halo(x, y, 19, "#78ffc8");
    round(x, y, 3.2, "#fff");
  };
  // Undo the slab projection at sensor height for direct manipulation.
  window.paintExperiment.turn = (x, y) => {
    const u = 0.605 * (x - 450) + 0.56 * (y - 261);
    const v = y - 261 - 0.23 * (x - 450);
    return ((Math.atan2(v, u) - start) / tau + 1) % 1;
  };
})();
