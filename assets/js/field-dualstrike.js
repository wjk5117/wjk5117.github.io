// Section through a Hall switch. The field contours are explanatory, not measurements.
window.paintExperiment = function (ctx, t, mode, zh, compact) {
  const ramp = Math.max(0, Math.min(1, (t - 0.2) / 0.25, (0.96 - t) / 0.21));
  const strength = ramp * ramp * (3 - 2 * ramp);
  const travel = mode === 0 ? strength * 54 : 0;
  const response = mode === 2 ? 0 : strength;
  const stops = (g, colors) => {
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  };
  const v = (a, b, ...colors) => stops(ctx.createLinearGradient(0, a, 0, b), colors);
  const h = (a, b, ...colors) => stops(ctx.createLinearGradient(a, 0, b, 0), colors);
  const shape = (p, fill, stroke, width = 1) => {
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(p);
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke(p);
    }
  };
  const box = (x, y, w, height, radius, ...paints) => {
    const p = new Path2D();
    p.roundRect(x, y, w, height, radius);
    shape(p, ...paints);
  };
  const oval = (x, y, w, height, ...paints) => {
    const p = new Path2D();
    p.ellipse(x, y, w, height, 0, 0, Math.PI * 2);
    shape(p, ...paints);
  };
  const line = (path, ...paints) => shape(new Path2D(path), null, ...paints);
  const glow = (x, y, rx, ry, color) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const g = stops(ctx.createRadialGradient(0, 0, 0, 0, 0, 1), [color, color.slice(0, 7) + "00"]);
    box(-1, -1, 2, 2, 0, g);
    ctx.restore();
  };
  function sides(draw) {
    for (const sign of [-1, 1]) {
      ctx.save();
      ctx.scale(sign, 1);
      draw();
      ctx.restore();
    }
  }
  ctx.save();
  ctx.translate(450, 0);
  ctx.lineJoin = ctx.lineCap = "round";
  box(-450, 0, 900, 500, 0, v(0, 500, "#4b342f", "#211813", "#151417", "#301d18"));
  glow(-90, 18, 455, 280, "#feb87577");
  glow(0, 270, 210, 245, "#ff732038");
  // Shallow circuit board, traces and plated vias.
  box(-451, 293, 902, 68, 1, v(293, 361, "#554844", "#291d1b", "#4b3f36", "#0e0e11"));
  box(-451, 337, 902, 22, 0, v(337, 359, "#bd8460", "#442e26", "#766559", "#2e2824", "#0f0f10"));
  sides(() => {
    line("M10 324 H146 L174 309 H279 L314 325 H470 M66 331 H157 L183 316 H239 M238 327 H289 L312 335 H410", "#b98556", 1.6);
    for (let x of [146, 239, 314, 410]) {
      oval(x, 325, 6, 3.1, "#be854e", "#eebe91");
      oval(x, 325, 3.4, 1.6, "#261b14");
    }
    for (let i = 0; i < 3; i++) {
      box(144 + i * 18, 339, 10, 16, 2, v(339, 355, "#524636", "#e3ba80", "#4d271d"));
    }
    line("M0 339 H450 M0 353 H450", "#d19c68b0");
    box(124, 315, 4, 3, 1, "#f2e1cd");
    // Shadows and neighboring switches.
    glow(281, 307, 203, 33, "#030204ef");
    box(208, 110, 139, 193, 12, h(208, 347, "#514039", "#b59071", "#614f42", "#37302c"));
    box(167, 185, 219, 126, 9, v(185, 311, "#45342c", "#18181b", "#343132", "#201e1f"), "#af9580");
    box(174, 193, 203, 100, 8, v(193, 293, "#7e675a", "#242427", "#141417"), "#c9ae94");
    box(159, 214, 234, 11, 3, v(214, 225, "#e6cfc4", "#78685a", "#39353a"));
    for (let x of [184, 355]) {
      box(x, 216, 17, 69, 3, h(x, x + 17, "#67594e", "#ad998d", "#2a2220"), "#6f6157");
    }
    box(223, 232, 108, 55, 10, "#100e14", "#6d6157", 3);
    for (let x of [240, 262, 284, 306]) box(x, 243, 6, 33, 3, "#3a3130");
  });
  // Transparent housing, stepped edges and polished guide rails.
  box(-122, 213, 244, 96, 8, v(213, 309, "#b7743948", "#854a2955", "#e7853b55"), "#fcc592ab");
  const glass = h(64, 127, "#ffc3874d", "#fee5c2ab", "#eb863941", "#a9603f99", "#fcbb758a", "#ffcfaf8c", "#d8865054");
  sides(() => {
    box(65, 191, 39, 111, 6, glass, "#fff2ce94");
    box(91, 218, 33, 93, 6, glass, "#ffe9c77f");
    box(62, 207, 70, 16, 4, v(207, 223, "#ffd8b4b3", "#fff3cd3b", "#fd994793"), "#ffffd2a8");
    line("M82 196 H71 V205 M68 230 V277 M119 228 V262 M103 229 V290 H114", "#fff5dcab", 2);
    box(72, 257, 12, 26, 3, "#fff0cb54", "#ffe5b4a8");
    box(61, 293, 72, 25, 5, glass, "#ffd49e");
    line("M69 297 H124 M99 314 H129", "#ffe9d7bf", 2);
  });
  // The moving shaft and its embedded cylindrical magnet.
  ctx.save();
  ctx.translate(0, travel);
  box(-31, 127, 62, 93, 6, h(-31, 31, "#ae3811", "#ff9954", "#ffa968", "#f67633", "#c63912", "#601600"), "#f97a3e");
  box(-60, 158, 120, 17, 6, v(158, 175, "#ff9e47", "#ff6e2c", "#a02709"), "#ff9d60");
  box(-36, 199, 72, 12, 4, v(199, 211, "#ff9b64", "#fb6422", "#73200e"), "#ffae49");
  const steel = h(-29, 29, "#3e3637", "#fffbe0", "#999496", "#d6d0c6", "#736e6e", "#3c3232", "#bdb5a5");
  box(-29, 209, 58, 29, 4, steel, "#e4cfad");
  oval(0, 236, 29, 4, v(232, 240, "#3b3436", "#b9a385"), "#fff5dd");
  line("M-28 217 H28 M-28 221 H28", "#44434d83");
  ctx.restore();
  // Front of the spring is sectioned so the moving magnet stays visible.
  sides(() => {
    const pitch = (125 - travel) / 7;
    const wire = h(36, 62, "#684330", "#fadb98", "#fffbd3", "#c5914b", "#7a3621", "#c89454");
    for (let i = 0; i < 7; i++) {
      ctx.save();
      ctx.translate(0, 176 + travel + pitch * i);
      const coil = "M39 0 Q78 4 39 " + pitch;
      line(coil, "#351913", 8);
      line(coil, wire, 6);
      line(coil, "#ffe9c497", 1);
      oval(39, pitch, 3, 3, "#ae6835", "#fae8bb");
      ctx.restore();
    }
  });
  function key(x, letter, main = false) {
    ctx.save();
    ctx.translate(x, main ? travel : 0);
    glow(0, 148, 146, 41, "#0e0705a8");
    const shell = new Path2D("M-114 57 Q-111 48 -100 48 H100 Q111 48 114 57 L132 134 Q136 149 122 151 Q0 155 -122 151 Q-136 149 -132 134 Z");
    shape(
      shell,
      main
        ? h(-133, 133, "#ed6f22", "#ff9c62", "#fa742f", "#ed521c", "#cf370a", "#8a1c06", "#eb6627")
        : h(-133, 133, "#dfc9ac", "#eee1c9", "#997b62", "#645042", "#ad896f"),
      main ? "#ff853e" : "#aa9c8e"
    );
    shape(shell, v(91, 154, "#ffffff27", "#32100810", "#450b0348", "#2c07044d"));
    line("M-125 142 Q-3 147 125 142", main ? "#ffa46c88" : "#ffe3c777", 2);
    line("M-122 131 L-111 81", "#ffffff5c", 3);
    line("M113 82 L125 136", "#fff5b142", 1.5);
    const face = new Path2D("M-111 55 Q-105 33 -78 33 Q0 31 78 33 Q105 33 111 55 L118 78 Q121 98 99 99 Q0 102 -99 99 Q-121 98 -118 78 Z");
    shape(
      face,
      main ? v(33, 99, "#ffae6b", "#ff7135", "#ff672e", "#ff9b58") : v(33, 99, "#fff8dc", "#dfccb2", "#ffedd4"),
      main ? "#ffcba2" : "#fff4e2",
      2
    );
    line("M-110 91 Q-106 96 -92 96 H-10 M72 96 H94", "#fffee695", 2);
    line("M-82 37 Q0 34 82 37", "#fffdec8f", 2);
    ctx.textAlign = "center";
    ctx.font = "bold 56px Roboto, sans-serif";
    ctx.fillStyle = main ? "#b33011" : "#fff8ed";
    ctx.fillText(letter, 0, 88);
    ctx.fillStyle = main ? "#fff8e8" : "#9c8270";
    ctx.fillText(letter, 0, 86);
    if (letter === "J") box(-25, 94, 50, 4, 2, "#cabbac", "#ffecd9");
    ctx.restore();
  }
  key(-281, "J");
  key(281, "L");
  box(-450, 0, 900, 362, 0, h(-450, 450, "#120f10d1", "#201a17ab", "#23191408", "#24191408", "#100f13ab", "#100d12d8"));
  key(0, "K", true);
  glow(-96, 97 + travel, 50, 9, "#ffe9d77c");
  glow(101, 33 + travel, 85, 27, "#ff9e594a");

  // Fringing field from the key's own magnet.
  sides(() => {
    for (let i = 0; i < 4; i++) {
      const y = 236 + travel;
      line("M8 " + y + " C" + (47 + i * 16) + " " + (y + 25) + " " + (44 + i * 9) + " " + (y - 27 - i * 7) + " 20 " + (y - 24), "#ffcf7e8a", 1.35);
    }
  });
  // The lower contours bend around the shield, or pass through to the sensor.
  if (mode !== 0) {
    const shield = mode === 2;
    ctx.save();
    ctx.globalAlpha = 0.09 + 0.91 * strength;
    glow(0, 493, 335, shield ? 142 : 220, "#fa42158f");
    glow(0, 468, 170, shield ? 106 : 188, "#ff7c3870");
    const color = v(307, 525, "#fffdbd", "#ffc478", "#ff8237", "#ff612a", "#c6542b21");
    sides(() => {
      for (let i = 0; i < 10; i++) {
        const base = i * 26 + 10;
        const curve = shield
          ? "M" + base + " 521 Q" + base * 0.55 + " " + (374 + i * 16) + " " + (166 + i * 17) + " " + (366 + i * 9) + " T480 " + (385 + i * 11)
          : "M" + base + " 521 C" + base + " 397 " + i * 11 + " 316 " + (8 + i * 3) + " 309";
        line(curve, "#ff8f2719", 8);
        line(curve, color, 1.5);
        ctx.save();
        ctx.setLineDash([16, 145]);
        ctx.lineDashOffset = -(t * 660 + i * 28);
        line(curve, "#ffe9aa", 2);
        ctx.restore();
      }
    });
    ctx.restore();
    if (shield) {
      glow(0, 371, 197, 54, "#7affed42");
      box(-110, 355, 220, 20, 5, h(-110, 110, "#3c636c", "#e2fffb", "#78989e", "#d9ffff", "#506775", "#89d6cd"), "#bafff9");
      line("M-103 369 H103", "#194045", 2);
      line("M-96 373 H96", "#8fffeb", 2);
      glow(0, 373, 155, 14, "#57ffec7e");
    }
  }
  // A small indicator under the key represents the sensor response.
  sides(() => {
    for (let i = 0; i < 3; i++) {
      box(34 + i * 9, 309, 6, 23, 2, v(309, 332, "#46362c", "#f2dbb5", "#927458", "#fff7cd"));
    }
  });
  box(-40, 302, 80, 26, 5, v(302, 328, "#83807e", "#393c40", "#1a191c"), "#aba89d");
  box(-36, 308, 72, 16, 3, "#101113", "#615347");
  ctx.save();
  ctx.globalAlpha = response;
  glow(0, 314, 127, 68, "#ff661197");
  glow(0, 314, 65, 32, "#ff992abd");
  ctx.restore();
  box(-24, 313, 48, 6, 3, response > 0.5 ? "#fffbd3" : "#806f60");
  if (!compact) {
    // Keep the component names outside the moving assembly.
    ctx.font = "500 21px Roboto, sans-serif";
    const label = (title, x, ax, ay, color) => {
      const tip = x * 0.73;
      const path = "M" + ax + " " + ay + " L" + tip + " 257 H" + x * 0.93;
      glow(x + (x > 0 ? 55 : -55), 257, 133, 43, "#0d0b0adb");
      line(path, "#0e0b0a77", 3);
      line(path, color, 1.3);
      oval(ax, ay, 4, 4, color, "#1b1612");
      ctx.fillStyle = color;
      ctx.textAlign = x > 0 ? "left" : "right";
      ctx.fillText(title, x, 264);
    };
    label(zh ? "霍尔传感器" : "Hall sensor", -230, -23, 315, "#fff5e8");
    if (mode === 2) label(zh ? "屏蔽层" : "Shield", 230, 96, 367, "#acfff5");
    else label(zh ? "磁铁" : "Magnet", 230, 16, 224 + travel, "#fff5e8");
  }
  ctx.restore();
};
