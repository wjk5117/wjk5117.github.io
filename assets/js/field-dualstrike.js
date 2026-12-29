// One illustration for the Observatory, project, and figure previews. The
// apparent "input" is a letter drawn on canvas. All timings are for the
// animation and have no relationship to the electronics of a keyboard.
const KeyEventScene = (() => {
  const smooth = (v) => {
    const x = Math.max(0, Math.min(v, 1));
    return x * x * (3 - 2 * x);
  };
  const cue = (p, a, b) => smooth((p - a) / (b - a));

  function description(mode, zh, initial) {
    if (mode === 1)
      return zh ? "电磁铁关闭，按下橙色键帽后电脑收到 K。" : "Pressing the orange key sends K to the computer with the electromagnet off.";
    if (mode === 2)
      return zh
        ? "按下 K 键时，研究系统根据磁场变化推断出按键，右侧显示识别结果 K。"
        : "The display shows the inferred K, identified from the magnetic field change during a real keypress.";
    return initial;
  }

  function sample(p, mode) {
    const injection = mode === 0;
    const listening = mode === 2;
    const down = injection ? 0 : cue(p, 0.105, 0.34);
    const field = injection ? cue(p, 0.045, 0.345) : 0;
    const sensed = p >= 0.33;
    const received = p >= 0.63;
    return { injection, listening, down, field, sensed, received, detected: [p >= 0.105, sensed, received] };
  }

  // Direct manipulation uses the same three illustration modes as the
  // buttons. Project pages show a shorter crop of the same artwork.
  const inset = 39;
  function targets(canvas, currentMode, project = false) {
    const hit = (event) => {
      const box = canvas.getBoundingClientRect();
      const x = (1120 * (event.clientX - box.left)) / box.width;
      const pad = project ? inset : 0;
      const y = pad + ((700 - 2 * pad) * (event.clientY - box.top)) / box.height;
      const mode = currentMode();
      if (Math.abs(x - 359) < 120 && y > 98 && y < 294) return mode === 2 ? 2 : 1;
      if (mode !== 2 && Math.abs(x - 359) < 140 && y > 418 && y < 663) return 0;
    };
    canvas.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch" || event.buttons) return;
      canvas.classList.toggle("key-target", hit(event) !== undefined);
    });
    canvas.addEventListener("pointerleave", () => canvas.classList.remove("key-target"));
    return hit;
  }

  function paint(g, { images, p, mode, zh, compact = false, project = false, poster = false }) {
    const { injection, listening, down, field, received } = sample(p, mode);
    const tr = (en, cn) => (zh ? cn : en);
    const mint = "#80f4e0",
      pale = "#e1effe";
    const response = cue(p, 0.304, 0.4);
    const arrival = cue(p, 0.605, 0.7);
    const signal = cue(p, 0.356, 0.641);
    const cx = 359,
      cy = 341;
    const target = cy - 34;
    g.save();
    g.lineCap = g.lineJoin = "round";
    function gradient(y, y2, ...colors) {
      const grad = g.createLinearGradient(0, y, 0, y2);
      colors.forEach((c, i) => grad.addColorStop(i / (colors.length - 1), c));
      return grad;
    }
    function glow(x, y, w, h, c) {
      g.save();
      g.translate(x, y);
      g.scale(w, h);
      const light = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      light.addColorStop(0, c);
      light.addColorStop(1, c.slice(0, 7) + "00");
      g.fillStyle = light;
      g.fillRect(-1, -1, 2, 2);
      g.restore();
    }
    function rect(x, y, w, h, r, fill, stroke, weight = 1) {
      g.beginPath();
      g.roundRect(x, y, w, h, r);
      if (fill) {
        g.fillStyle = fill;
        g.fill();
      }
      if (stroke) {
        g.lineWidth = weight;
        g.strokeStyle = stroke;
        g.stroke();
      }
    }
    function line(path, color, weight = 1) {
      g.strokeStyle = color;
      g.lineWidth = weight;
      g.stroke(path);
    }
    function dot(x, y, r, fill) {
      g.beginPath();
      g.arc(x, y, r, 0, 2 * Math.PI);
      g.fillStyle = fill;
      g.fill();
    }
    function text(value, x, y, px, color, weight = 550) {
      g.fillStyle = color;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = weight + " " + px + "px Roboto, system-ui, sans-serif";
      g.fillText(value, x, y);
    }
    g.fillStyle = gradient(0, 700, "#0c172b", "#20334b", "#0c1527");
    g.fillRect(0, 0, 1120, 700);
    glow(294, 276, 548, 344, "#7f8db659");
    glow(942, 246, 350, 388, "#23617a40");
    glow(350, 529, 474, 295, injection ? "#c2582938" : "#1c908d2c");
    // Very faint floor lines, below the illustrated equipment.
    for (let i = -8; i <= 8; i++) {
      const x = 550 + i * 97;
      line(new Path2D("M" + x + " 435L" + (x + i * 62) + " 700"), "#cedcff0b", 1.2);
    }
    for (let i = 0; i < 6; i++) line(new Path2D("M0 " + (447 + 7 * i * i) + "h1120"), "#c3d9fe0a", 1.2);
    glow(350, 495, 485, 65, "#020914a0");

    // The front legends and PCB stay in the same registration across all
    // three views. In the injection view the cap's displacement is zero.
    const layer = (img, dy = 0) => g.drawImage(img, cx - 368, cy - 322 + dy, 736, 644);
    layer(images.keyrow);
    layer(images.cap, down * 38);
    if (injection) {
      glow(cx, 611, 213, 34, "#030712ec");
      glow(cx, 595, 180, 35, "#ea73344c");
      const flux = gradient(target - 25, 600, "#ffdb8f", "#fff1ba", "#ffac54", "#f6822e", "#ed6a1840");
      const loops = (front) => {
        g.save();
        g.globalAlpha = 0.07 + 0.9 * field;
        for (const s of [-1, 1]) {
          g.save();
          g.translate(cx, 0);
          g.scale(s, 1);
          for (let i = 0; i < 5; i++) {
            const w = 107 + 40 * i;
            const top = target + 7 + 24 * i;
            const trail = new Path2D();
            trail.moveTo(6 + i * 6, 498);
            trail.bezierCurveTo(7 + i * 7, top - 24, w * 0.42, top - 21, w * 0.775, top + 10);
            trail.bezierCurveTo(w * 1.16, top + 51, w * 0.985, 563, w * 0.42, 580);
            trail.quadraticCurveTo(31, 595, 5, 574);
            if (front) {
              g.save();
              g.setLineDash([20, 830 + i * 20]);
              g.lineDashOffset = -(p * 1110 + i * 107);
              line(trail, "#fffbdc", 3.2);
              g.restore();
            } else {
              line(trail, "#ff78261c", 12);
              line(trail, "#ffb95541", 5);
              line(trail, flux, 1.62);
            }
          }
          g.restore();
        }
        g.restore();
      };
      loops(false);
      loops(true);
      layer(images.coil, -17);
      g.save();
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = field;
      glow(cx, 510, 162, 101, "#ff510345");
      glow(cx, 471, 91, 39, "#ff9a296f");
      glow(cx, 419, 44, 158, "#ff933b65");
      glow(cx, 475, 58, 13, "#ffbf688f");
      g.restore();
    } else {
      // A reference line stays at the resting position during normal travel.
      g.save();
      g.setLineDash([7, 6]);
      const y = 203;
      line(new Path2D("M212 " + y + "H486"), "#ecfeffb8", 1.8);
      g.restore();
      if (down > 0.04) {
        const x = cx + 117,
          bottom = y + down * 39;
        line(new Path2D("M" + x + " " + y + "V" + bottom + "m-7 -8l7 8 7 -8"), mint, 3.2);
      }
      g.save();
      g.globalAlpha = down;
      for (const s of [-1, 1])
        for (let i = 0; i < 4; i++) {
          const w = s * (30 + 8 * i);
          const y = cy - 98 + 38 * down;
          const trail = new Path2D();
          trail.moveTo(cx, y);
          trail.bezierCurveTo(cx + w, y - 7, cx + 1.25 * w, y + 25 + i * 7, cx, target + 3);
          line(trail, "#ffca74b8", 1.9);
        }
      g.restore();
    }
    g.save();
    g.globalAlpha = response;
    glow(cx, target, 110, 65, injection ? "#ff6027df" : "#35e8d4b8");
    glow(cx, target, 52, 21, injection ? "#ffad36fb" : "#86fff9d5");
    dot(cx, target, 8, "#fff6cd");
    g.restore();
    // A small pulse links the observed event to the illustrated output.
    const wire = new Path2D("M665 339 H781");
    if (!listening) {
      line(wire, "#020d1abb", 12);
      line(wire, "#587382", 6);
      line(wire, "#bedce5", 1.4);
      const x = 665 + 116 * signal;
      line(new Path2D("M665 339 H" + x), mint, 5);
      if (signal > 0 && signal < 1) {
        glow(x, 339, 55, 36, "#40ffecb2");
        dot(x, 339, 7, "#dffff7");
      }
    }
    if (listening) {
      for (let i = 0; i < 4; i++) {
        g.save();
        g.globalAlpha = (0.96 - i * 0.185) * cue(p, 0.3 + i * 0.05, 0.47 + i * 0.05);
        const curve = new Path2D();
        curve.ellipse(cx, 405, 97 + i * 64, 43 + i * 28, 0, 0.58, Math.PI - 0.58);
        line(curve, mint, 4 - i * 0.32);
        g.restore();
      }
    } else if (!injection) {
      // Keep the unpowered coil in view for a direct comparison.
      glow(cx, 611, 213, 34, "#030712ec");
      g.save();
      g.globalAlpha = 0.56;
      layer(images.coil, -17);
      g.restore();
    }

    // Front-facing readout. Keep the K larger than labels at phone width.
    glow(918, 493, 229, 36, "#000818de");
    rect(875, 402, 82, 86, 9, gradient(402, 483, "#0e1926", "#4a5f72", "#7b8c9f"));
    rect(817, 478, 198, 15, 7, gradient(478, 493, "#e1e8ee", "#738597", "#354451"), "#98aac9", 1);
    rect(747, 168, 338, 278, 23, gradient(168, 448, "#a6bdd4", "#526783", "#22354b", "#94acc8"), "#c9d4e299", 1.5);
    rect(751, 172, 330, 268, 20, "#111f33", "#0a0f17", 3);
    rect(759, 180, 314, 249, 13, gradient(180, 429, "#0a1529", "#081721"), "#56687a88");
    if (arrival > 0) {
      g.save();
      g.globalAlpha = arrival;
      glow(914, 327, 176, 151, "#11988660");
      glow(913, 328, 127, 98, "#2ccfaf25");
      g.restore();
    }
    dot(916, 435, 2.5, received ? mint : "#8697b0");
    if (!poster) {
      text(listening ? tr("Inferred key", "推断的按键") : tr("Computer", "电脑输入"), 916, 226, compact ? 43 : 32, pale, 520);
      line(new Path2D("M786 260h260"), "#81aac75a", 1.4);
    }
    const by = poster ? 315 : 350;
    if (received) {
      g.save();
      g.translate(916, by);
      const size = 1 + 0.075 * Math.sin(arrival * Math.PI);
      g.scale(size, size);
      g.shadowColor = "#45e2c88f";
      g.shadowBlur = 13;
      text("K", 0, 0, poster ? 217 : 166, "#acffeb", 680);
      g.restore();
    }
    if (!received) rect(913, by - 58, 6, 106, 3, "#768fa6");

    if (!poster) {
      const labelSize = compact ? 43 : 30;
      // Put action and source on opposite sides of the composition so that
      // the stationary key, the external magnet and the K are visible together.
      if (project) {
        text(
          injection ? tr("Key stays up", "键帽未动") : down > 0.45 ? tr("Key pressed", "键帽按下") : tr("Key up", "键帽抬起"),
          cx,
          72,
          labelSize,
          "#e2ecfb"
        );
      }
      if (listening) {
        text(tr("Magnetic signal", "按键磁信号"), cx, 589, labelSize, mint);
      } else {
        const source = field > 0 ? tr("Electromagnet on", "电磁铁通电") : tr("Electromagnet off", "电磁铁关闭");
        text(source, cx, 631, labelSize, field > 0 ? "#ffbe75" : "#c6d3e1");
      }
      if (!compact) {
        const endpoint = target + 3;
        const callout = new Path2D("M" + cx + " " + endpoint + "l69 64H525");
        line(callout, "#0b1929c9", 5);
        line(callout, "#eefffbdf", 1.8);
        dot(cx, endpoint, 5, "#efffff");
        rect(520, endpoint + 40, 166, 50, 13, "#0b1929ef", "#b1d7df61");
        text(tr("Hall sensor", "霍尔传感器"), 603, endpoint + 65, 26, "#e7f7ff");
      }
      const state = received ? tr("K received", "收到 K") : tr("No input", "无输入");
      const what = listening ? (received ? tr("K identified", "识别出 K") : tr("Listening", "等待按键")) : state;
      line(new Path2D("M882 539H950"), received ? "#80f4e08c" : "#8798ad6a", 2);
      text(what, 916, 590, labelSize, received ? mint : "#c6d3e1", 530);
    }
    g.restore();
  }
  return { sample, paint, targets, inset, description, duration: 3580 };
})();
